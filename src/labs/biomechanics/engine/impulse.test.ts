import { describe, it, expect } from 'vitest';
import { collide, puckStop, shotContact } from './impulse.ts';

describe('impulse–momentum', () => {
  it('shot: F̄·Δt = m·Δv, and work equals force times contact distance for a constant force', () => {
    const s = shotContact(0.16, 0, 30, 0.02);
    expect(s.impulse).toBeCloseTo(4.8, 12);
    expect(s.avgForce).toBeCloseTo(240, 10);
    expect(s.avgForce * 0.02).toBeCloseTo(0.16 * 30, 12);
    expect(s.contactDistance).toBeCloseTo(0.3, 12);
    expect(s.avgForce * s.contactDistance).toBeCloseTo(s.energy, 10); // work–energy
    expect(s.avgPower).toBeCloseTo(s.energy / 0.02, 10);
    // half the contact time, twice the force
    expect(shotContact(0.16, 0, 30, 0.01).avgForce).toBeCloseTo(480, 10);
    // a puck already moving needs less impulse
    expect(shotContact(0.16, 10, 30, 0.02).impulse).toBeCloseTo(3.2, 12);
  });

  it('stop: impulse is fixed by m·v, force by the stopping distance', () => {
    const a = puckStop(0.16, 30, 0.05), b = puckStop(0.16, 30, 0.10);
    expect(a.impulse).toBeCloseTo(b.impulse, 12);
    expect(a.avgForce / b.avgForce).toBeCloseTo(2, 12);
    expect(a.avgForce * 0.05).toBeCloseTo(a.energy, 12); // work–energy
    expect(a.avgForce * a.time).toBeCloseTo(a.impulse, 12); // impulse–momentum, same force
    expect(a.decel * a.time).toBeCloseTo(30, 12);
    expect(puckStop(0.16, 30, 0).avgForce).toBe(Infinity);
  });

  it('collision conserves momentum for every restitution', () => {
    for (const e of [0, 0.3, 0.7, 1]) {
      const r = collide({ m1: 90, m2: 75, u1: 6, u2: -4, e });
      expect(r.momentumAfter).toBeCloseTo(r.momentumBefore, 9);
      expect(r.v2 - r.v1).toBeCloseTo(e * (6 - -4), 12); // definition of restitution
      expect(r.energyLost).toBeCloseTo(0.5 * r.reducedMass * (1 - e * e) * 100, 9);
      expect(90 * r.dv1).toBeCloseTo(-r.impulse, 9); // equal and opposite impulses
      expect(75 * r.dv2).toBeCloseTo(r.impulse, 9);
    }
  });

  it('elastic collision conserves kinetic energy; equal masses exchange velocities', () => {
    const r = collide({ m1: 80, m2: 80, u1: 5, u2: -2, e: 1 });
    expect(r.energyAfter).toBeCloseTo(r.energyBefore, 9);
    expect(r.v1).toBeCloseTo(-2, 12);
    expect(r.v2).toBeCloseTo(5, 12);
  });

  it('perfectly inelastic collision leaves both at the centre-of-mass velocity', () => {
    const r = collide({ m1: 100, m2: 50, u1: 6, u2: 0, e: 0 });
    expect(r.v1).toBeCloseTo(4, 12);
    expect(r.v2).toBeCloseTo(4, 12);
    expect(r.vCm).toBeCloseTo(4, 12);
    expect(r.energyLost).toBeCloseTo(0.5 * 100 * 36 - 0.5 * 150 * 16, 9);
  });

  it('a very heavy body is hardly disturbed (limit m2 → ∞: v1 → −e·u1 against a wall)', () => {
    const r = collide({ m1: 80, m2: 1e12, u1: 5, u2: 0, e: 0.5 });
    expect(r.v1).toBeCloseTo(-2.5, 6);
    expect(r.v2).toBeCloseTo(0, 6);
  });

  it('no collision when the bodies are separating', () => {
    const r = collide({ m1: 80, m2: 80, u1: -1, u2: 3, e: 0.5 });
    expect(r.approaching).toBe(false);
    expect(r.v1).toBe(-1);
    expect(r.impulse).toBe(0);
    expect(r.energyLost).toBe(0);
  });
});
