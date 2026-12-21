"use client";

import React from "react";

interface LiteraryFallbackProps {
  progress: number;
}

/**
 * Graceful non-WebGL editorial fallback rendered in the exact SAHITYAM palette.
 * Responds gently to scroll progress using GPU-composited transforms only.
 */
export default function LiteraryFallback({ progress }: LiteraryFallbackProps) {
  const spread = Math.sin(progress * Math.PI);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center pointer-events-none select-none px-4"
      aria-hidden="true"
    >
      <div
        className="relative w-72 sm:w-96 h-56 sm:h-72 transition-transform duration-150"
        style={{
          transform: `translateY(${-spread * 16}px) scale(${1 + spread * 0.06})`,
        }}
      >
        {/* Warm glow aura */}
        <div className="absolute inset-4 rounded-full bg-aubergine/10 blur-3xl" />

        {/* Left & right open pages */}
        <svg
          viewBox="0 0 420 280"
          className="w-full h-full drop-shadow-[0_24px_38px_rgba(36,17,46,0.18)]"
          fill="none"
        >
          {/* Hardcover base */}
          <path
            d="M22 52 L202 68 L210 74 L218 68 L398 52 L398 228 L218 244 L210 248 L202 244 L22 228 Z"
            fill="#24112E"
            stroke="#C9A458"
            strokeWidth="2.5"
          />

          {/* Left curved page */}
          <path
            d="M34 44 C105 32, 165 40, 208 66 L208 232 C165 212, 105 204, 34 218 Z"
            fill="#FFFDF5"
            stroke="#D9C7A3"
            strokeWidth="1.5"
          />
          {/* Right curved page */}
          <path
            d="M386 44 C315 32, 255 40, 212 66 L212 232 C255 212, 315 204, 386 218 Z"
            fill="#FAF5E4"
            stroke="#D9C7A3"
            strokeWidth="1.5"
          />

          {/* Floating peeled middle sheet */}
          <path
            d="M210 66 C248 24, 304 16, 356 26 L342 188 C292 178, 245 190, 210 230 Z"
            fill="#FFFDF5"
            stroke="#C9A458"
            strokeWidth="1.4"
            style={{
              transform: `translate(${spread * 16}px, ${-spread * 24}px) rotate(${spread * -6}deg)`,
              transformOrigin: "210px 150px",
            }}
          />

          {/* Editorial lines */}
          <g stroke="#24112E" strokeOpacity="0.24" strokeWidth="2" strokeLinecap="round">
            <line x1="62" y1="88" x2="174" y2="88" />
            <line x1="62" y1="108" x2="162" y2="108" />
            <line x1="62" y1="128" x2="178" y2="128" />
            <line x1="62" y1="148" x2="152" y2="148" />
            <line x1="242" y1="88" x2="352" y2="88" />
            <line x1="242" y1="108" x2="340" y2="108" />
            <line x1="242" y1="128" x2="356" y2="128" />
          </g>

          {/* Silk bookmark ribbon */}
          <path
            d="M210 66 L224 252 L212 240 L200 252 Z"
            fill="#C6EE00"
            stroke="#24112E"
            strokeOpacity="0.2"
          />
        </svg>
      </div>
    </div>
  );
}
