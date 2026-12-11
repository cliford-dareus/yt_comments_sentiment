import * as THREE from "three";
import type { FinishPreset } from "./types";

export interface ShowcaseMaterialSet {
  plinthBase: THREE.MeshStandardMaterial;
  anodizedCollar: THREE.MeshPhysicalMaterial;
  calibrationRing: THREE.MeshStandardMaterial;
  dialTickMark: THREE.MeshStandardMaterial;
  prismGlass: THREE.MeshPhysicalMaterial;
  innerCore: THREE.MeshPhysicalMaterial;
  gimbalMetal: THREE.MeshStandardMaterial;
  fiberConduit: THREE.MeshPhysicalMaterial;
  pulseBead: THREE.MeshStandardMaterial;
  caliperMetal: THREE.MeshStandardMaterial;
  clusterNodes: THREE.MeshPhysicalMaterial;
  barPositive: THREE.MeshPhysicalMaterial;
  barInsight: THREE.MeshPhysicalMaterial;
  barQuestion: THREE.MeshPhysicalMaterial;
  barTriage: THREE.MeshPhysicalMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  stageFloor: THREE.MeshStandardMaterial;
  textures: THREE.Texture[];
}

function createRadialBrushedTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#d8dee9";
    ctx.fillRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    for (let i = 0; i < 420; i++) {
      const r = ((i + 1) / 420) * (size * 0.48);
      const lum = 205 + Math.round(Math.sin(i * 0.65) * 18 + (i % 7) * 2);
      ctx.strokeStyle = `rgb(${lum}, ${lum + 3}, ${lum + 9})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(8, Math.max(1, maxAniso));
  texture.needsUpdate = true;
  return texture;
}

function createMicroGridTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#eef1f8";
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "rgba(124, 92, 252, 0.08)";
    ctx.lineWidth = 1;
    const step = 32;
    for (let x = 0; x <= size; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    for (let y = 0; y <= size; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  texture.anisotropy = Math.min(8, Math.max(1, maxAniso));
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, "rgba(15, 23, 42, 0.34)");
    grad.addColorStop(0.55, "rgba(15, 23, 42, 0.14)");
    grad.addColorStop(1, "rgba(15, 23, 42, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function buildShowcaseMaterials(
  isSoftwareGl: boolean,
  maxAniso: number
): ShowcaseMaterialSet {
  const brushedMap = createRadialBrushedTexture(maxAniso);
  const floorGridMap = createMicroGridTexture(maxAniso);
  const shadowMap = createContactShadowTexture();

  const plinthBase = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#E4E8F1"),
    map: brushedMap,
    metalness: 0.45,
    roughness: 0.52,
  });

  const anodizedCollar = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#CBD5E1"),
    metalness: 0.88,
    roughness: 0.24,
    clearcoat: 0.35,
    clearcoatRoughness: 0.22,
    anisotropy: isSoftwareGl ? 0 : 0.45,
  });

  const calibrationRing = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#1E293B"),
    metalness: 0.35,
    roughness: 0.68,
  });

  const dialTickMark = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#94A3B8"),
    metalness: 0.25,
    roughness: 0.45,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const prismGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#EDE9FE"),
    metalness: 0.04,
    roughness: isSoftwareGl ? 0.16 : 0.08,
    transmission: isSoftwareGl ? 0 : 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.44 : 0.94,
    ior: 1.48,
    thickness: 0.7,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
    depthWrite: false,
  });

  const innerCore = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#7C5CFC"),
    emissive: new THREE.Color("#4C1D95"),
    emissiveIntensity: 0.48,
    metalness: 0.28,
    roughness: 0.18,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });

  const gimbalMetal = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#F1F5F9"),
    metalness: 0.92,
    roughness: 0.2,
  });

  const fiberConduit = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#38BDF8"),
    emissive: new THREE.Color("#0284C7"),
    emissiveIntensity: 0.28,
    metalness: 0.15,
    roughness: 0.22,
    clearcoat: 0.6,
    transparent: true,
    opacity: 0.86,
  });

  const pulseBead = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#FFFFFF"),
    emissive: new THREE.Color("#A78BFA"),
    emissiveIntensity: 1.2,
    metalness: 0.1,
    roughness: 0.15,
  });

  const caliperMetal = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#334155"),
    metalness: 0.78,
    roughness: 0.34,
  });

  const clusterNodes = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#FFFFFF"),
    metalness: 0.12,
    roughness: 0.26,
    clearcoat: 0.65,
    clearcoatRoughness: 0.16,
  });

  const barPositive = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#10B981"),
    emissive: new THREE.Color("#047857"),
    emissiveIntensity: 0.18,
    metalness: 0.12,
    roughness: 0.26,
    clearcoat: 0.6,
  });

  const barInsight = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#7C5CFC"),
    emissive: new THREE.Color("#4C1D95"),
    emissiveIntensity: 0.22,
    metalness: 0.14,
    roughness: 0.24,
    clearcoat: 0.65,
  });

  const barQuestion = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#38BDF8"),
    emissive: new THREE.Color("#0369A1"),
    emissiveIntensity: 0.18,
    metalness: 0.12,
    roughness: 0.26,
    clearcoat: 0.6,
  });

  const barTriage = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#F59E0B"),
    emissive: new THREE.Color("#B45309"),
    emissiveIntensity: 0.18,
    metalness: 0.12,
    roughness: 0.28,
    clearcoat: 0.55,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: shadowMap,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });

  const stageFloor = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#EDF0F7"),
    map: floorGridMap,
    metalness: 0.04,
    roughness: 0.88,
  });

  return {
    plinthBase,
    anodizedCollar,
    calibrationRing,
    dialTickMark,
    prismGlass,
    innerCore,
    gimbalMetal,
    fiberConduit,
    pulseBead,
    caliperMetal,
    clusterNodes,
    barPositive,
    barInsight,
    barQuestion,
    barTriage,
    contactShadow,
    stageFloor,
    textures: [brushedMap, floorGridMap, shadowMap],
  };
}

export function applyFinishPreset(
  mats: ShowcaseMaterialSet,
  preset: FinishPreset
): void {
  if (preset === "studio") {
    mats.plinthBase.color.set("#E4E8F1");
    mats.plinthBase.metalness = 0.45;
    mats.plinthBase.roughness = 0.52;
    mats.anodizedCollar.color.set("#CBD5E1");
    mats.anodizedCollar.metalness = 0.88;
    mats.calibrationRing.color.set("#1E293B");
    mats.gimbalMetal.color.set("#F1F5F9");
    mats.caliperMetal.color.set("#334155");
    mats.prismGlass.color.set("#EDE9FE");
    mats.innerCore.color.set("#7C5CFC");
    mats.innerCore.emissive.set("#4C1D95");
    mats.stageFloor.color.set("#EDF0F7");
  } else if (preset === "obsidian") {
    mats.plinthBase.color.set("#1E293B");
    mats.plinthBase.metalness = 0.62;
    mats.plinthBase.roughness = 0.44;
    mats.anodizedCollar.color.set("#475569");
    mats.anodizedCollar.metalness = 0.9;
    mats.calibrationRing.color.set("#0F172A");
    mats.gimbalMetal.color.set("#94A3B8");
    mats.caliperMetal.color.set("#0F172A");
    mats.prismGlass.color.set("#E0F2FE");
    mats.innerCore.color.set("#38BDF8");
    mats.innerCore.emissive.set("#0369A1");
    mats.stageFloor.color.set("#E8ECF4");
  } else {
    mats.plinthBase.color.set("#DDD6FE");
    mats.plinthBase.metalness = 0.5;
    mats.plinthBase.roughness = 0.48;
    mats.anodizedCollar.color.set("#8B5CF6");
    mats.anodizedCollar.metalness = 0.78;
    mats.calibrationRing.color.set("#2E1065");
    mats.gimbalMetal.color.set("#F5F3FF");
    mats.caliperMetal.color.set("#4C1D95");
    mats.prismGlass.color.set("#F3E8FF");
    mats.innerCore.color.set("#7C5CFC");
    mats.innerCore.emissive.set("#5B21B6");
    mats.stageFloor.color.set("#EEF0FA");
  }
}

export function disposeShowcaseMaterials(mats: ShowcaseMaterialSet): void {
  const { textures, ...rest } = mats;
  for (const mat of Object.values(rest)) {
    mat.dispose();
  }
  for (const tex of textures) {
    tex.dispose();
  }
}
