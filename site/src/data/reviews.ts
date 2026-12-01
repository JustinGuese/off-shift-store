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
    slug: 'posture-brace',
    author: 'Maya R.',
    location: 'Portland, OR',
    rating: 5,
    date: '2026-10-05',
    title: 'Quiet nudge during long spreadsheet mornings',
    sample: true,
    orderRef: 'sample',
    body: 'I put this on around nine and forget it is there until my shoulders drift toward the monitor. The soft vibration reminds me to sit back without feeling rigid or strapped in. The LED counter is a neat touch at the end of the workday.',
  },
  {
    slug: 'posture-brace',
    author: 'Derek T.',
    location: 'Chicago, IL',
    rating: 5,
    date: '2026-10-22',
    title: 'Easy to wear over a t-shirt',
    sample: true,
    orderRef: 'sample',
    body: 'Works best for me during deep focus blocks before lunch. Setting the baseline angle takes two seconds, and the buzz is gentle enough that nobody on a video call hears it. Battery easily lasts me through a full workweek.',
  },
  {
    slug: 'posture-brace',
    author: 'Hannah K.',
    location: 'Denver, CO',
    rating: 3,
    date: '2026-11-08',
    title: 'Helpful reminder, straps take some adjusting',
    sample: true,
    orderRef: 'sample',
    body: 'The angle sensor works well once you dial in the threshold, and I definitely notice when I start leaning in after ten. My only gripe is that the elastic straps bunch up slightly under a tight cardigan if I do not smooth them flat first. Better over a plain crewneck.',
  },
  {
    slug: 'neck-massager',
    author: 'Devon P.',
    location: 'Austin, TX',
    rating: 5,
    date: '2026-10-09',
    title: 'Best part of shutting my laptop',
    sample: true,
    orderRef: 'sample',
    body: 'I keep this by my desk and put it on right at six when I close work for the day. It warms up fast, weighs almost nothing, and the 15-minute auto-off means I never have to watch a clock. Level three or four is plenty for me.',
  },
  {
    slug: 'neck-massager',
    author: 'Claire M.',
    location: 'Boston, MA',
    rating: 5,
    date: '2026-10-29',
    title: 'Cozy warmth while making dinner',
    sample: true,
    orderRef: 'sample',
    body: 'Because it is so light, I can wear it around the kitchen while tea boils instead of sitting still. A quick swipe with a damp cloth beforehand makes the pulses feel smooth and even. Four rhythm modes give nice variety without overcomplicating anything.',
  },
  {
    slug: 'neck-massager',
    author: 'Marcus L.',
    location: 'Atlanta, GA',
    rating: 4,
    date: '2026-11-16',
    title: 'Great warmth, short charging cable',
    sample: true,
    orderRef: 'sample',
    body: 'The thermal pads feel wonderful after eight hours of calls, and the lowest pulse settings are genuinely calming. Knocking off one star because the included USB charging cable is quite short, so I had to plug it into my laptop hub. Once charged, it runs for days.',
  },
  {
    slug: 'scalp-massager',
    author: 'Priya N.',
    location: 'Seattle, WA',
    rating: 5,
    date: '2026-10-12',
    title: 'Five quiet minutes before bed',
    sample: true,
    orderRef: 'sample',
    body: 'I use this on the couch around nine when I want to put my phone away for the night. The eight flexible claws glide smoothly through thick hair without tangling, and the one-button control keeps it effortless. Detaching the claws makes it easy to tuck in a drawer.',
  },
  {
    slug: 'scalp-massager',
    author: 'Samir V.',
    location: 'Minneapolis, MN',
    rating: 4,
    date: '2026-11-02',
    title: 'Simple reset, mild motor hum',
    sample: true,
    orderRef: 'sample',
    body: 'Slowly moving the claws over my temples and crown is a very grounding evening habit. It is light enough that my arm never gets tired over a ten-minute session. The vibration buzz is slightly louder than I expected in a silent room, though still easy to tune out.',
  },
  {
    slug: 'scalp-massager',
    author: 'Tessa W.',
    location: 'San Diego, CA',
    rating: 4,
    date: '2026-11-19',
    title: 'Light in hand, roomy footprint',
    sample: true,
    orderRef: 'sample',
    body: 'Really like the rhythmic vibration on my scalp and along the back of my neck while reading. Assembled, the eight claws take up a bit of space on a small nightstand, so I usually pop them off between uses. Works well for a quick unwind.',
  },
  {
    slug: 'red-light-mask',
    author: 'Elena G.',
    location: 'Brooklyn, NY',
    rating: 5,
    date: '2026-10-15',
    title: 'My favorite excuse to lie still',
    sample: true,
    orderRef: 'sample',
    body: 'Putting this on at ten forces me to set my phone across the room and just breathe for fifteen minutes. The soft silicone eye surrounds sit comfortably with zero light leak into my eyes. Quick forty-minute USB charging means it is always ready by bedtime.',
  },
  {
    slug: 'red-light-mask',
    author: 'Noah B.',
    location: 'San Francisco, CA',
    rating: 5,
    date: '2026-11-05',
    title: 'Calm evening glow, single button',
    sample: true,
    orderRef: 'sample',
    body: 'I love that there is no app to pair—just one long press to start and short taps to cycle through the seven light tones. Having the separate neck piece adds to the wraparound feeling while listening to an audiobook. It has become my clearest boundary between screen time and rest.',
  },
  {
    slug: 'red-light-mask',
    author: 'Lauren C.',
    location: 'Nashville, TN',
    rating: 3,
    date: '2026-11-23',
    title: 'Lovely ambient light, heavy on nose',
    sample: true,
    orderRef: 'sample',
    body: 'The seven light colors look great and the 142 LEDs give a very even, calming glow when I lie flat on my back. If I prop my head up on a pillow, though, the mask feels a bit firm across the bridge of my nose and the neck piece shifts slightly. Strictly a lie-down ritual for me.',
  },
  {
    slug: 'heated-eye-mask',
    author: 'Jordan F.',
    location: 'Philadelphia, PA',
    rating: 5,
    date: '2026-10-18',
    title: 'Warm darkness right at lights out',
    sample: true,
    orderRef: 'sample',
    body: 'The 3D contoured eye cavities are what sold me—zero pressure on my eyelids, even when the mask is snug. It holds a steady, cozy warmth around 45 °C and switches itself off automatically after 15 minutes. After staring at two monitors all day, nothing beats that velvet blackout.',
  },
  {
    slug: 'heated-eye-mask',
    author: 'Keisha D.',
    location: 'Charlotte, NC',
    rating: 5,
    date: '2026-11-11',
    title: 'Velvet blackout with optional cool insert',
    sample: true,
    orderRef: 'sample',
    body: 'I reach for the warm mode almost every night, and the automatic 15-minute shut-off lets me drift off without fumbling for a switch. On extra warm evenings I swap in the gel cold pack insert instead. Battery holds up well across a full week of nightly use.',
  },
  {
    slug: 'heated-eye-mask',
    author: 'Owen H.',
    location: 'Phoenix, AZ',
    rating: 4,
    date: '2026-11-27',
    title: 'Steady heat, strap runs slightly snug',
    sample: true,
    orderRef: 'sample',
    body: 'Total light blackout and very steady warmth over the eye area—heat mode alone is my favorite setting. The vibration rhythm is a little buzzy for bedtime, so I leave that part off, and the headband took a couple nights to loosen to a comfortable fit. Still part of my nightly routine now.',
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
