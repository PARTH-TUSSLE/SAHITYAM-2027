import * as THREE from "three";
import { FontLoader, type FontData } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import gentilisBoldJson from "./fonts/gentilisBoldSubset.json";
import gentilisRegularJson from "./fonts/gentilisRegularSubset.json";
import helvetikerBoldJson from "./fonts/helvetikerBoldSubset.json";
import { TypographyMaterialSet } from "./materials";
import { BRAND_PALETTE } from "./types";

export interface AnimatedSculptureNode {
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  baseScale: number;
  explodedPos: THREE.Vector3;
  explodedRot: THREE.Euler;
  explodedScale: number;
  stagger: number;
  driftPhase: number;
  driftAmp: number;
  /** Optional smooth arc scale stretch during explosion (for calligraphic strokes & rings) */
  stretchVec?: THREE.Vector3;
}

export interface MicroFieldController {
  mesh: THREE.InstancedMesh;
  update: (exploded: number, elapsed: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

export interface LivingTypographySculpture {
  root: THREE.Group;
  coreNodes: AnimatedSculptureNode[];
  wordLetterNodes: AnimatedSculptureNode[];
  strokeNodes: AnimatedSculptureNode[];
  microField: MicroFieldController;
  dispose: () => void;
}

/**
 * Generates a true variable-width 3D calligraphic brush ribbon by sweeping a
 * flattened broad-nib elliptical cross-section along a CatmullRomCurve3 spline.
 */
function createCalligraphicRibbonGeometry(
  controlPoints: THREE.Vector3[],
  maxWidth: number,
  thickness: number,
  tubularSegments = 96,
  radialSegments = 10
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(controlPoints);
  const frames = curve.computeFrenetFrames(tubularSegments, false);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, pt);

    // Broad-nib taper profile: razor-fine ends, swelling expressive belly
    const taper = Math.pow(Math.sin(t * Math.PI), 0.72);
    const calligraphicPulse = 0.78 + 0.32 * Math.sin(t * Math.PI * 3.0 + 0.4);
    const rx = Math.max(0.004, maxWidth * 0.5 * taper * calligraphicPulse);
    const ry = Math.max(0.003, thickness * 0.5 * Math.pow(Math.sin(t * Math.PI), 0.55));

    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Subtle calligraphic nib rotation twist along the stroke
    const twist = t * 1.15;
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);

    for (let j = 0; j <= radialSegments; j++) {
      const u = j / radialSegments;
      const theta = u * Math.PI * 2;
      const lx = Math.cos(theta) * rx;
      const ly = Math.sin(theta) * ry;

      const r1 = lx * cosT - ly * sinT;
      const r2 = lx * sinT + ly * cosT;

      v.copy(pt).addScaledVector(N, r1).addScaledVector(B, r2);
      positions.push(v.x, v.y, v.z);
      uvs.push(t, u);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function createCenteredGlyphMesh(
  char: string,
  font: ReturnType<FontLoader["parse"]>,
  size: number,
  depth: number,
  material: THREE.Material,
  bevelThickness = 0.022,
  bevelSize = 0.014,
  curveSegments = 8
): THREE.Mesh {
  const geo = new TextGeometry(char, {
    font,
    size,
    depth,
    curveSegments,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: 3,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Builds a single-draw-call InstancedMesh of sculptural micro lead-slugs and
 * diacritic shards drifting in the gallery atmosphere.
 */
function createMicroTypographicField(count: number): MicroFieldController {
  const geo = new THREE.BoxGeometry(0.028, 0.014, 0.072);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.34,
    metalness: 0.72,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const basePos = new Float32Array(count * 3);
  const expPos = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const scales = new Float32Array(count);

  const cBrass = new THREE.Color(BRAND_PALETTE.brassBright);
  const cAub = new THREE.Color(BRAND_PALETTE.aubergine);
  const cAlab = new THREE.Color(BRAND_PALETTE.alabaster);
  const cMint = new THREE.Color(BRAND_PALETTE.mint);

  for (let i = 0; i < count; i++) {
    const phi = (i * 0.61803398875) % 1;
    const theta = phi * Math.PI * 2;
    const u = ((i * 0.381966 + 0.13) % 1);
    const radius = 1.9 + u * 1.45;
    const yBase = ((i % 15) / 14 - 0.5) * 2.55;

    basePos[i * 3] = Math.cos(theta) * radius;
    basePos[i * 3 + 1] = yBase;
    basePos[i * 3 + 2] = Math.sin(theta) * radius * 0.62;

    const expR = 3.2 + u * 2.8;
    expPos[i * 3] = Math.cos(theta + 0.8) * expR;
    expPos[i * 3 + 1] = yBase * 1.38 + (phi - 0.5) * 1.8;
    expPos[i * 3 + 2] = Math.sin(theta + 0.8) * expR * 0.85;

    phases[i] = i * 0.47;
    scales[i] = 0.55 + (i % 5) * 0.24;

    if (i % 11 === 0) mesh.setColorAt(i, cMint);
    else if (i % 3 === 0) mesh.setColorAt(i, cAub);
    else if (i % 2 === 0) mesh.setColorAt(i, cBrass);
    else mesh.setColorAt(i, cAlab);
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const dummy = new THREE.Object3D();

  return {
    mesh,
    update: (exploded: number, elapsed: number, reducedMotion: boolean) => {
      const drift = reducedMotion ? 0 : 0.08;
      for (let i = 0; i < count; i++) {
        const p = phases[i];
        const bx = basePos[i * 3];
        const by = basePos[i * 3 + 1];
        const bz = basePos[i * 3 + 2];
        const ex = expPos[i * 3];
        const ey = expPos[i * 3 + 1];
        const ez = expPos[i * 3 + 2];

        dummy.position.set(
          bx + (ex - bx) * exploded + Math.sin(elapsed * 0.42 + p) * drift,
          by + (ey - by) * exploded + Math.cos(elapsed * 0.5 + p * 1.1) * drift,
          bz + (ez - bz) * exploded + Math.sin(elapsed * 0.36 + p * 0.8) * drift
        );
        dummy.rotation.set(elapsed * 0.32 + p, elapsed * 0.26 + p * 1.3, p * 0.5);
        dummy.scale.setScalar(scales[i] * (0.85 + exploded * 0.4));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
      mesh.dispose();
    },
  };
}

export function buildLivingTypographySculpture(
  materials: TypographyMaterialSet,
  microParticleCount: number
): LivingTypographySculpture {
  const loader = new FontLoader();
  const serifBold = loader.parse(gentilisBoldJson as unknown as FontData);
  const serifReg = loader.parse(gentilisRegularJson as unknown as FontData);
  const sansBold = loader.parse(helvetikerBoldJson as unknown as FontData);

  const root = new THREE.Group();
  root.name = "SAHITYAM_Living_Typography";

  const coreNodes: AnimatedSculptureNode[] = [];
  const wordLetterNodes: AnimatedSculptureNode[] = [];
  const strokeNodes: AnimatedSculptureNode[] = [];
  const disposableGeometries: THREE.BufferGeometry[] = [];

  const registerMesh = (
    targetList: AnimatedSculptureNode[],
    mesh: THREE.Object3D,
    basePos: [number, number, number],
    baseRot: [number, number, number],
    baseScale: number,
    explodedPos: [number, number, number],
    explodedRot: [number, number, number],
    explodedScale: number,
    stagger: number,
    driftPhase: number,
    driftAmp = 0.028,
    stretchVec?: [number, number, number]
  ) => {
    mesh.position.set(...basePos);
    mesh.rotation.set(...baseRot);
    mesh.scale.setScalar(baseScale);
    root.add(mesh);
    targetList.push({
      object: mesh,
      basePos: new THREE.Vector3(...basePos),
      baseRot: new THREE.Euler(...baseRot),
      baseScale,
      explodedPos: new THREE.Vector3(...explodedPos),
      explodedRot: new THREE.Euler(...explodedRot),
      explodedScale,
      stagger,
      driftPhase,
      driftAmp,
      stretchVec: stretchVec ? new THREE.Vector3(...stretchVec) : undefined,
    });
  };

  // =========================================================================
  // 1. MONUMENTAL SCULPTURAL CORE (Strong pavilion / diamond silhouette)
  // =========================================================================

  // Titan '&' Ampersand — union of Kala & Sahitya at the deep heart
  const ampersand = createCenteredGlyphMesh(
    "&",
    serifBold,
    1.88,
    0.42,
    materials.aubergineStone,
    0.036,
    0.02,
    12
  );
  registerMesh(
    coreNodes,
    ampersand,
    [0.0, 0.08, -0.22],
    [0.0, -0.06, 0.02],
    1.0,
    [0.0, 0.28, -1.65],
    [-0.14, 0.42, -0.18],
    1.06,
    0.0,
    0.2,
    0.022
  );

  // Monumental left 'S' monolith (warm honed alabaster limestone)
  const monoS = createCenteredGlyphMesh(
    "S",
    serifBold,
    1.56,
    0.32,
    materials.alabasterStone,
    0.032,
    0.018,
    10
  );
  registerMesh(
    coreNodes,
    monoS,
    [-0.88, 0.28, 0.14],
    [0.04, 0.24, -0.05],
    1.0,
    [-2.45, 0.92, 0.88],
    [-0.22, 0.82, 0.24],
    1.04,
    0.025,
    1.1,
    0.026
  );

  // Monumental right 'A' monolith (deep plum-aubergine stone)
  const monoA = createCenteredGlyphMesh(
    "A",
    serifBold,
    1.52,
    0.3,
    materials.plumMuted,
    0.03,
    0.018,
    10
  );
  registerMesh(
    coreNodes,
    monoA,
    [0.92, 0.18, 0.04],
    [-0.03, -0.28, 0.04],
    1.0,
    [2.52, 0.65, 0.62],
    [0.18, -0.78, -0.22],
    1.04,
    0.035,
    2.0,
    0.026
  );

  // Soaring sculptural 'I' & 'T' subtle architectural pillars behind core
  const monoI = createCenteredGlyphMesh(
    "I",
    serifBold,
    1.36,
    0.22,
    materials.brushedBrass,
    0.022,
    0.012,
    8
  );
  registerMesh(
    coreNodes,
    monoI,
    [0.32, 0.82, -0.62],
    [0.0, -0.18, 0.12],
    1.0,
    [1.15, 2.15, -1.25],
    [0.24, -0.55, 0.35],
    1.08,
    0.05,
    2.9,
    0.03
  );

  const monoY = createCenteredGlyphMesh(
    "Y",
    serifBold,
    0.96,
    0.2,
    materials.aubergineLacquer,
    0.02,
    0.012,
    8
  );
  registerMesh(
    coreNodes,
    monoY,
    [-0.44, 0.92, -0.58],
    [0.08, 0.22, -0.14],
    1.0,
    [-1.38, 2.22, -0.95],
    [-0.28, 0.65, -0.32],
    1.06,
    0.055,
    3.5,
    0.03
  );

  // Architectural Brass Braces framing the left & right silhouette
  const leftBrace = createCenteredGlyphMesh(
    "{",
    serifBold,
    2.45,
    0.15,
    materials.brushedBrass,
    0.018,
    0.01,
    12
  );
  registerMesh(
    coreNodes,
    leftBrace,
    [-1.72, 0.08, -0.05],
    [0.0, 0.36, 0.04],
    1.0,
    [-3.45, 0.22, -0.65],
    [0.12, 0.85, 0.2],
    1.08,
    0.015,
    0.7,
    0.024
  );

  const rightBrace = createCenteredGlyphMesh(
    "}",
    serifBold,
    2.45,
    0.15,
    materials.brushedBrass,
    0.018,
    0.01,
    12
  );
  registerMesh(
    coreNodes,
    rightBrace,
    [1.72, 0.08, -0.05],
    [0.0, -0.36, -0.04],
    1.0,
    [3.45, 0.22, -0.65],
    [-0.12, -0.85, -0.2],
    1.08,
    0.015,
    1.4,
    0.024
  );

  // Crown Quotation Sculptures
  const openQuote = createCenteredGlyphMesh(
    "“",
    serifBold,
    0.92,
    0.2,
    materials.burnishedGold,
    0.02,
    0.012,
    10
  );
  registerMesh(
    coreNodes,
    openQuote,
    [-1.12, 1.32, 0.25],
    [0.1, 0.32, -0.1],
    1.0,
    [-2.18, 2.38, 1.25],
    [0.35, 0.9, -0.32],
    1.15,
    0.04,
    4.1,
    0.035
  );

  const closeQuote = createCenteredGlyphMesh(
    "”",
    serifBold,
    0.92,
    0.2,
    materials.aubergineLacquer,
    0.02,
    0.012,
    10
  );
  registerMesh(
    coreNodes,
    closeQuote,
    [1.16, 1.26, 0.18],
    [0.08, -0.34, 0.12],
    1.0,
    [2.12, 2.25, 1.18],
    [-0.32, -0.82, 0.28],
    1.15,
    0.045,
    4.8,
    0.035
  );

  // Punctuation counterweights nested inside the negative space
  const punctuationSpecs: {
    char: string;
    size: number;
    mat: THREE.Material;
    base: [number, number, number];
    baseRot: [number, number, number];
    exp: [number, number, number];
    expRot: [number, number, number];
  }[] = [
    {
      char: "§",
      size: 0.58,
      mat: materials.brushedBrass,
      base: [1.28, -0.58, 0.42],
      baseRot: [0.05, -0.25, 0.12],
      exp: [2.72, -1.25, 1.35],
      expRot: [0.35, -0.95, 0.42],
    },
    {
      char: "¶",
      size: 0.56,
      mat: materials.aubergineStone,
      base: [-1.28, -0.56, 0.34],
      baseRot: [-0.04, 0.28, -0.1],
      exp: [-2.76, -1.18, 1.22],
      expRot: [-0.32, 0.88, -0.38],
    },
    {
      char: "?",
      size: 0.72,
      mat: materials.alabasterStone,
      base: [0.68, -0.96, -0.42],
      baseRot: [0.1, -0.18, -0.22],
      exp: [1.65, -2.05, -1.15],
      expRot: [0.28, -0.75, -0.52],
    },
    {
      char: ";",
      size: 0.62,
      mat: materials.aubergineLacquer,
      base: [-0.62, -1.04, -0.36],
      baseRot: [0.08, 0.22, 0.14],
      exp: [-1.52, -1.92, -0.95],
      expRot: [-0.28, 0.68, 0.44],
    },
    {
      char: "*",
      size: 0.46,
      mat: materials.mintAccent,
      base: [0.0, 1.48, 0.32],
      baseRot: [0.0, 0.0, 0.2],
      exp: [0.04, 2.72, 1.32],
      expRot: [0.45, 1.15, 0.78],
    },
  ];

  punctuationSpecs.forEach((p, idx) => {
    const m = createCenteredGlyphMesh(p.char, serifBold, p.size, 0.16, p.mat, 0.018, 0.01, 10);
    registerMesh(
      coreNodes,
      m,
      p.base,
      p.baseRot,
      1.0,
      p.exp,
      p.expRot,
      1.18,
      0.06 + idx * 0.012,
      idx * 1.1 + 0.4,
      0.036
    );
  });

  // =========================================================================
  // 2. SCULPTURAL 'SAHITYAM' CURVED AMPHITHEATER COLLAR (Anchor, not flat logo)
  // =========================================================================
  const anchorWord = "SAHITYAM";
  const collarRadius = 1.66;
  const collarArcSpan = 1.48; // radians (~85°)

  for (let i = 0; i < anchorWord.length; i++) {
    const ch = anchorWord[i];
    const t = i / (anchorWord.length - 1); // 0..1
    const angle = (t - 0.5) * collarArcSpan;
    const x = Math.sin(angle) * collarRadius;
    const z = Math.cos(angle) * collarRadius - 0.68;
    const yCadence = (i % 2 === 0 ? 0.055 : -0.055) - 0.48;

    const mat =
      i === 3
        ? materials.burnishedGold
        : i % 2 === 0
        ? materials.aubergineLacquer
        : materials.brushedBrass;

    const letterMesh = createCenteredGlyphMesh(
      ch,
      serifBold,
      0.42,
      0.16,
      mat,
      0.016,
      0.009,
      9
    );

    const expAngle = angle * 1.38;
    registerMesh(
      coreNodes,
      letterMesh,
      [x, yCadence, z],
      [0.08, angle * 0.85, (i % 2 === 0 ? 1 : -1) * 0.04],
      1.0,
      [
        Math.sin(expAngle) * 2.95,
        yCadence + (i % 2 === 0 ? 0.82 : -0.88),
        Math.cos(expAngle) * 2.45 - 0.15,
      ],
      [(i % 2 === 0 ? -0.25 : 0.25), angle * 1.45, (i - 3.5) * 0.16],
      1.16,
      0.03 + i * 0.01,
      i * 0.68,
      0.028
    );
  }

  // =========================================================================
  // 3. ABSTRACT TYPOGRAPHIC ARCHITECTURAL STRUCTURES (Rings, Shirorekha, Nodes)
  // =========================================================================

  // Eccentric brushed-brass calibration arcs (type-specimen geometry)
  const arcGeo1 = new THREE.TorusGeometry(1.92, 0.018, 12, 96, Math.PI * 1.55);
  disposableGeometries.push(arcGeo1);
  const arc1 = new THREE.Mesh(arcGeo1, materials.brushedBrass);
  registerMesh(
    strokeNodes,
    arc1,
    [0, 0.06, -0.14],
    [0.42, 0.28, -0.62],
    1.0,
    [0.25, 0.18, -0.45],
    [0.82, 0.95, -1.18],
    1.56,
    0.01,
    0.5,
    0.014
  );

  const arcGeo2 = new THREE.TorusGeometry(1.48, 0.014, 12, 84, Math.PI * 1.28);
  disposableGeometries.push(arcGeo2);
  const arc2 = new THREE.Mesh(arcGeo2, materials.aubergineLacquer);
  registerMesh(
    strokeNodes,
    arc2,
    [0, 0.12, 0.06],
    [-0.58, -0.35, 0.95],
    1.0,
    [-0.32, 0.35, 0.55],
    [-1.08, -0.82, 1.55],
    1.72,
    0.03,
    1.8,
    0.014
  );

  // Subtle Devanagari 'shirorekha'-inspired cantilevered horizontal lintel
  const barGeo = new THREE.BoxGeometry(2.65, 0.048, 0.085);
  disposableGeometries.push(barGeo);
  const shiroBar = new THREE.Mesh(barGeo, materials.aubergineLacquer);
  shiroBar.castShadow = true;
  registerMesh(
    strokeNodes,
    shiroBar,
    [0, 1.06, -0.38],
    [0, 0.06, -0.02],
    1.0,
    [0, 2.15, -0.95],
    [0.14, 0.38, 0.12],
    1.0,
    0.04,
    2.4,
    0.016,
    [1.45, 1.0, 1.0]
  );

  // Architectural punctuation counterweight spheres (only 1 surgical mint sphere)
  const sphereGeo = new THREE.SphereGeometry(0.11, 24, 18);
  disposableGeometries.push(sphereGeo);

  const mintOrb = new THREE.Mesh(sphereGeo, materials.mintAccent);
  registerMesh(
    coreNodes,
    mintOrb,
    [-0.22, -0.02, 0.58],
    [0, 0, 0],
    0.85,
    [-0.85, 0.42, 1.85],
    [0, 0, 0],
    1.15,
    0.02,
    0.9,
    0.04
  );

  const goldOrb = new THREE.Mesh(sphereGeo, materials.burnishedGold);
  registerMesh(
    coreNodes,
    goldOrb,
    [0.86, 1.04, 0.34],
    [0, 0, 0],
    0.72,
    [1.92, 1.88, 1.48],
    [0, 0, 0],
    1.05,
    0.04,
    2.1,
    0.038
  );

  const obsidianOrb = new THREE.Mesh(sphereGeo, materials.aubergineLacquer);
  registerMesh(
    coreNodes,
    obsidianOrb,
    [-1.08, 0.72, -0.36],
    [0, 0, 0],
    0.95,
    [-2.48, 1.45, -1.25],
    [0, 0, 0],
    1.15,
    0.035,
    3.3,
    0.034
  );

  // =========================================================================
  // 4. VARIABLE-WIDTH 3D CALLIGRAPHIC BRUSH RIBBONS (4 Sculpted Strokes)
  // =========================================================================
  const ribbonSpecs: {
    pts: THREE.Vector3[];
    w: number;
    thick: number;
    mat: THREE.Material;
    expPos: [number, number, number];
    expRot: [number, number, number];
    stretch: [number, number, number];
  }[] = [
    {
      pts: [
        new THREE.Vector3(-1.85, -0.95, 0.15),
        new THREE.Vector3(-1.05, -0.25, 0.68),
        new THREE.Vector3(0.05, 0.62, 0.52),
        new THREE.Vector3(1.22, 1.18, -0.22),
        new THREE.Vector3(1.92, 0.78, -0.78),
      ],
      w: 0.17,
      thick: 0.045,
      mat: materials.aubergineLacquer,
      expPos: [0.18, 0.55, 0.42],
      expRot: [0.28, 0.42, -0.18],
      stretch: [1.34, 1.24, 1.28],
    },
    {
      pts: [
        new THREE.Vector3(1.75, -0.88, 0.35),
        new THREE.Vector3(0.85, -0.15, 0.85),
        new THREE.Vector3(-0.28, 0.48, 0.42),
        new THREE.Vector3(-1.42, 0.98, -0.35),
        new THREE.Vector3(-1.88, 0.42, -0.85),
      ],
      w: 0.12,
      thick: 0.032,
      mat: materials.burnishedGold,
      expPos: [-0.22, 0.32, -0.35],
      expRot: [-0.22, -0.38, 0.2],
      stretch: [1.38, 1.28, 1.32],
    },
    {
      pts: [
        new THREE.Vector3(-1.15, 1.35, -0.45),
        new THREE.Vector3(-0.25, 1.65, 0.18),
        new THREE.Vector3(0.65, 1.32, 0.48),
        new THREE.Vector3(1.42, 0.55, 0.08),
      ],
      w: 0.095,
      thick: 0.028,
      mat: materials.brushedBrass,
      expPos: [0.35, 0.92, 0.35],
      expRot: [0.35, -0.25, 0.28],
      stretch: [1.32, 1.22, 1.25],
    },
    {
      pts: [
        new THREE.Vector3(-1.35, -1.25, -0.35),
        new THREE.Vector3(-0.35, -1.48, 0.32),
        new THREE.Vector3(0.72, -1.22, 0.48),
        new THREE.Vector3(1.52, -0.62, -0.18),
      ],
      w: 0.11,
      thick: 0.032,
      mat: materials.plumMuted,
      expPos: [-0.15, -0.78, 0.28],
      expRot: [-0.26, 0.32, -0.22],
      stretch: [1.35, 1.18, 1.3],
    },
  ];

  ribbonSpecs.forEach((spec, idx) => {
    const geo = createCalligraphicRibbonGeometry(spec.pts, spec.w, spec.thick);
    disposableGeometries.push(geo);
    const mesh = new THREE.Mesh(geo, spec.mat);
    mesh.castShadow = true;
    registerMesh(
      strokeNodes,
      mesh,
      [0, 0, 0],
      [0, 0, 0],
      1.0,
      spec.expPos,
      spec.expRot,
      1.0,
      0.02 + idx * 0.015,
      idx * 1.4,
      0.02,
      spec.stretch
    );
  });

  // =========================================================================
  // 5. SIX FLOATING LITERARY WORDS (Individually fractured into 3D letters!)
  // =========================================================================
  interface WordBandSpec {
    word: string;
    size: number;
    spacing: number;
    center: [number, number, number];
    rot: [number, number, number];
    curveZ: number;
    mat: THREE.Material;
    useSerif: boolean;
    expDirection: [number, number, number];
    spreadRadius: number;
  }

  const wordBands: WordBandSpec[] = [
    {
      word: "STORIES",
      size: 0.175,
      spacing: 0.18,
      center: [-1.85, 0.96, 0.36],
      rot: [0.06, 0.38, 0.08],
      curveZ: 0.18,
      mat: materials.darkInkWord,
      useSerif: false,
      expDirection: [-2.65, 1.55, 1.45],
      spreadRadius: 0.42,
    },
    {
      word: "POETRY",
      size: 0.175,
      spacing: 0.18,
      center: [1.92, 0.88, 0.28],
      rot: [0.04, -0.4, -0.06],
      curveZ: 0.16,
      mat: materials.darkInkWord,
      useSerif: true,
      expDirection: [2.75, 1.48, 1.32],
      spreadRadius: 0.45,
    },
    {
      word: "VOICES",
      size: 0.165,
      spacing: 0.175,
      center: [-2.12, -0.22, -0.35],
      rot: [-0.04, 0.48, -0.04],
      curveZ: 0.14,
      mat: materials.plumMuted,
      useSerif: true,
      expDirection: [-3.1, -0.35, -0.85],
      spreadRadius: 0.46,
    },
    {
      word: "IDEAS",
      size: 0.175,
      spacing: 0.18,
      center: [2.08, -0.18, 0.42],
      rot: [-0.05, -0.44, 0.05],
      curveZ: 0.15,
      mat: materials.brushedBrass,
      useSerif: false,
      expDirection: [3.05, -0.42, 1.25],
      spreadRadius: 0.42,
    },
    {
      word: "VERSE",
      size: 0.16,
      spacing: 0.175,
      center: [-1.42, -1.16, 0.28],
      rot: [0.14, 0.26, 0.03],
      curveZ: 0.1,
      mat: materials.aubergineLacquer,
      useSerif: true,
      expDirection: [-2.15, -1.85, 1.28],
      spreadRadius: 0.38,
    },
    {
      word: "IMAGINATION",
      size: 0.15,
      spacing: 0.168,
      center: [0.0, -1.14, 0.72],
      rot: [0.12, 0.0, 0.0],
      curveZ: 0.28,
      mat: materials.darkInkWord,
      useSerif: false,
      expDirection: [0.0, -1.78, 1.95],
      spreadRadius: 0.48,
    },
  ];

  wordBands.forEach((band, bIdx) => {
    const len = band.word.length;
    const totalW = (len - 1) * band.spacing;
    const baseQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(...band.rot));
    const localOffset = new THREE.Vector3();

    for (let i = 0; i < len; i++) {
      const ch = band.word[i];
      const u = len === 1 ? 0 : i / (len - 1) - 0.5; // -0.5 .. +0.5
      localOffset.set(
        u * totalW,
        Math.cos(u * Math.PI) * 0.05,
        Math.cos(u * Math.PI) * band.curveZ
      );
      localOffset.applyQuaternion(baseQuat);

      const bx = band.center[0] + localOffset.x;
      const by = band.center[1] + localOffset.y;
      const bz = band.center[2] + localOffset.z;

      const font = band.useSerif ? serifReg : sansBold;
      const mesh = createCenteredGlyphMesh(ch, font, band.size, 0.055, band.mat, 0.008, 0.004, 6);

      // Fracture each word outward letter-by-letter into distinct 3D planes
      const seed = bIdx * 17 + i * 7;
      const ex =
        band.expDirection[0] +
        u * (totalW * 1.45 + band.spreadRadius * 2.2) +
        Math.sin(seed * 1.3) * band.spreadRadius;
      const ey =
        band.expDirection[1] +
        Math.cos(seed * 1.7) * (0.65 + band.spreadRadius) +
        (i % 2 === 0 ? 0.25 : -0.25);
      const ez =
        band.expDirection[2] +
        Math.sin(seed * 2.1) * (0.85 + band.spreadRadius * 0.6);

      registerMesh(
        wordLetterNodes,
        mesh,
        [bx, by, bz],
        band.rot,
        1.0,
        [ex, ey, ez],
        [
          band.rot[0] + Math.sin(seed) * 0.85,
          band.rot[1] + Math.cos(seed * 0.9) * 1.15,
          band.rot[2] + Math.sin(seed * 1.4) * 0.65,
        ],
        1.22 + (i % 3) * 0.14,
        0.04 + (i % 6) * 0.014,
        seed * 0.45,
        0.022
      );
    }
  });

  // =========================================================================
  // 6. INSTANCED MICRO TYPOGRAPHIC PARTICLES
  // =========================================================================
  const microField = createMicroTypographicField(microParticleCount);
  root.add(microField.mesh);

  return {
    root,
    coreNodes,
    wordLetterNodes,
    strokeNodes,
    microField,
    dispose: () => {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj !== microField.mesh) {
          obj.geometry.dispose();
        }
      });
      for (const g of disposableGeometries) g.dispose();
      microField.dispose();
    },
  };
}
