import * as THREE from "three";
import { SAHITYAM_PALETTE } from "./types";

export interface LiteraryTextureBundle {
  leatherColor: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
  frontCoverColor: THREE.CanvasTexture;
  frontCoverMetal: THREE.CanvasTexture;
  spineColor: THREE.CanvasTexture;
  endpaperColor: THREE.CanvasTexture;
  pageEdgeColor: THREE.CanvasTexture;
  paperBump: THREE.CanvasTexture;
  pageTextures: THREE.CanvasTexture[];
  featherColor: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to acquire 2D canvas context for procedural textures");
  }
  return [canvas, ctx];
}

function pseudoRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function drawOrnamentalCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.4;

  ctx.beginPath();
  ctx.moveTo(0, 44);
  ctx.quadraticCurveTo(0, 0, 44, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(8, 34);
  ctx.quadraticCurveTo(8, 8, 34, 8);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(14, 14, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(22, 14);
  ctx.quadraticCurveTo(32, 14, 32, 24);
  ctx.stroke();
  ctx.restore();
}

function createLeatherTextures(): {
  leatherColor: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
} {
  const size = 512;
  const [colorCanvas, cCtx] = createCanvas(size, size);
  const [bumpCanvas, bCtx] = createCanvas(size, size);

  cCtx.fillStyle = SAHITYAM_PALETTE.aubergine;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  const rand = pseudoRandom(1042);

  // Subtle pebbled Morocco leather grain
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 2.1;
    const v = rand();

    cCtx.fillStyle = v > 0.5 ? "rgba(68, 33, 88, 0.28)" : "rgba(18, 7, 26, 0.28)";
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const bumpLum = Math.floor(105 + v * 55);
    bCtx.fillStyle = `rgb(${bumpLum},${bumpLum},${bumpLum})`;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Fine cloth weave lines
  cCtx.strokeStyle = "rgba(255, 253, 245, 0.025)";
  cCtx.lineWidth = 1;
  for (let i = 0; i < size; i += 6) {
    cCtx.beginPath();
    cCtx.moveTo(i, 0);
    cCtx.lineTo(i, size);
    cCtx.stroke();
  }

  const leatherColor = new THREE.CanvasTexture(colorCanvas);
  leatherColor.colorSpace = THREE.SRGBColorSpace;
  leatherColor.wrapS = THREE.RepeatWrapping;
  leatherColor.wrapT = THREE.RepeatWrapping;

  const leatherBump = new THREE.CanvasTexture(bumpCanvas);
  leatherBump.wrapS = THREE.RepeatWrapping;
  leatherBump.wrapT = THREE.RepeatWrapping;

  return { leatherColor, leatherBump };
}

function createFrontCoverTextures(): {
  frontCoverColor: THREE.CanvasTexture;
  frontCoverMetal: THREE.CanvasTexture;
} {
  const w = 768;
  const h = 1024;
  const [cCanvas, ctx] = createCanvas(w, h);
  const [mCanvas, mCtx] = createCanvas(w, h);

  // Deep aubergine cloth base
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#2C1538");
  grad.addColorStop(0.5, SAHITYAM_PALETTE.aubergine);
  grad.addColorStop(1, "#190A22");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle leather grain
  const rand = pseudoRandom(2027);
  for (let i = 0; i < 3200; i++) {
    const x = rand() * w;
    const y = rand() * h;
    ctx.fillStyle = rand() > 0.5 ? "rgba(74, 38, 95, 0.16)" : "rgba(15, 5, 22, 0.18)";
    ctx.fillRect(x, y, 2, 2);
  }

  // Non-metallic leather base in metalness map
  mCtx.fillStyle = "#080808";
  mCtx.fillRect(0, 0, w, h);

  const drawFoil = (target: CanvasRenderingContext2D, color: string) => {
    target.strokeStyle = color;
    target.fillStyle = color;

    // Outer & inner gilt frames
    target.lineWidth = 4;
    target.strokeRect(46, 46, w - 92, h - 92);
    target.lineWidth = 1.6;
    target.strokeRect(62, 62, w - 124, h - 124);

    // Ornamental corners
    drawOrnamentalCorner(target, 68, 68, 1, 1, color);
    drawOrnamentalCorner(target, w - 68, 68, -1, 1, color);
    drawOrnamentalCorner(target, 68, h - 68, 1, -1, color);
    drawOrnamentalCorner(target, w - 68, h - 68, -1, -1, color);

    // Central mandala / literary medallion
    const cx = w / 2;
    const cy = h * 0.44;
    target.lineWidth = 2.2;
    target.beginPath();
    target.arc(cx, cy, 132, 0, Math.PI * 2);
    target.stroke();

    target.lineWidth = 1.2;
    target.beginPath();
    target.arc(cx, cy, 118, 0, Math.PI * 2);
    target.stroke();

    // 12-petal subtle literary lotus geometry
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      target.save();
      target.translate(cx, cy);
      target.rotate(a);
      target.beginPath();
      target.moveTo(0, -114);
      target.quadraticCurveTo(18, -88, 0, -64);
      target.quadraticCurveTo(-18, -88, 0, -114);
      target.stroke();
      target.restore();
    }

    // Open-book & nib crest inside medallion
    target.lineWidth = 2.6;
    target.beginPath();
    target.moveTo(cx - 46, cy + 16);
    target.quadraticCurveTo(cx - 22, cy + 4, cx, cy + 14);
    target.quadraticCurveTo(cx + 22, cy + 4, cx + 46, cy + 16);
    target.lineTo(cx + 46, cy - 22);
    target.quadraticCurveTo(cx + 22, cy - 30, cx, cy - 20);
    target.quadraticCurveTo(cx - 22, cy - 30, cx - 46, cy - 22);
    target.closePath();
    target.stroke();

    target.beginPath();
    target.moveTo(cx, cy - 20);
    target.lineTo(cx, cy + 14);
    target.stroke();

    // Title embossing
    target.textAlign = "center";
    target.font = "700 54px Georgia, serif";
    target.fillText("SAHITYAM", cx, h * 0.69);

    target.font = "500 24px Georgia, serif";
    target.fillText("KALA AUR SAHITYA", cx, h * 0.74);

    // Subtle divider + year
    target.lineWidth = 1.5;
    target.beginPath();
    target.moveTo(cx - 90, h * 0.78);
    target.lineTo(cx + 90, h * 0.78);
    target.stroke();

    target.font = "600 20px Georgia, serif";
    target.fillText("COLLECTOR'S EDITION  •  MMXXVII", cx, h * 0.825);
  };

  drawFoil(ctx, SAHITYAM_PALETTE.goldBright);
  drawFoil(mCtx, "#E8E8E8");

  // Subtle mint foil accent dot in the center crest
  ctx.fillStyle = SAHITYAM_PALETTE.mint;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.44 - 36, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const frontCoverColor = new THREE.CanvasTexture(cCanvas);
  frontCoverColor.colorSpace = THREE.SRGBColorSpace;
  frontCoverColor.flipY = false;

  const frontCoverMetal = new THREE.CanvasTexture(mCanvas);
  frontCoverMetal.flipY = false;

  return { frontCoverColor, frontCoverMetal };
}

function createSpineTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 1024;
  const [canvas, ctx] = createCanvas(w, h);

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, "#190A22");
  grad.addColorStop(0.5, "#321840");
  grad.addColorStop(1, "#190A22");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Gold horizontal spine fillets
  ctx.strokeStyle = SAHITYAM_PALETTE.goldBright;
  ctx.lineWidth = 3;
  const bandPositions = [110, 270, 754, 914];
  for (const y of bandPositions) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(w - 24, y);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(24, y + 10);
    ctx.lineTo(w - 24, y + 10);
    ctx.stroke();
    ctx.lineWidth = 3;
  }

  // Spine vertical title
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = SAHITYAM_PALETTE.goldBright;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 34px Georgia, serif";
  ctx.fillText("SAHITYAM  •  LITERATURE", 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEndpaperTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size, size);

  ctx.fillStyle = SAHITYAM_PALETTE.buttercreamSoft;
  ctx.fillRect(0, 0, size, size);

  // Delicate marbled Suminagashi waves
  for (let i = 0; i < 24; i++) {
    const yBase = (i / 24) * size;
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    for (let x = 0; x <= size; x += 16) {
      const wave =
        Math.sin((x / size) * Math.PI * 4 + i * 0.55) * 18 +
        Math.cos((x / size) * Math.PI * 2 - i * 0.3) * 9;
      ctx.lineTo(x, yBase + wave);
    }
    if (i % 5 === 0) {
      ctx.strokeStyle = "rgba(201, 164, 88, 0.42)";
      ctx.lineWidth = 1.6;
    } else if (i % 3 === 0) {
      ctx.strokeStyle = "rgba(198, 238, 0, 0.22)";
      ctx.lineWidth = 1.4;
    } else {
      ctx.strokeStyle = "rgba(36, 17, 46, 0.16)";
      ctx.lineWidth = 1.2;
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPageEdgeTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const [canvas, ctx] = createCanvas(w, h);

  ctx.fillStyle = "#F4E9CF";
  ctx.fillRect(0, 0, w, h);

  const rand = pseudoRandom(8841);
  for (let y = 0; y < h; y += 2) {
    const shade = 218 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgb(${shade}, ${shade - 10}, ${shade - 32})`;
    ctx.fillRect(0, y, w, 1);
  }

  // Subtle gilded top/edge sheen
  const edgeGrad = ctx.createLinearGradient(0, 0, w, 0);
  edgeGrad.addColorStop(0, "rgba(201, 164, 88, 0.16)");
  edgeGrad.addColorStop(0.5, "rgba(255, 253, 245, 0.0)");
  edgeGrad.addColorStop(1, "rgba(201, 164, 88, 0.22)");
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createPaperBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size, size);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  const rand = pseudoRandom(319);
  for (let i = 0; i < 4500; i++) {
    const v = 115 + Math.floor(rand() * 26);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(rand() * size, rand() * size, 2, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

interface PageSpreadSpec {
  folio: string;
  chapter: string;
  heading: string;
  hindiLine: string;
  verse: string[];
  dropCap: string;
  sketchType: "lotus" | "constellation" | "quill" | "arch" | "spiral" | "moon" | "waves" | "crest";
  isRightPage: boolean;
}

const PAGE_SPREAD_SPECS: PageSpreadSpec[] = [
  {
    folio: "I",
    chapter: "PROLOGUE",
    heading: "The Living Word",
    hindiLine: "शब्दों में बसती है पूरी कायनात",
    dropCap: "E",
    verse: [
      "very bound page guards a silent sea,",
      "waiting for breath to stir its ink awake.",
      "Between two margins of ivory and night,",
      "rivers of thought bend light into memory.",
      "",
      "Here metre meets brush, verse meets stage,",
      "and silence speaks in a hundred tongues.",
    ],
    sketchType: "lotus",
    isRightPage: false,
  },
  {
    folio: "II",
    chapter: "CANTO I",
    heading: "Kala aur Sahitya",
    hindiLine: "कला और साहित्य का पावन संगम",
    dropCap: "W",
    verse: [
      "here art and literature converge in harmony,",
      "each syllable becomes a lantern in dusk.",
      "Paper holds the echo of applause and thought,",
      "the pause before a poet lifts her voice.",
      "",
      "Read slowly; the ink is still dreaming.",
    ],
    sketchType: "quill",
    isRightPage: true,
  },
  {
    folio: "III",
    chapter: "CANTO II",
    heading: "Of Ink & Metaphor",
    hindiLine: "स्याही की एक बूँद से ब्रह्मांड",
    dropCap: "A",
    verse: [
      "single stroke of midnight aubergine",
      "draws bridges across unspoken centuries.",
      "Metaphor folds vast horizons neatly",
      "into the palm of a curious reader.",
      "",
      "Turn the leaf; another sky unfolds.",
    ],
    sketchType: "constellation",
    isRightPage: false,
  },
  {
    folio: "IV",
    chapter: "CANTO III",
    heading: "The Unspoken Stage",
    hindiLine: "मंच, संवाद और मौन की कविता",
    dropCap: "B",
    verse: [
      "eneath warm amber light, characters step",
      "out of the binding and into living air.",
      "Every dialogue leaves gold dust behind",
      "along the deckle edges of memory.",
    ],
    sketchType: "arch",
    isRightPage: true,
  },
  {
    folio: "V",
    chapter: "CANTO IV",
    heading: "Calligraphy of Dawn",
    hindiLine: "भोर के अक्षर, पन्नों की सरगम",
    dropCap: "L",
    verse: [
      "etters drift upward like lanterns at dawn,",
      "Devanagari curves beside Latin serifs.",
      "What was written in solitude now blooms",
      "across an auditorium of listening hearts.",
    ],
    sketchType: "spiral",
    isRightPage: false,
  },
  {
    folio: "VI",
    chapter: "CANTO V",
    heading: "Notes on Imagination",
    hindiLine: "कल्पना के पंख और कागज़ का आकाश",
    dropCap: "I",
    verse: [
      "magination refuses flat geometry;",
      "it arches, lifts, spirals, and returns.",
      "Every story remembers where it began:",
      "a quiet desk, a nib, an open spine.",
    ],
    sketchType: "moon",
    isRightPage: true,
  },
  {
    folio: "VII",
    chapter: "CANTO VI",
    heading: "Echoes of Verse",
    hindiLine: "छंदों की गूँज, समय के पार",
    dropCap: "T",
    verse: [
      "ime softens around well-chosen words.",
      "Long after the festival lamps grow dim,",
      "a couplet lingers in the mind's margin",
      "like pressed jasmine between pages.",
    ],
    sketchType: "waves",
    isRightPage: false,
  },
  {
    folio: "VIII",
    chapter: "EPILOGUE",
    heading: "Return to Binding",
    hindiLine: "हर किताब एक अनंत ब्रह्मांड है",
    dropCap: "A",
    verse: [
      "ll scattered pages find their spine again,",
      "richer for the flight through open space.",
      "Close the cover gently, knowing the cosmos",
      "waits whole inside SAHITYAM MMXXVII.",
    ],
    sketchType: "crest",
    isRightPage: true,
  },
];

function drawPageSketch(
  ctx: CanvasRenderingContext2D,
  type: PageSpreadSpec["sketchType"],
  cx: number,
  cy: number
) {
  ctx.save();
  ctx.strokeStyle = "rgba(36, 17, 46, 0.34)";
  ctx.fillStyle = "rgba(201, 164, 88, 0.25)";
  ctx.lineWidth = 1.6;

  if (type === "lotus" || type === "crest") {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(cx + i * 10, cy, 12, 34, i * 0.24, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy - 42, 4, 0, Math.PI * 2);
    ctx.fillStyle = SAHITYAM_PALETTE.gold;
    ctx.fill();
  } else if (type === "quill") {
    ctx.beginPath();
    ctx.moveTo(cx - 45, cy + 28);
    ctx.quadraticCurveTo(cx - 5, cy - 12, cx + 52, cy - 32);
    ctx.quadraticCurveTo(cx + 15, cy + 16, cx - 45, cy + 28);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 56, cy + 36);
    ctx.lineTo(cx + 42, cy - 26);
    ctx.stroke();
  } else if (type === "constellation") {
    const pts: [number, number][] = [
      [cx - 48, cy + 14],
      [cx - 18, cy - 16],
      [cx + 12, cy + 8],
      [cx + 44, cy - 20],
      [cx + 60, cy + 16],
    ];
    ctx.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();
    pts.forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = SAHITYAM_PALETTE.aubergine;
      ctx.fill();
    });
  } else if (type === "spiral") {
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 6; a += 0.15) {
      const r = a * 2.5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r * 0.65;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 10, cy - 4, 24, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function createSinglePageTexture(spec: PageSpreadSpec): THREE.CanvasTexture {
  const w = 512;
  const h = 720;
  const scale = 2; // 1024x1440 backing store for razor-sharp Retina/mobile typography
  const [canvas, ctx] = createCanvas(w * scale, h * scale);
  ctx.scale(scale, scale);

  // Warm matte cotton-rag paper gradient + spine-gutter shadow (avoids highlight blowout)
  const bg = ctx.createLinearGradient(spec.isRightPage ? 0 : w, 0, spec.isRightPage ? w : 0, 0);
  bg.addColorStop(0, "#DECFAF");
  bg.addColorStop(0.08, "#F0E6CE");
  bg.addColorStop(0.32, "#F6EFE0");
  bg.addColorStop(0.94, "#F1E8D4");
  bg.addColorStop(1, "#E2D3B4");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle paper fibers
  const rand = pseudoRandom(spec.folio.charCodeAt(0) * 97 + (spec.isRightPage ? 17 : 3));
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(90, 61, 107, 0.035)" : "rgba(180, 140, 72, 0.045)";
    ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 3, 1);
  }

  // Editorial double margin frame (crisp ink weight)
  ctx.strokeStyle = "rgba(36, 17, 46, 0.34)";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(38, 42, w - 76, h - 84);
  ctx.strokeStyle = "rgba(182, 142, 68, 0.62)";
  ctx.lineWidth = 1.1;
  ctx.strokeRect(45, 49, w - 90, h - 98);

  // Running header & folio
  ctx.fillStyle = "#3E234E";
  ctx.font = "700 13.5px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`SAHITYAM  •  ${spec.chapter}`, w / 2, 78);

  // Decorative gold bar
  ctx.fillStyle = "#B89042";
  ctx.fillRect(w / 2 - 30, 90, 60, 2);

  // Heading (high-contrast deep ink)
  ctx.fillStyle = "#1B0B24";
  ctx.font = "700 30px Georgia, serif";
  ctx.fillText(spec.heading, w / 2, 134);

  // Hindi subtitle
  ctx.fillStyle = "#3E234E";
  ctx.font = "600 18px 'Noto Sans Devanagari', Georgia, serif";
  ctx.fillText(spec.hindiLine, w / 2, 168);

  // Botanical/literary sketch in upper-middle band
  drawPageSketch(ctx, spec.sketchType, w / 2, 250);

  // Drop cap box
  const textX = 68;
  const bodyTop = 342;
  ctx.fillStyle = SAHITYAM_PALETTE.aubergine;
  ctx.fillRect(textX, bodyTop - 32, 42, 42);
  ctx.strokeStyle = SAHITYAM_PALETTE.goldBright;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(textX + 2, bodyTop - 30, 38, 38);

  ctx.fillStyle = SAHITYAM_PALETTE.buttercream;
  ctx.font = "700 28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(spec.dropCap, textX + 21, bodyTop - 2);

  // Body lines + subtle ruled guide lines (stronger legibility)
  ctx.textAlign = "left";
  ctx.fillStyle = "#190920";
  ctx.font = "italic 600 17.5px Georgia, serif";
  spec.verse.forEach((line, idx) => {
    const y = bodyTop + idx * 30;
    const xStart = idx === 0 ? textX + 52 : textX;
    if (line.length > 0) {
      ctx.fillText(line, xStart, y);
      ctx.strokeStyle = "rgba(36, 17, 46, 0.09)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(textX, y + 9);
      ctx.lineTo(w - 68, y + 9);
      ctx.stroke();
    }
  });

  // Footer folio + fleuron
  ctx.fillStyle = "#24112E";
  ctx.font = "700 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`— ${spec.folio} —`, w / 2, h - 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

function createFeatherTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const [canvas, ctx] = createCanvas(w, h);

  ctx.clearRect(0, 0, w, h);

  // Feather vane silhouette with dense, smooth overlapping barbs
  const centerX = w * 0.45;
  for (let y = 24; y < h - 24; y += 1.25) {
    const t = (y - 24) / (h - 48);
    const widthProfile = Math.sin(Math.pow(t, 0.72) * Math.PI) * (w * 0.42);
    const leftW = widthProfile * 0.65;
    const rightW = widthProfile * 1.05;

    // Gentle organic edge variation (no hard transparent bands cutting the vane)
    const edgeVar = 0.94 + Math.sin(t * 28.0) * 0.06;

    // Left barbs (soft ivory-buttercream to plum tip)
    const lGrad = ctx.createLinearGradient(centerX, y, centerX - leftW * edgeVar, y - 16);
    lGrad.addColorStop(0, "#FFFDF5");
    lGrad.addColorStop(0.65, "#EFE4CC");
    lGrad.addColorStop(1, t < 0.28 ? "#3A1D4A" : "#D6C5A3");
    ctx.strokeStyle = lGrad;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(centerX, y);
    ctx.lineTo(centerX - leftW * edgeVar, y - 18);
    ctx.stroke();

    // Right barbs
    const rGrad = ctx.createLinearGradient(centerX, y, centerX + rightW * edgeVar, y - 16);
    rGrad.addColorStop(0, "#FFFDF5");
    rGrad.addColorStop(0.7, "#F6EBD4");
    rGrad.addColorStop(1, t < 0.24 ? "#24112E" : "#C9B694");
    ctx.strokeStyle = rGrad;
    ctx.beginPath();
    ctx.moveTo(centerX, y);
    ctx.lineTo(centerX + rightW * edgeVar, y - 18);
    ctx.stroke();
  }

  // Central quill shaft (rachis)
  const shaftGrad = ctx.createLinearGradient(0, 0, 0, h);
  shaftGrad.addColorStop(0, "#D9C7A3");
  shaftGrad.addColorStop(0.5, "#FFFDF5");
  shaftGrad.addColorStop(1, "#C9A458");
  ctx.strokeStyle = shaftGrad;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(centerX, 18);
  ctx.lineTo(centerX, h - 10);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size, size);
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.06,
    size / 2,
    size / 2,
    size * 0.5
  );
  grad.addColorStop(0, "rgba(36, 17, 46, 0.34)");
  grad.addColorStop(0.45, "rgba(36, 17, 46, 0.14)");
  grad.addColorStop(1, "rgba(36, 17, 46, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLiteraryTextureBundle(maxAnisotropy = 4): LiteraryTextureBundle {
  const { leatherColor, leatherBump } = createLeatherTextures();
  const { frontCoverColor, frontCoverMetal } = createFrontCoverTextures();
  const spineColor = createSpineTexture();
  const endpaperColor = createEndpaperTexture();
  const pageEdgeColor = createPageEdgeTexture();
  const paperBump = createPaperBumpTexture();
  const pageTextures = PAGE_SPREAD_SPECS.map(createSinglePageTexture);
  const featherColor = createFeatherTexture();
  const contactShadow = createContactShadowTexture();

  const allTextures = [
    leatherColor,
    leatherBump,
    frontCoverColor,
    frontCoverMetal,
    spineColor,
    endpaperColor,
    pageEdgeColor,
    paperBump,
    ...pageTextures,
    featherColor,
    contactShadow,
  ];

  const cappedAniso = Math.min(16, Math.max(1, maxAnisotropy));
  for (const tex of allTextures) {
    tex.anisotropy = cappedAniso;
  }

  return {
    leatherColor,
    leatherBump,
    frontCoverColor,
    frontCoverMetal,
    spineColor,
    endpaperColor,
    pageEdgeColor,
    paperBump,
    pageTextures,
    featherColor,
    contactShadow,
    dispose: () => {
      for (const tex of allTextures) {
        tex.dispose();
      }
    },
  };
}
