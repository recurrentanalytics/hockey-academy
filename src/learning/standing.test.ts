import { describe, expect, it } from 'vitest';
import { badges, currentLevel, levelProgress, longestStreak, pathState } from './standing.ts';
import type { Level } from '../content/path.ts';

const L = (id: 1 | 2, ids: string[]): Level => ({ id, title: `L${id}`, goal: '', courses: { game: ids, world: [], depth: [] } });
const done = new Set(['a']);
const open = new Set(['a', 'b', 'c']);
const ex = (id: string) => done.has(id), op = (id: string) => open.has(id);

describe('pathState', () => {
  it('orders preparation, examination, activity and prerequisites', () => {
    expect(pathState({ status: 'in-preparation', prerequisites: [] }, null, ex)).toBe('prep');
    expect(pathState({ status: 'open', prerequisites: ['x'] }, 'examined', ex)).toBe('examined');
    expect(pathState({ status: 'open', prerequisites: ['x'] }, 'in-progress', ex)).toBe('active');
    expect(pathState({ status: 'open', prerequisites: ['x'] }, 'not-started', ex)).toBe('locked');
    expect(pathState({ status: 'open', prerequisites: ['a'] }, 'not-started', ex)).toBe('open');
  });
});

describe('levels', () => {
  const levels = [L(1, ['a', 'z']), L(2, ['b', 'c'])];
  it('counts examined and open courses', () => {
    expect(levelProgress(levels[0], op, ex)).toEqual({ total: 2, open: 1, examined: 1 });
  });
  it('the current level is the first with open work left', () => {
    expect(currentLevel(levels, op, ex).id).toBe(2);
    expect(currentLevel(levels, op, () => true).id).toBe(2);
    expect(currentLevel(levels, op, () => false).id).toBe(1);
  });
});

describe('longestStreak', () => {
  const day = (id: string, full = true) => ({ id, recall: true, play: true, concept: full });
  it('finds the longest run of complete days', () => {
    expect(longestStreak([])).toBe(0);
    expect(longestStreak([day('2026-01-01'), day('2026-01-02'), day('2026-01-04'), day('2026-01-05'), day('2026-01-06')])).toBe(3);
    expect(longestStreak([day('2026-01-01'), day('2026-01-02', false), day('2026-01-03')])).toBe(1);
    expect(longestStreak([day('2026-02-28'), day('2026-03-01')])).toBe(2);
  });
});

describe('badges', () => {
  it('are earned from facts only', () => {
    const b = badges({ lessonsCompleted: 1, examsSat: 0, labArtefacts: 0, writtenWork: 0, longestStreak: 3, levelsComplete: [1] }, { 1: 'Spectator', 2: 'Connoisseur' });
    const earned = b.filter((x) => x.earned).map((x) => x.id);
    expect(earned).toEqual(['first-lesson', 'streak-3', 'level-1']);
    expect(b.find((x) => x.id === 'level-2')?.title).toBe('Connoisseur complete');
  });
});
