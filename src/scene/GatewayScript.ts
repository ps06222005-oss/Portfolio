import * as THREE from 'three';
import * as xb from 'xrblocks';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type {
  CameraPreset,
  ExperienceMode,
  QualityMode,
  TechnicalModuleId,
  ThemeMode,
  TimelineSnapshot,
  WorkspaceModuleId,
  WorkspaceView,
} from '../types';
import { ApplicationUniverse } from './ApplicationUniverse';
import { CinematicTimeline } from './CinematicTimeline';
import { CreativeWorld } from './CreativeWorld';
import { DeveloperWorkspace } from './DeveloperWorkspace';
import { createGatewayMaterials, type GatewayMaterialSet } from './GatewayMaterials';
import { IntelligenceCore } from './IntelligenceCore';
import { ProcessorCore } from './ProcessorCore';
import { SoftwareArchitecture } from './SoftwareArchitecture';
import { TechnicalWorld } from './TechnicalWorld';
import { WorldsMerge } from './WorldsMerge';

export interface GatewayScriptCallbacks {
  onReady?: () => void;
  onCoreClicked?: (explodeAmount: number) => void;
  onAppProjectPick?: (projectId: string) => void;
  onWebGLContextLost?: (reason: string) => void;
  onWebGLContextRestored?: () => void;
  onTimelineUpdate?: (snapshot: TimelineSnapshot) => void;
  onFrame?: (delta: number) => void;
}

interface CoreInspectionPreset {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
}

interface WorkspaceCameraRig {
  camPos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
}

const CORE_PRESETS: Record<CameraPreset, CoreInspectionPreset> = {
  gateway: { x: 0.0, y: -0.04, z: -3.55, rotX: 0.4, rotY: -0.62, rotZ: 0.02, scale: 0.96 },
  exploded: { x: 0.0, y: -0.14, z: -3.72, rotX: 0.28, rotY: -0.58, rotZ: 0.0, scale: 1.02 },
  die: { x: 0.0, y: 0.0, z: -2.92, rotX: 0.94, rotY: -0.16, rotZ: 0.0, scale: 1.0 },
  angle: { x: 0.0, y: -0.08, z: -3.55, rotX: 0.36, rotY: 0.72, rotZ: -0.02, scale: 0.96 },
};

// Stage-world anchor positions separated in Z/X so transitions feel spatially continuous
const WORKSPACE_ORIGIN = new THREE.Vector3(0, 0, -9.65);
const CREATIVE_ORIGIN = new THREE.Vector3(-12.5, 0, -9.65);
const TECHNICAL_ORIGIN = new THREE.Vector3(12.5, 0, -9.65);
const MERGE_ORIGIN = new THREE.Vector3(0, 0, -17.5);
const APPS_ORIGIN = new THREE.Vector3(0, 0, -25.0);
const INTELLIGENCE_ORIGIN = new THREE.Vector3(11.0, 0, -18.5);

const WORKSPACE_CAMERAS: Record<WorkspaceView, WorkspaceCameraRig> = {
  overview: {
    camPos: new THREE.Vector3(0, 0.36, -5.65),
    target: new THREE.Vector3(0, 0.06, -9.65),
    fov: 35,
  },
  creative: {
    camPos: new THREE.Vector3(-12.5, 0.28, -4.6),
    target: new THREE.Vector3(-12.5, 0.02, -9.65),
    fov: 36,
  },
  technical: {
    camPos: new THREE.Vector3(15.2, 1.35, -4.85),
    target: new THREE.Vector3(12.5, -0.06, -9.65),
    fov: 36,
  },
  merge: {
    camPos: new THREE.Vector3(0.45, 0.42, -12.6),
    target: new THREE.Vector3(0, 0.04, -17.5),
    fov: 36,
  },
  applications: {
    camPos: new THREE.Vector3(0, 0.35, -20.1),
    target: new THREE.Vector3(0, 0.06, -25.0),
    fov: 36,
  },
  intelligence: {
    camPos: new THREE.Vector3(11.0, 0.22, -13.9),
    target: new THREE.Vector3(11.0, 0.0, -18.5),
    fov: 34,
  },
  capabilities: {
    camPos: new THREE.Vector3(1.42, 0.28, -6.55),
    target: new THREE.Vector3(1.55, 0.06, -9.55),
    fov: 32,
  },
  journey: {
    camPos: new THREE.Vector3(0, 0.34, -6.65),
    target: new THREE.Vector3(0, 0.14, -9.9),
    fov: 32,
  },
  contact: {
    camPos: new THREE.Vector3(-1.35, 0.24, -6.6),
    target: new THREE.Vector3(-1.55, 0.06, -9.55),
    fov: 32,
  },
};

const _coreCamPos = new THREE.Vector3(0, 0, 0);
const _coreCamQuat = new THREE.Quaternion();
const _coreTarget = new THREE.Vector3(0, -0.06, -3.55);
const _wsCamQuat = new THREE.Quaternion();
const _tmpPos = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();
const _tmpMat = new THREE.Matrix4();
const _up = new THREE.Vector3(0, 1, 0);

/**
 * Primary XR Blocks scene script orchestrating Phase 2 cinematic scroll journey
 * AND Phase 3 interactive Developer OS + lazy-created Two Worlds spatial rooms.
 */
export class GatewayScript extends xb.Script {
  private readonly timeline = new CinematicTimeline();
  private materials?: GatewayMaterialSet;
  private core?: ProcessorCore;
  private architecture?: SoftwareArchitecture;
  private workspace?: DeveloperWorkspace;

  // Lazy-created Phase 3 environments (zero upfront boot cost on initial landing)
  private creativeWorld?: CreativeWorld;
  private technicalWorld?: TechnicalWorld;
  private worldsMerge?: WorldsMerge;
  private appUniverse?: ApplicationUniverse;
  private intelligenceCore?: IntelligenceCore;

  private envRT?: THREE.WebGLRenderTarget;
  private hemiLight?: THREE.HemisphereLight;
  private keyLight?: THREE.DirectionalLight;
  private copperRim?: THREE.PointLight;
  private cyanRim?: THREE.PointLight;
  private violetRim?: THREE.PointLight;
  private archLight?: THREE.PointLight;

  private theme: ThemeMode = 'dark';
  private mode: ExperienceMode = 'portfolio';
  private workspaceView: WorkspaceView = 'overview';
  private quality: QualityMode = 'auto';
  private cameraPreset: CameraPreset = 'gateway';
  private scrollProgress = 0;
  private smoothedProgress = 0;
  private manualExplode = 0.65;
  private reducedMotion = false;
  private inXRSession = false;
  private isLowEndDevice = false;
  private isSoftwareGl = false;
  private pageHidden = false;
  private paused = false;
  private maxAniso = 4;

  // Interactive fade weights per Phase 3 world room
  private fadeWorkspace = 0;
  private fadeCreative = 0;
  private fadeTechnical = 0;
  private fadeMerge = 0;
  private fadeApps = 0;
  private fadeIntelligence = 0;

  // Interactive cursor / orbit drag state
  private pointerX = 0;
  private pointerY = 0;
  private dragRotX = 0;
  private dragRotY = 0;
  private isDragging = false;
  private lastDragX = 0;
  private lastDragY = 0;
  private viewportWidth = 1440;
  private elapsed = 0;
  private introAssembly = 0;

  // Emit throttling so DOM updates only happen when meaningful state changes
  private lastEmittedStage = '';
  private lastEmittedWord = -1;
  private lastEmittedLayer = -2;
  private lastEmittedProgress = -1;

  private callbacks: GatewayScriptCallbacks;

  private readonly onPointerMoveBound = (e: PointerEvent) => this.handlePointerMove(e);
  private readonly onPointerDownBound = (e: PointerEvent) => this.handlePointerDown(e);
  private readonly onPointerUpBound = () => this.handlePointerUp();
  private readonly onResizeBound = () => this.handleResize();
  private readonly onVisibilityBound = () => {
    this.pageHidden = document.hidden;
  };
  private readonly onContextLostBound = (e: Event) => this.handleContextLost(e);
  private readonly onContextRestoredBound = () => this.handleContextRestored();

  constructor(callbacks: GatewayScriptCallbacks = {}) {
    super();
    this.callbacks = callbacks;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (this.reducedMotion) {
      this.introAssembly = 1;
    }

    const nav =
      typeof navigator !== 'undefined'
        ? (navigator as Navigator & { deviceMemory?: number })
        : undefined;
    const cores = nav?.hardwareConcurrency ?? 8;
    const mem = nav?.deviceMemory ?? 8;
    this.isLowEndDevice = cores <= 4 || mem <= 4;
  }

  init() {
    this.viewportWidth = window.innerWidth;

    const renderer = xb.core.renderer as THREE.WebGLRenderer;
    if (renderer && typeof renderer.capabilities?.getMaxAnisotropy === 'function') {
      this.isSoftwareGl = this.detectSoftwareWebGL(renderer);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.setClearColor(0x000000, 0);
      this.applyQualityPixelRatio(renderer);

      const pmrem = new THREE.PMREMGenerator(renderer);
      this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      xb.scene.environment = this.envRT.texture;
      pmrem.dispose();

      renderer.domElement.addEventListener('webglcontextlost', this.onContextLostBound);
      renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestoredBound);
    }

    const cam = xb.core.camera as THREE.PerspectiveCamera;
    if (cam && cam.isPerspectiveCamera) {
      cam.fov = this.viewportWidth < 768 ? 42 : 34;
      cam.near = 0.05;
      cam.far = 120;
      cam.position.set(0, 0, 0);
      cam.rotation.set(0, 0, 0);
      cam.updateProjectionMatrix();
    }

    xb.scene.background = null;
    xb.scene.fog = null;

    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e1b18, 1.35);
    this.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff6ea, 2.8);
    this.keyLight.position.set(2.8, 4.4, 3.2);
    this.add(this.keyLight);

    this.copperRim = new THREE.PointLight(0xf59e0b, 3.4, 18, 1.3);
    this.copperRim.position.set(2.6, 0.2, -2.1);
    this.add(this.copperRim);

    this.cyanRim = new THREE.PointLight(0x22d3ee, 5.2, 22, 1.3);
    this.cyanRim.position.set(-1.5, 1.4, -2.4);
    this.add(this.cyanRim);

    this.violetRim = new THREE.PointLight(0xa855f7, 3.8, 22, 1.3);
    this.violetRim.position.set(1.8, -1.3, -4.6);
    this.add(this.violetRim);

    this.archLight = new THREE.PointLight(0x38bdf8, 0, 26, 1.25);
    this.archLight.position.set(0, 2.2, -7.2);
    this.add(this.archLight);

    this.maxAniso =
      renderer && typeof renderer.capabilities?.getMaxAnisotropy === 'function'
        ? Math.min(renderer.capabilities.getMaxAnisotropy(), this.isLowEndDevice ? 4 : 8)
        : 4;

    this.materials = createGatewayMaterials(this.maxAniso, this.theme);
    this.core = new ProcessorCore(this.materials);
    const initialPose = this.timeline.evaluate(
      this.scrollProgress,
      this.viewportWidth,
      this.introAssembly
    );
    this.core.position.copy(initialPose.procPos);
    this.core.rotation.set(initialPose.procRotX, initialPose.procRotY, initialPose.procRotZ);
    this.core.scale.setScalar(initialPose.procScale);
    this.add(this.core);

    this.architecture = new SoftwareArchitecture(this.maxAniso, this.theme);
    this.architecture.position.set(0, 0.08, -7.9);
    this.add(this.architecture);

    this.workspace = new DeveloperWorkspace(this.maxAniso, this.theme);
    this.workspace.position.copy(WORKSPACE_ORIGIN);
    this.add(this.workspace);

    this.applyThemeToLights();

    if (renderer && cam && !this.isSoftwareGl && typeof renderer.compile === 'function') {
      try {
        renderer.compile(xb.scene, cam);
      } catch {
        // Non-fatal; shaders compile lazily if rejected
      }
    }

    window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
    window.addEventListener('pointerdown', this.onPointerDownBound, { passive: true });
    window.addEventListener('pointerup', this.onPointerUpBound, { passive: true });
    window.addEventListener('resize', this.onResizeBound, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibilityBound);

    this.callbacks.onReady?.();
    this.emitTimelineSnapshot(true);
  }

  private isLiteMode(): boolean {
    return this.isSoftwareGl || this.quality === 'low' || (this.quality === 'auto' && this.isLowEndDevice);
  }

  private ensureWorld(view: WorkspaceView) {
    if (view === 'creative' && !this.creativeWorld) {
      this.creativeWorld = new CreativeWorld(this.isLiteMode() ? Math.min(this.maxAniso, 2) : this.maxAniso, this.isLiteMode());
      this.creativeWorld.position.copy(CREATIVE_ORIGIN);
      this.add(this.creativeWorld);
    } else if (view === 'technical' && !this.technicalWorld) {
      this.technicalWorld = new TechnicalWorld(this.maxAniso);
      this.technicalWorld.position.copy(TECHNICAL_ORIGIN);
      this.add(this.technicalWorld);
    } else if (view === 'merge' && !this.worldsMerge) {
      this.worldsMerge = new WorldsMerge(this.maxAniso);
      this.worldsMerge.position.copy(MERGE_ORIGIN);
      this.add(this.worldsMerge);
    } else if (view === 'applications' && !this.appUniverse) {
      this.appUniverse = new ApplicationUniverse(this.maxAniso);
      this.appUniverse.position.copy(APPS_ORIGIN);
      this.add(this.appUniverse);
    } else if (view === 'intelligence' && !this.intelligenceCore) {
      this.intelligenceCore = new IntelligenceCore();
      this.intelligenceCore.position.copy(INTELLIGENCE_ORIGIN);
      this.add(this.intelligenceCore);
    }
  }

  private detectSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
    try {
      const gl = renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
        String(gl.getParameter(param))
      );
    } catch {
      return false;
    }
  }

  private applyQualityPixelRatio(renderer: THREE.WebGLRenderer) {
    if (this.isSoftwareGl || this.quality === 'low') {
      renderer.setPixelRatio(1);
      return;
    }
    const dpr = window.devicePixelRatio || 1;
    if (this.quality === 'high') {
      renderer.setPixelRatio(Math.min(dpr, 2));
    } else if (this.isLowEndDevice || this.viewportWidth < 768) {
      renderer.setPixelRatio(Math.min(dpr, 1.25));
    } else {
      renderer.setPixelRatio(Math.min(dpr, 1.5));
    }
  }

  private applyThemeToLights() {
    const isLight = this.theme === 'light';

    if (this.hemiLight) {
      this.hemiLight.color.setHex(isLight ? 0xffffff : 0xdbeafe);
      this.hemiLight.groundColor.setHex(isLight ? 0xd8d3c8 : 0x1e1b18);
      this.hemiLight.intensity = isLight ? 2.2 : 1.35;
    }
    if (this.keyLight) {
      this.keyLight.color.setHex(isLight ? 0xffffff : 0xfff6ea);
      this.keyLight.intensity = isLight ? 2.7 : 2.8;
    }
    if (this.copperRim) {
      this.copperRim.color.setHex(isLight ? 0xd97706 : 0xf59e0b);
      this.copperRim.intensity = isLight ? 1.8 : 3.4;
    }
    if (this.cyanRim) {
      this.cyanRim.color.setHex(isLight ? 0x2b50d8 : 0x22d3ee);
      this.cyanRim.intensity = isLight ? 2.1 : 5.2;
    }
    if (this.violetRim) {
      this.violetRim.color.setHex(isLight ? 0x64748b : 0xa855f7);
      this.violetRim.intensity = isLight ? 1.5 : 3.8;
    }

    this.materials?.applyTheme(this.theme);
    this.architecture?.applyTheme(this.theme);
    this.workspace?.applyTheme(this.theme);
  }

  public setTheme(theme: ThemeMode) {
    this.theme = theme;
    this.applyThemeToLights();
  }

  public setMode(mode: ExperienceMode) {
    this.mode = mode;
    if (mode !== 'core') {
      this.dragRotX = 0;
      this.dragRotY = 0;
    }
    if (mode === 'workspace') {
      this.ensureWorld(this.workspaceView);
    }
  }

  public setWorkspaceView(view: WorkspaceView) {
    this.workspaceView = view;
    this.ensureWorld(view);
    if (view === 'creative') {
      this.creativeWorld?.replayAssembly();
    } else if (view === 'merge') {
      this.worldsMerge?.replay();
    }
  }

  public setCreativeAssembly(target: number) {
    this.ensureWorld('creative');
    this.creativeWorld?.setAssemblyTarget(target);
  }

  public replayCreativeAssembly() {
    this.ensureWorld('creative');
    this.creativeWorld?.replayAssembly();
  }

  public setTechnicalModule(moduleId: TechnicalModuleId | null) {
    this.ensureWorld('technical');
    this.technicalWorld?.setActiveModule(moduleId);
  }

  public setTechnicalExploded(exploded: boolean) {
    this.ensureWorld('technical');
    this.technicalWorld?.setExploded(exploded);
  }

  public replayWorldsMerge() {
    this.ensureWorld('merge');
    this.worldsMerge?.replay();
  }

  public setSelectedAppDevice(id: string | null) {
    this.ensureWorld('applications');
    this.appUniverse?.setSelectedDevice(id);
  }

  public setPaused(paused: boolean) {
    this.paused = paused;
    if (!paused) {
      this.emitTimelineSnapshot(true);
    }
  }

  public setQuality(quality: QualityMode) {
    this.quality = quality;
    const renderer = xb.core?.renderer as THREE.WebGLRenderer | undefined;
    if (renderer && typeof renderer.setPixelRatio === 'function') {
      this.applyQualityPixelRatio(renderer);
    }
  }

  public setExplode(amount: number) {
    this.manualExplode = THREE.MathUtils.clamp(amount, 0, 1);
  }

  public setScrollProgress(progress: number) {
    this.scrollProgress = THREE.MathUtils.clamp(progress, 0, 1);
    if (this.reducedMotion) {
      this.smoothedProgress = this.scrollProgress;
    }
  }

  public setFocusedWorkspaceModule(moduleId: WorkspaceModuleId | null) {
    this.workspace?.setFocusedModule(moduleId);
  }

  public setCameraPreset(preset: CameraPreset) {
    this.cameraPreset = preset;
    this.dragRotX = 0;
    this.dragRotY = 0;
    if (preset === 'exploded') {
      this.manualExplode = 0.96;
    }
  }

  onSelectEnd() {
    if (this.mode === 'core') {
      this.manualExplode = this.manualExplode > 0.5 ? 0.08 : 0.92;
      this.callbacks.onCoreClicked?.(this.manualExplode);
    } else if (this.mode === 'workspace' && this.workspaceView === 'creative') {
      this.creativeWorld?.replayAssembly();
    } else if (this.mode === 'workspace' && this.workspaceView === 'merge') {
      this.worldsMerge?.replay();
    }
  }

  onObjectSelectEnd(event: xb.SelectEvent) {
    if (this.mode !== 'workspace' || this.workspaceView !== 'applications') return;
    let obj: THREE.Object3D | null = event.target as THREE.Object3D | null;
    while (obj) {
      const pid = obj.userData?.projectId as string | undefined;
      if (pid) {
        this.appUniverse?.setSelectedProject(pid);
        this.callbacks.onAppProjectPick?.(pid);
        event.stopGlobalPropagation?.();
        event.stopPropagation?.();
        return;
      }
      obj = obj.parent;
    }
  }

  onXRSessionStarted() {
    this.inXRSession = true;
    this.architecture && (this.architecture.visible = false);
    this.workspace && (this.workspace.visible = false);
    this.creativeWorld && (this.creativeWorld.visible = false);
    this.technicalWorld && (this.technicalWorld.visible = false);
    this.worldsMerge && (this.worldsMerge.visible = false);
    this.appUniverse && (this.appUniverse.visible = false);
    this.intelligenceCore && (this.intelligenceCore.visible = false);
  }

  onXRSessionEnded() {
    this.inXRSession = false;
    const cam = xb.core.camera as THREE.PerspectiveCamera;
    if (cam && cam.isPerspectiveCamera) {
      cam.fov = this.viewportWidth < 768 ? 42 : 34;
      cam.position.set(0, 0, 0);
      cam.rotation.set(0, 0, 0);
      cam.updateProjectionMatrix();
    }
  }

  private handlePointerMove(e: PointerEvent) {
    if (this.isDragging && this.mode === 'core') {
      const dx = e.clientX - this.lastDragX;
      const dy = e.clientY - this.lastDragY;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
      this.dragRotY += dx * 0.0065;
      this.dragRotX = THREE.MathUtils.clamp(this.dragRotX + dy * 0.005, -0.45, 0.85);
      return;
    }

    if (this.viewportWidth < 768) return;
    this.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  }

  private handlePointerDown(e: PointerEvent) {
    if (this.mode !== 'core') return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('#app-shell')) return;
    this.isDragging = true;
    this.lastDragX = e.clientX;
    this.lastDragY = e.clientY;
  }

  private handlePointerUp() {
    this.isDragging = false;
  }

  private handleResize() {
    this.viewportWidth = window.innerWidth;
    const renderer = xb.core?.renderer as THREE.WebGLRenderer | undefined;
    if (renderer && typeof renderer.setPixelRatio === 'function') {
      this.applyQualityPixelRatio(renderer);
    }
  }

  private handleContextLost(e: Event) {
    e.preventDefault();
    this.callbacks.onWebGLContextLost?.(
      'WebGL rendering context was interrupted. All portfolio content remains accessible.'
    );
  }

  private handleContextRestored() {
    this.applyThemeToLights();
    this.callbacks.onWebGLContextRestored?.();
  }

  private emitTimelineSnapshot(force = false) {
    const snap = this.timeline.toSnapshot();
    const movedEnough = Math.abs(snap.progress - this.lastEmittedProgress) > 0.004;
    if (
      force ||
      movedEnough ||
      snap.stage !== this.lastEmittedStage ||
      snap.wordIndex !== this.lastEmittedWord ||
      snap.activeLayerIndex !== this.lastEmittedLayer
    ) {
      this.lastEmittedProgress = snap.progress;
      this.lastEmittedStage = snap.stage;
      this.lastEmittedWord = snap.wordIndex;
      this.lastEmittedLayer = snap.activeLayerIndex;
      this.callbacks.onTimelineUpdate?.(snap);
    }
  }

  private hideLazyWorlds(elapsed: number, delta: number, targetView: WorkspaceView | null) {
    const d = this.reducedMotion ? 20 : 4.2;
    this.fadeCreative = THREE.MathUtils.damp(this.fadeCreative, targetView === 'creative' ? 1 : 0, d, delta);
    this.fadeTechnical = THREE.MathUtils.damp(this.fadeTechnical, targetView === 'technical' ? 1 : 0, d, delta);
    this.fadeMerge = THREE.MathUtils.damp(this.fadeMerge, targetView === 'merge' ? 1 : 0, d, delta);
    this.fadeApps = THREE.MathUtils.damp(this.fadeApps, targetView === 'applications' ? 1 : 0, d, delta);
    this.fadeIntelligence = THREE.MathUtils.damp(this.fadeIntelligence, targetView === 'intelligence' ? 1 : 0, d, delta);

    this.creativeWorld?.update(elapsed, delta, this.fadeCreative, this.reducedMotion);
    this.technicalWorld?.update(elapsed, delta, this.fadeTechnical, this.reducedMotion);
    this.worldsMerge?.update(elapsed, delta, this.fadeMerge, this.reducedMotion);
    this.appUniverse?.update(elapsed, delta, this.fadeApps, this.reducedMotion);
    this.intelligenceCore?.update(elapsed, this.fadeIntelligence, this.reducedMotion);
  }

  update() {
    if (!this.core || this.pageHidden || this.paused) return;

    const delta = Math.min(xb.getDeltaTime() || 0.016, 0.05);
    this.elapsed += delta;
    this.callbacks.onFrame?.(delta);
    const lite = this.isLiteMode();

    if (this.introAssembly < 1) {
      this.introAssembly = Math.min(this.introAssembly + delta * 0.72, 1);
    }

    const cam = xb.core.camera as THREE.PerspectiveCamera;
    const damp = this.reducedMotion ? 20 : this.isLowEndDevice ? 6.0 : 4.2;

    if (this.inXRSession) {
      this.core.position.set(0, xb.user.height - 0.14, -1.65);
      this.core.rotation.set(0.34, -0.58, 0.02);
      this.core.scale.setScalar(0.42);
      this.core.update(this.elapsed, delta, this.manualExplode, this.reducedMotion, 0, 0.75, 1, 1);
      return;
    }

    // --- Interactive Hardware Core Inspection Mode ---
    if (this.mode === 'core') {
      const preset = CORE_PRESETS[this.cameraPreset];
      const isMobile = this.viewportWidth < 768;
      const targetZ = isMobile ? preset.z - 0.85 : preset.z;
      const targetScale = isMobile ? preset.scale * 0.76 : preset.scale;

      if (cam && cam.isPerspectiveCamera) {
        cam.position.x = THREE.MathUtils.damp(cam.position.x, _coreCamPos.x, damp, delta);
        cam.position.y = THREE.MathUtils.damp(cam.position.y, _coreCamPos.y, damp, delta);
        cam.position.z = THREE.MathUtils.damp(cam.position.z, _coreCamPos.z, damp, delta);
        _tmpMat.lookAt(_coreCamPos, _coreTarget, _up);
        _coreCamQuat.setFromRotationMatrix(_tmpMat);
        cam.quaternion.slerp(_coreCamQuat, 1 - Math.exp(-damp * delta));
        const targetFov = isMobile ? 42 : 34;
        if (Math.abs(cam.fov - targetFov) > 0.05) {
          cam.fov = THREE.MathUtils.damp(cam.fov, targetFov, damp, delta);
          cam.updateProjectionMatrix();
        }
      }

      this.core.position.set(
        THREE.MathUtils.damp(this.core.position.x, preset.x, damp, delta),
        THREE.MathUtils.damp(this.core.position.y, preset.y, damp, delta),
        THREE.MathUtils.damp(this.core.position.z, targetZ, damp, delta)
      );
      this.core.rotation.set(
        THREE.MathUtils.damp(this.core.rotation.x, preset.rotX + this.dragRotX, damp, delta),
        THREE.MathUtils.damp(this.core.rotation.y, preset.rotY + this.dragRotY, damp, delta),
        THREE.MathUtils.damp(this.core.rotation.z, preset.rotZ, damp, delta)
      );
      const s = THREE.MathUtils.damp(this.core.scale.x, targetScale, damp, delta);
      this.core.scale.setScalar(s);

      this.core.update(this.elapsed, delta, this.manualExplode, this.reducedMotion, 0, 0.85, 1.15, 1, lite);
      this.architecture?.update(this.elapsed, 0, 0, 0, -1, this.reducedMotion);
      this.workspace?.update(this.elapsed, 0, 0, this.reducedMotion);
      this.hideLazyWorlds(this.elapsed, delta, null);
      return;
    }

    // --- Phase 3 Interactive Developer OS & Two Worlds Spatial Hub ---
    if (this.mode === 'workspace') {
      const rig = WORKSPACE_CAMERAS[this.workspaceView];
      const isMobile = this.viewportWidth < 768;
      const pullBack = isMobile ? 1.55 : 0;

      // Subtle cursor-driven camera parallax (disabled on mobile/reduced motion)
      const px = this.reducedMotion || isMobile ? 0 : this.pointerX * 0.24;
      const py = this.reducedMotion || isMobile ? 0 : this.pointerY * 0.14;

      _tmpPos.copy(rig.camPos);
      _tmpPos.x += px;
      _tmpPos.y -= py;
      _tmpPos.z += pullBack;
      _tmpTarget.copy(rig.target);

      if (cam && cam.isPerspectiveCamera) {
        cam.position.x = THREE.MathUtils.damp(cam.position.x, _tmpPos.x, damp, delta);
        cam.position.y = THREE.MathUtils.damp(cam.position.y, _tmpPos.y, damp, delta);
        cam.position.z = THREE.MathUtils.damp(cam.position.z, _tmpPos.z, damp, delta);
        _tmpMat.lookAt(cam.position, _tmpTarget, _up);
        _wsCamQuat.setFromRotationMatrix(_tmpMat);
        cam.quaternion.slerp(_wsCamQuat, 1 - Math.exp(-damp * 1.1 * delta));
        const targetFov = isMobile ? rig.fov + 8 : rig.fov;
        if (Math.abs(cam.fov - targetFov) > 0.05) {
          cam.fov = THREE.MathUtils.damp(cam.fov, targetFov, damp, delta);
          cam.updateProjectionMatrix();
        }
      }

      const isDeskView =
        this.workspaceView === 'overview' ||
        this.workspaceView === 'capabilities' ||
        this.workspaceView === 'journey' ||
        this.workspaceView === 'contact';

      this.fadeWorkspace = THREE.MathUtils.damp(this.fadeWorkspace, isDeskView ? 1 : 0, damp, delta);
      this.core.update(this.elapsed, delta, 0.96, this.reducedMotion, 0, 0.2, 0.5, 0, lite);
      this.architecture?.update(this.elapsed, 0, 0, 0, -1, this.reducedMotion);
      this.workspace?.position.copy(WORKSPACE_ORIGIN);
      const wsScale = isMobile ? 0.7 : this.viewportWidth < 1080 ? 0.85 : 1.0;
      this.workspace?.scale.setScalar(wsScale);
      this.workspace?.update(this.elapsed, this.fadeWorkspace, this.fadeWorkspace, this.reducedMotion);

      this.hideLazyWorlds(this.elapsed, delta, this.workspaceView);

      // Move localized architectural fill light smoothly into the active room
      if (this.archLight) {
        this.archLight.position.set(
          THREE.MathUtils.damp(this.archLight.position.x, rig.target.x + px * 1.2, damp, delta),
          THREE.MathUtils.damp(this.archLight.position.y, 1.9, damp, delta),
          THREE.MathUtils.damp(this.archLight.position.z, rig.target.z + 2.4, damp, delta)
        );
        const isCreative = this.workspaceView === 'creative';
        this.archLight.color.setHex(
          isCreative ? 0xfff8ed : this.workspaceView === 'technical' ? 0x3b82f6 : 0x38bdf8
        );
        this.archLight.intensity = THREE.MathUtils.damp(
          this.archLight.intensity,
          isCreative ? 4.4 : 4.8,
          damp,
          delta
        );
      }
      return;
    }

    // --- Portfolio Mode: Phase 2 Centralized Cinematic Scroll Timeline (Stages A–E) ---
    this.smoothedProgress = THREE.MathUtils.damp(
      this.smoothedProgress,
      this.scrollProgress,
      this.reducedMotion ? 24 : 5.2,
      delta
    );

    const pose = this.timeline.evaluate(
      this.smoothedProgress,
      this.viewportWidth,
      this.introAssembly
    );

    const parallaxScale =
      this.reducedMotion || this.viewportWidth < 768
        ? 0
        : 1 - pose.moodCoreTunnel * 0.72;
    const px = this.pointerX * 0.14 * parallaxScale;
    const py = this.pointerY * 0.08 * parallaxScale;

    if (cam && cam.isPerspectiveCamera) {
      cam.position.x = THREE.MathUtils.damp(cam.position.x, pose.camPos.x + px * 0.45, damp, delta);
      cam.position.y = THREE.MathUtils.damp(cam.position.y, pose.camPos.y - py * 0.35, damp, delta);
      cam.position.z = THREE.MathUtils.damp(cam.position.z, pose.camPos.z, damp, delta);
      cam.quaternion.slerp(pose.camQuat, 1 - Math.exp(-damp * 1.15 * delta));
      if (Math.abs(cam.fov - pose.camFov) > 0.04) {
        cam.fov = THREE.MathUtils.damp(cam.fov, pose.camFov, damp, delta);
        cam.updateProjectionMatrix();
      }
    }

    const idleYaw = this.reducedMotion ? 0 : Math.sin(this.elapsed * 0.34) * 0.065;
    const idlePitch = this.reducedMotion ? 0 : Math.cos(this.elapsed * 0.26) * 0.025;
    this.core.position.set(
      THREE.MathUtils.damp(this.core.position.x, pose.procPos.x, damp, delta),
      THREE.MathUtils.damp(this.core.position.y, pose.procPos.y, damp, delta),
      THREE.MathUtils.damp(this.core.position.z, pose.procPos.z, damp, delta)
    );
    this.core.rotation.set(
      THREE.MathUtils.damp(this.core.rotation.x, pose.procRotX + idlePitch + py * 0.45, damp, delta),
      THREE.MathUtils.damp(this.core.rotation.y, pose.procRotY + idleYaw + px * 0.85, damp, delta),
      THREE.MathUtils.damp(this.core.rotation.z, pose.procRotZ, damp, delta)
    );
    const procScale = THREE.MathUtils.damp(this.core.scale.x, pose.procScale, damp, delta);
    this.core.scale.setScalar(procScale);

    this.core.update(
      this.elapsed,
      delta,
      pose.procExplode,
      this.reducedMotion,
      pose.procCorridorSpread,
      pose.procPathReveal,
      pose.procSignalSpeed,
      pose.procFade,
      lite
    );

    this.architecture?.update(
      this.elapsed,
      pose.archSpread,
      pose.archConnectionProgress,
      pose.archFade,
      pose.activeLayerIndex,
      this.reducedMotion
    );

    const wsScale = this.viewportWidth < 768 ? 0.68 : this.viewportWidth < 1080 ? 0.84 : 1.0;
    this.workspace?.position.copy(WORKSPACE_ORIGIN);
    this.workspace?.scale.setScalar(wsScale);
    this.workspace?.update(this.elapsed, pose.workspaceReveal, pose.workspaceFade, this.reducedMotion);
    this.hideLazyWorlds(this.elapsed, delta, null);

    if (this.theme === 'dark') {
      const breathe = this.reducedMotion ? 0 : Math.sin(this.elapsed * 0.8) * 0.4;
      if (this.cyanRim) {
        this.cyanRim.intensity = 5.0 + pose.moodCoreTunnel * 2.8 + breathe;
      }
      if (this.violetRim) {
        this.violetRim.intensity = 3.8 + pose.moodArchitecture * 2.6 + pose.moodWorkspace * 1.4;
      }
      if (this.copperRim) {
        this.copperRim.intensity = 3.4 - pose.moodWorkspace * 1.2;
      }
      if (this.archLight) {
        this.archLight.position.set(0, 1.6, -7.2);
        this.archLight.color.setHex(0x38bdf8);
        this.archLight.intensity = pose.moodArchitecture * 4.2 + pose.moodWorkspace * 3.8;
      }
    } else if (this.archLight) {
      this.archLight.position.set(0, 1.6, -7.2);
      this.archLight.intensity = pose.moodArchitecture * 1.8 + pose.moodWorkspace * 1.6;
    }

    this.emitTimelineSnapshot(false);
  }

  dispose() {
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    window.removeEventListener('resize', this.onResizeBound);
    document.removeEventListener('visibilitychange', this.onVisibilityBound);

    const renderer = xb.core?.renderer as THREE.WebGLRenderer | undefined;
    renderer?.domElement?.removeEventListener('webglcontextlost', this.onContextLostBound);
    renderer?.domElement?.removeEventListener('webglcontextrestored', this.onContextRestoredBound);

    this.core?.dispose();
    this.architecture?.dispose();
    this.workspace?.dispose();
    this.creativeWorld?.dispose();
    this.technicalWorld?.dispose();
    this.worldsMerge?.dispose();
    this.appUniverse?.dispose();
    this.intelligenceCore?.dispose();
    this.materials?.dispose();
    this.envRT?.dispose();
  }
}
