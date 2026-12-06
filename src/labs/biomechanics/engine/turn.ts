/**
 * A skater in a steady turn, treated as a rigid line leaning about the blade's contact with the ice.
 * For the line not to topple, the resultant of weight and centripetal requirement must pass through the contact:
 *
 *   tan θ = v² / (r·g)        θ measured from the vertical
 *
 * The ice must supply a horizontal force m·v²/r towards the centre of the turn.
 */
import { G, toDeg, toRad } from './constants.ts';

/** lean from the vertical, degrees */
export function leanAngleDeg(v: number, r: number, g = G): number {
  if (r <= 0) return 90;
  return toDeg(Math.atan((v * v) / (r * g)));
}
/** horizontal force the ice must supply, N */
export function centripetalForce(mass: number, v: number, r: number): number {
  return (mass * v * v) / r;
}
/** horizontal force per unit weight (dimensionless): v²/(r·g) = tan θ */
export function horizontalPerWeight(v: number, r: number, g = G): number {
  return (v * v) / (r * g);
}
/** force along the leaning body per unit weight: 1/cos θ = √(1 + tan²θ) */
export function loadFactor(v: number, r: number, g = G): number {
  return Math.hypot(1, horizontalPerWeight(v, r, g));
}
/** tightest radius that can be skated at speed v without leaning further than maxLeanDeg, m */
export function minRadius(v: number, maxLeanDeg: number, g = G): number {
  const t = Math.tan(toRad(maxLeanDeg));
  return t > 0 ? (v * v) / (g * t) : Infinity;
}
/** highest speed at which radius r can be held without leaning further than maxLeanDeg, m/s */
export function maxSpeed(r: number, maxLeanDeg: number, g = G): number {
  return Math.sqrt(r * g * Math.tan(toRad(maxLeanDeg)));
}
/** time for a turn through `angleDeg` at speed v and radius r, s */
export function turnTime(v: number, r: number, angleDeg: number): number {
  return v > 0 ? (toRad(angleDeg) * r) / v : Infinity;
}
