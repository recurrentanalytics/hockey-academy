import { describe, expect, it } from 'vitest';
import type { Track } from './project.ts';
import { msToKmh, TRACK_ESTIMATE_NOTE, trackSegments, trackStats } from './tracking.ts';

const track = (samples: Track['samples']): Track => ({ id: 't', player: '#9', samples });

describe('manual track estimates', () => {
  it('derives straight-line distance and speed between consecutive samples', () => {
    const segs = trackSegments(track([{ t: 0, x: 0, y: 0 }, { t: 1, x: 3, y: 4 }, { t: 3, x: 3, y: 10 }]));
    expect(segs.map((s) => [s.dt, s.distance, s.speed])).toEqual([[1, 5, 5], [2, 6, 3]]);
  });
  it('sums the path and averages over the time from first to last sample', () => {
    const s = trackStats(track([{ t: 0, x: 0, y: 0 }, { t: 1, x: 3, y: 4 }, { t: 3, x: 3, y: 10 }]));
    expect(s.samples).toBe(3);
    expect(s.pathLength).toBe(11);
    expect(s.duration).toBe(3);
    expect(s.averageSpeed).toBeCloseTo(11 / 3, 10);
    expect(s.peakSegmentSpeed).toBe(5);
  });
  it('orders samples by time before measuring', () => {
    const s = trackStats(track([{ t: 3, x: 3, y: 10 }, { t: 0, x: 0, y: 0 }, { t: 1, x: 3, y: 4 }]));
    expect(s.pathLength).toBe(11);
  });
  it('claims nothing from fewer than two samples', () => {
    expect(trackStats(track([]))).toMatchObject({ samples: 0, pathLength: 0, duration: 0, averageSpeed: null, peakSegmentSpeed: null });
    expect(trackStats(track([{ t: 4, x: 1, y: 1 }]))).toMatchObject({ samples: 1, pathLength: 0, averageSpeed: null });
  });
  it('gives no speed for samples that share a timestamp', () => {
    const s = trackStats(track([{ t: 1, x: 0, y: 0 }, { t: 1, x: 3, y: 4 }]));
    expect(s.segments[0].speed).toBeNull();
    expect(s.averageSpeed).toBeNull();
    expect(s.pathLength).toBe(5);
  });
  it('bounds the path-length error by twice the assumed click error per segment', () => {
    const t = track([{ t: 0, x: 0, y: 0 }, { t: 1, x: 3, y: 4 }, { t: 3, x: 3, y: 10 }]);
    expect(trackStats(t, 1.5).pathLengthBound).toBe(6);
    expect(trackStats(t).pathLengthBound).toBe(0);
    expect(trackStats(t, -2).pathLengthBound).toBe(0);
  });
  it('really is a bound: moving every click by up to e never changes the length by more', () => {
    const base = track([{ t: 0, x: 0, y: 0 }, { t: 1, x: 6, y: 1 }, { t: 2, x: 9, y: 7 }, { t: 3, x: 2, y: 9 }]);
    const e = 1.2;
    const ref = trackStats(base, e);
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let k = 0; k < 500; k++) {
      const moved = track(base.samples.map((s) => { const a = rnd() * Math.PI * 2, r = rnd() * e; return { t: s.t, x: s.x + r * Math.cos(a), y: s.y + r * Math.sin(a) }; }));
      expect(Math.abs(trackStats(moved).pathLength - ref.pathLength)).toBeLessThanOrEqual(ref.pathLengthBound + 1e-9);
    }
  });
  it('converts units and labels itself as an estimate', () => {
    expect(msToKmh(10)).toBe(36);
    expect(TRACK_ESTIMATE_NOTE).toMatch(/manual clicks/);
    expect(TRACK_ESTIMATE_NOTE).toMatch(/not measurements/);
  });
});
