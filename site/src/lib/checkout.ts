import { FUNNEL_SITE, apiUrl } from '../config/site';
import { getItem } from '../data/catalog';
import { hasAdsConsent, productParams, rememberPurchase, track } from './pixel';

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export type CheckoutResult = { ok: true } | { ok: false; message: string };

/**
 * Initiates a Stripe checkout session for `slug` through the funnel API.
 * Deduplicates conversions via Meta browser pixel and CAPI event_id when window.fbq exists.
 */
export async function startCheckout(slug: string): Promise<CheckoutResult> {
  const eventId = crypto.randomUUID();
  const fbp = readCookie('_fbp');
  const fbc = readCookie('_fbc');

  const item = getItem(slug);
  if (item) {
    track('InitiateCheckout', productParams(item), eventId);
  }

  let response: Response;
  try {
    response = await fetch(apiUrl('/v1/checkout/session'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        site: FUNNEL_SITE,
        produkt: slug,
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
  if (item) {
    rememberPurchase(item, eventId);
  }
  window.location.href = data.url;
  return { ok: true };
}
