import { describe, expect, it } from 'vitest';
import { getRink } from '../../../rink/geometry.ts';
import { bearing, blockEnds, centreLine, DEG, isOnAngle, lateralOffset, mouthAngle, mouthAngleDegRink, offsetAlongGoalLine, onAngleAtDepth, onAngleAtRadius, openings, positionAt, positionFor, topOfCrease } from './angles.ts';
import { creaseOf, mouthOf, toGoalFrame, toRink } from './frame.ts';
import type { Ice, Mouth } from './types.ts';

const M: Mouth = { width: 2, height: 1 };

describe('frame', () => {
  it('rink ↔ goal frame, right-hand goal', () => {
    const g = getRink('IIHF'); // goal line 26 m from centre
    const q = toGoalFrame(g, { x: 20, y: 3 });
    expect(q.d).toBeCloseTo(6, 12); expect(q.u).toBeCloseTo(3, 12);
    const back = toRink(g, q);
    expect(back.x).toBeCloseTo(20, 12); expect(back.y).toBeCloseTo(3, 12);
    const l = toGoalFrame(g, { x: -20, y: 3 }, -1);
    expect(l.d).toBeCloseTo(6, 12); expect(l.u).toBeCloseTo(-3, 12);
  });
});

describe('centre line and mouth angle', () => {
  it('bearing and centre line', () => {
    expect(bearing({ u: 0, d: 10 }, { u: 0, d: 0 })).toBeCloseTo(0, 12);
    expect(bearing({ u: 0, d: 10 }, { u: 10, d: 0 })).toBeCloseTo(Math.PI / 4, 12);
    const c = centreLine({ u: 3, d: 4 });
    expect(c.length).toBeCloseTo(5, 12);
    expect(c.offCentreDeg).toBeCloseTo(Math.atan2(3, 4) * DEG, 12);
    expect(c.dir.u).toBeCloseTo(-0.6, 12); expect(c.dir.d).toBeCloseTo(-0.8, 12);
  });
  it('mouth angle: 2·atan(w/2D) in front; agrees with the rink engine everywhere', () => {
    expect(mouthAngle({ u: 0, d: 10 }, M)).toBeCloseTo(2 * Math.atan(0.1), 12);
    for (const std of ['NHL', 'IIHF'] as const) {
      const g = getRink(std), mouth = mouthOf(g);
      for (const p of [{ x: g.goalLineX - 9, y: 0 }, { x: g.goalLineX - 5, y: 6 }, { x: g.goalLineX - 1, y: -8 }, { x: g.goalLineX - 12, y: -3 }]) {
        expect(mouthAngle(toGoalFrame(g, p), mouth) * DEG).toBeCloseTo(mouthAngleDegRink(g, p), 9);
      }
    }
  });
  it('a sharp angle sees a narrow mouth', () => {
    // same distance (10 m) from the goal centre, dead in front vs 80° off centre
    const front = mouthAngle({ u: 0, d: 10 }, M);
    const a = 80 / DEG, sharp = mouthAngle({ u: 10 * Math.sin(a), d: 10 * Math.cos(a) }, M);
    expect(sharp).toBeLessThan(front * 0.25);
    expect(mouthAngle({ u: 5, d: 0 }, M)).toBe(0); // on the goal line extended
  });
});

describe('positions on the centre line', () => {
  const puck: Ice = { u: 3, d: 9 };
  it('constant depth, arc and offsets', () => {
    const c = onAngleAtDepth(puck, 1.2);
    expect(c.u).toBeCloseTo(0.4, 12); expect(c.d).toBeCloseTo(1.2, 12);
    expect(isOnAngle(puck, c)).toBe(true);
    expect(lateralOffset(puck, c)).toBeCloseTo(0, 12);
    const r = onAngleAtRadius({ u: 3, d: 4 }, 2);
    expect(r.u).toBeCloseTo(1.2, 12); expect(r.d).toBeCloseTo(1.6, 12);
    const off = positionAt(puck, 1.2, 0.3);
    expect(off.u).toBeCloseTo(0.7, 12);
    expect(offsetAlongGoalLine(puck, off)).toBeCloseTo(0.3, 12);
    expect(isOnAngle(puck, off)).toBe(false);
    // perpendicular distance = e · cos(angle off centre) = 0.3 · 9/√90, to the shooter's right
    expect(lateralOffset(puck, off)).toBeCloseTo((0.3 * 9) / Math.sqrt(90), 12);
    expect(lateralOffset({ u: 0, d: 9 }, { u: -0.5, d: 2 })).toBeCloseTo(-0.5, 12);
  });
  it('top of the crease: the arc in front, the straight side at a sharp angle', () => {
    const crease = { halfWidth: 1.2, radius: 1.8 };
    const front = topOfCrease({ u: 0, d: 9 }, crease);
    expect(front.u).toBeCloseTo(0, 12); expect(front.d).toBeCloseTo(1.8, 12);
    const side = topOfCrease({ u: 8, d: 6 }, crease); // direction (0.8, 0.6): reaches u = 1.2 at s = 1.5 < 1.8
    expect(side.u).toBeCloseTo(1.2, 12); expect(side.d).toBeCloseTo(0.9, 12);
    const g = getRink('NHL'), c = creaseOf(g);
    expect(c.radius).toBeCloseTo(g.creaseRadius, 12);
  });
  it('a rule never puts the block behind the goal plane or on top of the puck', () => {
    const near: Ice = { u: 0, d: 1 };
    expect(positionFor({ kind: 'depth', g: 2 }, near, 0.3).d).toBeCloseTo(0.7, 12);
    expect(positionFor({ kind: 'arc', rho: 2 }, near, 0.3).d).toBeCloseTo(0.7, 12);
    expect(positionFor({ kind: 'depth', g: 2 }, { u: 0, d: 0.1 }, 0.3).d).toBe(0);
    expect(positionFor({ kind: 'depth', g: -1 }, puck).d).toBe(0);
    expect(positionFor({ kind: 'fixed', at: { u: 1, d: 1 } }, puck)).toEqual({ u: 1, d: 1 });
    const p = positionFor({ kind: 'depth', g: 1.2, e: 0.3 }, puck);
    expect(p.u).toBeCloseTo(0.7, 12);
  });
});

describe('openings beside the block', () => {
  it('hand case: block displaced towards the right', () => {
    // puck (0, 10); block ends (−0.3, 2) and (0.7, 2) → shadow on the goal line from −0.375 to 0.875 (k = 1.25)
    const o = openings({ u: 0, d: 10 }, [{ u: -0.3, d: 2 }, { u: 0.7, d: 2 }], M);
    expect(o.shadowOnLine[0]).toBeCloseTo(-0.375, 12); expect(o.shadowOnLine[1]).toBeCloseTo(0.875, 12);
    expect(o.openLeftWidth).toBeCloseTo(0.625, 12); expect(o.openRightWidth).toBeCloseTo(0.125, 12);
    expect(o.openLeft).toBeCloseTo(Math.atan(0.1) - Math.atan(0.0375), 12);
    expect(o.openRight).toBeCloseTo(Math.atan(0.1) - Math.atan(0.0875), 12);
    expect(o.openLeft + o.covered + o.openRight).toBeCloseTo(o.mouth, 12);
    expect(o.shortSide).toBeNull();
  });
  it('on angle and square, on the axis: equal openings', () => {
    const puck = { u: 0, d: 10 };
    const o = openings(puck, blockEnds({ u: 0, d: 2 }, puck, 1), M);
    expect(o.openLeft).toBeCloseTo(o.openRight, 12);
    expect(o.openLeftWidth).toBeCloseTo(0.375, 12);
  });
  it('short side and far side', () => {
    const puck = { u: 4, d: 6 }; // to the shooter's… the puck is nearer the right post: short side = right
    const on = openings(puck, blockEnds(onAngleAtDepth(puck, 1.5), puck, 0.8), M);
    expect(on.shortSide).toBe('right');
    expect(on.short).toBeCloseTo(on.openRight, 12); expect(on.far).toBeCloseTo(on.openLeft, 12);
    // moving the block towards the far post opens the short side and closes the far side
    const c = positionAt(puck, 1.5, -0.3);
    const off = openings(puck, blockEnds(c, puck, 0.8), M);
    expect(off.short).toBeGreaterThan(on.short);
    expect(off.far).toBeLessThan(on.far);
    const mirrored = openings({ u: -4, d: 6 }, blockEnds(positionAt({ u: -4, d: 6 }, 1.5, 0.3), { u: -4, d: 6 }, 0.8), M);
    expect(mirrored.shortSide).toBe('left');
    expect(mirrored.short).toBeCloseTo(off.short, 12); expect(mirrored.far).toBeCloseTo(off.far, 12);
  });
  it('a block wider than the wedge leaves nothing', () => {
    const puck = { u: 0, d: 10 };
    const o = openings(puck, blockEnds({ u: 0, d: 5 }, puck, 1.2), M);
    expect(o.openLeft).toBe(0); expect(o.openRight).toBe(0);
    expect(o.covered).toBeCloseTo(o.mouth, 12);
  });
});
