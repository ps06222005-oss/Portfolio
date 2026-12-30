/**
 * Unified Motion Design System — Signature Interaction Architecture
 * Centralized timing, easing, spring, stagger, and accessible animation utilities
 * shared across the main portfolio and the lazy-loaded 3D experience.
 * Zero external animation dependencies. Zero duplicate rAF loops.
 */

export const MOTION_TOKENS = {
  duration: {
    micro: 120,
    fast: 180,
    base: 280,
    editorial: 520,
    cinematic: 720,
    landingTotal: 780,
  },
  easing: {
    outExpo: 'cubic-bezier(0.16, 1, 0.3, 1)',
    inOutQuart: 'cubic-bezier(0.76, 0, 0.24, 1)',
    settle: 'cubic-bezier(0.22, 1, 0.36, 1)',
    exit: 'cubic-bezier(0.4, 0, 1, 1)',
  },
  spring: {
    cursorStiffness: 18,
    cursorVelocityScale: 0.011,
    cursorMaxStretch: 0.28,
    magneticX: 0.14,
    magneticY: 0.16,
  },
  stagger: {
    charMs: 22,
    wordMs: 48,
    navMs: 42,
    itemMs: 55,
  },
} as const;

export type MotionDirection = 'up' | 'down' | 'left' | 'right';

export interface MagneticOptions {
  strengthX?: number;
  strengthY?: number;
  maxShiftPx?: number;
}

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_QUERY).matches;
}

export function hasFinePointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

/**
 * Splits a display word into clipped character reveal spans.
 * Parent element should carry an aria-label with the full text for screen readers.
 */
export function renderSplitChars(
  text: string,
  baseDelayMs = 0,
  stepMs: number = MOTION_TOKENS.stagger.charMs
): string {
  return Array.from(text)
    .map((char, idx) => {
      const safeChar = char === ' ' ? '&nbsp;' : escapeHtmlChar(char);
      const delay = baseDelayMs + idx * stepMs;
      return `<span class="char-mask" aria-hidden="true"><span class="char-inner" style="--char-delay:${delay}ms">${safeChar}</span></span>`;
    })
    .join('');
}

/**
 * Renders dual-layer rolling text for buttons and interactive nav links.
 * The duplicate visual copy is hidden from assistive technology.
 */
export function renderRollingLabel(label: string, className = 'btn-roll'): string {
  const safe = escapeHtmlString(label);
  return `<span class="${className}"><span class="${className}-track"><span class="${className}-text">${safe}</span><span class="${className}-text is-clone" aria-hidden="true">${safe}</span></span></span>`;
}

/**
 * Binds subtle magnetic pull, localized spotlight coordinates (--mx/--my),
 * and direction-aware fill origin (--fill-origin) on interactive elements.
 * Returns a cleanup function.
 */
export function bindMagneticElement(
  el: HTMLElement,
  options: MagneticOptions = {}
): () => void {
  if (el.dataset.magneticBound === 'true') {
    return () => {};
  }
  el.dataset.magneticBound = 'true';

  const strengthX = options.strengthX ?? MOTION_TOKENS.spring.magneticX;
  const strengthY = options.strengthY ?? MOTION_TOKENS.spring.magneticY;
  const maxShift = options.maxShiftPx ?? 9;

  const updatePointerOrigin = (e: PointerEvent) => {
    const rect = el.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    const rx = (lx / Math.max(rect.width, 1)) * 100;
    const ry = (ly / Math.max(rect.height, 1)) * 100;
    el.style.setProperty('--mx', `${rx.toFixed(1)}%`);
    el.style.setProperty('--my', `${ry.toFixed(1)}%`);

    // Direction-aware hover fill origin based on entry half
    const fromLeft = lx < rect.width * 0.5;
    el.style.setProperty('--fill-origin', fromLeft ? 'left center' : 'right center');
  };

  const onEnter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    updatePointerOrigin(e);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    updatePointerOrigin(e);
    const rect = el.getBoundingClientRect();
    const rawX = (e.clientX - (rect.left + rect.width * 0.5)) * strengthX;
    const rawY = (e.clientY - (rect.top + rect.height * 0.5)) * strengthY;
    const shiftX = clamp(rawX, -maxShift, maxShift);
    const shiftY = clamp(rawY, -maxShift, maxShift);
    el.style.setProperty('--mag-x', `${shiftX.toFixed(2)}px`);
    el.style.setProperty('--mag-y', `${shiftY.toFixed(2)}px`);
  };

  const onLeave = () => {
    el.style.setProperty('--mag-x', '0px');
    el.style.setProperty('--mag-y', '0px');
  };

  el.addEventListener('pointerenter', onEnter, { passive: true });
  el.addEventListener('pointermove', onMove, { passive: true });
  el.addEventListener('pointerleave', onLeave, { passive: true });

  return () => {
    delete el.dataset.magneticBound;
    el.removeEventListener('pointerenter', onEnter);
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerleave', onLeave);
    el.style.removeProperty('--mag-x');
    el.style.removeProperty('--mag-y');
  };
}

/**
 * Adds localized cursor lighting (--card-mx / --card-my) onto surface elements
 * such as project cards or preview panels.
 */
export function bindCardSpotlight(el: HTMLElement): () => void {
  if (el.dataset.spotlightBound === 'true') {
    return () => {};
  }
  el.dataset.spotlightBound = 'true';

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    el.style.setProperty('--card-mx', `${x.toFixed(1)}%`);
    el.style.setProperty('--card-my', `${y.toFixed(1)}%`);
  };

  el.addEventListener('pointermove', onMove, { passive: true });
  return () => {
    delete el.dataset.spotlightBound;
    el.removeEventListener('pointermove', onMove);
  };
}

/**
 * Syncs root CSS motion custom properties once at startup so JS and CSS share
 * one authoritative timing source.
 */
export function syncMotionTokensToCSS(): void {
  const s = document.documentElement.style;
  s.setProperty('--motion-micro', `${MOTION_TOKENS.duration.micro}ms`);
  s.setProperty('--motion-fast', `${MOTION_TOKENS.duration.fast}ms`);
  s.setProperty('--motion-base', `${MOTION_TOKENS.duration.base}ms`);
  s.setProperty('--motion-editorial', `${MOTION_TOKENS.duration.editorial}ms`);
  s.setProperty('--motion-cinematic', `${MOTION_TOKENS.duration.cinematic}ms`);
  s.setProperty('--ease-out-expo', MOTION_TOKENS.easing.outExpo);
  s.setProperty('--ease-in-out-quart', MOTION_TOKENS.easing.inOutQuart);
  s.setProperty('--ease-settle', MOTION_TOKENS.easing.settle);
  s.setProperty('--ease-exit', MOTION_TOKENS.easing.exit);
}

/**
 * Computes damped velocity stretch parameters for the morphing cursor ring.
 */
export function computeVelocitySquash(
  vx: number,
  vy: number
): { angleDeg: number; scaleX: number; scaleY: number } {
  const speed = Math.hypot(vx, vy);
  if (speed < 0.08) {
    return { angleDeg: 0, scaleX: 1, scaleY: 1 };
  }
  const stretch = clamp(
    speed * MOTION_TOKENS.spring.cursorVelocityScale,
    0,
    MOTION_TOKENS.spring.cursorMaxStretch
  );
  const angleDeg = (Math.atan2(vy, vx) * 180) / Math.PI;
  return {
    angleDeg,
    scaleX: 1 + stretch,
    scaleY: 1 - stretch * 0.42,
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function escapeHtmlChar(ch: string): string {
  switch (ch) {
    case '&':
      return '&amp;';
    case '<':
      return '&lt;';
    case '>':
      return '&gt;';
    case '"':
      return '&quot;';
    case "'":
      return '&#39;';
    default:
      return ch;
  }
}

function escapeHtmlString(str: string): string {
  return str.replace(/[&<>"']/g, escapeHtmlChar);
}
