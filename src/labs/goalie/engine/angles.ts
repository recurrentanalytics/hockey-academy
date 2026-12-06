/**
 * Angle play in the top view (two dimensions, on the ice).
 *
 * The centre line runs from the puck to the middle of the goal line. A goalkeeper is "on angle" when
 * the middle of the block lies on it and "square" when the block is perpendicular to it.
 * Bearings are measured at the puck from the perpendicular to the goal line, positive to the shooter's right;
 * because every object lies nearer the goal than the puck, bearing order equals left-to-right order.
 */
import { goalMouthAngle, type Pt, type RinkGeometry } from '../../../rink/geometry.ts';
import { facingTangent } from './projection.ts';
import { EPS, type Ice, type Mouth } from './types.ts';

export const DEG = 180 / Math.PI;

/** Bearing (radians) of q seen from the puck: 0 = straight at the goal plane, positive = shooter's right. */
export function bearing(puck: Ice, q: Ice): number {
  return Math.atan2(q.u - puck.u, puck.d - q.d);
}

/** Distance from the puck to the middle of the goal, and the angle off the goal's centre line (0° = dead in front). */
export function centreLine(puck: Ice): { length: number; offCentreDeg: number; dir: Ice } {
  const length = Math.hypot(puck.u, puck.d);
  return {
    length,
    offCentreDeg: Math.atan2(Math.abs(puck.u), puck.d) * DEG,
    dir: length > EPS ? { u: -puck.u / length, d: -puck.d / length } : { u: 0, d: -1 },
  };
}

/** The angle (radians) the open goal mouth subtends at the puck, from the two post bearings. */
export function mouthAngle(puck: Ice, mouth: Mouth): number {
  if (puck.d <= EPS) return 0;
  const hw = mouth.width / 2;
  return bearing(puck, { u: hw, d: 0 }) - bearing(puck, { u: -hw, d: 0 });
}

/** The same angle in degrees through the shared rink geometry (rink coordinates, right-hand goal). */
export function mouthAngleDegRink(g: RinkGeometry, puckOnRink: Pt): number {
  return goalMouthAngle(g, puckOnRink, 1);
}

/* ---------- positions on the centre line ---------- */

/** On the centre line at perpendicular depth g in front of the goal plane. */
export function onAngleAtDepth(puck: Ice, g: number): Ice {
  return puck.d > EPS ? { u: (puck.u * g) / puck.d, d: g } : { u: 0, d: g };
}
/** On the centre line at distance rho from the middle of the goal (an arc of radius rho). */
export function onAngleAtRadius(puck: Ice, rho: number): Ice {
  const len = Math.hypot(puck.u, puck.d);
  return len > EPS ? { u: (puck.u / len) * rho, d: (puck.d / len) * rho } : { u: 0, d: rho };
}
/**
 * Where the centre line leaves the crease. The crease is the strip |u| ≤ halfWidth cut by a disc of
 * `radius` about the middle of the goal line (as drawn by the rink engine).
 */
export function topOfCrease(puck: Ice, crease: { halfWidth: number; radius: number }): Ice {
  const len = Math.hypot(puck.u, puck.d);
  if (len < EPS) return { u: 0, d: crease.radius };
  const nu = Math.abs(puck.u) / len;
  const s = nu > EPS ? Math.min(crease.radius, crease.halfWidth / nu) : crease.radius;
  return onAngleAtRadius(puck, s);
}

/** Depth g on the centre line, then moved e along the goal line (e > 0 = shooter's right). e = 0 is on angle. */
export function positionAt(puck: Ice, g: number, e = 0): Ice {
  const c = onAngleAtDepth(puck, g);
  return { u: c.u + e, d: g };
}
/** The displacement e (along the goal line) of a position from the centre line at its own depth. */
export function offsetAlongGoalLine(puck: Ice, c: Ice): number {
  return c.u - onAngleAtDepth(puck, c.d).u;
}
/** Perpendicular distance of c from the centre line, signed: positive = to the shooter's right of it. */
export function lateralOffset(puck: Ice, c: Ice): number {
  const len = Math.hypot(puck.u, puck.d);
  if (len < EPS) return 0;
  // unit vector to the shooter's right of the line puck → goal centre
  const ru = puck.d / len, rd = -puck.u / len;
  return c.u * ru + c.d * rd;
}
export function isOnAngle(puck: Ice, c: Ice, tolerance = 0.02): boolean {
  return Math.abs(lateralOffset(puck, c)) <= tolerance;
}

/* ---------- a positioning rule: where the goalkeeper goes for a given puck ---------- */

export type PositionRule =
  | { kind: 'depth'; g: number; e?: number }                      // constant depth g, on angle (or displaced by e)
  | { kind: 'arc'; rho: number }                                  // on an arc of radius rho about the goal centre
  | { kind: 'crease'; halfWidth: number; radius: number }         // top of the crease
  | { kind: 'fixed'; at: Ice };                                   // does not move at all

/**
 * Resolve a rule for a puck. The block never stands nearer the puck than `clearance` (measured along
 * the perpendicular), and never behind the goal plane.
 */
export function positionFor(rule: PositionRule, puck: Ice, clearance = 0.3): Ice {
  const maxDepth = Math.max(0, puck.d - clearance);
  if (rule.kind === 'fixed') return rule.at;
  if (rule.kind === 'depth') return positionAt(puck, Math.min(Math.max(0, rule.g), maxDepth), rule.e ?? 0);
  const c = rule.kind === 'arc' ? onAngleAtRadius(puck, Math.max(0, rule.rho)) : topOfCrease(puck, rule);
  return c.d > maxDepth ? onAngleAtDepth(puck, maxDepth) : c;
}

/* ---------- what the shooter sees to either side of the block ---------- */

/** The two ends of the block on the ice: [shooter's left, shooter's right]. */
export function blockEnds(centre: Ice, puck: Ice, width: number, yawDeg = 0): [Ice, Ice] {
  const t = facingTangent(centre, puck, yawDeg), hw = width / 2;
  const a = { u: centre.u - t.u * hw, d: centre.d - t.d * hw }, b = { u: centre.u + t.u * hw, d: centre.d + t.d * hw };
  return bearing(puck, a) <= bearing(puck, b) ? [a, b] : [b, a];
}

export interface Openings {
  /** total angle of the mouth at the puck (radians) */
  mouth: number;
  /** open angle between the left post and the block, and between the block and the right post (radians, ≥ 0) */
  openLeft: number;
  openRight: number;
  covered: number;
  /** the shadow of the block on the goal line at ice level: [uLeft, uRight] (not clipped to the posts) */
  shadowOnLine: [number, number];
  /** open widths on the goal line beside the shadow (metres, ≥ 0) */
  openLeftWidth: number;
  openRightWidth: number;
  /** the post nearer the puck: the short side. null when the puck is in front of the middle of the goal. */
  shortSide: 'left' | 'right' | null;
  short: number;  // open angle on the short side (radians); equals openLeft when shortSide is null
  far: number;    // open angle on the far side (radians); equals openRight when shortSide is null
}

/** Angular openings left and right of a block whose ends on the ice are `ends`, seen from the puck. */
export function openings(puck: Ice, ends: readonly [Ice, Ice], mouth: Mouth, axisTolerance = 1e-6): Openings {
  const hw = mouth.width / 2;
  const total = mouthAngle(puck, mouth);
  const shortSide = puck.u < -axisTolerance ? 'left' : puck.u > axisTolerance ? 'right' : null;
  const usable = puck.d > EPS && ends.every((p) => puck.d - p.d > EPS);
  if (!usable) {
    return { mouth: total, openLeft: total, openRight: 0, covered: 0, shadowOnLine: [NaN, NaN], openLeftWidth: mouth.width, openRightWidth: 0, shortSide, short: total, far: 0 };
  }
  const bl = bearing(puck, { u: -hw, d: 0 }), br = bearing(puck, { u: hw, d: 0 });
  let a = bearing(puck, ends[0]), b = bearing(puck, ends[1]);
  if (a > b) [a, b] = [b, a];
  const lo = Math.min(Math.max(a, bl), br), hi = Math.min(Math.max(b, bl), br);
  const openLeft = lo - bl, openRight = br - hi;
  const onLine = (phi: number) => puck.u + puck.d * Math.tan(phi);
  const sL = onLine(a), sR = onLine(b);
  const cl = Math.min(Math.max(sL, -hw), hw), cr = Math.min(Math.max(sR, -hw), hw);
  const short = shortSide === 'right' ? openRight : openLeft, far = shortSide === 'right' ? openLeft : openRight;
  return {
    mouth: total, openLeft, openRight, covered: hi - lo, shadowOnLine: [sL, sR],
    openLeftWidth: cl + hw, openRightWidth: hw - cr, shortSide, short, far,
  };
}
