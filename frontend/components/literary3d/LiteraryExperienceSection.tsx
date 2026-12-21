"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Countdown from "@/components/Countdown";
import LiteraryFallback from "./LiteraryFallback";
import { clamp01, easeOutEmil, explodedEnvelope, rangeProgress } from "./easing";

const LiteraryCanvas = dynamic(() => import("./LiteraryCanvas"), {
  ssr: false,
});

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void): () => void {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

function subscribeClientMount(): () => void {
  return () => {};
}

export default function LiteraryExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const targetProgressRef = useRef<number>(0);

  const [uiProgress, setUiProgress] = useState<number>(0);
  const [webGLUnavailable, setWebGLUnavailable] = useState<boolean>(false);

  const mounted = useSyncExternalStore(
    subscribeClientMount,
    () => true,
    () => false
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useEffect(() => {
    const computeScrollProgress = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = clamp01(-rect.top / scrollable);
      targetProgressRef.current = raw;
    };

    computeScrollProgress();
    window.addEventListener("scroll", computeScrollProgress, { passive: true });
    window.addEventListener("resize", computeScrollProgress, { passive: true });

    return () => {
      window.removeEventListener("scroll", computeScrollProgress);
      window.removeEventListener("resize", computeScrollProgress);
    };
  }, []);

  const handleSmoothedProgress = useCallback((p: number) => {
    setUiProgress((prev) => (Math.abs(p - prev) > 0.008 ? p : prev));
  }, []);

  const handleWebGLUnavailable = useCallback(() => {
    setWebGLUnavailable(true);
  }, []);

  const scrollToPhase = useCallback((targetRatio: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const sectionTop = window.scrollY + el.getBoundingClientRect().top;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    const destination = sectionTop + scrollable * clamp01(targetRatio);
    window.scrollTo({
      top: destination,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [reducedMotion]);

  // Derived editorial UI interpolation values (GPU transform + opacity only)
  const heroFadeOut = rangeProgress(uiProgress, 0.02, 0.16, easeOutEmil);
  const heroOpacity = 1 - heroFadeOut;
  const phase2Opacity = explodedEnvelope(uiProgress, 0.28, 0.38, 0.62, 0.74);

  return (
    <section
      ref={sectionRef}
      aria-label="SAHITYAM 2027 Interactive 3D Literary Experience"
      className="relative z-20 w-full h-[350vh] sm:h-[380vh] min-h-[2100px] sm:min-h-[2500px] -mb-[26svh] sm:-mb-[14vh]"
    >
      {/* Sticky full-viewport exhibition stage */}
      <div className="sticky top-0 h-[100svh] sm:h-screen w-full overflow-hidden flex flex-col justify-start sm:justify-between">
        {/* Seamless warm buttercream vignette separating 3D scene from background glyphs */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 85% 75% at 50% 52%, rgba(255,253,245,0.92) 0%, rgba(250,245,228,0.72) 58%, rgba(255,253,245,0.35) 100%)",
          }}
        />

        {/* 3D WebGL Scene (or graceful fallback) */}
        <div className="absolute inset-0 z-0">
          {mounted && !webGLUnavailable ? (
            <LiteraryCanvas
              targetProgressRef={targetProgressRef}
              onSmoothedProgress={handleSmoothedProgress}
              onWebGLUnavailable={handleWebGLUnavailable}
              reducedMotion={reducedMotion}
            />
          ) : (
            <LiteraryFallback progress={uiProgress} />
          )}
        </div>

        {/* ================= PHASE 1: TOP EDITORIAL HERO LOCKUP ================= */}
        <header
          className="relative z-10 pt-22 sm:pt-24 px-4 sm:px-6 text-center transition-none"
          style={{
            opacity: heroOpacity,
            transform: `translate3d(0, ${-heroFadeOut * 32}px, 0)`,
            pointerEvents: heroOpacity > 0.15 ? "auto" : "none",
          }}
        >
          <div className="max-w-3xl mx-auto space-y-2 sm:space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-buttercream/90 backdrop-blur-md border border-aubergine/15 shadow-sm text-aubergine text-[11px] sm:text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-mint" />
              <span>Sahitya Society • CGC University Mohali</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-aubergine leading-none tracking-tight">
              SAHITYAM 2027
            </h1>

            <div className="flex items-center justify-center gap-3">
              <span className="h-1 w-10 sm:w-14 bg-mint rounded-full" />
              <p className="text-base sm:text-xl md:text-2xl font-bold text-aubergine/90 tracking-tight font-sans">
                कला aur साहित्य ka Sangam
              </p>
              <span className="h-1 w-10 sm:w-14 bg-mint rounded-full" />
            </div>
          </div>
        </header>

        {/* Unobstructed center window where the 3D Book lives (sized on mobile so timer & buttons sit cleanly beneath the book) */}
        <div className="relative z-10 h-[44svh] min-h-[320px] max-h-[420px] sm:h-auto sm:min-h-0 sm:max-h-none sm:flex-1 pointer-events-none" />

        {/* ================= PHASE 1: BOTTOM COUNTDOWN & CTAS ================= */}
        <div
          className="relative z-10 pb-4 sm:pb-7 px-4 sm:px-6"
          style={{
            opacity: heroOpacity,
            transform: `translate3d(0, ${heroFadeOut * 24}px, 0)`,
            pointerEvents: heroOpacity > 0.15 ? "auto" : "none",
          }}
        >
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-2 sm:gap-3">
            <div className="bg-buttercream/85 backdrop-blur-md px-4 sm:px-6 py-1.5 rounded-2xl border border-aubergine/10 shadow-sm">
              <Countdown />
            </div>

            <div className="flex flex-wrap gap-2.5 sm:gap-3.5 justify-center">
              <a
                href="/gallery"
                className="px-5 sm:px-7 py-2.5 sm:py-3 bg-mint hover:bg-mint-hover text-aubergine text-xs sm:text-sm font-bold rounded-full shadow-md shadow-mint/25 transition-[transform,background-color,box-shadow] duration-200 ease-[var(--ease-out-emil)] active:scale-[0.97] inline-flex items-center justify-center"
              >
                <span>Explore 2026 &amp; 2025 Highlights</span>
              </a>

              <a
                href="#about"
                className="px-5 sm:px-6 py-2.5 sm:py-3 bg-buttercream/95 text-aubergine text-xs sm:text-sm font-bold rounded-full shadow-sm border border-aubergine/20 hover:border-aubergine transition-[transform,border-color,background-color] duration-200 ease-[var(--ease-out-emil)] active:scale-[0.97]"
              >
                About the Club
              </a>
            </div>

            {/* Subtle Scroll-to-Unfold Affordance */}
            <button
              type="button"
              onClick={() => scrollToPhase(0.5)}
              className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-aubergine-muted hover:text-aubergine transition-colors duration-200 active:scale-[0.97] pt-0.5 cursor-pointer"
            >
              <span>Scroll to Unfold the Volume</span>
              <svg
                className={`w-3.5 h-3.5 ${reducedMotion ? "" : "animate-bounce"}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* ================= PHASE 2: EXPLODED VIEW POETIC CAPTION ================= */}
        <div
          className="absolute bottom-8 sm:bottom-10 inset-x-0 mx-auto z-10 w-full max-w-xl px-4 sm:px-5 text-center pointer-events-none"
          style={{
            opacity: phase2Opacity,
            transform: `translate3d(0, ${(1 - phase2Opacity) * 18}px, 0)`,
          }}
        >
          <div className="inline-block bg-buttercream/88 backdrop-blur-md px-5 sm:px-7 py-3 sm:py-3.5 rounded-2xl border border-aubergine/12 shadow-lg shadow-aubergine/5">
            <p className="text-sm sm:text-base md:text-lg text-aubergine font-medium leading-snug">
              &ldquo;Every book contains an entire universe waiting to unfold.&rdquo;
            </p>
            <div className="mt-1 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-aubergine-muted">
              Pages, Calligraphy &amp; Living Verse
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
