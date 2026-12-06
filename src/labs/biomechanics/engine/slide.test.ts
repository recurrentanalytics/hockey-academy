import { describe, it, expect } from 'vitest';
import { requiredReleaseSpeed, slide } from './slide.ts';
import { G } from './constants.ts';

/** Independent check: integrate dv/dt = −(a + b v²), dx/dt = v with RK4. */
function integrate(v0: number, a: number, b: number, tEnd: number, n = 20000) {
  let v = v0, x = 0;
  const h = tEnd / n, f = (u: number) => -(a + b * u * u);
  for (let i = 0; i < n; i++) {
    const k1 = f(v), k2 = f(v + (h / 2) * k1), k3 = f(v + (h / 2) * k2), k4 = f(v + h * k3);
    const l1 = v, l2 = v + (h / 2) * k1, l3 = v + (h / 2) * k2, l4 = v + h * k3;
    x += (h / 6) * (l1 + 2 * l2 + 2 * l3 + l4);
    v += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  }
  return { v, x };
}

describe('puck sliding on ice', () => {
  it('follows the constant-friction closed forms', () => {
    const v0 = 20, mu = 0.1, a = mu * G;
    const s = slide({ v0, mu });
    expect(s.stopTime).toBeCloseTo(v0 / a, 12);
    expect(s.stopDistance).toBeCloseTo((v0 * v0) / (2 * a), 12);
    expect(s.speedAtTime(3)).toBeCloseTo(v0 - a * 3, 12);
    expect(s.distanceAtTime(3)).toBeCloseTo(v0 * 3 - 0.5 * a * 9, 12);
    expect(s.speedAtDistance(10)).toBeCloseTo(Math.sqrt(v0 * v0 - 2 * a * 10), 12);
    // time and distance are mutually consistent
    expect(s.distanceAtTime(s.timeToDistance(37))).toBeCloseTo(37, 10);
    // at rest after stopping
    expect(s.speedAtTime(s.stopTime + 1)).toBe(0);
    expect(s.distanceAtTime(s.stopTime + 1)).toBeCloseTo(s.stopDistance, 12);
    expect(Number.isNaN(s.timeToDistance(s.stopDistance + 1))).toBe(true);
  });

  it('satisfies the work–energy theorem: friction work equals the kinetic energy lost', () => {
    const m = 0.16, v0 = 15, mu = 0.07, d = 12;
    const s = slide({ v0, mu });
    const lost = 0.5 * m * (v0 * v0 - s.speedAtDistance(d) ** 2);
    expect(lost).toBeCloseTo(mu * m * G * d, 12);
  });

  it('is uniform motion without friction or drag', () => {
    const s = slide({ v0: 12, mu: 0 });
    expect(s.speedAtTime(100)).toBe(12);
    expect(s.timeToDistance(24)).toBe(2);
    expect(s.stopDistance).toBe(Infinity);
  });

  it('with friction and air drag agrees with numerical integration', () => {
    const v0 = 25, mu = 0.08, mass = 0.16, dragK = 0.0015;
    const s = slide({ v0, mu, mass, dragK });
    for (const t of [0.5, 2, 6, 0.999 * s.stopTime]) {
      const n = integrate(v0, s.a, s.b, t);
      expect(s.speedAtTime(t)).toBeCloseTo(n.v, 7);
      expect(s.distanceAtTime(t)).toBeCloseTo(n.x, 7);
    }
    expect(s.distanceAtTime(s.timeToDistance(30))).toBeCloseTo(30, 9);
    expect(s.speedAtDistance(30)).toBeCloseTo(s.speedAtTime(s.timeToDistance(30)), 9);
    expect(s.speedAtDistance(s.stopDistance * 1.01)).toBe(0);
  });

  it('with drag only agrees with numerical integration and never stops', () => {
    const s = slide({ v0: 25, mu: 0, mass: 0.16, dragK: 0.002 });
    const n = integrate(25, 0, s.b, 4);
    expect(s.speedAtTime(4)).toBeCloseTo(n.v, 8);
    expect(s.distanceAtTime(4)).toBeCloseTo(n.x, 8);
    expect(s.speedAtDistance(n.x)).toBeCloseTo(n.v, 8);
    expect(s.timeToDistance(n.x)).toBeCloseTo(4, 8);
    expect(s.stopTime).toBe(Infinity);
  });

  it('air drag shortens the slide and tends to the friction-only result as drag vanishes', () => {
    const plain = slide({ v0: 20, mu: 0.1 });
    const dragged = slide({ v0: 20, mu: 0.1, mass: 0.16, dragK: 0.001 });
    const faint = slide({ v0: 20, mu: 0.1, mass: 0.16, dragK: 1e-12 });
    expect(dragged.stopDistance).toBeLessThan(plain.stopDistance);
    expect(dragged.stopTime).toBeLessThan(plain.stopTime);
    expect(faint.stopDistance).toBeCloseTo(plain.stopDistance, 4);
    expect(faint.speedAtDistance(50)).toBeCloseTo(plain.speedAtDistance(50), 5);
  });

  it('inverts to the release speed required for a given arrival speed', () => {
    for (const dragK of [0, 0.0015]) {
      const v0 = requiredReleaseSpeed(18, 9, { mu: 0.09, mass: 0.16, dragK });
      expect(slide({ v0, mu: 0.09, mass: 0.16, dragK }).speedAtDistance(18)).toBeCloseTo(9, 9);
    }
  });
});
