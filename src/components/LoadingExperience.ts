import { PORTFOLIO_DATA } from '../data/portfolioData';
import { MOTION_TOKENS } from '../motion/motionSystem';

export type TransitionMode = 'enter' | 'exit';

const SESSION_KEY = 'pc-transition-played';

export class LoadingExperience {
  private readonly element: HTMLDivElement;
  private readonly progressFill: HTMLDivElement;
  private readonly statusText: HTMLSpanElement;
  private readonly reducedMotion: boolean;
  private readonly compact: boolean;
  private finished = false;
  private onComplete?: () => void;
  private onCancel?: () => void;

  constructor(
    onComplete?: () => void,
    onCancel?: () => void,
    mode: TransitionMode = 'enter'
  ) {
    this.onComplete = onComplete;
    this.onCancel = onCancel;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // Never replay the full monogram intro repeatedly within the same session
    let alreadyPlayed = false;
    try {
      alreadyPlayed = sessionStorage.getItem(SESSION_KEY) === '1';
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage access restrictions
    }
    this.compact = mode === 'exit' || alreadyPlayed;

    this.element = document.createElement('div');
    this.element.className = `loader-overlay${this.compact ? ' is-compact' : ''}${
      mode === 'exit' ? ' is-reverse' : ''
    }`;
    this.element.setAttribute('role', 'status');
    this.element.setAttribute('aria-live', 'polite');

    const titleText =
      mode === 'exit' ? 'Returning to Portfolio' : 'Entering 3D Workspace';
    const initialStatus =
      mode === 'exit' ? 'Restoring portfolio view' : 'Preparing WebGL experience';

    this.element.innerHTML = `
      <div class="loader-emblem" aria-hidden="true">
        <div class="loader-svg-layer">
          <svg class="loader-svg" viewBox="0 0 132 132" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="pc-loader-grad" x1="0" y1="0" x2="132" y2="132" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#22D3EE" />
                <stop offset="50%" stop-color="#6366F1" />
                <stop offset="100%" stop-color="#A855F7" />
              </linearGradient>
            </defs>
            <line class="loader-pin" style="animation-delay:0.04s" x1="40" y1="6" x2="40" y2="18" />
            <line class="loader-pin" style="animation-delay:0.08s" x1="56" y1="6" x2="56" y2="18" />
            <line class="loader-pin" style="animation-delay:0.12s" x1="76" y1="6" x2="76" y2="18" />
            <line class="loader-pin" style="animation-delay:0.16s" x1="92" y1="6" x2="92" y2="18" />
            <line class="loader-pin" style="animation-delay:0.04s" x1="40" y1="114" x2="40" y2="126" />
            <line class="loader-pin" style="animation-delay:0.08s" x1="56" y1="114" x2="56" y2="126" />
            <line class="loader-pin" style="animation-delay:0.12s" x1="76" y1="114" x2="76" y2="126" />
            <line class="loader-pin" style="animation-delay:0.16s" x1="92" y1="114" x2="92" y2="126" />
            <line class="loader-pin" style="animation-delay:0.06s" x1="6" y1="40" x2="18" y2="40" />
            <line class="loader-pin" style="animation-delay:0.1s" x1="6" y1="56" x2="18" y2="56" />
            <line class="loader-pin" style="animation-delay:0.14s" x1="6" y1="76" x2="18" y2="76" />
            <line class="loader-pin" style="animation-delay:0.18s" x1="6" y1="92" x2="18" y2="92" />
            <line class="loader-pin" style="animation-delay:0.06s" x1="114" y1="40" x2="126" y2="40" />
            <line class="loader-pin" style="animation-delay:0.1s" x1="114" y1="56" x2="126" y2="56" />
            <line class="loader-pin" style="animation-delay:0.14s" x1="114" y1="76" x2="126" y2="76" />
            <line class="loader-pin" style="animation-delay:0.18s" x1="114" y1="92" x2="126" y2="92" />
            <rect class="loader-trace" x="20" y="20" width="92" height="92" rx="14" />
            <rect class="loader-trace" style="animation-delay:0.12s" x="34" y="34" width="64" height="64" rx="8" />
            <rect class="loader-trace-accent" x="20" y="20" width="92" height="92" rx="14" />
          </svg>
        </div>
        <span class="loader-sheen" aria-hidden="true"></span>
        <span class="loader-monogram">${PORTFOLIO_DATA.monogram}</span>
      </div>
      <div class="loader-meta">
        <div class="loader-title">${titleText}</div>
        <div class="loader-progress-track">
          <div class="loader-progress-fill" data-loader-fill></div>
        </div>
        <span class="loader-status" data-loader-status>${initialStatus}</span>
        ${
          mode === 'enter'
            ? `<button type="button" class="loader-skip" data-loader-skip>Back to Portfolio</button>`
            : ''
        }
      </div>
    `;

    this.progressFill = this.element.querySelector('[data-loader-fill]')!;
    this.statusText = this.element.querySelector('[data-loader-status]')!;
    const skipBtn = this.element.querySelector('[data-loader-skip]') as HTMLButtonElement | null;
    skipBtn?.addEventListener('click', () => {
      if (this.finished) return;
      this.onCancel?.();
      this.finish();
    });

    document.body.appendChild(this.element);

    if (this.reducedMotion) {
      this.setProgress(1, initialStatus);
    }
  }

  public setProgress(ratio: number, label: string) {
    if (this.finished) return;
    const clamped = Math.max(0, Math.min(1, ratio));
    this.progressFill.style.transform = `scaleX(${clamped})`;
    this.statusText.textContent = label;
  }

  public finish() {
    if (this.finished) return;
    this.finished = true;
    this.progressFill.style.transform = 'scaleX(1)';
    this.element.classList.add('is-exiting');
    this.onComplete?.();

    const delay = this.reducedMotion
      ? 0
      : this.compact
        ? MOTION_TOKENS.duration.base
        : MOTION_TOKENS.duration.editorial;
    window.setTimeout(() => {
      this.element.remove();
    }, delay);
  }
}
