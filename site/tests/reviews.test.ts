import { describe, it, expect } from 'vitest';
import { reviews, sampleReviews, visibleReviews, reviewSummary } from '../src/data/reviews';
import { getItem } from '../src/data/catalog';

describe('Reviews', () => {
  it('real reviews are tied to an order, a catalog item and a 1–5 rating, and are never samples', () => {
    for (const r of reviews) {
      expect(r.orderRef && r.orderRef !== 'sample', `review by ${r.author} has no orderRef`).toBeTruthy();
      expect(r.sample, 'sample review in the real list').toBeUndefined();
      expect(getItem(r.slug)).toBeDefined();
      expect(r.rating).toBeGreaterThanOrEqual(1);
      expect(r.rating).toBeLessThanOrEqual(5);
    }
  });

  it('samples are marked and only shown when asked for (dev)', () => {
    expect(sampleReviews.every((r) => r.sample === true)).toBe(true);
    expect(visibleReviews(false).some((r) => r.sample)).toBe(false);
    expect(visibleReviews(true).length).toBe(reviews.length + sampleReviews.length);
  });

  it('JSON-LD summary ignores samples and is null without real reviews', () => {
    for (const slug of new Set(sampleReviews.map((r) => r.slug))) {
      if (!reviews.some((r) => r.slug === slug)) expect(reviewSummary(slug)).toBeNull();
    }
  });
});
