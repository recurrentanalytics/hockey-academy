import { describe, it, expect } from 'vitest';
import { frameTimes, keyVelocity, sample, totalDuration, velocities, type Scenario } from './model.ts';
import { LIBRARY } from './library.ts';

/** A skater on a straight line, an L-turn, and a reversal; a cone that moves. */
function scenario(path: [number, number][], durations: number[]): Scenario {
  return {
    id: 't', kind: 'scenario', title: 't', family: 't', standard: 'NHL', view: 'full', attackA: 1,
    summary: '', principles: [], vulnerabilities: [], questions: [], notes: '', origin: 'student',
    entities: [{ id: 'P', kind: 'player', team: 'A', role: 'F1' }, { id: 'K', kind: 'cone' }],
    frames: path.map(([x, y], i) => ({
      id: `f${i}`, duration: durations[i] ?? 1, pos: { P: { x, y }, K: { x: i, y: 0 } }, carrier: null, marks: [], title: '', note: '',
    })),
  };
}
const speed = (s: Scenario, t: number) => { const v = velocities(s, t, 0.01).P; return Math.hypot(v.x, v.y); };

describe('continuous motion through keyframes', () => {
  it('passes exactly through every keyframe of every library scenario', () => {
    for (const s of LIBRARY) {
      frameTimes(s).forEach((t, k) => {
        const p = sample(s, t).pos;
        for (const e of s.entities) {
          const want = s.frames[k].pos[e.id];
          if (e.kind !== 'player' || !want) continue;
          expect(Math.hypot(p[e.id].x - want.x, p[e.id].y - want.y), `${s.id} ${e.id} frame ${k}`).toBeLessThan(1e-9);
        }
      });
    }
  });

  it('starts and ends at rest', () => {
    const s = scenario([[0, 0], [5, 0], [10, 0]], [0, 1, 1]);
    expect(speed(s, 0.001)).toBeLessThan(0.2);
    expect(speed(s, totalDuration(s) - 0.001)).toBeLessThan(0.2);
  });

  it('keeps skating through a keyframe on a straight line, with continuous velocity', () => {
    const s = scenario([[0, 0], [5, 0], [10, 0]], [0, 1, 1]);
    const before = speed(s, 0.98), at = speed(s, 1), after = speed(s, 1.02);
    expect(at).toBeGreaterThan(4);                        // not a stop
    expect(Math.abs(before - after)).toBeLessThan(0.3);    // no jolt
  });

  it('stops to turn back, and stops where it stands still', () => {
    expect(keyVelocity(scenario([[0, 0], [5, 0], [1, 0]], [0, 1, 1]), 'P', 1)).toEqual({ x: 0, y: 0 });
    expect(keyVelocity(scenario([[0, 0], [5, 0], [5, 0], [9, 0]], [0, 1, 1, 1]), 'P', 1)).toEqual({ x: 0, y: 0 });
  });

  it('does not overshoot a keyframe when one segment is much faster than the next', () => {
    const s = scenario([[0, 0], [20, 0], [21, 0]], [0, 1, 1]);
    for (let t = 0; t <= 2; t += 0.01) {
      const x = sample(s, t).pos.P.x;
      expect(x).toBeGreaterThanOrEqual(-1e-9);
      expect(x).toBeLessThanOrEqual(21 + 1e-9);
      if (t > 1) expect(x).toBeGreaterThanOrEqual(20 - 1e-9);
    }
  });

  it('bends smoothly through a gentle turn', () => {
    const s = scenario([[0, 0], [5, 0], [9, 3]], [0, 1, 1]);
    const v = keyVelocity(s, 'P', 1);
    expect(v.x).toBeGreaterThan(0); expect(v.y).toBeGreaterThan(0);
  });

  it('props still start and stop within each step', () => {
    const s = scenario([[0, 0], [5, 0], [10, 0]], [0, 1, 1]);
    expect(sample(s, 1).pos.K.x).toBeCloseTo(1, 9);
    expect(sample(s, 0.5).pos.K.x).toBeCloseTo(0.5, 9);
  });
});
