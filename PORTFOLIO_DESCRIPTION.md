# Prince Chauhan — Enter the Application Core

> Current portfolio overview and technical documentation.

## 1. Identity & Branding

- **Name:** Prince Chauhan
- **Title / Role:** Aspiring Application Developer | CSE (AI & ML) Student
- **Degree:** B.Tech Computer Science and Engineering (Artificial Intelligence and Machine Learning)
- **University:** Sunderdeep Global University (`2024–2028`)
- **Tagline:** *Building Apps. Exploring Possibilities.*
- **Core Concepts:** *Enter the Application Core* · *Two Worlds. One Creator.*
- **SEO Page Title:** `Prince Chauhan | Application Developer & AI/ML Student`
- **Verified Links:**
  - GitHub: <https://github.com/ps06222005-oss>
  - LinkedIn: <https://www.linkedin.com/in/prince-chauhan-3418a3288>
  - Existing Public Portfolio: <https://ps06222005-oss.github.io/>

---

## 2. Tech Stack & Architecture

- **Runtime & Build:** XR Blocks `~0.25.0`, Three.js `~0.186.0`, Vanilla TypeScript (`tsc --noEmit`), Vite `^8.3.0`
- **No React / No GSAP:** Authored entirely in clean ES modules using the `xb.Script` lifecycle
- **Opt-In 3D Engine Loading:** Initial load serves the Standard Portfolio (`index.ts` → ~42.5 KB gzipped JS + CSS) with **zero** Three.js or XR Blocks download; `src/xrEntry.ts` is dynamically imported only when a visitor selects **Explore the 3D Core** or a project's **3D View**
- **Single Engine Loop & Pause Support:** One WebGL renderer, camera, and update loop owned by XR Blocks (`#xr-canvas`); updates pause cleanly when the tab is hidden, while opaque modals are open, or when returning to the Standard Portfolio
- **Simulator Disabled:** `options.enableSimulator = false` to avoid external GLB/webcam requests on desktop
- **Lazy 3D Rooms & Lite Preset:** Heavy Developer OS rooms instantiate on first visit; Lite mode caps pixel ratio at `1`, halves signal packets, hides alignment rods, and scales Creative World panel textures (`0.72×`) while reusing cached textures on revisit
- **Optional Heavy Dependencies:** `spark.module` and `three.webgpu` are dynamically imported inside XR Blocks' `ModelLoader` chunk and are not downloaded on initial page load
- **Dual Themes:** Dark Obsidian (`#08090D`, Graphite `#151820`, Titanium `#B8C1CE`, Quantum Cyan `#22D3EE`, Electric Indigo `#6366F1`, Soft Violet `#A855F7`, Porcelain White `#F4F4F5`) and Light Kyoto Atelier (`#F5F4EF`, Ink `#171923`, Brushed Silver `#C5C9D0`, Cobalt `#3459E6`, Muted Stone `#E7E5DF`, Soft Graphite `#687080`)
- **Typography:** Syne (display), Manrope (body), JetBrains Mono (technical labels & indexes)
- **Accessibility & Motion:** Immediate hero headline (subtle underline accent), static theme-aware exploded processor SVG, `44×44` touch targets on mobile/coarse pointers, contextual desktop cursor (`Explore`, `View Project`, `Open`, `Drag`), keyboard `Tab` focus trapping + focus return on modals, `Escape` step-back navigation, skip links, touch-device cursor disable, and `prefers-reduced-motion` support

---

## 3. Experience Flow & Interactive 3D Environments

### Two-Path First Screen
- **Standard Portfolio (Default):** Immediately renders **Prince Chauhan**, subtitle (*"I build real-time web apps and voice-first interfaces."*), static theme-aware exploded processor SVG, **View projects**, and **Explore the 3D Core**, with **OnlineStream** directly below the hero (no loader and no `410vh` scroll barrier).
- **Interactive 3D Core (Opt-In):** Clicking **Explore the 3D Core** dynamically imports `src/xrEntry.ts`, displays the loader only while assets load (with a **Back to projects** cancel button), and unlocks the `410vh` cinematic scroll journey:

1. **Stage A — Initial Reveal (0–15%):** Interactive 3D exploded processor beside hero typography.
2. **Stage B — Exploded Processor (15–35%):** Smooth separation of the processor's layers revealing internal circuitry and moving signal packets.
3. **Stage C — Camera Entry (35–55%):** Smooth fly-through toward the central compute die with kinetic typography beats (`IDEA.` → `CREATION.`).
4. **Stage D — Software Architecture Transformation (55–75%):** Synchronized 6-layer software stack (`User Interface`, `Application Logic`, `Backend`, `APIs`, `Data & Storage`, `AI & Machine Learning`).
5. **Stage E — Developer OS Entry (75–100%):** Transition into the workstation hub with quick entry into all interactive rooms or **Exit to projects**.

Includes a right-hand stage rail, smooth `Enter the Core` auto-tour, visible **Exit to projects** control in every 3D view, and standalone **Hardware Core Inspection** mode (`Gateway`, `Exploded`, `Die`, `Angle` presets, layer slider, graphics quality switcher).

### Interactive Developer OS & Two Worlds (`body.mode-workspace`)
- **Developer OS Hub:** Curved triple-monitor workstation with riser stand and floating spatial application windows.
- **Creative World:** Warm Kyoto porcelain, brushed silver, and cobalt atelier with 3 high-DPI panels (`Concepts & Flow`, `Wireframes`, `UI Design System`), converging idea particles, and `Ideas` / `Wireframes` / `Combined UI` / `Replay` controls.
- **Technical World:** Obsidian/electric-blue isometric software stack with 7 selectable modules (`Programming`, `Frontend`, `App Logic`, `Backend`, `APIs`, `Workflow & Data`, `AI & ML`), data pulses, and `Explode` / `Collapse` toggle.
- **Worlds Merge:** Creative glass UI planes converging with Technical wireframe layers around a sculptural ribbon (`Two Worlds. One Creator.`) with `Replay Sequence`.
- **Application Universe:** Spatial 3D exhibition with a bespoke installation for every verified repository, direct 3D device selection (`onObjectSelectEnd`), carousel `Prev` / `Next` controls, project tabs, masked title reveal, `Case Study` modal trigger, and `GitHub` links.
- **Intelligence Core:** Optical glass sphere with copper-gold nucleus, synaptic nodes, neural filaments, and orbital rings — explicitly labeled as a symbolic academic sculpture for B.Tech CSE (AI & ML), not a live AI model.
- **Capabilities, Learning Journey & Contact Rooms:** Focused spatial views linking directly to the full portfolio chapters and external profiles.
- **Navigation Controls:** `Back`, `Overview`, `Home`, `Exit`, and `Escape` step-back history.

---

## 4. Portfolio Sections & Verified Projects

### Featured Projects (`#work` & 3D Exhibition)
All visual previews use procedural SVG / Canvas conceptual visualizations explicitly labeled as *conceptual visualizations* (no fake screenshots).

1. **OnlineStream** (`https://github.com/ps06222005-oss/onlinestream`)
   - *Category:* Real-Time Web Application (Flagship horizontal split layout)
   - *Engineering Question:* *"How does someone who joins late catch up?"*
   - *Summary:* Synchronized YouTube watch-party app with room creation, invite codes, WebSocket playback sync, late-join/reconnect recovery, role-based access control, host transfer, and live participant roster.
   - *Stack:* React 19, TypeScript, Vite, Tailwind CSS, Node.js, Express, Socket.IO, Zod, YouTube IFrame API.
   - *3D Form:* Desktop + laptop base, synchronized peer display, animated Socket.IO packet bridge.

2. **GRIDSHIELD AI** (`https://github.com/ps06222005-oss/Project---Gridshield-`)
   - *Category:* Sustainability App · HackCult '26
   - *Summary:* Mission LiFE-inspired citizen engagement app with daily eco-tasks, reward points, habit tracking, streaks, milestones, community leaderboard, and sustainability learning.
   - *Status Note:* Demo-ready; production deployment is pending.
   - *3D Form:* Angled display over an isometric emerald energy grid with pulsing nodes.

3. **VoiceCare** (`https://github.com/ps06222005-oss/voicecare`)
   - *Category:* Voice-First Healthcare PWA · Scaler × Wispr Flow Hackathon for India
   - *Summary:* Medication management PWA for elderly users and caregivers with English, Hindi, and Hinglish voice interaction, medicine entry, safety confirmation cards, inventory, reminders, consent-based caregiver summaries, and manual fallback.
   - *Status Note:* Hackathon prototype — not a clinically validated medical product.
   - *3D Form:* Portrait mobile chassis with pulsing voice rings and animated 3D waveform bars.

4. **Decodelabs Internship** (`https://github.com/ps06222005-oss/Decodelabs-internship`)
   - *Category:* Machine Learning · Internship Project (Wide reversed editorial layout)
   - *Summary:* Iris Flower Classification using K-Nearest Neighbors (KNN) covering dataset loading, preprocessing, train-test split, feature scaling, classification, evaluation, and confusion matrix plotting.
   - *Status Note:* Built on the educational Iris dataset (not production-scale ML performance).
   - *Stack:* Python, Pandas, NumPy, Matplotlib, Seaborn, Scikit-learn.
   - *3D Form:* Data-science display with animated 4-stage pipeline cubes and matrix schema.

### Secondary Learning Project
5. **Jarvis Voice Assistant** (`https://github.com/ps06222005-oss/Jarvis-voice-assistant-`)
   - *Summary:* Python-based voice assistant mini-project kept clearly separate from featured builds.
   - *3D Form:* Compact terminal frame with minimal waveform strip.

### Additional Sections
- **About (`#about`):** Concise intro plus Role, Degree, University, and Academic Period.
- **Skills & Capabilities (`#skills`):** Two clearly separated groups (no arbitrary proficiency percentages):
  - *Used in Documented Projects:* Programming (`Python`, `JavaScript`, `TypeScript`), Frontend (`React`, `HTML`, `CSS`, `Tailwind CSS`), Backend & Communication (`Node.js`, `Express`, `Socket.IO`, `REST APIs`), AI/ML (`Scikit-learn`, `NumPy`, `Pandas`, `KNN`, `Data Preprocessing`, `Model Evaluation`), Visualization (`Matplotlib`, `Seaborn`), Developer Workflow (`Git`, `GitHub`, `Vite`).
  - *Currently Exploring:* Interactive 3D & WebXR Interfaces, Production Deployment & Cloud Architecture, Accessible Voice-First Design Systems, Applied Machine Learning Evaluation.
- **Learning Timeline (`#journey`):** B.Tech CSE (AI & ML), Decodelabs Internship repository, GRIDSHIELD AI (HackCult '26), and VoiceCare (Scaler × Wispr Flow Hackathon for India).
- **Contact & Resume (`#contact`):** Verified LinkedIn, GitHub, Existing Portfolio links, and **View résumé** modal (**Download PDF** is omitted until a real PDF is supplied).

---

## 5. Project File Structure

```text
/
├── index.html                        # Entry point, SEO metadata, Person JSON-LD, noscript fallback
├── metadata.json                     # App name & description
├── package.json                      # Dependencies & Vite/TypeScript scripts
├── tsconfig.json                     # Strict TypeScript config
├── .gitignore                        # Excludes dist/, node_modules/, .env*, public/assets/aistudio/
├── .github/workflows/deploy-pages.yml# Manual-only GitHub Pages deploy workflow
├── public/
│   ├── robots.txt                    # Crawler directives pointing to sitemap
│   ├── sitemap.xml                   # Canonical GitHub Pages sitemap
│   └── assets/aistudio/              # Local workspace attachments (ignored from Git & stripped in CI)
└── src/
    ├── index.ts                      # XR Blocks bootstrap & UI/scene wiring
    ├── index.css                     # Full design system, themes, HUD, sections, responsive & reduced-motion CSS
    ├── types.ts                      # Shared TypeScript interfaces and types
    ├── bg.svg                        # Background asset
    ├── data/
    │   └── portfolioData.ts          # Verified profile, projects, skills, layers, and timeline data
    ├── services/
    │   └── githubService.ts          # Optional cached unauthenticated GitHub metadata fetch with strict validation
    ├── utils/
    │   └── sanitize.ts               # escapeHtml, safeHttpsUrl, trapDialogTab helpers
    ├── components/
    │   ├── LoadingExperience.ts      # Monogram/processor loader with metallic sheen & skip button
    │   ├── EnhancedCursor.ts         # Desktop contextual cursor & magnetic buttons
    │   ├── PortfolioUI.ts            # Main DOM shell, scroll journey overlays, OS HUD, and sections
    │   ├── CaseStudyModal.ts         # Accessible expandable project case study dialog
    │   ├── ResumeModal.ts            # Accessible resume summary & PDF action dialog
    │   └── projectVisuals.ts         # Procedural conceptual SVG generator per project
    └── scene/
        ├── GatewayScript.ts          # Main xb.Script controller, camera routing, XR guards, lazy room loader
        ├── GatewayMaterials.ts       # Procedural PBR textures, brushed titanium, die shader, theme switching
        ├── ProcessorCore.ts          # Multi-layer 3D processor hero assembly
        ├── CinematicTimeline.ts      # Normalized 0–1 scroll timeline & stage definitions
        ├── SoftwareArchitecture.ts   # 6-layer software transformation 3D stack
        ├── DeveloperWorkspace.ts     # Curved triple-monitor workstation & spatial windows
        ├── CreativeWorld.ts          # Warm porcelain design lab & assembly sequence
        ├── TechnicalWorld.ts         # 7-module isometric engineering stack
        ├── WorldsMerge.ts            # Creative + Technical merge sequence & ribbon
        ├── ApplicationUniverse.ts    # 5 bespoke 3D project installations & focus carousel
        └── IntelligenceCore.ts       # Symbolic AI & ML optical sphere sculpture
```

---

## 6. Security, Privacy & SEO Safeguards

- **Zero Exposed Secrets:** No API keys, tokens, credentials, or `process.env` reads in client code.
- **Input & Output Safety:** External GitHub API metadata is slug-validated, type-sanitized, length-capped, and escaped via `escapeHtml()`. Dynamic links are validated for `https:` via `safeHttpsUrl()`.
- **Safe Links & Privacy:** All `target="_blank"` links include `rel="noopener noreferrer"`. Referrer policy is set to `strict-origin-when-cross-origin`. No analytics, tracking, webcam/microphone prompts, or unapproved email addresses are included.
- **Dependencies:** `bun audit` verified zero known vulnerabilities across 137 packages.
- **SEO:** Canonical URL (`https://ps06222005-oss.github.io/`), Open Graph & Twitter tags, `Person` JSON-LD structured data, inline SVG favicon, `robots.txt`, `sitemap.xml`, and `<noscript>` content are in place.
- **Attachment Exclusion:** `public/assets/aistudio/` is excluded in `.gitignore` and stripped from `dist/` before publishing in `.github/workflows/deploy-pages.yml`.

---

## 7. Current Status & Remaining Assets

### Verified Checks (Most Recent Run)
- **Production build (`vite build`):** PASS
- **TypeScript check (`tsc --noEmit`):** PASS
- **Strict unused-symbols check (`--noUnusedLocals --noUnusedParameters`):** PASS
- **Dependency audit (`bun audit`):** PASS (0 vulnerabilities)
- **Local dev server (`http://localhost:3000`):** HTTP 200
- **Live headless browser verification:** Not tested in the build container (no Chromium/Playwright binary available).

### Deployment Configuration
- GitHub Pages workflow (`.github/workflows/deploy-pages.yml`) is set to **manual trigger only (`workflow_dispatch`)** so nothing deploys automatically without approval.

### Remaining Optional Assets
- Authentic **resume PDF** (to enable `Download Resume` and PDF preview in `PORTFOLIO_DATA.resumePdfUrl`)
- Real **project screenshots** (currently replaced by clearly labeled conceptual visualizations)
- Approved **Open Graph social preview image** (`og:image`)
- Optional approved **public email address** (currently omitted; LinkedIn and GitHub are active)
