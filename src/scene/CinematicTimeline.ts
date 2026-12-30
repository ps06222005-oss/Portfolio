import * as THREE from 'three';
import { KINETIC_BEATS, TIMELINE_STAGES } from '../data/portfolioData';
import type { CinematicStageId, TimelineSnapshot, TimelineStageMeta } from '../types';

export { KINETIC_BEATS, TIMELINE_STAGES };
export type { TimelineStageMeta };

const _lookMatrix = new THREE.Matrix4();
const _up = new THREE.Vector3(0, 1, 0);

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export interface CinematicPose {
  // Normalized raw & smoothed progress
  progress: number;
  stage: CinematicStageId;
  stageIndex: number;
  stageLabel: string;

  // Camera rig (world space)
  camPos: THREE.Vector3;
  camTarget: THREE.Vector3;
  camQuat: THREE.Quaternion;
  camFov: number;

  // Hardware processor state
  procPos: THREE.Vector3;
  procRotX: number;
  procRotY: number;
  procRotZ: number;
  procScale: number;
  procExplode: number;
  procCorridorSpread: number;
  procPathReveal: number;
  procFade: number;
  procSignalSpeed: number;

  // Software Architecture (Stage D)
  archReveal: number;
  archFade: number;
  archSpread: number;
  archConnectionProgress: number;
  activeLayerIndex: number;

  // Developer Workspace (Stage E)
  workspaceReveal: number;
  workspaceFade: number;

  // Lighting mood weights
  moodCoreTunnel: number;
  moodArchitecture: number;
  moodWorkspace: number;

  // Synchronized UI opacity & word index
  heroOpacity: number;
  beatsOpacity: number;
  architectureUiOpacity: number;
  workspaceUiOpacity: number;
  wordIndex: number;
}

/**
 * Single centralized deterministic controller for the entire Phase 2
 * Processor-to-Developer-OS cinematic sequence (Stages A through E).
 *
 * Guarantees:
 * - Zero garbage allocation per frame (reusable vectors/quaternions/curve)
 * - Fully reversible scrubbing from normalized scroll progress [0..1]
 * - Smooth quaternion interpolation without gimbal lock or clipping
 * - Mobile & reduced-motion aware framing
 */
export class CinematicTimeline {
  private readonly cameraCurveDesktop: THREE.CatmullRomCurve3;
  private readonly targetCurveDesktop: THREE.CatmullRomCurve3;
  private readonly cameraCurveMobile: THREE.CatmullRomCurve3;
  private readonly targetCurveMobile: THREE.CatmullRomCurve3;

  private readonly tmpPos = new THREE.Vector3();
  private readonly tmpTarget = new THREE.Vector3();

  public readonly pose: CinematicPose = {
    progress: 0,
    stage: 'reveal',
    stageIndex: 0,
    stageLabel: 'Processor Reveal',
    camPos: new THREE.Vector3(0, 0, 0),
    camTarget: new THREE.Vector3(0.84, -0.06, -3.55),
    camQuat: new THREE.Quaternion(),
    camFov: 34,
    procPos: new THREE.Vector3(0.84, -0.08, -3.55),
    procRotX: 0.42,
    procRotY: -0.68,
    procRotZ: 0.04,
    procScale: 0.94,
    procExplode: 0.48,
    procCorridorSpread: 0,
    procPathReveal: 0.25,
    procFade: 1,
    procSignalSpeed: 1,
    archReveal: 0,
    archFade: 0,
    archSpread: 0,
    archConnectionProgress: 0,
    activeLayerIndex: -1,
    workspaceReveal: 0,
    workspaceFade: 0,
    moodCoreTunnel: 0,
    moodArchitecture: 0,
    moodWorkspace: 0,
    heroOpacity: 1,
    beatsOpacity: 0,
    architectureUiOpacity: 0,
    workspaceUiOpacity: 0,
    wordIndex: 0,
  };

  constructor() {
    // Carefully authored camera fly-through spline (desktop)
    // Moves from origin -> approaches exploded layers -> threads cleanly through
    // the central optical corridor -> pulls back smoothly into Architecture -> Workspace.
    this.cameraCurveDesktop = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.0, 0.0, 0.0),          // Stage A: hero framing
        new THREE.Vector3(-0.32, 0.34, -0.38),     // Stage B: cinematic 3/4 orbit
        new THREE.Vector3(-0.08, 0.24, -1.65),     // Stage B→C: approach die
        new THREE.Vector3(0.0, 0.08, -3.12),       // Stage C: inside exploded corridor (no clip)
        new THREE.Vector3(0.18, 0.32, -4.35),      // Stage C→D: emerge out into core void
        new THREE.Vector3(-0.45, 0.58, -5.05),     // Stage D: observe 6 software layers
        new THREE.Vector3(0.0, 0.42, -5.45),       // Stage D→E: align to OS horizon
        new THREE.Vector3(0.0, 0.34, -5.75),       // Stage E: Developer OS workstation entry
      ],
      false,
      'centripetal',
      0.5
    );

    this.targetCurveDesktop = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.84, -0.06, -3.55),     // Stage A: processor right of hero text
        new THREE.Vector3(0.28, -0.02, -3.55),     // Stage B: center processor
        new THREE.Vector3(0.0, 0.06, -3.55),       // Stage B→C: lock onto central die
        new THREE.Vector3(0.0, 0.08, -6.2),        // Stage C: look through core toward architecture
        new THREE.Vector3(0.0, 0.14, -7.8),        // Stage D: floating software architecture stack
        new THREE.Vector3(0.0, 0.16, -8.35),       // Stage D: inspect connections
        new THREE.Vector3(0.0, 0.08, -9.25),       // Stage D→E: transition to workspace
        new THREE.Vector3(0.0, 0.04, -9.65),       // Stage E: centered workstation displays
      ],
      false,
      'centripetal',
      0.5
    );

    // Compact mobile curve with slightly wider pull-back so nothing crops at 390px
    this.cameraCurveMobile = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.0, -0.18, 0.65),
        new THREE.Vector3(-0.18, 0.22, 0.25),
        new THREE.Vector3(-0.04, 0.16, -1.35),
        new THREE.Vector3(0.0, 0.08, -3.0),
        new THREE.Vector3(0.08, 0.28, -4.15),
        new THREE.Vector3(-0.18, 0.44, -4.55),
        new THREE.Vector3(0.0, 0.36, -4.9),
        new THREE.Vector3(0.0, 0.32, -5.15),
      ],
      false,
      'centripetal',
      0.5
    );

    this.targetCurveMobile = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.0, -0.34, -3.65),      // Stacked: lifts processor into upper viewport
        new THREE.Vector3(0.0, 0.0, -3.55),
        new THREE.Vector3(0.0, 0.06, -3.55),
        new THREE.Vector3(0.0, 0.08, -6.2),
        new THREE.Vector3(0.0, 0.12, -7.85),
        new THREE.Vector3(0.0, 0.14, -8.35),
        new THREE.Vector3(0.0, 0.06, -9.25),
        new THREE.Vector3(0.0, 0.02, -9.65),
      ],
      false,
      'centripetal',
      0.5
    );
  }

  public evaluate(
    rawProgress: number,
    viewportWidth: number,
    introAssembly: number
  ): CinematicPose {
    const p = THREE.MathUtils.clamp(rawProgress, 0, 1);
    const isMobile = viewportWidth < 768;
    const isTablet = viewportWidth >= 768 && viewportWidth < 1080;

    // Resolve stage metadata
    let stageMeta = TIMELINE_STAGES[0];
    for (const s of TIMELINE_STAGES) {
      if (p >= s.start) stageMeta = s;
    }

    const pose = this.pose;
    pose.progress = p;
    pose.stage = stageMeta.id;
    pose.stageIndex = stageMeta.index;
    pose.stageLabel = stageMeta.label;

    // Sample camera spline smoothly
    const camCurve = isMobile ? this.cameraCurveMobile : this.cameraCurveDesktop;
    const tgtCurve = isMobile ? this.targetCurveMobile : this.targetCurveDesktop;

    camCurve.getPoint(p, this.tmpPos);
    tgtCurve.getPoint(p, this.tmpTarget);

    // Subtle tablet X framing blend for the hero
    if (isTablet && p < 0.28) {
      const tabletBlend = 1 - smoothstep(0.0, 0.26, p);
      this.tmpTarget.x = THREE.MathUtils.lerp(this.tmpTarget.x, 0.56, tabletBlend);
    }

    pose.camPos.copy(this.tmpPos);
    pose.camTarget.copy(this.tmpTarget);

    // Orientation quaternion from camera -> target (guaranteed zero roll & gimbal-free slerp)
    _lookMatrix.lookAt(pose.camPos, pose.camTarget, _up);
    pose.camQuat.setFromRotationMatrix(_lookMatrix);

    // Gentle lens breathing through the fly-through tunnel
    const tunnelBell = Math.sin(smootherstep(0.28, 0.62, p) * Math.PI);
    pose.camFov = isMobile
      ? 42 + tunnelBell * 8
      : 34 + tunnelBell * 10 - smootherstep(0.76, 1.0, p) * 2;

    // --- Processor pose & layer physics (Stages A, B, C, fading through D) ---
    const heroShift = smoothstep(0.0, 0.22, p);
    const wideScale = isMobile
      ? 0.72
      : isTablet
      ? 0.8
      : Math.min(Math.max(viewportWidth / 1440, 0.88), 1.08);

    const baseHeroX = isMobile ? 0.0 : isTablet ? 0.58 : 0.84;
    const baseHeroY = isMobile ? 0.44 : -0.06;

    pose.procPos.set(
      THREE.MathUtils.lerp(baseHeroX, 0.0, heroShift),
      THREE.MathUtils.lerp(baseHeroY, 0.02, heroShift) - smootherstep(0.55, 0.78, p) * 0.24,
      -3.55
    );

    // Rotate from iconic isometric hero into flat corridor entry & subtle rear tilt
    const rotToExplode = smootherstep(0.12, 0.36, p);
    const rotToTunnel = smootherstep(0.32, 0.55, p);

    pose.procRotX =
      THREE.MathUtils.lerp(0.42, 0.28, rotToExplode) -
      rotToTunnel * 0.24;
    pose.procRotY =
      THREE.MathUtils.lerp(-0.68, -0.22, rotToExplode) +
      rotToTunnel * 0.22;
    pose.procRotZ = THREE.MathUtils.lerp(0.04, 0.0, heroShift);
    pose.procScale = wideScale * (0.94 + rotToTunnel * 0.14);

    // Stage A: layers glide together smoothly from separated assembly down to resting hero explode (0.44)
    const assemblyTarget = THREE.MathUtils.lerp(0.86, 0.44, smootherstep(0.0, 1.0, introAssembly));
    // Stage B (0.15-0.35): layers separate to showcase internal silicon & pathways
    const explodeLift = smootherstep(0.14, 0.36, p);
    pose.procExplode = THREE.MathUtils.clamp(
      THREE.MathUtils.lerp(assemblyTarget, 0.96, explodeLift),
      0,
      1
    );

    // Stage C (0.35-0.55): extra optical corridor opening so camera threads between layers cleanly
    const corridorBell = Math.sin(smootherstep(0.33, 0.58, p) * Math.PI);
    pose.procCorridorSpread = corridorBell;

    // Sequential illumination of pathways & signal packet energy
    pose.procPathReveal = THREE.MathUtils.clamp(
      0.22 + smoothstep(0.12, 0.44, p) * 0.78,
      0,
      1
    );
    pose.procSignalSpeed = 1.0 + smoothstep(0.15, 0.5, p) * 1.45;

    // Graceful fade as processor yields to Software Architecture (Stage D)
    pose.procFade = 1.0 - smootherstep(0.56, 0.72, p);

    // --- Software Architecture (Stage D: 0.55 -> 0.80, settles into backdrop of E) ---
    pose.archReveal = smootherstep(0.49, 0.74, p);
    pose.archSpread = smootherstep(0.52, 0.78, p);
    pose.archConnectionProgress = smootherstep(0.57, 0.79, p);
    const archExitFade = 1.0 - smootherstep(0.8, 0.94, p) * 0.78;
    pose.archFade = smootherstep(0.48, 0.62, p) * archExitFade;

    if (p >= 0.52 && p <= 0.84) {
      const localT = THREE.MathUtils.clamp((p - 0.53) / 0.25, 0, 0.999);
      pose.activeLayerIndex = Math.floor(localT * 6);
    } else {
      pose.activeLayerIndex = -1;
    }

    // --- Developer Workspace (Stage E: 0.80 -> 1.00) ---
    pose.workspaceReveal = smootherstep(0.75, 0.96, p);
    pose.workspaceFade = smootherstep(0.76, 0.91, p);

    // --- Lighting Mood Weights ---
    pose.moodCoreTunnel = corridorBell;
    pose.moodArchitecture = smootherstep(0.5, 0.66, p) * (1 - smootherstep(0.8, 0.92, p));
    pose.moodWorkspace = smootherstep(0.76, 0.92, p);

    // --- Synchronized Typography & HUD Opacities ---
    pose.heroOpacity = 1.0 - smoothstep(0.06, 0.17, p);

    const beatsIn = smoothstep(0.14, 0.2, p);
    const beatsOut = 1.0 - smoothstep(0.75, 0.82, p);
    pose.beatsOpacity = beatsIn * beatsOut;

    // 5 crisp kinetic words mapped smoothly across the sequence
    if (p < 0.19) pose.wordIndex = 0; // IDEA.
    else if (p < 0.36) pose.wordIndex = 1; // INTERFACE.
    else if (p < 0.55) pose.wordIndex = 2; // ARCHITECTURE.
    else if (p < 0.76) pose.wordIndex = 3; // INTELLIGENCE.
    else pose.wordIndex = 4; // CREATION.

    pose.architectureUiOpacity =
      smoothstep(0.53, 0.61, p) * (1.0 - smoothstep(0.77, 0.83, p));

    pose.workspaceUiOpacity = smoothstep(0.81, 0.91, p);

    return pose;
  }

  public toSnapshot(): TimelineSnapshot {
    const p = this.pose;
    return {
      progress: p.progress,
      stage: p.stage,
      stageLabel: p.stageLabel,
      stageIndex: p.stageIndex,
      wordIndex: p.wordIndex,
      heroOpacity: p.heroOpacity,
      beatsOpacity: p.beatsOpacity,
      architectureOpacity: p.architectureUiOpacity,
      workspaceOpacity: p.workspaceUiOpacity,
      activeLayerIndex: p.activeLayerIndex,
      autoPlaying: false,
    };
  }
}
