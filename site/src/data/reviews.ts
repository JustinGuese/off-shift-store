/**
 * Customer reviews. REAL reviews only: each needs the order it came from.
 * `sampleReviews` exist for design checks and are shown in `astro dev` only;
 * a production build never includes them (see `visibleReviews`).
 */
export interface Review {
  slug: string;        // catalog slug
  author: string;      // first name + last initial, as the customer agreed
  location?: string;   // e.g. 'Austin, TX'
  rating: 1 | 2 | 3 | 4 | 5;
  date: string;        // ISO date, e.g. '2027-01-14'
  title: string;
  body: string;
  orderRef: string;    // Stripe checkout session / order id the review belongs to
  sample?: true;       // design fixtures only
}

export const reviews: Review[] = [];

export const sampleReviews: Review[] = [
  {
    slug: 'heated-eye-mask', author: 'Sample A.', location: 'Sample City', rating: 5, date: '2026-12-01',
    title: 'Sample review title', sample: true, orderRef: 'sample',
    body: 'Sample review for design checks. A two or three sentence review goes here so the layout can be checked with realistic length.',
  },
  {
    slug: 'heated-eye-mask', author: 'Sample B.', rating: 4, date: '2026-12-02',
    title: 'A longer sample title to check wrapping', sample: true, orderRef: 'sample',
    body: 'Sample review for design checks. This one is longer on purpose, to see how a review with several sentences wraps on a phone screen and whether the card still reads well next to a short one. It says nothing about the product.',
  },
  {
    slug: 'neck-massager', author: 'Sample C.', location: 'Sample City', rating: 5, date: '2026-12-03',
    title: 'Sample review title', sample: true, orderRef: 'sample',
    body: 'Sample review for design checks. Short.',
  },
  {
    slug: 'red-light-mask', author: 'Sample D.', rating: 3, date: '2026-12-04',
    title: 'Sample three-star review', sample: true, orderRef: 'sample',
    body: 'Sample review for design checks, with a middling rating so the star display can be checked.',
  },
];

/** Reviews to render. Samples only when `includeSamples` (pass `import.meta.env.DEV`). */
export function visibleReviews(includeSamples: boolean): Review[] {
  return includeSamples ? [...reviews, ...sampleReviews] : reviews;
}

export function reviewsFor(slug: string, includeSamples: boolean): Review[] {
  return visibleReviews(includeSamples).filter((r) => r.slug === slug);
}

/** For JSON-LD. Never counts samples. Null when there are no real reviews. */
export function reviewSummary(slug: string): { count: number; average: number } | null {
  const real = reviews.filter((r) => r.slug === slug && !r.sample);
  if (real.length === 0) return null;
  const average = real.reduce((s, r) => s + r.rating, 0) / real.length;
  return { count: real.length, average: Math.round(average * 10) / 10 };
}
