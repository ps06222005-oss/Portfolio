import { renderProjectConceptSvg } from './projectVisuals';
import { escapeHtml, safeHttpsUrl, trapDialogTab } from '../utils/sanitize';
import type { GitHubRepoStats, ProjectEntry } from '../types';

export class CaseStudyModal {
  private readonly backdrop: HTMLDivElement;
  private lastFocused: HTMLElement | null = null;
  private currentProjectId: string | null = null;
  private readonly onOpenChange?: (open: boolean) => void;

  private readonly onKeyDownBound = (e: KeyboardEvent) => {
    if (!this.isOpen()) return;
    if (e.key === 'Escape') {
      this.close();
      return;
    }
    trapDialogTab(e, this.backdrop);
  };

  constructor(onOpenChange?: (open: boolean) => void) {
    this.onOpenChange = onOpenChange;
    this.backdrop = document.createElement('div');
    this.backdrop.className = 'modal-backdrop';
    this.backdrop.setAttribute('role', 'dialog');
    this.backdrop.setAttribute('aria-modal', 'true');
    this.backdrop.setAttribute('aria-labelledby', 'case-study-modal-title');

    this.backdrop.addEventListener('click', (e) => {
      if (e.target === this.backdrop) this.close();
    });

    document.body.appendChild(this.backdrop);
    window.addEventListener('keydown', this.onKeyDownBound);
  }

  public isOpen(): boolean {
    return this.backdrop.classList.contains('is-open');
  }

  public open(project: ProjectEntry, stats?: GitHubRepoStats | null) {
    this.currentProjectId = project.id;
    this.lastFocused = document.activeElement as HTMLElement | null;

    const workflowHtml = project.workflow?.length
      ? `
        <div class="cs-block">
          <h4>Documented Workflow</h4>
          <ol class="cs-workflow">
            ${project.workflow.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}
          </ol>
        </div>
      `
      : '';

    // Escape external GitHub API metadata strictly before inserting into HTML template
    const metaParts: string[] = [];
    if (stats?.language) metaParts.push(escapeHtml(stats.language.slice(0, 48)));
    if (stats && Number.isFinite(stats.stars) && stats.stars > 0) {
      metaParts.push(`${Math.floor(stats.stars)} stars`);
    }
    if (stats?.updatedAt && /^\d{4}-\d{2}-\d{2}/.test(stats.updatedAt)) {
      metaParts.push(`Updated ${escapeHtml(stats.updatedAt.slice(0, 10))}`);
    }
    const repoMeta = metaParts.length
      ? `<div class="cs-repo-meta">${metaParts.join(' · ')}</div>`
      : '';

    const repoUrl = safeHttpsUrl(project.repoUrl);
    const liveUrl = safeHttpsUrl(project.liveUrl);

    this.backdrop.innerHTML = `
      <div class="modal-dialog modal-dialog-wide">
        <div class="modal-header">
          <div>
            <div class="cs-eyebrow">${escapeHtml(project.index)} · ${escapeHtml(project.category)}</div>
            <h2 id="case-study-modal-title">${escapeHtml(project.name)}</h2>
          </div>
          <button type="button" class="modal-close" data-cs-close aria-label="Close case study">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="modal-body cs-body">
          <div class="cs-visual-wrap">
            ${renderProjectConceptSvg(project)}
            <div class="cs-visual-caption">${escapeHtml(project.visualLabel)}</div>
          </div>

          ${
            project.context || project.statusNote
              ? `
                <div class="cs-note">
                  ${project.context ? `<div><strong>Context:</strong> ${escapeHtml(project.context)}</div>` : ''}
                  ${project.statusNote ? `<div><strong>Note:</strong> ${escapeHtml(project.statusNote)}</div>` : ''}
                </div>
              `
              : ''
          }

          ${
            project.engineeringQuestion
              ? `<p class="cs-question">${escapeHtml(project.engineeringQuestion)}</p>`
              : ''
          }

          <p class="cs-overview">${escapeHtml(project.overview)}</p>

          <div class="cs-block">
            <h4>Documented Features</h4>
            <ul class="cs-features">
              ${project.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
            </ul>
          </div>

          ${workflowHtml}

          <div class="cs-block">
            <h4>Technology &amp; Concepts</h4>
            <div class="cs-stack">
              ${project.stack.map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>

          ${repoMeta}

          <div class="modal-actions">
            ${
              repoUrl
                ? `<a class="btn-primary" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">View GitHub Repository</a>`
                : ''
            }
            ${
              liveUrl
                ? `<a class="btn-secondary" href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer">Live Demo</a>`
                : ''
            }
            <button type="button" class="btn-secondary" data-cs-close>Close</button>
          </div>
        </div>
      </div>
    `;

    this.backdrop.querySelectorAll('[data-cs-close]').forEach((btn) => {
      btn.addEventListener('click', () => this.close());
    });

    this.backdrop.classList.add('is-open');
    this.onOpenChange?.(true);
    const closeBtn = this.backdrop.querySelector('[data-cs-close]') as HTMLButtonElement | null;
    closeBtn?.focus();
  }

  public getCurrentProjectId(): string | null {
    return this.currentProjectId;
  }

  public close() {
    if (!this.isOpen()) return;
    this.backdrop.classList.remove('is-open');
    this.currentProjectId = null;
    this.onOpenChange?.(false);
    this.lastFocused?.focus();
    this.lastFocused = null;
  }

  public dispose() {
    window.removeEventListener('keydown', this.onKeyDownBound);
    this.backdrop.remove();
  }
}
