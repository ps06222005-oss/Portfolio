import {
  FEATURED_PROJECTS,
  KINETIC_BEATS,
  PORTFOLIO_DATA,
  PROJECTS,
  SECONDARY_PROJECTS,
  SOFTWARE_LAYERS,
  TECHNICAL_MODULES,
  TIMELINE_STAGES,
  WORKSPACE_MODULES,
} from '../data/portfolioData';
import { fetchOptionalRepoStats } from '../services/githubService';
import type {
  CameraPreset,
  ExperienceMode,
  GitHubRepoStats,
  QualityMode,
  SectionId,
  TechnicalModuleId,
  ThemeMode,
  TimelineSnapshot,
  WorkspaceModuleId,
  WorkspaceView,
} from '../types';
import {
  MOTION_TOKENS,
  prefersReducedMotion,
  renderRollingLabel,
  renderSplitChars,
} from '../motion/motionSystem';
import { CaseStudyModal } from './CaseStudyModal';
import { renderProjectConceptSvg } from './projectVisuals';
import { ResumeModal } from './ResumeModal';
import { renderStaticProcessorSvg } from './staticProcessorSvg';

export interface PortfolioUICallbacks {
  onThemeToggle: (theme: ThemeMode) => void;
  onModeChange: (mode: ExperienceMode) => void;
  onWorkspaceViewChange: (view: WorkspaceView) => void;
  onCreativeAssemblyChange: (target: number) => void;
  onCreativeReplay: () => void;
  onTechnicalModuleChange: (moduleId: TechnicalModuleId | null) => void;
  onTechnicalExplodeChange: (exploded: boolean) => void;
  onMergeReplay: () => void;
  onAppDeviceSelect: (deviceId: string | null) => void;
  onExplodeChange: (amount: number) => void;
  onCameraPresetChange: (preset: CameraPreset) => void;
  onQualityChange: (quality: QualityMode) => void;
  onScrollProgress: (progress: number) => void;
  onWorkspaceModuleFocus: (moduleId: WorkspaceModuleId | null) => void;
  onRequestCoreStart: (target: 'journey' | 'core' | WorkspaceView, projectId?: string) => void;
  onExitToProjects: () => void;
  onReturnToPortfolio: () => void;
  onModalOpenChange: (open: boolean) => void;
  onEnterXR?: () => void;
}

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

const GITHUB_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.67 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.4-2.69 5.38-5.25 5.66.41.35.78 1.05.78 2.12 0 1.53-.01 2.77-.01 3.15 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>`;

const LINKEDIN_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h3.96V21H3V9.75Zm6.6 0h3.8v1.54h.05c.53-1 1.83-2.06 3.76-2.06 4.02 0 4.76 2.64 4.76 6.08V21h-3.96v-5.04c0-1.2-.02-2.75-1.68-2.75-1.68 0-1.94 1.31-1.94 2.66V21H9.6V9.75Z"/></svg>`;

const SUN_ICON = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>`;

const MOON_ICON = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>`;

const ARROW_RIGHT = `<svg class="btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>`;

export class PortfolioUI {
  private readonly root: HTMLElement;
  private readonly callbacks: PortfolioUICallbacks;
  private readonly resumeModal: ResumeModal;
  private readonly caseStudyModal: CaseStudyModal;
  private readonly repoStats = new Map<string, GitHubRepoStats>();

  private theme: ThemeMode = 'dark';
  private mode: ExperienceMode = 'portfolio';
  private coreActive = false;
  private workspaceView: WorkspaceView = 'overview';
  private viewHistory: WorkspaceView[] = [];
  private activeTechModule: TechnicalModuleId = 'frontend';
  private techExploded = false;
  private activeProjectId: string = PROJECTS[0].id;
  private mobileMenuOpen = false;
  private dockCollapsed = false;
  private activeSection: SectionId = 'home';
  private sectionObserver?: IntersectionObserver;
  private noticeTimer?: number;

  // Smooth auto-play state driven by XR Blocks update loop (zero duplicate rAF)
  private autoTourActive = false;
  private autoTourStartY = 0;
  private autoTourTargetY = 0;
  private autoTourElapsed = 0;
  private autoTourDuration = 5.4;

  // Cached DOM references for fast zero-thrash updates
  private headerEl!: HTMLElement;
  private progressBarEl!: HTMLDivElement;
  private heroScrimEl!: HTMLDivElement;
  private journeyTrackEl!: HTMLElement;
  private heroLayerEl!: HTMLDivElement;
  private beatsLayerEl!: HTMLDivElement;
  private beatsWordEls: HTMLSpanElement[] = [];
  private archLegendEl!: HTMLDivElement;
  private archItemEls: HTMLLIElement[] = [];
  private workspaceOverlayEl!: HTMLDivElement;
  private workspaceNoteEl!: HTMLParagraphElement;
  private osTitleEl!: HTMLElement;
  private osSubtitleEl!: HTMLElement;
  private osRoomBodyEl!: HTMLDivElement;
  private osBackBtn!: HTMLButtonElement;
  private stageRailEl!: HTMLElement;
  private stageTickEls: HTMLButtonElement[] = [];
  private stageMobileLabelEl!: HTMLSpanElement;
  private skipExpBtn!: HTMLButtonElement;
  private drawerEl!: HTMLElement;
  private heroEl!: HTMLElement;
  private themeBtn!: HTMLButtonElement;
  private mobileMenuBtn!: HTMLButtonElement;
  private navEl!: HTMLElement;
  private navIndicatorEl!: HTMLSpanElement;
  private landingCurtainEl?: HTMLDivElement;
  private lastNavFocusEl?: HTMLElement;
  private explodeSlider!: HTMLInputElement;
  private explodeValue!: HTMLSpanElement;
  private dockWrapEl!: HTMLDivElement;
  private dockCollapseBtn!: HTMLButtonElement;
  private enterXrBtn!: HTMLButtonElement;

  private lastStageIdx = -1;
  private lastWordIdx = -1;
  private lastActiveLayer = -2;
  private reducedMotion = false;
  private landingTimer?: number;
  private mobileCloseTimer?: number;

  private readonly onScrollBound = () => this.handleScroll();
  private readonly onResizeBound = () => {
    this.handleScroll();
    this.updateNavIndicator();
  };
  private readonly onWheelOrTouchBound = () => this.cancelAutoTour();
  private readonly onKeyDownBound = (e: KeyboardEvent) => this.handleKeyDown(e);

  constructor(root: HTMLElement, callbacks: PortfolioUICallbacks) {
    this.root = root;
    this.callbacks = callbacks;
    this.resumeModal = new ResumeModal((open) => this.callbacks.onModalOpenChange(open));
    this.caseStudyModal = new CaseStudyModal((open) => this.callbacks.onModalOpenChange(open));
    this.reducedMotion = prefersReducedMotion();

    this.theme = this.getInitialTheme();
    document.documentElement.setAttribute('data-theme', this.theme);
    document.body.classList.add('mode-standard');

    this.render();
    this.bindEvents();
    this.setupSectionReveals();
    this.runLandingSequence();
    this.handleScroll();
    window.requestAnimationFrame(() => this.updateNavIndicator());
    void this.prefetchOptionalGitHubStats();
  }

  private async prefetchOptionalGitHubStats() {
    for (const proj of PROJECTS) {
      const stats = await fetchOptionalRepoStats(proj.repoSlug);
      if (stats) {
        this.repoStats.set(proj.id, stats);
      }
    }
  }

  private getInitialTheme(): ThemeMode {
    try {
      const saved = localStorage.getItem('pc-portfolio-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access restrictions
    }
    return 'dark';
  }

  private render() {
    const github = PORTFOLIO_DATA.socials.find((s) => s.id === 'github')!;
    const linkedin = PORTFOLIO_DATA.socials.find((s) => s.id === 'linkedin')!;
    const publicSite = PORTFOLIO_DATA.socials.find((s) => s.id === 'portfolio')!;

    this.root.innerHTML = `
      <div class="hero-scrim" data-hero-scrim aria-hidden="true"></div>

      <header class="site-header" data-header>
        <a href="#home" class="brand-mark js-magnetic" aria-label="Prince Chauhan Home">
          <span class="brand-monogram" aria-hidden="true">
            <svg class="brand-monogram-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path class="bm-corner" d="M3 10V5a2 2 0 0 1 2-2h5" />
              <path class="bm-corner" d="M26 3h5a2 2 0 0 1 2 2v5" />
              <path class="bm-corner" d="M33 26v5a2 2 0 0 1-2 2h-5" />
              <path class="bm-corner" d="M10 33H5a2 2 0 0 1-2-2v-5" />
            </svg>
            <span class="brand-monogram-text">PC</span>
          </span>
        </a>

        <nav class="site-nav" data-site-nav aria-label="Primary navigation">
          <span class="nav-indicator" data-nav-indicator aria-hidden="true"></span>
          ${NAV_ITEMS.map(
            (item, idx) =>
              `<a href="#${item.id}" class="nav-link" data-nav-link="${item.id}" style="--nav-idx:${idx}">${renderRollingLabel(item.label, 'nav-roll')}</a>`
          ).join('')}
        </nav>

        <div class="header-actions">
          <button type="button" class="header-resume-btn js-magnetic" data-open-resume data-cursor="OPEN">
            ${renderRollingLabel('View Resume', 'btn-roll')}
          </button>
          <button
            type="button"
            class="theme-toggle icon-btn-tooltip"
            data-theme-toggle
            data-tooltip="${this.theme === 'dark' ? 'Light theme' : 'Dark theme'}"
            aria-label="Switch color theme"
          >
            <span class="theme-icon-wrap" aria-hidden="true">${this.theme === 'dark' ? SUN_ICON : MOON_ICON}</span>
          </button>
          <button
            type="button"
            class="mobile-menu-btn icon-btn-tooltip"
            data-mobile-toggle
            data-tooltip="Menu"
            aria-label="Toggle menu"
            aria-expanded="false"
            aria-controls="mobile-nav-drawer"
          >
            <svg class="hamburger-svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
              <line class="hb-line hb-top" x1="4" y1="7" x2="20" y2="7" />
              <line class="hb-line hb-mid" x1="4" y1="12" x2="20" y2="12" />
              <line class="hb-line hb-bot" x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
        </div>
        <div class="scroll-progress-bar" data-scroll-progress aria-hidden="true"></div>
      </header>

      <div id="mobile-nav-drawer" class="mobile-drawer" data-mobile-drawer role="dialog" aria-modal="true" aria-label="Navigation menu" aria-hidden="true">
        <div class="mobile-curtain-edge" aria-hidden="true"></div>
        <div class="mobile-drawer-links">
          ${NAV_ITEMS.map(
            (item, idx) =>
              `<a href="#${item.id}" class="mobile-drawer-link" data-mobile-link="${item.id}" style="--nav-idx:${idx}"><span class="mobile-link-mask"><span class="mobile-link-inner"><span class="mobile-link-num">0${idx + 1}</span><span>${item.label}</span></span></span></a>`
          ).join('')}
          <button type="button" class="mobile-drawer-link mobile-resume-link" data-open-resume style="--nav-idx:${NAV_ITEMS.length}"><span class="mobile-link-mask"><span class="mobile-link-inner"><span class="mobile-link-num">0${NAV_ITEMS.length + 1}</span><span>View Resume</span></span></span></button>
        </div>
        <div class="mobile-drawer-actions">
          <button type="button" class="btn-workspace" data-request-core="journey" data-cursor="EXPLORE">
            <span class="btn-sheen" aria-hidden="true"></span>
            ${renderRollingLabel('Enter My 3D Workspace')} ${ARROW_RIGHT}
          </button>
        </div>
      </div>

      <!-- Standalone Hardware Inspection HUD (entered via Inspect Hardware Core) -->
      <div class="core-hud" aria-label="Interactive processor controls">
        <div class="core-topbar">
          <div class="core-badge-title">
            <strong>Application Core</strong>
            <span>Drag to rotate · Tap chip to toggle layers</span>
          </div>
          <div class="core-topbar-actions">
            <button type="button" class="core-exit-btn" data-return-portfolio>
              Return to Portfolio
            </button>
            <button type="button" class="core-exit-btn" data-exit-to-projects>
              Exit to projects
            </button>
          </div>
        </div>

        <div class="core-dock-wrap" data-dock-wrap>
          <button type="button" class="dock-collapse-btn" data-dock-collapse aria-expanded="true">
            Hide Controls
          </button>
          <div class="core-dock">
            <div class="dock-group">
              <label class="dock-label" for="explode-range">Layers</label>
              <input id="explode-range" class="dock-slider" type="range" min="0" max="100" value="65" data-explode-slider />
              <span class="dock-value" data-explode-value>65%</span>
            </div>

            <div class="dock-group" role="group" aria-label="Camera views">
              <div class="segmented-control">
                <button type="button" class="seg-btn is-active" data-preset="gateway">Gateway</button>
                <button type="button" class="seg-btn" data-preset="exploded">Exploded</button>
                <button type="button" class="seg-btn" data-preset="die">Die</button>
                <button type="button" class="seg-btn" data-preset="angle">Angle</button>
              </div>
            </div>

            <div class="dock-group" role="group" aria-label="Graphics quality">
              <div class="segmented-control">
                <button type="button" class="seg-btn is-active" data-quality="auto">Auto</button>
                <button type="button" class="seg-btn" data-quality="low">Low</button>
                <button type="button" class="seg-btn" data-quality="high">High</button>
              </div>
            </div>

            <button type="button" class="btn-secondary" data-enter-xr hidden>
              Enter XR
            </button>
          </div>
        </div>
      </div>

      <!-- PHASE 3: INTERACTIVE DEVELOPER OS & TWO WORLDS HUD -->
      <div class="os-hud" aria-label="Interactive Developer OS workspace">
        <div class="os-topbar">
          <div class="os-title-group">
            <strong data-os-title>Developer OS</strong>
            <span data-os-subtitle>Two Worlds · One Creator</span>
          </div>
          <div class="os-nav-actions">
            <button type="button" class="os-top-btn" data-os-back hidden>Back</button>
            <button type="button" class="os-top-btn" data-os-overview>Overview</button>
            <button type="button" class="os-top-btn" data-return-portfolio>Return to Portfolio</button>
            <button type="button" class="os-top-btn os-exit-btn" data-exit-to-projects>Exit to projects</button>
          </div>
        </div>

        <div class="os-room-body" data-os-room-body></div>

        <div class="os-bottom-dock" role="navigation" aria-label="Developer OS rooms">
          <div class="os-dock-modules">
            ${WORKSPACE_MODULES.map(
              (m) => `
              <button type="button" class="os-mod-btn" data-os-view="${m.targetView}">
                ${m.label}
              </button>
            `
            ).join('')}
            <button type="button" class="os-mod-btn os-mod-merge" data-os-view="merge">
              Worlds Merge
            </button>
          </div>
        </div>
      </div>

      <main id="main-content" class="portfolio-flow">
        <!-- DEDICATED STICKY CINEMATIC SCROLL TRACK (STAGES A–E) -->
        <section id="home" class="journey-track" data-journey-track aria-label="Cinematic application core journey">
          <div class="journey-sticky">
            <!-- STAGE A: EDITORIAL HERO (DEFAULT STANDARD PORTFOLIO + OPT-IN 3D WORKSPACE) -->
            <div class="hero-layer" data-hero-layer>
              <div class="hero-section is-revealed" data-hero>
                <div class="hero-grid hero-grid-split">
                  <div class="hero-content">
                    <p class="hero-kicker">Aspiring Application Developer · CSE (AI &amp; ML) Student</p>

                    <h1 class="hero-name hero-name-editorial" aria-label="Prince Chauhan">
                      <span class="hero-name-line">${renderSplitChars('Prince', 80, MOTION_TOKENS.stagger.charMs)}</span>
                      <span class="hero-name-line hero-name-accent">${renderSplitChars('Chauhan', 200, MOTION_TOKENS.stagger.charMs)}</span>
                    </h1>

                    <p class="hero-supporting">
                      <span>Building Apps. Exploring</span>
                      <span class="hero-word-rotator" aria-hidden="true">
                        <span class="hero-word-track">
                          <span>Possibilities.</span>
                          <span>Real-Time Systems.</span>
                          <span>Voice-First UX.</span>
                          <span>Possibilities.</span>
                        </span>
                      </span>
                      <span class="sr-only">Possibilities.</span>
                    </p>

                    <p class="hero-secondary">
                      I build real-time web applications and voice-first interfaces while studying B.Tech CSE (AI &amp; ML) at ${PORTFOLIO_DATA.university} (${PORTFOLIO_DATA.academicPeriod}).
                    </p>

                    <div class="hero-actions hero-actions-trio">
                      <a href="#work" class="btn-primary js-magnetic" data-skip-to-work data-cursor="VIEW">
                        <span class="btn-sheen" aria-hidden="true"></span>
                        ${renderRollingLabel('Explore Projects')} ${ARROW_RIGHT}
                      </a>
                      <button type="button" class="btn-workspace js-magnetic" data-request-core="journey" data-cursor="EXPLORE">
                        <span class="btn-sheen" aria-hidden="true"></span>
                        ${renderRollingLabel('Enter My 3D Workspace')} ${ARROW_RIGHT}
                      </button>
                      <button type="button" class="btn-secondary js-magnetic" data-open-resume data-cursor="OPEN">
                        ${renderRollingLabel('View Resume')}
                      </button>
                    </div>

                    <p class="hero-inline-notice" data-inline-notice role="status" aria-live="polite" hidden></p>

                    <div class="hero-socials">
                      <a href="${github.url}" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
                        ${GITHUB_ICON}
                        <span>GitHub</span>
                      </a>
                      <a href="${linkedin.url}" class="social-link" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
                        ${LINKEDIN_ICON}
                        <span>LinkedIn</span>
                      </a>
                      <span class="hero-social-meta">${PORTFOLIO_DATA.academicPeriod} · Open to internships</span>
                    </div>
                  </div>

                  <div class="hero-visual-slot hero-visual-parallax">
                    ${renderStaticProcessorSvg()}
                    <button type="button" class="hero-visual-caption js-magnetic" data-request-core="core" data-cursor="EXPLORE">
                      <span>Interactive 3D Processor (optional)</span>
                      ${ARROW_RIGHT}
                    </button>
                  </div>
                </div>

                <div class="hero-bottom hero-bottom-journey">
                  <button type="button" class="scroll-indicator" data-start-journey aria-label="Scroll or click to explore the core">
                    <span class="scroll-mouse" aria-hidden="true">
                      <span class="scroll-mouse-wheel"></span>
                    </span>
                    <span>Scroll the 3D Core</span>
                  </button>
                  <div class="journey-exit-group">
                    <button type="button" class="btn-ghost-sm" data-return-portfolio>
                      Return to Portfolio
                    </button>
                    <button type="button" class="btn-ghost-sm" data-exit-to-projects>
                      Exit to projects
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- STAGES B–D: MASKED KINETIC TYPOGRAPHY BEATS -->
            <div class="beats-layer" data-beats-layer aria-hidden="true">
              <div class="beats-word-stack">
                ${KINETIC_BEATS.map(
                  (word, idx) =>
                    `<span class="beat-word${idx === 0 ? ' is-current' : ''}" data-beat-word="${idx}">${word}</span>`
                ).join('')}
              </div>
            </div>

            <!-- STAGE D: SYNCHRONIZED 6-LAYER SOFTWARE ARCHITECTURE LEGEND -->
            <div class="arch-legend" data-arch-legend aria-label="Software architecture layers">
              <ol class="arch-list">
                ${SOFTWARE_LAYERS.map(
                  (layer, i) => `
                  <li class="arch-item" data-arch-item="${i}">
                    <span class="arch-index">${layer.index}</span>
                    <span class="arch-label">${layer.label}</span>
                  </li>
                `
                ).join('')}
              </ol>
            </div>

            <!-- STAGE E: DEVELOPER OS ENTRY OVERLAY -->
            <div class="workspace-overlay" data-workspace-overlay aria-label="Inside my workspace">
              <div class="workspace-header">
                <p class="workspace-kicker">INSIDE MY WORKSPACE</p>
                <h2 class="workspace-title">Two Worlds. One Creator.</h2>
                <p class="workspace-note" data-workspace-note>
                  Select any module to inspect or continue scrolling into the full portfolio.
                </p>
              </div>

              <div class="workspace-dock" role="navigation" aria-label="Workspace modules">
                <div class="workspace-modules">
                  ${WORKSPACE_MODULES.map(
                    (mod) => `
                    <button
                      type="button"
                      class="ws-mod-btn"
                      data-ws-module="${mod.id}"
                      data-ws-view="${mod.targetView}"
                    >
                      ${mod.label}
                    </button>
                  `
                  ).join('')}
                  <button type="button" class="ws-mod-btn ws-mod-accent" data-ws-view="merge">
                    Worlds Merge
                  </button>
                </div>
                <div class="workspace-controls">
                  <button type="button" class="ws-util-btn" data-open-workspace>
                    Enter OS
                  </button>
                  <button type="button" class="ws-util-btn" data-inspect-core>
                    Inspect Hardware
                  </button>
                  <button type="button" class="ws-util-btn" data-back-top>
                    Back to Top
                  </button>
                  <a href="#work" class="ws-util-btn ws-util-primary" data-exit-to-projects>
                    Exit to projects ${ARROW_RIGHT}
                  </a>
                </div>
              </div>
            </div>

            <!-- RIGHT ARCHITECTURAL STAGE RAIL + EXIT TO PROJECTS (3D CORE ONLY) -->
            <aside class="stage-rail" data-stage-rail aria-label="Experience progress">
              <span class="stage-mobile-label" data-stage-mobile-label>01 · Reveal</span>
              <div class="stage-ticks">
                ${TIMELINE_STAGES.map(
                  (stage) => `
                  <button
                    type="button"
                    class="stage-tick${stage.index === 0 ? ' is-active' : ''}"
                    data-stage-jump="${stage.start + (stage.end - stage.start) * 0.45}"
                    data-stage-idx="${stage.index}"
                    aria-label="Jump to ${stage.label}"
                    title="${stage.label}"
                  >
                    <span class="stage-tick-bar"></span>
                    <span class="stage-tick-label">${stage.label}</span>
                  </button>
                `
                ).join('')}
              </div>
              <button type="button" class="skip-exp-btn" data-exit-to-projects>
                Exit to projects
              </button>
            </aside>
          </div>
        </section>

        <!-- STANDARD PORTFOLIO CHAPTERS (RELEASED CLEANLY AFTER STICKY JOURNEY) -->
        <section id="work" class="portfolio-section is-alt reveal-section">
          <div class="section-inner">
            <span class="arch-rule" aria-hidden="true"></span>
            <span class="section-eyebrow">01 · Featured Work</span>
            <h2 class="section-title masked-heading"><span class="masked-heading-inner">Selected Applications</span></h2>
            <p class="section-subtitle">
              Verified public repositories spanning real-time web systems, sustainability concepts, voice-first healthcare prototyping, and machine learning.
            </p>

            <div class="featured-projects-grid">
              ${FEATURED_PROJECTS.map((project, idx) => {
                const layoutClass =
                  idx === 0 ? ' is-flagship' : idx === 3 ? ' is-wide' : '';
                return `
                <article class="project-card${layoutClass}" style="--project-accent: ${project.accentHex};">
                  <div
                    class="project-media-mask"
                    data-cursor="VIEW"
                    data-open-case-study="${project.id}"
                    data-preview-title="${project.name}"
                    data-preview-category="${project.category}"
                    data-preview-accent="${project.accentHex}"
                    role="button"
                    tabindex="0"
                    aria-label="Open ${project.name} case study"
                  >
                    ${renderProjectConceptSvg(project)}
                    <span class="project-media-badge">${project.visualLabel}</span>
                  </div>
                  <div class="project-card-body">
                    <div class="project-card-head">
                      <span class="project-index">${project.index}</span>
                      <span class="project-category">${project.category}</span>
                    </div>
                    <h3 class="project-card-title">${project.name}</h3>
                    ${
                      project.engineeringQuestion
                        ? `<p class="project-question">“${project.engineeringQuestion}”</p>`
                        : ''
                    }
                    <p class="project-card-summary">${project.summary}</p>
                    ${
                      project.statusNote
                        ? `<p class="project-status-note">${project.statusNote}</p>`
                        : ''
                    }
                    <div class="project-stack">
                      ${project.stack
                        .slice(0, 5)
                        .map((item) => `<span class="tech-tag">${item}</span>`)
                        .join('')}
                    </div>
                    <div class="project-card-actions">
                      <button type="button" class="btn-primary btn-sm" data-open-case-study="${project.id}" data-cursor="VIEW">
                        ${renderRollingLabel('Case Study')} ${ARROW_RIGHT}
                      </button>
                      <a href="${project.repoUrl}" class="btn-secondary btn-sm" target="_blank" rel="noopener noreferrer" data-cursor="↗">
                        ${GITHUB_ICON}
                        ${renderRollingLabel('GitHub')}
                      </a>
                      <button type="button" class="btn-ghost-sm" data-open-3d-project="${project.id}" data-cursor="EXPLORE">
                        3D View
                      </button>
                    </div>
                  </div>
                </article>
              `;
              }).join('')}
            </div>

            <div class="secondary-projects-wrap">
              <div class="secondary-head">
                <span class="section-eyebrow">Secondary Learning Project</span>
                <p>Additional repository kept separate from featured application builds.</p>
              </div>
              <div class="secondary-projects-list">
                ${SECONDARY_PROJECTS.map(
                  (project) => `
                  <article class="secondary-project-row">
                    <div>
                      <div class="secondary-meta">${project.index} · ${project.category}</div>
                      <h3>${project.name}</h3>
                      <p>${project.summary}</p>
                    </div>
                    <div class="secondary-actions">
                      <button type="button" class="btn-secondary btn-sm" data-open-case-study="${project.id}">Details</button>
                      <a href="${project.repoUrl}" class="btn-secondary btn-sm" target="_blank" rel="noopener noreferrer">GitHub</a>
                    </div>
                  </article>
                `
                ).join('')}
              </div>
            </div>

            <div class="section-actions">
              <a href="${github.url}" class="btn-primary js-magnetic" target="_blank" rel="noopener noreferrer">
                <span class="btn-text">View GitHub Profile</span> ${ARROW_RIGHT}
              </a>
              <a href="${publicSite.url}" class="btn-secondary js-magnetic" target="_blank" rel="noopener noreferrer">
                <span class="btn-text">Existing Portfolio</span>
              </a>
              <button type="button" class="btn-workspace js-magnetic" data-open-apps-exhibition data-cursor="EXPLORE">
                <span class="btn-sheen" aria-hidden="true"></span>
                <span class="btn-text">Open 3D Exhibition</span> ${ARROW_RIGHT}
              </button>
            </div>
          </div>
        </section>

        <!-- Lightweight gateway preview into /experience/ (zero WebGL initialized here) -->
        <section class="experience-preview-section reveal-section" aria-label="Interactive 3D Workspace preview">
          <div class="section-inner">
            <div class="experience-preview-card">
              <div class="exp-preview-copy">
                <span class="section-eyebrow">Optional 3D Experience · /experience/</span>
                <h2 class="exp-preview-title">Enter the Application Core</h2>
                <p>
                  Explore the exploded processor gateway, Developer OS workstation, Creative &amp; Technical Worlds, and Application Universe inside a separate lazy-loaded 3D route.
                </p>
                <div class="exp-preview-actions">
                  <button type="button" class="btn-workspace js-magnetic" data-request-core="journey" data-cursor="EXPLORE">
                    <span class="btn-sheen" aria-hidden="true"></span>
                    <span class="btn-text">Enter My 3D Workspace</span> ${ARROW_RIGHT}
                  </button>
                  <button type="button" class="btn-secondary" data-request-core="core" data-cursor="EXPLORE">
                    <span class="btn-text">Inspect Processor</span>
                  </button>
                </div>
              </div>
              <div class="exp-preview-art" aria-hidden="true">
                ${renderStaticProcessorSvg()}
              </div>
            </div>
          </div>
        </section>

        <section id="about" class="portfolio-section reveal-section">
          <div class="section-inner minimal-split">
            <div>
              <span class="arch-rule" aria-hidden="true"></span>
              <span class="section-eyebrow">02 · About</span>
              <h2 class="section-title masked-heading"><span class="masked-heading-inner">Two Worlds. One Creator.</span></h2>
              ${PORTFOLIO_DATA.introParagraphs
                .map((para) => `<p class="section-subtitle">${para}</p>`)
                .join('')}
            </div>
            <div class="editorial-rows">
              <div class="editorial-row">
                <span class="editorial-row-label">Role</span>
                <span class="editorial-row-value">${PORTFOLIO_DATA.role}</span>
              </div>
              <div class="editorial-row">
                <span class="editorial-row-label">Degree</span>
                <span class="editorial-row-value">${PORTFOLIO_DATA.degree}</span>
              </div>
              <div class="editorial-row">
                <span class="editorial-row-label">University</span>
                <span class="editorial-row-value">${PORTFOLIO_DATA.university}</span>
              </div>
              <div class="editorial-row">
                <span class="editorial-row-label">Academic Period</span>
                <span class="editorial-row-value">${PORTFOLIO_DATA.academicPeriod}</span>
              </div>
            </div>
          </div>
        </section>

        <section id="skills" class="portfolio-section is-alt reveal-section">
          <div class="section-inner">
            <span class="arch-rule" aria-hidden="true"></span>
            <span class="section-eyebrow">03 · Skills &amp; Capabilities</span>
            <h2 class="section-title masked-heading"><span class="masked-heading-inner">Documented Stack</span></h2>
            <p class="section-subtitle">
              Grouped strictly by technologies used in documented repositories, separated clearly from ongoing learning interests.
            </p>

            <div class="skills-group-label">Used in Documented Projects</div>
            <div class="capabilities-grid capabilities-grid-3">
              ${PORTFOLIO_DATA.capabilities
                .map(
                  (cap) => `
                  <article class="capability-item skill-module">
                    <h3>${cap.title}</h3>
                    <p>${cap.summary}</p>
                    <div class="skill-tags">
                      ${cap.items.map((item) => `<span class="tech-tag">${item}</span>`).join('')}
                    </div>
                  </article>
                `
                )
                .join('')}
            </div>

            <div class="learning-interests-wrap">
              <div class="skills-group-label">Currently Exploring</div>
              <div class="skill-tags">
                ${PORTFOLIO_DATA.learningInterests
                  .map((item) => `<span class="tech-tag is-learning">${item}</span>`)
                  .join('')}
              </div>
            </div>
          </div>
        </section>

        <section id="journey" class="portfolio-section reveal-section">
          <div class="section-inner">
            <span class="arch-rule" aria-hidden="true"></span>
            <span class="section-eyebrow">04 · Education, Internship &amp; Hackathons</span>
            <h2 class="section-title masked-heading"><span class="masked-heading-inner">Learning Timeline</span></h2>
            <ol class="timeline-list">
              ${PORTFOLIO_DATA.journey
                .map(
                  (step) => `
                  <li class="timeline-item">
                    <span class="timeline-node" aria-hidden="true"></span>
                    <div class="timeline-content">
                      <div class="timeline-meta">
                        <span class="timeline-kind">${step.kind}</span>
                        <span class="timeline-period">${step.period}</span>
                      </div>
                      <h3>${step.title}</h3>
                      <div class="timeline-org">${step.organization}</div>
                      <p>${step.description}</p>
                      ${
                        step.repoUrl
                          ? `<a href="${step.repoUrl}" class="timeline-repo-link" target="_blank" rel="noopener noreferrer">View Repository ${ARROW_RIGHT}</a>`
                          : ''
                      }
                    </div>
                  </li>
                `
                )
                .join('')}
            </ol>
          </div>
        </section>

        <section id="contact" class="portfolio-section is-alt reveal-section">
          <div class="section-inner">
            <span class="arch-rule" aria-hidden="true"></span>
            <span class="section-eyebrow">05 · Contact &amp; Resume</span>
            <h2 class="section-title masked-heading"><span class="masked-heading-inner">From Ideas to Impact.</span></h2>
            <p class="section-subtitle">
              Open to application development internships, collaborations, and engineering conversations. Direct public profiles are listed below.
            </p>
            <div class="section-actions">
              <a href="${linkedin.url}" class="btn-primary js-magnetic" target="_blank" rel="noopener noreferrer">
                ${LINKEDIN_ICON}
                <span class="btn-text">Connect on LinkedIn</span> ${ARROW_RIGHT}
              </a>
              <a href="${github.url}" class="btn-secondary js-magnetic" target="_blank" rel="noopener noreferrer">
                ${GITHUB_ICON}
                <span class="btn-text">View GitHub Profile</span>
              </a>
              <a href="${publicSite.url}" class="btn-secondary js-magnetic" target="_blank" rel="noopener noreferrer">
                <span class="btn-text">Existing Portfolio</span>
              </a>
              <button type="button" class="btn-secondary" data-open-resume>
                <span class="btn-text">View résumé</span>
              </button>
              ${
                PORTFOLIO_DATA.resumePdfUrl
                  ? `<a href="${PORTFOLIO_DATA.resumePdfUrl}" class="btn-secondary" download><span class="btn-text">Download PDF</span></a>`
                  : ''
              }
            </div>
          </div>
        </section>
      </main>

      <footer class="site-footer">
        <div class="footer-inner">
          <div>${PORTFOLIO_DATA.name} · ${PORTFOLIO_DATA.concept}</div>
          <div class="footer-links">
            <a href="${github.url}" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="${linkedin.url}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <button type="button" class="footer-top-btn" data-back-top>Back to top</button>
          </div>
        </div>
      </footer>
    `;

    this.headerEl = this.root.querySelector('[data-header]')!;
    this.progressBarEl = this.root.querySelector('[data-scroll-progress]')!;
    this.heroScrimEl = this.root.querySelector('[data-hero-scrim]')!;
    this.journeyTrackEl = this.root.querySelector('[data-journey-track]')!;
    this.heroLayerEl = this.root.querySelector('[data-hero-layer]')!;
    this.beatsLayerEl = this.root.querySelector('[data-beats-layer]')!;
    this.beatsWordEls = Array.from(this.root.querySelectorAll('[data-beat-word]'));
    this.archLegendEl = this.root.querySelector('[data-arch-legend]')!;
    this.archItemEls = Array.from(this.root.querySelectorAll('[data-arch-item]'));
    this.workspaceOverlayEl = this.root.querySelector('[data-workspace-overlay]')!;
    this.workspaceNoteEl = this.root.querySelector('[data-workspace-note]')!;
    this.osTitleEl = this.root.querySelector('[data-os-title]')!;
    this.osSubtitleEl = this.root.querySelector('[data-os-subtitle]')!;
    this.osRoomBodyEl = this.root.querySelector('[data-os-room-body]')!;
    this.osBackBtn = this.root.querySelector('[data-os-back]')!;
    this.stageRailEl = this.root.querySelector('[data-stage-rail]')!;
    this.stageTickEls = Array.from(this.root.querySelectorAll('[data-stage-jump]'));
    this.stageMobileLabelEl = this.root.querySelector('[data-stage-mobile-label]')!;
    this.skipExpBtn = this.root.querySelector('[data-stage-rail] [data-exit-to-projects]')!;
    this.drawerEl = this.root.querySelector('[data-mobile-drawer]')!;
    this.heroEl = this.root.querySelector('[data-hero]')!;
    this.themeBtn = this.root.querySelector('[data-theme-toggle]')!;
    this.mobileMenuBtn = this.root.querySelector('[data-mobile-toggle]')!;
    this.navEl = this.root.querySelector('[data-site-nav]')!;
    this.navIndicatorEl = this.root.querySelector('[data-nav-indicator]')!;
    this.explodeSlider = this.root.querySelector('[data-explode-slider]')!;
    this.explodeValue = this.root.querySelector('[data-explode-value]')!;
    this.dockWrapEl = this.root.querySelector('[data-dock-wrap]')!;
    this.dockCollapseBtn = this.root.querySelector('[data-dock-collapse]')!;
    this.enterXrBtn = this.root.querySelector('[data-enter-xr]')!;
  }

  private getJourneySpan(): number {
    return Math.max(this.journeyTrackEl.offsetHeight - window.innerHeight, 1);
  }

  private scrollToProgress(progress: number, smooth = true) {
    const clamped = Math.max(0, Math.min(1, progress));
    const targetY = clamped * this.getJourneySpan();
    window.scrollTo({ top: targetY, behavior: smooth && !this.reducedMotion ? 'smooth' : 'auto' });
  }

  private startAutoTour() {
    if (this.reducedMotion) {
      this.scrollToProgress(0.95, false);
      return;
    }
    this.autoTourStartY = window.scrollY;
    this.autoTourTargetY = this.getJourneySpan() * 0.96;
    this.autoTourElapsed = 0;
    this.autoTourActive = true;
    document.body.classList.add('is-auto-touring');
  }

  public cancelAutoTour() {
    if (!this.autoTourActive) return;
    this.autoTourActive = false;
    document.body.classList.remove('is-auto-touring');
  }

  /** Called from XR Blocks' single render loop so smooth cinematic auto-tour uses zero duplicate rAF. */
  public step(delta: number) {
    if (!this.autoTourActive) return;
    this.autoTourElapsed += delta;
    const t = Math.min(this.autoTourElapsed / this.autoTourDuration, 1);
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const y = this.autoTourStartY + (this.autoTourTargetY - this.autoTourStartY) * eased;
    window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    if (t >= 1) {
      this.cancelAutoTour();
    }
  }

  private bindEvents() {
    this.themeBtn.addEventListener('click', () => this.toggleTheme());

    this.mobileMenuBtn.addEventListener('click', () => {
      this.setMobileMenu(!this.mobileMenuOpen);
    });

    // Sliding active-section nav indicator tracks hovered link then settles back on active section
    this.navEl.querySelectorAll<HTMLAnchorElement>('[data-nav-link]').forEach((link) => {
      link.addEventListener('pointerenter', () => this.moveNavIndicatorTo(link));
      link.addEventListener('focus', () => this.moveNavIndicatorTo(link));
    });
    this.navEl.addEventListener('pointerleave', () => this.updateNavIndicator());
    this.navEl.addEventListener('focusout', () => {
      window.setTimeout(() => {
        if (!this.navEl.contains(document.activeElement)) {
          this.updateNavIndicator();
        }
      }, 0);
    });

    this.root.querySelectorAll('[data-mobile-link]').forEach((link) => {
      link.addEventListener('click', () => {
        this.cancelAutoTour();
        this.setMobileMenu(false);
      });
    });

    this.root.querySelectorAll('[data-open-resume]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cancelAutoTour();
        this.setMobileMenu(false);
        this.resumeModal.open();
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-open-case-study]').forEach((el) => {
      const openCase = () => {
        const pid = el.dataset.openCaseStudy!;
        const project = PROJECTS.find((p) => p.id === pid);
        if (project) {
          this.caseStudyModal.open(project, this.repoStats.get(project.id));
        }
      };
      el.addEventListener('click', openCase);
      if (el.tagName !== 'BUTTON') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openCase();
          }
        });
      }
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-open-3d-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeProjectId = btn.dataset.open3dProject!;
        if (!this.coreActive) {
          this.callbacks.onRequestCoreStart('applications', this.activeProjectId);
          return;
        }
        this.enterWorkspace('applications');
      });
    });

    this.root.querySelector('[data-open-apps-exhibition]')?.addEventListener('click', () => {
      if (!this.coreActive) {
        this.callbacks.onRequestCoreStart('applications');
        return;
      }
      this.enterWorkspace('applications');
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-request-core]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setMobileMenu(false);
        const target = (btn.dataset.requestCore as 'journey' | 'core' | WorkspaceView) || 'journey';
        this.callbacks.onRequestCoreStart(target);
      });
    });

    this.root.querySelectorAll('[data-exit-to-projects]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        this.exitToProjects();
      });
    });

    this.root.querySelectorAll('[data-return-portfolio]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        this.cancelAutoTour();
        this.setMode('portfolio');
        this.setCoreActive(false);
        this.callbacks.onReturnToPortfolio();
      });
    });

    // Enter the Core triggers the smooth cinematic processor-to-workspace fly-through
    this.root.querySelectorAll('[data-enter-core]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setMobileMenu(false);
        if (!this.coreActive) {
          this.callbacks.onRequestCoreStart('journey');
          return;
        }
        if (this.mode === 'core') this.setMode('portfolio');
        this.startAutoTour();
      });
    });

    this.root.querySelector('[data-start-journey]')?.addEventListener('click', () => {
      this.scrollToProgress(0.24, true);
    });

    this.root.querySelector('[data-inspect-core]')?.addEventListener('click', () => {
      this.cancelAutoTour();
      this.setMode('core');
    });

    this.root.querySelector('[data-exit-core]')?.addEventListener('click', () => {
      this.setMode('portfolio');
    });

    this.root.querySelectorAll('[data-skip-to-work], [data-skip-exp]').forEach((el) => {
      el.addEventListener('click', (e) => {
        this.cancelAutoTour();
        if (el.tagName === 'BUTTON') {
          e.preventDefault();
          document.getElementById('work')?.scrollIntoView({
            behavior: this.reducedMotion ? 'auto' : 'smooth',
          });
        }
      });
    });

    this.root.querySelectorAll('[data-back-top]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cancelAutoTour();
        if (this.mode === 'core') this.setMode('portfolio');
        window.scrollTo({ top: 0, behavior: this.reducedMotion ? 'auto' : 'smooth' });
      });
    });

    // Stage rail quick jumps
    this.stageTickEls.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cancelAutoTour();
        const targetP = Number(btn.dataset.stageJump || '0');
        this.scrollToProgress(targetP, true);
      });
    });

    // Developer OS 7 interactive module entry points (+ Worlds Merge)
    this.root.querySelectorAll<HTMLButtonElement>('[data-ws-module]').forEach((btn) => {
      const moduleId = btn.dataset.wsModule as WorkspaceModuleId;
      const meta = WORKSPACE_MODULES.find((m) => m.id === moduleId);
      btn.addEventListener('pointerenter', () => {
        this.callbacks.onWorkspaceModuleFocus(moduleId);
        if (meta) this.workspaceNoteEl.textContent = meta.summary;
      });
      btn.addEventListener('focus', () => {
        this.callbacks.onWorkspaceModuleFocus(moduleId);
        if (meta) this.workspaceNoteEl.textContent = meta.summary;
      });
      btn.addEventListener('pointerleave', () => {
        this.callbacks.onWorkspaceModuleFocus(null);
        this.workspaceNoteEl.textContent =
          'Select any module to inspect or continue scrolling into the full portfolio.';
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-ws-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.wsView as WorkspaceView;
        this.enterWorkspace(view);
      });
    });

    this.root.querySelector('[data-open-workspace]')?.addEventListener('click', () => {
      this.enterWorkspace('overview');
    });

    // OS HUD top & bottom controls
    this.osBackBtn.addEventListener('click', () => {
      const prev = this.viewHistory.pop() ?? 'overview';
      this.setWorkspaceView(prev, false);
    });
    this.root.querySelector('[data-os-overview]')?.addEventListener('click', () => {
      this.setWorkspaceView('overview', true);
    });
    this.root.querySelector('[data-os-home]')?.addEventListener('click', () => {
      this.setMode('portfolio');
      window.scrollTo({ top: 0, behavior: this.reducedMotion ? 'auto' : 'smooth' });
    });
    this.root.querySelector('[data-os-exit]')?.addEventListener('click', () => {
      this.setMode('portfolio');
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-os-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.osView as WorkspaceView;
        this.setWorkspaceView(view, true);
      });
    });

    this.explodeSlider.addEventListener('input', () => {
      const value = Number(this.explodeSlider.value);
      this.explodeValue.textContent = `${value}%`;
      this.callbacks.onExplodeChange(value / 100);
    });

    this.dockCollapseBtn.addEventListener('click', () => {
      this.dockCollapsed = !this.dockCollapsed;
      this.dockWrapEl.classList.toggle('is-collapsed', this.dockCollapsed);
      this.dockCollapseBtn.textContent = this.dockCollapsed ? 'Show Controls' : 'Hide Controls';
      this.dockCollapseBtn.setAttribute('aria-expanded', String(!this.dockCollapsed));
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.preset as CameraPreset;
        this.root.querySelectorAll('[data-preset]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        this.callbacks.onCameraPresetChange(preset);
        if (preset === 'exploded') {
          this.setExplodeUI(0.96);
        } else if (preset === 'gateway') {
          this.setExplodeUI(0.48);
        }
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-quality]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const quality = btn.dataset.quality as QualityMode;
        this.root.querySelectorAll('[data-quality]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        this.callbacks.onQualityChange(quality);
      });
    });

    this.enterXrBtn.addEventListener('click', () => {
      this.callbacks.onEnterXR?.();
    });

    window.addEventListener('scroll', this.onScrollBound, { passive: true });
    window.addEventListener('resize', this.onResizeBound, { passive: true });
    window.addEventListener('wheel', this.onWheelOrTouchBound, { passive: true });
    window.addEventListener('touchstart', this.onWheelOrTouchBound, { passive: true });
    window.addEventListener('keydown', this.onKeyDownBound);
  }

  private setupSectionReveals() {
    const sections = this.root.querySelectorAll('.reveal-section');
    if (this.reducedMotion || typeof IntersectionObserver === 'undefined') {
      sections.forEach((s) => s.classList.add('is-inview'));
      return;
    }

    this.sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
          }
        });
      },
      { threshold: 0.16, rootMargin: '0px 0px -40px 0px' }
    );
    sections.forEach((s) => this.sectionObserver!.observe(s));
  }

  public applyTimelineSnapshot(snap: TimelineSnapshot) {
    // Only apply compositor-safe opacity & pointer-events transitions
    const heroOp = snap.heroOpacity;
    this.heroLayerEl.style.opacity = heroOp.toFixed(3);
    this.heroLayerEl.style.pointerEvents = heroOp > 0.25 ? 'auto' : 'none';
    this.heroScrimEl.style.opacity = (heroOp * 0.95).toFixed(3);

    this.beatsLayerEl.style.opacity = snap.beatsOpacity.toFixed(3);

    if (snap.wordIndex !== this.lastWordIdx) {
      this.lastWordIdx = snap.wordIndex;
      this.beatsWordEls.forEach((el, i) => {
        el.classList.toggle('is-current', i === snap.wordIndex);
        el.classList.toggle('is-past', i < snap.wordIndex);
      });
    }

    this.archLegendEl.style.opacity = snap.architectureOpacity.toFixed(3);
    if (snap.activeLayerIndex !== this.lastActiveLayer) {
      this.lastActiveLayer = snap.activeLayerIndex;
      this.archItemEls.forEach((el, i) => {
        el.classList.toggle('is-active', i === snap.activeLayerIndex);
      });
    }

    const wsOp = snap.workspaceOpacity;
    this.workspaceOverlayEl.style.opacity = wsOp.toFixed(3);
    this.workspaceOverlayEl.style.pointerEvents = wsOp > 0.45 ? 'auto' : 'none';
    this.workspaceOverlayEl.classList.toggle('is-visible', wsOp > 0.25);

    if (snap.stageIndex !== this.lastStageIdx) {
      this.lastStageIdx = snap.stageIndex;
      this.stageTickEls.forEach((el, i) => {
        el.classList.toggle('is-active', i === snap.stageIndex);
      });
      this.stageMobileLabelEl.textContent = `0${snap.stageIndex + 1} · ${snap.stageLabel}`;
    }

    // Keep stage rail visible only while inside the active 3D journey track
    const beyondJourney = !this.coreActive || window.scrollY > this.getJourneySpan() + 40;
    this.stageRailEl.classList.toggle('is-hidden', beyondJourney);
    this.skipExpBtn.hidden = false;
  }

  public isCoreActive(): boolean {
    return this.coreActive;
  }

  public setCoreActive(active: boolean) {
    this.coreActive = active;
    document.body.classList.toggle('mode-standard', !active);
    document.body.classList.toggle('mode-journey', active);
    if (active) {
      this.handleScroll();
    } else {
      this.cancelAutoTour();
      this.stageRailEl.classList.add('is-hidden');
      this.heroLayerEl.style.opacity = '1';
      this.heroLayerEl.style.pointerEvents = 'auto';
      this.heroScrimEl.style.opacity = '0';
      this.beatsLayerEl.style.opacity = '0';
      this.archLegendEl.style.opacity = '0';
      this.workspaceOverlayEl.style.opacity = '0';
      this.workspaceOverlayEl.style.pointerEvents = 'none';
      this.workspaceOverlayEl.classList.remove('is-visible');
    }
  }

  public exitToProjects() {
    this.cancelAutoTour();
    this.setMode('portfolio');
    this.setCoreActive(false);
    this.callbacks.onExitToProjects();
    window.setTimeout(() => {
      document.getElementById('work')?.scrollIntoView({
        behavior: this.reducedMotion ? 'auto' : 'smooth',
      });
    }, 30);
  }

  public exitToPortfolio(restoreY: number) {
    this.cancelAutoTour();
    this.setMode('portfolio');
    this.setCoreActive(false);
    this.restoreScrollPosition(restoreY);
  }

  public restoreScrollPosition(y: number) {
    window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
  }

  public showInlineNotice(message: string) {
    const el = this.root.querySelector<HTMLElement>('[data-inline-notice]');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    if (this.noticeTimer) window.clearTimeout(this.noticeTimer);
    this.noticeTimer = window.setTimeout(() => {
      el.hidden = true;
    }, 6500);
  }

  private runLandingSequence() {
    let alreadyPlayed = false;
    try {
      alreadyPlayed = sessionStorage.getItem('pc-landing-played') === '1';
      sessionStorage.setItem('pc-landing-played', '1');
    } catch {
      // Ignore storage access errors
    }

    if (this.reducedMotion || alreadyPlayed) {
      document.body.classList.add('is-landing-ready');
      this.revealHero();
      return;
    }

    document.body.classList.add('is-landing-active');

    const curtain = document.createElement('div');
    curtain.className = 'landing-curtain';
    curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML = `
      <div class="landing-emblem">
        <svg class="landing-svg" viewBox="0 0 112 112" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path class="lg-frag lg-f1" d="M12 34V16a4 4 0 0 1 4-4h18" />
          <path class="lg-frag lg-f2" d="M78 12h18a4 4 0 0 1 4 4v18" />
          <path class="lg-frag lg-f3" d="M100 78v18a4 4 0 0 1-4 4H78" />
          <path class="lg-frag lg-f4" d="M34 100H16a4 4 0 0 1-4-4V78" />
          <rect class="lg-frame" x="24" y="24" width="64" height="64" rx="10" />
        </svg>
        <span class="landing-sheen"></span>
        <span class="landing-monogram">${PORTFOLIO_DATA.monogram}</span>
      </div>
    `;
    document.body.appendChild(curtain);
    this.landingCurtainEl = curtain;

    let finished = false;
    const finishLanding = () => {
      if (finished) return;
      finished = true;
      if (this.landingTimer) window.clearTimeout(this.landingTimer);
      curtain.classList.add('is-leaving');
      document.body.classList.remove('is-landing-active');
      document.body.classList.add('is-landing-ready');
      this.revealHero();
      window.requestAnimationFrame(() => this.updateNavIndicator());
      window.setTimeout(() => {
        curtain.remove();
        if (this.landingCurtainEl === curtain) {
          this.landingCurtainEl = undefined;
        }
      }, MOTION_TOKENS.duration.editorial);
    };

    // Tie entrance tightly to real font readiness with a hard 380ms cap so content is never delayed
    const maxCap = window.setTimeout(finishLanding, 380);
    this.landingTimer = maxCap;
    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      void document.fonts.ready.then(() => {
        window.setTimeout(finishLanding, 240);
      });
    }
  }

  public revealHero() {
    this.heroEl.classList.add('is-revealed');
  }

  public setXRSupported(supported: boolean) {
    this.enterXrBtn.hidden = !supported;
  }

  public setExplodeUI(amount: number) {
    const pct = Math.round(Math.max(0, Math.min(1, amount)) * 100);
    this.explodeSlider.value = String(pct);
    this.explodeValue.textContent = `${pct}%`;
  }

  public showWebGLFallback(message: string) {
    if (document.querySelector('.webgl-fallback')) return;
    const fallback = document.createElement('div');
    fallback.className = 'webgl-fallback';
    fallback.setAttribute('aria-label', message);
    fallback.innerHTML = `
      <div class="fallback-schematic" aria-hidden="true">
        <div class="fallback-layer f-l1"></div>
        <div class="fallback-layer f-l2"></div>
        <div class="fallback-layer f-l3"></div>
      </div>
    `;
    document.body.appendChild(fallback);
  }

  public hideWebGLFallback() {
    document.querySelector('.webgl-fallback')?.remove();
  }

  public toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', this.theme);
    const iconWrap = this.themeBtn.querySelector('.theme-icon-wrap');
    if (iconWrap) {
      iconWrap.innerHTML = this.theme === 'dark' ? SUN_ICON : MOON_ICON;
    } else {
      this.themeBtn.innerHTML = this.theme === 'dark' ? SUN_ICON : MOON_ICON;
    }
    this.themeBtn.dataset.tooltip = this.theme === 'dark' ? 'Light theme' : 'Dark theme';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', this.theme === 'dark' ? '#08090D' : '#F5F4EF');
    }
    try {
      localStorage.setItem('pc-portfolio-theme', this.theme);
    } catch {
      // Ignore storage restrictions
    }
    this.callbacks.onThemeToggle(this.theme);
  }

  public enterWorkspace(view: WorkspaceView = 'overview') {
    this.cancelAutoTour();
    this.viewHistory = [];
    this.setMode('workspace');
    this.setWorkspaceView(view, false);
  }

  public setWorkspaceView(view: WorkspaceView, pushHistory = true) {
    if (pushHistory && view !== this.workspaceView) {
      this.viewHistory.push(this.workspaceView);
    }
    this.workspaceView = view;
    this.osBackBtn.hidden = view === 'overview';
    this.root.querySelectorAll<HTMLButtonElement>('[data-os-view]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.osView === view);
    });
    this.callbacks.onWorkspaceViewChange(view);
    this.renderWorkspaceRoomContent(view);
  }

  public selectExhibitionProject(projectId: string) {
    if (!PROJECTS.some((p) => p.id === projectId)) return;
    this.activeProjectId = projectId;
    if (this.mode === 'workspace' && this.workspaceView === 'applications') {
      this.renderWorkspaceRoomContent('applications');
    }
  }

  private renderWorkspaceRoomContent(view: WorkspaceView) {
    const github = PORTFOLIO_DATA.socials.find((s) => s.id === 'github')!;
    const linkedin = PORTFOLIO_DATA.socials.find((s) => s.id === 'linkedin')!;

    document.body.setAttribute('data-os-room', view);

    if (view === 'overview') {
      this.osTitleEl.textContent = 'Developer OS';
      this.osSubtitleEl.textContent = 'Select a world or module below to explore';
      this.osRoomBodyEl.innerHTML = '';
      return;
    }

    if (view === 'creative') {
      this.osTitleEl.textContent = 'Creative World';
      this.osSubtitleEl.textContent = 'Design layer · Warm porcelain, silver & cobalt';
      this.osRoomBodyEl.innerHTML = `
        <div class="os-info-card is-porcelain">
          <div class="os-info-eyebrow">Design &amp; Interface Exploration</div>
          <h3>Ideas into Wireframes into UI</h3>
          <p>Exploring typography, clean visual systems, and product layouts without inventing professional experience.</p>
          <div class="os-inline-controls">
            <button type="button" class="os-chip-btn" data-cw-stage="0">Ideas</button>
            <button type="button" class="os-chip-btn" data-cw-stage="0.5">Wireframes</button>
            <button type="button" class="os-chip-btn is-active" data-cw-stage="1">Combined UI</button>
            <button type="button" class="os-chip-btn" data-cw-replay>Replay</button>
          </div>
        </div>
      `;
      this.osRoomBodyEl.querySelectorAll<HTMLButtonElement>('[data-cw-stage]').forEach((b) => {
        b.addEventListener('click', () => {
          this.osRoomBodyEl.querySelectorAll('[data-cw-stage]').forEach((el) => el.classList.remove('is-active'));
          b.classList.add('is-active');
          this.callbacks.onCreativeAssemblyChange(Number(b.dataset.cwStage));
        });
      });
      this.osRoomBodyEl.querySelector('[data-cw-replay]')?.addEventListener('click', () => {
        this.callbacks.onCreativeReplay();
      });
      return;
    }

    if (view === 'technical') {
      const meta = TECHNICAL_MODULES.find((m) => m.id === this.activeTechModule) ?? TECHNICAL_MODULES[1];
      this.osTitleEl.textContent = 'Technical World';
      this.osSubtitleEl.textContent = 'Illustrative engineering architecture (not personal project claims)';
      this.osRoomBodyEl.innerHTML = `
        <div class="os-info-card">
          <div class="os-tech-tabs">
            ${TECHNICAL_MODULES.map(
              (tm) =>
                `<button type="button" class="os-chip-btn${tm.id === meta.id ? ' is-active' : ''}" data-tech-id="${tm.id}">${tm.label}</button>`
            ).join('')}
            <button type="button" class="os-chip-btn" data-tech-explode>${this.techExploded ? 'Collapse' : 'Explode'}</button>
          </div>
          <h3>${meta.index}. ${meta.label}</h3>
          <p>${meta.role}</p>
          <div class="os-meta-line">${meta.genuineSkills.join(' · ')}</div>
        </div>
      `;
      this.callbacks.onTechnicalModuleChange(meta.id);
      this.osRoomBodyEl.querySelectorAll<HTMLButtonElement>('[data-tech-id]').forEach((b) => {
        b.addEventListener('click', () => {
          this.activeTechModule = b.dataset.techId as TechnicalModuleId;
          this.renderWorkspaceRoomContent('technical');
        });
      });
      this.osRoomBodyEl.querySelector('[data-tech-explode]')?.addEventListener('click', () => {
        this.techExploded = !this.techExploded;
        this.callbacks.onTechnicalExplodeChange(this.techExploded);
        this.renderWorkspaceRoomContent('technical');
      });
      return;
    }

    if (view === 'merge') {
      this.osTitleEl.textContent = 'Two Worlds Merge';
      this.osSubtitleEl.textContent = 'Design layer uniting with engineering architecture';
      this.osRoomBodyEl.innerHTML = `
        <div class="os-merge-center">
          <h2 class="os-merge-headline">Two Worlds.<br />One Creator.</h2>
          <div class="os-inline-controls">
            <button type="button" class="os-chip-btn" data-merge-replay>Replay Sequence</button>
            <button type="button" class="os-chip-btn is-active" data-merge-next>Open Applications ${ARROW_RIGHT}</button>
          </div>
        </div>
      `;
      this.osRoomBodyEl.querySelector('[data-merge-replay]')?.addEventListener('click', () => {
        this.callbacks.onMergeReplay();
      });
      this.osRoomBodyEl.querySelector('[data-merge-next]')?.addEventListener('click', () => {
        this.setWorkspaceView('applications', true);
      });
      return;
    }

    if (view === 'applications') {
      const idx = Math.max(
        0,
        PROJECTS.findIndex((p) => p.id === this.activeProjectId)
      );
      const project = PROJECTS[idx];
      const prevProj = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
      const nextProj = PROJECTS[(idx + 1) % PROJECTS.length];

      this.osTitleEl.textContent = 'Application Universe';
      this.osSubtitleEl.textContent = `${project.index} / 0${PROJECTS.length} · Click any 3D device or use carousel controls`;
      this.osRoomBodyEl.innerHTML = `
        <div class="os-info-card os-project-card" style="--project-accent: ${project.accentHex};">
          <div class="os-tech-tabs">
            ${PROJECTS.map(
              (p) =>
                `<button type="button" class="os-chip-btn${p.id === project.id ? ' is-active' : ''}" data-app-id="${p.id}">${p.index} ${p.name}</button>`
            ).join('')}
          </div>
          <div class="os-info-eyebrow">${project.category}</div>
          <div class="os-title-mask">
            <h3 class="os-title-reveal">${project.name}</h3>
          </div>
          <p>${project.summary}</p>
          ${
            project.statusNote
              ? `<div class="os-project-note">${project.statusNote}</div>`
              : ''
          }
          <div class="os-project-stack">
            ${project.stack.slice(0, 6).map((t) => `<span class="tech-tag">${t}</span>`).join('')}
          </div>
          <div class="os-inline-controls">
            <button type="button" class="os-chip-btn" data-app-id="${prevProj.id}">← Prev</button>
            <button type="button" class="os-chip-btn" data-app-id="${nextProj.id}">Next →</button>
            <button type="button" class="os-chip-btn is-active" data-os-case-study="${project.id}">Case Study</button>
            <a class="os-chip-btn" href="${project.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
          <div class="os-meta-line">${project.visualLabel}</div>
        </div>
      `;
      this.callbacks.onAppDeviceSelect(project.id);
      this.osRoomBodyEl.querySelectorAll<HTMLButtonElement>('[data-app-id]').forEach((b) => {
        b.addEventListener('click', () => {
          this.activeProjectId = b.dataset.appId!;
          this.renderWorkspaceRoomContent('applications');
        });
      });
      this.osRoomBodyEl
        .querySelector<HTMLButtonElement>('[data-os-case-study]')
        ?.addEventListener('click', () => {
          this.caseStudyModal.open(project, this.repoStats.get(project.id));
        });
      return;
    }

    if (view === 'intelligence') {
      this.osTitleEl.textContent = 'Intelligence Core';
      this.osSubtitleEl.textContent = 'Visual sculpture for AI & ML academic focus (not a live AI model)';
      this.osRoomBodyEl.innerHTML = `
        <div class="os-info-card">
          <div class="os-info-eyebrow">Academic Focus · 2024–2028</div>
          <h3>B.Tech CSE (AI &amp; ML)</h3>
          <p>Symbolic representation of studies in artificial intelligence and machine learning at Sunderdeep Global University. No live inference claims.</p>
          <div class="os-inline-controls">
            <button type="button" class="os-chip-btn" data-go-section="about">Read Full About</button>
          </div>
        </div>
      `;
      this.bindGoSectionBtn();
      return;
    }

    if (view === 'capabilities') {
      this.osTitleEl.textContent = 'Capabilities';
      this.osSubtitleEl.textContent = 'Focused skill areas across development, AI/ML & design';
      this.osRoomBodyEl.innerHTML = `
        <div class="os-info-card">
          <h3>Core Focus Areas</h3>
          <p>${PORTFOLIO_DATA.capabilities.map((c) => c.title).join(' · ')}</p>
          <div class="os-inline-controls">
            <button type="button" class="os-chip-btn is-active" data-go-section="skills">View Skills Section</button>
          </div>
        </div>
      `;
      this.bindGoSectionBtn();
      return;
    }

    if (view === 'journey') {
      this.osTitleEl.textContent = 'Learning Journey';
      this.osSubtitleEl.textContent = `${PORTFOLIO_DATA.university} · ${PORTFOLIO_DATA.academicPeriod}`;
      this.osRoomBodyEl.innerHTML = `
        <div class="os-info-card">
          <h3>${PORTFOLIO_DATA.degree}</h3>
          <p>${PORTFOLIO_DATA.journey[0].description}</p>
          <div class="os-inline-controls">
            <button type="button" class="os-chip-btn is-active" data-go-section="journey">Open Timeline</button>
          </div>
        </div>
      `;
      this.bindGoSectionBtn();
      return;
    }

    // contact
    this.osTitleEl.textContent = 'Contact';
    this.osSubtitleEl.textContent = 'Internships, collaborations & conversations';
    this.osRoomBodyEl.innerHTML = `
      <div class="os-info-card">
        <h3>From Ideas to Impact</h3>
        <p>Connect directly via verified public profiles or open the resume summary.</p>
        <div class="os-inline-controls">
          <a class="os-chip-btn is-active" href="${linkedin.url}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a class="os-chip-btn" href="${github.url}" target="_blank" rel="noopener noreferrer">GitHub</a>
          <button type="button" class="os-chip-btn" data-os-resume>View Resume</button>
        </div>
      </div>
    `;
    this.osRoomBodyEl.querySelector('[data-os-resume]')?.addEventListener('click', () => {
      this.resumeModal.open();
    });
  }

  private bindGoSectionBtn() {
    this.osRoomBodyEl.querySelectorAll<HTMLButtonElement>('[data-go-section]').forEach((b) => {
      b.addEventListener('click', () => {
        const target = b.dataset.goSection!;
        this.setMode('portfolio');
        window.setTimeout(() => {
          document.getElementById(target)?.scrollIntoView({
            behavior: this.reducedMotion ? 'auto' : 'smooth',
          });
        }, 60);
      });
    });
  }

  public setMode(mode: ExperienceMode) {
    this.mode = mode;
    document.body.classList.toggle('mode-core', mode === 'core');
    document.body.classList.toggle('mode-workspace', mode === 'workspace');
    if (mode !== 'workspace') {
      document.body.removeAttribute('data-os-room');
    }
    this.callbacks.onModeChange(mode);
  }

  private moveNavIndicatorTo(link: HTMLElement | null) {
    if (!this.navIndicatorEl || !this.navEl) return;
    if (!link) {
      this.navIndicatorEl.style.opacity = '0';
      return;
    }
    const navRect = this.navEl.getBoundingClientRect();
    if (navRect.width === 0) return;
    const linkRect = link.getBoundingClientRect();
    const x = linkRect.left - navRect.left;
    const scaleX = Math.max(linkRect.width, 8) / 100;
    this.navIndicatorEl.style.opacity = '1';
    this.navIndicatorEl.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scaleX(${scaleX.toFixed(4)})`;
  }

  private updateNavIndicator() {
    if (!this.navEl || !this.navIndicatorEl) return;
    const activeLink = this.navEl.querySelector<HTMLElement>('.nav-link.is-active');
    this.moveNavIndicatorTo(activeLink);
  }

  private setMobileMenu(open: boolean) {
    if (open === this.mobileMenuOpen) return;
    this.mobileMenuOpen = open;
    if (this.mobileCloseTimer) {
      window.clearTimeout(this.mobileCloseTimer);
      this.mobileCloseTimer = undefined;
    }

    this.mobileMenuBtn.setAttribute('aria-expanded', String(open));
    this.mobileMenuBtn.dataset.tooltip = open ? 'Close' : 'Menu';
    this.mobileMenuBtn.classList.toggle('is-open', open);

    if (open) {
      this.lastNavFocusEl = document.activeElement as HTMLElement | undefined;
      this.drawerEl.classList.remove('is-closing');
      this.drawerEl.classList.add('is-open');
      this.drawerEl.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-menu-locked');
      const firstLink = this.drawerEl.querySelector<HTMLElement>('a, button');
      window.setTimeout(() => firstLink?.focus(), this.reducedMotion ? 0 : 120);
    } else {
      this.drawerEl.classList.add('is-closing');
      this.drawerEl.classList.remove('is-open');
      this.drawerEl.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-menu-locked');
      const delay = this.reducedMotion ? 0 : MOTION_TOKENS.duration.base;
      this.mobileCloseTimer = window.setTimeout(() => {
        this.drawerEl.classList.remove('is-closing');
      }, delay);
      if (this.lastNavFocusEl && typeof this.lastNavFocusEl.focus === 'function') {
        this.lastNavFocusEl.focus();
        this.lastNavFocusEl = undefined;
      }
    }
  }

  private handleScroll() {
    const scrollY = window.scrollY;
    this.headerEl.classList.toggle('is-scrolled', scrollY > 24);

    // Update thin scroll-progress bar along header bottom
    const totalScrollable = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    const docRatio = Math.max(0, Math.min(1, scrollY / totalScrollable));
    this.progressBarEl.style.transform = `scaleX(${docRatio.toFixed(4)})`;

    // Normalized cinematic track progression (0..1 across sticky journey container)
    if (this.coreActive) {
      const span = this.getJourneySpan();
      const journeyProgress = Math.max(0, Math.min(1, scrollY / span));
      this.callbacks.onScrollProgress(journeyProgress);
    }

    let current: SectionId = 'home';
    for (const item of NAV_ITEMS) {
      const section = document.getElementById(item.id);
      if (!section) continue;
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.36) {
        current = item.id;
      }
    }

    if (current !== this.activeSection) {
      this.activeSection = current;
      this.root.querySelectorAll('[data-nav-link]').forEach((el) => {
        el.classList.toggle('is-active', el.getAttribute('data-nav-link') === current);
      });
      this.root.querySelectorAll('[data-mobile-link]').forEach((el) => {
        el.classList.toggle('is-active', el.getAttribute('data-mobile-link') === current);
      });
      this.updateNavIndicator();
    }
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (this.mobileMenuOpen && e.key === 'Tab') {
      const focusables = Array.from(
        this.drawerEl.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      );
      if (focusables.length > 0) {
        const all = [this.mobileMenuBtn, ...focusables];
        const first = all[0];
        const last = all[all.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    if (e.key === 'Escape') {
      if (this.caseStudyModal.isOpen() || this.resumeModal.isOpen()) return;
      if (this.autoTourActive) this.cancelAutoTour();
      if (this.mobileMenuOpen) this.setMobileMenu(false);
      else if (this.mode === 'workspace') {
        if (this.workspaceView !== 'overview') {
          this.setWorkspaceView(this.viewHistory.pop() ?? 'overview', false);
        } else {
          this.setMode('portfolio');
        }
      } else if (this.mode === 'core') {
        this.setMode('portfolio');
      } else if (this.coreActive) {
        this.exitToProjects();
      }
    }
    if (e.key.toLowerCase() === 'h' && this.mode === 'core') {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      this.dockCollapseBtn.click();
    }
  }

  public getTheme(): ThemeMode {
    return this.theme;
  }

  public dispose() {
    this.cancelAutoTour();
    if (this.noticeTimer) window.clearTimeout(this.noticeTimer);
    if (this.landingTimer) window.clearTimeout(this.landingTimer);
    if (this.mobileCloseTimer) window.clearTimeout(this.mobileCloseTimer);
    this.landingCurtainEl?.remove();
    document.body.classList.remove('is-menu-locked', 'is-landing-active');
    this.sectionObserver?.disconnect();
    window.removeEventListener('scroll', this.onScrollBound);
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('wheel', this.onWheelOrTouchBound);
    window.removeEventListener('touchstart', this.onWheelOrTouchBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    this.caseStudyModal.dispose();
    this.resumeModal.dispose();
  }
}
