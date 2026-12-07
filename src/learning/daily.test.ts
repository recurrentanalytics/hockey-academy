import { describe, expect, it } from 'vitest';
import { conceptPool, hash, isComplete, ofTheDay, streak, STEP_MINUTES, STEPS } from './daily.ts';

describe('daily training', () => {
  it('takes about ten minutes', () => {
    expect(STEPS.reduce((n, s) => n + STEP_MINUTES[s], 0)).toBe(10);
  });
  it('chooses the same item all day and moves on with the date', () => {
    const xs = Array.from({ length: 20 }, (_, i) => `x${i}`);
    expect(ofTheDay(xs, '2026-12-06', 'play')).toBe(ofTheDay(xs, '2026-12-06', 'play'));
    const week = ['01', '02', '03', '04', '05', '06', '07'].map((d) => ofTheDay(xs, `2026-12-${d}`, 'play'));
    expect(new Set(week).size).toBeGreaterThan(3);
    expect(ofTheDay([], '2026-12-06', 'play')).toBeUndefined();
    expect(hash('a')).not.toBe(hash('b'));
  });
  it('draws concepts from lessons read, else from the first course', () => {
    const known = (id: string) => id !== 'ghost';
    expect(conceptPool([], ['b', 'a', 'ghost'], known)).toEqual(['a', 'b']);
    expect(conceptPool([{ concepts: ['z', 'y'] }, { concepts: ['y', 'ghost'] }], ['a'], known)).toEqual(['y', 'z']);
  });
  it('counts a streak back from today, or from yesterday while today is open', () => {
    const full = (id: string) => ({ id, recall: true, play: true, concept: true });
    const days = [full('2026-12-03'), full('2026-12-04'), full('2026-12-05')];
    expect(streak(days, '2026-12-06')).toBe(3);
    expect(streak([...days, full('2026-12-06')], '2026-12-06')).toBe(4);
    expect(streak([...days, { id: '2026-12-06', recall: true }], '2026-12-06')).toBe(3);
    expect(streak(days, '2026-12-08')).toBe(0);
    expect(streak([full('2026-12-01'), full('2026-12-03')], '2026-12-03')).toBe(1);
    expect(isComplete({ id: 'x', recall: true, play: true })).toBe(false);
  });
});
