import * as xb from 'xrblocks';
import {
  InsideSoftwareScene,
  type SoftwareStationId,
} from './software/InsideSoftwareScene';

export interface SoftwareEngineCallbacks {
  onReady?: () => void;
  onStationPick?: (station: SoftwareStationId) => void;
  onWebGLContextLost?: (reason: string) => void;
  onWebGLContextRestored?: () => void;
}

export interface SoftwareEngineController {
  setStation(station: SoftwareStationId): void;
  inspectProject(projectId: string | null): void;
  setPaused(paused: boolean): void;
  dispose(): void;
}

/**
 * Dynamically imported XR Blocks + Three.js engine entry point for
 * Experience B — Inside the Software (#/experience/).
 * Keeping this isolated guarantees zero 3D engine bytes download on `/`.
 */
export async function initSoftwareEngine(
  canvas: HTMLCanvasElement | null,
  callbacks: SoftwareEngineCallbacks = {}
): Promise<SoftwareEngineController> {
  const scene = new InsideSoftwareScene({
    onReady: callbacks.onReady,
    onStationPick: callbacks.onStationPick,
    onWebGLContextLost: callbacks.onWebGLContextLost,
    onWebGLContextRestored: callbacks.onWebGLContextRestored,
  });

  const options = new xb.Options();
  if (canvas) {
    options.canvas = canvas;
  }
  // Keep default simulator disabled so zero external GLB / webcam requests occur.
  options.enableSimulator = false;
  options.xrButton.enabled = false;
  options.reticles.enabled = false;
  options.antialias = true;

  xb.add(scene);
  await xb.init(options);

  return {
    setStation: (station) => scene.setStation(station),
    inspectProject: (projectId) => scene.inspectProject(projectId),
    setPaused: (paused) => scene.setPaused(paused),
    dispose: () => scene.dispose(),
  };
}
