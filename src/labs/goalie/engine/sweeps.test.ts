import { describe, expect, it } from 'vitest';
import { getRink } from '../../../rink/geometry.ts';
import { creaseOf, mouthOf } from './frame.ts';
import { coverageMap, coverageUnderRule, coverageVsDepth, coverageVsDistance, mouthAngleVsOffCentre } from './sweeps.ts';
import type { Mouth } from './types.ts';

const M: Mouth = { width: 2, height: 1 };
const sil = { width: 1, height: 0.5 };

describe('sweeps', () => {
  it('coverage vs depth reproduces the hand case and the magnification', () => {
    const pts = coverageVsDepth({ u: 0, d: 10, h: 0 }, sil, M, { gMax: 5, n: 5 });
    expect(pts.map((p) => p.g)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(pts[0].covered).toBeCloseTo(0.25, 12);
    expect(pts[2].covered).toBeCloseTo(0.390625, 12);
    expect(pts[2].magnification).toBeCloseTo(1.25, 12);
    expect(pts[5].covered).toBeCloseTo(1, 12);
    // the sweep stops short of the puck
    const near = coverageVsDepth({ u: 0, d: 2, h: 0 }, sil, M, { gMax: 5, n: 4 });
    expect(near[near.length - 1].g).toBeCloseTo(1.7, 12);
  });
  it('coverage vs distance: constant depth covers less as the shooter comes closer along the axis', () => {
    // block at g = 2: covered = k²·0.5/2 with k = r/(r − 2): r = 10 → 0.390625; r = 6 → 0.5625
    const pts = coverageVsDistance({ offCentreDeg: 0, h: 0, rMin: 6, rMax: 10, n: 4 }, { kind: 'depth', g: 2 }, sil, M);
    expect(pts[0].covered).toBeCloseTo(0.5625, 12);
    expect(pts[4].covered).toBeCloseTo(0.390625, 12);
    expect(pts[4].open).toBeCloseTo(1 - 0.390625, 12);
    expect(pts[4].mouthAngleDeg).toBeCloseTo((2 * Math.atan(0.1) * 180) / Math.PI, 12);
  });
  it('mouth angle falls to zero on the goal line', () => {
    const pts = mouthAngleVsOffCentre(10, M, 9);
    expect(pts[0].mouthAngleDeg).toBeCloseTo((2 * Math.atan(0.1) * 180) / Math.PI, 12);
    for (let i = 1; i < pts.length; i++) expect(pts[i].mouthAngleDeg).toBeLessThan(pts[i - 1].mouthAngleDeg);
    expect(pts[9].mouthAngleDeg).toBeCloseTo(0, 9);
  });
  it('from behind the goal plane nothing is open', () => {
    expect(coverageUnderRule({ u: 3, d: -1, h: 0 }, { kind: 'depth', g: 1 }, sil, M)).toBe(1);
  });
  it('coverage map: cells on the ice of the offensive zone, symmetric about the centre line', () => {
    for (const std of ['NHL', 'IIHF'] as const) {
      const g = getRink(std);
      const map = coverageMap(g, { kind: 'crease', ...creaseOf(g) }, { width: 0.8, height: 1.2 }, { step: 1 });
      expect(map.cells.length).toBeGreaterThan(300);
      for (const c of map.cells) {
        expect(c.x).toBeLessThan(g.goalLineX); expect(c.x).toBeGreaterThan(g.blueLineX);
        expect(c.open).toBeGreaterThanOrEqual(0); expect(c.open).toBeLessThanOrEqual(1);
      }
      const key = (x: number, y: number) => `${x.toFixed(3)},${y.toFixed(3)}`;
      const byKey = new Map(map.cells.map((c) => [key(c.x, c.y), c.open]));
      for (const c of map.cells) expect(byKey.get(key(c.x, -c.y))).toBeCloseTo(c.open, 8);
      expect(map.max).toBeGreaterThan(map.min);
      expect(mouthOf(g).width).toBeCloseTo(g.goalWidth, 12);
    }
  });
  it('a goalkeeper who never moves is beaten from the side they left', () => {
    const g = getRink('NHL');
    const map = coverageMap(g, { kind: 'fixed', at: { u: 0.6, d: 1 } }, { width: 0.8, height: 1.2 }, { step: 2 });
    const mean = (f: (y: number) => boolean) => { const s = map.cells.filter((c) => f(c.y)); return s.reduce((a, c) => a + c.open, 0) / s.length; };
    // standing to the shooter's right (+u = +y): shots from the left side of the ice see more net
    expect(mean((y) => y < -3)).toBeGreaterThan(mean((y) => y > 3));
  });
});
