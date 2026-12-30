import * as THREE from 'three';

const _dummy = new THREE.Object3D();

/**
 * Phase 3 — Intelligence Core Sculpture.
 * Transparent optical sphere housing interconnected copper-gold & cyan synaptic nodes,
 * curved neural filament arcs, and subtle rotating orbital rings.
 * Represents undergraduate B.Tech CSE (AI & ML) academic focus (not a live AI model).
 */
export class IntelligenceCore extends THREE.Group {
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materialsList: THREE.Material[] = [];

  private outerShellMat!: THREE.MeshPhysicalMaterial;
  private ringGroup!: THREE.Group;
  private innerGroup!: THREE.Group;
  private nodeMat!: THREE.MeshStandardMaterial;
  private fiberMat!: THREE.MeshBasicMaterial;
  private centerMat!: THREE.MeshStandardMaterial;
  private nodesMesh!: THREE.InstancedMesh;
  private nodePositions: THREE.Vector3[] = [];

  constructor() {
    super();
    this.name = 'IntelligenceCoreSculpture';

    this.innerGroup = new THREE.Group();
    this.add(this.innerGroup);

    // Subtle transparent optical sphere enclosure
    const shellGeo = this.track(new THREE.SphereGeometry(1.18, 36, 28));
    this.outerShellMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        metalness: 0.05,
        roughness: 0.06,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      })
    );
    const shell = new THREE.Mesh(shellGeo, this.outerShellMat);
    shell.renderOrder = 6;
    this.add(shell);

    // Glowing copper-gold & violet nucleus
    const coreGeo = this.track(new THREE.IcosahedronGeometry(0.24, 1));
    this.centerMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd98a52,
        emissive: new THREE.Color(0xd98a52),
        emissiveIntensity: 0.9,
        roughness: 0.2,
        metalness: 0.7,
        transparent: true,
        opacity: 0.95,
      })
    );
    this.innerGroup.add(new THREE.Mesh(coreGeo, this.centerMat));

    // Fibonacci-distributed synaptic nodes inside the sphere
    const nodeCount = 52;
    const nodeGeo = this.track(new THREE.SphereGeometry(0.038, 10, 10));
    this.nodeMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: new THREE.Color(0x22d3ee),
        emissiveIntensity: 0.85,
        roughness: 0.25,
        metalness: 0.35,
        transparent: true,
        opacity: 0.96,
      })
    );
    this.nodesMesh = new THREE.InstancedMesh(nodeGeo, this.nodeMat, nodeCount);
    this.nodesMesh.frustumCulled = false;

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const colorCopper = new THREE.Color(0xf59e0b);
    const colorCyan = new THREE.Color(0x22d3ee);
    const colorViolet = new THREE.Color(0xa855f7);

    for (let i = 0; i < nodeCount; i++) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const r = 0.42 + ((i * 37) % 10) * 0.058;
      const p = new THREE.Vector3(Math.cos(theta) * radiusAtY * r, y * r, Math.sin(theta) * radiusAtY * r);
      this.nodePositions.push(p);

      _dummy.position.copy(p);
      _dummy.scale.setScalar(0.65 + (i % 4) * 0.25);
      _dummy.updateMatrix();
      this.nodesMesh.setMatrixAt(i, _dummy.matrix);
      this.nodesMesh.setColorAt(i, i % 3 === 0 ? colorCopper : i % 3 === 1 ? colorCyan : colorViolet);
    }
    this.nodesMesh.instanceMatrix.needsUpdate = true;
    if (this.nodesMesh.instanceColor) this.nodesMesh.instanceColor.needsUpdate = true;
    this.innerGroup.add(this.nodesMesh);

    // Sweeping curved neural filament connections
    this.fiberMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.34,
      })
    );
    for (let i = 0; i < 24; i++) {
      const a = this.nodePositions[i * 2];
      const b = this.nodePositions[(i * 7 + 5) % nodeCount];
      const mid = a.clone().lerp(b, 0.5).multiplyScalar(0.62);
      const curve = new THREE.CatmullRomCurve3([a, mid, b]);
      const geo = this.track(new THREE.TubeGeometry(curve, 14, 0.0055, 5, false));
      this.innerGroup.add(new THREE.Mesh(geo, this.fiberMat));
    }

    // Delicate tilted precision orbital rings
    this.ringGroup = new THREE.Group();
    const ringMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xd98a52,
        transparent: true,
        opacity: 0.42,
      })
    );
    const ringGeo1 = this.track(new THREE.TorusGeometry(1.38, 0.008, 8, 72));
    const r1 = new THREE.Mesh(ringGeo1, ringMat);
    r1.rotation.x = Math.PI / 2.2;
    this.ringGroup.add(r1);

    const ringGeo2 = this.track(new THREE.TorusGeometry(1.52, 0.006, 8, 72));
    const r2 = new THREE.Mesh(ringGeo2, this.fiberMat);
    r2.rotation.set(Math.PI / 3.4, Math.PI / 5, 0);
    this.ringGroup.add(r2);
    this.add(this.ringGroup);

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

  public update(elapsed: number, fade: number, reducedMotion: boolean) {
    const show = fade > 0.01;
    this.visible = show;
    if (!show) return;

    this.outerShellMat.opacity = fade * 0.14;
    this.nodeMat.opacity = fade * 0.96;
    this.fiberMat.opacity = fade * 0.34;
    this.centerMat.opacity = fade * 0.95;

    if (!reducedMotion) {
      this.innerGroup.rotation.y = elapsed * 0.24;
      this.innerGroup.rotation.x = Math.sin(elapsed * 0.18) * 0.12;
      this.ringGroup.rotation.y = -elapsed * 0.16;
      this.ringGroup.rotation.z = elapsed * 0.09;
    }
  }

  public dispose() {
    for (const geo of this.geometries) geo.dispose();
    for (const mat of this.materialsList) mat.dispose();
  }
}
