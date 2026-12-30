import * as THREE from 'three';
import { SOFTWARE_LAYERS } from '../data/portfolioData';
import type { SoftwareLayerId, ThemeMode } from '../types';

const _dummy = new THREE.Object3D();
const _vec = new THREE.Vector3();

function createLayerCardTexture(
  layerId: SoftwareLayerId,
  indexText: string,
  title: string,
  accentHex: string,
  isLight: boolean,
  maxAniso: number
): THREE.CanvasTexture {
  const w = 1024;
  const h = 440;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Crisp translucent architectural glass base
  ctx.fillStyle = isLight ? 'rgba(248, 246, 241, 0.94)' : 'rgba(11, 16, 26, 0.9)';
  ctx.fillRect(0, 0, w, h);

  // Subtle top hairline accent
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, w, 5);

  // Precision micro-grid on right schematic zone
  ctx.strokeStyle = isLight ? 'rgba(20, 23, 31, 0.06)' : 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 440; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(440, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Left typographic label zone
  ctx.fillStyle = accentHex;
  ctx.font = '500 28px "JetBrains Mono", monospace';
  ctx.fillText(indexText, 56, 118);

  ctx.fillStyle = isLight ? '#14171f' : '#f5f5f7';
  ctx.font = '700 54px "Syne", sans-serif';
  ctx.fillText(title, 56, 200);

  // Subtle architectural horizontal rule
  ctx.strokeStyle = isLight ? 'rgba(20, 23, 31, 0.16)' : 'rgba(245, 245, 247, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 246);
  ctx.lineTo(400, 246);
  ctx.stroke();

  // Minimal abstract layer-specific diagram (right side)
  const rx = 500;
  const ry = 88;
  ctx.strokeStyle = accentHex;
  ctx.fillStyle = isLight ? 'rgba(43, 80, 216, 0.1)' : 'rgba(34, 211, 238, 0.12)';
  ctx.lineWidth = 2.5;

  if (layerId === 'ui') {
    // Wireframe spatial window cards
    ctx.fillRect(rx, ry, 210, 140);
    ctx.strokeRect(rx, ry, 210, 140);
    ctx.strokeRect(rx + 232, ry, 210, 62);
    ctx.strokeRect(rx + 232, ry + 78, 210, 62);
    ctx.fillRect(rx, ry + 162, 442, 92);
    ctx.strokeRect(rx, ry + 162, 442, 92);
  } else if (layerId === 'logic') {
    // Clean flow state graph
    const nodes: [number, number][] = [
      [rx + 46, ry + 128],
      [rx + 185, ry + 48],
      [rx + 185, ry + 208],
      [rx + 335, ry + 128],
      [rx + 440, ry + 128],
    ];
    ctx.beginPath();
    ctx.moveTo(...nodes[0]);
    ctx.lineTo(...nodes[1]);
    ctx.lineTo(...nodes[3]);
    ctx.lineTo(...nodes[4]);
    ctx.moveTo(...nodes[0]);
    ctx.lineTo(...nodes[2]);
    ctx.lineTo(...nodes[3]);
    ctx.stroke();
    for (const [nx, ny] of nodes) {
      ctx.beginPath();
      ctx.arc(nx, ny, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (layerId === 'backend') {
    // Service racks
    for (let i = 0; i < 3; i++) {
      const y = ry + i * 92;
      ctx.fillRect(rx, y, 440, 68);
      ctx.strokeRect(rx, y, 440, 68);
      ctx.fillStyle = accentHex;
      ctx.fillRect(rx + 28, y + 26, 90 + i * 44, 16);
      ctx.fillStyle = isLight ? 'rgba(43, 80, 216, 0.1)' : 'rgba(34, 211, 238, 0.12)';
    }
  } else if (layerId === 'api') {
    // Contract bus hub
    ctx.beginPath();
    ctx.moveTo(rx, ry + 60);
    ctx.lineTo(rx + 190, ry + 60);
    ctx.lineTo(rx + 250, ry + 130);
    ctx.lineTo(rx + 440, ry + 130);
    ctx.moveTo(rx, ry + 200);
    ctx.lineTo(rx + 190, ry + 200);
    ctx.lineTo(rx + 250, ry + 130);
    ctx.stroke();
    ctx.fillRect(rx + 195, ry + 96, 110, 68);
    ctx.strokeRect(rx + 195, ry + 96, 110, 68);
  } else if (layerId === 'database') {
    // Stacked cylindrical schema rings
    for (let i = 0; i < 3; i++) {
      const cy = ry + 64 + i * 68;
      ctx.beginPath();
      ctx.ellipse(rx + 220, cy, 160, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Neural matrix lattice
    const cols = [rx + 60, rx + 220, rx + 380];
    const rows = [ry + 42, ry + 128, ry + 214];
    ctx.strokeStyle = isLight ? 'rgba(67, 56, 202, 0.35)' : 'rgba(168, 85, 247, 0.4)';
    for (let c = 0; c < 2; c++) {
      for (const y1 of rows) {
        for (const y2 of rows) {
          ctx.beginPath();
          ctx.moveTo(cols[c], y1);
          ctx.lineTo(cols[c + 1], y2);
          ctx.stroke();
        }
      }
    }
    ctx.strokeStyle = accentHex;
    for (const cx of cols) {
      for (const cy of rows) {
        ctx.beginPath();
        ctx.arc(cx, cy, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  // Outer fine border
  ctx.strokeStyle = isLight ? 'rgba(20, 23, 31, 0.2)' : 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

interface LayerNode {
  group: THREE.Group;
  planeMat: THREE.MeshStandardMaterial;
  frameMat: THREE.LineBasicMaterial;
  accentHexDark: string;
  accentHexLight: string;
  darkTex: THREE.CanvasTexture;
  lightTex: THREE.CanvasTexture;
  baseY: number;
  baseX: number;
  baseZ: number;
}

interface BusLink {
  curve: THREE.CatmullRomCurve3;
  tubeMat: THREE.MeshBasicMaterial;
  speed: number;
  offset: number;
}

/**
 * Stage D — Abstract Application Architecture.
 * 6 spatial software layers emerging from the processor core:
 *   User Interface -> Application Logic -> Backend -> APIs -> Database -> AI
 * Connected by luminous fiber buses and instanced data pulses.
 */
export class SoftwareArchitecture extends THREE.Group {
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly textures: THREE.Texture[] = [];
  private readonly stackLayers: LayerNode[] = [];
  private readonly buses: BusLink[] = [];
  private readonly railMats: THREE.MeshBasicMaterial[] = [];
  private pulses!: THREE.InstancedMesh;
  private pulseMat!: THREE.MeshBasicMaterial;
  private theme: ThemeMode;

  constructor(maxAniso: number, initialTheme: ThemeMode) {
    super();
    this.name = 'SoftwareArchitectureStack';
    this.theme = initialTheme;

    this.buildLayers(maxAniso);
    this.buildConnections();
    this.applyTheme(initialTheme);
    this.visible = false;
  }

  private track<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  private buildLayers(maxAniso: number) {
    const slabGeo = this.track(new THREE.PlaneGeometry(2.05, 0.88));
    const backGeo = this.track(new THREE.BoxGeometry(2.08, 0.9, 0.018));
    const edgeGeo = this.track(new THREE.EdgesGeometry(backGeo));
    const bracketGeo = this.track(new THREE.BoxGeometry(0.06, 0.06, 0.036));

    const accentMapDark = {
      cyan: '#22d3ee',
      copper: '#d98a52',
      violet: '#a855f7',
    };
    const accentMapLight = {
      cyan: '#2b50d8',
      copper: '#b46d3d',
      violet: '#4338ca',
    };

    // Arranged in an architectural staggered diagonal cascade facing the viewer
    const positions: [number, number, number][] = [
      [-0.68, 0.86, 0.42],   // 01 UI (front-upper-left)
      [0.64, 0.54, 0.24],    // 02 Logic (upper-right)
      [-0.62, 0.16, 0.02],   // 03 Backend
      [0.6, -0.14, -0.18],   // 04 APIs
      [-0.58, -0.5, -0.34],  // 05 Database
      [0.54, -0.78, -0.52],  // 06 Artificial Intelligence
    ];

    SOFTWARE_LAYERS.forEach((meta, i) => {
      const group = new THREE.Group();
      group.name = `SoftwareLayer_${meta.id}`;

      const darkHex = accentMapDark[meta.accent];
      const lightHex = accentMapLight[meta.accent];

      const darkTex = createLayerCardTexture(meta.id, meta.index, meta.label, darkHex, false, maxAniso);
      const lightTex = createLayerCardTexture(meta.id, meta.index, meta.label, lightHex, true, maxAniso);
      this.textures.push(darkTex, lightTex);

      const planeMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: this.theme === 'light' ? lightTex : darkTex,
        emissive: new THREE.Color(darkHex),
        emissiveMap: this.theme === 'light' ? null : darkTex,
        emissiveIntensity: this.theme === 'light' ? 0 : 0.28,
        roughness: 0.28,
        metalness: 0.2,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });

      const face = new THREE.Mesh(slabGeo, planeMat);
      face.position.z = 0.011;
      face.renderOrder = 4;
      group.add(face);

      const frameMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(darkHex),
        transparent: true,
        opacity: 0,
      });
      const outline = new THREE.LineSegments(edgeGeo, frameMat);
      group.add(outline);

      // Subtle machined corner tabs
      const cornerMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(darkHex),
        transparent: true,
        opacity: 0,
      });
      this.railMats.push(cornerMat);
      const corners = [
        [-1.02, 0.43],
        [1.02, 0.43],
        [-1.02, -0.43],
        [1.02, -0.43],
      ];
      for (const [cx, cy] of corners) {
        const b = new THREE.Mesh(bracketGeo, cornerMat);
        b.position.set(cx, cy, 0);
        group.add(b);
      }

      const [bx, by, bz] = positions[i];
      group.position.set(bx * 0.2, by * 0.2, bz);
      // Slight inward yaw toward center axis for cohesive amphitheater framing
      group.rotation.y = bx < 0 ? 0.24 : -0.24;
      this.add(group);

      this.stackLayers.push({
        group,
        planeMat,
        frameMat,
        accentHexDark: darkHex,
        accentHexLight: lightHex,
        darkTex,
        lightTex,
        baseX: bx,
        baseY: by,
        baseZ: bz,
      });
    });
  }

  private buildConnections() {
    // Link sequential layers plus vertical backbone links
    const pairs: [number, number][] = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [0, 2],
      [1, 3],
      [2, 4],
      [3, 5],
    ];

    pairs.forEach(([aIdx, bIdx], i) => {
      const a = this.stackLayers[aIdx];
      const b = this.stackLayers[bIdx];
      const start = new THREE.Vector3(a.baseX * 0.65, a.baseY, a.baseZ);
      const end = new THREE.Vector3(b.baseX * 0.65, b.baseY, b.baseZ);
      const mid = new THREE.Vector3(
        (start.x + end.x) * 0.5,
        (start.y + end.y) * 0.5,
        (start.z + end.z) * 0.5 + (i % 2 === 0 ? 0.34 : -0.28)
      );

      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const tubeGeo = this.track(new THREE.TubeGeometry(curve, 20, 0.008, 6, false));
      const tubeMat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0x22d3ee : i % 3 === 1 ? 0xd98a52 : 0xa855f7,
        transparent: true,
        opacity: 0,
      });
      this.add(new THREE.Mesh(tubeGeo, tubeMat));

      this.buses.push({
        curve,
        tubeMat,
        speed: 0.28 + (i % 3) * 0.08,
        offset: (i * 0.17) % 1,
      });
    });

    const pulseGeo = this.track(new THREE.SphereGeometry(0.028, 10, 10));
    this.pulseMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0,
    });
    this.pulses = new THREE.InstancedMesh(pulseGeo, this.pulseMat, this.buses.length);
    this.pulses.frustumCulled = false;
    this.add(this.pulses);
  }

  public applyTheme(theme: ThemeMode) {
    this.theme = theme;
    const isLight = theme === 'light';
    this.stackLayers.forEach((layer, i) => {
      const hex = isLight ? layer.accentHexLight : layer.accentHexDark;
      layer.planeMat.map = isLight ? layer.lightTex : layer.darkTex;
      layer.planeMat.emissive.set(hex);
      layer.planeMat.emissiveMap = isLight ? null : layer.darkTex;
      layer.planeMat.emissiveIntensity = isLight ? 0 : 0.28;
      layer.planeMat.needsUpdate = true;
      layer.frameMat.color.set(hex);
      this.railMats[i]?.color.set(hex);
    });
    this.pulseMat.color.setHex(isLight ? 0x2b50d8 : 0x67e8f9);
  }

  public update(
    elapsed: number,
    spread: number,
    connectionProgress: number,
    fade: number,
    activeLayerIndex: number,
    reducedMotion: boolean
  ) {
    const isVisible = fade > 0.01;
    this.visible = isVisible;
    if (!isVisible) return;

    this.stackLayers.forEach((layer, i) => {
      const stagger = THREE.MathUtils.clamp((spread - i * 0.065) / 0.52, 0, 1);
      const eased = stagger * stagger * (3 - 2 * stagger);
      const drift = reducedMotion ? 0 : Math.sin(elapsed * 0.8 + i * 0.9) * 0.032;

      layer.group.position.set(
        THREE.MathUtils.lerp(0, layer.baseX, eased),
        THREE.MathUtils.lerp(-0.2 + i * 0.04, layer.baseY, eased) + drift,
        THREE.MathUtils.lerp(0.6, layer.baseZ, eased)
      );
      const scale = 0.42 + eased * 0.58;
      layer.group.scale.setScalar(scale);

      const isActive = activeLayerIndex === i;
      const highlightBoost = isActive ? 1.0 : 0.82;
      layer.planeMat.opacity = fade * eased * (this.theme === 'light' ? 0.95 : 0.92 * highlightBoost);
      if (this.theme === 'dark') {
        layer.planeMat.emissiveIntensity = isActive ? 0.56 : 0.22;
      }
      layer.frameMat.opacity = fade * eased * (isActive ? 0.95 : 0.55);
      if (this.railMats[i]) {
        this.railMats[i].opacity = fade * eased * 0.85;
      }
    });

    // Animate connecting fiber buses and traveling data pulses
    this.buses.forEach((bus, i) => {
      bus.tubeMat.opacity = fade * connectionProgress * 0.5;
      const u = reducedMotion ? bus.offset : (elapsed * bus.speed + bus.offset) % 1;
      bus.curve.getPointAt(u, _vec);
      _dummy.position.copy(_vec);
      const pulseScale = (0.7 + Math.sin(u * Math.PI) * 0.7) * connectionProgress;
      _dummy.scale.setScalar(Math.max(0.01, pulseScale));
      _dummy.updateMatrix();
      this.pulses.setMatrixAt(i, _dummy.matrix);
    });
    this.pulses.instanceMatrix.needsUpdate = true;
    this.pulseMat.opacity = fade * connectionProgress * 0.95;
  }

  public dispose() {
    for (const geo of this.geometries) geo.dispose();
    for (const tex of this.textures) tex.dispose();
    for (const layer of this.stackLayers) {
      layer.planeMat.dispose();
      layer.frameMat.dispose();
    }
    for (const mat of this.railMats) mat.dispose();
    for (const bus of this.buses) bus.tubeMat.dispose();
    this.pulseMat.dispose();
  }
}
