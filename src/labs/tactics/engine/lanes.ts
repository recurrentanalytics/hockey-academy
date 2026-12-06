/**
 * Passing-lane model (a MODEL: see control.ts for the skater model it shares).
 *
 * A pass leaves the passer at speed s0 and slows with constant deceleration d (ice friction, assumed).
 * At every point along the lane we compare when the puck gets there with when each opponent could
 * get a stick there. The smallest difference is the lane's margin: positive = the puck is past
 * before any opponent arrives; negative = interceptable, and we report by whom and where.
 */
import { dist, type Pt } from '../../../rink/geometry.ts';
import { timeToPoint, type Mover, type SkaterModel } from './control.ts';

export interface PassModel {
  speed: number;        // m/s at release
  decel: number;        // m/s² lost to friction
  release: number;      // s between the decision and the puck leaving the stick
}
export const DEFAULT_PASS: PassModel = { speed: 18, decel: 1.2, release: 0.25 };

/** Time for the puck to travel distance x along the ice, or Infinity if it stops short. */
export function puckTime(x: number, pm: PassModel): number {
  if (x <= 0) return 0;
  if (pm.decel <= 0) return x / pm.speed;
  const disc = pm.speed * pm.speed - 2 * pm.decel * x;
  if (disc < 0) return Infinity;
  return (pm.speed - Math.sqrt(disc)) / pm.decel;
}

export interface LaneAssessment {
  to: string;                 // receiver id
  from: Pt; target: Pt;
  length: number;             // m
  time: number;               // s, including the release
  /** smallest (opponent arrival − puck arrival) along the lane, s */
  margin: number;
  interceptor: string | null; // the opponent who gets closest to cutting it
  at: Pt;                     // where the lane is tightest
  /** time the receiver has on the puck before the nearest opponent arrives, s */
  timeOnPuck: number;
  verdict: 'open' | 'tight' | 'closed';
}

export function assessLane(from: Pt, receiver: Mover, opponents: readonly Mover[], sm: SkaterModel, pm: PassModel, step = 0.5): LaneAssessment {
  const target = receiver.p;
  const length = dist(from, target);
  let margin = Infinity, interceptor: string | null = null, at = target;
  const n = Math.max(2, Math.ceil(length / step));
  for (let i = 1; i <= n; i++) {
    const u = i / n, x = length * u;
    const pt = { x: from.x + (target.x - from.x) * u, y: from.y + (target.y - from.y) * u };
    const tp = pm.release + puckTime(x, pm);
    for (const o of opponents) {
      const mg = timeToPoint(o.p, o.v, pt, sm) - tp;
      if (mg < margin) { margin = mg; interceptor = o.id; at = pt; }
    }
  }
  const time = pm.release + puckTime(length, pm);
  let timeOnPuck = Infinity;
  for (const o of opponents) timeOnPuck = Math.min(timeOnPuck, timeToPoint(o.p, o.v, target, { ...sm, reach: sm.reach + 0.6 }) - time);
  const verdict = !isFinite(time) || margin < 0 ? 'closed' : margin < 0.25 ? 'tight' : 'open';
  return { to: receiver.id, from, target, length, time, margin, interceptor, at, timeOnPuck, verdict };
}

/** Every outlet available to the puck carrier, best first. */
export function assessOutlets(carrier: Mover, movers: readonly Mover[], sm: SkaterModel, pm: PassModel, exclude: readonly string[] = []): LaneAssessment[] {
  const mates = movers.filter((k) => k.team === carrier.team && k.id !== carrier.id && !exclude.includes(k.id));
  const opp = movers.filter((k) => k.team !== carrier.team && !exclude.includes(k.id));
  return mates.map((r) => assessLane(carrier.p, r, opp, sm, pm)).sort((a, b) => b.margin - a.margin);
}

/** Pressure on the carrier: when the nearest opponent can reach the puck, s. */
export function pressureOn(carrier: Mover, movers: readonly Mover[], sm: SkaterModel): { t: number; by: string | null } {
  let best = { t: Infinity, by: null as string | null };
  for (const o of movers) if (o.team !== carrier.team) { const t = timeToPoint(o.p, o.v, carrier.p, sm); if (t < best.t) best = { t, by: o.id }; }
  return best;
}
