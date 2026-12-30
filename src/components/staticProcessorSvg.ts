/**
 * Crisp static exploded-processor illustration rendered immediately in the
 * standard portfolio hero (zero WebGL, zero network requests, theme-aware).
 */
export function renderStaticProcessorSvg(): string {
  return `
  <div class="hero-static-processor" aria-hidden="true">
    <svg class="static-proc-svg" viewBox="0 0 560 440" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sp-cyan-grad" x1="120" y1="80" x2="440" y2="340" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#22D3EE" stop-opacity="0.95" />
          <stop offset="55%" stop-color="#6366F1" stop-opacity="0.85" />
          <stop offset="100%" stop-color="#A855F7" stop-opacity="0.7" />
        </linearGradient>
        <linearGradient id="sp-copper-grad" x1="160" y1="120" x2="400" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F5B885" />
          <stop offset="50%" stop-color="#D98A52" />
          <stop offset="100%" stop-color="#8A4B24" />
        </linearGradient>
        <linearGradient id="sp-lid-grad" x1="170" y1="60" x2="390" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="currentColor" stop-opacity="0.26" />
          <stop offset="50%" stop-color="currentColor" stop-opacity="0.12" />
          <stop offset="100%" stop-color="currentColor" stop-opacity="0.06" />
        </linearGradient>
        <radialGradient id="sp-core-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#22D3EE" stop-opacity="0.45" />
          <stop offset="60%" stop-color="#6366F1" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#6366F1" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Ambient architectural glow -->
      <ellipse cx="280" cy="236" rx="220" ry="118" fill="url(#sp-core-glow)" />

      <!-- Vertical alignment guide lines -->
      <g class="sp-guides" stroke="currentColor" stroke-opacity="0.18" stroke-dasharray="3 5" stroke-width="1">
        <line x1="280" y1="62" x2="280" y2="365" />
        <line x1="158" y1="126" x2="158" y2="306" />
        <line x1="402" y1="126" x2="402" y2="306" />
      </g>

      <!-- Layer 1: Motherboard trace base -->
      <g class="sp-layer sp-layer-base">
        <polygon points="280,248 476,320 280,394 84,320" class="sp-surface-dark" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.2" />
        <!-- Radiating circuit buses -->
        <g stroke="#22D3EE" stroke-opacity="0.42" stroke-width="1.2">
          <path d="M188,284 L132,304 L112,300" />
          <path d="M220,270 L156,294 L126,288" />
          <path d="M372,284 L428,304 L448,300" />
          <path d="M340,270 L404,294 L434,288" />
          <path d="M240,378 L210,390 L192,386" />
          <path d="M320,378 L350,390 L368,386" />
        </g>
        <g stroke="#D98A52" stroke-opacity="0.45" stroke-width="1.2">
          <path d="M170,348 L120,364" />
          <path d="M390,348 L440,364" />
          <path d="M280,394 L280,414" />
        </g>
      </g>

      <!-- Layer 2: LGA Gold-pin package substrate -->
      <g class="sp-layer sp-layer-pkg">
        <polygon points="280,226 420,278 280,330 140,278" class="sp-surface-mid" stroke="#D98A52" stroke-opacity="0.58" stroke-width="1.4" />
        <polygon points="280,236 402,280 280,324 158,280" fill="none" stroke="currentColor" stroke-opacity="0.14" stroke-width="1" />
        <!-- Perimeter gold pin ticks -->
        <g stroke="#E0A16A" stroke-opacity="0.72" stroke-width="2">
          <line x1="176" y1="292" x2="180" y2="294" />
          <line x1="198" y1="300" x2="202" y2="302" />
          <line x1="220" y1="308" x2="224" y2="310" />
          <line x1="242" y1="316" x2="246" y2="318" />
          <line x1="314" y1="318" x2="318" y2="316" />
          <line x1="336" y1="310" x2="340" y2="308" />
          <line x1="358" y1="302" x2="362" y2="300" />
          <line x1="380" y1="294" x2="384" y2="292" />
        </g>
      </g>

      <!-- Layer 3: Silicon compute die matrix -->
      <g class="sp-layer sp-layer-die">
        <polygon points="280,174 396,217 280,260 164,217" class="sp-surface-die" stroke="url(#sp-cyan-grad)" stroke-width="1.6" />
        <!-- Chiplet blocks -->
        <polygon points="244,200 274,211 244,222 214,211" fill="#22D3EE" fill-opacity="0.22" stroke="#22D3EE" stroke-opacity="0.82" stroke-width="1.1" />
        <polygon points="316,200 346,211 316,222 286,211" fill="#6366F1" fill-opacity="0.24" stroke="#6366F1" stroke-opacity="0.86" stroke-width="1.1" />
        <polygon points="280,216 310,227 280,238 250,227" fill="#A855F7" fill-opacity="0.24" stroke="#A855F7" stroke-opacity="0.85" stroke-width="1.1" />
        <polygon points="280,186 310,197 280,208 250,197" fill="#22D3EE" fill-opacity="0.28" stroke="#22D3EE" stroke-opacity="0.9" stroke-width="1.1" />
      </g>

      <!-- Layer 4: Chamfered copper interposer frame -->
      <g class="sp-layer sp-layer-copper">
        <polygon points="280,126 398,170 280,214 162,170" fill="none" stroke="url(#sp-copper-grad)" stroke-width="8" stroke-linejoin="round" stroke-opacity="0.85" />
        <polygon points="280,126 398,170 280,214 162,170" fill="none" stroke="#F6C99D" stroke-width="1" stroke-linejoin="round" stroke-opacity="0.65" />
      </g>

      <!-- Layer 5: Brushed titanium IHS lid with PC monogram -->
      <g class="sp-layer sp-layer-lid">
        <polygon points="280,68 388,108 280,148 172,108" fill="url(#sp-lid-grad)" stroke="currentColor" stroke-opacity="0.56" stroke-width="1.5" />
        <polygon points="280,78 368,110 280,142 192,110" fill="none" stroke="url(#sp-cyan-grad)" stroke-opacity="0.45" stroke-width="1" />
        <text
          x="280"
          y="114"
          text-anchor="middle"
          font-family="Syne, sans-serif"
          font-weight="800"
          font-size="22"
          letter-spacing="4"
          fill="currentColor"
          fill-opacity="0.88"
        >PC</text>
      </g>

      <!-- Minimal technical layer callouts -->
      <g class="sp-labels" font-family="'JetBrains Mono', monospace" font-size="10" fill="currentColor" fill-opacity="0.58">
        <text x="412" y="112">IHS / PC</text>
        <text x="416" y="174">INTERPOSER</text>
        <text x="414" y="222">COMPUTE DIE</text>
        <text x="434" y="282">LGA PACKAGE</text>
      </g>
    </svg>
  </div>
  `;
}
