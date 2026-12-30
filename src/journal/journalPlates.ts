import type { ProjectEntry } from '../types';

/**
 * Editorial light-mode architectural plates for Experience A — The Product Journal.
 * Crafted in warm paper, crisp white, black ink, stone hairlines, and cobalt (#1F4BE6).
 * Explicitly labeled conceptual visualizations — never fake application screenshots.
 */
export function renderJournalPlate(project: ProjectEntry): string {
  const cobalt = '#1F4BE6';
  const ink = '#111113';
  const muted = '#6C6A64';
  const rule = '#DFDCD4';
  const soft = '#F2F0EA';
  const paper = '#FAF9F6';

  let inner = '';

  if (project.deviceForm === 'desktop-network') {
    // OnlineStream: Swiss wireframe watch-room + late-join sync timeline
    inner = `
      <rect x="24" y="22" width="472" height="248" rx="6" fill="#FFFFFF" stroke="${rule}" stroke-width="1"/>
      <line x1="24" y1="48" x2="496" y2="48" stroke="${rule}" stroke-width="1"/>
      <circle cx="40" cy="35" r="3" fill="${rule}"/>
      <circle cx="52" cy="35" r="3" fill="${rule}"/>
      <circle cx="64" cy="35" r="3" fill="${rule}"/>
      <text x="84" y="39" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="9">onlinestream / watch-room</text>
      <text x="478" y="39" text-anchor="end" fill="${cobalt}" font-family="JetBrains Mono, monospace" font-size="8.5">SYNC ACTIVE</text>

      <!-- Left sidebar -->
      <line x1="112" y1="48" x2="112" y2="270" stroke="${rule}" stroke-width="1"/>
      <rect x="38" y="64" width="58" height="7" rx="1.5" fill="${ink}"/>
      <rect x="38" y="82" width="46" height="5" rx="1.5" fill="${rule}"/>
      <rect x="38" y="96" width="52" height="5" rx="1.5" fill="${rule}"/>
      <rect x="38" y="110" width="40" height="5" rx="1.5" fill="${rule}"/>
      <line x1="38" y1="132" x2="96" y2="132" stroke="${rule}" stroke-width="1"/>
      <text x="38" y="150" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="7.5">HOST</text>
      <rect x="38" y="158" width="56" height="6" rx="1.5" fill="${soft}" stroke="${rule}" stroke-width="0.8"/>
      <text x="38" y="182" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="7.5">VIEWERS</text>
      <rect x="38" y="190" width="48" height="5" rx="1.5" fill="${soft}"/>
      <rect x="38" y="201" width="54" height="5" rx="1.5" fill="${soft}"/>

      <!-- Main synchronized video player -->
      <rect x="128" y="64" width="256" height="142" rx="4" fill="${soft}" stroke="${rule}" stroke-width="1"/>
      <circle cx="256" cy="135" r="22" fill="#FFFFFF" stroke="${ink}" stroke-width="1.2"/>
      <polygon points="250,125 250,145 268,135" fill="${ink}"/>
      <!-- Sync timeline -->
      <line x1="128" y1="224" x2="384" y2="224" stroke="${rule}" stroke-width="2" stroke-linecap="round"/>
      <line x1="128" y1="224" x2="296" y2="224" stroke="${cobalt}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="296" cy="224" r="4.5" fill="${cobalt}"/>
      <text x="128" y="242" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="8">LATE-JOIN CHECKPOINT</text>
      <line x1="296" y1="228" x2="296" y2="250" stroke="${cobalt}" stroke-width="1" stroke-dasharray="2 2"/>
      <text x="302" y="252" fill="${cobalt}" font-family="JetBrains Mono, monospace" font-size="7.5">Socket.IO state</text>

      <!-- Right roster column -->
      <line x1="398" y1="48" x2="398" y2="270" stroke="${rule}" stroke-width="1"/>
      <text x="412" y="68" fill="${ink}" font-family="Manrope, sans-serif" font-weight="600" font-size="9">Participants</text>
      <rect x="412" y="80" width="70" height="22" rx="3" fill="${paper}" stroke="${rule}" stroke-width="0.8"/>
      <circle cx="424" cy="91" r="4" fill="${cobalt}"/>
      <rect x="434" y="89" width="38" height="4" rx="1" fill="${ink}" fill-opacity="0.7"/>
      <rect x="412" y="109" width="70" height="22" rx="3" fill="${paper}" stroke="${rule}" stroke-width="0.8"/>
      <circle cx="424" cy="120" r="4" fill="${rule}"/>
      <rect x="434" y="118" width="34" height="4" rx="1" fill="${muted}" fill-opacity="0.6"/>
      <rect x="412" y="138" width="70" height="22" rx="3" fill="${paper}" stroke="${rule}" stroke-width="0.8"/>
      <circle cx="424" cy="149" r="4" fill="${rule}"/>
      <rect x="434" y="147" width="40" height="4" rx="1" fill="${muted}" fill-opacity="0.6"/>
      <line x1="412" y1="184" x2="482" y2="184" stroke="${rule}" stroke-width="1"/>
      <text x="412" y="200" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="7.5">ROLE CONTROL</text>
      <rect x="412" y="209" width="70" height="18" rx="3" fill="#FFFFFF" stroke="${cobalt}" stroke-width="1"/>
      <text x="447" y="221" text-anchor="middle" fill="${cobalt}" font-family="JetBrains Mono, monospace" font-size="7.5">HOST TRANSFER</text>
    `;
  } else if (project.deviceForm === 'energy-grid') {
    // GRIDSHIELD AI: Editorial sustainability grid + streak matrix
    const tiles: string[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        const active = (r + c) % 3 === 0 || (r === 1 && c === 4);
        tiles.push(`
          <rect x="${56 + c * 68}" y="${86 + r * 44}" width="58" height="34" rx="3"
            fill="${active ? cobalt : paper}"
            fill-opacity="${active ? '0.12' : '1'}"
            stroke="${active ? cobalt : rule}" stroke-width="${active ? '1.2' : '1'}"/>
          <rect x="${66 + c * 68}" y="${100 + r * 44}" width="${active ? '26' : '18'}" height="5" rx="1"
            fill="${active ? cobalt : rule}"/>
        `);
      }
    }
    inner = `
      <rect x="24" y="22" width="472" height="248" rx="6" fill="#FFFFFF" stroke="${rule}" stroke-width="1"/>
      <text x="56" y="58" fill="${ink}" font-family="Manrope, sans-serif" font-weight="700" font-size="13">Daily Sustainability Grid</text>
      <text x="462" y="58" text-anchor="end" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="9">MISSION LiFE · HACKCULT ’26</text>
      <line x1="56" y1="70" x2="462" y2="70" stroke="${rule}" stroke-width="1"/>
      ${tiles.join('')}
      <line x1="56" y1="228" x2="462" y2="228" stroke="${rule}" stroke-width="1"/>
      <text x="56" y="248" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="8.5">HABIT LOG · REWARD STREAKS · DEMO PROTOTYPE</text>
      <text x="462" y="248" text-anchor="end" fill="${cobalt}" font-family="JetBrains Mono, monospace" font-size="8.5">COMMUNITY BOARD</text>
    `;
  } else if (project.deviceForm === 'mobile-voice') {
    // VoiceCare: Multilingual portrait wireframe + calm voice waveform
    const bars = [14, 28, 48, 30, 58, 40, 52, 26, 16, 22, 12]
      .map(
        (h, i) =>
          `<rect x="${210 + i * 16}" y="${146 - h / 2}" width="6" height="${h}" rx="3" fill="${
            i === 4 || i === 6 ? cobalt : ink
          }" fill-opacity="${i === 4 || i === 6 ? '0.92' : '0.24'}"/>`
      )
      .join('');
    inner = `
      <rect x="24" y="22" width="472" height="248" rx="6" fill="#FFFFFF" stroke="${rule}" stroke-width="1"/>
      <!-- Portrait card -->
      <rect x="56" y="46" width="118" height="200" rx="10" fill="${paper}" stroke="${ink}" stroke-width="1.2"/>
      <rect x="74" y="68" width="82" height="8" rx="1.5" fill="${ink}"/>
      <rect x="74" y="84" width="58" height="5" rx="1" fill="${muted}" fill-opacity="0.5"/>
      <rect x="74" y="106" width="82" height="44" rx="4" fill="#FFFFFF" stroke="${cobalt}" stroke-width="1"/>
      <text x="115" y="126" text-anchor="middle" fill="${cobalt}" font-family="JetBrains Mono, monospace" font-size="7.5">CONFIRM</text>
      <text x="115" y="139" text-anchor="middle" fill="${muted}" font-family="Manrope, sans-serif" font-size="8">Safety check</text>
      <rect x="74" y="164" width="82" height="24" rx="4" fill="#FFFFFF" stroke="${rule}" stroke-width="1"/>
      <text x="115" y="179" text-anchor="middle" fill="${ink}" font-family="Manrope, sans-serif" font-size="8">Manual entry</text>
      <rect x="74" y="200" width="82" height="24" rx="4" fill="${ink}"/>
      <text x="115" y="215" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="7.5">REMINDER</text>

      <!-- Multilingual voice waveform -->
      <text x="210" y="76" fill="${ink}" font-family="Manrope, sans-serif" font-weight="700" font-size="13">Voice-First Intake Flow</text>
      <text x="210" y="96" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="9">English · Hindi · Hinglish</text>
      ${bars}
      <line x1="210" y1="204" x2="462" y2="204" stroke="${rule}" stroke-width="1"/>
      <text x="210" y="224" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="8">HACKATHON PROTOTYPE · NOT CLINICALLY VALIDATED</text>
    `;
  } else if (project.deviceForm === 'ml-pipeline') {
    // Decodelabs: Clean Swiss ML pipeline diagram + 3x3 confusion matrix schema
    const steps = [
      { n: '01', t: 'Dataset' },
      { n: '02', t: 'Scaling' },
      { n: '03', t: 'KNN' },
      { n: '04', t: 'Matrix' },
    ];
    const stepSvg = steps
      .map(
        (s, i) => `
        <rect x="${48 + i * 74}" y="96" width="60" height="58" rx="4" fill="${i === 2 ? cobalt : paper}" fill-opacity="${i === 2 ? '0.1' : '1'}" stroke="${i === 2 ? cobalt : rule}" stroke-width="1.1"/>
        <text x="${78 + i * 74}" y="118" text-anchor="middle" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="8">${s.n}</text>
        <text x="${78 + i * 74}" y="136" text-anchor="middle" fill="${ink}" font-family="Manrope, sans-serif" font-weight="600" font-size="9.5">${s.t}</text>
        ${i < 3 ? `<line x1="${108 + i * 74}" y1="125" x2="${122 + i * 74}" y2="125" stroke="${ink}" stroke-width="1"/>` : ''}
      `
      )
      .join('');
    const matrix: string[] = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        matrix.push(`
          <rect x="${368 + c * 32}" y="${82 + r * 32}" width="26" height="26" rx="2"
            fill="${r === c ? cobalt : soft}" fill-opacity="${r === c ? '0.78' : '1'}"
            stroke="${rule}" stroke-width="0.8"/>
        `);
      }
    }
    inner = `
      <rect x="24" y="22" width="472" height="248" rx="6" fill="#FFFFFF" stroke="${rule}" stroke-width="1"/>
      <text x="48" y="58" fill="${ink}" font-family="Manrope, sans-serif" font-weight="700" font-size="13">Iris Classification Pipeline</text>
      <text x="462" y="58" text-anchor="end" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="9">SCIKIT-LEARN · KNN</text>
      <line x1="48" y1="70" x2="462" y2="70" stroke="${rule}" stroke-width="1"/>
      ${stepSvg}
      ${matrix.join('')}
      <text x="415" y="196" text-anchor="middle" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="7.5">CONFUSION SCHEMA</text>
      <line x1="48" y1="224" x2="462" y2="224" stroke="${rule}" stroke-width="1"/>
      <text x="48" y="244" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="8">EDUCATIONAL DATASET · REPRODUCIBLE PYTHON NOTEBOOK</text>
    `;
  } else {
    inner = `
      <rect x="24" y="22" width="472" height="248" rx="6" fill="#FFFFFF" stroke="${rule}" stroke-width="1"/>
      <text x="56" y="64" fill="${ink}" font-family="JetBrains Mono, monospace" font-size="11">$ python jarvis_voice_assistant.py</text>
      <line x1="56" y1="84" x2="464" y2="84" stroke="${rule}" stroke-width="1"/>
      <text x="56" y="116" fill="${muted}" font-family="JetBrains Mono, monospace" font-size="10">Secondary learning mini-project</text>
    `;
  }

  return `
    <svg class="journal-plate-svg" viewBox="0 0 520 292" role="img" aria-label="${project.name} conceptual diagram" preserveAspectRatio="xMidYMid meet">
      <rect width="520" height="292" fill="${soft}"/>
      ${inner}
    </svg>
  `;
}
