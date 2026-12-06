/** Small exact polygon toolkit on the goal plane (u to the right, z up). Convex polygons only where stated. */
import { EPS, type PlanePt } from './types.ts';

/** Signed area (shoelace): positive when the vertices run counter-clockwise with z up. */
export function signedArea(poly: readonly PlanePt[]): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    a += p.u * q.z - q.u * p.z;
  }
  return a / 2;
}
export const area = (poly: readonly PlanePt[]): number => Math.abs(signedArea(poly));

/** The same polygon with counter-clockwise winding. */
export function ccw(poly: readonly PlanePt[]): PlanePt[] {
  return signedArea(poly) < 0 ? [...poly].reverse() : [...poly];
}

export function rectangle(u0: number, z0: number, u1: number, z1: number): PlanePt[] {
  return [{ u: u0, z: z0 }, { u: u1, z: z0 }, { u: u1, z: z1 }, { u: u0, z: z1 }];
}

/**
 * Sutherland–Hodgman: clip `subject` (any simple polygon) against a CONVEX `clip` polygon.
 * For a convex subject the result is exactly the intersection. Returns [] when nothing is left.
 */
export function clipConvex(subject: readonly PlanePt[], clip: readonly PlanePt[]): PlanePt[] {
  if (subject.length < 3 || clip.length < 3) return [];
  const c = ccw(clip);
  let out: PlanePt[] = [...subject];
  for (let i = 0; i < c.length && out.length; i++) {
    const a = c[i], b = c[(i + 1) % c.length];
    // inside = on the left of the directed edge a→b (or on it)
    const side = (p: PlanePt) => (b.u - a.u) * (p.z - a.z) - (b.z - a.z) * (p.u - a.u);
    const input = out; out = [];
    for (let k = 0; k < input.length; k++) {
      const p = input[k], q = input[(k + 1) % input.length];
      const sp = side(p), sq = side(q);
      const pin = sp >= -EPS, qin = sq >= -EPS;
      if (pin) out.push(p);
      if (pin !== qin) {
        const t = sp / (sp - sq);
        out.push({ u: p.u + (q.u - p.u) * t, z: p.z + (q.z - p.z) * t });
      }
    }
  }
  return area(out) > EPS ? out : [];
}

/**
 * Area of the union of convex polygons, exact by inclusion–exclusion
 * (every intersection of convex polygons is convex, so Sutherland–Hodgman is exact for each term).
 * Intended for a handful of pieces; the number of terms grows as 2ⁿ in the worst case.
 */
export function unionArea(polys: readonly (readonly PlanePt[])[]): number {
  const ps = polys.filter((p) => p.length >= 3 && area(p) > EPS);
  let total = 0;
  const walk = (start: number, current: readonly PlanePt[] | null, sign: number) => {
    for (let i = start; i < ps.length; i++) {
      const inter = current ? clipConvex(current, ps[i]) : ps[i];
      const a = area(inter);
      if (a <= EPS) continue;
      total += sign * a;
      walk(i + 1, inter, -sign);
    }
  };
  walk(0, null, 1);
  return Math.max(0, total);
}

/** Convex hull (Andrew's monotone chain), counter-clockwise, collinear points dropped. */
export function convexHull(points: readonly PlanePt[]): PlanePt[] {
  const p = [...points].sort((a, b) => a.u - b.u || a.z - b.z);
  if (p.length < 3) return p;
  const cross = (o: PlanePt, a: PlanePt, b: PlanePt) => (a.u - o.u) * (b.z - o.z) - (a.z - o.z) * (b.u - o.u);
  const lower: PlanePt[] = [];
  for (const q of p) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= EPS) lower.pop(); lower.push(q); }
  const upper: PlanePt[] = [];
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= EPS) upper.pop(); upper.push(q); }
  lower.pop(); upper.pop();
  return lower.concat(upper);
}

/**
 * The "curtain" of a convex polygon: the polygon together with everything beneath it down to `floor`.
 * It is convex (the region under a concave upper boundary), so it equals the hull of the polygon and
 * the two floor points under its extremes. Used to tell "open above the block" from "open under a glove".
 */
export function curtain(poly: readonly PlanePt[], floor: number): PlanePt[] {
  if (poly.length < 3) return [];
  let lo = Infinity, hi = -Infinity;
  for (const p of poly) { if (p.u < lo) lo = p.u; if (p.u > hi) hi = p.u; }
  return convexHull([...poly, { u: lo, z: floor }, { u: hi, z: floor }]);
}
