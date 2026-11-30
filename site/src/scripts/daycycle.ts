/**
 * Off-Shift Day Cycle Controller
 *
 * Maps scroll position across chapters (data-time="HH:MM" and data-phase="<stop>")
 * to the sticky monospace clock text and interpolates OKLCH color custom properties on <html>.
 *
 * Features:
 * - rAF-throttled, passive scroll listener
 * - Continuous OKLCH interpolation between stops
 * - prefers-reduced-motion: reduce snaps per chapter without smooth interpolation
 * - Dynamic glow intensity scaling for the 22:00 climax section
 * - Desktop magnetic hover on primary CTAs (<= 6px travel)
 */

interface ColorStop {
  bg: [number, number, number];
  bg2: [number, number, number];
  ink: [number, number, number];
  inkSoft: [number, number, number];
  glow: [number, number, number];
}

const PHASE_COLORS: Record<string, ColorStop> = {
  morning: {
    bg: [0.97, 0.008, 240],
    bg2: [0.93, 0.012, 240],
    ink: [0.22, 0.02, 250],
    inkSoft: [0.44, 0.025, 245],
    glow: [0.85, 0.06, 230],
  },
  afternoon: {
    bg: [0.94, 0.02, 90],
    bg2: [0.89, 0.03, 88],
    ink: [0.24, 0.02, 70],
    inkSoft: [0.46, 0.025, 70],
    glow: [0.88, 0.08, 90],
  },
  dusk: {
    bg: [0.82, 0.07, 62],
    bg2: [0.77, 0.08, 56],
    ink: [0.20, 0.03, 40],
    inkSoft: [0.34, 0.03, 40],
    glow: [0.80, 0.14, 60],
  },
  evening: {
    bg: [0.26, 0.04, 35],
    bg2: [0.32, 0.05, 35],
    ink: [0.93, 0.02, 70],
    inkSoft: [0.74, 0.025, 65],
    glow: [0.60, 0.15, 40],
  },
  glow: {
    bg: [0.20, 0.07, 25],
    bg2: [0.26, 0.09, 25],
    ink: [0.95, 0.02, 40],
    inkSoft: [0.76, 0.03, 38],
    glow: [0.63, 0.21, 28],
  },
  night: {
    bg: [0.15, 0.015, 30],
    bg2: [0.20, 0.02, 32],
    ink: [0.92, 0.015, 60],
    inkSoft: [0.72, 0.02, 55],
    glow: [0.55, 0.12, 30],
  },
};

function parseTimeToMinutes(timeStr: string): number {
  const parts = timeStr.split(':').map((s) => parseInt(s, 10));
  if (parts.length < 2 || isNaN(parts[0]) || isNaN(parts[1])) return 540; // fallback 09:00
  return parts[0] * 60 + parts[1];
}

function formatMinutesToTime(totalMins: number): string {
  const clamped = Math.max(0, Math.min(1439, Math.round(totalMins)));
  const hours = Math.floor(clamped / 60);
  const mins = clamped % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

function interpolateOklch(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): string {
  const L = c1[0] + (c2[0] - c1[0]) * t;
  const C = c1[1] + (c2[1] - c1[1]) * t;

  let dH = (c2[2] - c1[2]) % 360;
  if (dH > 180) dH -= 360;
  if (dH < -180) dH += 360;
  const H = (c1[2] + dH * t + 360) % 360;

  return `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${H.toFixed(1)})`;
}

export function initDayCycle(): void {
  const clockTimeEl = document.querySelector<HTMLElement>('.story-clock__time');
  const chapters = Array.from(document.querySelectorAll<HTMLElement>('[data-time][data-phase]'));
  const glowSection = document.querySelector<HTMLElement>('[data-climax="glow"]');

  if (chapters.length === 0) return;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionQuery.matches;
  reducedMotionQuery.addEventListener('change', (e) => {
    prefersReducedMotion = e.matches;
  });

  const root = document.documentElement;
  let ticking = false;

  interface ChapterCheckpoint {
    element: HTMLElement;
    timeStr: string;
    minutes: number;
    phase: string;
    top: number;
  }

  function getCheckpoints(): ChapterCheckpoint[] {
    return chapters.map((el) => {
      const rect = el.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const timeStr = el.getAttribute('data-time') || '09:00';
      const phase = el.getAttribute('data-phase') || 'morning';
      return {
        element: el,
        timeStr,
        minutes: parseTimeToMinutes(timeStr),
        phase,
        top,
      };
    });
  }

  let checkpoints = getCheckpoints();

  function getHeaderHeight(): number {
    const header = document.querySelector<HTMLElement>('.site-header') || document.querySelector<HTMLElement>('header');
    return header ? header.getBoundingClientRect().height || header.offsetHeight || 80 : 80;
  }

  window.addEventListener('resize', () => {
    checkpoints = getCheckpoints();
  }, { passive: true });

  window.addEventListener('load', () => {
    checkpoints = getCheckpoints();
    update();
  }, { passive: true });

  function update() {
    ticking = false;
    const scrollY = window.scrollY;
    const viewportHeight = window.innerHeight;
    const headerHeight = getHeaderHeight();
    const focusPoint = scrollY + headerHeight;

    // Find bounding checkpoints
    let prevIndex = 0;
    for (let i = 0; i < checkpoints.length; i++) {
      if (checkpoints[i].top <= focusPoint) {
        prevIndex = i;
      } else {
        break;
      }
    }

    const nextIndex = Math.min(checkpoints.length - 1, prevIndex + 1);
    const prev = checkpoints[prevIndex];
    const next = checkpoints[nextIndex];

    let t = 0;
    if (prevIndex !== nextIndex && next.top > prev.top) {
      t = Math.max(0, Math.min(1, (focusPoint - prev.top) / (next.top - prev.top)));
    }

    // Clamp hero to 09:00
    let interpolatedMinutes: number;
    let dominantPhase: string;

    if (scrollY <= 0 || focusPoint <= checkpoints[0].top) {
      interpolatedMinutes = checkpoints[0].minutes;
      dominantPhase = checkpoints[0].phase;
      t = 0;
    } else {
      interpolatedMinutes = prev.minutes + (next.minutes - prev.minutes) * t;
      dominantPhase = t >= 0.5 ? next.phase : prev.phase;
    }

    const timeDisplay = formatMinutesToTime(interpolatedMinutes);

    if (clockTimeEl) {
      clockTimeEl.textContent = timeDisplay;
    }

    // Active phase
    if (root.getAttribute('data-phase') !== dominantPhase) {
      root.setAttribute('data-phase', dominantPhase);
    }

    // OKLCH Color interpolation
    if (!prefersReducedMotion) {
      const colors1 = PHASE_COLORS[prev.phase] || PHASE_COLORS.morning;
      const colors2 = PHASE_COLORS[next.phase] || PHASE_COLORS.morning;

      root.style.setProperty('--bg', interpolateOklch(colors1.bg, colors2.bg, t));
      root.style.setProperty('--bg-2', interpolateOklch(colors1.bg2, colors2.bg2, t));
      root.style.setProperty('--ink', interpolateOklch(colors1.ink, colors2.ink, t));
      root.style.setProperty('--ink-soft', interpolateOklch(colors1.inkSoft, colors2.inkSoft, t));
      root.style.setProperty('--glow', interpolateOklch(colors1.glow, colors2.glow, t));
    } else {
      root.style.removeProperty('--bg');
      root.style.removeProperty('--bg-2');
      root.style.removeProperty('--ink');
      root.style.removeProperty('--ink-soft');
      root.style.removeProperty('--glow');
    }

    // Glow Climax Progress calculation
    if (glowSection && !prefersReducedMotion) {
      const glowRect = glowSection.getBoundingClientRect();
      const sectionHeight = glowRect.height;
      const sectionTop = glowRect.top;
      // When entering viewport from bottom to top
      const progress = Math.max(0, Math.min(1, 1 - sectionTop / (viewportHeight + sectionHeight)));
      const intensity = 0.4 + 0.6 * Math.sin(progress * Math.PI);
      glowSection.style.setProperty('--glow-intensity', intensity.toFixed(3));
    }
  }

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  update();

  // Desktop Magnetic Hover for Primary CTAs
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion) {
    const magneticElements = document.querySelectorAll<HTMLElement>('[data-magnetic]');
    magneticElements.forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const deltaX = (e.clientX - centerX) * 0.15;
        const deltaY = (e.clientY - centerY) * 0.15;
        const clampedX = Math.max(-6, Math.min(6, deltaX));
        const clampedY = Math.max(-6, Math.min(6, deltaY));
        el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
      });

      el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDayCycle);
  } else {
    initDayCycle();
  }
}
