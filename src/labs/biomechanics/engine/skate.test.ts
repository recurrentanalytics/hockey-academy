import { describe, it, expect } from 'vitest';
import { accelAt, braking, distanceAt, forwardForce, pushDuration, pushOff, pushPower, speedAt, splits, timeToDistance, timeToFraction } from './skate.ts';
import { G } from './constants.ts';

const m = { vMax: 9, tau: 1.5 };

describe('skating: acceleration model', () => {
  it('starts from rest with acceleration v_max/τ and tends to v_max', () => {
    expect(speedAt(m, 0)).toBe(0);
    expect(distanceAt(m, 0)).toBeCloseTo(0, 15);
    expect(accelAt(m, 0)).toBeCloseTo(6, 12);
    expect(speedAt(m, 100)).toBeCloseTo(9, 10);
    expect(speedAt(m, m.tau)).toBeCloseTo(9 * (1 - Math.exp(-1)), 12); // 63.2 % after one time constant
    expect(timeToFraction(m, 0.5)).toBeCloseTo(1.5 * Math.LN2, 12);
  });

  it('distance is the integral of speed and speed the integral of acceleration', () => {
    const n = 20000, T = 4, h = T / n;
    let x = 0, v = 0;
    for (let i = 0; i < n; i++) { // midpoint rule
      x += speedAt(m, (i + 0.5) * h) * h;
      v += accelAt(m, (i + 0.5) * h) * h;
    }
    expect(distanceAt(m, T)).toBeCloseTo(x, 7);
    expect(speedAt(m, T)).toBeCloseTo(v, 7);
  });

  it('satisfies its differential equation dv/dt = (v_max − v)/τ', () => {
    for (const t of [0, 0.3, 1, 5]) expect(accelAt(m, t)).toBeCloseTo((m.vMax - speedAt(m, t)) / m.tau, 12);
  });

  it('short-time limit x ≈ ½·a0·t² and long-time limit x ≈ v_max·(t − τ)', () => {
    expect(distanceAt(m, 1e-3)).toBeCloseTo(0.5 * 6 * 1e-6, 8);
    expect(distanceAt(m, 60)).toBeCloseTo(9 * (60 - 1.5), 9);
  });

  it('inverts distance to time', () => {
    for (const d of [0.01, 1, 5, 20, 60, 500]) expect(distanceAt(m, timeToDistance(m, d))).toBeCloseTo(d, 9);
    expect(timeToDistance(m, 0)).toBe(0);
  });

  it('split intervals add up to the cumulative time and shorten as speed builds', () => {
    const s = splits(m, [5, 10, 15, 20]);
    expect(s.reduce((sum, k) => sum + k.interval, 0)).toBeCloseTo(s[3].time, 12);
    for (let i = 1; i < s.length; i++) expect(s[i].interval).toBeLessThan(s[i - 1].interval);
    expect(s[2].speed).toBeCloseTo(speedAt(m, s[2].time), 12);
  });
});

describe('skating: push-off geometry', () => {
  it('blade is square to the direction of travel at a standstill', () => {
    const p = pushOff(0, 2);
    expect(p.alphaDeg).toBe(90);
    expect(p.forwardFraction).toBe(1);
    expect(p.lateralFraction).toBeCloseTo(0, 12);
  });

  it('tan α = v_push / v_glide; 45° when the two speeds are equal', () => {
    expect(pushOff(3, 3).alphaDeg).toBeCloseTo(45, 12);
    const p = pushOff(8, 2);
    expect(Math.tan((p.alphaDeg * Math.PI) / 180)).toBeCloseTo(0.25, 12);
    expect(p.forwardFraction ** 2 + p.lateralFraction ** 2).toBeCloseTo(1, 12);
    // the skate's forward speed matches the body's, and its sideways speed is v_push
    expect(p.bladeSpeed * p.lateralFraction).toBeCloseTo(8, 12);
    expect(p.bladeSpeed * p.forwardFraction).toBeCloseTo(2, 12);
  });

  it('the usable angle and the forward share fall as the glide gets faster', () => {
    let prev = pushOff(0.5, 2);
    for (const v of [1, 2, 4, 8, 12]) {
      const p = pushOff(v, 2);
      expect(p.alphaDeg).toBeLessThan(prev.alphaDeg);
      expect(p.forwardFraction).toBeLessThan(prev.forwardFraction);
      prev = p;
    }
  });

  it('forward power is bounded by F·v_push', () => {
    const F = 500, vp = 2;
    expect(pushPower(F, 0, vp)).toBe(0);
    expect(pushPower(F, 5, vp)).toBeLessThan(F * vp);
    expect(pushPower(F, 1e6, vp)).toBeCloseTo(F * vp, 6);
    expect(forwardForce(F, 30)).toBeCloseTo(250, 10);
  });

  it('a push lasts reach/v_push', () => {
    const d = pushDuration(0.6, 2, 7);
    expect(d.time).toBeCloseTo(0.3, 12);
    expect(d.glide).toBeCloseTo(2.1, 12);
  });
});

describe('skating: braking', () => {
  it('d = v²/(2a), t = v/a, lean = atan(a/g)', () => {
    const b = braking(8, 4);
    expect(b.distance).toBeCloseTo(8, 12);
    expect(b.time).toBeCloseTo(2, 12);
    expect(b.perWeight).toBeCloseTo(4 / G, 12);
    expect(braking(8, G).leanDeg).toBeCloseTo(45, 10);
    expect(braking(16, 4).distance / b.distance).toBeCloseTo(4, 12); // v² scaling
    expect(braking(8, 0).distance).toBe(Infinity);
    // consistent with constant deceleration: d = ½·a·t²
    expect(0.5 * 4 * b.time ** 2).toBeCloseTo(b.distance, 12);
  });
});
