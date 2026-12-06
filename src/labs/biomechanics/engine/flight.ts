/**
 * Puck flight: a point mass under gravity and quadratic air drag.
 *
 *   m·dv/dt = −m·g·ŷ − ½·ρ·Cd·A·|v|·v
 *
 * Integrated with the classical fourth-order Runge–Kutta scheme. No lift, no spin, no wobble:
 * the frontal area A is fixed by an orientation assumption for the whole flight.
 */
import { G, toRad } from './constants.ts';

export type Orientation = 'edge-on' | 'face-on' | 'tumbling';

/**
 * Frontal (projected) area of a disc of given diameter and thickness, m².
 *  edge-on   flat, travelling in its own plane: a rectangle d × h
 *  face-on   broadside to the airflow: a circle π·d²/4
 *  tumbling  average over all orientations; by Cauchy's theorem the mean projected area of a
 *            convex body is a quarter of its surface area: (2·π·r² + 2·π·r·h) / 4
 */
export function puckFrontalArea(diameter: number, thickness: number, orientation: Orientation): number {
  const r = diameter / 2;
  switch (orientation) {
    case 'edge-on': return diameter * thickness;
    case 'face-on': return Math.PI * r * r;
    case 'tumbling': return (2 * Math.PI * r * r + 2 * Math.PI * r * thickness) / 4;
  }
}

export interface FlightInput {
  /** launch speed, m/s */
  speed: number;
  /** launch angle above the ice, degrees */
  angleDeg: number;
  /** height of release above the ice, m */
  height0: number;
  /** horizontal distance from release to the goal line, m */
  distance: number;
  /** puck mass, kg */
  mass: number;
  /** drag coefficient (dimensionless) */
  cd: number;
  /** frontal area, m² */
  area: number;
  /** air density, kg/m³ */
  rho: number;
  /** gravity, m/s² (default: standard gravity) */
  g?: number;
  /** integration step, s */
  dt?: number;
  /** stop after this much flight time, s */
  maxTime?: number;
}

export interface FlightPoint {
  t: number; x: number; y: number; vx: number; vy: number;
  /** |v|, m/s */
  speed: number;
  /** mechanical energy ½·m·v² + m·g·y, J */
  energy: number;
}

export type FlightEnd = 'goal-line' | 'ice' | 'timeout';

export interface FlightResult {
  /** drag constant k = ½·ρ·Cd·A, kg/m */
  k: number;
  points: FlightPoint[];
  /** how the flight ended: crossed the goal line in the air, came down on the ice short of it, or ran out of time */
  end: FlightEnd;
  /** the last point: at the goal line, or where the puck met the ice */
  last: FlightPoint;
  /** highest point reached, m */
  apex: number;
  /** height of the straight line of launch at the goal line minus the height of the puck there, m (NaN if it never arrives) */
  drop: number;
}

type State = [number, number, number, number]; // x, y, vx, vy

function rk4(s: State, h: number, c: number, g: number): State {
  const f = (q: State): State => {
    const sp = Math.hypot(q[2], q[3]);
    return [q[2], q[3], -c * sp * q[2], -g - c * sp * q[3]];
  };
  const add = (a: State, b: State, k: number): State => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k, a[3] + b[3] * k];
  const k1 = f(s), k2 = f(add(s, k1, h / 2)), k3 = f(add(s, k2, h / 2)), k4 = f(add(s, k3, h));
  return [
    s[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
    s[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    s[2] + (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
    s[3] + (h / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]),
  ];
}

/** Find the partial step h ∈ [0, dt] from `s` at which `fn(state) = 0`, by Newton iteration on h. */
function crossing(s: State, dt: number, c: number, g: number, fn: (q: State) => number, rate: (q: State) => number): { h: number; q: State } {
  let h = dt / 2, q = rk4(s, h, c, g);
  for (let i = 0; i < 6; i++) {
    const r = rate(q);
    if (r === 0) break;
    const next = Math.min(dt, Math.max(0, h - fn(q) / r));
    q = rk4(s, next, c, g);
    if (Math.abs(next - h) < 1e-13) { h = next; break; }
    h = next;
  }
  return { h, q };
}

export function simulateFlight(inp: FlightInput): FlightResult {
  const g = inp.g ?? G, dt = inp.dt ?? 0.001, maxTime = inp.maxTime ?? 12;
  const k = 0.5 * inp.rho * inp.cd * inp.area;
  const c = inp.mass > 0 ? k / inp.mass : 0;
  const th = toRad(inp.angleDeg);
  const point = (t: number, q: State): FlightPoint => {
    const speed = Math.hypot(q[2], q[3]);
    return { t, x: q[0], y: q[1], vx: q[2], vy: q[3], speed, energy: 0.5 * inp.mass * speed * speed + inp.mass * g * q[1] };
  };
  let s: State = [0, inp.height0, inp.speed * Math.cos(th), inp.speed * Math.sin(th)];
  let t = 0, apex = s[1], end: FlightEnd = 'timeout';
  const points: FlightPoint[] = [point(0, s)];
  if (inp.distance <= 0) end = 'goal-line';
  while (end === 'timeout' && t < maxTime) {
    const n = rk4(s, dt, c, g);
    const hitsGoal = n[0] >= inp.distance;
    const hitsIce = n[1] <= 0 && n[3] < 0;
    if (hitsGoal || hitsIce) {
      const toGoal = hitsGoal ? crossing(s, dt, c, g, (q) => q[0] - inp.distance, (q) => q[2]) : null;
      const toIce = hitsIce ? crossing(s, dt, c, g, (q) => q[1], (q) => q[3]) : null;
      // whichever comes first within the step
      const first = toGoal && (!toIce || toGoal.h <= toIce.h) ? toGoal : toIce!;
      end = first === toGoal ? 'goal-line' : 'ice';
      t += first.h; s = first.q;
      if (end === 'ice') s[1] = 0; else s[0] = inp.distance;
      points.push(point(t, s));
      break;
    }
    s = n; t += dt;
    if (s[1] > apex) apex = s[1];
    points.push(point(t, s));
  }
  const last = points[points.length - 1];
  const drop = end === 'goal-line' ? inp.height0 + inp.distance * Math.tan(th) - last.y : NaN;
  return { k, points, end, last, apex, drop };
}

/* ---------- the vacuum parabola (closed form) ---------- */

export interface VacuumResult {
  /** does the parabola cross the goal line before coming down on the ice? */
  reaches: boolean;
  /** time to the goal line, s */
  time: number;
  /** height at the goal line, m */
  height: number;
  /** speed at the goal line, m/s */
  speed: number;
  /** drop below the line of launch at the goal line: ½·g·t² */
  drop: number;
  /** horizontal range to the point where it returns to the ice, m */
  range: number;
  apex: number;
  /** height of the parabola at horizontal position x */
  y: (x: number) => number;
}

export function vacuumFlight(inp: Pick<FlightInput, 'speed' | 'angleDeg' | 'height0' | 'distance' | 'g'>): VacuumResult {
  const g = inp.g ?? G, th = toRad(inp.angleDeg);
  const vx = inp.speed * Math.cos(th), vy = inp.speed * Math.sin(th);
  const y = (x: number) => { const t = x / vx; return inp.height0 + vy * t - 0.5 * g * t * t; };
  const tLand = (vy + Math.sqrt(vy * vy + 2 * g * inp.height0)) / g;
  const range = vx * tLand;
  const time = inp.distance / vx;
  const height = y(inp.distance);
  const vyAt = vy - g * time;
  const apex = inp.height0 + (vy > 0 ? (vy * vy) / (2 * g) : 0);
  return { reaches: range >= inp.distance && isFinite(time), time, height, speed: Math.hypot(vx, vyAt), drop: 0.5 * g * time * time, range, apex, y };
}

/** Terminal speed of a body falling with quadratic drag: √(m·g / k). */
export function terminalSpeed(mass: number, k: number, g = G): number {
  return k > 0 ? Math.sqrt((mass * g) / k) : Infinity;
}
