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
  shippingDays: '7–13 business days',
  freeShipping: true,
  returnsDays: 30,
  supportEmail: 'TODO@off-shift.example',
  legal: {
    entity: 'TODO',
    address: 'TODO',
    country: 'TODO',
  },
};

export const site = defineSiteConfig({
  name: 'Off-Shift',
  legalName: 'Off-Shift',
  url: 'https://off-shift.example',
  description: 'Five small comfort tools for screen workers: one for the desk, four for the evening after.',
  locale: 'en_US',
  lang: 'en',
  privacyHref: '/privacy',
});
