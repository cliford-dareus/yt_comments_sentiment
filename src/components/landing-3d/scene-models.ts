import * as THREE from "three";
import type { ShowcaseMaterialSet } from "./materials";
import type { InspectablePart, ShowcaseMode } from "./types";

export interface ExplodableLayer {
  group: THREE.Group;
  restY: number;
  explodeOffsetY: number;
}

export interface SpectrumBarEntry {
  mesh: THREE.Mesh;
  baseScaleY: number;
  phase: number;
  kind: "positive" | "insight" | "question" | "triage";
}

export interface PulseTrack {
  curve: THREE.CatmullRomCurve3;
  bead: THREE.Mesh;
  speed: number;
  offset: number;
}

export interface SentimentShowcaseRig {
  root: THREE.Group;
  plinthGroup: THREE.Group;
  dialGroup: THREE.Group;
  coreGroup: THREE.Group;
  clustersGroup: THREE.Group;
  triageGroup: THREE.Group;
  innerCoreMesh: THREE.Mesh;
  gimbalOuter: THREE.Mesh;
  gimbalInner: THREE.Mesh;
  clusterInstances: THREE.InstancedMesh;
  layers: ExplodableLayer[];
  spectrumBars: SpectrumBarEntry[];
  pulseTracks: PulseTrack[];
  interactiveTargets: THREE.Object3D[];
  geometries: THREE.BufferGeometry[];
  update: (
    elapsed: number,
    delta: number,
    explodeFactor: number,
    activeMode: ShowcaseMode
  ) => void;
  dispose: () => void;
}

function makeInspectable(
  object: THREE.Object3D,
  part: InspectablePart,
  targets: THREE.Object3D[]
) {
  object.userData.inspect = part;
  targets.push(object);
}

export function buildSentimentShowcase(
  mats: ShowcaseMaterialSet
): SentimentShowcaseRig {
  const geometries: THREE.BufferGeometry[] = [];
  const interactiveTargets: THREE.Object3D[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
    geometries.push(geo);
    return geo;
  };

  const root = new THREE.Group();

  // Ground stage floor + soft contact shadow
  const floorGeo = trackGeo(new THREE.CircleGeometry(18, 64));
  floorGeo.rotateX(-Math.PI / 2);
  const floorMesh = new THREE.Mesh(floorGeo, mats.stageFloor);
  floorMesh.position.y = 0;
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  const shadowGeo = trackGeo(new THREE.PlaneGeometry(5.6, 5.6));
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMesh = new THREE.Mesh(shadowGeo, mats.contactShadow);
  shadowMesh.position.y = 0.004;
  root.add(shadowMesh);

  // =========================================================================
  // LAYER 0: Architectural Plinth Base (grounded at y = 0)
  // =========================================================================
  const plinthGroup = new THREE.Group();
  const plinthProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(2.38, 0.0),
    new THREE.Vector2(2.38, 0.09),
    new THREE.Vector2(2.26, 0.16),
    new THREE.Vector2(2.08, 0.17),
    new THREE.Vector2(2.02, 0.27),
    new THREE.Vector2(1.52, 0.28),
    new THREE.Vector2(1.46, 0.34),
    new THREE.Vector2(0.0, 0.34),
  ];
  const plinthGeo = trackGeo(new THREE.LatheGeometry(plinthProfile, 64));
  const plinthMesh = new THREE.Mesh(plinthGeo, mats.plinthBase);
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  makeInspectable(
    plinthMesh,
    {
      id: "plinth",
      label: "Quota & Sync Foundation",
      category: "Ingestion Bus",
      metric: "10,000 units/day",
      summary:
        "Durable background job queue with soft daily YouTube quota guardrails.",
      target: [0, 0.45, 0],
      cameraOffset: [4.3, 2.2, 4.4],
    },
    interactiveTargets
  );
  plinthGroup.add(plinthMesh);

  const collarGeo = trackGeo(
    new THREE.CylinderGeometry(2.04, 2.1, 0.06, 64, 1, true)
  );
  const collarMesh = new THREE.Mesh(collarGeo, mats.calibrationRing);
  collarMesh.position.y = 0.21;
  collarMesh.castShadow = true;
  plinthGroup.add(collarMesh);

  const bezelGeo = trackGeo(new THREE.TorusGeometry(1.5, 0.036, 20, 72));
  bezelGeo.rotateX(Math.PI / 2);
  const bezelMesh = new THREE.Mesh(bezelGeo, mats.anodizedCollar);
  bezelMesh.position.y = 0.345;
  bezelMesh.castShadow = true;
  plinthGroup.add(bezelMesh);

  const tickGeo = trackGeo(new THREE.BoxGeometry(0.024, 0.008, 0.11));
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2;
    const tick = new THREE.Mesh(tickGeo, mats.dialTickMark);
    const radius = i % 3 === 0 ? 1.84 : 1.87;
    tick.position.set(
      Math.sin(angle) * radius,
      0.285,
      Math.cos(angle) * radius
    );
    tick.rotation.y = angle;
    tick.scale.z = i % 3 === 0 ? 1.35 : 0.75;
    plinthGroup.add(tick);
  }
  root.add(plinthGroup);

  // =========================================================================
  // LAYER 1: Sentiment Spectrum Dial (24 extruded spectrum bars)
  // =========================================================================
  const dialGroup = new THREE.Group();
  const dialRestY = 0.36;
  dialGroup.position.y = dialRestY;

  const barShape = new THREE.Shape();
  const bw = 0.085;
  const bd = 0.14;
  barShape.moveTo(-bw / 2, -bd / 2);
  barShape.lineTo(bw / 2, -bd / 2);
  barShape.lineTo(bw / 2, bd / 2);
  barShape.lineTo(-bw / 2, bd / 2);
  barShape.closePath();

  const barGeo = trackGeo(
    new THREE.ExtrudeGeometry(barShape, {
      depth: 1,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.014,
      bevelSegments: 2,
    })
  );
  barGeo.rotateX(-Math.PI / 2);

  const spectrumBars: SpectrumBarEntry[] = [];
  const barKinds: SpectrumBarEntry["kind"][] = [
    "positive",
    "positive",
    "positive",
    "insight",
    "insight",
    "question",
    "positive",
    "triage",
  ];
  const barCounts = 24;
  for (let i = 0; i < barCounts; i++) {
    const angle = (i / barCounts) * Math.PI * 2;
    const kind = barKinds[i % barKinds.length];
    const mat =
      kind === "positive"
        ? mats.barPositive
        : kind === "insight"
          ? mats.barInsight
          : kind === "question"
            ? mats.barQuestion
            : mats.barTriage;

    const baseScaleY =
      kind === "positive"
        ? 0.42 + (i % 3) * 0.11
        : kind === "insight"
          ? 0.38 + ((i + 1) % 3) * 0.09
          : kind === "question"
            ? 0.32 + (i % 2) * 0.1
            : 0.24 + (i % 2) * 0.07;

    const bar = new THREE.Mesh(barGeo, mat);
    const radius = 1.24;
    bar.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
    bar.rotation.y = angle;
    bar.scale.y = baseScaleY;
    bar.castShadow = true;
    bar.receiveShadow = true;

    makeInspectable(
      bar,
      {
        id: `spectrum-${i}`,
        label:
          kind === "positive"
            ? "Positive Praise Signal"
            : kind === "insight"
              ? "High-Confidence Theme"
              : kind === "question"
                ? "Viewer Question Thread"
                : "Needs Creator Triage",
        category: "Sentiment Dial",
        metric:
          kind === "positive"
            ? "62% share"
            : kind === "insight"
              ? "0.91 confidence"
              : kind === "question"
                ? "18 open asks"
                : "Priority queue",
        summary:
          "Real-time comment sentiment distribution across analyzed top-level threads.",
        target: [0, 0.72, 0],
        cameraOffset: [4.2, 2.5, 4.6],
      },
      interactiveTargets
    );

    dialGroup.add(bar);
    spectrumBars.push({
      mesh: bar,
      baseScaleY,
      phase: i * 0.42,
      kind,
    });
  }

  const carrierGeo = trackGeo(new THREE.TorusGeometry(1.24, 0.04, 18, 64));
  carrierGeo.rotateX(Math.PI / 2);
  const carrierMesh = new THREE.Mesh(carrierGeo, mats.calibrationRing);
  carrierMesh.position.y = 0.02;
  dialGroup.add(carrierMesh);
  root.add(dialGroup);

  // =========================================================================
  // LAYER 2: Central Optical Sentiment Prism & Gimbal Core
  // =========================================================================
  const coreGroup = new THREE.Group();
  const coreRestY = 1.48;
  coreGroup.position.y = coreRestY;

  const octShape = new THREE.Shape();
  const prismR = 0.72;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * prismR;
    const y = Math.sin(a) * prismR;
    if (i === 0) octShape.moveTo(x, y);
    else octShape.lineTo(x, y);
  }
  octShape.closePath();

  const prismGeo = trackGeo(
    new THREE.ExtrudeGeometry(octShape, {
      depth: 1.04,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.08,
      bevelSegments: 3,
    })
  );
  prismGeo.center();
  prismGeo.rotateX(Math.PI / 2);

  const prismMesh = new THREE.Mesh(prismGeo, mats.prismGlass);
  prismMesh.castShadow = true;
  makeInspectable(
    prismMesh,
    {
      id: "sentiment-prism",
      label: "Gemini Sentiment Prism",
      category: "Classification Engine",
      metric: "94.2% scoring accuracy",
      summary:
        "Evaluates nuance, sarcasm, and creator-specific feedback across every comment.",
      target: [0, 1.48, 0],
      cameraOffset: [4.4, 2.9, 4.9],
    },
    interactiveTargets
  );
  coreGroup.add(prismMesh);

  const innerCoreGeo = trackGeo(new THREE.IcosahedronGeometry(0.36, 1));
  const innerCoreMesh = new THREE.Mesh(innerCoreGeo, mats.innerCore);
  makeInspectable(
    innerCoreMesh,
    {
      id: "ai-core",
      label: "Grounded Context Core",
      category: "Semantic Memory",
      metric: "Zero hallucinations",
      summary:
        "Embeds video comments so every chat answer cites real viewer quotes.",
      target: [0, 1.48, 0],
      cameraOffset: [3.8, 2.6, 4.2],
    },
    interactiveTargets
  );
  coreGroup.add(innerCoreMesh);

  const gimbalOuterGeo = trackGeo(new THREE.TorusGeometry(0.96, 0.026, 20, 72));
  const gimbalOuter = new THREE.Mesh(gimbalOuterGeo, mats.gimbalMetal);
  gimbalOuter.rotation.set(0.45, 0.2, 0.3);
  gimbalOuter.castShadow = true;
  coreGroup.add(gimbalOuter);

  const gimbalInnerGeo = trackGeo(new THREE.TorusGeometry(0.56, 0.018, 16, 56));
  const gimbalInner = new THREE.Mesh(gimbalInnerGeo, mats.anodizedCollar);
  gimbalInner.rotation.set(-0.55, 0.4, 0.15);
  coreGroup.add(gimbalInner);

  const stemProfile = [
    new THREE.Vector2(0.0, -1.06),
    new THREE.Vector2(0.42, -1.06),
    new THREE.Vector2(0.36, -0.94),
    new THREE.Vector2(0.24, -0.78),
    new THREE.Vector2(0.24, -0.64),
    new THREE.Vector2(0.44, -0.6),
    new THREE.Vector2(0.0, -0.6),
  ];
  const stemGeo = trackGeo(new THREE.LatheGeometry(stemProfile, 48));
  const stemMesh = new THREE.Mesh(stemGeo, mats.anodizedCollar);
  stemMesh.castShadow = true;
  stemMesh.receiveShadow = true;
  coreGroup.add(stemMesh);

  root.add(coreGroup);

  // =========================================================================
  // LAYER 3: Theme Cluster Orbit (48 Instanced comment nodes + signal arcs)
  // =========================================================================
  const clustersGroup = new THREE.Group();
  const clustersRestY = 1.48;
  clustersGroup.position.y = clustersRestY;

  const nodeGeo = trackGeo(new THREE.OctahedronGeometry(0.085, 1));
  const clusterCount = 48;
  const clusterInstances = new THREE.InstancedMesh(
    nodeGeo,
    mats.clusterNodes,
    clusterCount
  );
  clusterInstances.castShadow = true;

  const dummy = new THREE.Object3D();
  const palette = [
    new THREE.Color("#7C5CFC"),
    new THREE.Color("#10B981"),
    new THREE.Color("#38BDF8"),
    new THREE.Color("#F59E0B"),
  ];

  for (let i = 0; i < clusterCount; i++) {
    const ring = i % 3;
    const radius = ring === 0 ? 1.56 : ring === 1 ? 1.88 : 2.15;
    const angle = (i / clusterCount) * Math.PI * 2 + ring * 0.42;
    const yWave = Math.sin(angle * 3 + ring) * 0.34 + (ring - 1) * 0.22;
    const scale = ring === 0 ? 1.15 : ring === 1 ? 0.92 : 0.78;

    dummy.position.set(
      Math.cos(angle) * radius,
      yWave,
      Math.sin(angle) * radius
    );
    dummy.rotation.set(angle * 0.5, angle, 0.35);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    clusterInstances.setMatrixAt(i, dummy.matrix);
    clusterInstances.setColorAt(i, palette[i % palette.length]);
  }
  clusterInstances.instanceMatrix.needsUpdate = true;
  if (clusterInstances.instanceColor) {
    clusterInstances.instanceColor.needsUpdate = true;
  }
  clusterInstances.computeBoundingSphere();

  makeInspectable(
    clusterInstances,
    {
      id: "theme-clusters",
      label: "Theme Cluster Orbit",
      category: "Topic Grouping",
      metric: "48 comment clusters",
      summary:
        "Groups praise, tutorials requested, audio notes, and sponsorships into clear themes.",
      target: [0, 1.55, 0],
      cameraOffset: [3.2, 4.2, 5.4],
    },
    interactiveTargets
  );
  clustersGroup.add(clusterInstances);

  const pulseTracks: PulseTrack[] = [];
  const beadGeo = trackGeo(new THREE.SphereGeometry(0.044, 14, 14));

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cos * 1.48, -1.12, sin * 1.48),
      new THREE.Vector3(cos * 1.65, -0.45, sin * 1.65),
      new THREE.Vector3(cos * 1.38, 0.28, sin * 1.38),
      new THREE.Vector3(cos * 0.72, 0.65, sin * 0.72),
    ]);
    const tubeGeo = trackGeo(
      new THREE.TubeGeometry(curve, 36, 0.014, 10, false)
    );
    const tubeMesh = new THREE.Mesh(tubeGeo, mats.fiberConduit);
    clustersGroup.add(tubeMesh);

    const beadMesh = new THREE.Mesh(beadGeo, mats.pulseBead);
    clustersGroup.add(beadMesh);
    pulseTracks.push({
      curve,
      bead: beadMesh,
      speed: 0.24 + i * 0.03,
      offset: i * 0.25,
    });
  }
  root.add(clustersGroup);

  // =========================================================================
  // LAYER 4: Triage Signal Collector Crown & Caliper Brackets
  // =========================================================================
  const triageGroup = new THREE.Group();
  const triageRestY = 2.38;
  triageGroup.position.y = triageRestY;

  const crownProfile = [
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.86, 0.0),
    new THREE.Vector2(0.92, 0.06),
    new THREE.Vector2(0.84, 0.14),
    new THREE.Vector2(0.62, 0.14),
    new THREE.Vector2(0.56, 0.05),
  ];
  const crownGeo = trackGeo(new THREE.LatheGeometry(crownProfile, 48));
  const crownMesh = new THREE.Mesh(crownGeo, mats.anodizedCollar);
  crownMesh.castShadow = true;
  makeInspectable(
    crownMesh,
    {
      id: "triage-crown",
      label: "Reply Triage Collector",
      category: "Action Queue",
      metric: "14 priority drafts",
      summary:
        "Routes urgent creator questions into the reply assistant for instant drafting.",
      target: [0, 2.25, 0],
      cameraOffset: [-4.2, 3.2, 4.6],
    },
    interactiveTargets
  );
  triageGroup.add(crownMesh);

  const bracketShape = new THREE.Shape();
  bracketShape.moveTo(0, -0.18);
  bracketShape.lineTo(0.24, -0.18);
  bracketShape.lineTo(0.28, -0.05);
  bracketShape.lineTo(0.18, 0.12);
  bracketShape.lineTo(0.04, 0.12);
  bracketShape.lineTo(0.04, 0.0);
  bracketShape.lineTo(0, 0.0);
  bracketShape.closePath();

  const bracketGeo = trackGeo(
    new THREE.ExtrudeGeometry(bracketShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    })
  );
  bracketGeo.translate(0, 0, -0.05);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.rotation.y = a;
    const bracket = new THREE.Mesh(bracketGeo, mats.caliperMetal);
    bracket.position.set(0.84, 0.04, 0);
    bracket.castShadow = true;
    holder.add(bracket);
    triageGroup.add(holder);
  }

  const beaconRingGeo = trackGeo(new THREE.TorusGeometry(0.72, 0.018, 16, 64));
  beaconRingGeo.rotateX(Math.PI / 2);
  const beaconRing = new THREE.Mesh(beaconRingGeo, mats.barInsight);
  beaconRing.position.y = 0.145;
  triageGroup.add(beaconRing);

  root.add(triageGroup);

  const layers: ExplodableLayer[] = [
    { group: plinthGroup, restY: 0, explodeOffsetY: 0 },
    { group: dialGroup, restY: dialRestY, explodeOffsetY: 0.42 },
    { group: coreGroup, restY: coreRestY, explodeOffsetY: 0.96 },
    { group: clustersGroup, restY: clustersRestY, explodeOffsetY: 1.08 },
    { group: triageGroup, restY: triageRestY, explodeOffsetY: 1.72 },
  ];

  const _beadPos = new THREE.Vector3();
  let currentExplode = 0;

  const update = (
    elapsed: number,
    delta: number,
    explodeFactor: number,
    activeMode: ShowcaseMode
  ) => {
    const safeElapsed = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
    const safeDelta = Number.isFinite(delta)
      ? Math.max(0, Math.min(delta, 0.1))
      : 0;
    const safeExplode = Number.isFinite(explodeFactor)
      ? THREE.MathUtils.clamp(explodeFactor, 0, 1)
      : 0;

    currentExplode = THREE.MathUtils.damp(
      currentExplode,
      safeExplode,
      6,
      safeDelta
    );

    for (const layer of layers) {
      layer.group.position.y =
        layer.restY + layer.explodeOffsetY * currentExplode;
    }

    coreGroup.rotation.y = safeElapsed * 0.22;
    innerCoreMesh.rotation.x = safeElapsed * 0.45;
    innerCoreMesh.rotation.z = safeElapsed * 0.32;
    const corePulse =
      activeMode === "core"
        ? 1.06 + Math.sin(safeElapsed * 2.6) * 0.05
        : 1 + Math.sin(safeElapsed * 1.8) * 0.025;
    innerCoreMesh.scale.setScalar(corePulse);

    gimbalOuter.rotation.y = safeElapsed * 0.38;
    gimbalOuter.rotation.x = 0.45 + Math.sin(safeElapsed * 0.8) * 0.12;
    gimbalInner.rotation.z = -safeElapsed * 0.52;

    clustersGroup.rotation.y =
      activeMode === "clusters" ? safeElapsed * 0.26 : safeElapsed * 0.14;
    triageGroup.rotation.y =
      activeMode === "triage" ? -safeElapsed * 0.32 : -safeElapsed * 0.12;

    for (const entry of spectrumBars) {
      const modeBoost =
        activeMode === "core" && entry.kind === "positive"
          ? 1.18
          : activeMode === "clusters" && entry.kind === "insight"
            ? 1.24
            : activeMode === "triage" &&
                (entry.kind === "triage" || entry.kind === "question")
              ? 1.32
              : 1.0;
      const wave = 1 + Math.sin(safeElapsed * 2.1 + entry.phase) * 0.12;
      const targetScale = entry.baseScaleY * modeBoost * wave;
      entry.mesh.scale.y = THREE.MathUtils.damp(
        entry.mesh.scale.y,
        targetScale,
        5,
        safeDelta
      );
    }

    for (const track of pulseTracks) {
      const rawT = (safeElapsed * track.speed + track.offset) % 1;
      const wrapped = rawT < 0 ? rawT + 1 : rawT;
      const t = Number.isFinite(wrapped)
        ? Math.min(0.999999, Math.max(0, wrapped))
        : 0;
      track.curve.getPointAt(t, _beadPos);
      track.bead.position.copy(_beadPos);
    }
  };

  const dispose = () => {
    for (const geo of geometries) {
      geo.dispose();
    }
  };

  return {
    root,
    plinthGroup,
    dialGroup,
    coreGroup,
    clustersGroup,
    triageGroup,
    innerCoreMesh,
    gimbalOuter,
    gimbalInner,
    clusterInstances,
    layers,
    spectrumBars,
    pulseTracks,
    interactiveTargets,
    geometries,
    update,
    dispose,
  };
}
