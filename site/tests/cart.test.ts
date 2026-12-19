import { describe, it, expect } from 'vitest';
import { parseCart, subtotalUsd } from '../src/lib/cart';

describe('parseCart', () => {
  it('reads an encoded multi-line cart and totals it', () => {
    const { lines, coupon } = parseCart('?products=neck-massager%3A2%2Cred-light-mask%3A1&coupon=SAVE');
    expect(lines.map((l) => [l.item.slug, l.quantity])).toEqual([
      ['neck-massager', 2],
      ['red-light-mask', 1],
    ]);
    expect(subtotalUsd(lines)).toBe(159.97);
    expect(coupon).toBe('SAVE');
  });

  it('skips unknown ids and clamps quantities', () => {
    const { lines } = parseCart('?products=nope:1,neck-massager:99,posture-brace:x');
    expect(lines.map((l) => [l.item.slug, l.quantity])).toEqual([
      ['neck-massager', 10],
      ['posture-brace', 1],
    ]);
  });

  it('is empty without products', () => {
    expect(parseCart('').lines).toEqual([]);
  });
});
