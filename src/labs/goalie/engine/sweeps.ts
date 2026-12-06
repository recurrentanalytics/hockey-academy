/** Sweeps for the charts and the coverage map. Everything here is the projection engine evaluated on a grid. */
import { insideRink, type RinkGeometry } from '../../../rink/geometry.ts';
import { DEG, mouthAngle, positionFor, type PositionRule } from './angles.ts';
import { mouthOf, toGoalFrame } from './frame.ts';
import { coverage, magnification, type SilhouetteSpec } from './projection.ts';
import type { Mouth, Puck } from './types.ts';

/** Covered fraction for a puck and a goalkeeper who follows `rule`. */
export function coverageUnderRule(puck: Puck, rule: PositionRule, sil: SilhouetteSpec, mouth: Mouth, clearance = 0.3): number {
  if (puck.d <= 0) return 1; // from behind the goal plane no straight line enters the mouth
  return coverage(puck, sil, positionFor(rule, puck, clearance), mouth);
}

export interface DepthPoint { g: number; covered: number; magnification: number }
/** Coverage against depth g for a fixed puck; the goalkeeper is on angle, or displaced by e along the goal line. */
export function coverageVsDepth(puck: Puck, sil: SilhouetteSpec, mouth: Mouth, opts: { gMax: number; gMin?: number; n?: number; e?: number; clearance?: number }): DepthPoint[] {
  const n = Math.max(2, opts.n ?? 60), gMin = opts.gMin ?? 0, out: DepthPoint[] = [];
  const top = Math.min(opts.gMax, Math.max(gMin, puck.d - (opts.clearance ?? 0.3)));
  for (let i = 0; i <= n; i++) {
    const g = gMin + ((top - gMin) * i) / n;
    out.push({ g, covered: coverageUnderRule(puck, { kind: 'depth', g, e: opts.e ?? 0 }, sil, mouth, opts.clearance), magnification: magnification(puck.d, g) });
  }
  return out;
}

export interface DistancePoint { r: number; covered: number; open: number; mouthAngleDeg: number }
/**
 * Coverage against shot distance along a ray from the middle of the goal.
 * `offCentreDeg` is the ray's angle off the centre line (positive = shooter's right), r the distance to the goal centre.
 */
export function coverageVsDistance(ray: { offCentreDeg: number; h: number; rMin: number; rMax: number; n?: number }, rule: PositionRule, sil: SilhouetteSpec, mouth: Mouth, clearance = 0.3): DistancePoint[] {
  const n = Math.max(2, ray.n ?? 60), a = ray.offCentreDeg / DEG, out: DistancePoint[] = [];
  for (let i = 0; i <= n; i++) {
    const r = ray.rMin + ((ray.rMax - ray.rMin) * i) / n;
    const puck: Puck = { u: r * Math.sin(a), d: r * Math.cos(a), h: ray.h };
    const covered = coverageUnderRule(puck, rule, sil, mouth, clearance);
    out.push({ r, covered, open: 1 - covered, mouthAngleDeg: mouthAngle(puck, mouth) * DEG });
  }
  return out;
}

export interface AnglePoint { offCentreDeg: number; mouthAngleDeg: number }
/** The angle the open mouth subtends, against the angle off centre, at a fixed distance r from the goal centre. */
export function mouthAngleVsOffCentre(r: number, mouth: Mouth, n = 90): AnglePoint[] {
  const out: AnglePoint[] = [];
  for (let i = 0; i <= n; i++) {
    const deg = (90 * i) / n, a = deg / DEG;
    out.push({ offCentreDeg: deg, mouthAngleDeg: mouthAngle({ u: r * Math.sin(a), d: r * Math.cos(a) }, mouth) * DEG });
  }
  return out;
}

export interface MapCell { x: number; y: number; open: number }
export interface CoverageMap { step: number; cells: MapCell[]; min: number; max: number }
/**
 * Open-net fraction for a puck released at every grid point of the right-hand offensive zone (blue line
 * to goal line; behind the goal line nothing can score and no cell is produced). Cell centres are in
 * rink coordinates so the result can be drawn straight into <Rink underlay>.
 */
export function coverageMap(g: RinkGeometry, rule: PositionRule, sil: SilhouetteSpec, opts: { step?: number; h?: number; clearance?: number; xMin?: number } = {}): CoverageMap {
  const step = opts.step ?? 0.5, h = opts.h ?? 0, mouth = mouthOf(g);
  const cells: MapCell[] = [];
  let min = Infinity, max = -Infinity;
  const x0 = opts.xMin ?? g.blueLineX;
  const nx = Math.floor((g.goalLineX - x0) / step), ny = Math.ceil(g.halfWidth / step);
  for (let i = 0; i < nx; i++) {
    const x = g.goalLineX - (i + 0.5) * step;
    for (let j = -ny; j < ny; j++) {
      const y = (j + 0.5) * step;
      if (!insideRink(g, { x, y })) continue;
      const q = toGoalFrame(g, { x, y });
      const open = 1 - coverageUnderRule({ u: q.u, d: q.d, h }, rule, sil, mouth, opts.clearance);
      cells.push({ x, y, open });
      if (open < min) min = open; if (open > max) max = open;
    }
  }
  return { step, cells, min: cells.length ? min : 0, max: cells.length ? max : 0 };
}
