import * as THREE from "three";
import { BRAND_PALETTE } from "./types";

export interface TypographyMaterialSet {
  aubergineStone: THREE.MeshPhysicalMaterial;
  aubergineLacquer: THREE.MeshPhysicalMaterial;
  alabasterStone: THREE.MeshPhysicalMaterial;
  brushedBrass: THREE.MeshStandardMaterial;
  burnishedGold: THREE.MeshStandardMaterial;
  mintAccent: THREE.MeshPhysicalMaterial;
  darkInkWord: THREE.MeshStandardMaterial;
  plumMuted: THREE.MeshStandardMaterial;
  contactShadowTex: THREE.CanvasTexture;
  dispose: () => void;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function createMineralBumpTexture(seed: number, contrast = 32): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  const rand = seededRandom(seed);
  // Subtle mineral speckles & stone pores
  for (let i = 0; i < 8500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 2.2;
    const v = Math.floor(128 + (rand() - 0.5) * contrast * 2);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft diagonal stone veining
  for (let i = 0; i < 18; i++) {
    ctx.strokeStyle =
      i % 2 === 0 ? "rgba(155,155,155,0.22)" : "rgba(102,102,102,0.22)";
    ctx.lineWidth = 1 + rand() * 2.5;
    ctx.beginPath();
    let x = rand() * size;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < size) {
      y += 28;
      x += (rand() - 0.5) * 32;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  return tex;
}

function createBrushedMetalBumpTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  const rand = seededRandom(7731);
  for (let y = 0; y < size; y++) {
    const lum = 112 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
    ctx.fillRect(0, y, size, 1);
  }
  for (let i = 0; i < 420; i++) {
    const lum = rand() > 0.5 ? 168 : 96;
    ctx.fillStyle = `rgba(${lum},${lum},${lum},0.45)`;
    ctx.fillRect(rand() * size, rand() * size, 60 + rand() * 160, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createAlabasterColorTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  ctx.fillStyle = BRAND_PALETTE.alabaster;
  ctx.fillRect(0, 0, size, size);

  const rand = seededRandom(4211);
  // Subtle warm limestone clouds
  for (let i = 0; i < 90; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 24 + rand() * 68;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const warm = rand() > 0.5;
    g.addColorStop(0, warm ? "rgba(255,253,245,0.28)" : "rgba(224,209,180,0.22)");
    g.addColorStop(1, "rgba(246,239,224,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hairline warm veins
  ctx.strokeStyle = "rgba(182,162,126,0.16)";
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = 0;
    ctx.moveTo(x, y);
    while (y < size) {
      y += 32;
      x += (rand() - 0.48) * 34;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createAubergineColorTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  ctx.fillStyle = BRAND_PALETTE.aubergine;
  ctx.fillRect(0, 0, size, size);

  const rand = seededRandom(9903);
  for (let i = 0; i < 85; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 20 + rand() * 64;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rand() > 0.4 ? "rgba(66,32,84,0.34)" : "rgba(16,6,22,0.32)");
    g.addColorStop(1, "rgba(36,17,46,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Whisper-faint gold mineral flecking
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = "rgba(218, 186, 118, 0.14)";
    ctx.fillRect(rand() * size, rand() * size, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.5);
  g.addColorStop(0, "rgba(36, 17, 46, 0.30)");
  g.addColorStop(0.42, "rgba(36, 17, 46, 0.12)");
  g.addColorStop(1, "rgba(36, 17, 46, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTypographyMaterials(maxAnisotropy = 4): TypographyMaterialSet {
  const stoneBump = createMineralBumpTexture(1031, 36);
  const alabasterBump = createMineralBumpTexture(2083, 24);
  const metalBump = createBrushedMetalBumpTexture();
  const aubergineColor = createAubergineColorTexture();
  const alabasterColor = createAlabasterColorTexture();
  const contactShadowTex = createContactShadowTexture();

  const textures = [
    stoneBump,
    alabasterBump,
    metalBump,
    aubergineColor,
    alabasterColor,
    contactShadowTex,
  ];
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));
  for (const t of textures) t.anisotropy = aniso;

  const aubergineStone = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: aubergineColor,
    bumpMap: stoneBump,
    bumpScale: 0.012,
    roughness: 0.44,
    metalness: 0.14,
    clearcoat: 0.34,
    clearcoatRoughness: 0.28,
    sheen: 0.3,
    sheenColor: new THREE.Color(BRAND_PALETTE.aubergineMuted),
    sheenRoughness: 0.65,
  });

  const aubergineLacquer = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(BRAND_PALETTE.aubergineDeep),
    roughness: 0.2,
    metalness: 0.22,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
  });

  const alabasterStone = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: alabasterColor,
    bumpMap: alabasterBump,
    bumpScale: 0.009,
    roughness: 0.68,
    metalness: 0.03,
    clearcoat: 0.08,
    clearcoatRoughness: 0.55,
  });

  const brushedBrass = new THREE.MeshStandardMaterial({
    color: new THREE.Color(BRAND_PALETTE.brass),
    bumpMap: metalBump,
    bumpScale: 0.007,
    roughness: 0.26,
    metalness: 0.9,
  });

  const burnishedGold = new THREE.MeshStandardMaterial({
    color: new THREE.Color(BRAND_PALETTE.brassBright),
    bumpMap: metalBump,
    bumpScale: 0.004,
    roughness: 0.18,
    metalness: 0.94,
  });

  const mintAccent = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(BRAND_PALETTE.mint),
    roughness: 0.3,
    metalness: 0.28,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
    emissive: new THREE.Color("#7E9E00"),
    emissiveIntensity: 0.14,
  });

  const darkInkWord = new THREE.MeshStandardMaterial({
    color: new THREE.Color(BRAND_PALETTE.aubergine),
    roughness: 0.36,
    metalness: 0.2,
  });

  const plumMuted = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(BRAND_PALETTE.aubergineMuted),
    bumpMap: stoneBump,
    bumpScale: 0.008,
    roughness: 0.48,
    metalness: 0.18,
    clearcoat: 0.28,
  });

  const materials = [
    aubergineStone,
    aubergineLacquer,
    alabasterStone,
    brushedBrass,
    burnishedGold,
    mintAccent,
    darkInkWord,
    plumMuted,
  ];

  return {
    aubergineStone,
    aubergineLacquer,
    alabasterStone,
    brushedBrass,
    burnishedGold,
    mintAccent,
    darkInkWord,
    plumMuted,
    contactShadowTex,
    dispose: () => {
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
