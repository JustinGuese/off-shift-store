import { CONSENT_EVENT, CONSENT_STORAGE_KEY } from '@justinguese/astro-kit/lib/consent';
import { TIKTOK_PIXEL_ID } from '../config/site';
import type { CatalogItem } from '../data/catalog';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    ttq?: TikTokQueue;
    TiktokAnalyticsObject?: string;
  }
}

const PENDING_PURCHASE_KEY = 'pending-purchase';
const TIKTOK_SDK = 'https://analytics.tiktok.com/i18n/pixel/events.js';
const TIKTOK_COOKIE_PREFIXES = ['_ttp', '_tt_', 'ttcsid', 'ttclid'];

type TikTokQueue = unknown[] & Record<string, any>;

interface PixelParams {
  content_ids: string[];
  contents?: { id: string; quantity: number }[];
  value: number;
  currency: string;
}

/** TikTok's official queue stub and loader. Call only with stored consent. */
function loadTikTok(id: string): TikTokQueue {
  if (window.ttq) return window.ttq;
  const ttq = [] as unknown as TikTokQueue;
  for (const method of ['page', 'track', 'identify', 'grantConsent', 'revokeConsent']) {
    ttq[method] = (...args: unknown[]) => ttq.push([method, ...args]);
  }
  ttq._i = { [id]: Object.assign([], { _u: TIKTOK_SDK }) };
  ttq._t = { [id]: Date.now() };
  ttq._o = { [id]: {} };
  window.TiktokAnalyticsObject = 'ttq';
  window.ttq = ttq;
  const script = document.createElement('script');
  script.async = true;
  script.src = `${TIKTOK_SDK}?sdkid=${id}&lib=ttq`;
  document.head.appendChild(script);
  ttq.page();
  return ttq;
}

/** The Meta params of an event in the shape TikTok expects. */
export function tiktokParams(params: PixelParams) {
  const lines = params.contents ?? params.content_ids.map((id) => ({ id, quantity: 1 }));
  return {
    contents: lines.map((l) => ({ content_id: l.id, content_type: 'product', quantity: l.quantity })),
    value: params.value,
    currency: params.currency,
  };
}

function clearTikTokCookies(): void {
  const parts = window.location.hostname.split('.');
  const domains = ['', ...parts.slice(0, -1).map((_, i) => `; domain=.${parts.slice(i).join('.')}`)];
  for (const entry of document.cookie.split('; ')) {
    const name = entry.split('=')[0];
    if (!TIKTOK_COOKIE_PREFIXES.some((prefix) => name.startsWith(prefix))) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}

/** Page view once the visitor has accepted; drops TikTok's cookies if they withdraw. */
export function startTikTokPixel(): void {
  const id = TIKTOK_PIXEL_ID;
  if (!id) return;
  whenConsented(() => loadTikTok(id));
  window.addEventListener(CONSENT_EVENT, (e) => {
    if ((e as CustomEvent<{ accepted: boolean }>).detail.accepted) {
      window.ttq?.grantConsent();
      return;
    }
    window.ttq?.revokeConsent();
    clearTikTokCookies();
  });
}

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

export interface CartLine {
  slug: string;
  quantity: number;
}

/** Pixel params for a multi-line cart; one unit of one product matches `productParams`. */
export function cartParams(lines: { item: CatalogItem; quantity: number }[]) {
  if (lines.length === 1 && lines[0].quantity === 1) return productParams(lines[0].item);
  return {
    content_ids: lines.map((l) => l.item.slug),
    contents: lines.map((l) => ({ id: l.item.slug, quantity: l.quantity })),
    content_type: 'product',
    content_name: lines.map((l) => l.item.name).join(', '),
    value: Math.round(lines.reduce((sum, l) => sum + l.item.priceUsd * l.quantity, 0) * 100) / 100,
    currency: 'USD',
    num_items: lines.reduce((sum, l) => sum + l.quantity, 0),
  };
}

export function track(event: string, params: object, eventID?: string): void {
  if (typeof window.fbq === 'function') {
    window.fbq('track', event, params, ...(eventID ? [{ eventID }] : []));
  }
  if (TIKTOK_PIXEL_ID && hasAdsConsent()) {
    loadTikTok(TIKTOK_PIXEL_ID).track(
      event,
      tiktokParams(params as PixelParams),
      ...(eventID ? [{ event_id: eventID }] : []),
    );
  }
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
export function rememberPurchase(params: object, eventId: string): void {
  try {
    sessionStorage.setItem(PENDING_PURCHASE_KEY, JSON.stringify({ eventId, params }));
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
