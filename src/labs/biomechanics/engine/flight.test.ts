import { describe, it, expect } from 'vitest';
import { puckFrontalArea, simulateFlight, terminalSpeed, vacuumFlight, type FlightInput } from './flight.ts';
import { G } from './constants.ts';

const base: FlightInput = { speed: 30, angleDeg: 8, height0: 0, distance: 15, mass: 0.16, cd: 0, area: 0.002, rho: 1.2 };

describe('puck flight', () => {
  it('reproduces the vacuum parabola when Cd = 0', () => {
    for (const angleDeg of [4, 8, 20]) {
      const r = simulateFlight({ ...base, speed: 40, angleDeg });
      const v = vacuumFlight({ ...base, speed: 40, angleDeg });
      expect(r.end).toBe('goal-line');
      expect(r.last.t).toBeCloseTo(v.time, 9);
      expect(r.last.y).toBeCloseTo(v.height, 8);
      expect(r.last.speed).toBeCloseTo(v.speed, 8);
      expect(r.drop).toBeCloseTo(0.5 * G * v.time ** 2, 8);
      for (const p of r.points) expect(p.y).toBeCloseTo(v.y(p.x), 7);
    }
  });

  it('conserves mechanical energy without drag', () => {
    const r = simulateFlight({ ...base, angleDeg: 15 });
    const e0 = r.points[0].energy;
    for (const p of r.points) expect(p.energy).toBeCloseTo(e0, 8);
  });

  it('lands at the closed-form range when the goal line is out of reach', () => {
    const inp = { ...base, speed: 10, angleDeg: 10, distance: 50, height0: 0.3 };
    const r = simulateFlight(inp), v = vacuumFlight(inp);
    expect(v.reaches).toBe(false);
    expect(r.end).toBe('ice');
    expect(r.last.x).toBeCloseTo(v.range, 8);
    expect(r.last.y).toBe(0);
    expect(Number.isNaN(r.drop)).toBe(true);
  });

  it('loses mechanical energy monotonically with drag', () => {
    const r = simulateFlight({ ...base, cd: 0.8, angleDeg: 12 });
    for (let i = 1; i < r.points.length; i++) expect(r.points[i].energy).toBeLessThan(r.points[i - 1].energy);
  });

  it('with drag arrives later, slower and lower than in a vacuum', () => {
    const inp = { ...base, cd: 0.8 };
    const r = simulateFlight(inp), v = vacuumFlight(inp);
    expect(r.last.t).toBeGreaterThan(v.time);
    expect(r.last.speed).toBeLessThan(v.speed);
    expect(r.last.y).toBeLessThan(v.height);
    expect(r.drop).toBeGreaterThan(v.drop);
  });

  it('matches the closed form of pure quadratic drag (no gravity, level flight)', () => {
    // m dv/dt = −k v²  →  v(t) = v0 / (1 + k v0 t / m),  x(t) = (m/k) ln(1 + k v0 t / m)
    const inp = { ...base, angleDeg: 0, height0: 1, cd: 1, g: 0, distance: 20 };
    const r = simulateFlight(inp);
    const c = r.k / inp.mass;
    for (const p of r.points) {
      expect(p.speed).toBeCloseTo(inp.speed / (1 + c * inp.speed * p.t), 8);
      expect(p.x).toBeCloseTo(Math.log(1 + c * inp.speed * p.t) / c, 8);
      expect(p.y).toBeCloseTo(1, 12);
    }
    // time to cover d: t = (e^{c d} − 1) / (c v0)
    expect(r.last.t).toBeCloseTo((Math.exp(c * 20) - 1) / (c * inp.speed), 8);
  });

  it('approaches the terminal speed in a long fall', () => {
    const inp = { ...base, speed: 0.001, angleDeg: 0, height0: 4000, cd: 1, area: 0.004, distance: 1e9, maxTime: 60, dt: 0.005 };
    const r = simulateFlight(inp);
    expect(r.end).toBe('timeout');
    expect(Math.abs(r.last.vy)).toBeCloseTo(terminalSpeed(inp.mass, r.k), 4);
  });

  it('is insensitive to halving the step (converged)', () => {
    const inp = { ...base, cd: 0.9, angleDeg: 10 };
    const a = simulateFlight({ ...inp, dt: 0.002 }), b = simulateFlight({ ...inp, dt: 0.001 });
    expect(a.last.y).toBeCloseTo(b.last.y, 8);
    expect(a.last.t).toBeCloseTo(b.last.t, 9);
  });

  it('computes frontal areas of a disc', () => {
    const d = 0.08, h = 0.02;
    expect(puckFrontalArea(d, h, 'edge-on')).toBeCloseTo(0.0016, 12);
    expect(puckFrontalArea(d, h, 'face-on')).toBeCloseTo(Math.PI * 0.0016, 12);
    // Cauchy: mean projected area = surface / 4; and it lies between the two extremes for a flat disc
    const surface = 2 * Math.PI * 0.04 ** 2 + Math.PI * d * h;
    expect(puckFrontalArea(d, h, 'tumbling')).toBeCloseTo(surface / 4, 12);
    expect(puckFrontalArea(d, h, 'tumbling')).toBeGreaterThan(puckFrontalArea(d, h, 'edge-on'));
    expect(puckFrontalArea(d, h, 'tumbling')).toBeLessThan(puckFrontalArea(d, h, 'face-on'));
  });
});
