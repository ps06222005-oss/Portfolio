import * as THREE from 'three';
import { TECHNICAL_MODULES } from '../data/portfolioData';
import type { TechnicalModuleId } from '../types';

const _dummy = new THREE.Object3D();
const _vec = new THREE.Vector3();

function createTechLabelTexture(text: string, sub: string, accent: string, maxAniso: number): THREE.CanvasTexture {
  const w = 512;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(10, 14, 24, 0.92)';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  ctx.fillStyle = accent;
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(sub, 28, 56);
  ctx.fillStyle = '#f5f5f7';
  ctx.font = '700 38px "Syne", sans-serif';
  ctx.fillText(text, 28, 114);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

interface TechNode {
  id: TechnicalModuleId;
  group: THREE.Group;
  bodyMat: THREE.MeshPhysicalMaterial;
  edgeMat: THREE.LineBasicMaterial;
  baseY: number;
  openY: number;
  basePos: THREE.Vector3;
  isSatellite: boolean;
}

interface DataBus {
  curve: THREE.CatmullRomCurve3;
  mat: THREE.MeshBasicMaterial;
  speed: number;
  offset: number;
}

/**
 * Phase 3 — Technical World (Engineering Layer).
 * Obsidian, metallic graphite, electric blue, cyan, and violet isometric architecture stack
 * surrounded by interconnected satellite service blocks, SQL/NoSQL cylinders, and AI cube core.
 */
export class TechnicalWorld extends THREE.Group {
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materialsList: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];

  private readonly nodes: TechNode[] = [];
  private readonly buses: DataBus[] = [];
  private pulses!: THREE.InstancedMesh;
  private pulseMat!: THREE.MeshBasicMaterial;
  private aiCoreMesh!: THREE.Group;
  private activeModule: TechnicalModuleId | null = 'frontend';
  private exploded = false;
  private currentExplode = 0;

  constructor(maxAniso: number) {
    super();
    this.name = 'TechnicalWorldEngineering';
    this.buildBaseGrid();
    this.buildCentralStackAndSatellites(maxAniso);
    this.buildDataBuses();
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

  private buildBaseGrid() {
    const gridHelper = new THREE.GridHelper(6.4, 16, 0x22d3ee, 0x1e293b);
    gridHelper.position.y = -1.16;
    const mats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
    mats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.28;
      this.materialsList.push(m);
    });
    this.geometries.push(gridHelper.geometry);
    this.add(gridHelper);
  }

  private buildCentralStackAndSatellites(maxAniso: number) {
    const accentHexMap = {
      blue: '#3b82f6',
      cyan: '#22d3ee',
      violet: '#a855f7',
    };

    const slabGeo = this.track(new THREE.BoxGeometry(1.72, 0.14, 1.72));
    const slabEdgeGeo = this.track(new THREE.EdgesGeometry(slabGeo));
    const satGeo = this.track(new THREE.BoxGeometry(0.76, 0.56, 0.52));
    const satEdgeGeo = this.track(new THREE.EdgesGeometry(satGeo));
    const dbGeo = this.track(new THREE.CylinderGeometry(0.28, 0.28, 0.48, 24));
    const dbEdgeGeo = this.track(new THREE.EdgesGeometry(dbGeo));
    const labelGeo = this.track(new THREE.PlaneGeometry(0.92, 0.28));

    // Central stack layers: Programming -> Logic -> Backend
    const stackSpecs: { id: TechnicalModuleId; y: number; openY: number }[] = [
      { id: 'programming', y: -0.78, openY: -0.96 },
      { id: 'logic', y: -0.34, openY: -0.32 },
      { id: 'backend', y: 0.1, openY: 0.34 },
    ];

    for (const s of stackSpecs) {
      const meta = TECHNICAL_MODULES.find((m) => m.id === s.id)!;
      const accentHex = accentHexMap[meta.accent];
      const group = new THREE.Group();
      group.name = `TechNode_${meta.id}`;
      const bodyMat = this.trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x111827,
          metalness: 0.8,
          roughness: 0.28,
          clearcoat: 0.55,
          transparent: true,
          opacity: 0.94,
        })
      );
      const edgeMat = this.trackMat(
        new THREE.LineBasicMaterial({
          color: new THREE.Color(accentHex),
          transparent: true,
          opacity: 0.72,
        })
      );
      group.add(new THREE.Mesh(slabGeo, bodyMat));
      group.add(new THREE.LineSegments(slabEdgeGeo, edgeMat));

      const tex = createTechLabelTexture(meta.label, meta.index, accentHex, maxAniso);
      this.textures.push(tex);
      const lblMat = this.trackMat(
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.95 })
      );
      const lbl = new THREE.Mesh(labelGeo, lblMat);
      lbl.position.set(0, 0, 0.875);
      group.add(lbl);

      group.position.set(0, s.y, 0);
      this.add(group);
      this.nodes.push({
        id: s.id,
        group,
        bodyMat,
        edgeMat,
        baseY: s.y,
        openY: s.openY,
        basePos: new THREE.Vector3(0, s.y, 0),
        isSatellite: false,
      });
    }

    // Satellite nodes: Frontend, APIs, Databases
    const satellites: { id: TechnicalModuleId; pos: [number, number, number]; isCylinder?: boolean }[] = [
      { id: 'frontend', pos: [-1.85, 0.16, 0.35] },
      { id: 'api', pos: [1.85, 0.18, 0.3] },
      { id: 'database', pos: [-1.42, -0.78, 1.15], isCylinder: true },
    ];

    for (const sat of satellites) {
      const meta = TECHNICAL_MODULES.find((m) => m.id === sat.id)!;
      const accentHex = accentHexMap[meta.accent];
      const group = new THREE.Group();
      group.name = `TechNode_${meta.id}`;
      const bodyMat = this.trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x0f172a,
          metalness: 0.82,
          roughness: 0.25,
          clearcoat: 0.6,
          transparent: true,
          opacity: 0.94,
        })
      );
      const edgeMat = this.trackMat(
        new THREE.LineBasicMaterial({
          color: new THREE.Color(accentHex),
          transparent: true,
          opacity: 0.78,
        })
      );

      if (sat.isCylinder) {
        group.add(new THREE.Mesh(dbGeo, bodyMat));
        group.add(new THREE.LineSegments(dbEdgeGeo, edgeMat));
        const db2 = new THREE.Mesh(dbGeo, bodyMat);
        db2.position.set(0.68, 0, 0.16);
        group.add(db2);
        const db2e = new THREE.LineSegments(dbEdgeGeo, edgeMat);
        db2e.position.copy(db2.position);
        group.add(db2e);
      } else {
        group.add(new THREE.Mesh(satGeo, bodyMat));
        group.add(new THREE.LineSegments(satEdgeGeo, edgeMat));
      }

      const tex = createTechLabelTexture(meta.label, meta.index, accentHex, maxAniso);
      this.textures.push(tex);
      const lblMat = this.trackMat(
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.95 })
      );
      const lbl = new THREE.Mesh(labelGeo, lblMat);
      lbl.position.set(0, 0.5, 0.24);
      group.add(lbl);

      group.position.set(...sat.pos);
      this.add(group);
      this.nodes.push({
        id: sat.id,
        group,
        bodyMat,
        edgeMat,
        baseY: sat.pos[1],
        openY: sat.pos[1] + 0.18,
        basePos: new THREE.Vector3(...sat.pos),
        isSatellite: true,
      });
    }

    // Capping AI & ML wireframe lattice cube floating atop the architecture stack
    const aiMeta = TECHNICAL_MODULES.find((m) => m.id === 'ai')!;
    this.aiCoreMesh = new THREE.Group();
    this.aiCoreMesh.name = 'TechNode_ai';
    const cubeGeo = this.track(new THREE.BoxGeometry(0.68, 0.68, 0.68));
    const cubeMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x3b82f6,
        metalness: 0.35,
        roughness: 0.1,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.28,
      })
    );
    const cubeEdges = this.trackMat(
      new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.92 })
    );
    this.aiCoreMesh.add(new THREE.Mesh(cubeGeo, cubeMat));
    this.aiCoreMesh.add(new THREE.LineSegments(this.track(new THREE.EdgesGeometry(cubeGeo)), cubeEdges));

    const innerGeo = this.track(new THREE.OctahedronGeometry(0.24, 0));
    const innerMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: new THREE.Color(0x6366f1),
        emissiveIntensity: 1.05,
        roughness: 0.2,
      })
    );
    this.aiCoreMesh.add(new THREE.Mesh(innerGeo, innerMat));
    this.aiCoreMesh.position.set(0, 0.88, 0);
    this.add(this.aiCoreMesh);

    this.nodes.push({
      id: aiMeta.id,
      group: this.aiCoreMesh,
      bodyMat: cubeMat,
      edgeMat: cubeEdges,
      baseY: 0.88,
      openY: 1.24,
      basePos: new THREE.Vector3(0, 0.88, 0),
      isSatellite: false,
    });
  }

  private buildDataBuses() {
    const connections: [THREE.Vector3, THREE.Vector3, number][] = [
      [new THREE.Vector3(-1.5, 0.14, 0.35), new THREE.Vector3(-0.82, 0.1, 0), 0x22d3ee],
      [new THREE.Vector3(1.5, 0.16, 0.3), new THREE.Vector3(0.82, 0.1, 0), 0x3b82f6],
      [new THREE.Vector3(-1.12, -0.78, 0.95), new THREE.Vector3(-0.78, -0.78, 0.45), 0xa855f7],
      [new THREE.Vector3(0, -0.7, 0), new THREE.Vector3(0, 0.82, 0), 0x22d3ee],
      [new THREE.Vector3(-1.5, -0.1, 0.35), new THREE.Vector3(-0.82, -0.34, 0), 0x3b82f6],
      [new THREE.Vector3(1.5, -0.08, 0.3), new THREE.Vector3(0.82, -0.34, 0), 0xa855f7],
    ];

    connections.forEach(([a, b, colorHex], i) => {
      const mid = a.clone().lerp(b, 0.5);
      mid.y += 0.18;
      const curve = new THREE.CatmullRomCurve3([a, mid, b]);
      const tubeGeo = this.track(new THREE.TubeGeometry(curve, 18, 0.011, 6, false));
      const mat = this.trackMat(
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.62 })
      );
      this.add(new THREE.Mesh(tubeGeo, mat));
      this.buses.push({ curve, mat, speed: 0.4 + (i % 3) * 0.1, offset: (i * 0.19) % 1 });
    });

    const pulseGeo = this.track(new THREE.SphereGeometry(0.036, 10, 10));
    this.pulseMat = this.trackMat(
      new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.95 })
    );
    this.pulses = new THREE.InstancedMesh(pulseGeo, this.pulseMat, this.buses.length);
    this.pulses.frustumCulled = false;
    this.add(this.pulses);
  }

  public setActiveModule(moduleId: TechnicalModuleId | null) {
    this.activeModule = moduleId;
  }

  public setExploded(exploded: boolean) {
    this.exploded = exploded;
  }

  public update(elapsed: number, delta: number, fade: number, reducedMotion: boolean) {
    const show = fade > 0.01;
    this.visible = show;
    if (!show) return;

    this.currentExplode = THREE.MathUtils.damp(
      this.currentExplode,
      this.exploded ? 1 : 0,
      reducedMotion ? 20 : 4.2,
      delta
    );

    this.nodes.forEach((n, i) => {
      const isSelected = n.id === this.activeModule;
      const targetY = THREE.MathUtils.lerp(n.baseY, n.openY, this.currentExplode);
      const bob = reducedMotion ? 0 : Math.sin(elapsed * 0.95 + i * 0.7) * 0.024;
      n.group.position.y = targetY + bob;

      n.bodyMat.opacity = fade * (isSelected ? 0.96 : 0.78);
      if (n.id === 'ai') {
        n.bodyMat.opacity = fade * (isSelected ? 0.44 : 0.25);
        if (!reducedMotion) {
          n.group.rotation.y = elapsed * 0.42;
          n.group.rotation.x = Math.sin(elapsed * 0.35) * 0.14;
        }
      }
      n.edgeMat.opacity = fade * (isSelected ? 1.0 : 0.56);
    });

    this.buses.forEach((bus, i) => {
      bus.mat.opacity = fade * 0.62;
      const u = reducedMotion ? bus.offset : (elapsed * bus.speed + bus.offset) % 1;
      bus.curve.getPointAt(u, _vec);
      _dummy.position.copy(_vec);
      _dummy.scale.setScalar(0.65 + Math.sin(u * Math.PI) * 0.7);
      _dummy.updateMatrix();
      this.pulses.setMatrixAt(i, _dummy.matrix);
    });
    this.pulses.instanceMatrix.needsUpdate = true;
    this.pulseMat.opacity = fade * 0.95;
  }

  public dispose() {
    for (const geo of this.geometries) geo.dispose();
    for (const mat of this.materialsList) mat.dispose();
    for (const tex of this.textures) tex.dispose();
  }
}
