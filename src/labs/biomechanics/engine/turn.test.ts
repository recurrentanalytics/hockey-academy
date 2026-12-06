import { describe, it, expect } from 'vitest';
import { centripetalForce, horizontalPerWeight, leanAngleDeg, loadFactor, maxSpeed, minRadius, turnTime } from './turn.ts';
import { G } from './constants.ts';

describe('lean in a turn', () => {
  it('leans 45° when the centripetal acceleration equals g', () => {
    const r = 6, v = Math.sqrt(r * G);
    expect(leanAngleDeg(v, r)).toBeCloseTo(45, 10);
    expect(horizontalPerWeight(v, r)).toBeCloseTo(1, 12);
    expect(loadFactor(v, r)).toBeCloseTo(Math.SQRT2, 12);
    expect(centripetalForce(80, v, r)).toBeCloseTo(80 * G, 9);
  });

  it('limiting cases: upright when standing or going straight, flat in an infinitely tight turn', () => {
    expect(leanAngleDeg(0, 5)).toBe(0);
    expect(leanAngleDeg(8, 1e12)).toBeCloseTo(0, 6);
    expect(leanAngleDeg(8, 1e-9)).toBeCloseTo(90, 6);
    expect(loadFactor(0, 5)).toBe(1);
  });

  it('minimum radius and maximum speed invert the lean equation', () => {
    const v = 7.5, lean = 38;
    const r = minRadius(v, lean);
    expect(leanAngleDeg(v, r)).toBeCloseTo(lean, 10);
    expect(maxSpeed(r, lean)).toBeCloseTo(v, 10);
    expect(minRadius(v, 0)).toBe(Infinity);
  });

  it('scales with v²: doubling the speed quadruples the force and the minimum radius', () => {
    expect(centripetalForce(80, 10, 5) / centripetalForce(80, 5, 5)).toBeCloseTo(4, 12);
    expect(minRadius(10, 30) / minRadius(5, 30)).toBeCloseTo(4, 12);
  });

  it('times a turn as arc length over speed', () => {
    expect(turnTime(5, 5, 180)).toBeCloseTo(Math.PI, 12);
  });
});
