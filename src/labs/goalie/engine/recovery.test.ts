import { describe, expect, it } from 'vitest';
import { distanceCovered, pathLength, pointAtDistance, pointOnPath, recovery, recoveryCurve, timeToCover, type Movement, type RecoveryInput } from './recovery.ts';
import type { Mouth } from './types.ts';

const m: Movement = { reaction: 0.2, accel: 5, topSpeed: 3 };
const mouth: Mouth = { width: 1.83, height: 1.22 };
const base: Omit<RecoveryInput, 'rule'> = {
  p1: { u: 3, d: 9, h: 0 }, p2: { u: -5, d: 7, h: 0 }, passSpeed: 15, movement: m, path: 'straight',
  silhouette: { width: 0.8, height: 1.2 }, mouth,
};

describe('movement model', () => {
  it('hand values', () => {
    expect(distanceCovered(m, 0.1)).toBe(0);                      // still reacting
    expect(distanceCovered(m, 0.6)).toBeCloseTo(0.4, 12);         // ½·5·0.4²
    expect(distanceCovered(m, 0.8)).toBeCloseTo(0.9, 12);         // top speed reached after 0.6 s of movement
    expect(distanceCovered(m, 1.0)).toBeCloseTo(1.5, 12);         // 0.9 + 3·0.2
    expect(timeToCover(m, 0)).toBe(0);
    expect(timeToCover(m, 0.4)).toBeCloseTo(0.6, 12);
    expect(timeToCover(m, 1.5)).toBeCloseTo(1.0, 12);
    expect(timeToCover({ reaction: 0, accel: 0, topSpeed: 3 }, 1)).toBe(Infinity);
  });
  it('time and distance are inverse', () => {
    for (const L of [0.05, 0.4, 0.9, 1.7, 4]) expect(distanceCovered(m, timeToCover(m, L))).toBeCloseTo(L, 10);
  });
});

describe('paths', () => {
  it('straight and arc lengths', () => {
    expect(pathLength({ u: 0.4, d: 1.2 }, { u: -6 / 7, d: 1.2 }, 'straight')).toBeCloseTo(0.4 + 6 / 7, 12);
    // quarter circle of radius 2 about the goal centre
    const a = { u: 2, d: 0 }, b = { u: 0, d: 2 };
    expect(pathLength(a, b, 'arc')).toBeCloseTo(Math.PI, 12);
    expect(pathLength(a, b, 'straight')).toBeCloseTo(2 * Math.SQRT2, 12);
    const mid = pointOnPath(a, b, 'arc', 0.5);
    expect(mid.u).toBeCloseTo(Math.SQRT2, 12); expect(mid.d).toBeCloseTo(Math.SQRT2, 12);
    const q = pointAtDistance(a, b, 'arc', Math.PI / 2);
    expect(q.u).toBeCloseTo(Math.SQRT2, 9); expect(q.d).toBeCloseTo(Math.SQRT2, 9);
    // unequal radii: longer than the chord, ends respected
    const c = { u: 1, d: 0.5 }, d = { u: -1.5, d: 2 };
    expect(pathLength(c, d, 'arc')).toBeGreaterThan(pathLength(c, d, 'straight'));
    expect(pointOnPath(c, d, 'arc', 1).u).toBeCloseTo(-1.5, 12);
    const half = pointAtDistance(c, d, 'arc', pathLength(c, d, 'arc') / 2);
    expect(Math.hypot(half.u, half.d)).toBeGreaterThan(0.5);
  });
});

describe('recovery after a pass', () => {
  it('hand case at constant depth', () => {
    const r = recovery({ ...base, rule: { kind: 'depth', g: 1.2 } });
    expect(r.start.u).toBeCloseTo(0.4, 12);
    expect(r.target.u).toBeCloseTo(-6 / 7, 12);
    expect(r.passLength).toBeCloseTo(Math.sqrt(68), 12);
    expect(r.passTime).toBeCloseTo(Math.sqrt(68) / 15, 12);
    expect(r.pathLength).toBeCloseTo(0.4 + 6 / 7, 12);
    expect(r.requiredSpeed).toBeCloseTo((0.4 + 6 / 7) / (Math.sqrt(68) / 15), 12);
    // needs 0.2 + L/3 + 0.3 s; the pass takes 0.55 s → late
    expect(r.timeNeeded).toBeCloseTo(0.5 + (0.4 + 6 / 7) / 3, 12);
    expect(r.margin).toBeLessThan(0);
    const done = 0.5 * 5 * (r.passTime - 0.2) ** 2;
    expect(r.fractionDone).toBeCloseTo(done / r.pathLength, 12);
    expect(r.actual.u).toBeCloseTo(0.4 - done, 12); expect(r.actual.d).toBeCloseTo(1.2, 12);
    expect(r.shortBy).toBeCloseTo(r.pathLength - done, 12);
    expect(r.coverageAtRelease).toBeLessThan(r.coverageSet);
  });
  it('on the goal line there is nothing to recover', () => {
    const r = recovery({ ...base, rule: { kind: 'depth', g: 0 } });
    expect(r.pathLength).toBeCloseTo(0, 12);
    expect(r.timeNeeded).toBe(0);
    expect(r.fractionDone).toBe(1);
    expect(r.coverageAtRelease).toBeCloseTo(r.coverageSet, 12);
  });
  it('a slow pass or a release delay gives the goalkeeper time', () => {
    const slow = recovery({ ...base, passSpeed: 4, rule: { kind: 'depth', g: 1.2 } });
    expect(slow.margin).toBeGreaterThan(0);
    expect(slow.coverageAtRelease).toBeCloseTo(slow.coverageSet, 12);
    const held = recovery({ ...base, releaseDelay: 1, rule: { kind: 'depth', g: 1.2 } });
    expect(held.margin).toBeGreaterThan(0);
  });
  it('arc rule: start and target at the same radius, arc path longer than the chord', () => {
    const arc = recovery({ ...base, path: 'arc', rule: { kind: 'arc', rho: 1.5 } });
    expect(Math.hypot(arc.start.u, arc.start.d)).toBeCloseTo(1.5, 12);
    expect(Math.hypot(arc.target.u, arc.target.d)).toBeCloseTo(1.5, 12);
    const th = Math.atan2(3, 9) + Math.atan2(5, 7);
    expect(arc.pathLength).toBeCloseTo(1.5 * th, 12);
    const chord = recovery({ ...base, path: 'straight', rule: { kind: 'arc', rho: 1.5 } });
    expect(chord.pathLength).toBeCloseTo(2 * 1.5 * Math.sin(th / 2), 12);
    expect(arc.pathLength).toBeGreaterThan(chord.pathLength);
  });
});

describe('the depth trade-off curve', () => {
  it('coverage for P1 rises with depth; after the pass it rises, then falls; the optimum is interior', () => {
    const c = recoveryCurve(base, { max: 3, n: 60 });
    for (let i = 1; i < c.points.length; i++) expect(c.points[i].coverageP1).toBeGreaterThanOrEqual(c.points[i - 1].coverageP1 - 1e-12);
    const first = c.points[0], last = c.points[c.points.length - 1];
    expect(c.optimum.x).toBeGreaterThan(0);
    expect(c.optimum.x).toBeLessThan(3);
    expect(c.optimum.coverageP2).toBeGreaterThan(first.coverageP2);
    expect(c.optimum.coverageP2).toBeGreaterThan(last.coverageP2);
    expect(c.lastOnTime).not.toBeNull();
    expect(c.lastOnTime!.x).toBeGreaterThan(0);                                   // shallow depths are reached in time
    expect(c.lastOnTime!.x).toBeLessThan(3);                                      // deep ones are not
    expect(first.coverageP1).toBeCloseTo(first.coverageP2Set, 1);                 // both shots face a block on the line
  });
  it('with an instant goalkeeper the trade-off disappears', () => {
    const c = recoveryCurve({ ...base, movement: { reaction: 0, accel: 1e6, topSpeed: 1e6 } }, { max: 3, n: 30 });
    for (const p of c.points) expect(p.coverageP2).toBeCloseTo(p.coverageP2Set, 9);
    expect(c.optimum.x).toBeCloseTo(c.points.find((p) => p.coverageP2 >= c.optimum.coverageP2 - 1e-9)!.x, 12);
    for (let i = 1; i < c.points.length; i++) expect(c.points[i].coverageP2).toBeGreaterThanOrEqual(c.points[i - 1].coverageP2 - 1e-9);
  });
  it('a slower goalkeeper has a shallower optimum', () => {
    const quick = recoveryCurve({ ...base, movement: { reaction: 0.1, accel: 8, topSpeed: 4 } }, { max: 3, n: 120 });
    const slow = recoveryCurve({ ...base, movement: { reaction: 0.3, accel: 3, topSpeed: 2 } }, { max: 3, n: 120 });
    expect(slow.optimum.x).toBeLessThan(quick.optimum.x);
  });
  it('arc family sweeps the radius', () => {
    const c = recoveryCurve({ ...base, path: 'arc' }, { family: 'arc', max: 2.5, n: 25 });
    expect(c.family).toBe('arc');
    expect(c.points).toHaveLength(26);
    expect(c.points[25].x).toBeCloseTo(2.5, 12);
  });
});
