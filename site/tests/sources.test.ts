import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { evidence, featuredSourceIds, highlights } from '../src/data/science';
import { competitors } from '../src/data/competitors';
import { getItem } from '../src/data/catalog';

const research = fs.readFileSync(
  path.resolve(__dirname, '../../data/research_science_competitors_2026-11-30.md'),
  'utf-8'
);

describe('Sources are the verified ones', () => {
  it('every study url/doiUrl appears verbatim in the research file', () => {
    for (const t of evidence) {
      for (const s of t.sources) {
        expect(research.includes(s.url), `${s.id} url not in research file`).toBe(true);
        if (s.doiUrl) expect(research.includes(s.doiUrl), `${s.id} doi not in research file`).toBe(true);
      }
    }
  });

  it('every competitor url appears verbatim in the research file', () => {
    for (const c of competitors) {
      expect(research.includes(c.url), `${c.id} url not in research file`).toBe(true);
    }
  });

  it('featured ids exist, hair-growth studies are never featured, every topic has a highlight', () => {
    for (const t of evidence) {
      const ids = featuredSourceIds[t.slug];
      expect(ids?.length, `no featured sources for ${t.slug}`).toBeGreaterThan(0);
      for (const id of ids) {
        expect(t.sources.some((s) => s.id === id), `${id} not in topic ${t.slug}`).toBe(true);
      }
      expect(highlights[t.slug], `no highlight for ${t.slug}`).toBeTruthy();
      if (t.slug !== 'general') expect(getItem(t.slug), `${t.slug} not in catalog`).toBeDefined();
    }
    const all = Object.values(featuredSourceIds).flat();
    expect(all).not.toContain('koyama-2016');
    expect(all).not.toContain('english-2019');
  });
});
