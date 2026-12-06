/**
 * A puck sliding flat on the ice (a pass): constant kinetic friction, optionally with quadratic air drag.
 *
 *   dv/dt = −(a + b·v²),   a = μ·g,   b = k/m,   k = ½·ρ·Cd·A
 *
 * This equation has closed-form solutions in every case, used here directly (no numerical integration):
 *   b = 0:  v(t) = v0 − a·t,                     x(t) = v0·t − ½·a·t²
 *   a = 0:  v(t) = v0 / (1 + b·v0·t),            x(t) = ln(1 + b·v0·t) / b
 *   both:   v(t) = √(a/b)·tan(φ0 − √(a·b)·t),    x(v) = ln[(a + b·v0²)/(a + b·v²)] / (2b),   φ0 = atan(v0·√(b/a))
 */
import { G } from './constants.ts';

export interface SlideInput {
  /** speed at release, m/s */
  v0: number;
  /** coefficient of kinetic friction between puck and ice (dimensionless) */
  mu: number;
  /** puck mass, kg (only matters with air drag) */
  mass?: number;
  /** drag constant k = ½·ρ·Cd·A in kg/m; 0 or omitted = no air drag */
  dragK?: number;
  g?: number;
}

export interface Slide {
  a: number; b: number;
  /** time until the puck stops, s (Infinity without friction) */
  stopTime: number;
  /** distance at which it stops, m (Infinity without friction) */
  stopDistance: number;
  speedAtTime(t: number): number;
  distanceAtTime(t: number): number;
  /** speed after sliding distance d; 0 beyond the stopping distance */
  speedAtDistance(d: number): number;
  /** time to cover distance d; NaN if the puck stops short */
  timeToDistance(d: number): number;
}

const TINY = 1e-12;

export function slide(inp: SlideInput): Slide {
  const g = inp.g ?? G;
  const v0 = Math.max(0, inp.v0);
  const a = Math.max(0, inp.mu) * g;
  const b = inp.dragK && inp.mass ? Math.max(0, inp.dragK) / inp.mass : 0;
  const noDrag = b * v0 * v0 <= TINY * Math.max(a, TINY) || b === 0;
  const noFriction = a === 0;

  if (noDrag && noFriction) {
    return {
      a, b: 0, stopTime: v0 > 0 ? Infinity : 0, stopDistance: v0 > 0 ? Infinity : 0,
      speedAtTime: () => v0, distanceAtTime: (t) => v0 * t, speedAtDistance: () => v0,
      timeToDistance: (d) => (v0 > 0 ? d / v0 : d === 0 ? 0 : NaN),
    };
  }
  if (noDrag) {
    const stopTime = v0 / a, stopDistance = (v0 * v0) / (2 * a);
    return {
      a, b: 0, stopTime, stopDistance,
      speedAtTime: (t) => Math.max(0, v0 - a * t),
      distanceAtTime: (t) => (t >= stopTime ? stopDistance : v0 * t - 0.5 * a * t * t),
      speedAtDistance: (d) => (d >= stopDistance ? 0 : Math.sqrt(v0 * v0 - 2 * a * d)),
      timeToDistance: (d) => (d > stopDistance ? NaN : (v0 - Math.sqrt(Math.max(0, v0 * v0 - 2 * a * d))) / a),
    };
  }
  if (noFriction) {
    return {
      a: 0, b, stopTime: Infinity, stopDistance: Infinity,
      speedAtTime: (t) => v0 / (1 + b * v0 * t),
      distanceAtTime: (t) => Math.log1p(b * v0 * t) / b,
      speedAtDistance: (d) => v0 * Math.exp(-b * d),
      timeToDistance: (d) => Math.expm1(b * d) / (b * v0),
    };
  }
  const w = Math.sqrt(a * b), s = Math.sqrt(a / b);
  const phi0 = Math.atan(v0 / s);
  const stopTime = phi0 / w;
  const stopDistance = Math.log1p((b * v0 * v0) / a) / (2 * b);
  const speedAtTime = (t: number) => (t >= stopTime ? 0 : s * Math.tan(phi0 - w * t));
  const xOfV = (v: number) => Math.log((a + b * v0 * v0) / (a + b * v * v)) / (2 * b);
  const speedAtDistance = (d: number) => (d >= stopDistance ? 0 : Math.sqrt(Math.max(0, ((a + b * v0 * v0) * Math.exp(-2 * b * d) - a) / b)));
  return {
    a, b, stopTime, stopDistance, speedAtTime,
    distanceAtTime: (t) => (t >= stopTime ? stopDistance : xOfV(speedAtTime(t))),
    speedAtDistance,
    timeToDistance: (d) => (d > stopDistance ? NaN : (phi0 - Math.atan(speedAtDistance(d) / s)) / w),
  };
}

/** Release speed needed for the puck to arrive at distance d with speed vArrive. */
export function requiredReleaseSpeed(d: number, vArrive: number, inp: Omit<SlideInput, 'v0'>): number {
  const g = inp.g ?? G;
  const a = Math.max(0, inp.mu) * g;
  const b = inp.dragK && inp.mass ? Math.max(0, inp.dragK) / inp.mass : 0;
  if (b === 0) return Math.sqrt(vArrive * vArrive + 2 * a * d);
  return Math.sqrt(((a + b * vArrive * vArrive) * Math.exp(2 * b * d) - a) / b);
}
