import { FUNNEL_SITE, apiUrl } from '../config/site';
import { getItem } from '../data/catalog';
import { cartParams, hasAdsConsent, rememberPurchase, track, type CartLine } from './pixel';

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export type CheckoutResult = { ok: true } | { ok: false; message: string };

/**
 * Initiates a Stripe checkout session through the funnel API, for one product
 * (`slug`) or a cart of several lines (Meta Shops hands over a cart).
 * Deduplicates conversions via Meta browser pixel and CAPI event_id when window.fbq exists.
 */
export async function startCheckout(target: string | CartLine[]): Promise<CheckoutResult> {
  const eventId = crypto.randomUUID();
  const fbp = readCookie('_fbp');
  const fbc = readCookie('_fbc');

  const lines: CartLine[] = typeof target === 'string' ? [{ slug: target, quantity: 1 }] : target;
  const slug = lines[0]?.slug ?? '';
  const isCart = lines.length > 1 || (lines[0]?.quantity ?? 1) > 1;

  const priced = lines.flatMap((line) => {
    const item = getItem(line.slug);
    return item ? [{ item, quantity: line.quantity }] : [];
  });
  const pixel = priced.length > 0 ? cartParams(priced) : null;
  if (pixel) {
    track('InitiateCheckout', pixel, eventId);
  }

  let response: Response;
  try {
    response = await fetch(apiUrl('/v1/checkout/session'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        site: FUNNEL_SITE,
        produkt: slug,
        ...(isCart ? { items: lines.map((l) => ({ produkt: l.slug, quantity: l.quantity })) } : {}),
        event_id: eventId,
        fbp,
        fbc,
        page: window.location.href,
        ads_consent: hasAdsConsent(),
      }),
    });
  } catch {
    return {
      ok: false,
      message: 'Checkout is temporarily unavailable. Please try again.',
    };
  }

  if (!response.ok) {
    const message =
      response.status === 404
        ? "This item isn't available right now."
        : 'Checkout is temporarily unavailable. Please try again.';
    return { ok: false, message };
  }

  const data = (await response.json()) as { url: string };
  if (pixel) {
    rememberPurchase(pixel, eventId);
  }
  window.location.href = data.url;
  return { ok: true };
}
