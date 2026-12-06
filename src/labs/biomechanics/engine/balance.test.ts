import { describe, it, expect } from 'vitest';
import { stance } from './balance.ts';
import { G } from './constants.ts';

describe('static stance', () => {
  const base = { width: 0.5, comHeight: 1, offset: 0, mass: 80 };

  it('a centred stance loads both blades equally and tips equally either way', () => {
    const r = stance(base);
    expect(r.stable).toBe(true);
    expect(r.loadLeft).toBeCloseTo(0.5, 12);
    expect(r.tipForceLeft).toBeCloseTo(r.tipForceRight, 12);
    expect(r.tipForceRight).toBeCloseTo((80 * G * 0.25) / 1, 10); // F·h = m·g·(w/2)
    expect(r.tipAngleRight).toBeCloseTo((Math.atan(0.25) * 180) / Math.PI, 12);
  });

  it('moment balance: blade loads follow the lever rule and sum to the weight', () => {
    const r = stance({ ...base, offset: 0.15 });
    expect(r.loadLeft + r.loadRight).toBeCloseTo(1, 12);
    expect(r.loadRight).toBeCloseTo(0.8, 12); // (0.15 + 0.25) / 0.5
    // moments about the midpoint: N_R·(w/2) − N_L·(w/2) = W·offset
    expect((r.loadRight - r.loadLeft) * 0.25).toBeCloseTo(0.15, 12);
  });

  it('wider and lower is harder to tip', () => {
    expect(stance({ ...base, width: 1 }).tipForceRight).toBeCloseTo(2 * stance(base).tipForceRight, 10);
    expect(stance({ ...base, comHeight: 0.5 }).tipForceRight).toBeCloseTo(2 * stance(base).tipForceRight, 10);
  });

  it('is unstable once the centre of mass projects outside the base; on the edge the margin is zero', () => {
    const edge = stance({ ...base, offset: 0.25 });
    expect(edge.stable).toBe(true);
    expect(edge.marginRight).toBeCloseTo(0, 12);
    expect(edge.tipForceRight).toBeCloseTo(0, 12);
    expect(edge.loadRight).toBeCloseTo(1, 12);
    expect(stance({ ...base, offset: 0.3 }).stable).toBe(false);
    expect(stance({ ...base, offset: -0.3 }).stable).toBe(false);
  });
});
