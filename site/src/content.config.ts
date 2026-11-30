import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const journal = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/journal' }),
  schema: z.object({
    title: z.string().max(90),
    description: z.string().max(170),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    kind: z.enum(['guide', 'comparison', 'list']),
    /** Catalog slugs this article features (product or bundle). */
    products: z.array(z.string()).default([]),
    /** competitors.ts category, for comparison articles. */
    competitorCategory: z.enum(['led-mask', 'posture', 'eye-mask', 'neck', 'scalp']).optional(),
  }),
});

export const collections = { journal };
