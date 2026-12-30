import {
  bindCardSpotlight,
  bindMagneticElement,
  computeVelocitySquash,
  hasFinePointer,
  MOTION_TOKENS,
  prefersReducedMotion,
} from '../motion/motionSystem';

type CursorState = 'default' | 'button' | 'external' | 'label' | 'hidden';

/**
 * Morphing, velocity-responsive desktop cursor with:
 * - Precision dot + elastic directional-stretch outline ring
 * - Contextual states: VIEW, EXPLORE, OPEN, CLOSE, DRAG, PLAY, external arrow
 * - Floating lightweight project preview badge when hovering project artwork
 * - Shared magnetic button pull + localized component spotlight
 *
 * Uses a self-stopping spring settle when on `/` (zero CPU when idle) and
 * yields completely to XR Blocks' single render loop via setExternalLoopActive(true).
 * Disabled automatically on touch devices, coarse pointers, and reduced motion.
 */
export class EnhancedCursor {
  private readonly dot: HTMLDivElement;
  private readonly ring: HTMLDivElement;
  private readonly ringShape: HTMLDivElement;
  private readonly labelEl: HTMLSpanElement;
  private readonly previewEl: HTMLDivElement;
  private readonly previewTitleEl: HTMLSpanElement;
  private readonly previewCatEl: HTMLSpanElement;

  private targetX = -120;
  private targetY = -120;
  private currentX = -120;
  private currentY = -120;
  private lastX = -120;
  private lastY = -120;
  private smoothAngle = 0;
  private smoothStretchX = 1;
  private smoothStretchY = 1;

  private visible = false;
  private active = false;
  private state: CursorState = 'default';
  private currentLabel = '';
  private previewVisible = false;
  private enabled = false;
  private externalLoopActive = false;
  private settleRafId: number | null = null;
  private lastFrameTime = 0;
  private readonly cleanups: Array<() => void> = [];

  private readonly onMoveBound = (e: PointerEvent) => this.handleMove(e);
  private readonly onLeaveBound = () => this.handleLeave();
  private readonly onOverBound = (e: MouseEvent) => this.handleOver(e);
  private readonly onDownBound = () => this.handlePress(true);
  private readonly onUpBound = () => this.handlePress(false);
  private readonly onScrollBound = () => this.hidePreview();

  constructor() {
    this.dot = document.createElement('div');
    this.dot.className = 'cursor-dot';
    this.dot.setAttribute('aria-hidden', 'true');

    this.ring = document.createElement('div');
    this.ring.className = 'cursor-follower';
    this.ring.setAttribute('aria-hidden', 'true');

    this.ringShape = document.createElement('div');
    this.ringShape.className = 'cursor-ring-shape';
    this.ring.appendChild(this.ringShape);

    this.labelEl = document.createElement('span');
    this.labelEl.className = 'cursor-label';
    this.ring.appendChild(this.labelEl);

    this.previewEl = document.createElement('div');
    this.previewEl.className = 'cursor-preview';
    this.previewEl.setAttribute('aria-hidden', 'true');
    this.previewCatEl = document.createElement('span');
    this.previewCatEl.className = 'cursor-preview-cat';
    this.previewTitleEl = document.createElement('span');
    this.previewTitleEl.className = 'cursor-preview-title';
    this.previewEl.appendChild(this.previewCatEl);
    this.previewEl.appendChild(this.previewTitleEl);

    if (prefersReducedMotion() || !hasFinePointer()) {
      return;
    }

    this.enabled = true;
    document.body.appendChild(this.dot);
    document.body.appendChild(this.ring);
    document.body.appendChild(this.previewEl);

    window.addEventListener('pointermove', this.onMoveBound, { passive: true });
    document.addEventListener('pointerleave', this.onLeaveBound, { passive: true });
    document.addEventListener('mouseover', this.onOverBound, { passive: true });
    window.addEventListener('pointerdown', this.onDownBound, { passive: true });
    window.addEventListener('pointerup', this.onUpBound, { passive: true });
    window.addEventListener('scroll', this.onScrollBound, { passive: true });

    this.refreshBindings();
  }

  public refreshBindings() {
    if (!this.enabled) return;
    document.querySelectorAll<HTMLElement>('.js-magnetic').forEach((btn) => {
      this.cleanups.push(bindMagneticElement(btn));
    });
    document.querySelectorAll<HTMLElement>('.project-card, .experience-preview-card, .skill-module').forEach((card) => {
      this.cleanups.push(bindCardSpotlight(card));
    });
  }

  public setExternalLoopActive(active: boolean) {
    this.externalLoopActive = active;
    if (active && this.settleRafId !== null) {
      window.cancelAnimationFrame(this.settleRafId);
      this.settleRafId = null;
    }
  }

  private scheduleLocalSettle() {
    if (this.externalLoopActive || this.settleRafId !== null || !this.enabled) return;
    this.lastFrameTime = performance.now();
    const tick = (now: number) => {
      this.settleRafId = null;
      const dt = Math.min(Math.max((now - this.lastFrameTime) / 1000, 0.001), 0.05);
      this.lastFrameTime = now;
      const settled = this.integrate(dt);
      if (!settled && this.visible && !this.externalLoopActive) {
        this.settleRafId = window.requestAnimationFrame(tick);
      }
    };
    this.settleRafId = window.requestAnimationFrame(tick);
  }

  private integrate(delta: number): boolean {
    const k = MOTION_TOKENS.spring.cursorStiffness;
    const alpha = 1 - Math.exp(-k * Math.min(delta, 0.05));

    const prevX = this.currentX;
    const prevY = this.currentY;
    this.currentX += (this.targetX - this.currentX) * alpha;
    this.currentY += (this.targetY - this.currentY) * alpha;

    const vx = (this.currentX - prevX) / Math.max(delta * 60, 0.25);
    const vy = (this.currentY - prevY) / Math.max(delta * 60, 0.25);

    const disableStretch = this.state === 'label' || this.state === 'button' || this.state === 'hidden';
    const squash = disableStretch
      ? { angleDeg: this.smoothAngle, scaleX: 1, scaleY: 1 }
      : computeVelocitySquash(vx, vy);

    const morphAlpha = 1 - Math.exp(-16 * Math.min(delta, 0.05));
    if (!disableStretch && Math.hypot(vx, vy) > 0.22) {
      let diff = squash.angleDeg - this.smoothAngle;
      while (diff > 180) diff -= 360;
      while (diff < -180) diff += 360;
      this.smoothAngle += diff * morphAlpha;
    }
    this.smoothStretchX += (squash.scaleX - this.smoothStretchX) * morphAlpha;
    this.smoothStretchY += (squash.scaleY - this.smoothStretchY) * morphAlpha;

    this.applyPosition(this.currentX, this.currentY);

    this.lastX = this.currentX;
    this.lastY = this.currentY;

    const dist = Math.hypot(this.targetX - this.currentX, this.targetY - this.currentY);
    const stretchDist = Math.abs(this.smoothStretchX - 1) + Math.abs(this.smoothStretchY - 1);
    return dist < 0.18 && stretchDist < 0.008;
  }

  private applyPosition(x: number, y: number) {
    const ringRadius = this.currentLabel ? 37 : this.active ? 23 : 16;
    this.dot.style.transform = `translate3d(${(this.targetX - 3).toFixed(1)}px, ${(this.targetY - 3).toFixed(1)}px, 0)`;
    this.ring.style.transform = `translate3d(${(x - ringRadius).toFixed(1)}px, ${(y - ringRadius).toFixed(1)}px, 0)`;
    this.ringShape.style.transform = `rotate(${this.smoothAngle.toFixed(1)}deg) scale(${this.smoothStretchX.toFixed(3)}, ${this.smoothStretchY.toFixed(3)})`;

    if (this.previewVisible) {
      const margin = 26;
      const flipX = x > window.innerWidth - 240;
      const px = flipX ? x - 216 - margin : x + margin;
      const py = Math.max(16, Math.min(window.innerHeight - 90, y - 34));
      this.previewEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
    }
  }

  private updateSpotlightAndParallax(x: number, y: number) {
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    const nx = (x / w) * 2 - 1;
    const ny = (y / h) * 2 - 1;
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--spot-x', `${((x / w) * 100).toFixed(2)}%`);
    rootStyle.setProperty('--spot-y', `${((y / h) * 100).toFixed(2)}%`);
    rootStyle.setProperty('--px', nx.toFixed(3));
    rootStyle.setProperty('--py', ny.toFixed(3));
  }

  private handlePress(pressed: boolean) {
    if (!this.enabled) return;
    this.ring.classList.toggle('is-pressed', pressed);
    this.dot.classList.toggle('is-pressed', pressed);
  }

  private hidePreview() {
    if (!this.previewVisible) return;
    this.previewVisible = false;
    this.previewEl.classList.remove('is-visible');
  }

  private handleMove(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return;
    this.targetX = e.clientX;
    this.targetY = e.clientY;
    this.updateSpotlightAndParallax(e.clientX, e.clientY);

    if (!this.visible) {
      this.visible = true;
      this.currentX = e.clientX;
      this.currentY = e.clientY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.dot.classList.add('is-visible');
      this.ring.classList.add('is-visible');
    }

    this.scheduleLocalSettle();
    if (this.externalLoopActive) {
      this.dot.style.transform = `translate3d(${(this.targetX - 3).toFixed(1)}px, ${(this.targetY - 3).toFixed(1)}px, 0)`;
    } else if (Math.hypot(this.targetX - this.lastX, this.targetY - this.lastY) < 0.5) {
      this.applyPosition(this.currentX, this.currentY);
    }
  }

  private handleLeave() {
    this.visible = false;
    this.dot.classList.remove('is-visible');
    this.ring.classList.remove('is-visible');
    this.hidePreview();
  }

  private handleOver(e: MouseEvent) {
    const el = e.target as HTMLElement | null;
    const isEditable = Boolean(
      el?.closest(
        'input:not([type="range"]):not([type="button"]):not([type="submit"]), textarea, select, [contenteditable="true"]'
      )
    );

    if (isEditable) {
      this.state = 'hidden';
      this.dot.classList.add('is-hidden');
      this.ring.classList.add('is-hidden');
      this.hidePreview();
      return;
    }
    this.dot.classList.remove('is-hidden');
    this.ring.classList.remove('is-hidden');

    // Optional lightweight project preview following the pointer
    const previewTarget = el?.closest('[data-preview-title]') as HTMLElement | null;
    if (previewTarget) {
      this.previewTitleEl.textContent = previewTarget.dataset.previewTitle ?? '';
      this.previewCatEl.textContent = previewTarget.dataset.previewCategory ?? 'Case Study';
      const accent = previewTarget.dataset.previewAccent;
      if (accent) {
        this.previewEl.style.setProperty('--preview-accent', accent);
      }
      if (!this.previewVisible) {
        this.previewVisible = true;
        this.previewEl.classList.add('is-visible');
        this.applyPosition(this.currentX, this.currentY);
      }
    } else {
      this.hidePreview();
    }

    const tagged = el?.closest('[data-cursor]') as HTMLElement | null;
    let nextLabel = (tagged?.dataset.cursor ?? '').trim();

    if (nextLabel === 'View Project') nextLabel = 'VIEW';
    else if (nextLabel === 'Open') nextLabel = '↗';

    // Automatic semantic labels when no explicit data-cursor is present
    if (!nextLabel) {
      if (el?.closest('.modal-close, .mobile-menu-btn[aria-expanded="true"]')) {
        nextLabel = 'CLOSE';
      } else if (el?.closest('video')) {
        nextLabel = 'PLAY';
      } else if (el?.closest('[data-open-resume], [data-mobile-toggle]')) {
        nextLabel = 'OPEN';
      }
    }

    const linkEl = el?.closest('a[target="_blank"]') as HTMLAnchorElement | null;
    const isExternal = Boolean(linkEl && (!nextLabel || nextLabel === '↗'));
    if (isExternal && !nextLabel) {
      nextLabel = '↗';
    }

    if (!nextLabel && el?.id === 'xr-canvas') {
      if (
        document.body.classList.contains('mode-core') ||
        document.body.classList.contains('mode-workspace')
      ) {
        nextLabel = 'DRAG';
      } else if (document.body.classList.contains('mode-journey')) {
        nextLabel = 'EXPLORE';
      }
    }

    const buttonEl = el?.closest('button, .btn-primary, .btn-secondary, .btn-workspace');
    const isButton = Boolean(buttonEl && !nextLabel);
    const isInteractive = Boolean(
      nextLabel || isButton || el?.closest('a, input[type="range"], [role="button"]')
    );

    this.active = isInteractive;
    this.ring.classList.toggle('is-active', isInteractive);
    this.ring.classList.toggle('is-button', isButton);
    this.dot.classList.toggle('is-button', isButton);
    this.ring.classList.toggle('is-external', isExternal);

    if (nextLabel !== this.currentLabel) {
      this.currentLabel = nextLabel;
      this.labelEl.textContent = nextLabel;
      this.ring.classList.toggle('has-label', Boolean(nextLabel));
      this.dot.classList.toggle('has-label', Boolean(nextLabel));
    }

    this.state = nextLabel ? 'label' : isExternal ? 'external' : isButton ? 'button' : 'default';
    this.ring.dataset.cursorState = nextLabel ? nextLabel.toLowerCase() : this.state;
  }

  /** Called from XR Blocks' single render loop when 3D scene is active. */
  public step(delta: number) {
    if (!this.enabled || !this.visible || this.state === 'hidden') return;
    this.integrate(delta);
  }

  public dispose() {
    if (!this.enabled) return;
    this.enabled = false;
    if (this.settleRafId !== null) {
      window.cancelAnimationFrame(this.settleRafId);
      this.settleRafId = null;
    }
    this.cleanups.forEach((fn) => fn());
    this.cleanups.length = 0;
    window.removeEventListener('pointermove', this.onMoveBound);
    document.removeEventListener('pointerleave', this.onLeaveBound);
    document.removeEventListener('mouseover', this.onOverBound);
    window.removeEventListener('pointerdown', this.onDownBound);
    window.removeEventListener('pointerup', this.onUpBound);
    window.removeEventListener('scroll', this.onScrollBound);
    this.dot.remove();
    this.ring.remove();
    this.previewEl.remove();
  }
}
