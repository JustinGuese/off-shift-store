import type { APIRoute } from 'astro';
import { catalog } from '../data/catalog';
import { site } from '../config/site';

// Product feed that Meta Commerce Manager fetches on a schedule.
const COLUMNS = [
  'id',
  'title',
  'description',
  'availability',
  'condition',
  'price',
  'link',
  'image_link',
  'additional_image_link',
  'brand',
] as const;

const quote = (value: string) => `"${value.replace(/"/g, '""')}"`;
const absolute = (path: string) => new URL(path, site.url).toString();

export const GET: APIRoute = () => {
  const rows = catalog.map((item) => {
    const row: Record<(typeof COLUMNS)[number], string> = {
      id: item.slug,
      title: item.name,
      description: item.description.join(' '),
      availability: 'in stock',
      condition: 'new',
      price: `${item.priceUsd.toFixed(2)} USD`,
      link: absolute(`/shop/${item.slug}/`),
      image_link: absolute(item.images[0]),
      additional_image_link: item.images.slice(1).map(absolute).join(','),
      brand: site.name,
    };
    return COLUMNS.map((column) => quote(row[column])).join(',');
  });

  return new Response([COLUMNS.join(','), ...rows].join('\n') + '\n', {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
};
