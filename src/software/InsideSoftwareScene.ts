import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as xb from 'xrblocks';
import { PROJECTS } from '../data/portfolioData';

export type SoftwareStationId = 'ui' | 'logic' | 'data' | 'backend' | 'ai';

export interface SoftwareSceneCallbacks {
  onReady?: () => void;
  onStationPick?: (station: SoftwareStationId) => void;
  onWebGLContextLost?: (reason: string) => void;
  onWebGLContextRestored?: () => void;
}

const PALETTE = {
  graphite: 0x0f1114,
  aluminum: 0x1a1e24,
  gunmetal: 0x2a303a,
  titanium: 0xc8cfd8,
  titaniumDark: 0x7c8694,
  orange: 0xff5a1f,
  glass: 0xdbe3ee,
} as const;

interface StationCameraTarget {
  yaw: number;
  pitch: number;
  distance: number;
  lookX: number;
  lookY: number;
  lookZ: number;
}

const STATION_CAMERAS: Record<SoftwareStationId, StationCameraTarget> = {
  ui: { yaw: -0.92, pitch: 0.44, distance: 4.3, lookX: -2.05, lookY: 0.55, lookZ: 0.55 },
  logic: { yaw: -0.58, pitch: 0.42, distance: 5.9, lookX: 0.0, lookY: 0.52, lookZ: 0.0 },
  data: { yaw: 0.42, pitch: 0.46, distance: 4.4, lookX: -0.95, lookY: 0.85, lookZ: -1.75 },
  backend: { yaw: 0.88, pitch: 0.42, distance: 4.7, lookX: 2.05, lookY: 0.62, lookZ: -0.45 },
  ai: { yaw: 0.58, pitch: 0.54, distance: 4.2, lookX: 1.35, lookY: 0.48, lookZ: 1.35 },
};

const STACK_CAMERA: StationCameraTarget = {
  yaw: -0.78,
  pitch: 0.36,
  distance: 5.1,
  lookX: 0,
  lookY: 1.05,
  lookZ: 0,
};

const _vec3 = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _mat4 = new THREE.Matrix4();
const _scale = new THREE.Vector3(1, 1, 1);

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#bcc4cf';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const shade = 172 + Math.floor((Math.sin(y * 0.7) * 0.5 + 0.5) * 26) + (y % 3 === 0 ? -8 : 0);
    ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
    ctx.fillRect(0, y, 256, 1);
  }
  // Subtle micro-scratches
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 42; i++) {
    const ry = (i * 19) % 256;
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(256, ry);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createWireframeUiTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 384);

  ctx.strokeStyle = 'rgba(220,228,238,0.52)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, 476, 348);
  ctx.beginPath();
  ctx.moveTo(18, 62);
  ctx.lineTo(494, 62);
  ctx.moveTo(148, 62);
  ctx.lineTo(148, 366);
  ctx.stroke();

  // Diagonal wireframe cross placeholders (matching architectural studio aesthetic)
  ctx.strokeStyle = 'rgba(220,228,238,0.34)';
  ctx.strokeRect(172, 86, 296, 148);
  ctx.beginPath();
  ctx.moveTo(172, 86);
  ctx.lineTo(468, 234);
  ctx.moveTo(468, 86);
  ctx.lineTo(172, 234);
  ctx.stroke();

  ctx.strokeRect(172, 254, 140, 88);
  ctx.strokeRect(328, 254, 140, 88);
  ctx.strokeStyle = 'rgba(255,90,31,0.75)';
  ctx.fillStyle = 'rgba(255,90,31,0.85)';
  ctx.fillRect(38, 34, 48, 10);
  ctx.strokeRect(38, 92, 84, 18);
  ctx.strokeRect(38, 124, 68, 12);
  ctx.strokeRect(38, 148, 76, 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorGridTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f1114';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(200, 207, 216, 0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(256, 0);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 256);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,0.68)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Experience B — Inside the Software
 * Industrial graphite / brushed titanium / signal-orange (#FF5A1F) 3D diorama.
 * Zero duplicated portfolio cards, zero cyan/purple neon, single XR Blocks lifecycle.
 */
export class InsideSoftwareScene extends xb.Script {
  private readonly callbacks: SoftwareSceneCallbacks;
  private readonly dioramaRoot = new THREE.Group();
  private readonly projectStackRoot = new THREE.Group();
  private readonly stationGroups = new Map<SoftwareStationId, THREE.Group>();
  private readonly pickables: Array<{ obj: THREE.Object3D; station: SoftwareStationId }> = [];
  private readonly pulseCurves: THREE.CatmullRomCurve3[] = [];
  private readonly pulseBeads: THREE.Mesh[] = [];
  private readonly stackBeads: THREE.Mesh[] = [];
  private readonly stackCurves: THREE.CatmullRomCurve3[] = [];
  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly ownedMats: THREE.Material[] = [];
  private readonly ownedTex: THREE.Texture[] = [];

  private stackLayers: THREE.Group[] = [];
  private aiRings: THREE.Mesh[] = [];
  private activeStation: SoftwareStationId = 'logic';
  private activeProjectId: string | null = null;
  private paused = false;
  private time = 0;
  private stackExplode = 0;
  private targetStackExplode = 0;
  private isSoftwareGl = false;
  private pmremEnvTex: THREE.Texture | null = null;

  // Smooth orbital camera controller (no OrbitControls import)
  private camYaw = STATION_CAMERAS.logic.yaw;
  private camPitch = STATION_CAMERAS.logic.pitch;
  private camDist = STATION_CAMERAS.logic.distance;
  private targetYaw = STATION_CAMERAS.logic.yaw;
  private targetPitch = STATION_CAMERAS.logic.pitch;
  private targetDist = STATION_CAMERAS.logic.distance;
  private lookCurrent = new THREE.Vector3(0, 0.52, 0);
  private lookTarget = new THREE.Vector3(0, 0.52, 0);

  private dragging = false;
  private dragMoved = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();

  private canvasEl: HTMLCanvasElement | null = null;
  private readonly onPointerDownBound = (e: PointerEvent) => this.handlePointerDown(e);
  private readonly onPointerMoveBound = (e: PointerEvent) => this.handlePointerMove(e);
  private readonly onPointerUpBound = (e: PointerEvent) => this.handlePointerUp(e);
  private readonly onWheelBound = (e: WheelEvent) => this.handleWheel(e);
  private readonly onContextLostBound = (e: Event) => {
    e.preventDefault();
    this.callbacks.onWebGLContextLost?.('WebGL context lost');
  };
  private readonly onContextRestoredBound = () => {
    this.callbacks.onWebGLContextRestored?.();
  };

  constructor(callbacks: SoftwareSceneCallbacks = {}) {
    super();
    this.callbacks = callbacks;
  }

  init() {
    const renderer = xb.core.renderer as THREE.WebGLRenderer;
    const scene = xb.core.scene;
    const camera = xb.core.camera as THREE.PerspectiveCamera;

    // Detect software WebGL strictly for rendering cost (pixel ratio, shadows, transmission)
    this.isSoftwareGl = (() => {
      try {
        const gl = renderer.getContext();
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const info = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(info);
      } catch {
        return false;
      }
    })();

    scene.background = new THREE.Color(PALETTE.graphite);
    scene.fog = new THREE.FogExp2(PALETTE.graphite, 0.055);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !this.isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Procedural studio reflection environment for crisp brushed titanium specular highlights
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.pmremEnvTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = this.pmremEnvTex;
    pmrem.dispose();

    camera.fov = 38;
    camera.near = 0.1;
    camera.far = 60;
    camera.updateProjectionMatrix();

    // 3-point industrial tungsten/steel lighting rig
    const hemi = new THREE.HemisphereLight(0xc9d4e4, 0x16191f, 0.95);
    this.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1e0, 2.7);
    key.position.set(5.5, 8.5, 5.2);
    if (!this.isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.left = -5.5;
      key.shadow.camera.right = 5.5;
      key.shadow.camera.top = 5.5;
      key.shadow.camera.bottom = -5.5;
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 22;
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.025;
    }
    this.add(key);

    const rim = new THREE.DirectionalLight(0x9fb8db, 1.45);
    rim.position.set(-6.0, 4.2, -5.0);
    this.add(rim);

    const orangeBounce = new THREE.PointLight(PALETTE.orange, 3.4, 9.5, 2);
    orangeBounce.position.set(0.0, 0.65, 0.15);
    this.add(orangeBounce);

    // Calibrated matte graphite studio floor
    const gridTex = this.trackTex(createFloorGridTexture());
    gridTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const floorGeo = this.trackGeo(new THREE.PlaneGeometry(36, 36));
    const floorMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: gridTex,
        roughness: 0.92,
        metalness: 0.1,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      })
    );
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    this.add(floor);

    this.buildSharedDiorama();
    this.buildProjectStack();

    this.add(this.dioramaRoot);
    this.projectStackRoot.visible = false;
    this.add(this.projectStackRoot);

    this.canvasEl = renderer.domElement ?? null;
    if (this.canvasEl) {
      this.canvasEl.addEventListener('pointerdown', this.onPointerDownBound);
      this.canvasEl.addEventListener('wheel', this.onWheelBound, { passive: false });
      this.canvasEl.addEventListener('webglcontextlost', this.onContextLostBound);
      this.canvasEl.addEventListener('webglcontextrestored', this.onContextRestoredBound);
    }
    window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
    window.addEventListener('pointerup', this.onPointerUpBound, { passive: true });

    this.updateCameraTransform(1);
    this.callbacks.onReady?.();
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.ownedGeos.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.ownedMats.push(m);
    return m;
  }

  private trackTex<T extends THREE.Texture>(t: T): T {
    this.ownedTex.push(t);
    return t;
  }

  private buildSharedDiorama() {
    const renderer = xb.core.renderer as THREE.WebGLRenderer;
    const brushedTex = this.trackTex(createBrushedMetalTexture());
    brushedTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const uiTex = this.trackTex(createWireframeUiTexture());
    uiTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const shadowTex = this.trackTex(createContactShadowTexture());

    const titaniumMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: PALETTE.titanium,
        map: brushedTex,
        metalness: 0.92,
        roughness: 0.28,
        clearcoat: 0.25,
        clearcoatRoughness: 0.35,
      })
    );
    const aluminumMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.aluminum,
        metalness: 0.72,
        roughness: 0.56,
      })
    );
    const gunmetalMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.gunmetal,
        metalness: 0.8,
        roughness: 0.42,
      })
    );
    const orangeGlowMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.orange,
        emissive: PALETTE.orange,
        emissiveIntensity: 1.85,
        roughness: 0.2,
        metalness: 0.1,
      })
    );
    const glassMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: PALETTE.glass,
        metalness: 0.08,
        roughness: 0.18,
        transparent: true,
        opacity: this.isSoftwareGl ? 0.36 : 0.48,
        transmission: this.isSoftwareGl ? 0 : 0.55,
        thickness: 0.24,
        ior: 1.48,
        depthWrite: false,
      })
    );
    const shadowMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      })
    );
    const shadowGeo = this.trackGeo(new THREE.PlaneGeometry(2.2, 2.2));
    const addShadow = (parent: THREE.Group, scale: number, x = 0, z = 0) => {
      const m = new THREE.Mesh(shadowGeo, shadowMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.005, z);
      m.scale.setScalar(scale);
      parent.add(m);
    };

    // --- 01 UI PLANE (left foreground frosted architectural slab) ---
    const uiGroup = new THREE.Group();
    uiGroup.position.set(-2.15, 0, 0.62);
    addShadow(uiGroup, 1.05);
    const uiSlab = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.72, 0.06, 1.3)), glassMat);
    uiSlab.position.y = 0.42;
    uiSlab.rotation.y = 0.12;
    uiGroup.add(uiSlab);
    const uiWire = new THREE.Mesh(
      this.trackGeo(new THREE.PlaneGeometry(1.62, 1.2)),
      this.trackMat(
        new THREE.MeshBasicMaterial({ map: uiTex, transparent: true, opacity: 0.9, depthWrite: false })
      )
    );
    uiWire.rotation.x = -Math.PI / 2;
    uiWire.rotation.z = -0.12;
    uiWire.position.y = 0.46;
    uiGroup.add(uiWire);
    const uiRim = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(1.76, 0.025, 0.04)),
      orangeGlowMat
    );
    uiRim.position.set(0, 0.42, 0.64);
    uiRim.rotation.y = 0.12;
    uiGroup.add(uiRim);
    const uiFoot = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(0.42, 0.08, 0.42)),
      aluminumMat
    );
    uiFoot.position.y = 0.04;
    uiGroup.add(uiFoot);
    this.registerStation('ui', uiGroup);

    // --- 02 LOGIC CORE (center machined brushed titanium chassis) ---
    const logicGroup = new THREE.Group();
    logicGroup.position.set(0, 0, 0);
    addShadow(logicGroup, 1.12);
    const coreChassis = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(1.18, 1.06, 1.18)),
      titaniumMat
    );
    coreChassis.position.y = 0.56;
    coreChassis.castShadow = !this.isSoftwareGl;
    coreChassis.receiveShadow = true;
    logicGroup.add(coreChassis);

    const coreCap = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(1.06, 0.08, 1.06)),
      gunmetalMat
    );
    coreCap.position.y = 1.12;
    logicGroup.add(coreCap);

    // Recessed signal-orange logic bus grooves
    const grooveGeoX = this.trackGeo(new THREE.BoxGeometry(1.21, 0.04, 0.44));
    const grooveGeoZ = this.trackGeo(new THREE.BoxGeometry(0.44, 0.04, 1.21));
    const grooveX = new THREE.Mesh(grooveGeoX, orangeGlowMat);
    grooveX.position.y = 0.56;
    const grooveZ = new THREE.Mesh(grooveGeoZ, orangeGlowMat);
    grooveZ.position.y = 0.56;
    logicGroup.add(grooveX, grooveZ);

    // Machined corner cooling slats on top
    const louverGeo = this.trackGeo(new THREE.BoxGeometry(0.68, 0.035, 0.05));
    for (let i = -2; i <= 2; i++) {
      const slat = new THREE.Mesh(louverGeo, titaniumMat);
      slat.position.set(0, 1.16, i * 0.14);
      logicGroup.add(slat);
    }
    // Anodized plinth base
    const coreBase = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(1.32, 0.08, 1.32)),
      aluminumMat
    );
    coreBase.position.y = 0.04;
    logicGroup.add(coreBase);
    this.registerStation('logic', logicGroup);

    // --- 03 DATA LATTICE (upper rear titanium wireframe node cube) ---
    const dataGroup = new THREE.Group();
    dataGroup.position.set(-0.98, 0, -1.85);
    addShadow(dataGroup, 0.92);
    const latticeEdges = new THREE.LineSegments(
      this.trackGeo(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.95, 0.95, 0.95))),
      this.trackMat(new THREE.LineBasicMaterial({ color: PALETTE.titanium, transparent: true, opacity: 0.72 }))
    );
    latticeEdges.position.y = 0.76;
    dataGroup.add(latticeEdges);

    const innerCross = new THREE.LineSegments(
      this.trackGeo(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.46, 0))),
      this.trackMat(new THREE.LineBasicMaterial({ color: PALETTE.orange, transparent: true, opacity: 0.68 }))
    );
    innerCross.position.y = 0.76;
    dataGroup.add(innerCross);

    // Instanced titanium lattice vertex nodes
    const nodeGeo = this.trackGeo(new THREE.SphereGeometry(0.055, 14, 14));
    const nodeInst = new THREE.InstancedMesh(nodeGeo, titaniumMat, 27);
    let idx = 0;
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          _vec3.set(x * 0.45, 0.76 + y * 0.45, z * 0.45);
          _quat.identity();
          _mat4.compose(_vec3, _quat, _scale);
          nodeInst.setMatrixAt(idx++, _mat4);
        }
      }
    }
    nodeInst.instanceMatrix.needsUpdate = true;
    nodeInst.computeBoundingSphere();
    dataGroup.add(nodeInst);
    this.registerStation('data', dataGroup);

    // --- 04 BACKEND MONOLITH (right mid-ground stacked server blades with cooling fins) ---
    const backendGroup = new THREE.Group();
    backendGroup.position.set(2.15, 0, -0.5);
    addShadow(backendGroup, 1.15);
    const bladeGeo = this.trackGeo(new THREE.BoxGeometry(1.48, 0.34, 1.24));
    const finGeo = this.trackGeo(new THREE.BoxGeometry(1.52, 0.03, 0.04));
    for (let b = 0; b < 3; b++) {
      const y = 0.2 + b * 0.4;
      const blade = new THREE.Mesh(bladeGeo, b === 1 ? gunmetalMat : aluminumMat);
      blade.position.y = y;
      blade.castShadow = !this.isSoftwareGl;
      blade.receiveShadow = true;
      backendGroup.add(blade);
      for (let f = -3; f <= 3; f++) {
        const fin = new THREE.Mesh(finGeo, titaniumMat);
        fin.position.set(0, y + 0.175, f * 0.16);
        backendGroup.add(fin);
      }
      const strip = new THREE.Mesh(
        this.trackGeo(new THREE.BoxGeometry(0.03, 0.04, 0.85)),
        orangeGlowMat
      );
      strip.position.set(-0.75, y, 0);
      backendGroup.add(strip);
    }
    this.registerStation('backend', backendGroup);

    // --- 05 AI / ML CLUSTER (right foreground concentric machined titanium rings) ---
    const aiGroup = new THREE.Group();
    aiGroup.position.set(1.32, 0, 1.38);
    addShadow(aiGroup, 0.96);
    const ringRadii = [0.68, 0.5, 0.32];
    ringRadii.forEach((r, i) => {
      const ring = new THREE.Mesh(
        this.trackGeo(new THREE.TorusGeometry(r, 0.055, 16, 48)),
        i === 1 ? gunmetalMat : titaniumMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.28 + i * 0.06;
      ring.castShadow = !this.isSoftwareGl;
      aiGroup.add(ring);
      this.aiRings.push(ring);
    });
    const aiCore = new THREE.Mesh(
      this.trackGeo(new THREE.SphereGeometry(0.11, 20, 20)),
      orangeGlowMat
    );
    aiCore.position.y = 0.36;
    aiGroup.add(aiCore);
    this.registerStation('ai', aiGroup);

    // --- Signal-Orange (#FF5A1F) Architectural Fiber Conduits ---
    const paths: THREE.Vector3[][] = [
      [
        new THREE.Vector3(-1.32, 0.42, 0.45),
        new THREE.Vector3(-0.98, 0.24, 0.26),
        new THREE.Vector3(-0.59, 0.56, 0.05),
      ],
      [
        new THREE.Vector3(-0.98, 0.32, -1.35),
        new THREE.Vector3(-0.54, 0.14, -0.96),
        new THREE.Vector3(-0.1, 0.56, -0.59),
      ],
      [
        new THREE.Vector3(0.59, 0.56, -0.1),
        new THREE.Vector3(1.12, 0.2, -0.28),
        new THREE.Vector3(1.42, 0.58, -0.45),
      ],
      [
        new THREE.Vector3(0.45, 0.56, 0.46),
        new THREE.Vector3(0.84, 0.22, 0.92),
        new THREE.Vector3(1.12, 0.32, 1.24),
      ],
    ];

    const conduitMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.orange,
        emissive: PALETTE.orange,
        emissiveIntensity: 0.72,
        roughness: 0.25,
        metalness: 0.25,
      })
    );
    const beadGeo = this.trackGeo(new THREE.SphereGeometry(0.045, 10, 10));

    paths.forEach((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      this.pulseCurves.push(curve);
      const tubeGeo = this.trackGeo(new THREE.TubeGeometry(curve, 32, 0.017, 8, false));
      const tube = new THREE.Mesh(tubeGeo, conduitMat);
      this.dioramaRoot.add(tube);

      const bead = new THREE.Mesh(beadGeo, orangeGlowMat);
      this.dioramaRoot.add(bead);
      this.pulseBeads.push(bead);
    });
  }

  private buildProjectStack() {
    const renderer = xb.core.renderer as THREE.WebGLRenderer;
    const brushedTex = this.trackTex(createBrushedMetalTexture());
    brushedTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const uiTex = this.trackTex(createWireframeUiTexture());
    uiTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    const glassMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: PALETTE.glass,
        metalness: 0.1,
        roughness: 0.18,
        transparent: true,
        opacity: this.isSoftwareGl ? 0.4 : 0.52,
        transmission: this.isSoftwareGl ? 0 : 0.58,
        thickness: 0.22,
        ior: 1.5,
        depthWrite: false,
      })
    );
    const titaniumMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: PALETTE.titanium,
        map: brushedTex,
        metalness: 0.94,
        roughness: 0.26,
      })
    );
    const aluminumMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.aluminum,
        metalness: 0.72,
        roughness: 0.54,
      })
    );
    const orangeMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.orange,
        emissive: PALETTE.orange,
        emissiveIntensity: 1.9,
        roughness: 0.2,
      })
    );

    // Layer 0 (Bottom): Matte Graphite State & Media Plinth
    const l0 = new THREE.Group();
    const base1 = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(1.75, 0.22, 1.75)),
      aluminumMat
    );
    const base2 = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(1.38, 0.12, 1.38)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: PALETTE.gunmetal, metalness: 0.75, roughness: 0.4 }))
    );
    base2.position.y = 0.17;
    l0.add(base1, base2);

    // Layer 1 (Middle): Machined Brushed Titanium Logic / Sync Core
    const l1 = new THREE.Group();
    const core = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(1.08, 0.92, 1.08)),
      titaniumMat
    );
    const channelA = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(1.11, 0.11, 0.72)),
      orangeMat
    );
    channelA.position.y = 0.16;
    const channelB = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(0.11, 0.95, 0.58)),
      orangeMat
    );
    l1.add(core, channelA, channelB);

    // Layer 2 (Top): Dual Frosted Glass UI Plane
    const l2 = new THREE.Group();
    const uiA = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.56, 0.045, 1.56)), glassMat);
    const uiB = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.56, 0.045, 1.56)), glassMat);
    uiB.position.y = -0.14;
    const uiWire = new THREE.Mesh(
      this.trackGeo(new THREE.PlaneGeometry(1.42, 1.42)),
      this.trackMat(new THREE.MeshBasicMaterial({ map: uiTex, transparent: true, opacity: 0.85, depthWrite: false }))
    );
    uiWire.rotation.x = -Math.PI / 2;
    uiWire.position.y = 0.028;
    l2.add(uiA, uiB, uiWire);

    this.stackLayers = [l0, l1, l2];
    this.projectStackRoot.add(l0, l1, l2);

    // Vertical glowing signal-orange data conduits connecting exploded layers
    [-0.1, 0, 0.1].forEach((off) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(off, 0.25, 0),
        new THREE.Vector3(off, 1.1, 0),
        new THREE.Vector3(off, 2.05, 0),
      ]);
      this.stackCurves.push(curve);
      const tube = new THREE.Mesh(
        this.trackGeo(new THREE.TubeGeometry(curve, 16, 0.016, 6, false)),
        orangeMat
      );
      this.projectStackRoot.add(tube);

      const bead = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.045, 10, 10)), orangeMat);
      this.projectStackRoot.add(bead);
      this.stackBeads.push(bead);
    });
  }

  private registerStation(station: SoftwareStationId, group: THREE.Group) {
    this.stationGroups.set(station, group);
    this.dioramaRoot.add(group);
    this.pickables.push({ obj: group, station });
  }

  public setStation(station: SoftwareStationId) {
    this.activeStation = station;
    this.activeProjectId = null;
    this.dioramaRoot.visible = true;
    this.projectStackRoot.visible = false;
    this.targetStackExplode = 0;

    const target = STATION_CAMERAS[station];
    this.targetYaw = target.yaw;
    this.targetPitch = target.pitch;
    this.targetDist = target.distance;
    this.lookTarget.set(target.lookX, target.lookY, target.lookZ);
  }

  public inspectProject(projectId: string | null) {
    if (!projectId || !PROJECTS.some((p) => p.id === projectId)) {
      this.setStation(this.activeStation);
      return;
    }
    this.activeProjectId = projectId;
    this.dioramaRoot.visible = false;
    this.projectStackRoot.visible = true;
    this.targetStackExplode = 1;
    this.targetYaw = STACK_CAMERA.yaw;
    this.targetPitch = STACK_CAMERA.pitch;
    this.targetDist = STACK_CAMERA.distance;
    this.lookTarget.set(STACK_CAMERA.lookX, STACK_CAMERA.lookY, STACK_CAMERA.lookZ);
  }

  public setPaused(paused: boolean) {
    this.paused = paused;
  }

  private handlePointerDown(e: PointerEvent) {
    if (this.paused || e.button !== 0) return;
    this.dragging = true;
    this.dragMoved = false;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  }

  private handlePointerMove(e: PointerEvent) {
    if (!this.dragging || this.paused) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    if (Math.hypot(dx, dy) > 2) this.dragMoved = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    this.targetYaw -= dx * 0.0065;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dy * 0.0055, 0.16, 1.18);
  }

  private handlePointerUp(e: PointerEvent) {
    if (!this.dragging) return;
    const wasClick = !this.dragMoved;
    this.dragging = false;
    if (!wasClick || this.activeProjectId || !this.canvasEl) return;

    const rect = this.canvasEl.getBoundingClientRect();
    this.pointerNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(this.pointerNdc, xb.core.camera);
    for (const entry of this.pickables) {
      if (this.raycaster.intersectObject(entry.obj, true).length > 0) {
        this.setStation(entry.station);
        this.callbacks.onStationPick?.(entry.station);
        break;
      }
    }
  }

  private handleWheel(e: WheelEvent) {
    if (this.paused) return;
    e.preventDefault();
    this.targetDist = THREE.MathUtils.clamp(this.targetDist + e.deltaY * 0.0038, 2.8, 9.5);
  }

  private updateCameraTransform(alpha: number) {
    this.camYaw = THREE.MathUtils.lerp(this.camYaw, this.targetYaw, alpha);
    this.camPitch = THREE.MathUtils.lerp(this.camPitch, this.targetPitch, alpha);
    this.camDist = THREE.MathUtils.lerp(this.camDist, this.targetDist, alpha);
    this.lookCurrent.lerp(this.lookTarget, alpha);

    // A portrait viewport has less horizontal field of view. Pull back
    // without changing the user's orbit/zoom target or the shared scene scale.
    const camera = xb.core.camera as THREE.PerspectiveCamera;
    const aspect = Number.isFinite(camera.aspect) && camera.aspect > 0 ? camera.aspect : 1;
    const portrait = THREE.MathUtils.clamp(1 - aspect, 0, 0.65);
    const framedDistance = this.camDist * (1 + portrait * 0.95);
    const centerY = this.lookCurrent.y - portrait * 0.38;
    const cosP = Math.cos(this.camPitch);
    const sinP = Math.sin(this.camPitch);
    const cx = this.lookCurrent.x + Math.sin(this.camYaw) * cosP * framedDistance;
    const cy = centerY + sinP * framedDistance;
    const cz = this.lookCurrent.z + Math.cos(this.camYaw) * cosP * framedDistance;

    camera.position.set(cx, cy, cz);
    camera.lookAt(this.lookCurrent.x, centerY, this.lookCurrent.z);
  }

  update() {
    if (this.paused) return;
    const delta = Math.min(xb.core.timer.getDelta(), 0.05);
    this.time += delta;

    // Gentle living conduit signal pulses (zero per-frame allocations)
    for (let i = 0; i < this.pulseBeads.length; i++) {
      const t = (this.time * 0.38 + i * 0.27) % 1;
      this.pulseCurves[i].getPointAt(t, _vec3);
      this.pulseBeads[i].position.copy(_vec3);
    }

    // Subtle concentric rotation on AI / ML sculpture rings
    for (let i = 0; i < this.aiRings.length; i++) {
      this.aiRings[i].rotation.z = this.time * (0.22 + i * 0.14) * (i % 2 === 0 ? 1 : -1);
    }

    // Smooth exploded project stack animation
    if (this.projectStackRoot.visible) {
      this.stackExplode = THREE.MathUtils.damp(this.stackExplode, this.targetStackExplode, 5.5, delta);
      this.stackLayers[0].position.y = 0.12;
      this.stackLayers[1].position.y = 0.56 + this.stackExplode * 0.56;
      this.stackLayers[2].position.y = 1.0 + this.stackExplode * 1.15;
      this.projectStackRoot.rotation.y = this.time * 0.08;

      for (let i = 0; i < this.stackBeads.length; i++) {
        const t = (this.time * 0.55 + i * 0.33) % 1;
        this.stackCurves[i].getPointAt(t, _vec3);
        this.stackBeads[i].position.copy(_vec3);
      }
    }

    const alpha = 1 - Math.exp(-6.5 * delta);
    this.updateCameraTransform(alpha);
  }

  dispose() {
    if (this.canvasEl) {
      this.canvasEl.removeEventListener('pointerdown', this.onPointerDownBound);
      this.canvasEl.removeEventListener('wheel', this.onWheelBound);
      this.canvasEl.removeEventListener('webglcontextlost', this.onContextLostBound);
      this.canvasEl.removeEventListener('webglcontextrestored', this.onContextRestoredBound);
    }
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    this.ownedGeos.forEach((g) => g.dispose());
    this.ownedMats.forEach((m) => m.dispose());
    this.ownedTex.forEach((t) => t.dispose());
    this.pmremEnvTex?.dispose();
  }
}
