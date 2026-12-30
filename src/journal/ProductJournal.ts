import {
  FEATURED_PROJECTS,
  PORTFOLIO_DATA,
  PROJECTS,
  SECONDARY_PROJECTS,
} from '../data/portfolioData';
import type { ProjectEntry } from '../types';
import { escapeHtml, safeHttpsUrl, trapDialogTab } from '../utils/sanitize';
import { renderJournalPlate } from './journalPlates';

export interface ProductJournalCallbacks {
  onEnterSoftware: (projectId?: string) => void;
}

const NAV_LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#about', label: 'About' },
  { href: '#stack', label: 'Stack' },
  { href: '#journey', label: 'Journey' },
];

/**
 * Experience A — The Product Journal
 * A calm, warm porcelain Swiss editorial portfolio with zero WebGL,
 * zero HUDs, zero processors, and natural vertical reading flow.
 */
export class ProductJournal {
  private readonly root: HTMLElement;
  private readonly callbacks: ProductJournalCallbacks;
  private readonly modalBackdrop: HTMLDivElement;
  private readonly dotCursor: HTMLDivElement;
  private readonly dotLabel: HTMLSpanElement;

  private menuOpen = false;
  private lastFocused: HTMLElement | null = null;
  private cursorEnabled = false;
  private revealObserver?: IntersectionObserver;
  private activeModalKind: 'case' | 'resume' | null = null;

  private readonly onKeyDownBound = (e: KeyboardEvent) => this.handleKeyDown(e);
  private readonly onPointerMoveBound = (e: PointerEvent) => this.handlePointerMove(e);
  private readonly onPointerOverBound = (e: MouseEvent) => this.handlePointerOver(e);
  private readonly onPointerLeaveBound = () => this.hideCursor();

  constructor(root: HTMLElement, callbacks: ProductJournalCallbacks) {
    this.root = root;
    this.callbacks = callbacks;

    this.modalBackdrop = document.createElement('div');
    this.modalBackdrop.className = 'pj-modal-backdrop';
    this.modalBackdrop.setAttribute('role', 'dialog');
    this.modalBackdrop.setAttribute('aria-modal', 'true');
    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) this.closeModal();
    });

    this.dotCursor = document.createElement('div');
    this.dotCursor.className = 'pj-cursor';
    this.dotCursor.setAttribute('aria-hidden', 'true');
    this.dotLabel = document.createElement('span');
    this.dotLabel.className = 'pj-cursor-label';
    this.dotCursor.appendChild(this.dotLabel);

    this.render();
    document.body.appendChild(this.modalBackdrop);
    this.bindEvents();
    this.initCursor();
    this.initScrollReveals();
  }

  public show() {
    this.root.hidden = false;
    this.dotCursor.classList.remove('is-suspended');
    this.revealAllVisible();
  }

  public hide() {
    this.closeModal();
    this.setMenuOpen(false);
    this.hideCursor();
    this.dotCursor.classList.add('is-suspended');
    this.root.hidden = true;
  }

  private render() {
    const github = PORTFOLIO_DATA.socials.find((s) => s.id === 'github')!;
    const linkedin = PORTFOLIO_DATA.socials.find((s) => s.id === 'linkedin')!;
    const publicSite = PORTFOLIO_DATA.socials.find((s) => s.id === 'portfolio')!;

    this.root.innerHTML = `
      <div class="pj-shell">
        <header class="pj-header">
          <a href="#top" class="pj-wordmark" aria-label="Prince Chauhan Home">
            <span class="pj-wordmark-full">Prince Chauhan</span>
            <span class="pj-wordmark-short" aria-hidden="true">PC</span>
          </a>

          <nav class="pj-nav" aria-label="Primary navigation">
            ${NAV_LINKS.map((n) => `<a href="${n.href}" class="pj-nav-link">${n.label}</a>`).join('')}
            <button type="button" class="pj-nav-link" data-pj-open-resume>Resume</button>
          </nav>

          <div class="pj-header-right">
            <button type="button" class="pj-enter-3d" data-pj-enter-3d>
              Enter 3D <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              class="pj-menu-btn"
              data-pj-menu-toggle
              aria-expanded="false"
              aria-controls="pj-mobile-sheet"
            >
              Menu
            </button>
          </div>
        </header>

        <div id="pj-mobile-sheet" class="pj-mobile-sheet" data-pj-mobile-sheet aria-hidden="true">
          <div class="pj-mobile-top">
            <span class="pj-wordmark-short">PC</span>
            <button type="button" class="pj-menu-btn" data-pj-menu-close>Close</button>
          </div>
          <nav class="pj-mobile-links" aria-label="Mobile navigation">
            ${NAV_LINKS.map(
              (n, i) =>
                `<a href="${n.href}" class="pj-mobile-link" data-pj-mobile-link><span class="pj-idx">0${i + 1}</span> ${n.label}</a>`
            ).join('')}
            <button type="button" class="pj-mobile-link" data-pj-open-resume><span class="pj-idx">05</span> Resume</button>
          </nav>
          <div class="pj-mobile-footer">
            <button type="button" class="pj-mobile-3d-btn" data-pj-enter-3d>
              Enter Inside the Software (3D) →
            </button>
            <div class="pj-mobile-meta">${PORTFOLIO_DATA.university} · ${PORTFOLIO_DATA.academicPeriod}</div>
          </div>
        </div>

        <main id="main-content" class="pj-main">
          <!-- Asymmetric Swiss Editorial Hero -->
          <section id="top" class="pj-hero">
            <div class="pj-hero-grid">
              <div class="pj-hero-copy">
                <h1 class="pj-hero-title">Prince<br />Chauhan</h1>
                <p class="pj-hero-meta">
                  Aspiring Application Developer · B.Tech CSE (AI &amp; ML) · ${PORTFOLIO_DATA.academicPeriod}
                </p>
                <p class="pj-hero-tagline">${PORTFOLIO_DATA.tagline}</p>
                <p class="pj-hero-lead">
                  Building real-time web applications and voice-first interfaces while studying at ${PORTFOLIO_DATA.university}.
                </p>
                <div class="pj-hero-actions">
                  <a href="#work" class="pj-link-primary">Explore work ↓</a>
                  <button type="button" class="pj-link-quiet" data-pj-open-resume>View resume</button>
                </div>
              </div>

              <div class="pj-edition-cover">
                <div class="pj-edition-top"><span>THE PRODUCT JOURNAL</span><span>01 — 04</span></div>
                <div class="pj-edition-title" aria-hidden="true">Ideas<br />into <em>apps.</em></div>
                <nav class="pj-edition-index" aria-label="Selected application index">
                  ${FEATURED_PROJECTS.map((p) => `
                    <a href="#project-${escapeHtml(p.id)}" class="pj-edition-link">
                      <span class="pj-edition-number">${escapeHtml(p.index)}</span>
                      <span class="pj-edition-name">${escapeHtml(p.name)}</span>
                      <span class="pj-edition-arrow" aria-hidden="true">↘</span>
                    </a>
                  `).join('')}
                </nav>
                <div class="pj-edition-foot">SELECTED WORK · APPLICATION DEVELOPMENT</div>
              </div>
            </div>
          </section>

          <!-- Selected Chapters (Natural Swiss Monograph Reading Flow) -->
          <section id="work" class="pj-section">
            <div class="pj-section-head">
              <span class="pj-section-num">01</span>
              <h2 class="pj-section-title">Selected Applications</h2>
            </div>

            <div class="pj-chapters">
              ${FEATURED_PROJECTS.map((project, idx) => {
                const reverse = idx % 2 === 1;
                return `
                  <article id="project-${project.id}" class="pj-chapter pj-reveal${reverse ? ' is-reversed' : ''}">
                    <div class="pj-chapter-media" data-pj-cursor="Read" data-pj-open-case="${project.id}" role="button" tabindex="0" aria-label="Open ${project.name} case study">
                      <div class="pj-plate-frame">
                        ${renderJournalPlate(project)}
                      </div>
                      <div class="pj-plate-caption">${escapeHtml(project.visualLabel)}</div>
                    </div>

                    <div class="pj-chapter-body">
                      <div class="pj-chapter-kicker">
                        <span class="pj-idx">${project.index}</span>
                        <span>·</span>
                        <span>${escapeHtml(project.category)}</span>
                      </div>
                      <h3 class="pj-chapter-title">${escapeHtml(project.name)}</h3>
                      ${
                        project.engineeringQuestion
                          ? `<p class="pj-chapter-question">“${escapeHtml(project.engineeringQuestion)}”</p>`
                          : ''
                      }
                      <p class="pj-chapter-summary">${escapeHtml(project.summary)}</p>
                      ${
                        project.statusNote
                          ? `<p class="pj-chapter-note">${escapeHtml(project.statusNote)}</p>`
                          : ''
                      }
                      <div class="pj-chapter-stack">
                        ${project.stack.slice(0, 6).map(escapeHtml).join(' · ')}
                      </div>
                      <div class="pj-chapter-actions">
                        <button type="button" class="pj-link-primary" data-pj-open-case="${project.id}">
                          Open chapter ↗
                        </button>
                        <a href="${escapeHtml(project.repoUrl)}" class="pj-link-quiet" target="_blank" rel="noopener noreferrer">
                          GitHub
                        </a>
                        <button type="button" class="pj-link-quiet" data-pj-enter-3d="${project.id}">
                          Inspect in 3D
                        </button>
                      </div>
                    </div>
                  </article>
                `;
              }).join('')}
            </div>

            <!-- Secondary learning repository kept honestly separated -->
            <div class="pj-secondary-wrap pj-reveal">
              <div class="pj-secondary-label">Secondary learning mini-project</div>
              ${SECONDARY_PROJECTS.map(
                (p) => `
                <div class="pj-secondary-row">
                  <div class="pj-secondary-main">
                    <span class="pj-idx">${p.index}</span>
                    <strong>${escapeHtml(p.name)}</strong>
                    <span class="pj-secondary-desc">${escapeHtml(p.summary)}</span>
                  </div>
                  <div class="pj-secondary-actions">
                    <button type="button" class="pj-link-quiet" data-pj-open-case="${p.id}">Notes</button>
                    <a href="${escapeHtml(p.repoUrl)}" class="pj-link-quiet" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
                  </div>
                </div>
              `
              ).join('')}
            </div>
          </section>

          <!-- About -->
          <section id="about" class="pj-section pj-reveal">
            <div class="pj-split">
              <div>
                <div class="pj-section-head">
                  <span class="pj-section-num">02</span>
                  <h2 class="pj-section-title">About</h2>
                </div>
                ${PORTFOLIO_DATA.introParagraphs
                  .map((para) => `<p class="pj-prose">${escapeHtml(para)}</p>`)
                  .join('')}
              </div>

              <dl class="pj-facts">
                <div class="pj-fact-row">
                  <dt>Role</dt>
                  <dd>${escapeHtml(PORTFOLIO_DATA.role)}</dd>
                </div>
                <div class="pj-fact-row">
                  <dt>Degree</dt>
                  <dd>${escapeHtml(PORTFOLIO_DATA.degree)}</dd>
                </div>
                <div class="pj-fact-row">
                  <dt>University</dt>
                  <dd>${escapeHtml(PORTFOLIO_DATA.university)}</dd>
                </div>
                <div class="pj-fact-row">
                  <dt>Academic Period</dt>
                  <dd>${escapeHtml(PORTFOLIO_DATA.academicPeriod)}</dd>
                </div>
              </dl>
            </div>
          </section>

          <!-- Documented Stack -->
          <section id="stack" class="pj-section pj-reveal">
            <div class="pj-section-head">
              <span class="pj-section-num">03</span>
              <h2 class="pj-section-title">Documented Stack</h2>
            </div>
            <p class="pj-lead-muted">
              Listed strictly from technologies used in documented repositories, separated from ongoing learning interests.
            </p>
            <div class="pj-stack-table">
              ${PORTFOLIO_DATA.capabilities
                .map(
                  (cap) => `
                <div class="pj-stack-row">
                  <div class="pj-stack-cat">${escapeHtml(cap.title)}</div>
                  <div class="pj-stack-items">${cap.items.map(escapeHtml).join(' · ')}</div>
                  <div class="pj-stack-note">${escapeHtml(cap.summary)}</div>
                </div>
              `
                )
                .join('')}
              <div class="pj-stack-row is-exploring">
                <div class="pj-stack-cat">Currently Exploring</div>
                <div class="pj-stack-items">${PORTFOLIO_DATA.learningInterests.map(escapeHtml).join(' · ')}</div>
                <div class="pj-stack-note">Ongoing study areas outside completed repository claims.</div>
              </div>
            </div>
          </section>

          <!-- Journey -->
          <section id="journey" class="pj-section pj-reveal">
            <div class="pj-section-head">
              <span class="pj-section-num">04</span>
              <h2 class="pj-section-title">Education, Internship &amp; Hackathons</h2>
            </div>
            <ol class="pj-timeline">
              ${PORTFOLIO_DATA.journey
                .map(
                  (step) => `
                <li class="pj-timeline-row">
                  <div class="pj-tl-period">${escapeHtml(step.period)}</div>
                  <div class="pj-tl-kind">${escapeHtml(step.kind)}</div>
                  <div class="pj-tl-body">
                    <h3>${escapeHtml(step.title)}</h3>
                    <div class="pj-tl-org">${escapeHtml(step.organization)}</div>
                    <p>${escapeHtml(step.description)}</p>
                    ${
                      step.repoUrl
                        ? `<a href="${escapeHtml(step.repoUrl)}" class="pj-link-quiet" target="_blank" rel="noopener noreferrer">View repository ↗</a>`
                        : ''
                    }
                  </div>
                </li>
              `
                )
                .join('')}
            </ol>
          </section>

          <!-- Contact & Companion 3D Switch -->
          <section id="contact" class="pj-section pj-reveal">
            <div class="pj-split">
              <div>
                <div class="pj-section-head">
                  <span class="pj-section-num">05</span>
                  <h2 class="pj-section-title">Contact &amp; Resume</h2>
                </div>
                <p class="pj-prose">
                  Open to application development internships, collaborations, and engineering conversations. Verified public profiles are linked below.
                </p>
                <div class="pj-contact-actions">
                  <a href="${escapeHtml(linkedin.url)}" class="pj-link-primary" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
                  <a href="${escapeHtml(github.url)}" class="pj-link-quiet" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
                  <a href="${escapeHtml(publicSite.url)}" class="pj-link-quiet" target="_blank" rel="noopener noreferrer">Public Portfolio ↗</a>
                  <button type="button" class="pj-link-quiet" data-pj-open-resume>View resume</button>
                </div>
              </div>

              <div class="pj-3d-invite">
                <div class="pj-invite-kicker">Companion Spatial Edition</div>
                <h3>Inside the Software</h3>
                <p>
                  Explore how interface, logic, data, backend, and AI study layers connect inside a separate industrial 3D environment.
                </p>
                <button type="button" class="pj-enter-3d is-block" data-pj-enter-3d>
                  Launch 3D environment →
                </button>
              </div>
            </div>
          </section>
        </main>

        <footer class="pj-footer">
          <div class="pj-footer-inner">
            <span>${escapeHtml(PORTFOLIO_DATA.name)} · The Product Journal</span>
            <div class="pj-footer-links">
              <a href="${escapeHtml(github.url)}" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href="${escapeHtml(linkedin.url)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <button type="button" class="pj-link-quiet" data-pj-enter-3d>Inside the Software ↗</button>
              <a href="#top" class="pj-link-quiet">Top ↑</a>
            </div>
          </div>
        </footer>
      </div>
    `;
  }

  private bindEvents() {
    this.root.querySelectorAll<HTMLElement>('[data-pj-enter-3d]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setMenuOpen(false);
        const projectId = btn.dataset.pjEnter3d || undefined;
        this.callbacks.onEnterSoftware(projectId);
      });
    });

    this.root.querySelectorAll<HTMLElement>('[data-pj-open-case]').forEach((el) => {
      const open = () => {
        const pid = el.dataset.pjOpenCase;
        const proj = PROJECTS.find((p) => p.id === pid);
        if (proj) this.openCaseStudy(proj);
      };
      el.addEventListener('click', open);
      if (el.tagName !== 'BUTTON') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        });
      }
    });

    this.root.querySelectorAll('[data-pj-open-resume]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setMenuOpen(false);
        this.openResumeModal();
      });
    });

    this.root.querySelector('[data-pj-menu-toggle]')?.addEventListener('click', () => {
      this.setMenuOpen(!this.menuOpen);
    });
    this.root.querySelector('[data-pj-menu-close]')?.addEventListener('click', () => {
      this.setMenuOpen(false);
    });
    this.root.querySelectorAll('[data-pj-mobile-link]').forEach((link) => {
      link.addEventListener('click', () => this.setMenuOpen(false));
    });

    window.addEventListener('keydown', this.onKeyDownBound);
  }

  private setMenuOpen(open: boolean) {
    this.menuOpen = open;
    const sheet = this.root.querySelector<HTMLElement>('[data-pj-mobile-sheet]');
    const toggle = this.root.querySelector<HTMLButtonElement>('[data-pj-menu-toggle]');
    if (!sheet || !toggle) return;

    toggle.setAttribute('aria-expanded', String(open));
    sheet.setAttribute('aria-hidden', String(!open));
    sheet.classList.toggle('is-open', open);
    document.body.classList.toggle('pj-scroll-locked', open);

    if (open) {
      this.lastFocused = document.activeElement as HTMLElement | null;
      this.root.querySelector<HTMLElement>('[data-pj-menu-close]')?.focus();
    } else if (this.lastFocused && !this.activeModalKind) {
      this.lastFocused.focus();
      this.lastFocused = null;
    }
  }

  private openCaseStudy(project: ProjectEntry) {
    this.lastFocused = document.activeElement as HTMLElement | null;
    this.activeModalKind = 'case';
    const repoUrl = safeHttpsUrl(project.repoUrl);
    const liveUrl = safeHttpsUrl(project.liveUrl);

    const renderContent = () => {
      this.modalBackdrop.setAttribute('aria-labelledby', 'pj-case-title');
      this.modalBackdrop.innerHTML = `
        <article class="pj-modal-sheet is-wide">
          <div class="pj-modal-head">
            <div class="pj-chapter-kicker">
              <span class="pj-idx">${escapeHtml(project.index)}</span>
              <span>·</span>
              <span>${escapeHtml(project.category)}</span>
            </div>
            <button type="button" class="pj-modal-close" data-pj-modal-close aria-label="Close case study">Close ✕</button>
          </div>

          <h2 id="pj-case-title" class="pj-modal-title">${escapeHtml(project.name)}</h2>
          ${
            project.engineeringQuestion
              ? `<p class="pj-chapter-question">“${escapeHtml(project.engineeringQuestion)}”</p>`
              : ''
          }

          <div class="pj-modal-plate">
            ${renderJournalPlate(project)}
            <div class="pj-plate-caption">${escapeHtml(project.visualLabel)}</div>
          </div>

          ${
            project.context || project.statusNote
              ? `
              <div class="pj-modal-note">
                ${project.context ? `<div><strong>Context:</strong> ${escapeHtml(project.context)}</div>` : ''}
                ${project.statusNote ? `<div><strong>Note:</strong> ${escapeHtml(project.statusNote)}</div>` : ''}
              </div>
            `
              : ''
          }

          <p class="pj-prose">${escapeHtml(project.overview)}</p>

          <div class="pj-modal-grid">
            <div>
              <h3 class="pj-modal-subhead">Documented Features</h3>
              <ul class="pj-modal-list">
                ${project.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
              </ul>
            </div>
            <div>
              <h3 class="pj-modal-subhead">Technology &amp; Concepts</h3>
              <p class="pj-modal-stack">${project.stack.map(escapeHtml).join(' · ')}</p>
              ${
                project.workflow?.length
                  ? `
                  <h3 class="pj-modal-subhead" style="margin-top:1.25rem;">Workflow</h3>
                  <ol class="pj-modal-list">
                    ${project.workflow.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}
                  </ol>
                `
                  : ''
              }
            </div>
          </div>

          <div class="pj-modal-actions">
            ${
              repoUrl
                ? `<a href="${escapeHtml(repoUrl)}" class="pj-link-primary" target="_blank" rel="noopener noreferrer">View GitHub repository ↗</a>`
                : ''
            }
            ${
              liveUrl
                ? `<a href="${escapeHtml(liveUrl)}" class="pj-link-quiet" target="_blank" rel="noopener noreferrer">Live demo ↗</a>`
                : ''
            }
            <button type="button" class="pj-link-quiet" data-pj-modal-3d="${project.id}">Inspect in 3D →</button>
          </div>
        </article>
      `;

      this.modalBackdrop.querySelectorAll('[data-pj-modal-close]').forEach((b) => {
        b.addEventListener('click', () => this.closeModal());
      });
      this.modalBackdrop.querySelector('[data-pj-modal-3d]')?.addEventListener('click', () => {
        this.closeModal();
        this.callbacks.onEnterSoftware(project.id);
      });
      this.modalBackdrop.classList.add('is-open');
      document.body.classList.add('pj-scroll-locked');
      this.modalBackdrop.querySelector<HTMLButtonElement>('[data-pj-modal-close]')?.focus();
    };

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => unknown;
    };
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && typeof docWithVT.startViewTransition === 'function') {
      docWithVT.startViewTransition(renderContent);
    } else {
      renderContent();
    }
  }

  private openResumeModal() {
    this.lastFocused = document.activeElement as HTMLElement | null;
    this.activeModalKind = 'resume';
    const github = PORTFOLIO_DATA.socials.find((s) => s.id === 'github')!;
    const linkedin = PORTFOLIO_DATA.socials.find((s) => s.id === 'linkedin')!;
    const hasPdf = Boolean(PORTFOLIO_DATA.resumePdfUrl);

    this.modalBackdrop.setAttribute('aria-labelledby', 'pj-resume-title');
    this.modalBackdrop.innerHTML = `
      <article class="pj-modal-sheet">
        <div class="pj-modal-head">
          <div class="pj-chapter-kicker">Profile &amp; CV</div>
          <button type="button" class="pj-modal-close" data-pj-modal-close aria-label="Close resume">Close ✕</button>
        </div>
        <h2 id="pj-resume-title" class="pj-modal-title">Resume &amp; Academic Summary</h2>
        <p class="pj-prose">
          ${
            hasPdf
              ? 'View or download the latest verified resume PDF below.'
              : 'A standalone resume PDF has not been supplied yet, so no placeholder download is shown. Verified academic details and public profiles appear below.'
          }
        </p>
        <dl class="pj-facts" style="margin:1.25rem 0;">
          <div class="pj-fact-row"><dt>Name</dt><dd>${escapeHtml(PORTFOLIO_DATA.name)}</dd></div>
          <div class="pj-fact-row"><dt>Degree</dt><dd>${escapeHtml(PORTFOLIO_DATA.degree)}</dd></div>
          <div class="pj-fact-row"><dt>University</dt><dd>${escapeHtml(PORTFOLIO_DATA.university)} · ${escapeHtml(PORTFOLIO_DATA.academicPeriod)}</dd></div>
          <div class="pj-fact-row"><dt>Repositories</dt><dd>OnlineStream · GRIDSHIELD AI · VoiceCare · Decodelabs Internship</dd></div>
        </dl>
        <div class="pj-modal-actions">
          ${
            hasPdf
              ? `<a href="${escapeHtml(PORTFOLIO_DATA.resumePdfUrl!)}" class="pj-link-primary" target="_blank" rel="noopener noreferrer">View PDF ↗</a>
                 <a href="${escapeHtml(PORTFOLIO_DATA.resumePdfUrl!)}" class="pj-link-quiet" download>Download PDF</a>`
              : ''
          }
          <a href="${escapeHtml(linkedin.url)}" class="pj-link-primary" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
          <a href="${escapeHtml(github.url)}" class="pj-link-quiet" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        </div>
      </article>
    `;

    this.modalBackdrop.querySelector('[data-pj-modal-close]')?.addEventListener('click', () => {
      this.closeModal();
    });
    this.modalBackdrop.classList.add('is-open');
    document.body.classList.add('pj-scroll-locked');
    this.modalBackdrop.querySelector<HTMLButtonElement>('[data-pj-modal-close]')?.focus();
  }

  private closeModal() {
    if (!this.activeModalKind) return;
    this.activeModalKind = null;
    this.modalBackdrop.classList.remove('is-open');
    if (!this.menuOpen) {
      document.body.classList.remove('pj-scroll-locked');
    }
    this.lastFocused?.focus();
    this.lastFocused = null;
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (this.root.hidden) return;
    if (this.activeModalKind) {
      if (e.key === 'Escape') {
        this.closeModal();
      } else {
        trapDialogTab(e, this.modalBackdrop);
      }
      return;
    }
    if (this.menuOpen) {
      if (e.key === 'Escape') {
        this.setMenuOpen(false);
      } else {
        const sheet = this.root.querySelector<HTMLElement>('[data-pj-mobile-sheet]');
        if (sheet) trapDialogTab(e, sheet);
      }
    }
  }

  private initCursor() {
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    this.cursorEnabled = true;
    document.body.appendChild(this.dotCursor);
    window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
    document.addEventListener('mouseover', this.onPointerOverBound, { passive: true });
    document.addEventListener('pointerleave', this.onPointerLeaveBound, { passive: true });
  }

  private handlePointerMove(e: PointerEvent) {
    if (!this.cursorEnabled || this.root.hidden || e.pointerType !== 'mouse') return;
    this.dotCursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    this.dotCursor.classList.add('is-visible');
  }

  private handlePointerOver(e: MouseEvent) {
    if (!this.cursorEnabled || this.root.hidden) return;
    const target = e.target as HTMLElement | null;
    const isInput = Boolean(target?.closest('input, textarea, select, [contenteditable="true"]'));
    this.dotCursor.classList.toggle('is-hidden', isInput);
    const labeled = target?.closest('[data-pj-cursor]') as HTMLElement | null;
    const label = labeled?.dataset.pjCursor ?? '';
    this.dotLabel.textContent = label;
    this.dotCursor.classList.toggle('has-label', Boolean(label));
  }

  private hideCursor() {
    this.dotCursor.classList.remove('is-visible', 'has-label');
  }

  private initScrollReveals() {
    const els = this.root.querySelectorAll('.pj-reveal');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-inview'));
      return;
    }
    this.revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    els.forEach((el) => this.revealObserver!.observe(el));
  }

  private revealAllVisible() {
    this.root.querySelectorAll('.pj-reveal').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.96) {
        el.classList.add('is-inview');
      }
    });
  }

  public dispose() {
    this.revealObserver?.disconnect();
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    document.removeEventListener('mouseover', this.onPointerOverBound);
    document.removeEventListener('pointerleave', this.onPointerLeaveBound);
    this.modalBackdrop.remove();
    this.dotCursor.remove();
  }
}
