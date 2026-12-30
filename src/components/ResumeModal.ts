import { PORTFOLIO_DATA } from '../data/portfolioData';
import { trapDialogTab } from '../utils/sanitize';

export class ResumeModal {
  private readonly backdrop: HTMLDivElement;
  private lastFocused: HTMLElement | null = null;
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
    this.backdrop.setAttribute('aria-labelledby', 'resume-modal-title');
    this.backdrop.innerHTML = this.buildMarkup();

    this.backdrop.addEventListener('click', (e) => {
      if (e.target === this.backdrop) this.close();
    });

    const closeBtn = this.backdrop.querySelector('[data-resume-close]') as HTMLButtonElement;
    closeBtn.addEventListener('click', () => this.close());

    document.body.appendChild(this.backdrop);
    window.addEventListener('keydown', this.onKeyDownBound);
  }

  private buildMarkup(): string {
    const github = PORTFOLIO_DATA.socials.find((s) => s.id === 'github');
    const linkedin = PORTFOLIO_DATA.socials.find((s) => s.id === 'linkedin');
    const pdfUrl = PORTFOLIO_DATA.resumePdfUrl;
    const hasPdf = Boolean(pdfUrl);

    return `
      <div class="modal-dialog">
        <div class="modal-header">
          <div>
            <div class="cs-eyebrow">Profile &amp; CV</div>
            <h2 id="resume-modal-title">Resume &amp; Academic Profile</h2>
          </div>
          <button type="button" class="modal-close" data-resume-close aria-label="Close resume dialog">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <p>
            ${
              hasPdf
                ? 'View or download Prince Chauhan’s latest resume PDF below.'
                : 'A standalone PDF resume file has not been supplied yet, so no fake download link is shown. You can review the verified summary below or visit LinkedIn and GitHub.'
            }
          </p>
          <div class="modal-summary">
            <div><strong>${PORTFOLIO_DATA.name}</strong> — ${PORTFOLIO_DATA.role}</div>
            <div>${PORTFOLIO_DATA.degree}</div>
            <div>${PORTFOLIO_DATA.university} · ${PORTFOLIO_DATA.academicPeriod}</div>
            <div>Projects: OnlineStream · GRIDSHIELD AI · VoiceCare · Decodelabs Internship</div>
          </div>
          <div class="modal-actions">
            ${
              hasPdf
                ? `
                  <a class="btn-primary" href="${pdfUrl}" target="_blank" rel="noopener noreferrer">View Resume</a>
                  <a class="btn-secondary" href="${pdfUrl}" download>Download Resume</a>
                `
                : ''
            }
            ${
              linkedin
                ? `<a class="${hasPdf ? 'btn-secondary' : 'btn-primary'}" href="${linkedin.url}" target="_blank" rel="noopener noreferrer">LinkedIn Profile</a>`
                : ''
            }
            ${
              github
                ? `<a class="btn-secondary" href="${github.url}" target="_blank" rel="noopener noreferrer">GitHub Profile</a>`
                : ''
            }
          </div>
        </div>
      </div>
    `;
  }

  public isOpen(): boolean {
    return this.backdrop.classList.contains('is-open');
  }

  public open() {
    this.lastFocused = document.activeElement as HTMLElement | null;
    this.backdrop.classList.add('is-open');
    this.onOpenChange?.(true);
    const closeBtn = this.backdrop.querySelector('[data-resume-close]') as HTMLButtonElement | null;
    closeBtn?.focus();
  }

  public close() {
    if (!this.isOpen()) return;
    this.backdrop.classList.remove('is-open');
    this.onOpenChange?.(false);
    this.lastFocused?.focus();
    this.lastFocused = null;
  }

  public dispose() {
    window.removeEventListener('keydown', this.onKeyDownBound);
    this.backdrop.remove();
  }
}
