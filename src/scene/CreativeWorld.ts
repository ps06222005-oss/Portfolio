import * as THREE from 'three';

const _dummy = new THREE.Object3D();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();

function createCreativePanelTexture(
  stage: 'research' | 'wireframe' | 'uidesign',
  maxAniso: number,
  liteMode = false
): THREE.CanvasTexture {
  const baseW = 820;
  const baseH = 580;
  const scale = liteMode ? 0.72 : 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(baseW * scale);
  canvas.height = Math.round(baseH * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  const w = baseW;
  const h = baseH;

  // Kyoto warm porcelain base with refined subtle border
  ctx.fillStyle = stage === 'uidesign' ? '#fbfaf6' : '#f2efe7';
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(20, 23, 31, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Top cobalt bar
  ctx.fillStyle = stage === 'uidesign' ? '#2b50d8' : '#b46d3d';
  ctx.fillRect(0, 0, w, 6);

  ctx.fillStyle = stage === 'uidesign' ? '#2b50d8' : '#555d6e';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  const label =
    stage === 'research'
      ? '01  CONCEPTS & FLOW'
      : stage === 'wireframe'
      ? '02  WIREFRAMES'
      : '03  UI DESIGN SYSTEM';
  ctx.fillText(label, 42, 62);

  if (stage === 'research') {
    ctx.fillStyle = '#14171f';
    ctx.font = '700 38px "Syne", sans-serif';
    ctx.fillText('User Flow Map', 42, 118);

    const nodes: [number, number, string][] = [
      [130, 250, 'Idea'],
      [340, 200, 'Structure'],
      [340, 340, 'States'],
      [560, 270, 'Interface'],
      [700, 410, 'Polish'],
    ];
    ctx.strokeStyle = '#2b50d8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(130, 250);
    ctx.lineTo(340, 200);
    ctx.lineTo(560, 270);
    ctx.lineTo(700, 410);
    ctx.moveTo(130, 250);
    ctx.lineTo(340, 340);
    ctx.lineTo(560, 270);
    ctx.stroke();

    nodes.forEach(([x, y, text], i) => {
      ctx.fillStyle = i === 3 ? '#2b50d8' : '#ffffff';
      ctx.strokeStyle = i === 3 ? '#2b50d8' : '#14171f';
      ctx.lineWidth = 2.4;
      ctx.fillRect(x - 68, y - 34, 136, 68);
      ctx.strokeRect(x - 68, y - 34, 136, 68);
      ctx.fillStyle = i === 3 ? '#ffffff' : '#14171f';
      ctx.font = '600 18px "Manrope", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(text, x, y + 7);
    });
    ctx.textAlign = 'left';

    ctx.fillStyle = '#555d6e';
    ctx.font = '500 17px "Manrope", sans-serif';
    ctx.fillText('Exploring clarity, hierarchy, and natural user pathways.', 42, 520);
  } else if (stage === 'wireframe') {
    ctx.fillStyle = '#14171f';
    ctx.font = '700 38px "Syne", sans-serif';
    ctx.fillText('Blueprint Grid', 42, 118);

    // Wireframe device frame
    ctx.strokeStyle = '#2b50d8';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(48, 152, 460, 340);
    ctx.strokeStyle = 'rgba(20,23,31,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(72, 178, 412, 54);
    ctx.strokeRect(72, 250, 250, 156);
    ctx.strokeRect(338, 250, 146, 72);
    ctx.strokeRect(338, 336, 146, 70);
    ctx.strokeRect(72, 424, 412, 44);

    // Cross lines inside hero placeholder
    ctx.beginPath();
    ctx.moveTo(72, 250);
    ctx.lineTo(322, 406);
    ctx.moveTo(322, 250);
    ctx.lineTo(72, 406);
    ctx.stroke();

    // Mobile wireframe beside it
    ctx.strokeStyle = '#b46d3d';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(552, 152, 212, 340);
    ctx.strokeStyle = 'rgba(20,23,31,0.35)';
    ctx.strokeRect(574, 178, 168, 42);
    ctx.strokeRect(574, 238, 168, 128);
    ctx.strokeRect(574, 384, 168, 38);
    ctx.strokeRect(574, 434, 168, 36);
  } else {
    ctx.fillStyle = '#14171f';
    ctx.font = '700 38px "Syne", sans-serif';
    ctx.fillText('Interface System', 42, 118);

    // Polished high-contrast UI cards
    ctx.fillStyle = '#14171f';
    ctx.fillRect(46, 156, 464, 334);
    ctx.fillStyle = '#2b50d8';
    ctx.fillRect(74, 188, 110, 16);
    ctx.fillStyle = '#f5f5f7';
    ctx.font = '700 34px "Syne", sans-serif';
    ctx.fillText('Design Tokens', 74, 250);
    ctx.fillStyle = '#93a0b4';
    ctx.font = '400 18px "Manrope", sans-serif';
    ctx.fillText('Porcelain · Brushed Silver · Cobalt', 74, 290);

    // Swatch strip
    const colors = ['#f4f2ec', '#cbd5e1', '#2b50d8', '#b46d3d', '#14171f'];
    colors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(74 + i * 78, 340, 62, 62);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.strokeRect(74 + i * 78, 340, 62, 62);
    });

    // Motion bezier specimen card
    ctx.fillStyle = '#e8e5dc';
    ctx.fillRect(536, 156, 238, 334);
    ctx.strokeStyle = 'rgba(20,23,31,0.14)';
    ctx.strokeRect(536, 156, 238, 334);
    ctx.strokeStyle = '#2b50d8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(568, 408);
    ctx.bezierCurveTo(618, 408, 636, 224, 742, 224);
    ctx.stroke();

    ctx.fillStyle = '#14171f';
    ctx.font = '600 16px "JetBrains Mono", monospace';
    ctx.fillText('EASE / 0.16, 1, 0.3, 1', 558, 456);
  }

  ctx.strokeStyle = 'rgba(20, 23, 31, 0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Phase 3 — Creative World (Design Layer).
 * Inspired by Kyoto Atelier: warm porcelain, brushed silver, cobalt accents.
 * Signature animation: Idea particles -> Wireframes -> UI Design System -> Combined Interface.
 */
export class CreativeWorld extends THREE.Group {
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materialsList: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];

  private panels: {
    group: THREE.Group;
    mat: THREE.MeshStandardMaterial;
    edgeMat: THREE.LineBasicMaterial;
    homePos: THREE.Vector3;
    assembledPos: THREE.Vector3;
    homeRotY: number;
  }[] = [];

  private particles!: THREE.InstancedMesh;
  private particleMat!: THREE.MeshStandardMaterial;
  private particleStarts: THREE.Vector3[] = [];
  private particleEnds: THREE.Vector3[] = [];
  private plinthMat!: THREE.MeshPhysicalMaterial;
  private trimMat!: THREE.MeshStandardMaterial;
  private sculptureGroup!: THREE.Group;
  private assemblyProgress = 1;
  private targetAssembly = 1;

  constructor(maxAniso: number, liteMode = false) {
    super();
    this.name = 'CreativeWorldAtelier';
    this.buildStudioPlinth();
    this.buildPanels(maxAniso, liteMode);
    this.buildIdeaParticles();
    this.buildSculpturalAccent();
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

  private buildStudioPlinth() {
    this.plinthMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf1eee6,
        metalness: 0.08,
        roughness: 0.42,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
        transparent: true,
        opacity: 0.96,
      })
    );
    this.trimMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xc2c8d2,
        metalness: 0.9,
        roughness: 0.22,
        transparent: true,
        opacity: 0.96,
      })
    );

    const floorGeo = this.track(new THREE.BoxGeometry(5.6, 0.08, 2.8));
    const floor = new THREE.Mesh(floorGeo, this.plinthMat);
    floor.position.set(0, -1.02, 0);
    this.add(floor);

    const railGeo = this.track(new THREE.BoxGeometry(5.64, 0.02, 0.04));
    const rail = new THREE.Mesh(railGeo, this.trimMat);
    rail.position.set(0, -0.97, 1.4);
    this.add(rail);

    const cobaltGeo = this.track(new THREE.BoxGeometry(1.8, 0.015, 0.025));
    const cobaltMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2b50d8,
        emissive: new THREE.Color(0x2b50d8),
        emissiveIntensity: 0.35,
        roughness: 0.25,
      })
    );
    const accent = new THREE.Mesh(cobaltGeo, cobaltMat);
    accent.position.set(0, -0.968, 1.42);
    this.add(accent);
  }

  private buildPanels(maxAniso: number, liteMode = false) {
    const texResearch = createCreativePanelTexture('research', maxAniso, liteMode);
    const texWireframe = createCreativePanelTexture('wireframe', maxAniso, liteMode);
    const texUI = createCreativePanelTexture('uidesign', maxAniso, liteMode);
    this.textures.push(texResearch, texWireframe, texUI);

    const planeGeo = this.track(new THREE.PlaneGeometry(1.76, 1.24));
    const frameGeo = this.track(new THREE.BoxGeometry(1.8, 1.28, 0.028));
    const edgeGeo = this.track(new THREE.EdgesGeometry(frameGeo));

    const defs = [
      {
        tex: texResearch,
        homePos: new THREE.Vector3(-1.82, 0.08, -0.15),
        assembledPos: new THREE.Vector3(-0.32, 0.02, -0.26),
        homeRotY: 0.36,
        edgeColor: 0xb46d3d,
      },
      {
        tex: texWireframe,
        homePos: new THREE.Vector3(0.0, 0.14, 0.1),
        assembledPos: new THREE.Vector3(0.0, 0.06, -0.02),
        homeRotY: 0.0,
        edgeColor: 0x2b50d8,
      },
      {
        tex: texUI,
        homePos: new THREE.Vector3(1.82, 0.08, -0.15),
        assembledPos: new THREE.Vector3(0.32, 0.1, 0.2),
        homeRotY: -0.36,
        edgeColor: 0x2b50d8,
      },
    ];

    defs.forEach((d, idx) => {
      const group = new THREE.Group();
      group.name = `CreativePanel_${idx}`;
      const mat = this.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: d.tex,
          roughness: 0.32,
          metalness: 0.08,
          transparent: true,
          opacity: 0.96,
        })
      );
      const face = new THREE.Mesh(planeGeo, mat);
      face.position.z = 0.018;
      group.add(face);

      const back = new THREE.Mesh(frameGeo, this.trimMat);
      group.add(back);

      const edgeMat = this.trackMat(
        new THREE.LineBasicMaterial({
          color: d.edgeColor,
          transparent: true,
          opacity: 0.55,
        })
      );
      group.add(new THREE.LineSegments(edgeGeo, edgeMat));

      group.position.copy(d.homePos);
      group.rotation.y = d.homeRotY;
      this.add(group);

      this.panels.push({
        group,
        mat,
        edgeMat,
        homePos: d.homePos,
        assembledPos: d.assembledPos,
        homeRotY: d.homeRotY,
      });
    });
  }

  private buildIdeaParticles() {
    const count = 42;
    const geo = this.track(new THREE.OctahedronGeometry(0.036, 0));
    this.particleMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2b50d8,
        emissive: new THREE.Color(0x2b50d8),
        emissiveIntensity: 0.3,
        metalness: 0.7,
        roughness: 0.25,
        transparent: true,
        opacity: 0.9,
      })
    );
    this.particles = new THREE.InstancedMesh(geo, this.particleMat, count);
    this.particles.frustumCulled = false;

    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 1.65 + (i % 5) * 0.28;
      this.particleStarts.push(
        new THREE.Vector3(
          Math.cos(a) * r,
          Math.sin(i * 1.9) * 0.95 + 0.15,
          Math.sin(a) * 0.9 + 0.35
        )
      );
      this.particleEnds.push(
        new THREE.Vector3(
          ((i % 7) - 3) * 0.56,
          (Math.floor(i / 7) - 2.5) * 0.26 + 0.1,
          (i % 3 - 1) * 0.24
        )
      );
    }
    this.add(this.particles);
  }

  private buildSculpturalAccent() {
    // Refined silver & cobalt architectural ring sculpture anchoring the porcelain floor
    this.sculptureGroup = new THREE.Group();
    const ringGeo = this.track(new THREE.TorusGeometry(0.32, 0.022, 16, 48));
    const ring = new THREE.Mesh(ringGeo, this.trimMat);
    ring.rotation.x = Math.PI / 3;
    this.sculptureGroup.add(ring);

    const coreGeo = this.track(new THREE.IcosahedronGeometry(0.11, 0));
    const cobalt = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x2b50d8,
        metalness: 0.65,
        roughness: 0.18,
        clearcoat: 1.0,
      })
    );
    this.sculptureGroup.add(new THREE.Mesh(coreGeo, cobalt));
    this.sculptureGroup.position.set(0, -0.62, 0.96);
    this.add(this.sculptureGroup);
  }

  /** Set signature assembly stage: 0 = Idea particles, 0.5 = Wireframes spread, 1 = Unified UI */
  public setAssemblyTarget(target: number) {
    this.targetAssembly = THREE.MathUtils.clamp(target, 0, 1);
  }

  public replayAssembly() {
    this.assemblyProgress = 0;
    this.targetAssembly = 1;
  }

  public update(elapsed: number, delta: number, fade: number, reducedMotion: boolean) {
    const show = fade > 0.01;
    this.visible = show;
    if (!show) return;

    this.assemblyProgress = THREE.MathUtils.damp(
      this.assemblyProgress,
      this.targetAssembly,
      reducedMotion ? 20 : 2.6,
      delta
    );
    const p = this.assemblyProgress;
    const panelReveal = THREE.MathUtils.clamp((p - 0.12) / 0.6, 0, 1);
    const combine = THREE.MathUtils.clamp((p - 0.55) / 0.45, 0, 1);
    const easedCombine = combine * combine * (3 - 2 * combine);

    this.panels.forEach((panel, i) => {
      const drift = reducedMotion ? 0 : Math.sin(elapsed * 0.7 + i * 1.1) * 0.03;
      panel.group.position.lerpVectors(panel.homePos, panel.assembledPos, easedCombine * 0.62);
      panel.group.position.y += drift;
      panel.group.rotation.y = THREE.MathUtils.lerp(panel.homeRotY, panel.homeRotY * 0.25, easedCombine);
      panel.group.scale.setScalar(0.75 + panelReveal * 0.25);
      panel.mat.opacity = fade * Math.max(0.15, panelReveal) * 0.96;
      panel.edgeMat.opacity = fade * 0.65;
    });

    // Idea particles converge from orbital scatter into clean aligned UI grid
    const converge = THREE.MathUtils.clamp(p / 0.75, 0, 1);
    const eConv = converge * converge * (3 - 2 * converge);
    for (let i = 0; i < this.particleStarts.length; i++) {
      _vA.copy(this.particleStarts[i]);
      _vB.copy(this.particleEnds[i]);
      _dummy.position.lerpVectors(_vA, _vB, eConv);
      if (!reducedMotion) {
        _dummy.position.y += Math.sin(elapsed * 1.4 + i) * 0.03 * (1 - eConv * 0.6);
      }
      _dummy.rotation.set(elapsed * 0.6 + i, elapsed * 0.4, 0);
      const s = THREE.MathUtils.lerp(1.15, 0.45, eConv);
      _dummy.scale.setScalar(s);
      _dummy.updateMatrix();
      this.particles.setMatrixAt(i, _dummy.matrix);
    }
    this.particles.instanceMatrix.needsUpdate = true;
    this.particleMat.opacity = fade * (1 - combine * 0.55);

    this.plinthMat.opacity = fade * 0.96;
    this.trimMat.opacity = fade * 0.96;
    if (!reducedMotion) {
      this.sculptureGroup.rotation.y = elapsed * 0.42;
    }
  }

  public dispose() {
    for (const geo of this.geometries) geo.dispose();
    for (const mat of this.materialsList) mat.dispose();
    for (const tex of this.textures) tex.dispose();
  }
}
