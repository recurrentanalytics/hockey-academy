/**
 * The price of depth: lateral recovery after a pass (class M — every movement number is an assumption).
 *
 * The puck is at P1; the goalkeeper stands on angle according to a positioning rule. A pass travels in a
 * straight line to P2 at constant speed and is shot on arrival (a one-timer), optionally after a release
 * delay. The goalkeeper must travel from the position the rule gives for P1 to the one it gives for P2.
 * Movement model: nothing for `reaction` seconds, then constant acceleration `accel` up to `topSpeed`
 * (no braking phase — arriving is taken to be enough). If the time is too short the goalkeeper is caught
 * part-way along the path, square to the new puck, and the shadow is computed from there.
 */
import { positionFor, type PositionRule } from './angles.ts';
import { castShadow, buildSilhouette, coverage, type ShadowResult, type SilhouetteSpec } from './projection.ts';
import { EPS, type Ice, type Mouth, type Puck } from './types.ts';

export interface Movement { reaction: number; accel: number; topSpeed: number }
export type PathKind = 'straight' | 'arc';

/** Distance covered t seconds after the pass is made. */
export function distanceCovered(m: Movement, t: number): number {
  const tau = t - m.reaction;
  if (tau <= 0 || m.topSpeed <= 0) return 0;
  if (!(m.accel > 0)) return 0;
  const ta = m.topSpeed / m.accel;
  return tau <= ta ? 0.5 * m.accel * tau * tau : m.topSpeed * tau - (m.topSpeed * m.topSpeed) / (2 * m.accel);
}

/** Time needed to cover a path of length L (0 for no movement at all). */
export function timeToCover(m: Movement, L: number): number {
  if (L <= EPS) return 0;
  if (!(m.accel > 0) || !(m.topSpeed > 0)) return Infinity;
  const dAcc = (m.topSpeed * m.topSpeed) / (2 * m.accel);
  return L <= dAcc ? m.reaction + Math.sqrt((2 * L) / m.accel) : m.reaction + L / m.topSpeed + m.topSpeed / (2 * m.accel);
}

const polar = (p: Ice) => ({ r: Math.hypot(p.u, p.d), th: Math.atan2(p.u, p.d) });

/**
 * A point a fraction f along the path from a to b.
 * 'straight' — the chord (a shuffle or push straight across);
 * 'arc'      — radius and bearing about the middle of the goal change linearly (a true arc when both
 *              ends are at the same distance from the goal centre).
 */
export function pointOnPath(a: Ice, b: Ice, kind: PathKind, f: number): Ice {
  const t = Math.min(1, Math.max(0, f));
  if (kind === 'straight') return { u: a.u + (b.u - a.u) * t, d: a.d + (b.d - a.d) * t };
  const pa = polar(a), pb = polar(b);
  const r = pa.r + (pb.r - pa.r) * t;
  // a point at the goal centre has no bearing of its own: borrow the other end's
  const tha = pa.r < EPS ? pb.th : pa.th, thb = pb.r < EPS ? pa.th : pb.th;
  const th = tha + (thb - tha) * t;
  return { u: r * Math.sin(th), d: r * Math.cos(th) };
}

export function pathLength(a: Ice, b: Ice, kind: PathKind): number {
  if (kind === 'straight') return Math.hypot(b.u - a.u, b.d - a.d);
  const pa = polar(a), pb = polar(b);
  if (Math.abs(pa.r - pb.r) < 1e-12) return pa.r * Math.abs(pb.th - pa.th); // exact circular arc
  const n = 256; let len = 0, prev = a;
  for (let i = 1; i <= n; i++) { const q = pointOnPath(a, b, kind, i / n); len += Math.hypot(q.u - prev.u, q.d - prev.d); prev = q; }
  return len;
}

/** The point reached after travelling `dist` along the path (arc paths are walked numerically). */
export function pointAtDistance(a: Ice, b: Ice, kind: PathKind, dist: number, total = pathLength(a, b, kind)): Ice {
  if (total <= EPS || dist >= total) return b;
  if (dist <= 0) return a;
  if (kind === 'straight') return pointOnPath(a, b, kind, dist / total);
  const pa = polar(a), pb = polar(b);
  if (Math.abs(pa.r - pb.r) < 1e-12) return pointOnPath(a, b, kind, dist / total);
  const n = 256; let len = 0, prev = a;
  for (let i = 1; i <= n; i++) {
    const q = pointOnPath(a, b, kind, i / n), seg = Math.hypot(q.u - prev.u, q.d - prev.d);
    if (len + seg >= dist) { const t = seg > EPS ? (dist - len) / seg : 0; return { u: prev.u + (q.u - prev.u) * t, d: prev.d + (q.d - prev.d) * t }; }
    len += seg; prev = q;
  }
  return b;
}

export interface RecoveryInput {
  p1: Puck;
  p2: Puck;
  /** speed of the pass, m/s (assumed) */
  passSpeed: number;
  /** extra time between the pass arriving and the shot leaving, s (0 = one-timer) */
  releaseDelay?: number;
  rule: PositionRule;
  movement: Movement;
  path: PathKind;
  silhouette: SilhouetteSpec;
  mouth: Mouth;
  /** least perpendicular distance kept between block and puck, m */
  clearance?: number;
}

export interface RecoveryResult {
  start: Ice;                // on-angle position for P1 under the rule
  target: Ice;               // on-angle position for P2 under the rule
  passLength: number;
  passTime: number;
  available: number;         // passTime + releaseDelay
  pathLength: number;
  requiredSpeed: number;     // average speed needed to arrive with the pass (path / available time)
  timeNeeded: number;        // under the movement model
  margin: number;            // available − needed; negative = late
  fractionDone: number;      // share of the path completed when the shot is released (0…1)
  actual: Ice;               // where the goalkeeper is at release
  shortBy: number;           // metres of path still to go at release
  coverageP1: number;        // set for the shot from P1
  coverageSet: number;       // from P2 if the goalkeeper had arrived
  coverageAtRelease: number; // from P2 with the goalkeeper where they actually are
  shadowAtRelease: ShadowResult;
}

export function recovery(inp: RecoveryInput): RecoveryResult {
  const clearance = inp.clearance ?? 0.3;
  const start = positionFor(inp.rule, inp.p1, clearance);
  const target = positionFor(inp.rule, inp.p2, clearance);
  const passLength = Math.hypot(inp.p2.u - inp.p1.u, inp.p2.d - inp.p1.d);
  const passTime = inp.passSpeed > 0 ? passLength / inp.passSpeed : Infinity;
  const available = passTime + Math.max(0, inp.releaseDelay ?? 0);
  const L = pathLength(start, target, inp.path);
  const timeNeeded = timeToCover(inp.movement, L);
  const done = Math.min(L, distanceCovered(inp.movement, available));
  let actual = pointAtDistance(start, target, inp.path, done, L);
  // never nearer the new puck than the clearance allows
  if (actual.d > inp.p2.d - clearance) actual = { u: actual.u, d: Math.max(0, inp.p2.d - clearance) };
  const shadowAtRelease = castShadow(inp.p2, buildSilhouette(inp.silhouette, actual, inp.p2), inp.mouth);
  return {
    start, target, passLength, passTime, available, pathLength: L,
    requiredSpeed: L <= EPS ? 0 : available > 0 ? L / available : Infinity,
    timeNeeded, margin: available - timeNeeded,
    fractionDone: L <= EPS ? 1 : done / L, actual, shortBy: Math.max(0, L - done),
    coverageP1: coverage(inp.p1, inp.silhouette, start, inp.mouth),
    coverageSet: coverage(inp.p2, inp.silhouette, target, inp.mouth),
    coverageAtRelease: shadowAtRelease.coveredFraction,
    shadowAtRelease,
  };
}

export interface RecoveryCurvePoint {
  x: number;                 // the depth parameter: g for the 'depth' family, rho for the 'arc' family
  coverageP1: number;
  coverageP2: number;        // at release, after the pass
  coverageP2Set: number;     // had the goalkeeper arrived
  margin: number;
}
export interface RecoveryCurve {
  family: 'depth' | 'arc';
  points: RecoveryCurvePoint[];
  /** the depth at which coverage after the pass is greatest (first maximum), under the stated assumptions */
  optimum: RecoveryCurvePoint;
  /** the deepest depth at which the goalkeeper still arrives in time, or null if never */
  lastOnTime: RecoveryCurvePoint | null;
}

/**
 * Coverage against depth, twice: for the shot from P1 alone (rises with depth) and for the one-timer
 * from P2 after the pass (rises while the goalkeeper still arrives, then falls). The maximum of the
 * second curve is the optimum that follows from the assumptions — change them and it moves.
 */
export function recoveryCurve(inp: Omit<RecoveryInput, 'rule'>, opts: { family?: 'depth' | 'arc'; min?: number; max: number; n?: number }): RecoveryCurve {
  const family = opts.family ?? 'depth', n = Math.max(2, opts.n ?? 60), min = opts.min ?? 0;
  const points: RecoveryCurvePoint[] = [];
  for (let i = 0; i <= n; i++) {
    const x = min + ((opts.max - min) * i) / n;
    const r = recovery({ ...inp, rule: family === 'depth' ? { kind: 'depth', g: x } : { kind: 'arc', rho: x } });
    points.push({ x, coverageP1: r.coverageP1, coverageP2: r.coverageAtRelease, coverageP2Set: r.coverageSet, margin: r.margin });
  }
  let optimum = points[0];
  for (const p of points) if (p.coverageP2 > optimum.coverageP2 + 1e-9) optimum = p;
  let lastOnTime: RecoveryCurvePoint | null = null;
  for (const p of points) if (p.margin >= 0) lastOnTime = p;
  return { family, points, optimum, lastOnTime };
}
