import { ProductJournal } from './journal/ProductJournal';
import type { SoftwareHUD } from './software/SoftwareHUD';
import type { SoftwareEngineController } from './xrEntry';

const EXPERIENCE_HASH = '#/experience/';
const JOURNAL_BG = '#F6F4EF';
const SOFTWARE_BG = '#0F1114';

function isExperienceRoute(): boolean {
  const hash = window.location.hash.toLowerCase();
  return hash === '#/experience' || hash === '#/experience/' || hash.startsWith('#/experience/');
}

function setRouteHash(active: boolean) {
  const targetHash = active ? EXPERIENCE_HASH : '#/';
  if (window.location.hash !== targetHash) {
    try {
      window.history.pushState({ view: active ? 'software' : 'journal' }, '', targetHash);
    } catch {
      window.location.hash = targetHash;
    }
  }
}

function syncThemeColor(color: string, scheme: 'light' | 'dark') {
  document.documentElement.setAttribute('data-theme', scheme);
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = color;
}

function showTransientNotice(message: string) {
  const existing = document.querySelector('.route-notice');
  existing?.remove();

  const el = document.createElement('div');
  el.className = 'route-notice';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');

  const text = document.createElement('span');
  text.textContent = message;

  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.className = 'route-notice-close';
  dismiss.setAttribute('aria-label', 'Dismiss notice');
  dismiss.textContent = 'Close';
  dismiss.addEventListener('click', () => el.remove());

  el.append(text, dismiss);
  document.body.appendChild(el);
  window.setTimeout(() => el.remove(), 8000);
}

class RouteCurtain {
  private readonly el: HTMLDivElement;
  private readonly label: HTMLSpanElement;
  private hideTimer: number | undefined;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'route-curtain';
    this.el.setAttribute('aria-hidden', 'true');

    this.label = document.createElement('span');
    this.label.className = 'route-curtain-label';
    this.el.appendChild(this.label);

    document.body.appendChild(this.el);
  }

  public show(direction: 'to-software' | 'to-journal', text: string) {
    window.clearTimeout(this.hideTimer);
    this.label.textContent = text;
    this.el.classList.remove('is-leaving', 'is-to-software', 'is-to-journal');
    this.el.classList.add(
      direction === 'to-software' ? 'is-to-software' : 'is-to-journal',
      'is-active'
    );
  }

  public setLabel(text: string) {
    this.label.textContent = text;
  }

  public hide() {
    if (!this.el.classList.contains('is-active')) return;
    this.el.classList.add('is-leaving');
    window.clearTimeout(this.hideTimer);
    this.hideTimer = window.setTimeout(() => {
      this.el.classList.remove('is-active', 'is-leaving', 'is-to-software', 'is-to-journal');
    }, 380);
  }

  public dispose() {
    window.clearTimeout(this.hideTimer);
    this.el.remove();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const shell = document.getElementById('app-shell');
  const canvas = document.getElementById('xr-canvas') as HTMLCanvasElement | null;
  if (!shell) return;

  let softwareActive = false;
  let savedScrollY = 0;
  let softwareEngine: SoftwareEngineController | null = null;
  let softwareHud: SoftwareHUD | null = null;
  let loadPromise: Promise<void> | null = null;
  let wantsSoftware = false;
  let transitionVersion = 0;
  let pendingProjectId: string | undefined;

  const curtain = new RouteCurtain();

  const applyJournalBody = () => {
    softwareActive = false;
    document.body.classList.remove('exp-software', 'pj-scroll-locked');
    document.body.classList.add('exp-journal');
    syncThemeColor(JOURNAL_BG, 'light');
  };

  const applySoftwareBody = () => {
    softwareActive = true;
    document.body.classList.remove('exp-journal', 'pj-scroll-locked');
    document.body.classList.add('exp-software');
    syncThemeColor(SOFTWARE_BG, 'dark');
  };

  applyJournalBody();

  // Experience A mounts immediately — zero Three.js / XR Blocks chunks downloaded on `/`.
  const journal = new ProductJournal(shell, {
    onEnterSoftware(projectId) {
      void enterSoftware(projectId);
    },
  });

  const exitToJournal = (updateHistory = true) => {
    if (!softwareActive && !loadPromise && !wantsSoftware) return;
    wantsSoftware = false;
    const version = ++transitionVersion;
    curtain.show('to-journal', 'THE PRODUCT JOURNAL');

    if (updateHistory) {
      setRouteHash(false);
    }

    softwareEngine?.setPaused(true);
    softwareHud?.hide();

    window.setTimeout(() => {
      if (version !== transitionVersion || wantsSoftware) return;
      applyJournalBody();
      journal.show();
      window.scrollTo({ top: savedScrollY, behavior: 'auto' });
      curtain.hide();
    }, 180);
  };

  const enterSoftware = async (projectId?: string, updateHistory = true) => {
    if (!softwareActive && !wantsSoftware) {
      savedScrollY = window.scrollY;
    }
    wantsSoftware = true;
    pendingProjectId = projectId;
    const version = ++transitionVersion;

    if (updateHistory) {
      setRouteHash(true);
    }

    if (softwareEngine && softwareHud) {
      curtain.show('to-software', 'INSIDE THE SOFTWARE');
      window.setTimeout(() => {
        if (version !== transitionVersion || !wantsSoftware) return;
        journal.hide();
        applySoftwareBody();
        softwareEngine?.setPaused(false);
        softwareHud?.show(projectId);
        curtain.hide();
      }, 200);
      return;
    }

    if (loadPromise) {
      curtain.show('to-software', 'LOADING 3D ARCHITECTURE');
      return;
    }

    curtain.show('to-software', 'LOADING 3D ARCHITECTURE');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const safetyTimer = window.setTimeout(() => {
      if (!softwareEngine && wantsSoftware) {
        wantsSoftware = false;
        ++transitionVersion;
        curtain.hide();
        setRouteHash(false);
        applyJournalBody();
        journal.show();
        showTransientNotice(
          'The 3D architecture view took too long to respond on this device. All projects and case studies remain available here.'
        );
      }
    }, 15000);

    loadPromise = Promise.all([import('./xrEntry'), import('./software/SoftwareHUD')])
      .then(async ([{ initSoftwareEngine }, { SoftwareHUD: SoftwareHUDCtor }]) => {
        if (wantsSoftware) curtain.setLabel('INITIALIZING DIORAMA');

        const hud = new SoftwareHUDCtor({
          onSelectStation(station) {
            softwareEngine?.setStation(station);
          },
          onSelectProject(pid) {
            softwareEngine?.inspectProject(pid);
          },
          onExit() {
            exitToJournal(true);
          },
        });

        const engine = await initSoftwareEngine(canvas, {
          onStationPick(station) {
            hud.setActiveStation(station);
          },
          onWebGLContextLost() {
            showTransientNotice(
              'WebGL context was lost. Returning to The Product Journal if the view does not recover.'
            );
          },
          onWebGLContextRestored() {
            document.querySelector('.route-notice')?.remove();
          },
        });

        window.clearTimeout(safetyTimer);
        softwareHud = hud;
        softwareEngine = engine;

        if (!wantsSoftware) {
          engine.setPaused(true);
          hud.hide();
          return;
        }

        journal.hide();
        applySoftwareBody();
        engine.setPaused(false);
        hud.show(pendingProjectId);

        const completedVersion = transitionVersion;
        window.setTimeout(() => {
          if (completedVersion === transitionVersion && wantsSoftware) curtain.hide();
        }, reduced ? 0 : 180);
      })
      .catch((err) => {
        window.clearTimeout(safetyTimer);
        console.warn('Inside the Software fallback activated:', err);
        if (!wantsSoftware) return;
        wantsSoftware = false;
        ++transitionVersion;
        setRouteHash(false);
        applyJournalBody();
        journal.show();
        curtain.hide();
        showTransientNotice(
          'WebGL is unavailable on this device. Every project, case study, and link remains accessible in The Product Journal.'
        );
      })
      .finally(() => {
        loadPromise = null;
      });

    await loadPromise;
  };

  window.addEventListener('popstate', () => {
    if (isExperienceRoute()) {
      void enterSoftware(undefined, false);
    } else if (softwareActive || wantsSoftware || loadPromise) {
      exitToJournal(false);
    }
  });

  if (isExperienceRoute()) {
    void enterSoftware(undefined, false);
  }

  window.addEventListener(
    'beforeunload',
    () => {
      curtain.dispose();
      journal.dispose();
      softwareHud?.dispose();
      softwareEngine?.dispose();
    },
    { once: true }
  );
});
