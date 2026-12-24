"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createLiteraryTextureBundle } from "./textures";
import { createBookAssembly } from "./bookGeometry";
import { createLiteraryUniverseElements } from "./literaryElements";
import { clamp01, explodedEnvelope, lerp } from "./easing";
import { SAHITYAM_PALETTE } from "./types";

interface LiteraryCanvasProps {
  /** Ref holding the latest target scroll progress [0..1] without causing React re-renders */
  targetProgressRef: React.MutableRefObject<number>;
  /** Optional callback to report smoothed progress [0..1] for minimal HUD sync */
  onSmoothedProgress?: (progress: number) => void;
  /** Called if WebGL cannot be initialized so parent renders graceful fallback */
  onWebGLUnavailable: () => void;
  reducedMotion: boolean;
}

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export default function LiteraryCanvas({
  targetProgressRef,
  onSmoothedProgress,
  onWebGLUnavailable,
  reducedMotion,
}: LiteraryCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const reducedMotionRef = useRef(reducedMotion);
  const progressCbRef = useRef(onSmoothedProgress);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    progressCbRef.current = onSmoothedProgress;
  }, [onSmoothedProgress]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    if (!isWebGLAvailable()) {
      onWebGLUnavailable();
      return;
    }

    const isLowPowerDevice =
      window.innerWidth < 768 ||
      (typeof navigator !== "undefined" &&
        navigator.hardwareConcurrency !== undefined &&
        navigator.hardwareConcurrency <= 4);

    // Lower pixel density and shadow resolution on phones and weak CPUs
    const maxDpr = isLowPowerDevice ? 1.5 : 2.5;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onWebGLUnavailable();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setClearColor(0x000000, 0);

    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onWebGLUnavailable();
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    const scene = new THREE.Scene();

    // Soft studio IBL reflections for metallic brass, gold foil, and leather sheen
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.62;
    roomEnv.dispose();
    pmrem.dispose();

    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;
    const aspect = width / Math.max(1, height);
    const camera = new THREE.PerspectiveCamera(aspect < 0.85 ? 43 : 37, aspect, 0.1, 60);

    // Three-point editorial lighting tuned for buttercream & aubergine contrast
    const hemiLight = new THREE.HemisphereLight(
      new THREE.Color(SAHITYAM_PALETTE.buttercream),
      new THREE.Color("#4C2E5E"),
      1.05
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.35);
    keyLight.position.set(4.5, 6.8, 4.8);
    keyLight.castShadow = true;
    const shadowSize = isLowPowerDevice ? 1024 : 2048;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 3;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffe6b3, 1.35);
    rimLight.position.set(-4.8, 4.2, -5.2);
    scene.add(rimLight);

    const heartGlowLight = new THREE.PointLight(0xffe29a, 1.2, 8, 2);
    heartGlowLight.position.set(0, 0.45, 0.2);
    scene.add(heartGlowLight);

    // Build procedural textures, book, and complementary 3D literary elements
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createLiteraryTextureBundle(maxAniso);
    const book = createBookAssembly(textures);
    const elements = createLiteraryUniverseElements(
      textures,
      isLowPowerDevice ? 90 : 165,
      maxAniso
    );

    const universeGroup = new THREE.Group();
    universeGroup.add(book.root);
    universeGroup.add(elements.quillGroup);
    for (const trail of elements.inkTrails) {
      universeGroup.add(trail.mesh);
    }
    for (const sc of elements.sculptures) {
      universeGroup.add(sc.mesh);
    }
    universeGroup.add(elements.dustField.mesh);
    scene.add(universeGroup);

    // Grounded contact shadow + directional shadow receiver beneath the assembled book
    const contactShadowGeo = new THREE.PlaneGeometry(5.2, 4.2);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const contactShadowMesh = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadowMesh.rotation.x = -Math.PI / 2;
    contactShadowMesh.position.set(0, -0.68, 0);
    scene.add(contactShadowMesh);

    const realShadowFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.ShadowMaterial({ opacity: 0.14 })
    );
    realShadowFloor.rotation.x = -Math.PI / 2;
    realShadowFloor.position.set(0, -0.678, 0);
    realShadowFloor.receiveShadow = true;
    scene.add(realShadowFloor);

    // Pre-compile shaders to avoid first-scroll hitch
    renderer.compile(scene, camera);

    // Responsive sizing
    let currentAspect = aspect;
    const handleResize = () => {
      if (!host) return;
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      currentAspect = w / Math.max(1, h);
      camera.fov = currentAspect < 0.85 ? 43 : 37;
      camera.aspect = currentAspect;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(host);
    window.addEventListener("resize", handleResize);

    // Gentle pointer parallax (decorative, damped, zero layout impact)
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reducedMotionRef.current) return;
      pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    // Pause rendering when the hero is scrolled out of view
    const inViewRef = { current: true };
    let visibilityObserver: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      visibilityObserver = new IntersectionObserver(
        (entries) => {
          inViewRef.current = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: "120px" }
      );
      visibilityObserver.observe(host);
    }

    // Pre-allocated math objects for zero-GC animation loop
    const camTarget = new THREE.Vector3();
    const quillAssembledPos = new THREE.Vector3(1.86, 0.36, 0.52);
    const quillExplodedPos = new THREE.Vector3(1.52, 1.48, 0.92);

    let smoothedProgress = clamp01(targetProgressRef.current);
    let lastReportedProgress = -1;
    let lastTimeMs = performance.now();
    let elapsedSec = 0;

    // Pause idle time delta when tab is hidden
    let isTabVisible = document.visibilityState !== "hidden";
    const handleVisibilityChange = () => {
      isTabVisible = document.visibilityState !== "hidden";
      if (isTabVisible) {
        lastTimeMs = performance.now();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const animate = () => {
      const nowMs = performance.now();
      const rawDt = (nowMs - lastTimeMs) / 1000;
      lastTimeMs = nowMs;
      // Skip all work while the hero is off screen; lastTimeMs is already
      // refreshed so the next visible frame has a small delta.
      if (!inViewRef.current) return;
      const dt = isTabVisible ? Math.min(rawDt, 0.05) : 0;
      const isReduced = reducedMotionRef.current;

      if (!isReduced) {
        elapsedSec += dt;
      }

      // Exponentially damped scroll progress for silk-smooth wheel & trackpad motion
      const targetP = clamp01(targetProgressRef.current);
      if (isReduced) {
        smoothedProgress = targetP;
      } else {
        const alpha = 1 - Math.exp(-11 * Math.max(dt, 0.008));
        smoothedProgress = lerp(smoothedProgress, targetP, alpha);
        if (Math.abs(targetP - smoothedProgress) < 0.0002) {
          smoothedProgress = targetP;
        }
      }

      // Notify parent HUD sparingly when value meaningfully changes
      if (
        progressCbRef.current &&
        Math.abs(smoothedProgress - lastReportedProgress) > 0.004
      ) {
        lastReportedProgress = smoothedProgress;
        progressCbRef.current(smoothedProgress);
      }

      // Damped pointer parallax
      const pAlpha = 1 - Math.exp(-6 * Math.max(dt, 0.008));
      pointerCurrent.x = lerp(pointerCurrent.x, isReduced ? 0 : pointerTarget.x, pAlpha);
      pointerCurrent.y = lerp(pointerCurrent.y, isReduced ? 0 : pointerTarget.y, pAlpha);

      const p = smoothedProgress;

      // Choreographed scroll envelopes:
      //  0.00 - 0.03: Upright & gently cradled initial pose
      //  0.03 - 0.20: Book lays down gracefully flat onto the stage & relaxes open
      //  0.18 - 0.84: Full exploded view (peak around 0.48 - 0.56)
      //  0.80 - 0.97: Book rises smoothly back upright to exact initial state
      const layDownEnv = explodedEnvelope(p, 0.03, 0.20, 0.80, 0.97);
      const coverEnv = explodedEnvelope(p, 0.19, 0.47, 0.57, 0.84);
      const blockEnv = explodedEnvelope(p, 0.20, 0.48, 0.56, 0.83);
      const quillEnv = explodedEnvelope(p, 0.21, 0.49, 0.55, 0.82);
      const camEnv = explodedEnvelope(p, 0.18, 0.48, 0.56, 0.86);

      const motionScale = isReduced ? 0.35 : 1.0;
      const idleBreath = isReduced ? 0 : Math.sin(elapsedSec * 1.15) * 0.022;
      const idleSway = isReduced ? 0 : Math.cos(elapsedSec * 0.85) * 0.015;

      // --- 1. UNIVERSE ROOT ORIENTATION ---
      // Starts slightly upright (~40° lectern tilt), lays down flat as scroll begins,
      // opens/explodes, reassembles, then stands back upright identically at p=1.
      const uprightTiltX = 0.68;
      const flatTiltX = 0.08;
      const rootPosY = lerp(0.24, -0.06, layDownEnv * motionScale);
      const rootRotX = lerp(uprightTiltX, flatTiltX, layDownEnv * motionScale);

      universeGroup.position.set(0, rootPosY + idleBreath + coverEnv * 0.1 * motionScale, 0);
      universeGroup.rotation.set(
        rootRotX + pointerCurrent.y * 0.035 + coverEnv * 0.04 * motionScale,
        -0.1 + pointerCurrent.x * 0.055 + Math.sin(coverEnv * Math.PI) * 0.14 * motionScale + idleSway * 0.5,
        0
      );

      // Gentle cover cradle relaxation as the upright book lays down flat
      const cradleAngle = lerp(0.22, 0.1, layDownEnv * motionScale);

      // --- 2. COVERS & SPINE ---
      book.spineGroup.position.set(
        0,
        -0.46 * coverEnv * motionScale,
        -0.22 * coverEnv * motionScale
      );
      book.spineGroup.rotation.x = 0.24 * coverEnv * motionScale;

      book.leftCoverGroup.position.set(
        -1.08 * coverEnv * motionScale,
        -0.36 * coverEnv * motionScale,
        -0.18 * coverEnv * motionScale
      );
      book.leftCoverGroup.rotation.set(
        -0.32 * coverEnv * motionScale,
        0.28 * coverEnv * motionScale,
        cradleAngle + 0.34 * coverEnv * motionScale
      );

      // Right cover tilts forward smoothly so its gold-foiled SAHITYAM cover shines
      book.rightCoverGroup.position.set(
        1.05 * coverEnv * motionScale,
        -0.28 * coverEnv * motionScale,
        0.26 * coverEnv * motionScale
      );
      book.rightCoverGroup.rotation.set(
        -0.62 * coverEnv * motionScale,
        -0.34 * coverEnv * motionScale,
        -cradleAngle - 0.58 * coverEnv * motionScale
      );

      // --- 3. TEXT BLOCKS & BOOKMARK ---
      const blockCradle = lerp(0.18, 0.08, layDownEnv * motionScale);
      book.leftBlockGroup.position.set(
        -0.44 * blockEnv * motionScale,
        0.08 * blockEnv * motionScale,
        -0.06 * blockEnv * motionScale
      );
      book.leftBlockGroup.rotation.z = blockCradle + 0.1 * blockEnv * motionScale;

      book.rightBlockGroup.position.set(
        0.44 * blockEnv * motionScale,
        0.08 * blockEnv * motionScale,
        0.06 * blockEnv * motionScale
      );
      book.rightBlockGroup.rotation.z = -blockCradle - 0.1 * blockEnv * motionScale;

      book.bookmarkMesh.position.set(
        0.14 * blockEnv * motionScale,
        0.34 * blockEnv * motionScale,
        0.08 * blockEnv * motionScale
      );
      if (book.bookmarkMesh.morphTargetInfluences) {
        book.bookmarkMesh.morphTargetInfluences[0] = blockEnv * motionScale;
      }

      // --- 4. 12 INDIVIDUAL PEEL-AWAY HERO PAGES ---
      const spreadScaleX = currentAspect < 0.85 ? 0.72 : 1.0;
      for (let i = 0; i < book.heroPages.length; i++) {
        const entry = book.heroPages[i];
        const stagger = i * 0.01;
        const pageEnv = explodedEnvelope(
          p,
          0.20 + stagger,
          0.47 + stagger * 0.5,
          0.55 - stagger * 0.35,
          0.82 - stagger * 0.5
        );
        const f = pageEnv * motionScale;
        const hoverY = isReduced ? 0 : Math.sin(elapsedSec * 1.2 + i * 0.8) * 0.032 * pageEnv;
        const dir = entry.side === "right" ? 1 : -1;
        const restedZ = entry.baseRot.z + dir * -lerp(0.1, 0, layDownEnv * motionScale);

        entry.mesh.position.set(
          lerp(entry.basePos.x, entry.explodedPos.x * spreadScaleX, f),
          lerp(entry.basePos.y, entry.explodedPos.y, f) + hoverY,
          lerp(entry.basePos.z, entry.explodedPos.z, f)
        );
        entry.mesh.rotation.set(
          lerp(entry.baseRot.x, entry.explodedRot.x, f),
          lerp(entry.baseRot.y, entry.explodedRot.y, f),
          lerp(restedZ, entry.explodedRot.z, f)
        );
        entry.mesh.scale.setScalar(lerp(1, entry.explodedScale, f));

        if (entry.mesh.morphTargetInfluences) {
          entry.mesh.morphTargetInfluences[0] = Math.min(1, f * 1.15);
        }
      }

      // --- 5. FOUNTAIN QUILL ---
      const qf = quillEnv * motionScale;
      const quillArc = Math.sin(quillEnv * Math.PI) * 0.42 * motionScale;
      const quillBob = isReduced ? 0 : Math.sin(elapsedSec * 1.45) * 0.035;
      elements.quillGroup.position.set(
        lerp(quillAssembledPos.x * spreadScaleX, quillExplodedPos.x * spreadScaleX, qf),
        lerp(quillAssembledPos.y, quillExplodedPos.y, qf) + quillArc + quillBob,
        lerp(quillAssembledPos.z, quillExplodedPos.z, qf)
      );
      elements.quillGroup.rotation.set(
        lerp(0.24, -0.28, qf),
        lerp(-0.32, 0.48, qf),
        lerp(-0.46, 0.34, qf)
      );

      // --- 6. CALLIGRAPHIC 3D INK TRAILS ---
      for (let i = 0; i < elements.inkTrails.length; i++) {
        const trail = elements.inkTrails[i];
        const trailEnv = explodedEnvelope(
          p,
          0.22 + trail.delay,
          0.51 + trail.delay * 0.35,
          0.55 - trail.delay * 0.3,
          0.81 - trail.delay * 0.35
        );
        // Subtle latent ink tip at rest (0.04) expanding to full flowing ribbon (1.0)
        trail.material.uniforms.uReveal.value = lerp(0.04, 1.0, trailEnv * motionScale);
        trail.material.uniforms.uTime.value = elapsedSec;
      }

      // --- 7. EXTRUDED LITERARY GLYPHS & LETTERPRESS BLOCKS ---
      for (let i = 0; i < elements.sculptures.length; i++) {
        const sc = elements.sculptures[i];
        const delay = (i % 6) * 0.012;
        const scEnv = explodedEnvelope(
          p,
          0.23 + delay,
          0.50 + delay * 0.4,
          0.56 - delay * 0.25,
          0.82 - delay * 0.35
        );
        const f = scEnv * motionScale;

        // Non-ambient sculptures stay nestled inside the binding when assembled (clean Phase 1 & 3)
        if (!sc.isAmbientAtRest && f < 0.015) {
          sc.mesh.visible = false;
        } else {
          sc.mesh.visible = true;
          const floatOffset = isReduced
            ? 0
            : Math.sin(elapsedSec * 1.1 + sc.orbitPhase) * (sc.isAmbientAtRest ? 0.045 : 0.06 * scEnv);
          const tx = lerp(sc.assembledPos.x * spreadScaleX, sc.explodedPos.x * spreadScaleX, f);
          const ty = lerp(sc.assembledPos.y, sc.explodedPos.y, f) + floatOffset;
          const tz = lerp(sc.assembledPos.z, sc.explodedPos.z, f);

          sc.mesh.position.set(tx, ty, tz);
          sc.mesh.rotation.set(
            lerp(sc.assembledRot.x, sc.explodedRot.x, f),
            lerp(sc.assembledRot.y, sc.explodedRot.y, f) + (isReduced ? 0 : Math.sin(elapsedSec * 0.5 + sc.orbitPhase) * 0.08),
            lerp(sc.assembledRot.z, sc.explodedRot.z, f)
          );
          sc.mesh.scale.setScalar(lerp(sc.assembledScale, sc.explodedScale, f));
        }
      }

      // --- 8. INSTANCED ATMOSPHERIC DUST & HEART GLOW ---
      elements.dustField.update(coverEnv * motionScale, elapsedSec, isReduced);
      heartGlowLight.intensity = lerp(0.95, 2.6, coverEnv);

      // Ground contact shadow fades smoothly as book lifts/explodes, returns identically at Phase 3
      contactShadowMat.opacity = lerp(0.55, 0.16, coverEnv);
      contactShadowMesh.scale.setScalar(lerp(1.0, 1.38, coverEnv));
      (realShadowFloor.material as THREE.ShadowMaterial).opacity = lerp(0.14, 0.04, coverEnv);

      // --- 9. DETERMINISTIC CINEMATIC CAMERA ---
      const isPortraitMobile = currentAspect < 0.85;
      // Pull the camera back on portrait screens so the book and quill fit inside
      // the viewport with a margin. Narrower screens need more distance.
      const responsiveZScale = isPortraitMobile
        ? Math.min(1.95, 1.3 / Math.max(0.5, currentAspect))
        : 1.0;

      const camBaseY = lerp(1.85, 2.52, layDownEnv * motionScale);
      const camBaseZ = lerp(6.75, 6.25, layDownEnv * motionScale);
      const camX = Math.sin(camEnv * Math.PI) * 0.85 * motionScale + pointerCurrent.x * 0.22;
      const camY = lerp(camBaseY, 1.62, camEnv * motionScale) - pointerCurrent.y * 0.14;
      const camZ = lerp(camBaseZ, 5.25, camEnv * motionScale) * responsiveZScale;

      // On portrait mobile, look slightly lower at start (p=0) so the book sits cleanly
      // between the header and timer/buttons; then center smoothly as the user scrolls
      // into Phase 2 and toward the next section so there is no trailing empty gap.
      const startOffset = isPortraitMobile ? -0.22 : 0.12;
      const mobileSettledTargetY = lerp(startOffset, 0.18, clamp01(p * 1.4));
      const targetY = isPortraitMobile
        ? lerp(mobileSettledTargetY, 0.08, camEnv * motionScale)
        : lerp(0.12, 0.58, camEnv * motionScale);
      camera.position.set(camX, camY, camZ);
      camTarget.set(0, targetY, 0);
      camera.lookAt(camTarget);

      renderer.render(scene, camera);
    };

    renderer.setAnimationLoop(animate);

    return () => {
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      visibilityObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);

      book.dispose();
      elements.dispose();
      textures.dispose();

      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      realShadowFloor.geometry.dispose();
      (realShadowFloor.material as THREE.Material).dispose();
      envTarget.dispose();

      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [onWebGLUnavailable, targetProgressRef]);

  return (
    <div
      ref={hostRef}
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    />
  );
}
