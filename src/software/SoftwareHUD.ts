import { PROJECTS } from '../data/portfolioData';
import type { ProjectEntry } from '../types';
import { escapeHtml, safeHttpsUrl } from '../utils/sanitize';
import type { SoftwareStationId } from './InsideSoftwareScene';

export interface SoftwareHUDCallbacks {
  onSelectStation: (station: SoftwareStationId) => void;
  onSelectProject: (projectId: string | null) => void;
  onExit: () => void;
}

const STATIONS: Array<{ id: SoftwareStationId; index: string; label: string; short: string; detail: string }> = [
  { id: 'ui', index: '01', label: 'UI', short: 'UI', detail: 'Responsive React, Tailwind CSS, and spatial interface surfaces.' },
  { id: 'logic', index: '02', label: 'LOGIC', short: 'LOG', detail: 'TypeScript state synchronization, Zod schemas, and voice-first flows.' },
  { id: 'data', index: '03', label: 'DATA', short: 'DAT', detail: 'CSV preprocessing, feature scaling, and client room state models.' },
  { id: 'backend', index: '04', label: 'BACKEND', short: 'BCK', detail: 'Node.js, Express, REST APIs, and Socket.IO room coordination.' },
  { id: 'ai', index: '05', label: 'AI', short: 'AI', detail: 'Academic focus in B.Tech CSE (AI & ML) — Scikit-learn, NumPy, Pandas, KNN.' },
];

/**
 * Experience B — Inside the Software HUD
 * Sparse, edge-anchored industrial monospace interface strictly matching the approved
 * graphite / titanium / signal-orange (#FF5A1F) design prototype.
 */
export class SoftwareHUD {
  private readonly root: HTMLDivElement;
  private readonly reticle: HTMLDivElement;
  private readonly callbacks: SoftwareHUDCallbacks;

  private activeStation: SoftwareStationId = 'logic';
  private activeProjectIdx = 0;
  private projectMode = false;
  private reticleEnabled = false;

  private readonly onMoveBound = (e: PointerEvent) => this.handlePointerMove(e);
  private readonly onOverBound = (e: MouseEvent) => this.handlePointerOver(e);
  private readonly onLeaveBound = () => this.reticle.classList.remove('is-visible');
  private readonly onKeyBound = (e: KeyboardEvent) => this.handleKeyDown(e);

  constructor(callbacks: SoftwareHUDCallbacks) {
    this.callbacks = callbacks;
    this.root = document.createElement('div');
    this.root.className = 'sw-hud';
    this.root.setAttribute('aria-label', 'Inside the Software spatial navigation');
    this.root.hidden = true;

    this.reticle = document.createElement('div');
    this.reticle.className = 'sw-reticle';
    this.reticle.setAttribute('aria-hidden', 'true');
    this.reticle.innerHTML = `<span class="sw-reticle-cross"></span><span class="sw-reticle-label">INSPECT</span>`;

    this.render();
    document.body.appendChild(this.root);
    this.initReticle();
    window.addEventListener('keydown', this.onKeyBound);
  }

  public show(initialProjectId?: string) {
    this.root.hidden = false;
    this.reticle.classList.remove('is-suspended');
    if (initialProjectId) {
      const idx = PROJECTS.findIndex((p) => p.id === initialProjectId);
      if (idx >= 0) {
        this.activeProjectIdx = idx;
        this.projectMode = true;
        this.updateUI();
        this.callbacks.onSelectProject(PROJECTS[idx].id);
        return;
      }
    }
    this.projectMode = false;
    this.updateUI();
    this.callbacks.onSelectStation(this.activeStation);
  }

  public hide() {
    this.root.hidden = true;
    this.reticle.classList.remove('is-visible');
    this.reticle.classList.add('is-suspended');
  }

  public setActiveStation(station: SoftwareStationId) {
    this.activeStation = station;
    this.projectMode = false;
    this.updateUI();
  }

  private render() {
    this.root.innerHTML = `
      <div class="sw-topbar">
        <div class="sw-brand">
          <span class="sw-brand-title">INSIDE THE SOFTWARE</span>
          <span class="sw-sys-code" data-sw-sys>SYS 02 / 05</span>
        </div>
        <button type="button" class="sw-exit-btn" data-sw-exit>
          <span class="sw-exit-full">EXIT TO JOURNAL</span>
          <span class="sw-exit-short">EXIT</span>
        </button>
      </div>

      <div class="sw-stack-pins" data-sw-pins hidden>
        <div class="sw-pin sw-pin-ui">UI PLANE</div>
        <div class="sw-pin sw-pin-core">SYNC CORE</div>
        <div class="sw-pin sw-pin-base">STATE &amp; MEDIA</div>
      </div>

      <div class="sw-bottom-wrap">
        <div class="sw-caption-bar" data-sw-caption></div>

        <nav class="sw-dock" aria-label="Architecture layers">
          <div class="sw-rail">
            ${STATIONS.map(
              (st) => `
              <button type="button" class="sw-rail-btn${st.id === this.activeStation ? ' is-active' : ''}" data-sw-station="${st.id}">
                <span class="sw-rail-num">${st.index}</span>
                <span class="sw-rail-full">${st.label}</span>
                <span class="sw-rail-short">${st.short}</span>
              </button>
            `
            ).join('')}
          </div>
          <button type="button" class="sw-projects-toggle" data-sw-toggle-projects>
            PROJECTS
          </button>
        </nav>
      </div>
    `;

    this.root.querySelector('[data-sw-exit]')?.addEventListener('click', () => {
      this.callbacks.onExit();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-sw-station]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeStation = btn.dataset.swStation as SoftwareStationId;
        this.projectMode = false;
        this.updateUI();
        this.callbacks.onSelectStation(this.activeStation);
      });
    });

    this.root.querySelector('[data-sw-toggle-projects]')?.addEventListener('click', () => {
      this.projectMode = !this.projectMode;
      this.updateUI();
      if (this.projectMode) {
        this.callbacks.onSelectProject(PROJECTS[this.activeProjectIdx].id);
      } else {
        this.callbacks.onSelectStation(this.activeStation);
      }
    });
  }

  private updateUI() {
    const sysEl = this.root.querySelector<HTMLElement>('[data-sw-sys]');
    const captionEl = this.root.querySelector<HTMLElement>('[data-sw-caption]');
    const pinsEl = this.root.querySelector<HTMLElement>('[data-sw-pins]');
    const toggleBtn = this.root.querySelector<HTMLButtonElement>('[data-sw-toggle-projects]');

    if (!sysEl || !captionEl || !pinsEl || !toggleBtn) return;

    this.root.querySelectorAll<HTMLButtonElement>('[data-sw-station]').forEach((btn) => {
      btn.classList.toggle('is-active', !this.projectMode && btn.dataset.swStation === this.activeStation);
    });
    toggleBtn.classList.toggle('is-active', this.projectMode);
    toggleBtn.textContent = this.projectMode ? 'SYSTEM MAP' : 'PROJECTS';
    pinsEl.hidden = !this.projectMode;

    if (this.projectMode) {
      const p: ProjectEntry = PROJECTS[this.activeProjectIdx];
      sysEl.textContent = `PRJ ${p.index} / 0${PROJECTS.length}`;
      const repoUrl = safeHttpsUrl(p.repoUrl);
      captionEl.innerHTML = `
        <div class="sw-proj-dock">
          <div class="sw-proj-head">
            <span class="sw-proj-idx">${escapeHtml(p.index)} / ${escapeHtml(p.name.toUpperCase())}</span>
            <div class="sw-proj-arrows">
              <button type="button" class="sw-arrow-btn" data-sw-prev aria-label="Previous project">←</button>
              <button type="button" class="sw-arrow-btn" data-sw-next aria-label="Next project">→</button>
            </div>
          </div>
          <p class="sw-proj-note">${escapeHtml(p.summary)}</p>
          <div class="sw-proj-actions">
            ${
              repoUrl
                ? `<a href="${escapeHtml(repoUrl)}" class="sw-inspect-btn" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>`
                : ''
            }
            <span class="sw-proj-stack">${escapeHtml(p.stack.slice(0, 4).join(' · '))}</span>
          </div>
        </div>
      `;
      captionEl.querySelector('[data-sw-prev]')?.addEventListener('click', () => {
        this.activeProjectIdx = (this.activeProjectIdx - 1 + PROJECTS.length) % PROJECTS.length;
        this.updateUI();
        this.callbacks.onSelectProject(PROJECTS[this.activeProjectIdx].id);
      });
      captionEl.querySelector('[data-sw-next]')?.addEventListener('click', () => {
        this.activeProjectIdx = (this.activeProjectIdx + 1) % PROJECTS.length;
        this.updateUI();
        this.callbacks.onSelectProject(PROJECTS[this.activeProjectIdx].id);
      });
    } else {
      const st = STATIONS.find((s) => s.id === this.activeStation) ?? STATIONS[1];
      sysEl.textContent = `SYS ${st.index} / 05`;
      captionEl.innerHTML = `
        <div class="sw-layer-note">
          <strong>${st.index} ${st.label}</strong>
          <span>${escapeHtml(st.detail)}</span>
          <span class="sw-drag-hint">Drag to orbit · Scroll to zoom</span>
        </div>
      `;
    }
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (this.root.hidden) return;
    if (e.key === 'Escape') {
      this.callbacks.onExit();
    } else if (this.projectMode && e.key === 'ArrowRight') {
      this.activeProjectIdx = (this.activeProjectIdx + 1) % PROJECTS.length;
      this.updateUI();
      this.callbacks.onSelectProject(PROJECTS[this.activeProjectIdx].id);
    } else if (this.projectMode && e.key === 'ArrowLeft') {
      this.activeProjectIdx = (this.activeProjectIdx - 1 + PROJECTS.length) % PROJECTS.length;
      this.updateUI();
      this.callbacks.onSelectProject(PROJECTS[this.activeProjectIdx].id);
    }
  }

  private initReticle() {
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    this.reticleEnabled = true;
    document.body.appendChild(this.reticle);
    window.addEventListener('pointermove', this.onMoveBound, { passive: true });
    document.addEventListener('mouseover', this.onOverBound, { passive: true });
    document.addEventListener('pointerleave', this.onLeaveBound, { passive: true });
  }

  private handlePointerMove(e: PointerEvent) {
    if (!this.reticleEnabled || this.root.hidden || e.pointerType !== 'mouse') return;
    this.reticle.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    this.reticle.classList.add('is-visible');
  }

  private handlePointerOver(e: MouseEvent) {
    if (!this.reticleEnabled || this.root.hidden) return;
    const target = e.target as HTMLElement | null;
    const isCanvas = target?.id === 'xr-canvas';
    const label = this.reticle.querySelector('.sw-reticle-label');
    if (label) {
      label.textContent = isCanvas ? 'INSPECT' : '';
    }
    this.reticle.classList.toggle('is-canvas', isCanvas);
  }

  public dispose() {
    window.removeEventListener('keydown', this.onKeyBound);
    window.removeEventListener('pointermove', this.onMoveBound);
    document.removeEventListener('mouseover', this.onOverBound);
    document.removeEventListener('pointerleave', this.onLeaveBound);
    this.root.remove();
    this.reticle.remove();
  }
}
