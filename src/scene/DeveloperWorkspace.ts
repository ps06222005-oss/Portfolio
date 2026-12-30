import * as THREE from 'three';
import type { ThemeMode, WorkspaceModuleId } from '../types';

const _dummy = new THREE.Object3D();

function createWorkspaceScreenTexture(
  variant: 'center' | 'left' | 'right',
  isLight: boolean,
  maxAniso: number
): THREE.CanvasTexture {
  const w = 1024;
  const h = 580;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bg = isLight ? '#f4f2ec' : '#090d16';
  const surface = isLight ? '#e8e5dc' : '#111827';
  const border = isLight ? 'rgba(20, 23, 31, 0.16)' : 'rgba(148, 163, 184, 0.22)';
  const text = isLight ? '#14171f' : '#f5f5f7';
  const muted = isLight ? '#555d6e' : '#93a0b4';
  const cyan = isLight ? '#2b50d8' : '#22d3ee';
  const copper = isLight ? '#b46d3d' : '#d98a52';
  const violet = isLight ? '#4338ca' : '#a855f7';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid background
  ctx.strokeStyle = isLight ? 'rgba(20, 23, 31, 0.045)' : 'rgba(148, 163, 184, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Top chrome bar
  ctx.fillStyle = surface;
  ctx.fillRect(0, 0, w, 46);
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 46);
  ctx.lineTo(w, 46);
  ctx.stroke();

  // Outer perimeter accent
  ctx.strokeStyle = variant === 'left' ? copper : variant === 'right' ? violet : cyan;
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  if (variant === 'center') {
    ctx.fillStyle = cyan;
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText('PC  /  APPLICATION WORKSPACE', 32, 30);

    // Center focal emblem: minimal schematic processor core
    const cx = w * 0.5;
    const cy = h * 0.54;
    ctx.strokeStyle = cyan;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 120, cy - 120, 240, 240);
    ctx.strokeStyle = violet;
    ctx.strokeRect(cx - 82, cy - 82, 164, 164);

    // Subtle concentric orbital lines
    ctx.strokeStyle = border;
    ctx.beginPath();
    ctx.arc(cx, cy, 175, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 215, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = text;
    ctx.font = '700 44px "Syne", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PC', cx, cy + 8);
    ctx.fillStyle = muted;
    ctx.font = '500 15px "JetBrains Mono", monospace';
    ctx.fillText('TWO WORLDS · ONE CREATOR', cx, cy + 40);
    ctx.textAlign = 'left';

    // Left/Right abstract interface columns
    ctx.fillStyle = surface;
    ctx.fillRect(36, 86, 196, 444);
    ctx.strokeStyle = border;
    ctx.strokeRect(36, 86, 196, 444);
    const items = ['Creative World', 'Technical World', 'Applications', 'Capabilities', 'Intelligence', 'Journey', 'Contact'];
    items.forEach((lbl, idx) => {
      const y = 132 + idx * 52;
      ctx.fillStyle = idx === 0 ? cyan : muted;
      ctx.font = '600 16px "Manrope", sans-serif';
      ctx.fillText(lbl, 58, y);
      ctx.strokeStyle = border;
      ctx.beginPath();
      ctx.moveTo(54, y + 18);
      ctx.lineTo(212, y + 18);
      ctx.stroke();
    });

    ctx.fillStyle = surface;
    ctx.fillRect(w - 232, 86, 196, 444);
    ctx.strokeStyle = border;
    ctx.strokeRect(w - 232, 86, 196, 444);
    ctx.fillStyle = text;
    ctx.font = '600 16px "Syne", sans-serif';
    ctx.fillText('Core Stack', w - 208, 126);
    for (let i = 0; i < 6; i++) {
      const y = 158 + i * 56;
      ctx.strokeStyle = border;
      ctx.strokeRect(w - 208, y, 148, 38);
      ctx.fillStyle = i % 2 === 0 ? cyan : copper;
      ctx.fillRect(w - 208, y, 6, 38);
    }
  } else if (variant === 'left') {
    ctx.fillStyle = copper;
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText('CREATIVE WORLD', 32, 30);

    // Typography & motion wireframe layout
    ctx.fillStyle = text;
    ctx.font = '800 52px "Syne", sans-serif';
    ctx.fillText('DESIGN', 54, 152);
    ctx.fillText('SYSTEMS', 54, 212);

    ctx.fillStyle = surface;
    ctx.fillRect(54, 252, 420, 260);
    ctx.strokeStyle = copper;
    ctx.strokeRect(54, 252, 420, 260);

    // Bezier motion curve visualization
    ctx.beginPath();
    ctx.moveTo(90, 466);
    ctx.bezierCurveTo(180, 466, 210, 298, 434, 298);
    ctx.strokeStyle = cyan;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Color swatch bars
    const swatches = [cyan, violet, copper, text];
    swatches.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(520, 120 + i * 96, 444, 66);
    });
  } else {
    ctx.fillStyle = violet;
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText('TECHNICAL WORLD  /  AI & ML', 32, 30);

    // Clean code/architecture lines without fake telemetry
    ctx.fillStyle = surface;
    ctx.fillRect(46, 86, 560, 444);
    ctx.strokeStyle = border;
    ctx.strokeRect(46, 86, 560, 444);

    const lineWidths = [220, 340, 290, 420, 190, 370, 260, 410, 300, 160, 350, 240];
    lineWidths.forEach((lw, i) => {
      const y = 126 + i * 32;
      ctx.fillStyle = i % 4 === 0 ? cyan : i % 3 === 0 ? violet : muted;
      ctx.globalAlpha = i % 4 === 0 ? 0.85 : 0.4;
      ctx.fillRect(82 + (i % 3) * 28, y, lw, 10);
    });
    ctx.globalAlpha = 1;

    // Right neural graph block
    ctx.fillStyle = surface;
    ctx.fillRect(640, 86, 338, 444);
    ctx.strokeStyle = violet;
    ctx.strokeRect(640, 86, 338, 444);

    const cols = [714, 809, 904];
    const rows = [166, 256, 346, 436];
    ctx.strokeStyle = isLight ? 'rgba(67,56,202,0.32)' : 'rgba(168,85,247,0.38)';
    ctx.lineWidth = 1.6;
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
    for (const cx of cols) {
      for (const cy of rows) {
        ctx.fillStyle = cx === 809 ? cyan : violet;
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Stage E — Minimal Spatial Developer OS Workstation.
 * Curved triple-display glass HUD mounted above a sleek architectural desk slab,
 * rotary dial, low-profile keyboard deck, and orbiting module nodes linked by curved arcs.
 */
export class DeveloperWorkspace extends THREE.Group {
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materialsList: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];

  private deskTopMat!: THREE.MeshPhysicalMaterial;
  private trimMat!: THREE.MeshStandardMaterial;
  private metalMat!: THREE.MeshPhysicalMaterial;
  private screenMats: {
    center: THREE.MeshStandardMaterial;
    left: THREE.MeshStandardMaterial;
    right: THREE.MeshStandardMaterial;
  } = {} as any;
  private screenTexDark: Record<'center' | 'left' | 'right', THREE.CanvasTexture> = {} as any;
  private screenTexLight: Record<'center' | 'left' | 'right', THREE.CanvasTexture> = {} as any;
  private screenEdgesMat!: THREE.LineBasicMaterial;
  private linkMat!: THREE.MeshBasicMaterial;
  private nodeMat!: THREE.MeshStandardMaterial;
  private nodesMesh!: THREE.InstancedMesh;
  private nodeBasePositions: THREE.Vector3[] = [];
  private focusedModule: WorkspaceModuleId | null = null;
  private theme: ThemeMode;

  constructor(maxAniso: number, initialTheme: ThemeMode) {
    super();
    this.name = 'DeveloperOSWorkspace';
    this.theme = initialTheme;

    this.screenTexDark.center = createWorkspaceScreenTexture('center', false, maxAniso);
    this.screenTexDark.left = createWorkspaceScreenTexture('left', false, maxAniso);
    this.screenTexDark.right = createWorkspaceScreenTexture('right', false, maxAniso);
    this.screenTexLight.center = createWorkspaceScreenTexture('center', true, maxAniso);
    this.screenTexLight.left = createWorkspaceScreenTexture('left', true, maxAniso);
    this.screenTexLight.right = createWorkspaceScreenTexture('right', true, maxAniso);

    this.textures.push(
      this.screenTexDark.center,
      this.screenTexDark.left,
      this.screenTexDark.right,
      this.screenTexLight.center,
      this.screenTexLight.left,
      this.screenTexLight.right
    );

    this.buildWorkstation();
    this.buildModuleNodes();
    this.applyTheme(initialTheme);
    this.visible = false;
  }

  private track<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  private trackMat<T extends THREE.Material>(mat: T): T {
    this.materialsList.push(mat);
    return mat;
  }

  private buildWorkstation() {
    this.deskTopMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x111622,
        metalness: 0.65,
        roughness: 0.32,
        clearcoat: 0.5,
        clearcoatRoughness: 0.2,
        transparent: true,
        opacity: 0,
      })
    );
    this.metalMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x9aa6b8,
        metalness: 0.9,
        roughness: 0.24,
        transparent: true,
        opacity: 0,
      })
    );
    this.trimMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: new THREE.Color(0x22d3ee),
        emissiveIntensity: 0.85,
        transparent: true,
        opacity: 0,
      })
    );
    this.screenEdgesMat = this.trackMat(
      new THREE.LineBasicMaterial({
        color: 0x67e8f9,
        transparent: true,
        opacity: 0,
      })
    );

    // Sleek minimal architectural desk slab
    const deskGroup = new THREE.Group();
    const deskGeo = this.track(new THREE.BoxGeometry(3.8, 0.065, 1.35));
    const desk = new THREE.Mesh(deskGeo, this.deskTopMat);
    desk.position.set(0, -0.78, 0.25);
    deskGroup.add(desk);

    // Illuminated edge rail along front of desk
    const stripGeo = this.track(new THREE.BoxGeometry(3.74, 0.012, 0.016));
    const strip = new THREE.Mesh(stripGeo, this.trimMat);
    strip.position.set(0, -0.78, 0.93);
    deskGroup.add(strip);

    // Dual machined legs
    const legGeo = this.track(new THREE.BoxGeometry(0.08, 0.72, 0.92));
    const legL = new THREE.Mesh(legGeo, this.metalMat);
    legL.position.set(-1.55, -1.16, 0.25);
    const legR = legL.clone();
    legR.position.x = 1.55;
    deskGroup.add(legL, legR);

    // Minimal keyboard deck + precision rotary control dial
    const kbGeo = this.track(new THREE.BoxGeometry(0.88, 0.022, 0.28));
    const kb = new THREE.Mesh(kbGeo, this.metalMat);
    kb.position.set(-0.08, -0.735, 0.44);
    deskGroup.add(kb);

    const dialGeo = this.track(new THREE.CylinderGeometry(0.065, 0.072, 0.036, 24));
    const dial = new THREE.Mesh(dialGeo, this.metalMat);
    dial.position.set(0.56, -0.728, 0.46);
    deskGroup.add(dial);

    this.add(deskGroup);

    // Curved triple-monitor spatial display array
    const createMonitor = (
      variant: 'center' | 'left' | 'right',
      width: number,
      height: number,
      x: number,
      y: number,
      z: number,
      rotY: number
    ) => {
      const group = new THREE.Group();
      const mat = this.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: this.screenTexDark[variant],
          emissive: new THREE.Color(0xffffff),
          emissiveMap: this.screenTexDark[variant],
          emissiveIntensity: 0.36,
          roughness: 0.2,
          metalness: 0.15,
          transparent: true,
          opacity: 0,
        })
      );
      this.screenMats[variant] = mat;

      const panelGeo = this.track(new THREE.PlaneGeometry(width, height));
      const panel = new THREE.Mesh(panelGeo, mat);
      panel.position.z = 0.018;
      panel.renderOrder = 5;
      group.add(panel);

      const frameGeo = this.track(new THREE.BoxGeometry(width + 0.04, height + 0.04, 0.026));
      const frame = new THREE.Mesh(frameGeo, this.deskTopMat);
      group.add(frame);

      const edgesGeo = this.track(new THREE.EdgesGeometry(frameGeo));
      group.add(new THREE.LineSegments(edgesGeo, this.screenEdgesMat));

      group.position.set(x, y, z);
      group.rotation.y = rotY;
      this.add(group);
    };

    createMonitor('center', 1.88, 1.06, 0, 0.12, -0.25, 0);
    createMonitor('left', 1.38, 0.78, -1.58, 0.06, 0.12, 0.38);
    createMonitor('right', 1.38, 0.78, 1.58, 0.06, 0.12, -0.38);

    // Sculpted monitor riser stand anchoring displays cleanly to the desk surface
    const neckGeo = this.track(new THREE.BoxGeometry(0.14, 0.44, 0.06));
    const neck = new THREE.Mesh(neckGeo, this.metalMat);
    neck.position.set(0, -0.56, -0.26);
    deskGroup.add(neck);

    const footGeo = this.track(new THREE.BoxGeometry(0.68, 0.025, 0.38));
    const foot = new THREE.Mesh(footGeo, this.metalMat);
    foot.position.set(0, -0.735, -0.22);
    deskGroup.add(foot);

    // Upper floating spatial application windows for layered Developer OS depth
    const floatWinGeo = this.track(new THREE.PlaneGeometry(0.92, 0.52));
    const floatFrameGeo = this.track(new THREE.EdgesGeometry(this.track(new THREE.BoxGeometry(0.94, 0.54, 0.015))));
    const floatSpecs: { variant: 'left' | 'right'; x: number; y: number; z: number; rotY: number; rotX: number }[] = [
      { variant: 'left', x: -0.92, y: 0.96, z: -0.18, rotY: 0.16, rotX: 0.08 },
      { variant: 'right', x: 0.92, y: 0.96, z: -0.18, rotY: -0.16, rotX: 0.08 },
    ];
    for (const fw of floatSpecs) {
      const fGroup = new THREE.Group();
      const panel = new THREE.Mesh(floatWinGeo, this.screenMats[fw.variant]);
      panel.renderOrder = 6;
      fGroup.add(panel);
      fGroup.add(new THREE.LineSegments(floatFrameGeo, this.screenEdgesMat));
      fGroup.position.set(fw.x, fw.y, fw.z);
      fGroup.rotation.set(fw.rotX, fw.rotY, 0);
      this.add(fGroup);
    }
  }

  private buildModuleNodes() {
    this.linkMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0,
      })
    );
    this.nodeMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: new THREE.Color(0x22d3ee),
        emissiveIntensity: 0.7,
        roughness: 0.25,
        metalness: 0.4,
        transparent: true,
        opacity: 0,
      })
    );

    // 7 floating module anchor nodes arcing cleanly around the workstation
    const angles = [-0.95, -0.62, -0.3, 0, 0.3, 0.62, 0.95];
    angles.forEach((a, i) => {
      const pos = new THREE.Vector3(
        Math.sin(a) * 2.15,
        0.95 + (i % 2 === 0 ? 0.14 : -0.02),
        -0.35 + Math.cos(a) * 0.48
      );
      this.nodeBasePositions.push(pos);

      const start = new THREE.Vector3(Math.sin(a) * 0.85, 0.35, -0.18);
      const mid = start.clone().lerp(pos, 0.5);
      mid.y += 0.14;
      const curve = new THREE.CatmullRomCurve3([start, mid, pos]);
      const tubeGeo = this.track(new THREE.TubeGeometry(curve, 14, 0.0045, 5, false));
      this.add(new THREE.Mesh(tubeGeo, this.linkMat));
    });

    const nodeGeo = this.track(new THREE.OctahedronGeometry(0.052, 0));
    this.nodesMesh = new THREE.InstancedMesh(nodeGeo, this.nodeMat, this.nodeBasePositions.length);
    this.nodesMesh.frustumCulled = false;
    this.add(this.nodesMesh);
  }

  public setFocusedModule(moduleId: WorkspaceModuleId | null) {
    this.focusedModule = moduleId;
  }

  public applyTheme(theme: ThemeMode) {
    this.theme = theme;
    const isLight = theme === 'light';

    this.deskTopMat.color.setHex(isLight ? 0xe6e2d8 : 0x111622);
    this.metalMat.color.setHex(isLight ? 0x64748b : 0x9aa6b8);
    this.trimMat.color.setHex(isLight ? 0x2b50d8 : 0x22d3ee);
    this.trimMat.emissive.setHex(isLight ? 0x2b50d8 : 0x22d3ee);
    this.trimMat.emissiveIntensity = isLight ? 0.25 : 0.85;
    this.screenEdgesMat.color.setHex(isLight ? 0x2b50d8 : 0x67e8f9);
    this.linkMat.color.setHex(isLight ? 0x2b50d8 : 0x22d3ee);
    this.nodeMat.color.setHex(isLight ? 0x2b50d8 : 0x22d3ee);
    this.nodeMat.emissive.setHex(isLight ? 0x2b50d8 : 0x22d3ee);
    this.nodeMat.emissiveIntensity = isLight ? 0.22 : 0.7;

    (['center', 'left', 'right'] as const).forEach((key) => {
      const mat = this.screenMats[key];
      const tex = isLight ? this.screenTexLight[key] : this.screenTexDark[key];
      mat.map = tex;
      mat.emissiveMap = isLight ? null : tex;
      mat.emissive.setHex(isLight ? 0x000000 : 0xffffff);
      mat.emissiveIntensity = isLight ? 0 : 0.36;
      mat.needsUpdate = true;
    });
  }

  public update(elapsed: number, reveal: number, fade: number, reducedMotion: boolean) {
    const isVisible = fade > 0.01;
    this.visible = isVisible;
    if (!isVisible) return;

    const e = reveal * reveal * (3 - 2 * reveal);
    this.position.y = THREE.MathUtils.lerp(-0.42, 0.0, e);

    this.deskTopMat.opacity = fade * 0.96;
    this.metalMat.opacity = fade * 0.96;
    this.trimMat.opacity = fade * 0.92;
    this.screenEdgesMat.opacity = fade * 0.55;
    this.linkMat.opacity = fade * 0.36;
    this.nodeMat.opacity = fade * 0.95;

    const focusMap: Record<WorkspaceModuleId, 'left' | 'center' | 'right'> = {
      creative: 'left',
      technical: 'right',
      applications: 'center',
      capabilities: 'right',
      intelligence: 'right',
      journey: 'center',
      contact: 'center',
    };
    const activePanel = this.focusedModule ? focusMap[this.focusedModule] : null;

    (['center', 'left', 'right'] as const).forEach((key) => {
      const mat = this.screenMats[key];
      mat.opacity = fade * (this.theme === 'light' ? 0.98 : 0.95);
      if (this.theme === 'dark') {
        mat.emissiveIntensity = activePanel === key ? 0.62 : activePanel ? 0.24 : 0.36;
      }
    });

    const nodeOrder: WorkspaceModuleId[] = [
      'creative',
      'technical',
      'applications',
      'capabilities',
      'intelligence',
      'journey',
      'contact',
    ];
    for (let i = 0; i < this.nodeBasePositions.length; i++) {
      const base = this.nodeBasePositions[i];
      const bob = reducedMotion ? 0 : Math.sin(elapsed * 1.1 + i * 0.85) * 0.04;
      _dummy.position.set(base.x, base.y + bob, base.z);
      _dummy.rotation.set(
        reducedMotion ? 0 : elapsed * 0.5 + i,
        reducedMotion ? 0 : elapsed * 0.7,
        0
      );
      const isFocused = this.focusedModule === nodeOrder[i];
      _dummy.scale.setScalar((isFocused ? 1.55 : 1.0) * (0.35 + e * 0.65));
      _dummy.updateMatrix();
      this.nodesMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.nodesMesh.instanceMatrix.needsUpdate = true;
  }

  public dispose() {
    for (const geo of this.geometries) geo.dispose();
    for (const mat of this.materialsList) mat.dispose();
    for (const tex of this.textures) tex.dispose();
  }
}
