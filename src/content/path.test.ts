import { describe, expect, it } from 'vitest';
import { COURSES } from './index.ts';
import { LEVELS, PATH_ORDER, placeOf } from './path.ts';

describe('learning path', () => {
  it('places every course exactly once and names no unknown course', () => {
    const ids = COURSES.map((c) => c.id).sort();
    expect([...PATH_ORDER].sort()).toEqual(ids);
    expect(new Set(PATH_ORDER).size).toBe(PATH_ORDER.length);
  });
  it('never places a course before one of its prerequisites', () => {
    const pos = new Map(PATH_ORDER.map((id, i) => [id, i]));
    const late = COURSES.flatMap((c) => c.prerequisites.filter((p) => (pos.get(p) ?? -1) > pos.get(c.id)!).map((p) => `${c.id} before ${p}`));
    expect(late).toEqual([]);
  });
  it('never puts a prerequisite in a later level', () => {
    const bad = COURSES.flatMap((c) => c.prerequisites.filter((p) => placeOf(p)!.level.id > placeOf(c.id)!.level.id).map((p) => `${c.id} needs ${p}`));
    expect(bad).toEqual([]);
  });
  it('has four levels', () => { expect(LEVELS.map((l) => l.id)).toEqual([1, 2, 3, 4]); });
});
