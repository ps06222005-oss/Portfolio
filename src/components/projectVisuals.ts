import type { ProjectEntry } from '../types';

/**
 * Generates clean, lightweight conceptual SVG illustrations for Work cards & Case Study modal.
 * Explicitly labeled conceptual visualizations — never fake application screenshots.
 */
export function renderProjectConceptSvg(project: ProjectEntry): string {
  const a = project.accentHex;
  const b = project.secondaryHex;

  let artwork = '';
  if (project.deviceForm === 'desktop-network') {
    artwork = `
      <rect x="28" y="34" width="176" height="106" rx="8" fill="rgba(15,23,42,0.8)" stroke="${a}" stroke-width="1.6"/>
      <polygon points="104,70 104,104 134,87" fill="${a}" opacity="0.65"/>
      <rect x="256" y="48" width="136" height="78" rx="8" fill="rgba(15,23,42,0.8)" stroke="${b}" stroke-width="1.6"/>
      <polygon points="315,74 315,100 338,87" fill="${b}" opacity="0.65"/>
      <line x1="204" y1="87" x2="256" y2="87" stroke="${a}" stroke-width="2" stroke-dasharray="5 5"/>
      <circle cx="222" cy="87" r="4" fill="${a}"/>
      <circle cx="240" cy="87" r="4" fill="${b}"/>
      <text x="36" y="160" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="10">HOST ROOM · SOCKET.IO SYNC</text>
    `;
  } else if (project.deviceForm === 'energy-grid') {
    const cells: string[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        const active = (r + c) % 3 === 0 || (r === 1 && c === 4);
        cells.push(
          `<rect x="${34 + c * 59}" y="${36 + r * 36}" width="49" height="28" rx="4" fill="${
            active ? a : '#334155'
          }" fill-opacity="${active ? '0.32' : '0.25'}" stroke="${
            active ? a : '#475569'
          }" stroke-width="1.2"/>`
        );
      }
    }
    artwork = `
      ${cells.join('')}
      <text x="34" y="160" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="10">ECO-GRID · HABIT STREAKS · MISSION LiFE</text>
    `;
  } else if (project.deviceForm === 'mobile-voice') {
    const bars = [16, 30, 52, 34, 64, 42, 56, 28, 18]
      .map(
        (h, i) =>
          `<rect x="${152 + i * 14}" y="${87 - h / 2}" width="7" height="${h}" rx="3.5" fill="${
            i % 2 === 0 ? a : b
          }"/>`
      )
      .join('');
    artwork = `
      <circle cx="210" cy="87" r="56" fill="none" stroke="${a}" stroke-opacity="0.32" stroke-width="1.6"/>
      <circle cx="210" cy="87" r="40" fill="none" stroke="${b}" stroke-opacity="0.35" stroke-width="1.6"/>
      ${bars}
      <text x="122" y="160" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="10">EN · HI · HINGLISH · FALLBACK</text>
    `;
  } else if (project.deviceForm === 'ml-pipeline') {
    const steps = ['DATA', 'SCALE', 'KNN', 'EVAL']
      .map(
        (lbl, i) => `
        <rect x="${28 + i * 74}" y="68" width="56" height="36" rx="5" fill="${a}" fill-opacity="0.16" stroke="${a}" stroke-width="1.4"/>
        <text x="${56 + i * 74}" y="90" text-anchor="middle" fill="#f8fafc" font-family="JetBrains Mono, monospace" font-size="10">${lbl}</text>
        ${
          i < 3
            ? `<line x1="${84 + i * 74}" y1="86" x2="${102 + i * 74}" y2="86" stroke="${b}" stroke-width="1.6"/>`
            : ''
        }
      `
      )
      .join('');
    const matrix: string[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        matrix.push(
          `<rect x="${326 + c * 24}" y="${50 + r * 24}" width="20" height="20" rx="3" fill="${
            r === c ? b : '#475569'
          }" fill-opacity="${r === c ? '0.55' : '0.28'}"/>`
        );
      }
    }
    artwork = `
      ${steps}
      ${matrix.join('')}
      <text x="28" y="160" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="10">IRIS DATASET · PIPELINE &amp; MATRIX SCHEMA</text>
    `;
  } else {
    const bars = [12, 22, 34, 18, 40, 26, 16]
      .map(
        (h, i) =>
          `<rect x="${56 + i * 16}" y="${126 - h}" width="8" height="${h}" rx="3" fill="${b}" opacity="0.8"/>`
      )
      .join('');
    artwork = `
      <rect x="34" y="34" width="352" height="106" rx="8" fill="rgba(15,23,42,0.85)" stroke="#64748b" stroke-width="1.4"/>
      <text x="54" y="64" fill="${b}" font-family="JetBrains Mono, monospace" font-size="11">$ python jarvis_voice_assistant.py</text>
      <text x="54" y="84" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="10">&gt; secondary learning mini-project</text>
      ${bars}
    `;
  }

  return `
    <svg class="project-concept-svg" viewBox="0 0 420 180" role="img" aria-label="${project.name} conceptual visualization" preserveAspectRatio="xMidYMid meet">
      <rect x="0" y="0" width="420" height="180" fill="#090d16"/>
      <rect x="0" y="0" width="420" height="3" fill="${a}"/>
      ${artwork}
    </svg>
  `;
}
