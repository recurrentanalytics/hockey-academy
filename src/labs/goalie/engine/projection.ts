/**
 * Exact central projection of a goalkeeper silhouette onto the goal plane.
 *
 * Premises (class K — a geometric argument, not a measurement):
 *   1. the puck is a point that leaves P = (u_P, D, h) and travels in a straight line;
 *   2. it scores only by crossing the goal plane d = 0 inside the mouth rectangle;
 *   3. the goalkeeper is a set of rigid, opaque, upright convex pieces (class M — a model).
 * A line from P through a silhouette point Q = (u, d, z), 0 ≤ d < D, meets the goal plane at
 *        P + t (Q − P),   t = D / (D − d)
 * so a piece standing at depth g casts a "shadow" magnified by D / (D − g) about (u_P, h), the foot of
 * the perpendicular from the puck to the goal plane: u' = u_P + t (u − u_P), z' = h + t (z − h).
 */
import { area, clipConvex, curtain, rectangle, unionArea } from './polygon.ts';
import { EPS, type Ice, type Mouth, type PlanePt, type Puck, type Space, type UprightShape } from './types.ts';

/** D / (D − g): the factor by which a silhouette at depth g is enlarged on the goal plane. */
export function magnification(D: number, g: number): number {
  return D - g > EPS ? D / (D - g) : Infinity;
}

/** Image on the goal plane of the point Q seen from the puck, or null if Q is not in front of the puck. */
export function projectPoint(puck: Puck, q: Space): PlanePt | null {
  if (!(puck.d - q.d > EPS)) return null;
  const t = puck.d / (puck.d - q.d);
  return { u: puck.u + t * (q.u - puck.u), z: puck.h + t * (q.z - puck.h) };
}

export function shapePoint(shape: UprightShape, s: number, z: number): Space {
  return { u: shape.origin.u + s * shape.tangent.u, d: shape.origin.d + s * shape.tangent.d, z };
}

/** Clip an outline (s, z) to the half-plane a·s + b ≥ 0. */
function clipS(outline: { s: number; z: number }[], a: number, b: number): { s: number; z: number }[] {
  const out: { s: number; z: number }[] = [];
  for (let i = 0; i < outline.length; i++) {
    const p = outline[i], q = outline[(i + 1) % outline.length];
    const fp = a * p.s + b, fq = a * q.s + b;
    const pin = fp >= 0, qin = fq >= 0;
    if (pin) out.push(p);
    if (pin !== qin) { const t = fp / (fp - fq); out.push({ s: p.s + (q.s - p.s) * t, z: p.z + (q.z - p.z) * t }); }
  }
  return out;
}

/**
 * Shadow of one piece on the goal plane (not yet clipped to the mouth). Only the part of the piece
 * that can intercept a puck counts: in front of the goal plane (d ≥ 0) and nearer the goal than the
 * puck (d < D). A central projection maps a convex piece to a convex polygon.
 */
export function projectShape(puck: Puck, shape: UprightShape, minGap = 1e-6): PlanePt[] {
  let o = shape.outline;
  const td = shape.tangent.d, od = shape.origin.d;
  if (Math.abs(td) < 1e-12) {
    if (od < 0 || od > puck.d - minGap) return [];
  } else {
    o = clipS(o, td, od);                       // d ≥ 0
    o = clipS(o, -td, puck.d - minGap - od);    // d ≤ D − gap
  }
  if (o.length < 3) return [];
  const poly: PlanePt[] = [];
  for (const p of o) {
    const img = projectPoint(puck, shapePoint(shape, p.s, p.z));
    if (!img) return [];
    poly.push(img);
  }
  return area(poly) > EPS ? poly : [];
}

export interface OpenRegion { area: number; fraction: number }
export interface ShadowResult {
  mouthArea: number;
  /** one polygon per piece: the full shadow on the goal plane (may extend beyond the frame) */
  shadows: PlanePt[][];
  /** the same, clipped to the goal mouth (Sutherland–Hodgman) */
  clipped: PlanePt[][];
  coveredArea: number;
  coveredFraction: number;
  openFraction: number;
  /** lateral extent of the shadow inside the mouth, or null if nothing is covered */
  span: { uMin: number; uMax: number } | null;
  /**
   * The open net, partitioned exactly:
   *   left / right — the full-height strips beside the shadow (shooter's left = negative u);
   *   above        — inside the shadow's lateral span, over its upper edge;
   *   under        — inside the span, beneath a piece that does not reach the ice (glove, blocker).
   * left + right + above + under + covered = mouth area.
   */
  open: { left: OpenRegion; right: OpenRegion; above: OpenRegion; under: OpenRegion };
}

/** Project every piece from the puck, clip to the mouth, and account for every square metre of the mouth. */
export function castShadow(puck: Puck, shapes: readonly UprightShape[], mouth: Mouth): ShadowResult {
  const hw = mouth.width / 2, H = mouth.height, mouthArea = mouth.width * H;
  const frame = rectangle(-hw, 0, hw, H);
  const shadows = puck.d > EPS ? shapes.map((s) => projectShape(puck, s)).filter((p) => p.length >= 3) : [];
  const clipped = shadows.map((p) => clipConvex(p, frame)).filter((p) => p.length >= 3);
  const coveredArea = Math.min(mouthArea, unionArea(clipped));
  const region = (a: number): OpenRegion => { const v = Math.max(0, a) < 1e-12 ? 0 : Math.max(0, a); return { area: v, fraction: v / mouthArea }; };
  let span: ShadowResult['span'] = null;
  let left = mouthArea, right = 0, above = 0, under = 0;
  if (coveredArea > EPS) {
    let lo = Infinity, hi = -Infinity;
    for (const poly of clipped) for (const p of poly) { if (p.u < lo) lo = p.u; if (p.u > hi) hi = p.u; }
    span = { uMin: lo, uMax: hi };
    left = (lo + hw) * H; right = (hw - hi) * H;
    const inSpan = (hi - lo) * H;
    const curtains = shadows.map((p) => clipConvex(curtain(p, Math.min(0, ...p.map((q) => q.z)) - 1), frame)).filter((p) => p.length >= 3);
    const dropped = Math.min(inSpan, Math.max(coveredArea, unionArea(curtains)));
    above = inSpan - dropped; under = dropped - coveredArea;
  } else {
    // nothing covered: the whole mouth lies on one side of the shadow, or (no shadow at all) counts as "above"
    let lo = Infinity, hi = -Infinity;
    for (const poly of shadows) for (const p of poly) { if (p.u < lo) lo = p.u; if (p.u > hi) hi = p.u; }
    left = 0;
    if (hi <= -hw) right = mouthArea; else if (lo >= hw) left = mouthArea; else above = mouthArea;
  }
  return {
    mouthArea, shadows, clipped, coveredArea,
    coveredFraction: coveredArea / mouthArea, openFraction: 1 - coveredArea / mouthArea, span,
    open: { left: region(left), right: region(right), above: region(above), under: region(under) },
  };
}

/* ---------- the goalkeeper model ---------- */

export type Preset = 'block' | 'butterfly' | 'standing';
/** Assumed outline sizes (metres). They are round teaching values, not measurements of any goaltender. */
export const PRESETS: Record<Preset, { label: string; width: number; height: number; note: string }> = {
  block: { label: 'Plain block', width: 0.8, height: 1.2, note: 'one rectangle of adjustable size' },
  butterfly: { label: 'Butterfly', width: 1.1, height: 0.85, note: 'a wider, lower block' },
  standing: { label: 'Standing', width: 0.65, height: 1.7, note: 'a narrower, taller block' },
};

export interface SilhouetteSpec {
  width: number;
  height: number;
  /** optional glove/blocker: one rectangle beyond each side of the block, `reach` wide, between heights low and high */
  extension?: { reach: number; low: number; high: number } | null;
}

/** Unit tangent of a block at `centre` that is square to the puck, turned by `yawDeg` (0 = square). Points to the shooter's right. */
export function facingTangent(centre: Ice, puck: Ice, yawDeg = 0): Ice {
  let nu = puck.u - centre.u, nd = puck.d - centre.d;
  const len = Math.hypot(nu, nd);
  if (len < EPS) { nu = 0; nd = 1; } else { nu /= len; nd /= len; }
  const tu = nd, td = -nu; // perpendicular to the puck line
  const a = (yawDeg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return { u: tu * c - td * s, d: tu * s + td * c };
}

/** Build the pieces of the model goalkeeper standing at `centre`, square to the puck unless turned by yawDeg. */
export function buildSilhouette(spec: SilhouetteSpec, centre: Ice, puck: Ice, yawDeg = 0): UprightShape[] {
  const tangent = facingTangent(centre, puck, yawDeg);
  const hw = spec.width / 2;
  const rect = (s0: number, s1: number, z0: number, z1: number, label: string): UprightShape => ({
    origin: centre, tangent, label,
    outline: [{ s: s0, z: z0 }, { s: s1, z: z0 }, { s: s1, z: z1 }, { s: s0, z: z1 }],
  });
  const shapes = [rect(-hw, hw, 0, spec.height, 'block')];
  const x = spec.extension;
  if (x && x.reach > EPS && x.high - x.low > EPS) {
    shapes.push(rect(-hw - x.reach, -hw, x.low, x.high, 'left hand'));
    shapes.push(rect(hw, hw + x.reach, x.low, x.high, 'right hand'));
  }
  return shapes;
}

/** Convenience: covered fraction of the mouth for a model goalkeeper at `centre`. */
export function coverage(puck: Puck, spec: SilhouetteSpec, centre: Ice, mouth: Mouth, yawDeg = 0): number {
  return castShadow(puck, buildSilhouette(spec, centre, puck, yawDeg), mouth).coveredFraction;
}
