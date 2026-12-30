import * as THREE from 'three';
import type { ThemeMode } from '../types';

export interface GatewayMaterialSet {
  motherboard: THREE.MeshStandardMaterial;
  packageBody: THREE.MeshPhysicalMaterial;
  goldPins: THREE.MeshStandardMaterial;
  silverPlate: THREE.MeshPhysicalMaterial;
  dieSurface: THREE.MeshStandardMaterial;
  dieGlowShader: THREE.ShaderMaterial;
  glassPlate: THREE.MeshPhysicalMaterial;
  copperFrame: THREE.MeshPhysicalMaterial;
  ihsLid: THREE.MeshPhysicalMaterial;
  ihsEtchMat: THREE.MeshStandardMaterial;
  accentCyan: THREE.MeshStandardMaterial;
  accentViolet: THREE.MeshStandardMaterial;
  signalPacket: THREE.MeshBasicMaterial;
  textures: THREE.Texture[];
  applyTheme(theme: ThemeMode): void;
  update(elapsed: number, explode: number, pathReveal?: number): void;
  setOpacityFactor(factor: number): void;
  dispose(): void;
}

function createMotherboardTexture(maxAniso: number, isLight: boolean): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Matte architectural substrate base
  ctx.fillStyle = isLight ? '#e8e4dc' : '#090b11';
  ctx.fillRect(0, 0, size, size);

  // Subtle architectural micro-grid
  ctx.strokeStyle = isLight ? 'rgba(20, 23, 31, 0.055)' : 'rgba(148, 163, 184, 0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= size; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Dense radiating PCB highways in brushed gold/copper + cyan accents
  const c = size / 2;
  const primary = isLight ? 'rgba(43, 80, 216, 0.55)' : 'rgba(217, 155, 78, 0.55)';
  const secondary = isLight ? 'rgba(71, 85, 105, 0.42)' : 'rgba(34, 211, 238, 0.5)';
  const faint = isLight ? 'rgba(20, 23, 31, 0.14)' : 'rgba(148, 163, 184, 0.16)';

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let side = 0; side < 4; side++) {
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate((side * Math.PI) / 2);

    const busCount = 24;
    for (let i = 0; i < busCount; i++) {
      const n = i - (busCount - 1) / 2;
      const startX = n * 14.5;
      const startY = 165;
      const midY = 235 + (Math.abs(i % 5) * 26);
      const flare = n * 2.15;
      const endY = size * 0.5;

      ctx.strokeStyle = i % 5 === 0 ? secondary : i % 3 === 0 ? primary : faint;
      ctx.lineWidth = i % 5 === 0 ? 2.6 : i % 3 === 0 ? 1.9 : 1.1;

      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(startX, midY);
      ctx.lineTo(startX + flare, midY + Math.abs(flare) * 0.72);
      ctx.lineTo(startX + flare, endY);
      ctx.stroke();

      if (i % 3 === 0) {
        ctx.fillStyle = i % 5 === 0 ? secondary : primary;
        ctx.beginPath();
        ctx.arc(startX + flare, Math.min(endY - 14, midY + Math.abs(flare) * 0.72 + 28), 3.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Concentric socket framing squares
  ctx.strokeStyle = isLight ? 'rgba(20, 23, 31, 0.18)' : 'rgba(217, 155, 78, 0.34)';
  ctx.lineWidth = 2;
  ctx.strokeRect(c - 172, c - 172, 344, 344);
  ctx.strokeStyle = isLight ? 'rgba(43, 80, 216, 0.28)' : 'rgba(34, 211, 238, 0.24)';
  ctx.strokeRect(c - 196, c - 196, 392, 392);

  // Soft edge radial vignette so the motherboard melts into the scene
  const vig = ctx.createRadialGradient(c, c, size * 0.18, c, c, size * 0.5);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.75, isLight ? 'rgba(244, 242, 236, 0.18)' : 'rgba(8, 9, 13, 0.25)');
  vig.addColorStop(1, isLight ? 'rgba(244, 242, 236, 1)' : 'rgba(8, 9, 13, 1)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function createDieChipletTexture(maxAniso: number, isLight: boolean): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = isLight ? '#d8dde6' : '#0d111a';
  ctx.fillRect(0, 0, size, size);

  // Intricate lithography core array (inspired by exploded CPU die reference)
  const pad = 54;
  const inner = size - pad * 2;
  const cols = 6;
  const rows = 4;
  const gap = 16;
  const cw = (inner - gap * (cols - 1)) / cols;
  const ch = (inner - gap * (rows - 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = pad + c * (cw + gap);
      const y = pad + r * (ch + gap);
      const isCenter = (r === 1 || r === 2) && (c >= 1 && c <= 4);

      ctx.fillStyle = isLight
        ? isCenter ? '#2b50d8' : '#2c3545'
        : isCenter ? '#16243d' : '#131823';
      ctx.fillRect(x, y, cw, ch);

      // Fine silicon cell striations
      ctx.strokeStyle = isLight
        ? isCenter ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.14)'
        : isCenter ? 'rgba(34,211,238,0.42)' : 'rgba(148,163,184,0.2)';
      ctx.lineWidth = 1.2;
      const lines = 8;
      for (let l = 1; l < lines; l++) {
        const ly = y + (ch / lines) * l;
        ctx.beginPath();
        ctx.moveTo(x + 8, ly);
        ctx.lineTo(x + cw - 8, ly);
        ctx.stroke();
      }

      // Highlight border
      ctx.strokeStyle = isCenter
        ? isLight ? '#60a5fa' : '#22d3ee'
        : isLight ? '#94a3b8' : '#d99b4e';
      ctx.lineWidth = isCenter ? 2.2 : 1.3;
      ctx.strokeRect(x + 1, y + 1, cw - 2, ch - 2);
    }
  }

  // Outer perimeter gold contact pads
  ctx.fillStyle = isLight ? '#475569' : '#e0a958';
  const pinCount = 28;
  for (let i = 0; i < pinCount; i++) {
    const t = 42 + (i / (pinCount - 1)) * (size - 84);
    ctx.fillRect(t - 4, 16, 8, 22);
    ctx.fillRect(t - 4, size - 38, 8, 22);
    ctx.fillRect(16, t - 4, 22, 8);
    ctx.fillRect(size - 38, t - 4, 22, 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function createBrushedMetalTexture(maxAniso: number, baseHex: string, streakAlpha: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal brushed-aluminum micro grain
  for (let y = 0; y < size; y += 2) {
    const shade = (Math.sin(y * 12.9898) * 43758.5453) % 1;
    const alpha = Math.abs(shade) * streakAlpha;
    ctx.fillStyle = shade > 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.fillRect(0, y, size, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function createIhsMonogramTexture(maxAniso: number, isLight: boolean): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Smooth anodized brushed metallic lid
  const grad = ctx.createLinearGradient(0, 0, size, size);
  if (isLight) {
    grad.addColorStop(0, '#eef0f4');
    grad.addColorStop(0.5, '#d5dae3');
    grad.addColorStop(1, '#bcc4d0');
  } else {
    grad.addColorStop(0, '#3a4252');
    grad.addColorStop(0.45, '#1d222e');
    grad.addColorStop(1, '#11151d');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Brushed horizontal streaks
  for (let y = 0; y < size; y += 3) {
    const v = Math.abs(Math.sin(y * 41.3)) * 0.04;
    ctx.fillStyle = `rgba(255,255,255,${v})`;
    ctx.fillRect(0, y, size, 1);
  }

  // Machined inner recessed hairline square
  ctx.strokeStyle = isLight ? 'rgba(20, 23, 31, 0.22)' : 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 3;
  ctx.strokeRect(110, 110, size - 220, size - 220);

  // Laser-etched corner registration ticks
  const tickLen = 42;
  ctx.strokeStyle = isLight ? '#2b50d8' : '#22d3ee';
  ctx.lineWidth = 4;
  const corners = [
    [146, 146, 1, 1],
    [size - 146, 146, -1, 1],
    [146, size - 146, 1, -1],
    [size - 146, size - 146, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * tickLen, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * tickLen);
    ctx.stroke();
  }

  // Laser-etched PC monogram centered on the heat spreader
  ctx.fillStyle = isLight ? 'rgba(20, 23, 31, 0.84)' : 'rgba(244, 244, 245, 0.86)';
  ctx.font = '700 200px "Syne", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PC', size / 2, size / 2 - 24);

  // Subtle etched descriptor below monogram
  ctx.fillStyle = isLight ? 'rgba(43, 80, 216, 0.85)' : 'rgba(34, 211, 238, 0.78)';
  ctx.font = '500 32px "JetBrains Mono", monospace';
  ctx.fillText('APPLICATION CORE', size / 2, size / 2 + 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createGatewayMaterials(
  maxAniso: number,
  initialTheme: ThemeMode
): GatewayMaterialSet {
  const mbDark = createMotherboardTexture(maxAniso, false);
  const mbLight = createMotherboardTexture(maxAniso, true);
  const dieDark = createDieChipletTexture(maxAniso, false);
  const dieLight = createDieChipletTexture(maxAniso, true);
  const brushedSilver = createBrushedMetalTexture(maxAniso, '#b8c0cc', 0.06);
  const ihsDark = createIhsMonogramTexture(maxAniso, false);
  const ihsLight = createIhsMonogramTexture(maxAniso, true);

  const textures: THREE.Texture[] = [
    mbDark,
    mbLight,
    dieDark,
    dieLight,
    brushedSilver,
    ihsDark,
    ihsLight,
  ];

  const motherboard = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: mbDark,
    emissive: new THREE.Color(0x090b11),
    emissiveMap: mbDark,
    emissiveIntensity: 0.45,
    metalness: 0.35,
    roughness: 0.62,
    transparent: true,
    opacity: 0.96,
  });

  const packageBody = new THREE.MeshPhysicalMaterial({
    color: 0x151820,
    metalness: 0.72,
    roughness: 0.38,
    clearcoat: 0.22,
    clearcoatRoughness: 0.28,
  });

  const goldPins = new THREE.MeshStandardMaterial({
    color: 0xd9a15b,
    metalness: 0.94,
    roughness: 0.24,
  });

  const silverPlate = new THREE.MeshPhysicalMaterial({
    color: 0xb8c1ce,
    map: brushedSilver,
    metalness: 0.9,
    roughness: 0.26,
    clearcoat: 0.45,
    clearcoatRoughness: 0.18,
  });

  const dieSurface = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: dieDark,
    emissive: new THREE.Color(0x164e63),
    emissiveMap: dieDark,
    emissiveIntensity: 0.75,
    metalness: 0.55,
    roughness: 0.34,
  });

  // Subtle luminous central intelligence window on the compute die
  const dieGlowShader = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uExplode: { value: 0.4 },
      uPathReveal: { value: 0.25 },
      uFade: { value: 1.0 },
      uColorA: { value: new THREE.Color(0x22d3ee) },
      uColorB: { value: new THREE.Color(0x6366f1) },
      uColorC: { value: new THREE.Color(0xa855f7) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uExplode;
      uniform float uPathReveal;
      uniform float uFade;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uColorC;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float sq = max(abs(p.x), abs(p.y));
        float r = length(p);

        float scan = 1.0 - smoothstep(0.0, 0.08, abs(fract(r * 3.0 - uTime * 0.28) - 0.5));
        float coreGlow = exp(-r * (3.4 - uPathReveal * 0.9)) * (0.65 + 0.25 * sin(uTime * 1.6));
        float edge = smoothstep(0.82, 0.88, sq) * (1.0 - smoothstep(0.92, 0.99, sq));
        float ringPulse = smoothstep(uPathReveal - 0.2, uPathReveal + 0.12, 1.0 - r * 0.65);

        vec3 col = mix(uColorA, uColorC, clamp(p.x * 0.5 + 0.5, 0.0, 1.0));
        col = mix(col, uColorB, 0.32);

        float alpha = (coreGlow * (0.55 + uPathReveal * 0.3) + scan * (0.22 + ringPulse * 0.26) + edge * (0.72 + uPathReveal * 0.28))
          * (0.55 + uExplode * 0.45)
          * uFade;
        gl_FragColor = vec4(col * (1.2 + uPathReveal * 0.35), clamp(alpha, 0.0, 0.9));
      }
    `,
  });

  const glassPlate = new THREE.MeshPhysicalMaterial({
    color: 0xb8c1ce,
    metalness: 0.04,
    roughness: 0.12,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.19,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Refined brushed metallic copper-titanium accent frame
  const copperFrame = new THREE.MeshPhysicalMaterial({
    color: 0xc98b5b,
    metalness: 0.92,
    roughness: 0.24,
    clearcoat: 0.38,
    clearcoatRoughness: 0.18,
  });

  const ihsLid = new THREE.MeshPhysicalMaterial({
    color: 0x1d222d,
    metalness: 0.88,
    roughness: 0.26,
    clearcoat: 0.52,
    clearcoatRoughness: 0.18,
  });

  const ihsEtchMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: ihsDark,
    metalness: 0.72,
    roughness: 0.28,
  });

  const accentCyan = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: new THREE.Color(0x22d3ee),
    emissiveIntensity: 0.82,
    roughness: 0.24,
    metalness: 0.28,
  });

  const accentViolet = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: new THREE.Color(0x7c3aed),
    emissiveIntensity: 0.68,
    roughness: 0.26,
    metalness: 0.28,
  });

  const signalPacket = new THREE.MeshBasicMaterial({
    color: 0x67e8f9,
  });

  function applyTheme(theme: ThemeMode) {
    const isLight = theme === 'light';

    motherboard.map = isLight ? mbLight : mbDark;
    motherboard.emissiveMap = isLight ? null : mbDark;
    motherboard.emissive.setHex(isLight ? 0x000000 : 0x090b11);
    motherboard.emissiveIntensity = isLight ? 0 : 0.45;
    motherboard.roughness = isLight ? 0.78 : 0.62;
    motherboard.needsUpdate = true;

    packageBody.color.setHex(isLight ? 0x2e3440 : 0x151820);
    goldPins.color.setHex(isLight ? 0x8b6c45 : 0xd9a15b);
    silverPlate.color.setHex(isLight ? 0xc5c9d0 : 0xb8c1ce);

    dieSurface.map = isLight ? dieLight : dieDark;
    dieSurface.emissiveMap = isLight ? null : dieDark;
    dieSurface.emissive.setHex(isLight ? 0x000000 : 0x164e63);
    dieSurface.emissiveIntensity = isLight ? 0 : 0.6;
    dieSurface.needsUpdate = true;

    dieGlowShader.uniforms.uColorA.value.setHex(isLight ? 0x3459e6 : 0x22d3ee);
    dieGlowShader.uniforms.uColorB.value.setHex(isLight ? 0x6366f1 : 0x6366f1);
    dieGlowShader.uniforms.uColorC.value.setHex(isLight ? 0x687080 : 0xa855f7);

    glassPlate.color.setHex(isLight ? 0xc5c9d0 : 0xb8c1ce);
    glassPlate.opacity = isLight ? 0.14 : 0.19;

    copperFrame.color.setHex(isLight ? 0xa86b3e : 0xc98b5b);
    ihsLid.color.setHex(isLight ? 0xc5c9d0 : 0x1d222d);

    ihsEtchMat.map = isLight ? ihsLight : ihsDark;
    ihsEtchMat.needsUpdate = true;

    accentCyan.color.setHex(isLight ? 0x3459e6 : 0x22d3ee);
    accentCyan.emissive.setHex(isLight ? 0x3459e6 : 0x22d3ee);
    accentCyan.emissiveIntensity = isLight ? 0.16 : 0.82;

    accentViolet.color.setHex(isLight ? 0x687080 : 0xa855f7);
    accentViolet.emissive.setHex(isLight ? 0x687080 : 0x7c3aed);
    accentViolet.emissiveIntensity = isLight ? 0.1 : 0.68;

    signalPacket.color.setHex(isLight ? 0x3459e6 : 0x67e8f9);
  }

  applyTheme(initialTheme);

  let currentTheme: ThemeMode = initialTheme;
  let lastFade = 1;

  function setOpacityFactor(factor: number) {
    const f = THREE.MathUtils.clamp(factor, 0, 1);
    if (Math.abs(f - lastFade) < 0.002) return;
    lastFade = f;
    const isLight = currentTheme === 'light';
    const isFading = f < 0.995;

    motherboard.opacity = 0.96 * f;
    motherboard.depthWrite = !isFading;

    packageBody.transparent = isFading;
    packageBody.opacity = f;
    goldPins.transparent = isFading;
    goldPins.opacity = f;
    silverPlate.transparent = isFading;
    silverPlate.opacity = f;
    dieSurface.transparent = isFading;
    dieSurface.opacity = f;
    glassPlate.opacity = (isLight ? 0.14 : 0.22) * f;
    copperFrame.transparent = isFading;
    copperFrame.opacity = f;
    ihsLid.transparent = isFading;
    ihsLid.opacity = f;
    ihsEtchMat.transparent = isFading;
    ihsEtchMat.opacity = f;
    accentCyan.transparent = isFading;
    accentCyan.opacity = f;
    accentViolet.transparent = isFading;
    accentViolet.opacity = f;
    signalPacket.transparent = isFading;
    signalPacket.opacity = f;
    dieGlowShader.uniforms.uFade.value = f;
  }

  return {
    motherboard,
    packageBody,
    goldPins,
    silverPlate,
    dieSurface,
    dieGlowShader,
    glassPlate,
    copperFrame,
    ihsLid,
    ihsEtchMat,
    accentCyan,
    accentViolet,
    signalPacket,
    textures,
    applyTheme(theme: ThemeMode) {
      currentTheme = theme;
      applyTheme(theme);
      setOpacityFactor(lastFade);
    },
    update(elapsed: number, explode: number, pathReveal = 0.35) {
      dieGlowShader.uniforms.uTime.value = elapsed;
      dieGlowShader.uniforms.uExplode.value = explode;
      dieGlowShader.uniforms.uPathReveal.value = pathReveal;
    },
    setOpacityFactor,
    dispose() {
      motherboard.dispose();
      packageBody.dispose();
      goldPins.dispose();
      silverPlate.dispose();
      dieSurface.dispose();
      dieGlowShader.dispose();
      glassPlate.dispose();
      copperFrame.dispose();
      ihsLid.dispose();
      ihsEtchMat.dispose();
      accentCyan.dispose();
      accentViolet.dispose();
      signalPacket.dispose();
      for (const tex of textures) {
        tex.dispose();
      }
    },
  };
}
