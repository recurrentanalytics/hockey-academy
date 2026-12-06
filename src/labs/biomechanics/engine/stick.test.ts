import { describe, it, expect } from 'vitest';
import { stickShot, storedEnergy, type StickInput } from './stick.ts';

const base: StickInput = { swingSpeed: 25, k: 12000, x: 0.06, eta: 0.5, mass: 0.16 };

describe('stick as an energy store', () => {
  it('stores ½kx² and accounts for every joule', () => {
    const r = stickShot(base);
    expect(r.stored).toBeCloseTo(0.5 * 12000 * 0.0036, 12);
    expect(storedEnergy(12000, 0.06)).toBe(r.stored);
    expect(r.returned + r.lost).toBeCloseTo(r.stored, 12);
    expect(r.puckEnergy).toBeCloseTo(r.swingEnergy + r.returned, 12);
    expect(0.5 * base.mass * r.speed ** 2).toBeCloseTo(r.puckEnergy, 10);
    expect(r.loadForce).toBeCloseTo(720, 12);
  });

  it('limiting cases: no return, no deflection, no swing', () => {
    expect(stickShot({ ...base, eta: 0 }).speed).toBeCloseTo(base.swingSpeed, 12);
    expect(stickShot({ ...base, x: 0 }).gain).toBeCloseTo(0, 12);
    const pure = stickShot({ ...base, swingSpeed: 0, eta: 1 });
    expect(pure.speed).toBeCloseTo(base.x * Math.sqrt(base.k / base.mass), 12); // v = x·√(k/m)
    expect(pure.stickShare).toBe(1);
  });

  it('speeds add in quadrature, not linearly', () => {
    const r = stickShot(base);
    const alone = stickShot({ ...base, swingSpeed: 0 }).speed;
    expect(r.speed).toBeCloseTo(Math.hypot(base.swingSpeed, alone), 12);
    expect(r.gain).toBeLessThan(alone);
  });

  it('analytic sensitivities agree with finite differences', () => {
    const r = stickShot(base);
    const fd = (key: keyof StickInput, h: number) =>
      (stickShot({ ...base, [key]: base[key] + h }).speed - stickShot({ ...base, [key]: base[key] - h }).speed) / (2 * h);
    expect(r.dv.dx).toBeCloseTo(fd('x', 1e-6), 5);
    expect(r.dv.dk).toBeCloseTo(fd('k', 1e-2), 9);
    expect(r.dv.deta).toBeCloseTo(fd('eta', 1e-6), 5);
    expect(r.dv.dswing).toBeCloseTo(fd('swingSpeed', 1e-6), 6);
  });

  it('doubling the deflection quadruples the stored energy; doubling stiffness doubles it', () => {
    expect(stickShot({ ...base, x: 0.12 }).stored / stickShot(base).stored).toBeCloseTo(4, 12);
    expect(stickShot({ ...base, k: 24000 }).stored / stickShot(base).stored).toBeCloseTo(2, 12);
  });
});
