"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface ProCountdownProps {
  targetDate?: string | number | Date;
  tint?: string;
  labelColor?: string;
  fontSize?: number;
  gap?: number;
  showSeparators?: boolean;
  fontFamily?: string;
  fontWeight?: number;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

// Target: 10th February 2027, 00:00:00 IST
const DEFAULT_TARGET_DATE = "2027-02-10T00:00:00+05:30";

const calculateTimeLeft = (
  targetDate: string | number | Date
): TimeLeft | null => {
  const difference = +new Date(targetDate) - +new Date();
  if (difference > 0) {
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  }
  return null;
};

const COMPACT_MEDIA_QUERY = "(max-width: 639px)";

function subscribeCompactViewport(callback: () => void): () => void {
  const mediaQuery = window.matchMedia(COMPACT_MEDIA_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getCompactViewportSnapshot(): boolean {
  return window.matchMedia(COMPACT_MEDIA_QUERY).matches;
}

function subscribeClientMount(): () => void {
  return () => {};
}

/**
 * PRO COUNTDOWN (from Framer module Count-Down-yIqNhX)
 * Adapted for Next.js SSR/hydration safety and responsive sizing.
 */
export default function Countdown({
  targetDate = DEFAULT_TARGET_DATE,
  tint = "#24112E",
  labelColor = "#5A3D6B",
  fontSize,
  gap,
  showSeparators = false,
  fontFamily = "Space Grotesk",
  fontWeight = 700,
}: ProCountdownProps) {
  // 1. Dynamic Google Font loader (skips fonts already loaded by Next.js)
  useEffect(() => {
    if (!fontFamily || fontFamily === "Space Grotesk") return;
    const linkId = `font-${fontFamily.replace(/\s+/g, "-")}`;
    if (!document.getElementById(linkId)) {
      const link = document.createElement("link");
      link.id = linkId;
      link.href = `https://fonts.googleapis.com/css?family=${fontFamily.replace(
        /\s+/g,
        "+"
      )}:300,400,500,600,700,800,900&display=swap`;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
  }, [fontFamily]);

  // 2. Hydration-safe mount and responsive sizing
  const mounted = useSyncExternalStore(
    subscribeClientMount,
    () => true,
    () => false
  );
  const isCompact = useSyncExternalStore(
    subscribeCompactViewport,
    getCompactViewportSnapshot,
    () => false
  );

  // 3. Timer logic
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => setTimeLeft(calculateTimeLeft(targetDate));
    const initialTick = setTimeout(update, 0);
    const timer = setInterval(update, 1000);

    return () => {
      clearTimeout(initialTick);
      clearInterval(timer);
    };
  }, [targetDate]);

  const effectiveFontSize = fontSize ?? (isCompact ? 32 : 48);
  const effectiveGap = gap ?? (isCompact ? 16 : 28);
  const time = timeLeft || { days: 0, hours: 0, minutes: 0, seconds: 0 };

  const containerStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    height: "auto",
    gap: effectiveGap,
    color: tint,
    fontFamily: `"${fontFamily}", sans-serif`,
    fontWeight,
  };

  const ariaLabel = `${time.days} days, ${time.hours} hours, ${time.minutes} minutes, ${time.seconds} seconds until SAHITYAM 2027`;

  return (
    <div
      role="timer"
      aria-label={ariaLabel}
      className={`flex justify-center w-full select-none transition-opacity duration-300 ${
        mounted ? "opacity-100" : "opacity-0"
      }`}
    >
      <div style={containerStyle}>
        <NumberGroup
          value={time.days}
          label="DAYS"
          tint={tint}
          labelColor={labelColor}
          fontSize={effectiveFontSize}
          fontFamily={fontFamily}
        />
        {showSeparators && (
          <Separator
            fontSize={effectiveFontSize}
            tint={tint}
            fontFamily={fontFamily}
          />
        )}
        <NumberGroup
          value={time.hours}
          label="HOURS"
          tint={tint}
          labelColor={labelColor}
          fontSize={effectiveFontSize}
          fontFamily={fontFamily}
        />
        {showSeparators && (
          <Separator
            fontSize={effectiveFontSize}
            tint={tint}
            fontFamily={fontFamily}
          />
        )}
        <NumberGroup
          value={time.minutes}
          label="MINUTES"
          tint={tint}
          labelColor={labelColor}
          fontSize={effectiveFontSize}
          fontFamily={fontFamily}
        />
        {showSeparators && (
          <Separator
            fontSize={effectiveFontSize}
            tint={tint}
            fontFamily={fontFamily}
          />
        )}
        <NumberGroup
          value={time.seconds}
          label="SECONDS"
          tint={tint}
          labelColor={labelColor}
          fontSize={effectiveFontSize}
          fontFamily={fontFamily}
        />
      </div>
    </div>
  );
}

function Separator({
  fontSize,
  tint,
  fontFamily,
}: {
  fontSize: number;
  tint: string;
  fontFamily: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        fontWeight: "bold",
        lineHeight: 1,
        opacity: 0.2,
        marginTop: "-2px",
        fontSize,
        color: tint,
        fontFamily: `"${fontFamily}", sans-serif`,
      }}
    >
      :
    </div>
  );
}

function NumberGroup({
  value,
  label,
  tint,
  labelColor,
  fontSize,
  fontFamily,
}: {
  value: number;
  label: string;
  tint: string;
  labelColor: string;
  fontSize: number;
  fontFamily: string;
}) {
  const digits = (value < 10 ? `0${value}` : `${value}`).split("");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "center",
        }}
      >
        {digits.map((digit, index) => (
          <Digit
            key={index}
            value={digit}
            fontSize={fontSize}
            tint={tint}
            fontFamily={fontFamily}
          />
        ))}
      </div>
      <div
        style={{
          fontSize: "10px",
          fontWeight: 600,
          letterSpacing: "1px",
          textTransform: "uppercase",
          marginTop: "6px",
          textAlign: "center",
          color: labelColor,
          fontFamily: `"${fontFamily}", sans-serif`,
        }}
      >
        {label}
      </div>
    </div>
  );
}

function Digit({
  value,
  fontSize,
  tint,
  fontFamily,
}: {
  value: string;
  fontSize: number;
  tint: string;
  fontFamily: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "relative",
        height: fontSize * 1.1,
        width: fontSize * 0.65,
        overflow: "hidden",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          style={{
            fontSize,
            lineHeight: 1,
            color: tint,
            position: "absolute",
            fontFamily: `"${fontFamily}", sans-serif`,
            fontWeight: "inherit",
          }}
          initial={{ y: "-60%", opacity: 0, filter: "blur(6px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "60%", opacity: 0, filter: "blur(6px)" }}
          transition={{ type: "spring", stiffness: 450, damping: 35, mass: 1 }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
