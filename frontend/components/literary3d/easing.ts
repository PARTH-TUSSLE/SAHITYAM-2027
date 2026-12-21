/**
 * Deterministic easing and choreography math aligned with Emil Kowalski's
 * motion curves:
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

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Evaluates a cubic-bezier curve y(t) for x in [0, 1] via Newton-Raphson + bisection.
 */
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

/** Strong ease-out: cubic-bezier(0.23, 1, 0.32, 1) */
export function easeOutEmil(t: number): number {
  return cubicBezier(0.23, 1, 0.32, 1, t);
}

/** Strong ease-in-out: cubic-bezier(0.77, 0, 0.175, 1) */
export function easeInOutEmil(t: number): number {
  return cubicBezier(0.77, 0, 0.175, 1, t);
}

/**
 * Asymmetric 3-phase bell envelope:
 *  - 0 -> outStart: 0 (assembled)
 *  - outStart -> outEnd: rises 0 -> 1 with strong ease-out
 *  - outEnd -> inStart: holds at 1 (exploded plateau)
 *  - inStart -> inEnd: returns 1 -> 0 with strong ease-in-out (symmetric/clean reassembly)
 *  - inEnd -> 1: 0 (visually identical to initial assembled state)
 */
export function explodedEnvelope(
  progress: number,
  outStart: number,
  outEnd: number,
  inStart: number,
  inEnd: number
): number {
  if (progress <= outStart || progress >= inEnd) return 0;
  if (progress < outEnd) {
    const t = clamp01((progress - outStart) / Math.max(1e-5, outEnd - outStart));
    return easeInOutEmil(t);
  }
  if (progress <= inStart) return 1;
  const t = clamp01((progress - inStart) / Math.max(1e-5, inEnd - inStart));
  return 1 - easeInOutEmil(t);
}

/**
 * Smooth sub-range progress [0, 1] with custom curve.
 */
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
