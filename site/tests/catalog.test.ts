import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { catalog, bundles, products, bundleSavings, getItem } from '../src/data/catalog';
import { sourcing } from '../src/data/sourcing';

describe('Catalog Integrity', () => {
  it('has items defined in catalog', () => {
    expect(catalog.length).toBeGreaterThan(0);
    expect(products.length).toBeGreaterThan(0);
    expect(bundles.length).toBeGreaterThan(0);
  });

  it('has unique slugs across all catalog items', () => {
    const slugs = catalog.map((item) => item.slug);
    const uniqueSlugs = new Set(slugs);
    expect(uniqueSlugs.size).toBe(slugs.length);
  });

  it('has slugs matching ^[a-z0-9-]+$', () => {
    const slugRegex = /^[a-z0-9-]+$/;
    for (const item of catalog) {
      expect(item.slug).toMatch(slugRegex);
    }
  });

  describe('Bundles', () => {
    it('has valid includes pointing to existing products', () => {
      for (const bundle of bundles) {
        expect(bundle.includes).toBeDefined();
        expect(Array.isArray(bundle.includes)).toBe(true);
        expect(bundle.includes!.length).toBeGreaterThan(0);

        for (const includedSlug of bundle.includes!) {
          const item = getItem(includedSlug);
          expect(item, `Included product "${includedSlug}" not found in catalog`).toBeDefined();
          expect(item?.kind, `Included item "${includedSlug}" must be a product`).toBe('product');
        }
      }
    });

    it('has bundleSavings(b) > 0 for all bundles', () => {
      for (const bundle of bundles) {
        const savings = bundleSavings(bundle);
        expect(savings, `Bundle "${bundle.slug}" must have savings > 0`).toBeGreaterThan(0);
      }
    });
  });

  describe('Images', () => {
    it('verifies every image path referenced in catalog exists under site/public', () => {
      for (const item of catalog) {
        expect(item.images).toBeDefined();
        expect(item.images.length).toBeGreaterThan(0);

        for (const imgPath of item.images) {
          expect(imgPath.startsWith('/')).toBe(true);
          const relativePath = imgPath.replace(/^\//, '');
          const diskPath = path.resolve(__dirname, '../public', relativePath);
          expect(
            fs.existsSync(diskPath),
            `Image path "${imgPath}" for item "${item.slug}" does not exist at "${diskPath}"`
          ).toBe(true);
        }
      }
    });
  });

  describe('Videos', () => {
    it('verifies every video and poster referenced in catalog exists under site/public', () => {
      for (const item of catalog) {
        for (const v of item.videos ?? []) {
          for (const p of [v.src, v.poster]) {
            expect(p.startsWith('/')).toBe(true);
            const diskPath = path.resolve(__dirname, '../public', p.replace(/^\//, ''));
            expect(fs.existsSync(diskPath), `"${p}" for "${item.slug}" does not exist`).toBe(true);
          }
          expect(v.label.length).toBeGreaterThan(0);
        }
      }
    });
  });

  describe('Margins', () => {
    it('verifies gross margin >= 40% for every item using sourcing data', () => {
      for (const item of catalog) {
        let totalCost = 0;

        if (item.kind === 'product') {
          const source = sourcing[item.slug];
          expect(source, `Missing sourcing entry for product "${item.slug}"`).toBeDefined();
          totalCost = source.unitCostUsd + source.freightUsd;
        } else if (item.kind === 'bundle') {
          expect(item.includes).toBeDefined();
          totalCost = item.includes!.reduce((acc, includedSlug) => {
            const source = sourcing[includedSlug];
            expect(source, `Missing sourcing entry for bundled item "${includedSlug}"`).toBeDefined();
            return acc + source.unitCostUsd + source.freightUsd;
          }, 0);
        }

        const margin = (item.priceUsd - totalCost) / item.priceUsd;
        expect(
          margin,
          `Gross margin for item "${item.slug}" is ${(margin * 100).toFixed(1)}%, must be >= 40% (price: $${item.priceUsd}, cost: $${totalCost.toFixed(2)})`
        ).toBeGreaterThanOrEqual(0.40);
      }
    });
  });
});

describe('Homepage Clarity Contract', () => {
  it('verifies every product has a non-empty job and a lifestyleImage under public/', () => {
    for (const product of products) {
      expect(product.job, `Product "${product.slug}" is missing job`).toBeTruthy();
      expect(product.job!.trim().length, `Product "${product.slug}" has blank job`).toBeGreaterThan(0);
      expect(product.lifestyleImage, `Product "${product.slug}" is missing lifestyleImage`).toBeTruthy();
      expect(product.lifestyleImage!.startsWith('/')).toBe(true);

      const relativePath = product.lifestyleImage!.replace(/^\//, '');
      const diskPath = path.resolve(__dirname, '../public', relativePath);
      expect(
        fs.existsSync(diskPath),
        `Lifestyle image "${product.lifestyleImage}" for "${product.slug}" does not exist at "${diskPath}"`
      ).toBe(true);
    }
  });

  it('verifies every bundle has a non-empty label and all labels are distinct', () => {
    const labels = bundles.map((bundle) => {
      expect(bundle.label, `Bundle "${bundle.slug}" is missing label`).toBeTruthy();
      expect(bundle.label!.trim().length, `Bundle "${bundle.slug}" has blank label`).toBeGreaterThan(0);
      return bundle.label!;
    });
    expect(new Set(labels).size).toBe(bundles.length);
  });
});
