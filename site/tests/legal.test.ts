import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { CONSENT_REOPEN_ATTR } from '@justinguese/astro-kit/lib/consent';
import { store } from '../src/config/site';

const SRC_DIR = path.resolve(__dirname, '../src');
const PAGES_DIR = path.join(SRC_DIR, 'pages');

function extractStrings(val: unknown): string[] {
  if (typeof val === 'string') return [val];
  if (Array.isArray(val)) return val.flatMap(extractStrings);
  if (val && typeof val === 'object') {
    return Object.values(val).flatMap(extractStrings);
  }
  return [];
}

function splitAstro(source: string): { frontmatter: string; template: string } {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { frontmatter: '', template: source };
  return { frontmatter: match[1], template: match[2] };
}

function collectFilesRecursive(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFilesRecursive(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

function extractRootHrefs(html: string): string[] {
  const hrefs: string[] = [];
  for (const match of html.matchAll(/\bhref=["'](\/[^"']*)["']/g)) {
    hrefs.push(match[1]);
  }
  return hrefs;
}

function pageExistsForHref(pagesDir: string, href: string): boolean {
  const cleanPath = href.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
  if (cleanPath === '/') {
    return fs.existsSync(path.join(pagesDir, 'index.astro'));
  }
  const slug = cleanPath.replace(/^\/+/, '');
  return (
    fs.existsSync(path.join(pagesDir, `${slug}.astro`)) ||
    fs.existsSync(path.join(pagesDir, slug, 'index.astro'))
  );
}

/**
 * Computes the Astro expression `{ ... }` nesting depth immediately before `targetTag`
 * (e.g. `<CookieBanner`), ignoring braces inside HTML comments and tag attributes.
 */
function expressionDepthAtTag(template: string, targetTag: string): number {
  const targetIndex = template.indexOf(targetTag);
  if (targetIndex === -1) return -1;

  let depth = 0;
  let i = 0;

  while (i < targetIndex) {
    if (template.startsWith('<!--', i)) {
      const commentEnd = template.indexOf('-->', i + 4);
      i = commentEnd === -1 ? targetIndex : commentEnd + 3;
      continue;
    }

    const ch = template[i];
    if (ch === '{') {
      depth++;
      i++;
      continue;
    }
    if (ch === '}') {
      depth = Math.max(0, depth - 1);
      i++;
      continue;
    }

    // Skip over open/close tag internals so attribute expressions don't alter outer depth.
    if (ch === '<' && /[A-Za-z!/]/.test(template[i + 1] ?? '')) {
      let inQuote: string | null = null;
      let attrBraceDepth = 0;
      i++;
      while (i < targetIndex) {
        const c = template[i];
        if (inQuote) {
          if (c === '\\') {
            i += 2;
            continue;
          }
          if (c === inQuote) inQuote = null;
        } else if (c === '"' || c === "'" || c === '`') {
          inQuote = c;
        } else if (c === '{') {
          attrBraceDepth++;
        } else if (c === '}' && attrBraceDepth > 0) {
          attrBraceDepth--;
        } else if (c === '>' && attrBraceDepth === 0) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    i++;
  }

  return depth;
}

describe('Legal & consent compliance', () => {
  it('has no TODO in store and sets supportEmail to info@off-shift.shop', () => {
    expect(store.supportEmail).toBe('info@off-shift.shop');
    const strings = extractStrings(store);
    expect(strings.length).toBeGreaterThan(0);
    for (const value of strings) {
      expect(value).not.toMatch(/TODO/i);
    }
  });

  it('every /... legal link in Header.astro and Footer.astro has a matching page file', () => {
    const headerSource = fs.readFileSync(path.join(SRC_DIR, 'components/Header.astro'), 'utf-8');
    const footerSource = fs.readFileSync(path.join(SRC_DIR, 'components/Footer.astro'), 'utf-8');

    const headerLegalHrefs = extractRootHrefs(splitAstro(headerSource).template).filter(
      (href) => href === '/legal'
    );
    expect(headerLegalHrefs).toContain('/legal');

    const footerLegalSectionMatch = splitAstro(footerSource).template.match(
      /Legal\s*(?:&amp;|&)\s*Info<\/h3>\s*<ul[^>]*>([\s\S]*?)<\/ul>/i
    );
    expect(footerLegalSectionMatch, 'Footer.astro missing Legal & Info link list').not.toBeNull();

    const footerLegalHrefs = extractRootHrefs(footerLegalSectionMatch![1]);
    expect(footerLegalHrefs.length).toBeGreaterThan(0);

    for (const href of [...headerLegalHrefs, ...footerLegalHrefs]) {
      expect(
        pageExistsForHref(PAGES_DIR, href),
        `Legal link "${href}" has no matching page file in site/src/pages/`
      ).toBe(true);
    }
  });

  it('Base.astro renders CookieBanner unconditionally and passes ga4Id and metaPixelId to Consent; Footer.astro carries CONSENT_REOPEN_ATTR', () => {
    const baseSource = fs.readFileSync(path.join(SRC_DIR, 'layouts/Base.astro'), 'utf-8');
    const footerSource = fs.readFileSync(path.join(SRC_DIR, 'components/Footer.astro'), 'utf-8');
    const baseTemplate = splitAstro(baseSource).template;
    const footerTemplate = splitAstro(footerSource).template;

    const consentMatch = baseTemplate.match(/<Consent\b([\s\S]*?)\/>/);
    expect(consentMatch, 'Base.astro must render <Consent />').not.toBeNull();
    expect(consentMatch![1]).toMatch(/\bga4Id=\{\s*site\.ga4Id\s*\}/);
    expect(consentMatch![1]).toMatch(/\bmetaPixelId=\{\s*site\.metaPixelId\s*\}/);

    expect(baseTemplate).toMatch(/<CookieBanner\b/);
    expect(expressionDepthAtTag(baseTemplate, '<CookieBanner')).toBe(0);

    expect(footerSource).toContain("from '@justinguese/astro-kit/lib/consent'");
    expect(
      footerTemplate.includes('CONSENT_REOPEN_ATTR') || footerTemplate.includes(CONSENT_REOPEN_ATTR),
      'Footer.astro must render an element carrying CONSENT_REOPEN_ATTR'
    ).toBe(true);
  });

  it('no page in site/src/pages/ contains ec.europa.eu/consumers/odr', () => {
    const pageFiles = collectFilesRecursive(PAGES_DIR);
    expect(pageFiles.length).toBeGreaterThan(0);
    for (const file of pageFiles) {
      const content = fs.readFileSync(file, 'utf-8');
      expect(
        content,
        `Page ${path.relative(PAGES_DIR, file)} still references ec.europa.eu/consumers/odr`
      ).not.toMatch(/ec\.europa\.eu\/consumers\/odr/i);
    }
  });
});
