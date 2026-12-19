import { getItem, type CatalogItem } from '../data/catalog';

export interface PricedLine {
  item: CatalogItem;
  quantity: number;
}

/**
 * Reads the cart Meta Shops appends to the checkout URL:
 * ?products=<id>:<qty>,<id>:<qty>&coupon=<code>
 * Product ids are the catalog feed ids, which equal our product slugs.
 * Unknown ids are skipped; quantities are clamped to 1-10 (the API's limit).
 */
export function parseCart(search: string): { lines: PricedLine[]; coupon: string | null } {
  const params = new URLSearchParams(search);
  const lines = (params.get('products') ?? '')
    .split(',')
    .flatMap((part) => {
      const [id, qty] = part.split(':');
      const item = getItem((id ?? '').trim());
      const quantity = Math.min(10, Math.max(1, Math.floor(Number(qty)) || 1));
      return item ? [{ item, quantity }] : [];
    })
    .slice(0, 10);
  return { lines, coupon: params.get('coupon') };
}

export function subtotalUsd(lines: PricedLine[]): number {
  return lines.reduce((sum, l) => sum + Math.round(l.item.priceUsd * 100) * l.quantity, 0) / 100;
}
