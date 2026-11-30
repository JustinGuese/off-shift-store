import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { catalog } from '../src/data/catalog';
import { evidence, highlights } from '../src/data/science';
import { competitors, priceNote } from '../src/data/competitors';

// Banned claims per policy / instructions:
// cure, treat(s/ment), heal(s/ing), pain relief, relieves pain, fixes/corrects posture,
// medical-grade, clinically, FDA, doctor-recommended, anti-aging, therapy claims
// (note: "therapy" only allowed inside product name "red light face mask", but prefer "LED light mask").
const BANNED_PATTERNS: { name: string; regex: RegExp; allowedException?: RegExp }[] = [
  { name: 'cure', regex: /\bcure(s|d|ing)?\b/i },
  { name: 'treat/treatment', regex: /\btreat(s|ed|ing|ment|ments)?\b/i },
  { name: 'heal/healing', regex: /\bheal(s|ed|ing)?\b/i },
  { name: 'pain relief', regex: /\bpain[\s-]+relief\b/i },
  { name: 'relieves pain', regex: /\brelieve(s|d|ing)?[\s-]+pain\b/i },
  { name: 'fixes/corrects posture', regex: /\b(fix(es|ed|ing)?|correct(s|ed|ing)?)\s+posture\b/i },
  { name: 'medical-grade', regex: /\bmedical[\s-]+grade\b/i },
  { name: 'clinically', regex: /\bclinical(ly)?\b/i },
  { name: 'FDA', regex: /\bFDA\b/ },
  { name: 'doctor-recommended', regex: /\bdoctor[\s-]+recommended\b/i },
  { name: 'anti-aging', regex: /\banti[\s-]+aging\b/i },
  // Studies are about device types, never proof for our product.
  { name: 'proof/proven', regex: /\b(proof|proven|proves)\b/i },
  {
    name: 'therapy',
    regex: /\btherap(y|ies|eutic)\b/i,
    // only allowed inside product name "red light face mask", but prefer "LED light mask"
    allowedException: /\bred[\s-]+light(?:\s+face)?\s+therapy(?:\s+face)?\s+mask\b/i,
  },
];

function extractStrings(obj: unknown): string[] {
  const strings: string[] = [];
  function recurse(val: unknown) {
    if (typeof val === 'string') {
      strings.push(val);
    } else if (Array.isArray(val)) {
      for (const item of val) recurse(item);
    } else if (val && typeof val === 'object') {
      for (const key of Object.keys(val)) {
        recurse((val as Record<string, unknown>)[key]);
      }
    }
  }
  recurse(obj);
  return strings;
}

function findFilesRecursive(dir: string, extension: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...findFilesRecursive(fullPath, extension));
    } else if (entry.isFile() && entry.name.endsWith(extension)) {
      files.push(fullPath);
    }
  }
  return files;
}

function checkBannedClaims(text: string, contextDescription: string) {
  for (const pattern of BANNED_PATTERNS) {
    if (pattern.regex.test(text)) {
      if (pattern.allowedException && pattern.allowedException.test(text)) {
        continue;
      }
      throw new Error(
        `Banned claim "${pattern.name}" matched by regex ${pattern.regex} in ${contextDescription}:\n"${text}"`
      );
    }
  }
}

describe('Copy Guard', () => {
  describe('Catalog strings check', () => {
    it('contains no banned health/medical claims across all catalog strings', () => {
      const strings = extractStrings(catalog);
      for (const str of strings) {
        checkBannedClaims(str, 'catalog data');
      }
    });
  });

  describe('Research + competitor data (guarded fields only)', () => {
    // Exempt on purpose: study title/journal/design/found/limits/industryLink (third-party
    // research, rendered verbatim) and competitor name/regulatoryStatus/notVerified (brand facts).
    it('topic labels, verdicts, caveats, device notes and highlights are clean', () => {
      for (const t of evidence) {
        for (const str of [t.label, t.verdict, t.ourDevice, ...t.caveats]) {
          checkBannedClaims(str, `science.ts topic ${t.slug}`);
        }
      }
      for (const [slug, str] of Object.entries(highlights)) {
        checkBannedClaims(str, `science.ts highlight ${slug}`);
      }
    });

    it('competitor specs and the price note are clean', () => {
      checkBannedClaims(priceNote, 'competitors.ts priceNote');
      for (const c of competitors) {
        for (const str of c.specs) checkBannedClaims(str, `competitors.ts ${c.id} specs`);
      }
    });
  });

  describe('Journal articles check', () => {
    it('contains no banned claims in any journal .mdx file', () => {
      const dir = path.resolve(__dirname, '../src/content/journal');
      for (const file of findFilesRecursive(dir, '.mdx')) {
        checkBannedClaims(fs.readFileSync(file, 'utf-8'), `journal ${path.basename(file)}`);
      }
    });
  });

  describe('Astro templates check', () => {
    it('contains no banned claims in any .astro file under site/src/', () => {
      const srcDir = path.resolve(__dirname, '../src');
      const astroFiles = findFilesRecursive(srcDir, '.astro');

      // Gracefully scan existing files; if none exist yet, test passes.
      for (const file of astroFiles) {
        const content = fs.readFileSync(file, 'utf-8');
        checkBannedClaims(content, `Astro file ${path.relative(srcDir, file)}`);
      }
    });
  });

  describe('Sourcing data leak protection', () => {
    it('ensures no file under pages, components, layouts, or scripts imports data/sourcing', () => {
      const clientDirs = ['pages', 'components', 'layouts', 'scripts'];
      const forbiddenImportRegex = /(?:from\s+['"][^'"]*data\/sourcing(?:\.ts)?['"]|import\s*\(['"][^'"]*data\/sourcing(?:\.ts)?['"]\)|import\s+[^'"]*['"][^'"]*data\/sourcing(?:\.ts)?['"])/;

      for (const subDir of clientDirs) {
        const fullDir = path.resolve(__dirname, '../src', subDir);
        if (!fs.existsSync(fullDir)) continue;

        const files = [
          ...findFilesRecursive(fullDir, '.astro'),
          ...findFilesRecursive(fullDir, '.ts'),
          ...findFilesRecursive(fullDir, '.js'),
          ...findFilesRecursive(fullDir, '.mjs'),
        ];

        for (const file of files) {
          const content = fs.readFileSync(file, 'utf-8');
          expect(
            forbiddenImportRegex.test(content),
            `Client-facing file "${file}" imports "data/sourcing". Sourcing costs must never leak to client!`
          ).toBe(false);
        }
      }
    });
  });
});
