"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { createTypographyMaterials } from "./materials";
import {
  buildLivingTypographySculpture,
  type AnimatedSculptureNode,
} from "./sculptureBuilder";
import { clamp01, lerp, phaseEnvelope } from "./easing";
import { BRAND_PALETTE } from "./types";

interface LivingTypographyCanvasProps {
  targetProgressRef: React.MutableRefObject<number>;
  onSmoothedProgress?: (progress: number) => void;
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

export default function LivingTypographyCanvas({
  targetProgressRef,
  onSmoothedProgress,
  onWebGLUnavailable,
  reducedMotion,
}: LivingTypographyCanvasProps) {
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

    const isLowPower =
      window.innerWidth < 768 ||
      (typeof navigator !== "undefined" &&
        navigator.hardwareConcurrency !== undefined &&
        navigator.hardwareConcurrency <= 4);

    const maxDpr = isLowPower ? 1.5 : 2;
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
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

    // Studio softbox IBL for metallic brushed brass, gold bevels & lacquered ink
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmrem.dispose();

    const aspect = width / Math.max(1, height);
    const camera = new THREE.PerspectiveCamera(aspect < 0.85 ? 44 : 38, aspect, 0.1, 60);

    // Gallery three-point lighting tuned for high-contrast stone & brass sculpture
    const hemiLight = new THREE.HemisphereLight(
      new THREE.Color(BRAND_PALETTE.buttercream),
      new THREE.Color("#4B2C5E"),
      1.12
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff3dc, 2.55);
    keyLight.position.set(5.2, 7.6, 5.4);
    keyLight.castShadow = true;
    const shadowSize = isLowPower ? 1024 : 2048;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -5.5;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.normalBias = 0.025;
    keyLight.shadow.radius = 3;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf3e8d0, 1.65);
    rimLight.position.set(-5.5, 4.5, -5.8);
    scene.add(rimLight);

    const fillAccentLight = new THREE.DirectionalLight(0xdfe8b0, 0.45);
    fillAccentLight.position.set(-4.2, -2.5, 4.2);
    scene.add(fillAccentLight);

    const corePulseLight = new THREE.PointLight(0xffeaac, 0.9, 10, 2);
    corePulseLight.position.set(0, 0.25, 0.4);
    scene.add(corePulseLight);

    // Build procedural PBR materials & monumental typography sculpture
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const materials = createTypographyMaterials(maxAniso);
    const sculpture = buildLivingTypographySculpture(
      materials,
      isLowPower ? 96 : 180
    );
    scene.add(sculpture.root);

    // Soft gallery floor contact shadow & real directional shadow receiver
    const contactGeo = new THREE.PlaneGeometry(6.8, 4.8);
    const contactMat = new THREE.MeshBasicMaterial({
      map: materials.contactShadowTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const contactMesh = new THREE.Mesh(contactGeo, contactMat);
    contactMesh.rotation.x = -Math.PI / 2;
    contactMesh.position.set(0, -1.78, 0);
    scene.add(contactMesh);

    const floorGeo = new THREE.PlaneGeometry(14, 14);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.12 });
    const shadowFloor = new THREE.Mesh(floorGeo, floorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.set(0, -1.775, 0);
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // Compile shaders up front to avoid first-scroll stutter
    renderer.compile(scene, camera);

    // Responsive sizing
    let currentAspect = aspect;
    const handleResize = () => {
      if (!host) return;
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      currentAspect = w / Math.max(1, h);
      camera.fov = currentAspect < 0.85 ? 44 : 38;
      camera.aspect = currentAspect;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(host);
    window.addEventListener("resize", handleResize);

    // Subtle pointer parallax
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reducedMotionRef.current) return;
      pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    let isTabVisible = document.visibilityState !== "hidden";
    let lastTimeMs = performance.now();
    const handleVisibility = () => {
      isTabVisible = document.visibilityState !== "hidden";
      if (isTabVisible) lastTimeMs = performance.now();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    // Zero-GC loop helpers
    const camTarget = new THREE.Vector3();
    let smoothedProgress = clamp01(targetProgressRef.current);
    let lastReportedProgress = -1;
    let elapsedSec = 0;

    const applyNodeTransform = (
      node: AnimatedSculptureNode,
      p: number,
      motionScale: number,
      isReduced: boolean,
      spreadX: number,
      spreadY: number
    ) => {
      const env = phaseEnvelope(
        p,
        0.13 + node.stagger,
        0.47 + node.stagger * 0.5,
        0.57 - node.stagger * 0.35,
        0.9 - node.stagger * 0.45
      );
      const f = env * motionScale;
      const idle = isReduced ? 0 : Math.sin(elapsedSec * 1.05 + node.driftPhase) * node.driftAmp;
      const idleRot = isReduced ? 0 : Math.cos(elapsedSec * 0.72 + node.driftPhase) * 0.014;

      node.object.position.set(
        lerp(node.basePos.x, node.explodedPos.x * spreadX, f),
        lerp(node.basePos.y, node.explodedPos.y * spreadY, f) + idle,
        lerp(node.basePos.z, node.explodedPos.z, f)
      );
      node.object.rotation.set(
        lerp(node.baseRot.x, node.explodedRot.x, f) + idleRot,
        lerp(node.baseRot.y, node.explodedRot.y, f) + idleRot * 1.2,
        lerp(node.baseRot.z, node.explodedRot.z, f)
      );

      if (node.stretchVec) {
        node.object.scale.set(
          lerp(node.baseScale, node.explodedScale * node.stretchVec.x, f),
          lerp(node.baseScale, node.explodedScale * node.stretchVec.y, f),
          lerp(node.baseScale, node.explodedScale * node.stretchVec.z, f)
        );
      } else {
        node.object.scale.setScalar(lerp(node.baseScale, node.explodedScale, f));
      }
    };

    const animate = () => {
      const nowMs = performance.now();
      const rawDt = (nowMs - lastTimeMs) / 1000;
      lastTimeMs = nowMs;
      const dt = isTabVisible ? Math.min(rawDt, 0.05) : 0;
      const isReduced = reducedMotionRef.current;

      if (!isReduced) elapsedSec += dt;

      // Damped scroll interpolation for silky wheel & trackpad feel
      const targetP = clamp01(targetProgressRef.current);
      if (isReduced) {
        smoothedProgress = targetP;
      } else {
        const alpha = 1 - Math.exp(-10.5 * Math.max(dt, 0.008));
        smoothedProgress = lerp(smoothedProgress, targetP, alpha);
        if (Math.abs(targetP - smoothedProgress) < 0.0002) {
          smoothedProgress = targetP;
        }
      }

      if (
        progressCbRef.current &&
        Math.abs(smoothedProgress - lastReportedProgress) > 0.004
      ) {
        lastReportedProgress = smoothedProgress;
        progressCbRef.current(smoothedProgress);
      }

      const pAlpha = 1 - Math.exp(-6 * Math.max(dt, 0.008));
      pointerCurrent.x = lerp(pointerCurrent.x, isReduced ? 0 : pointerTarget.x, pAlpha);
      pointerCurrent.y = lerp(pointerCurrent.y, isReduced ? 0 : pointerTarget.y, pAlpha);

      const p = smoothedProgress;
      const motionScale = isReduced ? 0.3 : 1.0;
      const spreadX = currentAspect < 0.85 ? 0.68 : 1.0;
      const spreadY = currentAspect < 0.85 ? 0.86 : 1.0;

      const globalEnv = phaseEnvelope(p, 0.12, 0.48, 0.56, 0.92);
      const camEnv = phaseEnvelope(p, 0.11, 0.48, 0.56, 0.93);

      // Gentle holistic rotation of the sculpture root (exact assembled pose at p=0 & p=1)
      const rootBreath = isReduced ? 0 : Math.sin(elapsedSec * 0.9) * 0.032;
      sculpture.root.position.set(0, 0.02 + rootBreath, 0);
      sculpture.root.rotation.set(
        pointerCurrent.y * 0.04 + globalEnv * 0.06 * motionScale,
        -0.08 + pointerCurrent.x * 0.08 + Math.sin(globalEnv * Math.PI) * 0.22 * motionScale,
        0
      );

      // Update every sculpted core glyph, fractured word letter, and calligraphic stroke
      for (let i = 0; i < sculpture.coreNodes.length; i++) {
        applyNodeTransform(sculpture.coreNodes[i], p, motionScale, isReduced, spreadX, spreadY);
      }
      for (let i = 0; i < sculpture.wordLetterNodes.length; i++) {
        applyNodeTransform(
          sculpture.wordLetterNodes[i],
          p,
          motionScale,
          isReduced,
          spreadX,
          spreadY
        );
      }
      for (let i = 0; i < sculpture.strokeNodes.length; i++) {
        applyNodeTransform(
          sculpture.strokeNodes[i],
          p,
          motionScale,
          isReduced,
          spreadX,
          spreadY
        );
      }

      // Micro typographic particle cloud
      sculpture.microField.update(globalEnv * motionScale, elapsedSec, isReduced);

      // Pulse interior light & soften floor contact shadow during explosion
      corePulseLight.intensity = lerp(0.9, 2.8, globalEnv);
      contactMat.opacity = lerp(0.48, 0.14, globalEnv);
      contactMesh.scale.setScalar(lerp(1.0, 1.48, globalEnv));
      floorMat.opacity = lerp(0.12, 0.03, globalEnv);

      // Cinematic camera fly-through curve through the exploded planes
      // Phase I/III frames the entire monolith cleanly inside the unobstructed center window
      // between the hero header and countdown; Phase II zooms dramatically into the sculpture.
      const responsiveZScale =
        currentAspect < 0.85
          ? Math.min(1.52, 1.06 / Math.max(0.55, currentAspect))
          : 1.0;

      const camX =
        Math.sin(camEnv * Math.PI) * 1.24 * motionScale + pointerCurrent.x * 0.28;
      const camY =
        lerp(0.28, 0.68, camEnv * motionScale) - pointerCurrent.y * 0.16;
      const camZ =
        lerp(9.85, 5.85, camEnv * motionScale) * responsiveZScale;

      camera.position.set(camX, camY, camZ);
      camTarget.set(
        0,
        lerp(-0.04, 0.18, camEnv * motionScale),
        lerp(0, -0.18, camEnv * motionScale)
      );
      camera.lookAt(camTarget);

      renderer.render(scene, camera);
    };

    renderer.setAnimationLoop(animate);

    return () => {
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);

      sculpture.dispose();
      materials.dispose();

      contactGeo.dispose();
      contactMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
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
