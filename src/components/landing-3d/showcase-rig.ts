import * as THREE from "three";
import {
  createBrushedRollerTexture,
  createCommentTapeTexture,
  createSoftShadowTexture,
  createStudioBackdropGrid,
} from "./textures";
import { SHOWCASE_COMMENTS, ShowcaseChapterId } from "./types";

const RIBBON_SEGS = 96;
const RIBBON_WIDTH = 1.62;
const HALF_W = RIBBON_WIDTH * 0.5;
const CARD_HEIGHT_WORLD = 0.54;
const TAPE_LOOP_WORLD = CARD_HEIGHT_WORLD * SHOWCASE_COMMENTS.length;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function createGlowDiscTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.05,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, "rgba(124, 92, 252, 0.20)");
    grad.addColorStop(0.45, "rgba(124, 92, 252, 0.07)");
    grad.addColorStop(1, "rgba(124, 92, 252, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevel: number
): THREE.ExtrudeGeometry {
  const w = width * 0.5;
  const h = height * 0.5;
  const r = Math.min(radius, w * 0.45, h * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, depth - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  geo.center();
  return geo;
}

interface RollerAssembly {
  group: THREE.Group;
  drum: THREE.Mesh;
  radius: number;
}

function buildRoller(
  width: number,
  radius: number,
  drumMat: THREE.MeshStandardMaterial,
  capMat: THREE.MeshStandardMaterial,
  rubberMat: THREE.MeshStandardMaterial,
  axleMat: THREE.MeshStandardMaterial
): RollerAssembly {
  const group = new THREE.Group();

  const drumGeo = new THREE.CylinderGeometry(radius, radius, width, 44, 1, false);
  drumGeo.rotateZ(Math.PI * 0.5);
  const drum = new THREE.Mesh(drumGeo, drumMat);
  drum.castShadow = true;
  drum.receiveShadow = true;
  group.add(drum);

  const collarW = 0.085;
  const collarGeo = new THREE.CylinderGeometry(
    radius + 0.016,
    radius + 0.016,
    collarW,
    40
  );
  collarGeo.rotateZ(Math.PI * 0.5);

  const capProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(radius * 0.72, 0.0),
    new THREE.Vector2(radius * 0.96, 0.025),
    new THREE.Vector2(radius * 0.98, 0.095),
    new THREE.Vector2(radius * 0.85, 0.12),
    new THREE.Vector2(0.0, 0.12),
  ];
  const capGeo = new THREE.LatheGeometry(capProfile, 36);
  capGeo.rotateZ(-Math.PI * 0.5);

  const axleGeo = new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, 0.16, 24);
  axleGeo.rotateZ(Math.PI * 0.5);

  const ringOffset = width * 0.5 - 0.075;
  for (const side of [-1, 1]) {
    const collar = new THREE.Mesh(collarGeo, rubberMat);
    collar.position.x = side * ringOffset;
    group.add(collar);

    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.x = side * (width * 0.5);
    if (side === -1) cap.rotation.y = Math.PI;
    group.add(cap);

    const axle = new THREE.Mesh(axleGeo, axleMat);
    axle.position.x = side * (width * 0.5 + 0.07);
    group.add(axle);
  }

  const grooveGeo = new THREE.CylinderGeometry(
    radius + 0.004,
    radius + 0.004,
    0.016,
    40
  );
  grooveGeo.rotateZ(Math.PI * 0.5);
  for (const gx of [-width * 0.28, width * 0.28]) {
    const groove = new THREE.Mesh(grooveGeo, rubberMat);
    groove.position.x = gx;
    group.add(groove);
  }

  return { group, drum, radius };
}

interface ScannerAssembly {
  group: THREE.Group;
  scanBeam: THREE.Mesh;
  scanMat: THREE.MeshStandardMaterial;
  scanGlow: THREE.Mesh;
  glowMat: THREE.MeshBasicMaterial;
}

function buildScannerHousing(
  chassisMat: THREE.MeshStandardMaterial,
  trimMat: THREE.MeshStandardMaterial,
  darkSlotMat: THREE.MeshStandardMaterial,
  glassMat: THREE.MeshPhysicalMaterial,
  ledMats: THREE.MeshStandardMaterial[]
): ScannerAssembly {
  const group = new THREE.Group();

  const bodyW = 2.48;
  const bodyH = 0.62;
  const bodyD = 0.88;

  const mainGeo = createRoundedBoxGeometry(bodyW, bodyH, bodyD, 0.09, 0.032);
  const mainMesh = new THREE.Mesh(mainGeo, chassisMat);
  mainMesh.castShadow = true;
  mainMesh.receiveShadow = true;
  group.add(mainMesh);

  const slotGeo = createRoundedBoxGeometry(RIBBON_WIDTH + 0.16, 0.09, 0.16, 0.02, 0.008);
  const topSlot = new THREE.Mesh(slotGeo, darkSlotMat);
  topSlot.position.set(0, bodyH * 0.5 - 0.01, -0.02);
  group.add(topSlot);

  const lipGeo = createRoundedBoxGeometry(RIBBON_WIDTH + 0.3, 0.04, 0.24, 0.015, 0.008);
  const topLip = new THREE.Mesh(lipGeo, trimMat);
  topLip.position.set(0, bodyH * 0.5 + 0.015, -0.02);
  group.add(topLip);

  const bracketGeo = createRoundedBoxGeometry(0.11, bodyH + 0.06, bodyD + 0.06, 0.06, 0.018);
  for (const side of [-1, 1]) {
    const bracket = new THREE.Mesh(bracketGeo, trimMat);
    bracket.position.set(side * (bodyW * 0.5 + 0.03), 0, 0);
    bracket.castShadow = true;
    group.add(bracket);
  }

  const apertureGeo = createRoundedBoxGeometry(RIBBON_WIDTH + 0.34, 0.16, 0.08, 0.025, 0.008);
  const aperture = new THREE.Mesh(apertureGeo, darkSlotMat);
  aperture.position.set(0, 0.02, bodyD * 0.5 - 0.025);
  group.add(aperture);

  const scanMat = new THREE.MeshStandardMaterial({
    color: "#A78BFA",
    emissive: "#7C5CFC",
    emissiveIntensity: 2.2,
    roughness: 0.2,
    metalness: 0.1,
  });
  const scanBeamGeo = new THREE.BoxGeometry(RIBBON_WIDTH + 0.22, 0.036, 0.04);
  const scanBeam = new THREE.Mesh(scanBeamGeo, scanMat);
  scanBeam.position.set(0, 0.02, bodyD * 0.5 + 0.002);
  group.add(scanBeam);

  const glowMat = new THREE.MeshBasicMaterial({
    color: "#7C5CFC",
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowGeo = new THREE.PlaneGeometry(RIBBON_WIDTH + 0.42, 0.24);
  const scanGlow = new THREE.Mesh(glowGeo, glowMat);
  scanGlow.position.set(0, 0.02, bodyD * 0.5 + 0.035);
  group.add(scanGlow);

  const glassGeo = new THREE.BoxGeometry(RIBBON_WIDTH + 0.28, 0.11, 0.014);
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.position.set(0, 0.02, bodyD * 0.5 + 0.022);
  group.add(glass);

  const ledGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16);
  ledGeo.rotateX(Math.PI * 0.5);
  const ledXs = [bodyW * 0.5 - 0.19, bodyW * 0.5 - 0.13, bodyW * 0.5 - 0.07];
  ledXs.forEach((lx, idx) => {
    const led = new THREE.Mesh(ledGeo, ledMats[idx % ledMats.length]);
    led.position.set(lx, 0.02, bodyD * 0.5 + 0.008);
    group.add(led);
  });

  const footGeo = createRoundedBoxGeometry(0.18, 0.07, bodyD * 0.78, 0.02, 0.008);
  for (const fx of [-bodyW * 0.36, bodyW * 0.36]) {
    const foot = new THREE.Mesh(footGeo, darkSlotMat);
    foot.position.set(fx, -bodyH * 0.5 - 0.025, 0);
    group.add(foot);
  }

  return { group, scanBeam, scanMat, scanGlow, glowMat };
}

export interface ShowcaseRig {
  root: THREE.Group;
  setChapter: (id: ShowcaseChapterId) => void;
  update: (
    dt: number,
    elapsed: number,
    pointerX: number,
    pointerY: number,
    reducedMotion: boolean
  ) => { activeCommentIndex: number; scrollOffset: number };
  getHubBoundsNDC: (
    camera: THREE.PerspectiveCamera,
    outCenter: { x: number; y: number },
    outLeft: { x: number; y: number },
    outRight: { x: number; y: number },
    outBottom: { x: number; y: number }
  ) => void;
  dispose: () => void;
}

export function createShowcaseRig(maxAniso: number): ShowcaseRig {
  const root = new THREE.Group();

  const tapeTex = createCommentTapeTexture(maxAniso);
  const silverBrushTex = createBrushedRollerTexture("#CBD5E1", "#F1F5F9", maxAniso);
  const violetBrushTex = createBrushedRollerTexture("#6D4AF6", "#A78BFA", maxAniso);
  const backdropGridTex = createStudioBackdropGrid(maxAniso);
  const shadowTex = createSoftShadowTexture();
  const glowTex = createGlowDiscTexture();

  const backdropMat = new THREE.MeshBasicMaterial({ map: backdropGridTex });
  const glowDiscMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });

  const tapeMat = new THREE.MeshStandardMaterial({
    map: tapeTex,
    roughness: 0.74,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const silverRollerMat = new THREE.MeshStandardMaterial({
    map: silverBrushTex,
    roughness: 0.28,
    metalness: 0.82,
  });

  const violetRollerMat = new THREE.MeshStandardMaterial({
    map: violetBrushTex,
    roughness: 0.24,
    metalness: 0.58,
    emissive: "#4C1D95",
    emissiveIntensity: 0.14,
  });

  const capMat = new THREE.MeshStandardMaterial({
    color: "#E2E8F0",
    roughness: 0.26,
    metalness: 0.88,
  });

  const rubberMat = new THREE.MeshStandardMaterial({
    color: "#1E293B",
    roughness: 0.86,
    metalness: 0.05,
  });

  const axleMat = new THREE.MeshStandardMaterial({
    color: "#64748B",
    roughness: 0.34,
    metalness: 0.9,
  });

  const chassisMat = new THREE.MeshStandardMaterial({
    color: "#111827",
    roughness: 0.36,
    metalness: 0.72,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: "#CBD5E1",
    roughness: 0.25,
    metalness: 0.88,
  });

  const darkSlotMat = new THREE.MeshStandardMaterial({
    color: "#090D16",
    roughness: 0.78,
    metalness: 0.2,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#FFFFFF",
    roughness: 0.06,
    metalness: 0.0,
    transparent: true,
    opacity: 0.26,
    reflectivity: 0.9,
  });

  const ledMats = [
    new THREE.MeshStandardMaterial({
      color: "#10B981",
      emissive: "#10B981",
      emissiveIntensity: 1.4,
      roughness: 0.25,
    }),
    new THREE.MeshStandardMaterial({
      color: "#7C5CFC",
      emissive: "#7C5CFC",
      emissiveIntensity: 1.5,
      roughness: 0.25,
    }),
    new THREE.MeshStandardMaterial({
      color: "#94A3B8",
      emissive: "#64748B",
      emissiveIntensity: 0.5,
      roughness: 0.3,
    }),
  ];

  const backdropGeo = new THREE.PlaneGeometry(28, 18);
  const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
  backdropMesh.position.set(0, 0, -4.4);
  root.add(backdropMesh);

  const glowDiscGeo = new THREE.PlaneGeometry(7.2, 7.2);
  const glowDiscMesh = new THREE.Mesh(glowDiscGeo, glowDiscMat);
  glowDiscMesh.position.set(1.65, 0.0, -2.8);
  root.add(glowDiscMesh);

  const shadowGeo = new THREE.PlaneGeometry(4.4, 1.35);
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.position.set(1.8, -1.75, -1.2);
  shadowMesh.rotation.x = -0.25;
  root.add(shadowMesh);

  const stage = new THREE.Group();
  root.add(stage);

  const rollerWidth = RIBBON_WIDTH + 0.48;
  const upperRoller = buildRoller(
    rollerWidth,
    0.36,
    silverRollerMat,
    capMat,
    rubberMat,
    axleMat
  );
  const lowerRoller = buildRoller(
    rollerWidth,
    0.38,
    violetRollerMat,
    capMat,
    rubberMat,
    axleMat
  );
  stage.add(upperRoller.group);
  stage.add(lowerRoller.group);

  const scanner = buildScannerHousing(
    chassisMat,
    trimMat,
    darkSlotMat,
    glassMat,
    ledMats
  );
  stage.add(scanner.group);

  const vertCount = (RIBBON_SEGS + 1) * 2;
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  for (let i = 0; i < RIBBON_SEGS; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }

  const ribbonGeo = new THREE.BufferGeometry();
  ribbonGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  ribbonGeo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  ribbonGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  ribbonGeo.setIndex(indices);

  const ribbonMesh = new THREE.Mesh(ribbonGeo, tapeMat);
  ribbonMesh.castShadow = true;
  ribbonMesh.receiveShadow = true;
  stage.add(ribbonMesh);

  const currPos = new Float32Array((RIBBON_SEGS + 1) * 3);
  const targetPos = new Float32Array((RIBBON_SEGS + 1) * 3);
  const currRight = new Float32Array((RIBBON_SEGS + 1) * 3);
  const targetRight = new Float32Array((RIBBON_SEGS + 1) * 3);

  const tmpT = new THREE.Vector3();
  const tmpR = new THREE.Vector3();
  const tmpN = new THREE.Vector3();
  const tmpP = new THREE.Vector3();
  const tmpProject = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpEuler = new THREE.Euler();

  const overviewOrigin = new THREE.Vector3(1.62, 0.08, 0.12);
  const overviewYaw = -0.32;
  const overviewPitch = 0.08;
  const upperLocal = new THREE.Vector3(0, 0.92, 0.05);
  const lowerLocal = new THREE.Vector3(0.08, -0.78, -0.22);

  function computeOverviewTarget(s: number, outP: THREE.Vector3, outR: THREE.Vector3) {
    const rU = upperRoller.radius + 0.018;
    const rL = lowerRoller.radius + 0.018;

    let lx = 0;
    let ly = 0;
    let lz = 0;

    if (s < 0.18) {
      const t = s / 0.18;
      lx = -0.04 * (1 - t);
      ly = 2.65 + (upperLocal.y + rU - 2.65) * t;
      lz = -0.58 + (upperLocal.z - 0.08 - -0.58) * t;
    } else if (s < 0.46) {
      const t = (s - 0.18) / 0.28;
      const ang = (102 - t * 128) * (Math.PI / 180);
      lx = upperLocal.x + t * 0.02;
      ly = upperLocal.y + Math.sin(ang) * rU;
      lz = upperLocal.z + Math.cos(ang) * rU;
    } else if (s < 0.66) {
      const t = (s - 0.46) / 0.2;
      const startAng = -26 * (Math.PI / 180);
      const sx = upperLocal.x + 0.02;
      const sy = upperLocal.y + Math.sin(startAng) * rU;
      const sz = upperLocal.z + Math.cos(startAng) * rU;

      const endAng = 148 * (Math.PI / 180);
      const ex = lowerLocal.x - 0.02;
      const ey = lowerLocal.y + Math.sin(endAng) * rL * 0.85;
      const ez = lowerLocal.z + Math.cos(endAng) * rL;
      lx = THREE.MathUtils.lerp(sx, ex, t);
      ly = THREE.MathUtils.lerp(sy, ey, t);
      lz = THREE.MathUtils.lerp(sz, ez, t) + Math.sin(t * Math.PI) * 0.22;
    } else if (s < 0.84) {
      const t = (s - 0.66) / 0.18;
      const ang = (28 - t * 116) * (Math.PI / 180);
      lx = lowerLocal.x - 0.02 + t * 0.08;
      ly = lowerLocal.y + Math.sin(ang) * rL;
      lz = lowerLocal.z + Math.cos(ang) * rL;
    } else {
      const t = (s - 0.84) / 0.16;
      const endAng = -88 * (Math.PI / 180);
      const sx = lowerLocal.x + 0.06;
      const sy = lowerLocal.y + Math.sin(endAng) * rL;
      const sz = lowerLocal.z + Math.cos(endAng) * rL;
      lx = sx + t * 0.36;
      ly = sy - t * 1.45;
      lz = sz - t * 0.55;
    }

    tmpEuler.set(overviewPitch, overviewYaw, -0.05, "YXZ");
    tmpQuat.setFromEuler(tmpEuler);
    outP.set(lx, ly, lz).applyQuaternion(tmpQuat).add(overviewOrigin);
    outR.set(1, 0, 0).applyQuaternion(tmpQuat).normalize();
  }

  function computeTargetPose(chapter: ShowcaseChapterId, timeWave: number) {
    for (let i = 0; i <= RIBBON_SEGS; i++) {
      const s = i / RIBBON_SEGS;
      const idx = i * 3;

      if (chapter === "overview") {
        computeOverviewTarget(s, tmpP, tmpR);
        const breath = Math.sin(timeWave * 1.1 + s * Math.PI * 2.0) * 0.014;
        tmpP.z += breath * Math.sin(s * Math.PI);
      } else if (chapter === "sweep") {
        const x = THREE.MathUtils.lerp(-4.3, 4.3, s);
        const y =
          THREE.MathUtils.lerp(-2.55, 2.55, s) +
          Math.sin(s * Math.PI * 2.0 - 0.4) * 0.34;
        const z =
          Math.sin(s * Math.PI) * 0.65 - 0.25 + Math.cos(s * Math.PI * 2.4 + timeWave * 0.8) * 0.06;
        tmpP.set(x, y, z);
        const tilt = 0.26 + Math.sin(s * Math.PI) * 0.14;
        tmpR.set(Math.cos(tilt) * 0.58, -Math.sin(tilt) * 0.92, 0.24).normalize();
      } else if (chapter === "extract") {
        const x = -2.02 + Math.sin(s * Math.PI * 2.0) * 0.04;
        const y = THREE.MathUtils.lerp(2.75, -2.75, s);
        const bow = Math.sin(s * Math.PI) * 0.16;
        const z = bow - 0.05;
        tmpP.set(x, y, z);
        tmpEuler.set(0.02, 0.28, 0.0, "YXZ");
        tmpQuat.setFromEuler(tmpEuler);
        tmpR.set(1, 0, 0).applyQuaternion(tmpQuat).normalize();
      } else if (chapter === "triage") {
        const x = 2.15 + Math.sin(s * Math.PI) * 0.15;
        const y = THREE.MathUtils.lerp(3.1, -1.8, s);
        const z = -0.35 - Math.pow(s, 1.8) * 1.95;
        tmpP.set(x, y, z);
        tmpEuler.set(0.18, -0.24, 0.04, "YXZ");
        tmpQuat.setFromEuler(tmpEuler);
        tmpR.set(1, 0, 0).applyQuaternion(tmpQuat).normalize();
      } else {
        const x = Math.sin(s * Math.PI * 1.5) * 0.03;
        const y = THREE.MathUtils.lerp(3.0, -0.35, s);
        const z = THREE.MathUtils.lerp(-0.45, 0.05, Math.pow(s, 0.7));
        tmpP.set(x, y, z);
        tmpEuler.set(0.04, -0.1, 0.0, "YXZ");
        tmpQuat.setFromEuler(tmpEuler);
        tmpR.set(1, 0, 0).applyQuaternion(tmpQuat).normalize();
      }

      targetPos[idx] = tmpP.x;
      targetPos[idx + 1] = tmpP.y;
      targetPos[idx + 2] = tmpP.z;

      targetRight[idx] = tmpR.x;
      targetRight[idx + 1] = tmpR.y;
      targetRight[idx + 2] = tmpR.z;
    }
  }

  let activeChapter: ShowcaseChapterId = "overview";
  let tapeScrollWorld = 0;

  computeTargetPose("overview", 0);
  currPos.set(targetPos);
  currRight.set(targetRight);

  const upperTargetPos = new THREE.Vector3();
  const lowerTargetPos = new THREE.Vector3();
  const scannerTargetPos = new THREE.Vector3();
  const scannerTargetScale = new THREE.Vector3(1, 1, 1);
  const glowTargetPos = new THREE.Vector3(1.65, 0.0, -2.8);
  const shadowTargetPos = new THREE.Vector3(1.8, -1.75, -1.2);
  let upperTargetScale = 1;
  let lowerTargetScale = 1;
  let shadowTargetOpacity = 0.52;
  let glowTargetOpacity = 0.85;
  let scanTargetYaw = 0.28;
  let scanTargetPitch = 0.06;

  function syncHardwareTargets(chapter: ShowcaseChapterId) {
    tmpEuler.set(overviewPitch, overviewYaw, -0.05, "YXZ");
    tmpQuat.setFromEuler(tmpEuler);

    if (chapter === "overview") {
      upperTargetPos.copy(upperLocal).applyQuaternion(tmpQuat).add(overviewOrigin);
      lowerTargetPos.copy(lowerLocal).applyQuaternion(tmpQuat).add(overviewOrigin);
      upperTargetScale = 1;
      lowerTargetScale = 1;

      scannerTargetPos.set(-2.02, -4.6, -1.4);
      scannerTargetScale.set(0.01, 0.01, 0.01);
      scanTargetYaw = 0.28;
      scanTargetPitch = 0.06;

      glowTargetPos.set(1.65, 0.05, -2.8);
      glowTargetOpacity = 0.9;
      shadowTargetPos.set(1.85, -1.75, -1.0);
      shadowTargetOpacity = 0.5;
    } else if (chapter === "sweep") {
      upperTargetPos.set(4.8, 3.6, -2.2);
      lowerTargetPos.set(-4.8, -3.6, -2.2);
      upperTargetScale = 0.01;
      lowerTargetScale = 0.01;

      scannerTargetPos.set(0, -4.8, -2.0);
      scannerTargetScale.set(0.01, 0.01, 0.01);

      glowTargetPos.set(0.0, 0.0, -3.0);
      glowTargetOpacity = 0.72;
      shadowTargetPos.set(0.0, -2.6, -1.4);
      shadowTargetOpacity = 0.16;
    } else if (chapter === "extract") {
      upperTargetPos.set(-2.02, 4.6, -1.2);
      lowerTargetPos.set(-2.02, -4.6, -1.2);
      upperTargetScale = 0.01;
      lowerTargetScale = 0.01;

      scannerTargetPos.set(-2.02, 0.04, 0.02);
      scannerTargetScale.set(1.0, 1.0, 1.0);
      scanTargetYaw = 0.28;
      scanTargetPitch = 0.08;

      glowTargetPos.set(-2.02, 0.04, -2.6);
      glowTargetOpacity = 0.95;
      shadowTargetPos.set(-2.02, -1.55, -0.8);
      shadowTargetOpacity = 0.45;
    } else if (chapter === "triage") {
      upperTargetPos.set(2.15, 2.08, -0.05);
      lowerTargetPos.set(2.15, -4.6, -1.6);
      upperTargetScale = 0.88;
      lowerTargetScale = 0.01;

      scannerTargetPos.set(2.15, -4.8, -2.0);
      scannerTargetScale.set(0.01, 0.01, 0.01);

      glowTargetPos.set(1.85, 0.85, -3.0);
      glowTargetOpacity = 0.55;
      shadowTargetPos.set(0.0, -2.4, -1.6);
      shadowTargetOpacity = 0.12;
    } else {
      upperTargetPos.set(0, 4.8, -1.8);
      lowerTargetPos.set(0, -4.8, -1.8);
      upperTargetScale = 0.01;
      lowerTargetScale = 0.01;

      scannerTargetPos.set(0.0, -0.34, 0.16);
      scannerTargetScale.set(0.96, 0.96, 0.96);
      scanTargetYaw = -0.14;
      scanTargetPitch = 0.1;

      glowTargetPos.set(0.0, -0.25, -2.5);
      glowTargetOpacity = 0.98;
      shadowTargetPos.set(0.0, -1.4, -0.8);
      shadowTargetOpacity = 0.48;
    }
  }

  syncHardwareTargets("overview");
  upperRoller.group.position.copy(upperTargetPos);
  upperRoller.group.rotation.set(overviewPitch, overviewYaw, -0.05, "YXZ");
  lowerRoller.group.position.copy(lowerTargetPos);
  lowerRoller.group.rotation.set(overviewPitch, overviewYaw, -0.05, "YXZ");
  scanner.group.position.copy(scannerTargetPos);
  scanner.group.scale.copy(scannerTargetScale);

  function updateRibbonGeometry() {
    const posAttr = ribbonGeo.getAttribute("position") as THREE.BufferAttribute;
    const normAttr = ribbonGeo.getAttribute("normal") as THREE.BufferAttribute;
    const uvAttr = ribbonGeo.getAttribute("uv") as THREE.BufferAttribute;

    const pArr = posAttr.array as Float32Array;
    const nArr = normAttr.array as Float32Array;
    const uArr = uvAttr.array as Float32Array;

    let cumLen = 0;

    for (let i = 0; i <= RIBBON_SEGS; i++) {
      const i3 = i * 3;
      const cx = currPos[i3];
      const cy = currPos[i3 + 1];
      const cz = currPos[i3 + 2];

      if (i > 0) {
        const prev = (i - 1) * 3;
        const dx = cx - currPos[prev];
        const dy = cy - currPos[prev + 1];
        const dz = cz - currPos[prev + 2];
        cumLen += Math.sqrt(dx * dx + dy * dy + dz * dz);
      }

      const iPrev = Math.max(0, i - 1) * 3;
      const iNext = Math.min(RIBBON_SEGS, i + 1) * 3;
      tmpT.set(
        currPos[iNext] - currPos[iPrev],
        currPos[iNext + 1] - currPos[iPrev + 1],
        currPos[iNext + 2] - currPos[iPrev + 2]
      );
      if (tmpT.lengthSq() > 1e-8) {
        tmpT.normalize();
      } else {
        tmpT.set(0, -1, 0);
      }

      tmpR.set(currRight[i3], currRight[i3 + 1], currRight[i3 + 2]);
      const dotRT = tmpR.dot(tmpT);
      tmpR.addScaledVector(tmpT, -dotRT);
      if (tmpR.lengthSq() > 1e-8) {
        tmpR.normalize();
      } else {
        tmpR.set(1, 0, 0);
      }

      tmpN.crossVectors(tmpR, tmpT).normalize();
      if (tmpN.lengthSq() < 1e-8) tmpN.set(0, 0, 1);

      const vLeft = i * 2;
      const vRight = vLeft + 1;
      const vl3 = vLeft * 3;
      const vr3 = vRight * 3;

      pArr[vl3] = cx - tmpR.x * HALF_W;
      pArr[vl3 + 1] = cy - tmpR.y * HALF_W;
      pArr[vl3 + 2] = cz - tmpR.z * HALF_W;

      pArr[vr3] = cx + tmpR.x * HALF_W;
      pArr[vr3 + 1] = cy + tmpR.y * HALF_W;
      pArr[vr3 + 2] = cz + tmpR.z * HALF_W;

      nArr[vl3] = tmpN.x;
      nArr[vl3 + 1] = tmpN.y;
      nArr[vl3 + 2] = tmpN.z;

      nArr[vr3] = tmpN.x;
      nArr[vr3 + 1] = tmpN.y;
      nArr[vr3 + 2] = tmpN.z;

      const vCoord = 1.0 - cumLen / TAPE_LOOP_WORLD;
      const ul2 = vLeft * 2;
      const ur2 = vRight * 2;
      uArr[ul2] = 0;
      uArr[ul2 + 1] = vCoord;
      uArr[ur2] = 1;
      uArr[ur2 + 1] = vCoord;
    }

    posAttr.needsUpdate = true;
    normAttr.needsUpdate = true;
    uvAttr.needsUpdate = true;
    ribbonGeo.computeBoundingSphere();
  }

  updateRibbonGeometry();

  return {
    root,
    setChapter(id: ShowcaseChapterId) {
      activeChapter = id;
      syncHardwareTargets(id);
    },
    update(dt, elapsed, pointerX, pointerY, reducedMotion) {
      const safeDt = Math.min(0.05, Math.max(0.0, dt));
      const speed = reducedMotion
        ? 0
        : activeChapter === "sweep"
          ? 0.62
          : activeChapter === "extract"
            ? 0.34
            : activeChapter === "workflow"
              ? 0.42
              : 0.38;

      tapeScrollWorld += speed * safeDt;
      const texOffset = -((tapeScrollWorld / TAPE_LOOP_WORLD) % 1);
      tapeTex.offset.y = texOffset;

      const angDeltaU = (speed * safeDt) / upperRoller.radius;
      const angDeltaL = (speed * safeDt) / lowerRoller.radius;
      upperRoller.drum.rotation.x += angDeltaU;
      lowerRoller.drum.rotation.x -= angDeltaL;

      const pulse = reducedMotion ? 1.0 : 0.85 + Math.sin(elapsed * 3.1) * 0.25;
      scanner.scanMat.emissiveIntensity = 1.9 * pulse;
      scanner.glowMat.opacity = 0.22 + (pulse - 0.85) * 0.25;

      computeTargetPose(activeChapter, reducedMotion ? 0 : elapsed);
      const lambda = reducedMotion ? 30 : 6.2;

      for (let i = 0; i < currPos.length; i++) {
        currPos[i] = THREE.MathUtils.damp(currPos[i], targetPos[i], lambda, safeDt);
        currRight[i] = THREE.MathUtils.damp(
          currRight[i],
          targetRight[i],
          lambda,
          safeDt
        );
      }
      updateRibbonGeometry();

      upperRoller.group.position.x = THREE.MathUtils.damp(upperRoller.group.position.x, upperTargetPos.x, lambda, safeDt);
      upperRoller.group.position.y = THREE.MathUtils.damp(upperRoller.group.position.y, upperTargetPos.y, lambda, safeDt);
      upperRoller.group.position.z = THREE.MathUtils.damp(upperRoller.group.position.z, upperTargetPos.z, lambda, safeDt);
      upperRoller.group.scale.setScalar(THREE.MathUtils.damp(upperRoller.group.scale.x, upperTargetScale, lambda, safeDt));

      lowerRoller.group.position.x = THREE.MathUtils.damp(lowerRoller.group.position.x, lowerTargetPos.x, lambda, safeDt);
      lowerRoller.group.position.y = THREE.MathUtils.damp(lowerRoller.group.position.y, lowerTargetPos.y, lambda, safeDt);
      lowerRoller.group.position.z = THREE.MathUtils.damp(lowerRoller.group.position.z, lowerTargetPos.z, lambda, safeDt);
      lowerRoller.group.scale.setScalar(THREE.MathUtils.damp(lowerRoller.group.scale.x, lowerTargetScale, lambda, safeDt));

      scanner.group.position.x = THREE.MathUtils.damp(scanner.group.position.x, scannerTargetPos.x, lambda, safeDt);
      scanner.group.position.y = THREE.MathUtils.damp(scanner.group.position.y, scannerTargetPos.y, lambda, safeDt);
      scanner.group.position.z = THREE.MathUtils.damp(scanner.group.position.z, scannerTargetPos.z, lambda, safeDt);
      scanner.group.scale.x = THREE.MathUtils.damp(scanner.group.scale.x, scannerTargetScale.x, lambda, safeDt);
      scanner.group.scale.y = THREE.MathUtils.damp(scanner.group.scale.y, scannerTargetScale.y, lambda, safeDt);
      scanner.group.scale.z = THREE.MathUtils.damp(scanner.group.scale.z, scannerTargetScale.z, lambda, safeDt);
      scanner.group.rotation.y = THREE.MathUtils.damp(scanner.group.rotation.y, scanTargetYaw, lambda, safeDt);
      scanner.group.rotation.x = THREE.MathUtils.damp(scanner.group.rotation.x, scanTargetPitch, lambda, safeDt);

      glowDiscMesh.position.x = THREE.MathUtils.damp(glowDiscMesh.position.x, glowTargetPos.x, 4.5, safeDt);
      glowDiscMesh.position.y = THREE.MathUtils.damp(glowDiscMesh.position.y, glowTargetPos.y, 4.5, safeDt);
      glowDiscMat.opacity = THREE.MathUtils.damp(glowDiscMat.opacity, glowTargetOpacity, 4.5, safeDt);

      shadowMesh.position.x = THREE.MathUtils.damp(shadowMesh.position.x, shadowTargetPos.x, 4.5, safeDt);
      shadowMesh.position.y = THREE.MathUtils.damp(shadowMesh.position.y, shadowTargetPos.y, 4.5, safeDt);
      shadowMat.opacity = THREE.MathUtils.damp(shadowMat.opacity, shadowTargetOpacity, 4.5, safeDt);

      stage.rotation.y = THREE.MathUtils.damp(stage.rotation.y, reducedMotion ? 0 : pointerX * 0.085, 4.0, safeDt);
      stage.rotation.x = THREE.MathUtils.damp(stage.rotation.x, reducedMotion ? 0 : pointerY * 0.045, 4.0, safeDt);

      const count = SHOWCASE_COMMENTS.length;
      const normalized = (((tapeScrollWorld / TAPE_LOOP_WORLD) % 1) + 1) % 1;
      const activeCommentIndex = Math.floor(normalized * count) % count;

      return { activeCommentIndex, scrollOffset: texOffset };
    },
    getHubBoundsNDC(camera, outCenter, outLeft, outRight, outBottom) {
      const p = scanner.group.position;
      const sx = scanner.group.scale.x || 1;
      const hw = 1.28 * sx;
      const hh = 0.34 * sx;

      tmpProject.set(p.x, p.y, p.z).project(camera);
      outCenter.x = (tmpProject.x * 0.5 + 0.5) * 100;
      outCenter.y = (-tmpProject.y * 0.5 + 0.5) * 100;

      tmpProject.set(p.x - hw, p.y, p.z).project(camera);
      outLeft.x = clamp01(tmpProject.x * 0.5 + 0.5) * 100;
      outLeft.y = clamp01(-tmpProject.y * 0.5 + 0.5) * 100;

      tmpProject.set(p.x + hw, p.y, p.z).project(camera);
      outRight.x = clamp01(tmpProject.x * 0.5 + 0.5) * 100;
      outRight.y = clamp01(-tmpProject.y * 0.5 + 0.5) * 100;

      tmpProject.set(p.x, p.y - hh, p.z).project(camera);
      outBottom.x = clamp01(tmpProject.x * 0.5 + 0.5) * 100;
      outBottom.y = clamp01(-tmpProject.y * 0.5 + 0.5) * 100;
    },
    dispose() {
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      tapeTex.dispose();
      silverBrushTex.dispose();
      violetBrushTex.dispose();
      backdropGridTex.dispose();
      shadowTex.dispose();
      glowTex.dispose();
    },
  };
}
