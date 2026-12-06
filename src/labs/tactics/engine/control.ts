/**
 * The Academy's space-control model — a transparent geometric MODEL, not a validated simulator.
 *
 *   time-to-intercept:  a skater keeps their current velocity for a reaction time τ, then drives
 *                       towards the target with constant acceleration a up to a top speed v_max;
 *                       the stick adds a reach r.
 *   control of a point: the team whose fastest skater arrives first owns it; the margin
 *                       (t_B − t_A) is turned into a soft share with a logistic of width σ.
 *
 * Every parameter is an assumption the student can change. The model knows nothing about
 * skill, handedness, body orientation, fatigue, deception or the rules of engagement.
 */
import { insideRink, type Pt, type RinkGeometry } from '../../../rink/geometry.ts';

export interface SkaterModel {
  reaction: number;   // s
  accel: number;      // m/s²
  vmax: number;       // m/s
  reach: number;      // m
}
/** Neutral defaults: assumptions, not measurements. */
export const DEFAULT_SKATER: SkaterModel = { reaction: 0.3, accel: 4, vmax: 8, reach: 1.2 };

export interface Mover { id: string; team: 'A' | 'B'; p: Pt; v: Pt }

/** Time to cover distance D starting at speed u0 ≥ 0 along the line, accelerating at a up to vmax. */
export function timeForDistance(D: number, u0: number, a: number, vmax: number): number {
  if (D <= 0) return 0;
  const u = Math.min(Math.max(u0, 0), vmax);
  const tAcc = (vmax - u) / a;
  const dAcc = u * tAcc + 0.5 * a * tAcc * tAcc;
  if (D <= dAcc) return (-u + Math.sqrt(u * u + 2 * a * D)) / a;
  return tAcc + (D - dAcc) / vmax;
}

/**
 * Time for a skater at p moving with velocity v to bring their stick to `target`.
 * The velocity component across the line to the target is discarded (a simplification that
 * flatters players skating across the play; stated in the laboratory).
 */
export function timeToPoint(p: Pt, v: Pt, target: Pt, m: SkaterModel): number {
  const px = p.x + v.x * m.reaction, py = p.y + v.y * m.reaction; // drift during the reaction time
  const dx = target.x - px, dy = target.y - py;
  const d = Math.hypot(dx, dy);
  const D = d - m.reach;
  if (D <= 0) return m.reaction;
  const u = (v.x * dx + v.y * dy) / d; // speed along the line to the target
  if (u >= 0) return m.reaction + timeForDistance(D, u, m.accel, m.vmax);
  // moving away: brake to a stop first, then come back
  const tBrake = -u / m.accel, dBrake = (u * u) / (2 * m.accel);
  return m.reaction + tBrake + timeForDistance(D + dBrake, 0, m.accel, m.vmax);
}

export interface Arrival { t: number; id: string | null }
export function firstArrival(movers: readonly Mover[], team: 'A' | 'B', target: Pt, m: SkaterModel): Arrival {
  let best: Arrival = { t: Infinity, id: null };
  for (const k of movers) {
    if (k.team !== team) continue;
    const t = timeToPoint(k.p, k.v, target, m);
    if (t < best.t) best = { t, id: k.id };
  }
  return best;
}

/** Soft ownership of a point by team A, from the arrival-time margin. */
export const controlShare = (tA: number, tB: number, sigma: number) => {
  if (!isFinite(tA) && !isFinite(tB)) return 0.5;
  if (!isFinite(tA)) return 0;
  if (!isFinite(tB)) return 1;
  return 1 / (1 + Math.exp(-(tB - tA) / sigma));
};

export interface ControlCell { x: number; y: number; a: number /* share of team A, 0..1 */; tA: number; tB: number }
export interface ControlField {
  cell: number;
  cells: ControlCell[];
  /** mean share of team A over the whole sheet and by third (left end, neutral, right end) */
  shareA: { all: number; left: number; neutral: number; right: number };
}

export function controlField(g: RinkGeometry, movers: readonly Mover[], m: SkaterModel, o: { cell?: number; sigma?: number; xMin?: number; xMax?: number } = {}): ControlField {
  const cell = o.cell ?? 1.5, sigma = o.sigma ?? 0.45;
  const xMin = o.xMin ?? -g.halfLength, xMax = o.xMax ?? g.halfLength;
  const cells: ControlCell[] = [];
  const sum = { all: 0, left: 0, neutral: 0, right: 0 }, n = { all: 0, left: 0, neutral: 0, right: 0 };
  const nx = Math.ceil((2 * g.halfLength) / cell), ny = Math.ceil((2 * g.halfWidth) / cell);
  const x0 = -(nx * cell) / 2, y0 = -(ny * cell) / 2; // grid centred on centre ice, so it is symmetric
  for (let i = 0; i < nx; i++) {
    const x = x0 + (i + 0.5) * cell;
    if (x < xMin - cell || x > xMax + cell) continue;
    for (let j = 0; j < ny; j++) {
      const y = y0 + (j + 0.5) * cell;
      if (!insideRink(g, { x, y })) continue;
      const tA = firstArrival(movers, 'A', { x, y }, m).t, tB = firstArrival(movers, 'B', { x, y }, m).t;
      const a = controlShare(tA, tB, sigma);
      cells.push({ x, y, a, tA, tB });
      const zone = x < -g.blueLineX ? 'left' : x > g.blueLineX ? 'right' : 'neutral';
      sum.all += a; n.all++; sum[zone] += a; n[zone]++;
    }
  }
  const mean = (k: keyof typeof sum) => (n[k] ? sum[k] / n[k] : 0.5);
  return { cell, cells, shareA: { all: mean('all'), left: mean('left'), neutral: mean('neutral'), right: mean('right') } };
}
