import * as THREE from 'three';
import type { GatewayMaterialSet } from './GatewayMaterials';

interface SignalTrack {
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
}

const _dummy = new THREE.Object3D();
const _vec = new THREE.Vector3();

function createRoundedSquareShape(half: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-half + radius, -half);
  s.lineTo(half - radius, -half);
  s.quadraticCurveTo(half, -half, half, -half + radius);
  s.lineTo(half, half - radius);
  s.quadraticCurveTo(half, half, half - radius, half);
  s.lineTo(-half + radius, half);
  s.quadraticCurveTo(-half, half, -half, half - radius);
  s.lineTo(-half, -half + radius);
  s.quadraticCurveTo(-half, -half, -half + radius, -half);
  return s;
}

function createRoundedSquarePath(half: number, radius: number): THREE.Path {
  const p = new THREE.Path();
  p.moveTo(-half + radius, -half);
  p.lineTo(half - radius, -half);
  p.quadraticCurveTo(half, -half, half, -half + radius);
  p.lineTo(half, half - radius);
  p.quadraticCurveTo(half, half, half - radius, half);
  p.lineTo(-half + radius, half);
  p.quadraticCurveTo(-half, half, -half, half - radius);
  p.lineTo(-half, -half + radius);
  p.quadraticCurveTo(-half, -half, -half + radius, -half);
  return p;
}

/**
 * Architectural multi-layer exploded Application Processor.
 * Built directly from the approved hero hardware concept:
 *   Motherboard Trace Plane -> LGA Gold-Pin Package -> Silver Optical Plate
 *   -> Chiplet Die Matrix -> Frosted Glass Interposer -> Copper Frame
 *   -> Brushed Titanium IHS Lid with laser-etched PC monogram.
 */
export class ProcessorCore extends THREE.Group {
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly extraMaterials: THREE.Material[] = [];
  private readonly materials: GatewayMaterialSet;

  private readonly stackLayers: {
    group: THREE.Group;
    closedY: number;
    openY: number;
  }[] = [];
  private readonly signalTracks: SignalTrack[] = [];
  private signalPackets!: THREE.InstancedMesh;
  private cornerPillars!: THREE.InstancedMesh;
  private glassEdgeMat!: THREE.LineBasicMaterial;
  private pillarMat!: THREE.MeshBasicMaterial;
  private currentExplode = 0.42;
  private currentCorridor = 0;
  private signalPhase = 0;

  constructor(materials: GatewayMaterialSet) {
    super();
    this.name = 'ApplicationProcessorCore';
    this.materials = materials;

    this.buildMotherboardPlane();
    this.buildLayer0_PackageSubstrate();
    this.buildLayer1_SilverInterposer();
    this.buildLayer2_ComputeDieMatrix();
    this.buildLayer3_GlassPlate();
    this.buildLayer4_CopperFrame();
    this.buildLayer5_IHSLid();
    this.buildAlignmentGuides();
  }

  private track<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  private registerLayer(group: THREE.Group, closedY: number, openY: number) {
    group.position.y = THREE.MathUtils.lerp(closedY, openY, this.currentExplode);
    this.add(group);
    this.stackLayers.push({ group, closedY, openY });
  }

  /**
   * Wide beveled motherboard surface with radiating copper & cyan circuit buses
   * and gliding signal packets.
   */
  private buildMotherboardPlane() {
    const base = new THREE.Group();
    base.name = 'MotherboardBase';

    const boardGeo = this.track(new THREE.PlaneGeometry(4.4, 4.4));
    const boardMesh = new THREE.Mesh(boardGeo, this.materials.motherboard);
    boardMesh.rotation.x = -Math.PI / 2;
    boardMesh.position.y = -0.02;
    base.add(boardMesh);

    // Subtle raised signal tubes radiating outward from all 4 sides
    for (let side = 0; side < 4; side++) {
      const angle = (side * Math.PI) / 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      const offsets = [-0.46, -0.18, 0.18, 0.46];
      offsets.forEach((off, i) => {
        const pts = [
          new THREE.Vector3(off, -0.01, 0.86),
          new THREE.Vector3(off, -0.01, 1.24 + (i % 2) * 0.14),
          new THREE.Vector3(off * 1.48, -0.01, 1.56 + (i % 2) * 0.14),
          new THREE.Vector3(off * 1.6, -0.01, 2.02),
        ].map(
          (v) => new THREE.Vector3(v.x * cos + v.z * sin, v.y, -v.x * sin + v.z * cos)
        );

        const curve = new THREE.CatmullRomCurve3(pts);
        const tubeGeo = this.track(new THREE.TubeGeometry(curve, 18, 0.007, 6, false));
        const mat = i % 2 === 0 ? this.materials.accentCyan : this.materials.goldPins;
        base.add(new THREE.Mesh(tubeGeo, mat));

        this.signalTracks.push({
          curve,
          speed: 0.2 + (i % 3) * 0.075,
          offset: (side * 0.23 + i * 0.21) % 1,
        });
      });
    }

    // Animated signal nodes gliding along the motherboard buses
    const packetGeo = this.track(new THREE.BoxGeometry(0.02, 0.018, 0.09));
    this.signalPackets = new THREE.InstancedMesh(
      packetGeo,
      this.materials.signalPacket,
      this.signalTracks.length
    );
    this.signalPackets.frustumCulled = false;
    base.add(this.signalPackets);

    this.registerLayer(base, -0.02, -0.44);
  }

  /**
   * Bottom LGA processor package with gleaming perimeter gold micro-pins.
   */
  private buildLayer0_PackageSubstrate() {
    const layer = new THREE.Group();
    layer.name = 'Layer0_PackageSubstrate';

    const shape = createRoundedSquareShape(0.84, 0.06);
    const geo = this.track(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.065,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.016,
        bevelSegments: 2,
      })
    );
    geo.rotateX(-Math.PI / 2);
    const body = new THREE.Mesh(geo, this.materials.packageBody);
    layer.add(body);

    // Dense instanced perimeter gold pins
    const perSide = 22;
    const pinGeo = this.track(new THREE.BoxGeometry(0.022, 0.036, 0.088));
    const pins = new THREE.InstancedMesh(pinGeo, this.materials.goldPins, perSide * 4);
    let idx = 0;
    for (let s = 0; s < 4; s++) {
      const ang = (s * Math.PI) / 2;
      for (let i = 0; i < perSide; i++) {
        const t = (i / (perSide - 1) - 0.5) * 1.48;
        const r = 0.875;
        _dummy.position.set(
          Math.sin(ang) * r + Math.cos(ang) * t,
          0.022,
          Math.cos(ang) * r - Math.sin(ang) * t
        );
        _dummy.rotation.set(0, ang, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        pins.setMatrixAt(idx++, _dummy.matrix);
      }
    }
    pins.instanceMatrix.needsUpdate = true;
    pins.computeBoundingSphere();
    layer.add(pins);

    // Subtle glowing accent rails inlaid along edges
    const railGeo = this.track(new THREE.BoxGeometry(1.18, 0.01, 0.016));
    const rails: [number, number, boolean][] = [
      [0, 0.78, false],
      [0, -0.78, false],
      [0.78, 0, true],
      [-0.78, 0, true],
    ];
    for (const [rx, rz, rot] of rails) {
      const rail = new THREE.Mesh(
        railGeo,
        rot ? this.materials.accentViolet : this.materials.accentCyan
      );
      rail.position.set(rx, 0.082, rz);
      if (rot) rail.rotation.y = Math.PI / 2;
      layer.add(rail);
    }

    this.registerLayer(layer, 0.01, -0.34);
  }

  /**
   * Machined brushed-silver optical plate sitting above the LGA package.
   */
  private buildLayer1_SilverInterposer() {
    const layer = new THREE.Group();
    layer.name = 'Layer1_SilverInterposer';

    const shape = createRoundedSquareShape(0.76, 0.055);
    const geo = this.track(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.028,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.012,
        bevelSegments: 2,
      })
    );
    geo.rotateX(-Math.PI / 2);
    const plate = new THREE.Mesh(geo, this.materials.silverPlate);
    layer.add(plate);

    // Recessed inner dark channel
    const grooveGeo = this.track(new THREE.BoxGeometry(1.18, 0.008, 1.18));
    const groove = new THREE.Mesh(grooveGeo, this.materials.packageBody);
    groove.position.y = 0.036;
    layer.add(groove);

    this.registerLayer(layer, 0.068, -0.06);
  }

  /**
   * Exposed multi-chiplet compute die matrix with raised micro-blocks & glowing core overlay.
   */
  private buildLayer2_ComputeDieMatrix() {
    const layer = new THREE.Group();
    layer.name = 'Layer2_ComputeDieMatrix';

    // Backing silicon slab
    const baseGeo = this.track(new THREE.BoxGeometry(1.12, 0.032, 1.12));
    const baseMesh = new THREE.Mesh(baseGeo, this.materials.packageBody);
    layer.add(baseMesh);

    // High-resolution lithography chiplet face
    const faceGeo = this.track(new THREE.PlaneGeometry(1.08, 1.08));
    const face = new THREE.Mesh(faceGeo, this.materials.dieSurface);
    face.rotation.x = -Math.PI / 2;
    face.position.y = 0.018;
    layer.add(face);

    // Physical raised silicon die chiplets for genuine specular relief
    const chipGeo = this.track(new THREE.BoxGeometry(0.18, 0.026, 0.24));
    const chipPositions = [
      [-0.24, -0.18],
      [0.0, -0.18],
      [0.24, -0.18],
      [-0.24, 0.18],
      [0.0, 0.18],
      [0.24, 0.18],
    ];
    for (const [cx, cz] of chipPositions) {
      const chip = new THREE.Mesh(chipGeo, this.materials.silverPlate);
      chip.position.set(cx, 0.03, cz);
      layer.add(chip);
    }

    // Animated shader core intelligence overlay
    const glowGeo = this.track(new THREE.PlaneGeometry(0.92, 0.92));
    const glow = new THREE.Mesh(glowGeo, this.materials.dieGlowShader);
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.048;
    glow.renderOrder = 2;
    layer.add(glow);

    this.registerLayer(layer, 0.105, 0.22);
  }

  /**
   * Ultra-thin optical glass plate adding architectural refraction depth between die and frame.
   */
  private buildLayer3_GlassPlate() {
    const layer = new THREE.Group();
    layer.name = 'Layer3_GlassPlate';

    const geo = this.track(new THREE.BoxGeometry(1.24, 0.016, 1.24));
    const plate = new THREE.Mesh(geo, this.materials.glassPlate);
    plate.renderOrder = 3;
    layer.add(plate);

    const edgeGeo = this.track(new THREE.EdgesGeometry(geo));
    this.glassEdgeMat = new THREE.LineBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.42,
    });
    this.extraMaterials.push(this.glassEdgeMat);
    layer.add(new THREE.LineSegments(edgeGeo, this.glassEdgeMat));

    this.registerLayer(layer, 0.132, 0.42);
  }

  /**
   * Signature hollow chamfered brushed-copper frame (matching reference Image 02).
   */
  private buildLayer4_CopperFrame() {
    const layer = new THREE.Group();
    layer.name = 'Layer4_CopperFrame';

    const frameShape = createRoundedSquareShape(0.74, 0.075);
    frameShape.holes.push(createRoundedSquarePath(0.56, 0.045));

    const geo = this.track(
      new THREE.ExtrudeGeometry(frameShape, {
        depth: 0.068,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.016,
        bevelSegments: 3,
      })
    );
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, this.materials.copperFrame);
    layer.add(mesh);

    // Subtle corner alignment standoffs on the copper frame
    const postGeo = this.track(new THREE.CylinderGeometry(0.032, 0.036, 0.095, 16));
    const corners = [
      [-0.63, -0.63],
      [0.63, -0.63],
      [-0.63, 0.63],
      [0.63, 0.63],
    ];
    for (const [x, z] of corners) {
      const post = new THREE.Mesh(postGeo, this.materials.goldPins);
      post.position.set(x, 0.04, z);
      layer.add(post);
    }

    this.registerLayer(layer, 0.14, 0.66);
  }

  /**
   * Heavy chamfered titanium Integrated Heat Spreader (IHS) lid with laser-etched PC monogram.
   */
  private buildLayer5_IHSLid() {
    const layer = new THREE.Group();
    layer.name = 'Layer5_IHSLid';

    const shape = createRoundedSquareShape(0.7, 0.085);
    const geo = this.track(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.072,
        bevelEnabled: true,
        bevelThickness: 0.022,
        bevelSize: 0.024,
        bevelSegments: 4,
      })
    );
    geo.rotateX(-Math.PI / 2);
    const lid = new THREE.Mesh(geo, this.materials.ihsLid);
    layer.add(lid);

    // Top laser-etched PC monogram cap surface
    const capGeo = this.track(new THREE.PlaneGeometry(1.24, 1.24));
    const cap = new THREE.Mesh(capGeo, this.materials.ihsEtchMat);
    cap.rotation.x = -Math.PI / 2;
    cap.position.y = 0.096;
    layer.add(cap);

    // Crisp side accent strip
    const stripGeo = this.track(new THREE.BoxGeometry(0.54, 0.012, 0.014));
    const strip = new THREE.Mesh(stripGeo, this.materials.accentCyan);
    strip.position.set(0, 0.036, 0.728);
    layer.add(strip);

    this.registerLayer(layer, 0.19, 1.02);
  }

  /**
   * Subtle vertical corner registration rods appearing softly as the stack separates.
   */
  private buildAlignmentGuides() {
    const pillarGeo = this.track(new THREE.CylinderGeometry(0.0055, 0.0055, 1, 8));
    this.pillarMat = new THREE.MeshBasicMaterial({
      color: 0xd98a52,
      transparent: true,
      opacity: 0.35,
    });
    this.extraMaterials.push(this.pillarMat);

    this.cornerPillars = new THREE.InstancedMesh(pillarGeo, this.pillarMat, 4);
    this.cornerPillars.frustumCulled = false;
    const corners = [
      [-0.63, -0.63],
      [0.63, -0.63],
      [-0.63, 0.63],
      [0.63, 0.63],
    ];
    corners.forEach(([x, z], i) => {
      _dummy.position.set(x, 0.25, z);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 0.5, 1);
      _dummy.updateMatrix();
      this.cornerPillars.setMatrixAt(i, _dummy.matrix);
    });
    this.cornerPillars.instanceMatrix.needsUpdate = true;
    this.add(this.cornerPillars);
  }

  public update(
    elapsed: number,
    delta: number,
    targetExplode: number,
    reducedMotion: boolean,
    corridorSpread = 0,
    pathReveal = 0.35,
    signalSpeed = 1,
    fade = 1,
    liteMode = false
  ) {
    const isVisible = fade > 0.01;
    this.visible = isVisible;
    if (!isVisible) return;

    const damp = reducedMotion ? 20 : 4.2;
    this.currentExplode = THREE.MathUtils.damp(
      this.currentExplode,
      THREE.MathUtils.clamp(targetExplode, 0, 1),
      damp,
      delta
    );
    this.currentCorridor = THREE.MathUtils.damp(
      this.currentCorridor,
      THREE.MathUtils.clamp(corridorSpread, 0, 1),
      damp,
      delta
    );

    // Smooth vertical layer separation across all 6 hardware strata + extra Stage C corridor clearance
    for (let i = 0; i < this.stackLayers.length; i++) {
      const layer = this.stackLayers[i];
      const baseY = THREE.MathUtils.lerp(layer.closedY, layer.openY, this.currentExplode);
      // Lower strata push slightly down, upper strata lift higher so camera threads between them cleanly
      const corridorOffset = i <= 2 ? -0.34 * this.currentCorridor * (3 - i) * 0.45 : 0.46 * this.currentCorridor * (i - 2) * 0.55;
      layer.group.position.y = baseY + corridorOffset;
    }

    // Stretch corner alignment guides cleanly from package base to IHS lid
    const bottomY = this.stackLayers[1]?.group.position.y ?? 0;
    const topY = this.stackLayers[this.stackLayers.length - 1]?.group.position.y ?? 0.5;
    const span = Math.max(0.05, topY - bottomY);
    const midY = (bottomY + topY) / 2;
    const corners = [
      [-0.63, -0.63],
      [0.63, -0.63],
      [-0.63, 0.63],
      [0.63, 0.63],
    ];
    for (let i = 0; i < 4; i++) {
      _dummy.position.set(corners[i][0], midY, corners[i][1]);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, span, 1);
      _dummy.updateMatrix();
      this.cornerPillars.setMatrixAt(i, _dummy.matrix);
    }
    this.cornerPillars.instanceMatrix.needsUpdate = true;
    this.cornerPillars.visible = !liteMode && this.currentExplode > 0.08;

    // Fade extra local materials alongside shared GatewayMaterials
    this.glassEdgeMat.opacity = (liteMode ? 0.28 : 0.42 + pathReveal * 0.25) * fade;
    this.pillarMat.opacity = (liteMode ? 0.18 : 0.35) * fade;
    this.materials.setOpacityFactor(fade);

    // Glide luminous signal packets smoothly along motherboard buses (fewer active in Lite preset)
    if (!reducedMotion) {
      this.signalPhase += delta * signalSpeed;
    }
    const packetStride = liteMode ? 2 : 1;
    for (let i = 0; i < this.signalTracks.length; i++) {
      if (liteMode && i % packetStride !== 0) {
        _dummy.scale.set(0, 0, 0);
        _dummy.updateMatrix();
        this.signalPackets.setMatrixAt(i, _dummy.matrix);
        continue;
      }
      const track = this.signalTracks[i];
      const u = reducedMotion ? track.offset : (this.signalPhase * track.speed + track.offset) % 1;
      track.curve.getPointAt(u, _vec);
      _dummy.position.copy(_vec);
      _dummy.position.y += 0.012;
      const tan = track.curve.getTangentAt(u);
      _dummy.rotation.set(0, Math.atan2(tan.x, tan.z), 0);
      const fadeWave = Math.sin(u * Math.PI);
      const boost = 0.8 + pathReveal * 0.45;
      _dummy.scale.set((0.8 + fadeWave * 0.4) * boost, 1, (0.5 + fadeWave * 1.1) * boost);
      _dummy.updateMatrix();
      this.signalPackets.setMatrixAt(i, _dummy.matrix);
    }
    this.signalPackets.instanceMatrix.needsUpdate = true;

    this.materials.update(reducedMotion ? 0 : elapsed, this.currentExplode, pathReveal);
  }

  public dispose() {
    for (const geo of this.geometries) {
      geo.dispose();
    }
    for (const mat of this.extraMaterials) {
      mat.dispose();
    }
  }
}
