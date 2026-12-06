/**
 * Skating models.
 *
 * (a) Acceleration from rest:  v(t) = v_max·(1 − e^(−t/τ)).
 *     This is the solution of  m·dv/dt = F0 − c·v  (constant propulsive force, resistance proportional to speed),
 *     with v_max = F0/c and τ = m/c. It is a two-parameter description, not a derivation from the stride.
 * (b) Push-off geometry: a blade resists motion across its length and glides freely along it,
 *     so the ice can only push on the skater at right angles to the blade.
 * (c) Braking at constant deceleration.
 */
import { G, toDeg, toRad } from './constants.ts';

/* ---------- (a) acceleration ---------- */
export interface AccelModel { vMax: number; tau: number }

export const speedAt = (m: AccelModel, t: number) => m.vMax * (1 - Math.exp(-t / m.tau));
/** x(t) = v_max·[t − τ·(1 − e^(−t/τ))] */
export const distanceAt = (m: AccelModel, t: number) => m.vMax * (t + m.tau * Math.expm1(-t / m.tau));
/** a(t) = (v_max/τ)·e^(−t/τ) */
export const accelAt = (m: AccelModel, t: number) => (m.vMax / m.tau) * Math.exp(-t / m.tau);
/** time to reach a fraction f of v_max: −τ·ln(1 − f) */
export const timeToFraction = (m: AccelModel, f: number) => (f >= 1 ? Infinity : -m.tau * Math.log(1 - f));

/** Time to cover distance d from rest (x(t) is monotonic; solved by Newton's method, safeguarded). */
export function timeToDistance(m: AccelModel, d: number): number {
  if (d <= 0) return 0;
  if (!(m.vMax > 0) || !(m.tau > 0)) return NaN;
  // x(t) < v_max·t and x(t) > v_max·(t − τ): the root lies in (d/v_max, d/v_max + τ)
  let lo = d / m.vMax, hi = d / m.vMax + m.tau, t = hi;
  for (let i = 0; i < 60; i++) {
    const f = distanceAt(m, t) - d;
    if (f > 0) hi = t; else lo = t;
    const v = speedAt(m, t);
    let next = v > 0 ? t - f / v : (lo + hi) / 2;
    if (!(next > lo && next < hi)) next = (lo + hi) / 2;
    if (Math.abs(next - t) < 1e-14 * Math.max(1, t)) { t = next; break; }
    t = next;
  }
  return t;
}

export interface Split { mark: number; time: number; speed: number; interval: number }
/** Cumulative times at the given distance marks (metres from the start), with the time of each interval. */
export function splits(m: AccelModel, marks: readonly number[]): Split[] {
  let prev = 0;
  return marks.map((mark) => {
    const time = timeToDistance(m, mark);
    const s = { mark, time, speed: speedAt(m, time), interval: time - prev };
    prev = time;
    return s;
  });
}

/* ---------- (b) push-off geometry ---------- */
export interface PushOff {
  /** blade angle to the direction of travel, degrees */
  alphaDeg: number;
  /** share of the push that drives the skater forward: sin α */
  forwardFraction: number;
  /** share of the push that acts sideways: cos α */
  lateralFraction: number;
  /** speed of the skate along its own blade: v_glide / cos α, m/s */
  bladeSpeed: number;
}
/**
 * The blade angle at which the pushing skate neither runs ahead of nor falls behind the body:
 * the skate glides along its blade at u, the body travels at v_glide; matching the forward components
 * (u·cos α = v_glide) leaves a sideways separation speed u·sin α = v_push, so  tan α = v_push / v_glide.
 */
export function pushOff(vGlide: number, vPush: number): PushOff {
  const alpha = vGlide <= 0 ? Math.PI / 2 : Math.atan(vPush / vGlide);
  return {
    alphaDeg: toDeg(alpha),
    forwardFraction: Math.sin(alpha),
    lateralFraction: Math.cos(alpha),
    bladeSpeed: vGlide <= 0 ? vPush : vGlide / Math.cos(alpha),
  };
}
/** forward component of a push of magnitude F at blade angle α: F·sin α */
export const forwardForce = (F: number, alphaDeg: number) => F * Math.sin(toRad(alphaDeg));
/** forward power at glide speed v: F·sin α·v, which tends to F·v_push as v grows */
export function pushPower(F: number, vGlide: number, vPush: number): number {
  return forwardForce(F, pushOff(vGlide, vPush).alphaDeg) * vGlide;
}
/** duration of one push for a leg extension of length `reach`: reach / v_push, and the distance glided meanwhile */
export function pushDuration(reach: number, vPush: number, vGlide: number): { time: number; glide: number } {
  const time = vPush > 0 ? reach / vPush : Infinity;
  return { time, glide: vGlide * time };
}

/* ---------- (c) braking ---------- */
export interface Braking {
  /** stopping distance v²/(2a), m */
  distance: number;
  /** stopping time v/a, s */
  time: number;
  /** backward lean from the vertical for the line of force to pass through the centre of mass: atan(a/g), degrees */
  leanDeg: number;
  /** horizontal force per unit weight the ice must supply: a/g */
  perWeight: number;
}
export function braking(v: number, decel: number, g = G): Braking {
  return {
    distance: decel > 0 ? (v * v) / (2 * decel) : Infinity,
    time: decel > 0 ? v / decel : Infinity,
    leanDeg: toDeg(Math.atan(decel / g)),
    perWeight: decel / g,
  };
}
