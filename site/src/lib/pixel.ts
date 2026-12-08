import { CONSENT_EVENT, CONSENT_STORAGE_KEY } from '@justinguese/astro-kit/lib/consent';
import type { CatalogItem } from '../data/catalog';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

const PENDING_PURCHASE_KEY = 'pending-purchase';

export function hasAdsConsent(): boolean {
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

/** `content_ids` must equal the `id` column of /meta-catalog.csv, or catalog ads cannot match. */
export function productParams(item: CatalogItem) {
  return {
    content_ids: [item.slug],
    content_type: 'product',
    content_name: item.name,
    value: item.priceUsd,
    currency: 'USD',
    num_items: 1,
  };
}

export function track(event: string, params: object, eventID?: string): void {
  if (typeof window.fbq !== 'function') return;
  window.fbq('track', event, params, ...(eventID ? [{ eventID }] : []));
}

/** Runs `fn` once: now if consent is stored, otherwise when the visitor accepts. */
export function whenConsented(fn: () => void): void {
  if (hasAdsConsent()) {
    fn();
    return;
  }
  let done = false;
  window.addEventListener(CONSENT_EVENT, (e) => {
    if (done || !(e as CustomEvent<{ accepted: boolean }>).detail.accepted) return;
    done = true;
    fn();
  });
}

/** Kept across the redirect to Stripe, for the Purchase event on /thanks. */
export function rememberPurchase(item: CatalogItem, eventId: string): void {
  try {
    sessionStorage.setItem(
      PENDING_PURCHASE_KEY,
      JSON.stringify({ eventId, params: productParams(item) })
    );
  } catch {
    // Storage blocked: the server-side Purchase still reports the sale.
  }
}

/** Same eventID as the server-side Purchase, so Meta counts the sale once. */
export function trackPendingPurchase(): void {
  whenConsented(() => {
    const raw = sessionStorage.getItem(PENDING_PURCHASE_KEY);
    if (!raw) return;
    sessionStorage.removeItem(PENDING_PURCHASE_KEY);
    const { eventId, params } = JSON.parse(raw);
    track('Purchase', params, eventId);
  });
}
