/**
 * Goaltending geometry — shared vocabulary of the engine.
 *
 * The engine works in a **goal frame** so that it does not depend on a rink:
 *   u  along the goal line, 0 at the middle of the goal, positive to the SHOOTER'S RIGHT
 *   d  perpendicular distance in front of the goal plane (the "depth"); the puck has d = D > 0
 *   z  height above the ice
 * All lengths are metres. `frame.ts` converts to and from rink coordinates.
 */

/** A point on the ice, goal frame. */
export interface Ice { u: number; d: number }
/** A point in space, goal frame. */
export interface Space { u: number; d: number; z: number }
/** A point on the goal plane (d = 0), seen from in front: u to the right, z up. */
export interface PlanePt { u: number; z: number }

/** The goal mouth: the rectangle |u| ≤ width/2, 0 ≤ z ≤ height on the goal plane. */
export interface Mouth { width: number; height: number }

/** The puck at release: on-ice position and height of release. */
export interface Puck { u: number; d: number; h: number }

/**
 * One rigid piece of the goalkeeper model: a convex outline drawn in a vertical plane.
 * The plane passes through `origin` (a point on the ice) and contains the horizontal unit
 * vector `tangent`; outline points are (s, z) with s measured along the tangent.
 */
export interface UprightShape {
  origin: Ice;
  tangent: Ice;
  outline: { s: number; z: number }[];
  label?: string;
}

export const EPS = 1e-9;
