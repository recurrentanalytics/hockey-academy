/**
 * The stick as an energy store — the simplest defensible model of a slap or snap shot.
 *
 * The shaft is a linear spring of stiffness k. Loaded against the ice it deflects by x and stores
 *   E_stick = ½·k·x²
 * A fraction η of that energy reaches the puck. Without any stick recoil the swing alone would give
 * the puck speed v_swing. Adding the two contributions as energies:
 *   ½·m·v² = ½·m·v_swing² + η·½·k·x²     →     v = √(v_swing² + η·k·x²/m)
 */

export interface StickInput {
  /** puck speed the swing would produce with a perfectly rigid stick, m/s */
  swingSpeed: number;
  /** shaft stiffness as a spring, N/m */
  k: number;
  /** deflection at maximum load, m */
  x: number;
  /** fraction of the stored energy returned to the puck, 0…1 */
  eta: number;
  /** puck mass, kg */
  mass: number;
}

export interface StickResult {
  /** elastic energy stored in the shaft, J */
  stored: number;
  /** part of it that reaches the puck, J */
  returned: number;
  /** part of it that does not, J */
  lost: number;
  /** kinetic energy the swing alone gives the puck, J */
  swingEnergy: number;
  /** puck kinetic energy at release, J */
  puckEnergy: number;
  /** puck speed at release, m/s */
  speed: number;
  /** speed gained over the rigid-stick swing, m/s */
  gain: number;
  /** share of the puck's kinetic energy that came from the stick, 0…1 */
  stickShare: number;
  /** force needed to hold the deflection statically: k·x, N */
  loadForce: number;
  /** sensitivities of the puck speed */
  dv: {
    /** ∂v/∂x = η·k·x/(m·v), (m/s) per m */
    dx: number;
    /** ∂v/∂k = η·x²/(2·m·v), (m/s) per (N/m) */
    dk: number;
    /** ∂v/∂η = k·x²/(2·m·v), (m/s) per unit η */
    deta: number;
    /** ∂v/∂v_swing = v_swing/v */
    dswing: number;
  };
}

export const storedEnergy = (k: number, x: number) => 0.5 * k * x * x;

export function stickShot(inp: StickInput): StickResult {
  const stored = storedEnergy(inp.k, inp.x);
  const returned = Math.min(1, Math.max(0, inp.eta)) * stored;
  const swingEnergy = 0.5 * inp.mass * inp.swingSpeed ** 2;
  const puckEnergy = swingEnergy + returned;
  const speed = Math.sqrt((2 * puckEnergy) / inp.mass);
  const eta = Math.min(1, Math.max(0, inp.eta));
  const safe = speed > 0 ? speed : Infinity;
  return {
    stored, returned, lost: stored - returned, swingEnergy, puckEnergy, speed,
    gain: speed - inp.swingSpeed,
    stickShare: puckEnergy > 0 ? returned / puckEnergy : 0,
    loadForce: inp.k * inp.x,
    dv: {
      dx: (eta * inp.k * inp.x) / (inp.mass * safe),
      dk: (eta * inp.x * inp.x) / (2 * inp.mass * safe),
      deta: (inp.k * inp.x * inp.x) / (2 * inp.mass * safe),
      dswing: inp.swingSpeed / safe,
    },
  };
}
