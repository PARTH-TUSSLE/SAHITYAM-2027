import * as THREE from "three";
import { LiteraryTextureBundle } from "./textures";
import { SAHITYAM_PALETTE } from "./types";

export interface HeroPageEntry {
  mesh: THREE.Mesh;
  side: "left" | "right";
  index: number;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  explodedPos: THREE.Vector3;
  explodedRot: THREE.Euler;
  explodedScale: number;
}

export interface BookAssembly {
  root: THREE.Group;
  leftCoverGroup: THREE.Group;
  rightCoverGroup: THREE.Group;
  spineGroup: THREE.Group;
  leftBlockGroup: THREE.Group;
  rightBlockGroup: THREE.Group;
  bookmarkMesh: THREE.Mesh;
  heroPages: HeroPageEntry[];
  dispose: () => void;
}

/**
 * Evaluates the natural open-book arch height Y(u) where u in [0, 1] runs
 * from the spine gutter (0) to the outer fore-edge (1).
 */
function pageArchY(u: number, archStrength: number): number {
  const gutterLift = Math.sin(u * Math.PI) * archStrength;
  const edgeSettle = -Math.pow(u, 1.85) * (archStrength * 0.35);
  return gutterLift + edgeSettle;
}

/**
 * Builds a genuine 3D curved page slab with real thickness, open-book gutter curvature,
 * and a GPU-blended morph target for mid-flight S-curve flutter in Phase 2.
 */
function createCurvedPageGeometry(
  width: number,
  height: number,
  thickness: number,
  side: "left" | "right",
  archStrength: number,
  flightCurlStrength: number
): THREE.BufferGeometry {
  const segX = 20;
  const segZ = 14;
  const geo = new THREE.BoxGeometry(width, thickness, height, segX, 1, segZ);

  // Shift so spine edge sits along x = 0
  const dir = side === "right" ? 1 : -1;
  geo.translate(dir * (width / 2), 0, 0);

  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const baseArr = posAttr.array as Float32Array;
  const morphArr = new Float32Array(baseArr.length);

  for (let i = 0; i < posAttr.count; i++) {
    const x = baseArr[i * 3];
    const y = baseArr[i * 3 + 1];
    const z = baseArr[i * 3 + 2];

    const u = Math.min(1, Math.max(0, Math.abs(x) / width));
    const vNorm = z / (height * 0.5); // -1..1 top to bottom

    // Resting open-book curvature
    const restY = y + pageArchY(u, archStrength);
    baseArr[i * 3 + 1] = restY;

    // Flight curl morph target (adds graceful diagonal S-wave when peeled)
    const wave =
      Math.sin(u * Math.PI * 1.45 + vNorm * 0.9) * flightCurlStrength * u +
      Math.cos(vNorm * Math.PI * 0.5) * flightCurlStrength * 0.45 * u;
    morphArr[i * 3] = x - dir * (Math.pow(u, 2) * 0.08 * flightCurlStrength);
    morphArr[i * 3 + 1] = restY + wave;
    morphArr[i * 3 + 2] = z + Math.sin(u * Math.PI) * 0.04 * flightCurlStrength;
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.morphAttributes.position = [new THREE.Float32BufferAttribute(morphArr, 3)];
  geo.computeBoundingSphere();

  return geo;
}

/**
 * Builds a thick curved page stack (text block) with solid underside and fore-edge.
 */
function createCurvedTextBlockGeometry(
  width: number,
  height: number,
  depth: number,
  side: "left" | "right",
  archStrength: number
): THREE.BufferGeometry {
  const segX = 18;
  const segZ = 8;
  const geo = new THREE.BoxGeometry(width, depth, height, segX, 1, segZ);
  const dir = side === "right" ? 1 : -1;
  geo.translate(dir * (width / 2), -depth / 2, 0);

  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const u = Math.min(1, Math.max(0, Math.abs(x) / width));

    // Top surface follows the open-book arch; bottom settles softly onto the cover board
    const topFactor = y > -depth * 0.5 ? 1 : 0.25;
    posAttr.setY(i, y + pageArchY(u, archStrength) * topFactor);
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a sculpted 3D silk bookmark ribbon with swallowtail notch at the tip.
 */
function createBookmarkGeometry(): THREE.BufferGeometry {
  const length = 2.45;
  const width = 0.095;
  const segL = 28;
  const geo = new THREE.PlaneGeometry(width, length, 2, segL);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, length * 0.5 - 1.02);

  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const baseArr = posAttr.array as Float32Array;
  const morphArr = new Float32Array(baseArr.length);

  for (let i = 0; i < posAttr.count; i++) {
    const x = baseArr[i * 3];
    const z = baseArr[i * 3 + 2];
    const t = Math.min(1, Math.max(0, (z + 1.02) / length));

    // Swallowtail V-notch at the tail end
    let adjustedZ = z;
    if (t > 0.94 && Math.abs(x) < width * 0.2) {
      adjustedZ -= 0.06;
    }

    // Drape gently from spine onto right page and over bottom edge
    const drapeX = x + Math.sin(t * Math.PI * 0.9) * 0.28 + t * 0.16;
    const drapeY =
      0.06 +
      Math.sin(t * Math.PI) * 0.09 -
      (t > 0.8 ? Math.pow((t - 0.8) / 0.2, 1.5) * 0.28 : 0);

    baseArr[i * 3] = drapeX;
    baseArr[i * 3 + 1] = drapeY;
    baseArr[i * 3 + 2] = adjustedZ;

    // Exploded floating S-curve billow
    morphArr[i * 3] = drapeX + Math.sin(t * Math.PI * 2.2) * 0.35;
    morphArr[i * 3 + 1] = drapeY + 0.55 + Math.sin(t * Math.PI * 1.5) * 0.38;
    morphArr[i * 3 + 2] = adjustedZ + Math.cos(t * Math.PI) * 0.25;
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.morphAttributes.position = [new THREE.Float32BufferAttribute(morphArr, 3)];
  return geo;
}

export function createBookAssembly(textures: LiteraryTextureBundle): BookAssembly {
  const root = new THREE.Group();
  root.name = "SAHITYAM_Book_Root";

  const boardW = 1.62;
  const boardH = 2.28;
  const boardThick = 0.055;

  const pageW = 1.48;
  const pageH = 2.12;
  const blockDepth = 0.16;

  // Shared PBR Materials
  const leatherOuterMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.leatherColor,
    bumpMap: textures.leatherBump,
    bumpScale: 0.012,
    roughness: 0.58,
    metalness: 0.06,
    sheen: 0.38,
    sheenColor: new THREE.Color(SAHITYAM_PALETTE.aubergineMuted),
    sheenRoughness: 0.65,
    clearcoat: 0.12,
    clearcoatRoughness: 0.5,
  });

  const frontFoilCoverMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.frontCoverColor,
    bumpMap: textures.leatherBump,
    bumpScale: 0.008,
    metalnessMap: textures.frontCoverMetal,
    metalness: 0.85,
    roughness: 0.36,
    sheen: 0.25,
    sheenColor: new THREE.Color(SAHITYAM_PALETTE.aubergineLight),
    clearcoat: 0.18,
    clearcoatRoughness: 0.4,
  });

  const endpaperMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.endpaperColor,
    bumpMap: textures.paperBump,
    bumpScale: 0.004,
    roughness: 0.78,
    metalness: 0.02,
  });

  const spineMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.spineColor,
    bumpMap: textures.leatherBump,
    bumpScale: 0.01,
    roughness: 0.46,
    metalness: 0.22,
    clearcoat: 0.15,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(SAHITYAM_PALETTE.goldBright),
    roughness: 0.26,
    metalness: 0.9,
  });

  const pageEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.pageEdgeColor,
    roughness: 0.62,
    metalness: 0.14,
  });

  const pageMaterials = textures.pageTextures.map(
    (tex) =>
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: tex,
        bumpMap: textures.paperBump,
        bumpScale: 0.002,
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.28,
      })
  );

  // Materials for a curved box block: [+x, -x, +y (top spread), -y (bottom), +z, -z]
  const leftBlockMats = [
    pageEdgeMat,
    pageEdgeMat,
    pageMaterials[0],
    pageEdgeMat,
    pageEdgeMat,
    pageEdgeMat,
  ];
  const rightBlockMats = [
    pageEdgeMat,
    pageEdgeMat,
    pageMaterials[1],
    pageEdgeMat,
    pageEdgeMat,
    pageEdgeMat,
  ];

  // --- 1. SPINE ASSEMBLY ---
  const spineGroup = new THREE.Group();
  const spineRadius = 0.22;
  const spineGeo = new THREE.CylinderGeometry(
    spineRadius,
    spineRadius,
    boardH,
    20,
    1,
    false,
    Math.PI * 0.64,
    Math.PI * 0.72
  );
  spineGeo.rotateX(-Math.PI / 2);
  // Orient curved outer arc downward (-Y) when open flat
  const spineMesh = new THREE.Mesh(spineGeo, spineMat);
  spineMesh.position.set(0, -0.02, 0);
  spineMesh.castShadow = true;
  spineMesh.receiveShadow = true;
  spineGroup.add(spineMesh);

  // 5 Raised Spine Ribs (luxury bookbinding hubs)
  const ribGeo = new THREE.TorusGeometry(spineRadius + 0.008, 0.014, 8, 18, Math.PI * 0.68);
  const ribZOffsets = [-0.88, -0.44, 0, 0.44, 0.88];
  for (const rz of ribZOffsets) {
    const rib = new THREE.Mesh(ribGeo, brassMat);
    rib.position.set(0, -0.02, rz);
    rib.rotation.z = -Math.PI * 0.84;
    rib.castShadow = true;
    spineGroup.add(rib);
  }
  root.add(spineGroup);

  // --- 2. LEFT & RIGHT COVER BOARDS ---
  const buildCoverBoard = (side: "left" | "right"): THREE.Group => {
    const group = new THREE.Group();
    const dir = side === "right" ? 1 : -1;

    const boardGeo = new THREE.BoxGeometry(boardW, boardThick, boardH);
    boardGeo.translate(dir * (boardW / 2 + 0.05), -boardThick / 2 - 0.16, 0);

    // Box faces: +x, -x, +y (inner endpaper), -y (outer cover), +z, -z
    const outerMat = side === "right" ? frontFoilCoverMat : leatherOuterMat;
    const boardMats = [
      leatherOuterMat,
      leatherOuterMat,
      endpaperMat,
      outerMat,
      leatherOuterMat,
      leatherOuterMat,
    ];
    const boardMesh = new THREE.Mesh(boardGeo, boardMats);
    boardMesh.castShadow = true;
    boardMesh.receiveShadow = true;
    group.add(boardMesh);

    // Brass corner protectors on outer corners
    const cornerGeo = new THREE.BoxGeometry(0.16, boardThick + 0.014, 0.16);
    const outerX = dir * (boardW + 0.05 - 0.075);
    const yPos = -boardThick / 2 - 0.16;
    for (const zSign of [-1, 1]) {
      const corner = new THREE.Mesh(cornerGeo, brassMat);
      corner.position.set(outerX, yPos, zSign * (boardH / 2 - 0.075));
      corner.castShadow = true;
      group.add(corner);
    }

    // Slight natural open-cover V tilt (welcoming ~154° reading angle)
    group.rotation.z = dir * -0.1;
    return group;
  };

  const leftCoverGroup = buildCoverBoard("left");
  const rightCoverGroup = buildCoverBoard("right");
  root.add(leftCoverGroup, rightCoverGroup);

  // --- 3. LEFT & RIGHT TEXT BLOCKS ---
  const leftBlockGroup = new THREE.Group();
  const leftBlockGeo = createCurvedTextBlockGeometry(pageW, pageH, blockDepth, "left", 0.13);
  const leftBlockMesh = new THREE.Mesh(leftBlockGeo, leftBlockMats);
  leftBlockMesh.position.set(-0.04, 0, 0);
  leftBlockMesh.castShadow = true;
  leftBlockMesh.receiveShadow = true;
  leftBlockGroup.add(leftBlockMesh);
  leftBlockGroup.rotation.z = 0.08;
  root.add(leftBlockGroup);

  const rightBlockGroup = new THREE.Group();
  const rightBlockGeo = createCurvedTextBlockGeometry(pageW, pageH, blockDepth, "right", 0.13);
  const rightBlockMesh = new THREE.Mesh(rightBlockGeo, rightBlockMats);
  rightBlockMesh.position.set(0.04, 0, 0);
  rightBlockMesh.castShadow = true;
  rightBlockMesh.receiveShadow = true;
  rightBlockGroup.add(rightBlockMesh);
  rightBlockGroup.rotation.z = -0.08;
  root.add(rightBlockGroup);

  // --- 4. INDIVIDUAL PEEL-AWAY HERO PAGES (12 sculpted 3D pages) ---
  const heroPages: HeroPageEntry[] = [];
  const leftPageBaseGeo = createCurvedPageGeometry(pageW, pageH, 0.008, "left", 0.15, 0.24);
  const rightPageBaseGeo = createCurvedPageGeometry(pageW, pageH, 0.008, "right", 0.15, 0.24);

  const pagesPerSide = 6;
  for (let i = 0; i < pagesPerSide * 2; i++) {
    const side: "left" | "right" = i % 2 === 0 ? "left" : "right";
    const sideIdx = Math.floor(i / 2); // 0..5 (0 = topmost)
    const dir = side === "right" ? 1 : -1;

    const texIdx = 2 + (i % (pageMaterials.length - 2));
    const topFaceMat = pageMaterials[texIdx];
    const mats = [
      pageEdgeMat,
      pageEdgeMat,
      topFaceMat,
      pageMaterials[(texIdx + 1) % pageMaterials.length],
      pageEdgeMat,
      pageEdgeMat,
    ];

    const pageGeo = side === "right" ? rightPageBaseGeo : leftPageBaseGeo;
    const pageMesh = new THREE.Mesh(pageGeo, mats);
    pageMesh.castShadow = true;
    pageMesh.receiveShadow = true;

    // Stacked cleanly atop the curved text blocks when assembled
    const yStack = 0.018 + (pagesPerSide - 1 - sideIdx) * 0.014;
    const basePos = new THREE.Vector3(dir * 0.04, yStack, 0);
    const baseRot = new THREE.Euler(0, 0, dir * (-0.08 + sideIdx * 0.004));

    pageMesh.position.copy(basePos);
    pageMesh.rotation.copy(baseRot);
    if (pageMesh.morphTargetInfluences) {
      pageMesh.morphTargetInfluences[0] = 0;
    }

    // Choreographed radial / helical explosion positions in 3D space
    const layerRatio = sideIdx / (pagesPerSide - 1); // 0..1
    const explodedPos = new THREE.Vector3(
      dir * (0.68 + layerRatio * 1.48) + Math.sin(i * 1.3) * 0.18,
      0.38 + (1 - layerRatio) * 1.38 + (i % 3) * 0.14,
      -0.75 + layerRatio * 1.55 + Math.cos(i * 1.7) * 0.25
    );

    const explodedRot = new THREE.Euler(
      -0.22 + layerRatio * 0.42 + (i % 2 === 0 ? 0.12 : -0.14),
      dir * (-0.28 - layerRatio * 0.48),
      dir * (0.18 + layerRatio * 0.34)
    );

    root.add(pageMesh);
    heroPages.push({
      mesh: pageMesh,
      side,
      index: i,
      basePos,
      baseRot,
      explodedPos,
      explodedRot,
      explodedScale: 0.92 + (1 - layerRatio) * 0.12,
    });
  }

  // --- 5. SILK MINT-GOLD BOOKMARK RIBBON ---
  const bookmarkGeo = createBookmarkGeometry();
  const bookmarkMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(SAHITYAM_PALETTE.mint),
    roughness: 0.44,
    metalness: 0.05,
    sheen: 0.85,
    sheenColor: new THREE.Color(SAHITYAM_PALETTE.goldBright),
    sheenRoughness: 0.35,
    side: THREE.DoubleSide,
  });
  const bookmarkMesh = new THREE.Mesh(bookmarkGeo, bookmarkMat);
  bookmarkMesh.castShadow = true;
  if (bookmarkMesh.morphTargetInfluences) {
    bookmarkMesh.morphTargetInfluences[0] = 0;
  }
  root.add(bookmarkMesh);

  return {
    root,
    leftCoverGroup,
    rightCoverGroup,
    spineGroup,
    leftBlockGroup,
    rightBlockGroup,
    bookmarkMesh,
    heroPages,
    dispose: () => {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) m.dispose();
        }
      });
    },
  };
}
