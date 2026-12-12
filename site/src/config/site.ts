import { defineSiteConfig } from '@justinguese/astro-kit/lib/site';

export const FUNNEL_SITE = 'offshift';
export const FUNNEL_API =
  import.meta.env.PUBLIC_FUNNEL_API || 'https://ecommerce-api.datafortress.cloud';

export function apiUrl(path: string): string {
  const base = FUNNEL_API.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

export const store = {
  shippingDays: '7–15 business days',
  // Must match `shipping_countries` for offshift in the funnel API's sites.yaml.
  shipsTo: 'the United States, Canada, the United Kingdom, Australia, Switzerland and the European Union',
  importFeesNote:
    'Orders delivered outside the United States may be charged import taxes, duties or handling fees by customs or the local carrier. These are not included in our prices and are paid by the recipient.',
  freeShipping: true,
  returnsDays: 30,
  supportEmail: 'info@off-shift.shop',
  legal: {
    entity: 'DataFortress.cloud GmbH',
    address: 'Gewerbestraße 13, 82064 Straßlach-Dingharting',
    country: 'Germany',
    representative: 'Justin Guese',
    registerCourt: 'Amtsgericht München',
    registerNumber: 'HRB 307721',
    vatId: 'DE345185498',
  },
};

export const site = defineSiteConfig({
  name: 'Off-Shift',
  legalName: 'Off-Shift',
  url: 'https://off-shift.shop',
  description: 'Five small comfort tools for screen workers: one for the desk, four for the evening after.',
  locale: 'en_US',
  lang: 'en',
  privacyHref: '/privacy',
  ga4Id: import.meta.env.PUBLIC_GA4_ID || undefined,
  metaPixelId: import.meta.env.PUBLIC_META_PIXEL_ID || undefined,
});

// Not part of the astro-kit config: the TikTok pixel is loaded by lib/pixel.ts.
export const TIKTOK_PIXEL_ID = import.meta.env.PUBLIC_TIKTOK_PIXEL_ID || undefined;
