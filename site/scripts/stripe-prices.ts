/**
 * Create (or find) one Stripe product + price per catalog item and print the
 * OFFSHIFT_STRIPE_PRICE_* lines the funnel API needs.
 *
 *   OFFSHIFT_STRIPE_SECRET_KEY=sk_live_... node scripts/stripe-prices.ts
 *
 * Safe to re-run: products use the fixed id `offshift_<slug>`, prices the
 * lookup key `offshift_<slug>_<cents>`. A changed price in catalog.ts creates a
 * new price and makes it the product's default; the old one is left untouched.
 */
import { catalog } from '../src/data/catalog.ts';

const key = process.env.OFFSHIFT_STRIPE_SECRET_KEY;
if (!key) {
  console.error('Set OFFSHIFT_STRIPE_SECRET_KEY (sk_test_... or sk_live_...).');
  process.exit(1);
}

async function stripe(method: 'GET' | 'POST', path: string, params: Record<string, string> = {}) {
  const body = new URLSearchParams(params).toString();
  const url = `https://api.stripe.com/v1/${path}${method === 'GET' && body ? `?${body}` : ''}`;
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: method === 'POST' ? body : undefined,
  });
  const json = (await res.json()) as any;
  return { status: res.status, json };
}

const lines: string[] = [];

for (const item of catalog) {
  const productId = `offshift_${item.slug.replace(/-/g, '_')}`;
  const cents = Math.round(item.priceUsd * 100);
  const lookupKey = `${productId}_${cents}`;

  const existing = await stripe('GET', `products/${productId}`);
  if (existing.status === 404) {
    const created = await stripe('POST', 'products', {
      id: productId,
      name: `Off-Shift ${item.name}`,
      'metadata[slug]': item.slug,
    });
    if (created.status >= 300) throw new Error(`${item.slug}: ${JSON.stringify(created.json.error)}`);
  } else if (existing.status >= 300) {
    throw new Error(`${item.slug}: ${JSON.stringify(existing.json.error)}`);
  }

  const found = await stripe('GET', 'prices', { 'lookup_keys[]': lookupKey, active: 'true' });
  let priceId: string | undefined = found.json.data?.[0]?.id;
  if (!priceId) {
    const created = await stripe('POST', 'prices', {
      product: productId,
      currency: 'usd',
      unit_amount: String(cents),
      lookup_key: lookupKey,
    });
    if (created.status >= 300) throw new Error(`${item.slug}: ${JSON.stringify(created.json.error)}`);
    priceId = created.json.id as string;
    await stripe('POST', `products/${productId}`, { default_price: priceId });
  }

  const envName = `OFFSHIFT_STRIPE_PRICE_${item.slug.toUpperCase().replace(/-/g, '_')}`;
  lines.push(`${envName}=${priceId}`);
  console.error(`${item.slug.padEnd(16)} $${item.priceUsd.toFixed(2).padStart(7)}  ${priceId}`);
}

console.log(lines.join('\n'));
