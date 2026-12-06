/**
 * Impulse and momentum:  F̄·Δt = m·Δv.
 * Three uses: (a) a shot, (b) stopping a puck, (c) two skaters colliding along a line.
 */

/* ---------- (a) a shot: the puck is brought from v0 to v during a contact of duration Δt ---------- */
export interface ShotContact {
  /** impulse delivered to the puck, N·s */
  impulse: number;
  /** time-averaged force on the puck, N */
  avgForce: number;
  /** distance the puck travels during contact if the force is constant: ½·(v0 + v)·Δt, m */
  contactDistance: number;
  /** kinetic energy gained, J */
  energy: number;
  /** average power during contact, W */
  avgPower: number;
}
export function shotContact(mass: number, v0: number, v: number, contactTime: number): ShotContact {
  const impulse = mass * (v - v0);
  const energy = 0.5 * mass * (v * v - v0 * v0);
  return {
    impulse, energy,
    avgForce: contactTime > 0 ? impulse / contactTime : Infinity,
    contactDistance: 0.5 * (v0 + v) * contactTime,
    avgPower: contactTime > 0 ? energy / contactTime : Infinity,
  };
}

/* ---------- (b) stopping a puck: speed v brought to rest over a distance s ---------- */
export interface PuckStop {
  /** impulse absorbed: m·v, N·s (independent of how the puck is stopped) */
  impulse: number;
  /** kinetic energy absorbed: ½·m·v², J */
  energy: number;
  /** distance-averaged force: ½·m·v²/s, N */
  avgForce: number;
  /** stopping time under constant deceleration: 2·s/v, s */
  time: number;
  /** deceleration: v²/(2·s), m/s² */
  decel: number;
}
export function puckStop(mass: number, v: number, stopDistance: number): PuckStop {
  const energy = 0.5 * mass * v * v;
  return {
    impulse: mass * v, energy,
    avgForce: stopDistance > 0 ? energy / stopDistance : Infinity,
    time: v > 0 ? (2 * stopDistance) / v : 0,
    decel: stopDistance > 0 ? (v * v) / (2 * stopDistance) : Infinity,
  };
}

/* ---------- (c) collision of two bodies along a line ---------- */
export interface CollisionInput {
  m1: number; m2: number;
  /** velocities before, m/s, positive to the right; they approach when u1 > u2 */
  u1: number; u2: number;
  /** coefficient of restitution: 0 = they move on together, 1 = perfectly elastic */
  e: number;
}
export interface CollisionResult {
  v1: number; v2: number;
  /** velocity of the common centre of mass (unchanged by the collision), m/s */
  vCm: number;
  momentumBefore: number; momentumAfter: number;
  energyBefore: number; energyAfter: number;
  /** kinetic energy that leaves the motion: ½·μ·(1 − e²)·(u1 − u2)², J */
  energyLost: number;
  /** magnitude of the impulse each body receives: μ·(1 + e)·|u1 − u2|, N·s */
  impulse: number;
  /** velocity changes, m/s */
  dv1: number; dv2: number;
  /** reduced mass m1·m2/(m1 + m2), kg */
  reducedMass: number;
  /** false if the bodies are separating before contact (no collision occurs) */
  approaching: boolean;
}
export function collide(c: CollisionInput): CollisionResult {
  const M = c.m1 + c.m2, mu = (c.m1 * c.m2) / M;
  const rel = c.u1 - c.u2;
  const approaching = rel > 0;
  const e = Math.min(1, Math.max(0, c.e));
  const vCm = (c.m1 * c.u1 + c.m2 * c.u2) / M;
  const v1 = approaching ? vCm - (c.m2 / M) * e * rel : c.u1;
  const v2 = approaching ? vCm + (c.m1 / M) * e * rel : c.u2;
  const ke = (m: number, v: number) => 0.5 * m * v * v;
  const energyBefore = ke(c.m1, c.u1) + ke(c.m2, c.u2), energyAfter = ke(c.m1, v1) + ke(c.m2, v2);
  return {
    v1, v2, vCm,
    momentumBefore: c.m1 * c.u1 + c.m2 * c.u2, momentumAfter: c.m1 * v1 + c.m2 * v2,
    energyBefore, energyAfter, energyLost: energyBefore - energyAfter,
    impulse: approaching ? mu * (1 + e) * rel : 0,
    dv1: v1 - c.u1, dv2: v2 - c.u2, reducedMass: mu, approaching,
  };
}
