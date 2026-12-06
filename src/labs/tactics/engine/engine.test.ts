import { describe, it, expect } from 'vitest';
import { getRink } from '../../../rink/geometry.ts';
import { controlField, controlShare, DEFAULT_SKATER, firstArrival, timeForDistance, timeToPoint, type Mover } from './control.ts';
import { assessLane, assessOutlets, DEFAULT_PASS, pressureOn, puckTime } from './lanes.ts';
import { adaptScenario, addEntity, addMark, blankScenario, deleteFrame, duplicateFrame, frameTimes, moveEntity, removeEntity, sample, totalDuration, velocities } from './model.ts';

const m = DEFAULT_SKATER;
const still = (id: string, team: 'A' | 'B', x: number, y: number): Mover => ({ id, team, p: { x, y }, v: { x: 0, y: 0 } });

describe('time to intercept', () => {
  it('matches the closed form: accelerate, then cruise', () => {
    const tAcc = m.vmax / m.accel, dAcc = 0.5 * m.accel * tAcc ** 2; // 2 s, 8 m
    expect(timeForDistance(dAcc, 0, m.accel, m.vmax)).toBeCloseTo(tAcc, 9);
    expect(timeForDistance(dAcc + 16, 0, m.accel, m.vmax)).toBeCloseTo(tAcc + 2, 9);
    expect(timeForDistance(2, 0, m.accel, m.vmax)).toBeCloseTo(1, 9); // ½·4·1² = 2
  });
  it('adds reaction time and subtracts reach', () => {
    const t = timeToPoint({ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 2 + m.reach, y: 0 }, m);
    expect(t).toBeCloseTo(m.reaction + 1, 9);
    expect(timeToPoint({ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0.5, y: 0 }, m)).toBe(m.reaction);
  });
  it('rewards skating towards the target and punishes skating away', () => {
    const target = { x: 15, y: 0 }, p = { x: 0, y: 0 };
    const towards = timeToPoint(p, { x: 6, y: 0 }, target, m), rest = timeToPoint(p, { x: 0, y: 0 }, target, m), away = timeToPoint(p, { x: -6, y: 0 }, target, m);
    expect(towards).toBeLessThan(rest);
    expect(away).toBeGreaterThan(rest);
  });
  it('finds the first arrival per team', () => {
    const movers = [still('a1', 'A', 0, 0), still('a2', 'A', 10, 0), still('b1', 'B', 30, 0)];
    expect(firstArrival(movers, 'A', { x: 12, y: 0 }, m).id).toBe('a2');
    expect(firstArrival(movers, 'B', { x: 12, y: 0 }, m).id).toBe('b1');
    expect(firstArrival(movers, 'B', { x: 12, y: 0 }, m).t).toBeGreaterThan(firstArrival(movers, 'A', { x: 12, y: 0 }, m).t);
  });
});

describe('space control', () => {
  it('is 50/50 at equal arrival times and saturates with the margin', () => {
    expect(controlShare(1, 1, 0.45)).toBeCloseTo(0.5);
    expect(controlShare(1, 3, 0.45)).toBeGreaterThan(0.98);
    expect(controlShare(Infinity, 1, 0.45)).toBe(0);
  });
  it('splits a symmetric sheet evenly and gives each team its own end', () => {
    const g = getRink('NHL');
    const f = controlField(g, [still('a', 'A', -15, 0), still('b', 'B', 15, 0)], m, { cell: 2 });
    expect(f.shareA.all).toBeCloseTo(0.5, 2);
    expect(f.shareA.left).toBeGreaterThan(0.9);
    expect(f.shareA.right).toBeLessThan(0.1);
    expect(f.cells.every((c) => Math.abs(c.x) <= g.halfLength && Math.abs(c.y) <= g.halfWidth)).toBe(true);
  });
  it('a numerical advantage in a zone shows as control of that zone', () => {
    const g = getRink('NHL');
    const even = controlField(g, [still('a1', 'A', 18, -5), still('b1', 'B', 18, 5)], m, { cell: 2 });
    const extra = controlField(g, [still('a1', 'A', 18, -5), still('a2', 'A', 22, 6), still('b1', 'B', 18, 5)], m, { cell: 2 });
    expect(extra.shareA.right).toBeGreaterThan(even.shareA.right + 0.1);
  });
});

describe('passing lanes', () => {
  it('computes puck travel time with friction, and a puck that stops short never arrives', () => {
    expect(puckTime(18, { speed: 18, decel: 0, release: 0 })).toBeCloseTo(1);
    const pm = { speed: 10, decel: 2, release: 0 };
    expect(puckTime(16, pm)).toBeCloseTo(2); // 10·2 − ½·2·4 = 16
    expect(puckTime(26, pm)).toBe(Infinity); // stops after 25 m
  });
  it('an empty lane is open; a defender standing in it closes it', () => {
    const from = { x: 0, y: 0 }, r = still('r', 'A', 14, 0);
    const open = assessLane(from, r, [still('d', 'B', 7, 9)], m, DEFAULT_PASS);
    expect(open.verdict).toBe('open');
    const closed = assessLane(from, r, [still('d', 'B', 7, 0.5)], m, DEFAULT_PASS);
    expect(closed.verdict).toBe('closed');
    expect(closed.interceptor).toBe('d');
    expect(closed.at.x).toBeGreaterThan(4);
    expect(closed.at.x).toBeLessThan(10);
  });
  it('a harder pass beats a defender that a soft pass does not', () => {
    const from = { x: 0, y: 0 }, r = still('r', 'A', 16, 0), d = [still('d', 'B', 9, 3.4)];
    const soft = assessLane(from, r, d, m, { ...DEFAULT_PASS, speed: 9 });
    const hard = assessLane(from, r, d, m, { ...DEFAULT_PASS, speed: 28 });
    expect(hard.margin).toBeGreaterThan(soft.margin);
    expect(soft.margin).toBeLessThan(0);
    expect(hard.margin).toBeGreaterThan(0);
  });
  it('ranks outlets and measures pressure on the carrier', () => {
    const carrier = still('c', 'B', 0, 0);
    const movers = [carrier, still('w', 'B', 10, 8), still('x', 'B', 12, 0), still('f1', 'A', 6, 0.3), still('f2', 'A', 3, -6)];
    const out = assessOutlets(carrier, movers, m, DEFAULT_PASS);
    expect(out.map((o) => o.to)).toEqual(['w', 'x']);
    expect(out[1].verdict).toBe('closed');
    expect(pressureOn(carrier, movers, m).by).toBe('f1');
  });
});

describe('scenario model', () => {
  const build = () => {
    let s = blankScenario('scenario', 'NHL');
    s = addEntity(s, { kind: 'player', team: 'A', role: 'F1' }, { x: 0, y: 0 });
    const id = s.entities.at(-1)!.id;
    s = duplicateFrame(s, 0);
    s = moveEntity(s, 1, id, { x: 10, y: 0 });
    return { s, id };
  };
  it('interpolates between keyframes with eased motion', () => {
    const { s, id } = build();
    expect(frameTimes(s)).toEqual([0, 2]);
    expect(totalDuration(s)).toBe(2);
    expect(sample(s, 0).pos[id]).toEqual({ x: 0, y: 0 });
    expect(sample(s, 1).pos[id].x).toBeCloseTo(5);
    expect(sample(s, 2).pos[id].x).toBeCloseTo(10);
    expect(sample(s, 0.5).pos[id].x).toBeLessThan(2.5); // eased: slow away from the mark
    expect(sample(s, 99).pos[id].x).toBeCloseTo(10);
  });
  it('derives velocities from the motion', () => {
    const { s, id } = build();
    expect(velocities(s, 1)[id].x).toBeGreaterThan(5);
    expect(velocities(s, 1)[id].y).toBeCloseTo(0);
  });
  it('carries the puck with its carrier and passes it between carriers', () => {
    let { s, id } = build();
    s = addEntity(s, { kind: 'player', team: 'A', role: 'F2' }, { x: 5, y: 8 });
    const mate = s.entities.at(-1)!.id;
    s = { ...s, frames: s.frames.map((f, i) => ({ ...f, carrier: i === 0 ? id : mate })) };
    const start = sample(s, 0), mid = sample(s, 1), end = sample(s, 2);
    expect(start.carrier).toBe(id);
    expect(Math.hypot(start.pos.puck.x - start.pos[id].x, start.pos.puck.y - start.pos[id].y)).toBeLessThan(1);
    expect(mid.carrier).toBe(null);
    expect(end.carrier).toBe(mate);
    expect(Math.hypot(end.pos.puck.x - end.pos[mate].x, end.pos.puck.y - end.pos[mate].y)).toBeLessThan(1);
  });
  it('edits immutably: marks, frames, entities', () => {
    const { s, id } = build();
    const withMark = addMark(s, 0, { kind: 'pass', from: { x: 0, y: 0 }, to: { x: 5, y: 5 } });
    expect(withMark.frames[0].marks).toHaveLength(1);
    expect(s.frames[0].marks).toHaveLength(0);
    expect(deleteFrame(s, 1).frames).toHaveLength(1);
    expect(deleteFrame(deleteFrame(s, 1), 0).frames).toHaveLength(1);
    const gone = removeEntity({ ...s, frames: s.frames.map((f) => ({ ...f, carrier: id })) }, id);
    expect(gone.entities.find((e) => e.id === id)).toBeUndefined();
    expect(gone.frames[0].carrier).toBe(null);
  });
  it('redraws a scenario on the other rink, landmark to landmark', () => {
    const nhl = getRink('NHL'), iihf = getRink('IIHF');
    let s = blankScenario('scenario', 'NHL');
    s = addEntity(s, { kind: 'player', team: 'A' }, { x: nhl.goalLineX, y: nhl.halfWidth });
    s = addEntity(s, { kind: 'player', team: 'B' }, { x: -nhl.blueLineX, y: 0 });
    const [a, b] = s.entities.slice(-2).map((e) => e.id);
    const t = adaptScenario(s, 'IIHF');
    expect(t.frames[0].pos[a].x).toBeCloseTo(iihf.goalLineX);
    expect(t.frames[0].pos[a].y).toBeCloseTo(iihf.halfWidth);
    expect(t.frames[0].pos[b].x).toBeCloseTo(-iihf.blueLineX);
    expect(adaptScenario(s, 'NHL')).toBe(s);
  });
});
