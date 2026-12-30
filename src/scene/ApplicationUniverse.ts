import * as THREE from 'three';
import { PROJECTS } from '../data/portfolioData';
import type { ProjectEntry } from '../types';

function createProjectCanvasTexture(project: ProjectEntry, maxAniso: number): THREE.CanvasTexture {
  const isPortrait = project.deviceForm === 'mobile-voice';
  const w = isPortrait ? 440 : 880;
  const h = isPortrait ? 840 : 540;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Dark architectural ground
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#090d16');
  grad.addColorStop(1, '#101828');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle accent bar & header
  ctx.fillStyle = project.accentHex;
  ctx.fillRect(0, 0, w, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fillRect(0, 6, w, 52);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText(project.visualLabel.slice(0, 38), 28, 38);

  // Project Title & Category
  ctx.fillStyle = '#f8fafc';
  ctx.font = `800 ${isPortrait ? 38 : 44}px "Syne", sans-serif`;
  ctx.fillText(project.name, 30, 118);

  ctx.fillStyle = project.accentHex;
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(project.category, 30, 152);

  // Project-specific conceptual graphic (explicitly schematic, not fake screenshots)
  ctx.save();
  if (project.deviceForm === 'desktop-network') {
    // Two synchronized watch-party viewports linked by WebSocket bus
    ctx.strokeStyle = 'rgba(34,211,238,0.55)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(36, 196, 360, 210);
    ctx.strokeStyle = 'rgba(99,102,241,0.55)';
    ctx.strokeRect(484, 196, 360, 210);

    // Sync playhead triangles
    ctx.fillStyle = 'rgba(34,211,238,0.28)';
    ctx.beginPath();
    ctx.moveTo(192, 266);
    ctx.lineTo(192, 336);
    ctx.lineTo(250, 301);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(99,102,241,0.28)';
    ctx.beginPath();
    ctx.moveTo(640, 266);
    ctx.lineTo(640, 336);
    ctx.lineTo(698, 301);
    ctx.closePath();
    ctx.fill();

    // Dashed socket bridge
    ctx.strokeStyle = '#22d3ee';
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(396, 301);
    ctx.lineTo(484, 301);
    ctx.stroke();
    ctx.setLineDash([]);

    // Roster dots
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('HOST · ROOM SYNC', 54, 434);
    ctx.fillText('PEER · LATE-JOIN OK', 502, 434);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === 0 ? '#22d3ee' : '#6366f1';
      ctx.beginPath();
      ctx.arc(62 + i * 28, 384, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (project.deviceForm === 'energy-grid') {
    // Conceptual sustainability energy matrix
    const gx = 52;
    const gy = 196;
    const cols = 6;
    const rows = 4;
    const cw = 122;
    const ch = 46;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const active = (r + c) % 3 === 0 || (r === 1 && c > 2);
        ctx.fillStyle = active ? 'rgba(16,185,129,0.26)' : 'rgba(148,163,184,0.08)';
        ctx.strokeStyle = active ? 'rgba(16,185,129,0.68)' : 'rgba(148,163,184,0.22)';
        ctx.lineWidth = 1.6;
        ctx.fillRect(gx + c * (cw + 8), gy + r * (ch + 10), cw, ch);
        ctx.strokeRect(gx + c * (cw + 8), gy + r * (ch + 10), cw, ch);
      }
    }
    ctx.fillStyle = '#10b981';
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillText('DAILY ECO-TASKS  ·  HABIT STREAKS  ·  LEADERBOARD', 52, 442);
  } else if (project.deviceForm === 'mobile-voice') {
    // Accessible portrait voice waveform & confirmation cards
    const cx = w * 0.5;
    const cy = 340;
    ctx.strokeStyle = 'rgba(217,138,82,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 112, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(34,211,238,0.4)';
    ctx.beginPath();
    ctx.arc(cx, cy, 78, 0, Math.PI * 2);
    ctx.stroke();

    // Waveform bars
    const heights = [26, 52, 84, 60, 108, 70, 92, 48, 30];
    heights.forEach((bh, i) => {
      ctx.fillStyle = i % 2 === 0 ? '#d98a52' : '#22d3ee';
      ctx.fillRect(cx - 88 + i * 20, cy - bh * 0.5, 11, bh);
    });

    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = 'rgba(217,138,82,0.45)';
    ctx.lineWidth = 2;
    ctx.fillRect(42, 498, w - 84, 86);
    ctx.strokeRect(42, 498, w - 84, 86);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText('EN · HI · HINGLISH', 66, 536);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 17px "Manrope", sans-serif';
    ctx.fillText('Voice entry + Safety confirm', 66, 566);

    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.strokeStyle = 'rgba(148,163,184,0.28)';
    ctx.fillRect(42, 606, w - 84, 86);
    ctx.strokeRect(42, 606, w - 84, 86);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText('MANUAL FALLBACK READY', 66, 656);
  } else if (project.deviceForm === 'ml-pipeline') {
    // Pipeline blocks + conceptual 3x3 confusion matrix grid
    const steps = ['DATA', 'SCALE', 'KNN', 'EVAL'];
    steps.forEach((label, i) => {
      const bx = 40 + i * 136;
      ctx.fillStyle = 'rgba(168,85,247,0.18)';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2;
      ctx.fillRect(bx, 232, 108, 66);
      ctx.strokeRect(bx, 232, 108, 66);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillText(label, bx + 20, 272);
      if (i < steps.length - 1) {
        ctx.strokeStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(bx + 108, 265);
        ctx.lineTo(bx + 136, 265);
        ctx.stroke();
      }
    });

    // Conceptual 3x3 matrix schematic (no fake accuracy %)
    const mx = 610;
    const my = 196;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = r === c ? 'rgba(56,189,248,0.48)' : 'rgba(148,163,184,0.12)';
        ctx.strokeStyle = 'rgba(168,85,247,0.5)';
        ctx.fillRect(mx + c * 68, my + r * 68, 60, 60);
        ctx.strokeRect(mx + c * 68, my + r * 68, 60, 60);
      }
    }
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 16px "JetBrains Mono", monospace';
    ctx.fillText('IRIS DATASET · CONFUSION MATRIX SCHEMA', 40, 440);
  } else {
    // Minimal Python voice terminal schematic
    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 2;
    ctx.fillRect(38, 198, w - 76, 224);
    ctx.strokeRect(38, 198, w - 76, 224);

    ctx.fillStyle = '#22d3ee';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText('$ python jarvis_voice_assistant.py', 62, 246);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('> voice mini-project schematic', 62, 286);
    ctx.fillText('> secondary learning repository', 62, 322);

    const bars = [14, 28, 44, 24, 52, 30, 18, 36, 20];
    bars.forEach((bh, i) => {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(62 + i * 24, 386 - bh, 12, bh);
    });
  }
  ctx.restore();

  // Footer stack summary
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(0, h - 56, w, 56);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText(project.stack.slice(0, 4).join('  ·  '), 28, h - 22);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

interface ProjectInstallation {
  id: string;
  project: ProjectEntry;
  group: THREE.Group;
  screenMat: THREE.MeshStandardMaterial;
  edgeMat: THREE.LineBasicMaterial;
  accentMat: THREE.MeshStandardMaterial;
  homePos: THREE.Vector3;
  focusPos: THREE.Vector3;
  homeRot: THREE.Euler;
  waveformBars?: THREE.Mesh[];
  gridNodes?: THREE.Mesh[];
  pulsePackets?: { mesh: THREE.Mesh; start: THREE.Vector3; end: THREE.Vector3; speed: number; offset: number }[];
  voiceRings?: THREE.Mesh[];
}

/**
 * Phase 4 — Application Universe Exhibition.
 * Distinct procedural 3D hardware & concept sculpture for every verified repository:
 * OnlineStream, GRIDSHIELD AI, VoiceCare, Decodelabs Internship, and Jarvis Voice Assistant.
 */
export class ApplicationUniverse extends THREE.Group {
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materialsList: THREE.Material[] = [];
  private readonly textures: THREE.Texture[] = [];
  private readonly installations: ProjectInstallation[] = [];
  private chassisMat: THREE.MeshPhysicalMaterial;
  private selectedId: string = PROJECTS[0].id;

  constructor(maxAniso: number) {
    super();
    this.name = 'ApplicationUniverseExhibition';

    this.chassisMat = this.trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x1a2030,
        metalness: 0.9,
        roughness: 0.24,
        clearcoat: 0.65,
        transparent: true,
        opacity: 0.96,
      })
    );

    // Carousel arc framing for 5 authentic projects (4 featured + 1 secondary)
    const layouts: { pos: THREE.Vector3; rot: THREE.Euler; focus: THREE.Vector3 }[] = [
      // 01 OnlineStream — hero center-left
      {
        pos: new THREE.Vector3(-0.35, 0.14, 0.15),
        rot: new THREE.Euler(-0.04, 0.04, 0),
        focus: new THREE.Vector3(0.0, 0.12, 0.95),
      },
      // 02 GRIDSHIELD AI — left wing
      {
        pos: new THREE.Vector3(-2.35, 0.02, -0.58),
        rot: new THREE.Euler(-0.04, 0.44, 0.02),
        focus: new THREE.Vector3(0.0, 0.08, 0.98),
      },
      // 03 VoiceCare — right wing portrait mobile
      {
        pos: new THREE.Vector3(1.92, 0.06, -0.25),
        rot: new THREE.Euler(-0.05, -0.36, -0.02),
        focus: new THREE.Vector3(0.0, 0.08, 1.15),
      },
      // 04 Decodelabs Internship — far rear-left pipeline
      {
        pos: new THREE.Vector3(-1.55, 0.22, -2.05),
        rot: new THREE.Euler(-0.06, 0.22, 0),
        focus: new THREE.Vector3(0.0, 0.14, 0.92),
      },
      // 05 Jarvis Voice Assistant — far rear-right secondary mini-display
      {
        pos: new THREE.Vector3(2.85, -0.1, -1.65),
        rot: new THREE.Euler(-0.03, -0.52, 0),
        focus: new THREE.Vector3(0.0, 0.08, 1.05),
      },
    ];

    PROJECTS.forEach((project, idx) => {
      const tex = createProjectCanvasTexture(project, maxAniso);
      this.textures.push(tex);
      const layout = layouts[idx] ?? layouts[0];
      this.buildInstallation(project, tex, layout.pos, layout.rot, layout.focus);
    });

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

  private markProjectId(obj: THREE.Object3D, projectId: string) {
    obj.userData.projectId = projectId;
    obj.traverse((child) => {
      child.userData.projectId = projectId;
    });
  }

  private buildInstallation(
    project: ProjectEntry,
    tex: THREE.CanvasTexture,
    homePos: THREE.Vector3,
    homeRot: THREE.Euler,
    focusPos: THREE.Vector3
  ) {
    const group = new THREE.Group();
    group.name = `ProjectExhibition_${project.id}`;

    const accentColor = new THREE.Color(project.accentHex);
    const secondaryColor = new THREE.Color(project.secondaryHex);

    const isPortrait = project.deviceForm === 'mobile-voice';
    const isSecondary = project.tier === 'secondary';
    const w = isPortrait ? 0.78 : isSecondary ? 1.48 : 2.02;
    const h = isPortrait ? 1.48 : isSecondary ? 0.92 : 1.24;
    const depth = isPortrait ? 0.042 : 0.048;

    const bodyGeo = this.track(new THREE.BoxGeometry(w + 0.09, h + 0.09, depth));
    group.add(new THREE.Mesh(bodyGeo, this.chassisMat));

    const screenMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: tex,
        emissiveIntensity: 0.42,
        roughness: 0.18,
        metalness: 0.08,
        transparent: true,
        opacity: 0.96,
      })
    );
    const screen = new THREE.Mesh(this.track(new THREE.PlaneGeometry(w, h)), screenMat);
    screen.position.z = depth * 0.5 + 0.004;
    group.add(screen);

    const edgeMat = this.trackMat(
      new THREE.LineBasicMaterial({ color: accentColor, transparent: true, opacity: 0.8 })
    );
    group.add(new THREE.LineSegments(this.track(new THREE.EdgesGeometry(bodyGeo)), edgeMat));

    const accentMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.6,
        transparent: true,
        opacity: 0.92,
      })
    );

    const inst: ProjectInstallation = {
      id: project.id,
      project,
      group,
      screenMat,
      edgeMat,
      accentMat,
      homePos,
      focusPos,
      homeRot,
    };

    // Project-specific bespoke 3D additions
    if (project.deviceForm === 'desktop-network') {
      // Laptop keyboard base
      const base = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(w + 0.14, 0.045, 0.86)),
        this.chassisMat
      );
      base.position.set(0, -h * 0.5 - 0.045, 0.42);
      base.rotation.x = 0.06;
      group.add(base);

      // Secondary synchronized mini-screen + glowing socket packet bridge
      const peer = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(0.68, 0.42, 0.032)),
        this.chassisMat
      );
      peer.position.set(1.36, 0.34, 0.18);
      peer.rotation.y = -0.35;
      group.add(peer);

      const peerEdge = new THREE.LineSegments(
        this.track(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.68, 0.42, 0.032))),
        this.trackMat(
          new THREE.LineBasicMaterial({ color: secondaryColor, transparent: true, opacity: 0.72 })
        )
      );
      peerEdge.position.copy(peer.position);
      peerEdge.rotation.copy(peer.rotation);
      group.add(peerEdge);

      inst.pulsePackets = [];
      for (let i = 0; i < 3; i++) {
        const packet = new THREE.Mesh(this.track(new THREE.SphereGeometry(0.032, 12, 12)), accentMat);
        group.add(packet);
        inst.pulsePackets.push({
          mesh: packet,
          start: new THREE.Vector3(0.92, 0.14 + (i - 1) * 0.12, 0.06),
          end: new THREE.Vector3(1.18, 0.32 + (i - 1) * 0.08, 0.14),
          speed: 0.75 + i * 0.18,
          offset: i * 0.33,
        });
      }
    } else if (project.deviceForm === 'energy-grid') {
      // Isometric emerald energy grid base beneath tablet display
      const plate = new THREE.Mesh(
        this.track(new THREE.BoxGeometry(2.1, 0.05, 0.92)),
        this.chassisMat
      );
      plate.position.set(0, -h * 0.5 - 0.14, 0.34);
      group.add(plate);

      inst.gridNodes = [];
      const pillarGeo = this.track(new THREE.BoxGeometry(0.11, 0.18, 0.11));
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 5; c++) {
          const node = new THREE.Mesh(pillarGeo, accentMat);
          node.position.set(-0.72 + c * 0.36, -h * 0.5 - 0.02, 0.14 + r * 0.34);
          group.add(node);
          inst.gridNodes.push(node);
        }
      }
    } else if (project.deviceForm === 'mobile-voice') {
      // Concentric glowing voice rings + animated 3D waveform bars
      inst.voiceRings = [];
      for (let i = 0; i < 2; i++) {
        const ring = new THREE.Mesh(
          this.track(new THREE.TorusGeometry(0.62 + i * 0.18, 0.014, 12, 48)),
          accentMat
        );
        ring.position.set(0, 0.04, -0.14);
        group.add(ring);
        inst.voiceRings.push(ring);
      }

      inst.waveformBars = [];
      const barGeo = this.track(new THREE.BoxGeometry(0.045, 0.28, 0.045));
      for (let i = 0; i < 7; i++) {
        const bar = new THREE.Mesh(barGeo, accentMat);
        bar.position.set(-0.66 + (i < 3 ? i * 0.08 : 0.92 + (i - 3) * 0.08), -0.1, 0.08);
        group.add(bar);
        inst.waveformBars.push(bar);
      }
    } else if (project.deviceForm === 'ml-pipeline') {
      // 4 animated pipeline cubes beneath display representing Data -> Scale -> KNN -> Matrix
      inst.gridNodes = [];
      const cubeGeo = this.track(new THREE.BoxGeometry(0.18, 0.18, 0.18));
      for (let i = 0; i < 4; i++) {
        const cube = new THREE.Mesh(cubeGeo, accentMat);
        cube.position.set(-0.66 + i * 0.44, -h * 0.5 - 0.18, 0.14);
        group.add(cube);
        inst.gridNodes.push(cube);
      }
      const rail = new THREE.Mesh(
        this.track(new THREE.CylinderGeometry(0.012, 0.012, 1.38, 12)),
        this.trackMat(
          new THREE.MeshStandardMaterial({
            color: secondaryColor,
            emissive: secondaryColor,
            emissiveIntensity: 0.45,
          })
        )
      );
      rail.rotation.z = Math.PI * 0.5;
      rail.position.set(0, -h * 0.5 - 0.18, 0.14);
      group.add(rail);
    } else if (project.deviceForm === 'terminal-voice') {
      // Minimal waveform strip for Jarvis mini-project
      inst.waveformBars = [];
      const barGeo = this.track(new THREE.BoxGeometry(0.04, 0.22, 0.04));
      for (let i = 0; i < 5; i++) {
        const bar = new THREE.Mesh(barGeo, accentMat);
        bar.position.set(-0.22 + i * 0.11, -h * 0.5 - 0.16, 0.08);
        group.add(bar);
        inst.waveformBars.push(bar);
      }
    }

    this.markProjectId(group, project.id);
    group.position.copy(homePos);
    group.rotation.copy(homeRot);
    this.add(group);
    this.installations.push(inst);
  }

  public setSelectedProject(id: string | null) {
    if (id) {
      this.selectedId = id;
    }
  }

  public setSelectedDevice(id: string | null) {
    this.setSelectedProject(id);
  }

  public update(elapsed: number, delta: number, fade: number, reducedMotion: boolean) {
    const show = fade > 0.01;
    this.visible = show;
    if (!show) return;

    const damp = reducedMotion ? 20 : 4.2;
    this.chassisMat.opacity = fade * 0.96;

    this.installations.forEach((inst, i) => {
      const isFocused = inst.id === this.selectedId;
      const targetPos = isFocused ? inst.focusPos : inst.homePos;
      const recedeZ = !isFocused ? -1.05 : 0;
      const drift = reducedMotion ? 0 : Math.sin(elapsed * 0.72 + i * 1.15) * 0.03;

      inst.group.position.x = THREE.MathUtils.damp(inst.group.position.x, targetPos.x, damp, delta);
      inst.group.position.y = THREE.MathUtils.damp(
        inst.group.position.y,
        targetPos.y + drift,
        damp,
        delta
      );
      inst.group.position.z = THREE.MathUtils.damp(
        inst.group.position.z,
        targetPos.z + recedeZ,
        damp,
        delta
      );

      const targetRotY = isFocused ? 0 : inst.homeRot.y;
      const targetRotX = isFocused ? -0.02 : inst.homeRot.x;
      inst.group.rotation.x = THREE.MathUtils.damp(inst.group.rotation.x, targetRotX, damp, delta);
      inst.group.rotation.y = THREE.MathUtils.damp(inst.group.rotation.y, targetRotY, damp, delta);

      const dimFactor = isFocused ? 0.98 : 0.34;
      inst.screenMat.opacity = fade * dimFactor;
      inst.screenMat.emissiveIntensity = isFocused ? 0.56 : 0.16;
      inst.edgeMat.opacity = fade * (isFocused ? 1.0 : 0.28);
      inst.accentMat.opacity = fade * (isFocused ? 0.95 : 0.32);

      if (!reducedMotion) {
        if (inst.pulsePackets) {
          for (const pkt of inst.pulsePackets) {
            const t = (elapsed * pkt.speed + pkt.offset) % 1;
            pkt.mesh.position.lerpVectors(pkt.start, pkt.end, t);
            pkt.mesh.scale.setScalar(0.8 + Math.sin(t * Math.PI) * 0.5);
          }
        }
        if (inst.gridNodes) {
          inst.gridNodes.forEach((node, idx) => {
            const s = 0.72 + Math.sin(elapsed * 2.1 + idx * 0.7) * 0.28;
            if (inst.project.deviceForm === 'energy-grid') {
              node.scale.y = s;
            } else {
              node.rotation.y = elapsed * 0.8 + idx * 0.5;
              node.scale.setScalar(0.9 + Math.sin(elapsed * 2.0 + idx * 0.8) * 0.12);
            }
          });
        }
        if (inst.waveformBars) {
          inst.waveformBars.forEach((bar, idx) => {
            const amp = 0.45 + Math.abs(Math.sin(elapsed * 3.2 + idx * 0.85)) * 1.15;
            bar.scale.y = amp;
          });
        }
        if (inst.voiceRings) {
          inst.voiceRings.forEach((ring, idx) => {
            const sc = 0.94 + Math.sin(elapsed * 1.6 + idx * 1.5) * 0.08;
            ring.scale.setScalar(sc);
            ring.rotation.z = elapsed * (idx === 0 ? 0.2 : -0.16);
          });
        }
      }
    });
  }

  public dispose() {
    for (const geo of this.geometries) geo.dispose();
    for (const mat of this.materialsList) mat.dispose();
    for (const tex of this.textures) tex.dispose();
  }
}
