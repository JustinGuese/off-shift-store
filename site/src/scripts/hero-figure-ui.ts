/**
 * Hero figure — UI layer (no WebGL).
 *
 * Owns selection state, the hotspot buttons and the detail card. Works on its
 * own (static fallback list when WebGL is unavailable); the 3D module
 * subscribes to selection changes and reports hover / clicks back.
 */

export interface HeroPart {
  n: string;
  slug: string;
  name: string;
  ritualTime: string;
  chapterTitle: string;
  tagline: string;
  story: string;
  priceUsd: number;
}

export interface HeroFigureUI {
  parts: HeroPart[];
  root: HTMLElement;
  spots: Map<string, HTMLButtonElement>;
  selected(): string | null;
  select(slug: string | null, opts?: { focusCard?: boolean }): void;
  onSelect(fn: (slug: string | null) => void): void;
  setHover(slug: string | null): void;
  onToggle(fn: () => void): void;
  setToggleLabel(exploded: boolean): void;
  ready(): void;
  fallback(): void;
}

const money = (n: number) => `$${n.toFixed(2)}`;

export function initHeroFigureUI(root: HTMLElement): HeroFigureUI {
  const parts: HeroPart[] = JSON.parse(root.dataset.parts ?? '[]');
  const bySlug = new Map(parts.map((p) => [p.slug, p]));

  const spots = new Map<string, HTMLButtonElement>();
  root.querySelectorAll<HTMLButtonElement>('[data-hf-spot]').forEach((b) => {
    spots.set(b.dataset.hfSpot!, b);
  });

  const card = root.querySelector<HTMLElement>('[data-hf-card]')!;
  const q = <T extends HTMLElement>(sel: string) => card.querySelector<T>(sel)!;
  const cardN = q('[data-hf-card-n]');
  const cardTime = q('[data-hf-card-time]');
  const cardChapter = q('[data-hf-card-chapter]');
  const cardName = q('[data-hf-card-name]');
  const cardTagline = q('[data-hf-card-tagline]');
  const cardStory = q('[data-hf-card-story]');
  const cardPrice = q('[data-hf-card-price]');
  const cardLink = q<HTMLAnchorElement>('[data-hf-card-link]');
  const closeBtn = q<HTMLButtonElement>('[data-hf-close]');
  const nextBtn = q<HTMLButtonElement>('[data-hf-next]');
  const toggle = root.querySelector<HTMLButtonElement>('[data-hf-toggle]')!;
  const toggleLabel = root.querySelector<HTMLElement>('[data-hf-toggle-label]')!;

  let current: string | null = null;
  let opener: HTMLElement | null = null;
  const listeners: ((slug: string | null) => void)[] = [];
  const toggleListeners: (() => void)[] = [];

  function fill(p: HeroPart) {
    cardN.textContent = p.n;
    cardTime.textContent = p.ritualTime;
    cardChapter.textContent = p.chapterTitle;
    cardName.textContent = p.name;
    cardTagline.textContent = p.tagline;
    cardStory.textContent = p.story;
    cardPrice.textContent = money(p.priceUsd);
    cardLink.href = `/shop/${p.slug}`;
    const idx = parts.indexOf(p);
    nextBtn.textContent = idx === parts.length - 1 ? 'Back to the start' : 'Next piece';
  }

  function select(slug: string | null, opts: { focusCard?: boolean } = {}) {
    if (slug === current) return;
    const prev = current;
    current = slug;

    spots.forEach((b, s) => {
      const on = s === slug;
      b.setAttribute('aria-expanded', String(on));
      b.classList.toggle('is-active', on);
    });
    root.classList.toggle('hf--has-selection', slug !== null);

    if (slug) {
      const p = bySlug.get(slug);
      if (!p) return;
      if (!prev) opener = (document.activeElement as HTMLElement) ?? null;
      fill(p);
      card.hidden = false;
      // restart the entrance animation on every change
      card.classList.remove('is-in');
      void card.offsetWidth;
      card.classList.add('is-in');
      if (opts.focusCard) cardName.focus({ preventScroll: true });
      // stacked layout: make sure the card below the figure is on screen
      if (window.matchMedia('(max-width: 767px)').matches) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        requestAnimationFrame(() => card.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }));
      }
    } else {
      card.classList.remove('is-in');
      card.hidden = true;
      const back = prev ? spots.get(prev) : null;
      if (opts.focusCard !== false && (opener || back) && root.contains(document.activeElement)) {
        (back ?? opener)?.focus({ preventScroll: true });
      }
      opener = null;
    }
    listeners.forEach((fn) => fn(slug));
  }

  spots.forEach((b, slug) => {
    b.addEventListener('click', () => {
      select(current === slug ? null : slug, { focusCard: false });
    });
  });

  closeBtn.addEventListener('click', () => select(null));

  nextBtn.addEventListener('click', () => {
    const idx = parts.findIndex((p) => p.slug === current);
    const next = parts[(idx + 1) % parts.length];
    select(next.slug, { focusCard: true });
  });

  toggle.addEventListener('click', () => toggleListeners.forEach((fn) => fn()));

  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && current) {
      e.preventDefault();
      select(null);
    }
  });

  return {
    parts,
    root,
    spots,
    selected: () => current,
    select,
    onSelect: (fn) => listeners.push(fn),
    setHover(slug) {
      spots.forEach((b, s) => b.classList.toggle('is-hover', s === slug));
    },
    onToggle: (fn) => toggleListeners.push(fn),
    setToggleLabel(exploded) {
      toggleLabel.textContent = exploded ? 'Put it all on' : 'Take it apart';
      toggle.setAttribute('aria-pressed', String(exploded));
    },
    ready() {
      root.classList.add('hf--ready');
      toggle.hidden = false;
    },
    fallback() {
      root.classList.add('hf--static');
    },
  };
}
