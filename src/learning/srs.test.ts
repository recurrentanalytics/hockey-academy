import { describe, it, expect } from 'vitest';
import { newCard, review, buildQueue, forecast, addDays, isDue } from './srs.ts';

const T = '2026-03-01';
describe('spaced repetition', () => {
  it('grows intervals with successful reviews', () => {
    let s = newCard('c', T);
    const intervals: number[] = [];
    let day = T;
    for (let i = 0; i < 5; i++) { s = review(s, 2, day); intervals.push(s.interval); day = s.due; }
    expect(intervals).toEqual([1, 4, 10, 25, 63]);
    expect(s.reps).toBe(5);
  });
  it('resets on a lapse, lowers ease, and shows the card again today', () => {
    let s = review(review(newCard('c', T), 2, T), 2, addDays(T, 1));
    s = review(s, 0, addDays(T, 5));
    expect(s.reps).toBe(0);
    expect(s.lapses).toBe(1);
    expect(s.ease).toBeCloseTo(2.3);
    expect(isDue(s, addDays(T, 5))).toBe(true);
  });
  it('keeps ease within bounds', () => {
    let s = newCard('c', T);
    for (let i = 0; i < 20; i++) s = review(s, 0, T);
    expect(s.ease).toBe(1.3);
    for (let i = 0; i < 20; i++) s = review(s, 3, T);
    expect(s.ease).toBe(3);
  });
  it('queues due cards before new ones and limits new cards', () => {
    const seen = review(newCard('a', T), 2, T);            // due tomorrow
    const overdue = { ...review(newCard('b', T), 2, T), due: addDays(T, -3) };
    const q = buildQueue(['a', 'b', 'c', 'd', 'e'], [seen, overdue], T, 2);
    expect(q).toEqual(['b', 'c', 'd']);
  });
  it('forecasts the coming days', () => {
    const a = review(newCard('a', T), 2, T), b = review(newCard('b', T), 3, T);
    const f = forecast([a, b], T, 5);
    expect(f[1]).toBe(1);
    expect(f[3]).toBe(1);
  });
});
