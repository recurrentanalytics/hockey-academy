import { describe, it, expect } from 'vitest';
import { moveTime, reactionBudget } from './reaction.ts';

describe('reaction budget', () => {
  const inp = { distance: 12, speed: 30, reactionTime: 0.2, lateral: 0.4, accel: 20 };

  it('adds reaction and movement time and compares with the flight time', () => {
    const r = reactionBudget(inp);
    expect(r.flightTime).toBeCloseTo(0.4, 12);
    expect(r.moveTime).toBeCloseTo(Math.sqrt(0.04), 12); // 0.2 s
    expect(r.budget).toBeCloseTo(0.4, 12);
    expect(r.margin).toBeCloseTo(0, 12);
  });

  it('the margin is zero exactly at the threshold distance, positive beyond, negative inside', () => {
    const d = reactionBudget(inp).thresholdDistance;
    expect(reactionBudget({ ...inp, distance: d }).margin).toBeCloseTo(0, 12);
    expect(reactionBudget({ ...inp, distance: d + 1 }).margin).toBeGreaterThan(0);
    expect(reactionBudget({ ...inp, distance: d - 1 }).margin).toBeLessThan(0);
  });

  it('reachable distance equals the required distance when the margin is zero', () => {
    const r = reactionBudget(inp);
    expect(r.reachable).toBeCloseTo(inp.lateral, 12);
    expect(reactionBudget({ ...inp, speed: r.maxSpeed }).margin).toBeCloseTo(0, 12);
  });

  it('nothing is reachable when the puck arrives within the reaction time', () => {
    const r = reactionBudget({ ...inp, distance: 3 }); // 0.1 s of flight
    expect(r.reachable).toBe(0);
    expect(r.latestStart).toBeLessThan(0);
  });

  it('limiting cases: no distance to cover, infinite acceleration, no acceleration', () => {
    expect(moveTime(0, 10)).toBe(0);
    expect(reactionBudget({ ...inp, lateral: 0 }).budget).toBe(inp.reactionTime);
    expect(moveTime(0.5, 1e12)).toBeLessThan(1e-5);
    expect(moveTime(0.5, 0)).toBe(Infinity);
  });

  it('scales as the model says: four times the distance to cover doubles the movement time', () => {
    expect(moveTime(1.6, 20) / moveTime(0.4, 20)).toBeCloseTo(2, 12);
  });
});
