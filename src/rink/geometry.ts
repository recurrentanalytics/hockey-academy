/**
 * Rink geometry engine.
 *
 * Coordinates: metres, origin at centre ice. +x runs along the length of the rink
 * (towards the "right" goal), +y across it (towards the bottom of a top-down drawing).
 * Everything the Academy draws or computes on a rink goes through this module, in 2D and 3D.
 */
import { FT, SPECS, type RinkSpec, type Standard } from './rulebook.ts';

export interface Pt { x: number; y: number }
export type Side = -1 | 1;
export type Zone = 'left-end' | 'neutral' | 'right-end';

export interface RinkGeometry {
  standard: Standard;
  spec: RinkSpec;
  /** metres per rulebook unit */
  scale: number;
  halfLength: number;
  halfWidth: number;
  cornerRadius: number;
  goalLineX: number;       // |x| of the centre of the goal line
  blueLineX: number;       // |x| of the centre of the blue line
  blueLineWidth: number;
  centreLineWidth: number;
  goalLineWidth: number;
  goalWidth: number;
  goalHeight: number;
  goalDepth: number;
  creaseHalfWidth: number;
  creaseRadius: number;
  circleRadius: number;
  spotRadius: number;
  centreSpotRadius: number;
  endSpot: Pt;             // positive-quadrant end-zone face-off spot
  neutralSpot: Pt;         // positive-quadrant neutral-zone face-off spot
  refereeCreaseRadius: number;
  trapezoid: { halfAtGoalLine: number; halfAtEnd: number } | null;
}

export function rinkGeometry(standard: Standard): RinkGeometry {
  const spec = SPECS[standard];
  const k = spec.unit === 'ft' ? FT : 1;
  const v = (s: { value: number }) => s.value * k;
  const halfLength = v(spec.length) / 2;
  const goalLineX = halfLength - v(spec.goalLineFromEnd);
  const blueFar = halfLength - v(spec.blueLineFarEdgeFromEnd); // neutral-zone edge
  const blueLineX = blueFar + v(spec.blueLineWidth) / 2;
  return {
    standard, spec, scale: k,
    halfLength,
    halfWidth: v(spec.width) / 2,
    cornerRadius: v(spec.cornerRadius),
    goalLineX,
    blueLineX,
    blueLineWidth: v(spec.blueLineWidth),
    centreLineWidth: v(spec.centreLineWidth),
    goalLineWidth: v(spec.goalLineWidth),
    goalWidth: v(spec.goalWidth),
    goalHeight: v(spec.goalHeight),
    goalDepth: v(spec.goalDepth),
    creaseHalfWidth: v(spec.creaseHalfWidth),
    creaseRadius: v(spec.creaseRadius),
    circleRadius: v(spec.faceoffCircleRadius),
    spotRadius: v(spec.faceoffSpotDiameter) / 2,
    centreSpotRadius: v(spec.centreSpotDiameter) / 2,
    endSpot: { x: goalLineX - v(spec.endSpotFromGoalLine), y: v(spec.endSpotFromAxis) },
    neutralSpot: { x: blueFar - v(spec.neutralSpotFromBlueLine), y: v(spec.endSpotFromAxis) },
    refereeCreaseRadius: v(spec.refereeCreaseRadius),
    trapezoid: spec.trapezoid
      ? { halfAtGoalLine: v(spec.trapezoid.atGoalLine) / 2, halfAtEnd: v(spec.trapezoid.atEndBoards) / 2 }
      : null,
  };
}

const cache = new Map<Standard, RinkGeometry>();
export function getRink(standard: Standard): RinkGeometry {
  let g = cache.get(standard);
  if (!g) { g = rinkGeometry(standard); cache.set(standard, g); }
  return g;
}

/* ---------- boards ---------- */

/** Half-width of the ice surface at a given x (boards are a rounded rectangle). 0 outside the rink. */
export function halfWidthAt(g: RinkGeometry, x: number): number {
  const ax = Math.abs(x);
  if (ax > g.halfLength) return 0;
  const cx = g.halfLength - g.cornerRadius;
  if (ax <= cx) return g.halfWidth;
  const dx = ax - cx;
  return g.halfWidth - g.cornerRadius + Math.sqrt(Math.max(0, g.cornerRadius ** 2 - dx ** 2));
}

/** Is the point on the ice (inside the boards)? `margin` shrinks the surface (e.g. a body radius). */
export function insideRink(g: RinkGeometry, p: Pt, margin = 0): boolean {
  const ax = Math.abs(p.x), ay = Math.abs(p.y);
  const hl = g.halfLength - margin, hw = g.halfWidth - margin, r = Math.max(0, g.cornerRadius - margin);
  if (ax > hl || ay > hw) return false;
  const cx = hl - r, cy = hw - r;
  if (ax <= cx || ay <= cy) return true;
  return (ax - cx) ** 2 + (ay - cy) ** 2 <= r * r;
}

/** Nearest point on the ice. */
export function clampToRink(g: RinkGeometry, p: Pt, margin = 0): Pt {
  if (insideRink(g, p, margin)) return p;
  const sx = Math.sign(p.x) || 1, sy = Math.sign(p.y) || 1;
  const hl = g.halfLength - margin, hw = g.halfWidth - margin, r = Math.max(0, g.cornerRadius - margin);
  const cx = hl - r, cy = hw - r;
  let ax = Math.min(Math.abs(p.x), hl), ay = Math.min(Math.abs(p.y), hw);
  if (ax > cx && ay > cy) {
    const dx = ax - cx, dy = ay - cy, d = Math.hypot(dx, dy);
    if (d > r) { ax = cx + (dx / d) * r; ay = cy + (dy / d) * r; }
  }
  return { x: sx * ax, y: sy * ay };
}

/** SVG path of the boards (rounded rectangle), in metres. */
export function boardsPath(g: RinkGeometry, inset = 0): string {
  const L = g.halfLength - inset, W = g.halfWidth - inset, r = Math.max(0, g.cornerRadius - inset);
  return `M${-L + r},${-W} H${L - r} A${r},${r} 0 0 1 ${L},${-W + r} V${W - r} A${r},${r} 0 0 1 ${L - r},${W} H${-L + r} A${r},${r} 0 0 1 ${-L},${W - r} V${-W + r} A${r},${r} 0 0 1 ${-L + r},${-W} Z`;
}

/* ---------- zones and lines ---------- */

/** Which third of the ice a point lies in (by the centre of the blue lines). */
export function zoneOf(g: RinkGeometry, x: number): Zone {
  if (x < -g.blueLineX) return 'left-end';
  if (x > g.blueLineX) return 'right-end';
  return 'neutral';
}

/** Zone relative to a team that attacks towards `attacking` (+1 = right goal). */
export function teamZone(g: RinkGeometry, x: number, attacking: Side): 'defensive' | 'neutral' | 'offensive' {
  const z = zoneOf(g, x);
  if (z === 'neutral') return 'neutral';
  return (z === 'right-end') === (attacking === 1) ? 'offensive' : 'defensive';
}

export function goalCentre(g: RinkGeometry, side: Side): Pt {
  return { x: side * g.goalLineX, y: 0 };
}
export function goalPosts(g: RinkGeometry, side: Side): [Pt, Pt] {
  return [{ x: side * g.goalLineX, y: -g.goalWidth / 2 }, { x: side * g.goalLineX, y: g.goalWidth / 2 }];
}

/** Distance from a point to the middle of the goal line of the goal on `side`. */
export function distanceToGoal(g: RinkGeometry, p: Pt, side: Side): number {
  return Math.hypot(side * g.goalLineX - p.x, p.y);
}

/**
 * Angle off the goal's centre line in degrees: 0 = straight in front, 90 = on the goal line extended.
 * Points behind the goal line return values above 90.
 */
export function angleOffCentre(g: RinkGeometry, p: Pt, side: Side): number {
  const dx = (side * g.goalLineX - p.x) * side; // distance in front of the goal line (negative behind)
  return (Math.atan2(Math.abs(p.y), dx) * 180) / Math.PI;
}

/** The angle (degrees) the goal mouth subtends at a point: the "open net" a shooter sees with no goalkeeper. */
export function goalMouthAngle(g: RinkGeometry, p: Pt, side: Side): number {
  const [a, b] = goalPosts(g, side);
  const dx = (side * g.goalLineX - p.x) * side;
  if (dx <= 0) return 0;
  const a1 = Math.atan2(a.y - p.y, Math.abs(a.x - p.x));
  const a2 = Math.atan2(b.y - p.y, Math.abs(b.x - p.x));
  return (Math.abs(a2 - a1) * 180) / Math.PI;
}

/** All nine face-off spots. */
export function faceoffSpots(g: RinkGeometry): { p: Pt; kind: 'centre' | 'neutral' | 'end' }[] {
  const out: { p: Pt; kind: 'centre' | 'neutral' | 'end' }[] = [{ p: { x: 0, y: 0 }, kind: 'centre' }];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    out.push({ p: { x: sx * g.neutralSpot.x, y: sy * g.neutralSpot.y }, kind: 'neutral' });
    out.push({ p: { x: sx * g.endSpot.x, y: sy * g.endSpot.y }, kind: 'end' });
  }
  return out;
}

/** Crease outline for the goal on `side`: the strip |y| ≤ halfWidth cut by a disc around the goal-line midpoint. */
export function creasePath(g: RinkGeometry, side: Side): string {
  const gx = side * g.goalLineX, hw = g.creaseHalfWidth, r = g.creaseRadius;
  const depth = Math.sqrt(Math.max(0, r * r - hw * hw)); // where the straight sides meet the arc
  const x1 = gx - side * depth;
  const sweep = side === 1 ? 0 : 1;
  return `M${gx},${-hw} L${x1},${-hw} A${r},${r} 0 0 ${sweep} ${x1},${hw} L${gx},${hw} Z`;
}
export function inCrease(g: RinkGeometry, p: Pt, side: Side): boolean {
  const dx = (side * g.goalLineX - p.x) * side;
  return dx >= 0 && Math.abs(p.y) <= g.creaseHalfWidth && Math.hypot(dx, p.y) <= g.creaseRadius;
}

/** Corner points of the goalkeeper's restricted area behind the goal on `side`, or null. */
export function trapezoidPoints(g: RinkGeometry, side: Side): Pt[] | null {
  if (!g.trapezoid) return null;
  const t = g.trapezoid;
  return [
    { x: side * g.goalLineX, y: -t.halfAtGoalLine }, { x: side * g.halfLength, y: -t.halfAtEnd },
    { x: side * g.halfLength, y: t.halfAtEnd }, { x: side * g.goalLineX, y: t.halfAtGoalLine },
  ];
}

/* ---------- units ---------- */
export const metresToFeet = (mm: number) => mm / FT;
export const feetToMetres = (f: number) => f * FT;
export function formatLength(mm: number, digits = 1): string {
  return `${mm.toFixed(digits)} m`;
}
export function formatBoth(mm: number, digits = 1): string {
  return `${mm.toFixed(digits)} m (${metresToFeet(mm).toFixed(digits === 0 ? 0 : 1)} ft)`;
}

/* ---------- small vector helpers shared by the laboratories ---------- */
export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
export const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
export const mul = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k });
export const norm = (a: Pt): Pt => { const d = Math.hypot(a.x, a.y) || 1; return { x: a.x / d, y: a.y / d }; };
