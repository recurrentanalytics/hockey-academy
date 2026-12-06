/** Between rink coordinates (metres, origin at centre ice) and the goal frame of the engine. */
import type { Pt, RinkGeometry, Side } from '../../../rink/geometry.ts';
import type { Ice, Mouth } from './types.ts';

/** Rulebook goal mouth of a rink (values come from the rink engine, i.e. from the rulebook records). */
export function mouthOf(g: RinkGeometry): Mouth {
  return { width: g.goalWidth, height: g.goalHeight };
}
export function creaseOf(g: RinkGeometry): { halfWidth: number; radius: number } {
  return { halfWidth: g.creaseHalfWidth, radius: g.creaseRadius };
}

/** Rink point → goal frame of the goal on `side` (u positive to the right of a shooter facing that goal). */
export function toGoalFrame(g: RinkGeometry, p: Pt, side: Side = 1): Ice {
  return { u: side * p.y, d: g.goalLineX - side * p.x };
}
export function toRink(g: RinkGeometry, q: Ice, side: Side = 1): Pt {
  return { x: side * (g.goalLineX - q.d), y: side * q.u };
}
