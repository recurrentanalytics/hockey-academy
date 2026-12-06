import { describe, expect, it } from 'vitest';
import { getRink } from '../../rink/geometry.ts';
import { buildScene, clampPuck, DEFAULT_STATE, reviveState, ruleLabel } from './state.ts';

describe('laboratory state', () => {
  it('default scene: numbers hang together', () => {
    const sc = buildScene(DEFAULT_STATE);
    expect(sc.D).toBe(9);
    expect(sc.gEff).toBeCloseTo(1.2, 12);
    expect(sc.magnification).toBeCloseTo(9 / 7.8, 12);
    expect(sc.keeper.u).toBeCloseTo(0.4, 12);
    expect(sc.eEff).toBeCloseTo(0, 12);
    const o = sc.shadow.open;
    expect(o.left.fraction + o.right.fraction + o.above.fraction + o.under.fraction + sc.shadow.coveredFraction).toBeCloseTo(1, 12);
    expect(sc.openings.shortSide).toBe('right');
    expect(sc.mouthAngleDeg).toBeGreaterThan(0);
    expect(sc.recovery.margin).toBeLessThan(0);
  });
  it('locked on angle ignores offset and yaw; unlocked applies them', () => {
    const locked = buildScene({ ...DEFAULT_STATE, offset: 0.4, yaw: 30 });
    expect(locked.eEff).toBeCloseTo(0, 12); expect(locked.yaw).toBe(0);
    const free = buildScene({ ...DEFAULT_STATE, lock: false, offset: 0.4, yaw: 30 });
    expect(free.eEff).toBeCloseTo(0.4, 12); expect(free.yaw).toBe(30);
    expect(free.shadow.coveredFraction).not.toBeCloseTo(locked.shadow.coveredFraction, 3);
    // the recovery study always starts on angle
    expect(free.recovery.start.u).toBeCloseTo(locked.recovery.start.u, 12);
  });
  it('both standards use their own rulebook mouth', () => {
    const nhl = buildScene(DEFAULT_STATE), iihf = buildScene({ ...DEFAULT_STATE, standard: 'IIHF' });
    expect(nhl.mouth.width).toBeCloseTo(getRink('NHL').goalWidth, 12);
    expect(iihf.mouth.width).toBeCloseTo(1.83, 12);
    expect(iihf.mouth.height).toBeCloseTo(1.22, 12);
  });
  it('clampPuck keeps the puck in front of the goal line and off the boards', () => {
    const g = getRink('NHL');
    expect(clampPuck(g, { u: 0, d: -3 }).d).toBe(0.6);
    expect(clampPuck(g, { u: 99, d: 9 }).u).toBeCloseTo(g.halfWidth - 0.3, 12);
    expect(clampPuck(g, { u: 0, d: 99 }).d).toBeCloseTo(g.goalLineX - g.blueLineX + 2, 12);
    expect(clampPuck(g, { u: 2, d: 5 })).toEqual({ u: 2, d: 5 });
  });
  it('reviveState tolerates damaged records', () => {
    expect(reviveState(null)).toEqual(DEFAULT_STATE);
    const r = reviveState({ depth: 2, standard: 'IIHF', puck: { u: 1, d: 'x' }, preset: 'nonsense', lock: false, topSpeed: NaN });
    expect(r.depth).toBe(2); expect(r.standard).toBe('IIHF'); expect(r.puck).toEqual(DEFAULT_STATE.puck);
    expect(r.preset).toBe('block'); expect(r.lock).toBe(false); expect(r.topSpeed).toBe(DEFAULT_STATE.topSpeed);
  });
  it('rule labels read as sentences', () => {
    expect(ruleLabel(DEFAULT_STATE)).toBe('at depth g = 1.20 m, on angle');
    expect(ruleLabel({ ...DEFAULT_STATE, lock: false, offset: -0.3 })).toContain("shooter's left");
    expect(ruleLabel({ ...DEFAULT_STATE, policy: 'crease' })).toContain('top of the crease');
  });
});
