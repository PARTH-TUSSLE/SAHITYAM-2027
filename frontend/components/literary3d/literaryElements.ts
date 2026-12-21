import * as THREE from "three";
import { LiteraryTextureBundle } from "./textures";
import { SAHITYAM_PALETTE } from "./types";

export interface InkTrailEntry {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  delay: number;
}

export interface LiterarySculptureEntry {
  mesh: THREE.Object3D;
  assembledPos: THREE.Vector3;
  assembledRot: THREE.Euler;
  assembledScale: number;
  explodedPos: THREE.Vector3;
  explodedRot: THREE.Euler;
  explodedScale: number;
  orbitPhase: number;
  isAmbientAtRest: boolean;
}

export interface DustFieldController {
  mesh: THREE.InstancedMesh;
  update: (explodedFactor: number, elapsed: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

export interface LiteraryUniverseElements {
  quillGroup: THREE.Group;
  inkTrails: InkTrailEntry[];
  sculptures: LiterarySculptureEntry[];
  dustField: DustFieldController;
  dispose: () => void;
}

/**
 * Builds a multi-part 3D Fountain Quill:
 *  - Turned aubergine lacquer barrel (LatheGeometry)
 *  - Polished antique gold grip collar & end cap
 *  - Split 3D fountain nib (ExtrudeGeometry)
 *  - Curved feather plume vane (alphaTest cutout for clean opaque depth sorting)
 */
function createQuillAssembly(textures: LiteraryTextureBundle): THREE.Group {
  const group = new THREE.Group();
  group.name = "SAHITYAM_Fountain_Quill";

  // Lathe barrel profile
  const barrelProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.032, 0.02),
    new THREE.Vector2(0.045, 0.14),
    new THREE.Vector2(0.048, 0.42),
    new THREE.Vector2(0.038, 0.85),
    new THREE.Vector2(0.024, 1.25),
    new THREE.Vector2(0.012, 1.65),
    new THREE.Vector2(0.0, 1.72),
  ];
  const barrelGeo = new THREE.LatheGeometry(barrelProfile, 20);
  const lacquerMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(SAHITYAM_PALETTE.aubergine),
    roughness: 0.24,
    metalness: 0.12,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const barrelMesh = new THREE.Mesh(barrelGeo, lacquerMat);
  barrelMesh.castShadow = true;
  group.add(barrelMesh);

  // Brass grip collar & accent bands
  const goldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(SAHITYAM_PALETTE.goldBright),
    roughness: 0.22,
    metalness: 0.92,
  });
  const collarGeo = new THREE.CylinderGeometry(0.049, 0.042, 0.11, 20);
  const collarMesh = new THREE.Mesh(collarGeo, goldMat);
  collarMesh.position.y = 0.06;
  collarMesh.castShadow = true;
  group.add(collarMesh);

  const ringGeo = new THREE.TorusGeometry(0.049, 0.008, 10, 24);
  ringGeo.rotateX(Math.PI / 2);
  const ringMesh = new THREE.Mesh(ringGeo, goldMat);
  ringMesh.position.y = 0.42;
  group.add(ringMesh);

  // 3D Split Fountain Nib
  const nibShape = new THREE.Shape();
  nibShape.moveTo(0, 0);
  nibShape.lineTo(0.034, 0.12);
  nibShape.quadraticCurveTo(0.042, 0.19, 0.028, 0.24);
  nibShape.lineTo(-0.028, 0.24);
  nibShape.quadraticCurveTo(-0.042, 0.19, -0.034, 0.12);
  nibShape.closePath();

  const breatherHole = new THREE.Path();
  breatherHole.absarc(0, 0.14, 0.008, 0, Math.PI * 2, false);
  nibShape.holes.push(breatherHole);

  const nibGeo = new THREE.ExtrudeGeometry(nibShape, {
    depth: 0.01,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  nibGeo.translate(0, -0.23, -0.005);
  const nibMesh = new THREE.Mesh(nibGeo, goldMat);
  nibMesh.rotation.x = 0.08;
  nibMesh.castShadow = true;
  group.add(nibMesh);

  // Curved Feather Plume Vane
  const featherGeo = new THREE.PlaneGeometry(0.46, 1.48, 8, 22);
  const fPos = featherGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i);
    const y = fPos.getY(i);
    const t = (y + 0.74) / 1.48;
    // Gentle graceful plume arch in Z and subtle side cup
    const archZ = -Math.pow(t, 1.7) * 0.24 + Math.abs(x) * 0.18;
    const swayX = Math.sin(t * Math.PI) * 0.06;
    fPos.setX(i, x + swayX);
    fPos.setZ(i, archZ);
  }
  fPos.needsUpdate = true;
  featherGeo.computeVertexNormals();

  const featherMat = new THREE.MeshStandardMaterial({
    map: textures.featherColor,
    alphaTest: 0.16,
    side: THREE.DoubleSide,
    roughness: 0.72,
    metalness: 0.05,
  });
  const featherMesh = new THREE.Mesh(featherGeo, featherMat);
  featherMesh.position.set(0.02, 1.25, -0.03);
  featherMesh.rotation.y = 0.22;
  featherMesh.castShadow = true;
  group.add(featherMesh);

  return group;
}

/**
 * Builds 5 flowing 3D calligraphic ink trails along CatmullRom splines
 * with custom GLSL progressive reveal shader (`uReveal`).
 */
function createInkTrails(): InkTrailEntry[] {
  const curves: { points: THREE.Vector3[]; radius: number; delay: number; goldTint: number }[] = [
    {
      // Main sweeping ribbon emerging from spine and arcing over the right spread
      points: [
        new THREE.Vector3(0.0, 0.08, -0.4),
        new THREE.Vector3(0.55, 0.55, -0.15),
        new THREE.Vector3(1.35, 1.25, 0.45),
        new THREE.Vector3(1.85, 1.75, -0.25),
        new THREE.Vector3(1.05, 2.05, -0.95),
      ],
      radius: 0.024,
      delay: 0.0,
      goldTint: 0.25,
    },
    {
      // Counter-spiral rising over the left pages
      points: [
        new THREE.Vector3(-0.05, 0.08, 0.35),
        new THREE.Vector3(-0.75, 0.68, 0.65),
        new THREE.Vector3(-1.55, 1.32, 0.1),
        new THREE.Vector3(-1.75, 1.85, -0.65),
        new THREE.Vector3(-0.85, 2.15, -1.05),
      ],
      radius: 0.022,
      delay: 0.04,
      goldTint: 0.15,
    },
    {
      // Delicate foreground calligraphic flourish
      points: [
        new THREE.Vector3(0.15, 0.04, 0.75),
        new THREE.Vector3(0.82, 0.42, 1.22),
        new THREE.Vector3(0.12, 0.95, 1.48),
        new THREE.Vector3(-0.92, 1.22, 1.05),
      ],
      radius: 0.017,
      delay: 0.07,
      goldTint: 0.45,
    },
    {
      // High poetic loop framing the upper halo
      points: [
        new THREE.Vector3(-0.25, 0.18, -0.65),
        new THREE.Vector3(-0.95, 1.05, -0.92),
        new THREE.Vector3(0.05, 1.98, -0.52),
        new THREE.Vector3(1.15, 1.68, 0.32),
      ],
      radius: 0.018,
      delay: 0.05,
      goldTint: 0.3,
    },
    {
      // Low grounding ink ribbon beneath separated cover boards
      points: [
        new THREE.Vector3(0.0, -0.08, 0.0),
        new THREE.Vector3(0.95, -0.24, -0.65),
        new THREE.Vector3(0.15, -0.38, -1.35),
        new THREE.Vector3(-1.05, -0.18, -0.85),
      ],
      radius: 0.016,
      delay: 0.09,
      goldTint: 0.2,
    },
  ];

  return curves.map((spec) => {
    const spline = new THREE.CatmullRomCurve3(spec.points);
    const geo = new THREE.TubeGeometry(spline, 110, spec.radius, 8, false);

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uReveal: { value: 0.06 },
        uTime: { value: 0.0 },
        uInkColor: { value: new THREE.Color(SAHITYAM_PALETTE.aubergine) },
        uGoldColor: { value: new THREE.Color(SAHITYAM_PALETTE.goldBright) },
        uMintColor: { value: new THREE.Color(SAHITYAM_PALETTE.mint) },
        uGoldTint: { value: spec.goldTint },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;

        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mvPos.xyz);
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uReveal;
        uniform float uTime;
        uniform vec3 uInkColor;
        uniform vec3 uGoldColor;
        uniform vec3 uMintColor;
        uniform float uGoldTint;

        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewDir;

        void main() {
          // Progressive spline reveal along vUv.x
          float headEdge = smoothstep(uReveal, max(0.0, uReveal - 0.07), vUv.x);
          float tailFade = smoothstep(0.0, 0.04, vUv.x);
          float tipTaper = smoothstep(1.0, 0.92, vUv.x);
          float alpha = headEdge * tailFade * tipTaper * 0.94;
          if (alpha < 0.02) discard;

          float fresnel = pow(1.0 - max(dot(normalize(vViewDir), normalize(vNormalView)), 0.0), 2.4);
          float shimmer = 0.5 + 0.5 * sin(vUv.x * 16.0 - uTime * 1.4);

          vec3 col = mix(uInkColor, uGoldColor, fresnel * (0.45 + uGoldTint));
          col = mix(col, uMintColor, pow(fresnel, 3.0) * shimmer * 0.22);

          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geo, material);
    return { mesh, material, delay: spec.delay };
  });
}

/**
 * Creates a crisp 3D beveled letterpress movable-type block texture.
 */
function createGlyphTileTexture(glyph: string, isHindi: boolean): THREE.CanvasTexture {
  const size = 256;
  const scale = 2; // 512x512 crisp Retina glyph tile
  const canvas = document.createElement("canvas");
  canvas.width = size * scale;
  canvas.height = size * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);

  // Deep aubergine face with double gilt border
  ctx.fillStyle = SAHITYAM_PALETTE.aubergine;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = SAHITYAM_PALETTE.goldBright;
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, size - 28, size - 28);

  ctx.strokeStyle = "rgba(228, 199, 128, 0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, size - 48, size - 48);

  // Crisp centered letterform in buttercream-gold
  ctx.fillStyle = SAHITYAM_PALETTE.buttercream;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = isHindi
    ? "700 132px 'Noto Sans Devanagari', Georgia, serif"
    : "700 144px Georgia, serif";
  ctx.fillText(glyph, size / 2, size / 2 + (isHindi ? 6 : 4));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

/**
 * Creates extruded 3D geometric literary ornaments (Quotes, Asterism, Fleuron).
 */
function createExtrudedSymbolMesh(
  kind: "quote" | "asterism" | "fleuron",
  goldMat: THREE.Material,
  aubergineMat: THREE.Material
): THREE.Mesh {
  const shape = new THREE.Shape();

  if (kind === "quote") {
    // Classic editorial curved comma/quote droplet
    shape.moveTo(0, 0.14);
    shape.bezierCurveTo(0.09, 0.14, 0.13, 0.06, 0.11, -0.04);
    shape.bezierCurveTo(0.09, -0.14, 0.01, -0.22, -0.07, -0.24);
    shape.bezierCurveTo(-0.02, -0.16, 0.01, -0.1, 0.0, -0.04);
    shape.bezierCurveTo(-0.08, -0.03, -0.11, 0.05, -0.08, 0.11);
    shape.bezierCurveTo(-0.05, 0.15, -0.02, 0.14, 0, 0.14);
  } else if (kind === "asterism") {
    // 4-point editorial star / asterism ✦
    const outer = 0.18;
    const inner = 0.055;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? outer : inner;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
    shape.closePath();
  } else {
    // Aldus literary leaf / fleuron heart
    shape.moveTo(0, -0.18);
    shape.bezierCurveTo(0.16, -0.06, 0.18, 0.12, 0.06, 0.18);
    shape.bezierCurveTo(0.02, 0.14, 0.0, 0.09, 0, 0.05);
    shape.bezierCurveTo(0, 0.09, -0.02, 0.14, -0.06, 0.18);
    shape.bezierCurveTo(-0.18, 0.12, -0.16, -0.06, 0, -0.18);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 3,
  });
  geo.center();

  const mat = kind === "fleuron" ? aubergineMat : goldMat;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

function createLiterarySculptures(
  maxAnisotropy: number
): { sculptures: LiterarySculptureEntry[]; disposeTextures: () => void } {
  const goldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(SAHITYAM_PALETTE.goldBright),
    roughness: 0.24,
    metalness: 0.9,
  });

  const aubergineMetallicMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(SAHITYAM_PALETTE.aubergine),
    roughness: 0.3,
    metalness: 0.35,
    clearcoat: 0.7,
    clearcoatRoughness: 0.18,
  });

  const createdTextures: THREE.CanvasTexture[] = [];
  const blockGeo = new THREE.BoxGeometry(0.32, 0.36, 0.09);

  const glyphSpecs: {
    glyph: string;
    isHindi: boolean;
    assembled: [number, number, number];
    exploded: [number, number, number];
    ambient: boolean;
  }[] = [
    { glyph: "क", isHindi: true, assembled: [-1.18, 0.42, -0.62], exploded: [-2.15, 1.65, 0.35], ambient: true },
    { glyph: "ल", isHindi: true, assembled: [0.0, 0.15, 0.0], exploded: [2.25, 1.55, -0.45], ambient: false },
    { glyph: "म", isHindi: true, assembled: [0.0, 0.12, 0.0], exploded: [-1.45, 2.05, -0.95], ambient: false },
    { glyph: "अ", isHindi: true, assembled: [1.15, 0.48, -0.58], exploded: [1.55, 2.1, -0.85], ambient: true },
    { glyph: "S", isHindi: false, assembled: [0.0, 0.12, 0.0], exploded: [-0.85, 1.42, 1.28], ambient: false },
    { glyph: "A", isHindi: false, assembled: [0.0, 0.12, 0.0], exploded: [0.95, 1.28, 1.32], ambient: false },
    { glyph: "H", isHindi: false, assembled: [0.0, 0.12, 0.0], exploded: [-2.4, 0.48, -0.78], ambient: false },
    { glyph: "I", isHindi: false, assembled: [0.0, 0.12, 0.0], exploded: [2.45, 0.52, 0.68], ambient: false },
    { glyph: "T", isHindi: false, assembled: [0.0, 0.12, 0.0], exploded: [0.08, 2.38, -0.35], ambient: false },
    { glyph: "Y", isHindi: false, assembled: [0.0, 0.12, 0.0], exploded: [-1.85, -0.18, 1.15], ambient: false },
  ];

  const sculptures: LiterarySculptureEntry[] = [];

  glyphSpecs.forEach((spec, idx) => {
    const tex = createGlyphTileTexture(spec.glyph, spec.isHindi);
    tex.anisotropy = Math.min(8, maxAnisotropy);
    createdTextures.push(tex);

    const faceMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.42,
      metalness: 0.18,
    });

    // [+x, -x, +y, -y, +z (front), -z (back)]
    const mats = [goldMat, goldMat, goldMat, goldMat, faceMat, faceMat];
    const tile = new THREE.Mesh(blockGeo, mats);
    tile.castShadow = true;

    sculptures.push({
      mesh: tile,
      assembledPos: new THREE.Vector3(...spec.assembled),
      assembledRot: new THREE.Euler(
        spec.ambient ? -0.18 : 0,
        spec.ambient ? (idx % 2 === 0 ? 0.35 : -0.35) : 0,
        0
      ),
      assembledScale: spec.ambient ? 0.62 : 0.18,
      explodedPos: new THREE.Vector3(...spec.exploded),
      explodedRot: new THREE.Euler(
        (idx % 3 - 1) * 0.28,
        (idx % 2 === 0 ? 1 : -1) * (0.35 + (idx % 4) * 0.14),
        ((idx % 5) - 2) * 0.12
      ),
      explodedScale: 1.0,
      orbitPhase: idx * 0.72,
      isAmbientAtRest: spec.ambient,
    });
  });

  // Extruded vector literary symbols
  const ornamentSpecs: {
    kind: "quote" | "asterism" | "fleuron";
    assembled: [number, number, number];
    exploded: [number, number, number];
    ambient: boolean;
    scale: number;
  }[] = [
    { kind: "quote", assembled: [-1.42, 0.28, 0.55], exploded: [-2.05, 0.95, 1.05], ambient: true, scale: 0.95 },
    { kind: "quote", assembled: [1.45, 0.34, 0.48], exploded: [2.05, 1.05, 1.08], ambient: true, scale: 0.95 },
    { kind: "asterism", assembled: [0.0, 0.16, 0.0], exploded: [-0.42, 1.88, 0.92], ambient: false, scale: 1.15 },
    { kind: "asterism", assembled: [0.0, 0.16, 0.0], exploded: [0.58, 1.92, -1.05], ambient: false, scale: 0.95 },
    { kind: "fleuron", assembled: [0.0, 0.14, 0.0], exploded: [1.72, 0.25, -1.12], ambient: false, scale: 1.1 },
    { kind: "fleuron", assembled: [0.0, 0.14, 0.0], exploded: [-1.62, 0.32, -1.18], ambient: false, scale: 1.1 },
  ];

  ornamentSpecs.forEach((spec, idx) => {
    const mesh = createExtrudedSymbolMesh(spec.kind, goldMat, aubergineMetallicMat);
    if (spec.kind === "quote" && idx === 1) {
      mesh.rotation.z = Math.PI;
    }
    sculptures.push({
      mesh,
      assembledPos: new THREE.Vector3(...spec.assembled),
      assembledRot: new THREE.Euler(0, spec.ambient ? (idx === 0 ? 0.25 : -0.25) : 0, idx === 1 ? Math.PI : 0),
      assembledScale: spec.ambient ? 0.72 : 0.16,
      explodedPos: new THREE.Vector3(...spec.exploded),
      explodedRot: new THREE.Euler(0.25 * (idx % 2 === 0 ? 1 : -1), 0.55 * (idx % 2 === 0 ? 1 : -1), idx === 1 ? Math.PI + 0.2 : 0.18),
      explodedScale: spec.scale,
      orbitPhase: 2.1 + idx * 0.9,
      isAmbientAtRest: spec.ambient,
    });
  });

  return {
    sculptures,
    disposeTextures: () => {
      for (const tex of createdTextures) tex.dispose();
    },
  };
}

/**
 * Single-draw-call InstancedMesh for warm gold-leaf and ivory dust motes.
 */
function createDustField(count: number): DustFieldController {
  const geo = new THREE.OctahedronGeometry(0.02, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.35,
    metalness: 0.65,
    emissive: new THREE.Color(SAHITYAM_PALETTE.gold),
    emissiveIntensity: 0.28,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const basePositions = new Float32Array(count * 3);
  const explodedOffsets = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const scales = new Float32Array(count);

  const colorGold = new THREE.Color(SAHITYAM_PALETTE.goldBright);
  const colorButter = new THREE.Color(SAHITYAM_PALETTE.buttercream);
  const colorMint = new THREE.Color(SAHITYAM_PALETTE.mint);
  const colorAubergine = new THREE.Color(SAHITYAM_PALETTE.aubergineMuted);

  for (let i = 0; i < count; i++) {
    // Deterministic Fibonacci-like distribution so visuals are consistent
    const u = (i * 0.61803398875) % 1;
    const v = ((i * 0.38196601125 + 0.17) % 1);
    const theta = u * Math.PI * 2;
    const radius = 1.15 + v * 1.65;
    const yBase = ((i % 13) / 12 - 0.35) * 1.35 + 0.35;

    basePositions[i * 3] = Math.cos(theta) * radius;
    basePositions[i * 3 + 1] = yBase;
    basePositions[i * 3 + 2] = Math.sin(theta) * radius * 0.8;

    const expRadius = 2.0 + v * 2.4;
    explodedOffsets[i * 3] = Math.cos(theta + 0.6) * expRadius;
    explodedOffsets[i * 3 + 1] = yBase + 0.65 + (u - 0.5) * 2.2;
    explodedOffsets[i * 3 + 2] = Math.sin(theta + 0.6) * expRadius * 0.9;

    phases[i] = i * 0.53;
    scales[i] = 0.45 + (i % 5) * 0.22;

    if (i % 7 === 0) mesh.setColorAt(i, colorMint);
    else if (i % 3 === 0) mesh.setColorAt(i, colorAubergine);
    else if (i % 2 === 0) mesh.setColorAt(i, colorGold);
    else mesh.setColorAt(i, colorButter);
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const dummy = new THREE.Object3D();

  return {
    mesh,
    update: (explodedFactor: number, elapsed: number, reducedMotion: boolean) => {
      const driftAmp = reducedMotion ? 0 : 0.065;
      for (let i = 0; i < count; i++) {
        const p = phases[i];
        const bx = basePositions[i * 3];
        const by = basePositions[i * 3 + 1];
        const bz = basePositions[i * 3 + 2];

        const ex = explodedOffsets[i * 3];
        const ey = explodedOffsets[i * 3 + 1];
        const ez = explodedOffsets[i * 3 + 2];

        const x = bx + (ex - bx) * explodedFactor + Math.sin(elapsed * 0.45 + p) * driftAmp;
        const y = by + (ey - by) * explodedFactor + Math.cos(elapsed * 0.55 + p * 1.3) * driftAmp;
        const z = bz + (ez - bz) * explodedFactor + Math.sin(elapsed * 0.38 + p * 0.7) * driftAmp;

        dummy.position.set(x, y, z);
        dummy.rotation.set(elapsed * 0.4 + p, elapsed * 0.3 + p, 0);
        const s = scales[i] * (0.8 + explodedFactor * 0.45);
        dummy.scale.setScalar(s);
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

export function createLiteraryUniverseElements(
  textures: LiteraryTextureBundle,
  dustCount: number,
  maxAnisotropy: number
): LiteraryUniverseElements {
  const quillGroup = createQuillAssembly(textures);
  const inkTrails = createInkTrails();
  const { sculptures, disposeTextures } = createLiterarySculptures(maxAnisotropy);
  const dustField = createDustField(dustCount);

  return {
    quillGroup,
    inkTrails,
    sculptures,
    dustField,
    dispose: () => {
      quillGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) m.dispose();
        }
      });
      for (const trail of inkTrails) {
        trail.mesh.geometry.dispose();
        trail.material.dispose();
      }
      for (const s of sculptures) {
        s.mesh.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const m of mats) m.dispose();
          }
        });
      }
      disposeTextures();
      dustField.dispose();
    },
  };
}
