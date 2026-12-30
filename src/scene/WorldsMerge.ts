import * as THREE from 'three';

function createMergeLayerTexture(kind: 'creative' | 'technical', maxAniso: number): THREE.CanvasTexture {
  const w = 720;
  const h = 480;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  if (kind === 'creative') {
    ctx.fillStyle = 'rgba(244, 242, 236, 0.24)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(244, 242, 236, 0.72)';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    // Clean UI frame grid
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
    ctx.strokeRect(56, 62, 608, 64);
    ctx.strokeRect(56, 152, 360, 240);
    ctx.strokeRect(440, 152, 224, 110);
    ctx.strokeRect(440, 282, 224, 110);

    ctx.fillStyle = 'rgba(245, 245, 247, 0.88)';
    ctx.font = '700 28px "Syne", sans-serif';
    ctx.fillText('INTERFACE LAYER', 76, 104);
  } else {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.82)';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    ctx.strokeStyle = 'rgba(99, 102, 241, 0.55)';
    ctx.lineWidth = 1.5;
    for (let x = 60; x < w - 40; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 60);
      ctx.lineTo(x, h - 60);
      ctx.stroke();
    }
    for (let y = 60; y < h - 40; y += 48) {
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(w - 60, y);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(103, 232, 249, 0.9)';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText('SYSTEM ARCHITECTURE', 60, 106);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Signature Phase 3 Sequence — Creative & Technical Worlds Merge.
 * Creative frosted glass sheets glide in from left while Technical wireframe layers
 * glide in from right, fusing via glowing sculptural arcs into one unified digital app.
 */
export class WorldsMerge extends THREE.Group {
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materialsList: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];

  private creativeLayers: THREE.Mesh[] = [];
  private technicalLayers: THREE.Mesh[] = [];
  private creativeMats: THREE.Material[] = [];
  private technicalMats: THREE.Material[] = [];
  private ribbonMat!: THREE.MeshPhysicalMaterial;
  private ribbonGroup!: THREE.Group;
  private unifiedFrameMat!: THREE.LineBasicMaterial;
  private unifiedFrame!: THREE.LineSegments;
  private mergeProgress = 0;
  private targetMerge = 1;

  constructor(maxAniso: number) {
    super();
    this.name = 'TwoWorldsMerge';

    const cTex = createMergeLayerTexture('creative', maxAniso);
    const tTex = createMergeLayerTexture('technical', maxAniso);
    this.textures.push(cTex, tTex);

    const planeGeo = this.track(new THREE.PlaneGeometry(2.1, 1.38));
    const glassMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xe2e8f0,
        map: cTex,
        metalness: 0.08,
        roughness: 0.14,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const techMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        map: tTex,
        emissive: new THREE.Color(0x6366f1),
        emissiveMap: tTex,
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.5,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
      })
    );

    this.creativeMats.push(glassMat);
    this.technicalMats.push(techMat);

    for (let i = 0; i < 3; i++) {
      const cMesh = new THREE.Mesh(planeGeo, glassMat);
      cMesh.position.set(-2.2, (i - 1) * 0.22, 0.28 + i * 0.12);
      cMesh.renderOrder = 5 + i;
      this.add(cMesh);
      this.creativeLayers.push(cMesh);

      const tMesh = new THREE.Mesh(planeGeo, techMat);
      tMesh.position.set(2.2, (i - 1) * 0.22, -0.22 - i * 0.12);
      tMesh.renderOrder = 2 + i;
      this.add(tMesh);
      this.technicalLayers.push(tMesh);
    }

    // Sweeping sculptural violet-cyan energy ribbon bridging both worlds
    this.ribbonGroup = new THREE.Group();
    this.ribbonMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x6366f1,
        emissive: new THREE.Color(0x22d3ee),
        emissiveIntensity: 0.32,
        metalness: 0.72,
        roughness: 0.22,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.82,
      })
    );
    const knotGeo = this.track(new THREE.TorusKnotGeometry(0.68, 0.085, 84, 14, 2, 3));
    const knot = new THREE.Mesh(knotGeo, this.ribbonMat);
    knot.scale.set(1.25, 0.72, 0.65);
    this.ribbonGroup.add(knot);
    this.add(this.ribbonGroup);

    // Unified crisp outer application frame crystallizing when merged
    const boxGeo = this.track(new THREE.BoxGeometry(2.38, 1.56, 0.62));
    this.unifiedFrameMat = this.trackMat(
      new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0 })
    );
    this.unifiedFrame = new THREE.LineSegments(this.track(new THREE.EdgesGeometry(boxGeo)), this.unifiedFrameMat);
    this.add(this.unifiedFrame);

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

  public replay() {
    this.mergeProgress = 0;
    this.targetMerge = 1;
  }

  public setMergeTarget(val: number) {
    this.targetMerge = THREE.MathUtils.clamp(val, 0, 1);
  }

  public update(elapsed: number, delta: number, fade: number, reducedMotion: boolean) {
    const show = fade > 0.01;
    this.visible = show;
    if (!show) return;

    this.mergeProgress = THREE.MathUtils.damp(
      this.mergeProgress,
      this.targetMerge,
      reducedMotion ? 20 : 2.1,
      delta
    );
    const m = this.mergeProgress;
    const ease = m * m * (3 - 2 * m);

    this.creativeLayers.forEach((mesh, i) => {
      const startX = -2.55 - i * 0.35;
      const endX = (i - 1) * 0.06;
      mesh.position.x = THREE.MathUtils.lerp(startX, endX, ease);
      mesh.position.y = THREE.MathUtils.lerp((i - 1) * 0.32, (i - 1) * 0.09, ease);
      mesh.position.z = THREE.MathUtils.lerp(0.35 + i * 0.14, 0.14 + i * 0.09, ease);
      mesh.rotation.y = THREE.MathUtils.lerp(0.45, -0.08, ease);
    });

    this.technicalLayers.forEach((mesh, i) => {
      const startX = 2.55 + i * 0.35;
      const endX = -(i - 1) * 0.06;
      mesh.position.x = THREE.MathUtils.lerp(startX, endX, ease);
      mesh.position.y = THREE.MathUtils.lerp((i - 1) * 0.32, (i - 1) * 0.09, ease);
      mesh.position.z = THREE.MathUtils.lerp(-0.35 - i * 0.14, -0.14 - i * 0.09, ease);
      mesh.rotation.y = THREE.MathUtils.lerp(-0.45, 0.08, ease);
    });

    this.creativeMats.forEach((mat) => {
      (mat as THREE.MeshPhysicalMaterial).opacity = fade * 0.85;
    });
    this.technicalMats.forEach((mat) => {
      (mat as THREE.MeshStandardMaterial).opacity = fade * 0.88;
    });
    this.ribbonMat.opacity = fade * (0.28 + ease * 0.56);
    if (!reducedMotion) {
      this.ribbonGroup.rotation.y = elapsed * 0.34;
      this.ribbonGroup.rotation.z = Math.sin(elapsed * 0.28) * 0.18;
      this.rotation.y = Math.sin(elapsed * 0.22) * 0.28;
    }
    this.unifiedFrameMat.opacity = fade * Math.max(0, (ease - 0.55) / 0.45) * 0.85;
  }

  public dispose() {
    for (const geo of this.geometries) geo.dispose();
    for (const mat of this.materialsList) mat.dispose();
    for (const tex of this.textures) tex.dispose();
  }
}
