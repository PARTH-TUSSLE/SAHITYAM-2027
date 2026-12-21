"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Countdown from "@/components/Countdown";
import LivingTypographyFallback from "./LivingTypographyFallback";
import { clamp01, easeOutEmil, phaseEnvelope, rangeProgress } from "./easing";
import { TYPOGRAPHY_PHASES, TypographyPhase } from "./types";

const LivingTypographyCanvas = dynamic(() => import("./LivingTypographyCanvas"), {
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

export default function LivingTypographySection() {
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
      targetProgressRef.current = clamp01(-rect.top / scrollable);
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

  const scrollToPhase = useCallback(
    (targetRatio: number) => {
      const el = sectionRef.current;
      if (!el) return;
      const sectionTop = window.scrollY + el.getBoundingClientRect().top;
      const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
      window.scrollTo({
        top: sectionTop + scrollable * clamp01(targetRatio),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [reducedMotion]
  );

  // Derived editorial UI interpolation (GPU-composited transform & opacity only)
  const heroFadeOut = rangeProgress(uiProgress, 0.02, 0.16, easeOutEmil);
  const heroOpacity = 1 - heroFadeOut;
  const phase2Opacity = phaseEnvelope(uiProgress, 0.24, 0.36, 0.64, 0.76);
  const phase3Opacity = rangeProgress(uiProgress, 0.85, 0.97, easeOutEmil);

  const activePhase: TypographyPhase =
    uiProgress < 0.24
      ? "assembled"
      : uiProgress < 0.76
      ? "exploded"
      : "reassembled";

  return (
    <section
      ref={sectionRef}
      aria-label="SAHITYAM 2027 — The Living Typography 3D Exhibition"
      className="relative z-20 w-full h-[380vh] min-h-[2500px]"
    >
      {/* Sticky full-viewport gallery stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between">
        {/* Soft gallery radial backdrop isolating the 3D sculpture from background motifs */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 88% 78% at 50% 50%, rgba(255,253,245,0.96) 0%, rgba(250,245,228,0.82) 56%, rgba(255,253,245,0.48) 100%)",
          }}
        />

        {/* Monumental 3D Typographic Installation Canvas */}
        <div className="absolute inset-0 z-0">
          {mounted && !webGLUnavailable ? (
            <LivingTypographyCanvas
              targetProgressRef={targetProgressRef}
              onSmoothedProgress={handleSmoothedProgress}
              onWebGLUnavailable={handleWebGLUnavailable}
              reducedMotion={reducedMotion}
            />
          ) : (
            <LivingTypographyFallback progress={uiProgress} />
          )}
        </div>

        {/* ================= PHASE I: TOP EDITORIAL HERO LOCKUP ================= */}
        <header
          className="relative z-10 pt-20 sm:pt-24 px-4 sm:px-6 text-center"
          style={{
            opacity: heroOpacity,
            transform: `translate3d(0, ${-heroFadeOut * 30}px, 0)`,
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

        {/* Unobstructed gallery window for the monumental 3D sculpture */}
        <div className="relative z-10 flex-1 pointer-events-none" />

        {/* ================= PHASE I: BOTTOM COUNTDOWN & ACTIONS ================= */}
        <div
          className="relative z-10 pb-5 sm:pb-7 px-4 sm:px-6"
          style={{
            opacity: heroOpacity,
            transform: `translate3d(0, ${heroFadeOut * 24}px, 0)`,
            pointerEvents: heroOpacity > 0.15 ? "auto" : "none",
          }}
        >
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-2.5 sm:gap-3">
            <div className="bg-buttercream/85 backdrop-blur-md px-4 sm:px-6 py-1.5 rounded-2xl border border-aubergine/10 shadow-sm">
              <Countdown />
            </div>

            <div className="flex flex-wrap gap-2.5 sm:gap-3.5 justify-center">
              <a
                href="#highlights"
                className="group px-5 sm:px-7 py-2.5 sm:py-3 bg-mint hover:bg-mint-hover text-aubergine text-xs sm:text-sm font-bold rounded-full shadow-md shadow-mint/25 transition-[transform,background-color,box-shadow] duration-200 ease-[var(--ease-out-emil)] active:scale-[0.97] flex items-center gap-2"
              >
                <span>Explore 2026 &amp; 2025 Highlights</span>
                <svg
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 14l-7 7m0 0l-7-7m7 7V3"
                  />
                </svg>
              </a>

              <a
                href="#about"
                className="px-5 sm:px-6 py-2.5 sm:py-3 bg-buttercream/95 text-aubergine text-xs sm:text-sm font-bold rounded-full shadow-sm border border-aubergine/20 hover:border-aubergine transition-[transform,border-color,background-color] duration-200 ease-[var(--ease-out-emil)] active:scale-[0.97]"
              >
                About the Club
              </a>
            </div>

            <button
              type="button"
              onClick={() => scrollToPhase(0.5)}
              className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-aubergine-muted hover:text-aubergine transition-colors duration-200 active:scale-[0.97] pt-0.5 cursor-pointer"
            >
              <span>Scroll to Deconstruct the Sculpture</span>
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

        {/* ================= PHASE II: EXHIBITION CAPTION ================= */}
        <div
          className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 z-10 w-full max-w-xl px-5 text-center pointer-events-none"
          style={{
            opacity: phase2Opacity,
            transform: `translate3d(-50%, ${(1 - phase2Opacity) * 18}px, 0)`,
          }}
        >
          <div className="inline-block bg-buttercream/88 backdrop-blur-md px-5 sm:px-7 py-3 sm:py-3.5 rounded-2xl border border-aubergine/12 shadow-lg shadow-aubergine/5">
            <p className="text-sm sm:text-base md:text-lg text-aubergine font-medium leading-snug">
              Language unravels into pure architecture — form, cadence, and negative space.
            </p>
            <div className="mt-1 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-aubergine-muted">
              The Living Typography • SAHITYAM 2027
            </div>
          </div>
        </div>

        {/* ================= PHASE III: REFORMED CLOSING BAR ================= */}
        <div
          className="absolute bottom-7 sm:bottom-9 left-1/2 -translate-x-1/2 z-10 w-full max-w-lg px-5 text-center"
          style={{
            opacity: phase3Opacity,
            transform: `translate3d(-50%, ${(1 - phase3Opacity) * 18}px, 0)`,
            pointerEvents: phase3Opacity > 0.35 ? "auto" : "none",
          }}
        >
          <div className="inline-flex flex-col sm:flex-row items-center gap-3 bg-buttercream/92 backdrop-blur-md px-5 py-3 rounded-full border border-aubergine/15 shadow-lg shadow-aubergine/10">
            <span className="text-xs sm:text-sm font-bold text-aubergine">
              Reformed in Balance — SAHITYAM 2027
            </span>
            <a
              href="#highlights"
              className="px-4 py-1.5 rounded-full bg-mint hover:bg-mint-hover text-aubergine text-xs font-bold transition-[transform,background-color] duration-200 ease-[var(--ease-out-emil)] active:scale-[0.97] whitespace-nowrap"
            >
              Continue to Highlights ↓
            </a>
          </div>
        </div>

        {/* ================= THREE-PHASE EXHIBITION RAIL ================= */}
        <nav
          aria-label="3D Typography Sculpture Phases"
          className="hidden md:flex flex-col gap-2.5 absolute right-5 lg:right-8 top-1/2 -translate-y-1/2 z-20"
        >
          {TYPOGRAPHY_PHASES.map((phase) => {
            const isCurrent = activePhase === phase.id;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => scrollToPhase(phase.scrollTarget)}
                aria-label={`Jump to ${phase.label} phase`}
                aria-current={isCurrent ? "step" : undefined}
                className={`group flex items-center justify-end gap-2.5 py-1 px-2 rounded-full transition-[transform,opacity] duration-200 ease-[var(--ease-out-emil)] active:scale-[0.97] cursor-pointer ${
                  isCurrent ? "opacity-100" : "opacity-55 hover:opacity-90"
                }`}
              >
                <span
                  className={`text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full border transition-[background-color,color,border-color] duration-200 ${
                    isCurrent
                      ? "bg-aubergine text-buttercream border-aubergine shadow-sm"
                      : "bg-buttercream/85 text-aubergine border-aubergine/15"
                  }`}
                >
                  {phase.roman} · {phase.label}
                </span>
                <span
                  className={`w-2.5 h-2.5 rounded-full transition-[transform,background-color] duration-200 ${
                    isCurrent
                      ? "bg-mint scale-110 ring-2 ring-aubergine"
                      : "bg-aubergine/35 group-hover:bg-aubergine"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Compact Mobile Phase Pill */}
        <div
          aria-hidden="true"
          className="md:hidden absolute top-18 right-3 z-20 pointer-events-none"
        >
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-buttercream/90 border border-aubergine/15 text-[10px] font-bold uppercase tracking-wider text-aubergine shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-mint" />
            {TYPOGRAPHY_PHASES.find((p) => p.id === activePhase)?.roman} ·{" "}
            {TYPOGRAPHY_PHASES.find((p) => p.id === activePhase)?.label}
          </span>
        </div>
      </div>
    </section>
  );
}
