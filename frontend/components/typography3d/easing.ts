/**
 * Deterministic easing and choreography utilities aligned with
 * Emil Kowalski's custom motion curves:
 *  - easeOutEmil: cubic-bezier(0.23, 1, 0.32, 1)
 *  - easeInOutEmil: cubic-bezier(0.77, 0, 0.175, 1)
 */

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function cubicBezier(
  p1x: number,
  p1y: number,
  p2x: number,
  p2y: number,
  x: number
): number {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  const clampedX = clamp01(x);
  if (clampedX === 0 || clampedX === 1) return clampedX;

  let t = clampedX;
  for (let i = 0; i < 6; i++) {
    const xEst = ((ax * t + bx) * t + cx) * t - clampedX;
    if (Math.abs(xEst) < 1e-5) break;
    const dx = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(dx) < 1e-5) break;
    t = clamp01(t - xEst / dx);
  }

  return ((ay * t + by) * t + cy) * t;
}

export function easeOutEmil(t: number): number {
  return cubicBezier(0.23, 1, 0.32, 1, t);
}

export function easeInOutEmil(t: number): number {
  return cubicBezier(0.77, 0, 0.175, 1, t);
}

/**
 * Deterministic 3-phase envelope:
 *  0 -> outStart: 0 (assembled)
 *  outStart -> outEnd: rises 0 -> 1 with strong ease-in-out
 *  outEnd -> inStart: holds at 1 (exploded plateau)
 *  inStart -> inEnd: returns 1 -> 0 with strong ease-in-out (identical final state)
 */
export function phaseEnvelope(
  progress: number,
  outStart: number,
  outEnd: number,
  inStart: number,
  inEnd: number
): number {
  if (progress <= outStart || progress >= inEnd) return 0;
  if (progress < outEnd) {
    return easeInOutEmil(clamp01((progress - outStart) / Math.max(1e-5, outEnd - outStart)));
  }
  if (progress <= inStart) return 1;
  return 1 - easeInOutEmil(clamp01((progress - inStart) / Math.max(1e-5, inEnd - inStart)));
}

export function rangeProgress(
  progress: number,
  start: number,
  end: number,
  easeFn: (t: number) => number = easeInOutEmil
): number {
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  return easeFn((progress - start) / Math.max(1e-5, end - start));
}
