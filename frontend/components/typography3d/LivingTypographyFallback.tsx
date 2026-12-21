"use client";

import React from "react";

interface LivingTypographyFallbackProps {
  progress: number;
}

/**
 * Graceful non-WebGL architectural typography fallback matching SAHITYAM's brand palette.
 */
export default function LivingTypographyFallback({
  progress,
}: LivingTypographyFallbackProps) {
  const spread = Math.sin(progress * Math.PI);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center pointer-events-none select-none px-4"
      aria-hidden="true"
    >
      <div className="relative flex items-center justify-center w-80 sm:w-[440px] h-72 sm:h-96">
        <div className="absolute inset-6 rounded-full bg-aubergine/8 blur-3xl" />

        <svg
          viewBox="0 0 460 340"
          className="w-full h-full drop-shadow-[0_24px_38px_rgba(36,17,46,0.16)]"
          fill="none"
        >
          {/* Brass calibration arc */}
          <ellipse
            cx="230"
            cy="170"
            rx={148 + spread * 24}
            ry={118 + spread * 18}
            transform="rotate(-18 230 170)"
            stroke="#CAA458"
            strokeWidth="2.2"
            strokeDasharray="340 80"
          />

          {/* Left & right braces */}
          <text
            x={58 - spread * 22}
            y="224"
            fill="#CAA458"
            fontFamily="Georgia, serif"
            fontSize="168"
            fontWeight="700"
          >
            {"{"}
          </text>
          <text
            x={348 + spread * 22}
            y="224"
            fill="#CAA458"
            fontFamily="Georgia, serif"
            fontSize="168"
            fontWeight="700"
          >
            {"}"}
          </text>

          {/* Monumental center ampersand */}
          <text
            x="230"
            y="222"
            textAnchor="middle"
            fill="#24112E"
            fontFamily="Georgia, serif"
            fontSize="188"
            fontWeight="700"
            style={{
              transform: `scale(${1 + spread * 0.08})`,
              transformOrigin: "230px 170px",
            }}
          >
            &amp;
          </text>

          {/* Floating accent words */}
          <text
            x={116 - spread * 14}
            y={82 - spread * 12}
            fill="#3A1D4A"
            fontSize="14"
            fontWeight="700"
            letterSpacing="4"
          >
            STORIES
          </text>
          <text
            x={288 + spread * 14}
            y={86 - spread * 12}
            fill="#3A1D4A"
            fontSize="14"
            fontWeight="700"
            letterSpacing="4"
          >
            POETRY
          </text>
          <text
            x="230"
            y={288 + spread * 14}
            textAnchor="middle"
            fill="#24112E"
            fontFamily="Georgia, serif"
            fontSize="19"
            fontWeight="700"
            letterSpacing="7"
          >
            SAHITYAM
          </text>

          {/* Signature mint fulcrum dot */}
          <circle cx={230 + spread * 6} cy={46 - spread * 10} r="8" fill="#C6EE00" />
        </svg>
      </div>
    </div>
  );
}
