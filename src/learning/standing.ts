/** The student's standing on the learning path: progress per level, the current level, and badges — all derived from records, never awarded. */
import type { Level } from '../content/path.ts';
import { isComplete, type DayRecord } from './daily.ts';

export type PathState = 'examined' | 'active' | 'open' | 'locked' | 'prep';

/** A course's place on the map. `locked` means open but a prerequisite is not yet examined. */
export function pathState(
  c: { status: string; prerequisites: readonly string[] },
  state: string | null,
  examined: (id: string) => boolean,
): PathState {
  if (c.status !== 'open') return 'prep';
  if (state === 'examined') return 'examined';
  if (state && state !== 'not-started') return 'active';
  return c.prerequisites.every(examined) ? 'open' : 'locked';
}

export interface LevelProgress { examined: number; open: number; total: number }

export function levelProgress(level: Level, isOpen: (id: string) => boolean, examined: (id: string) => boolean): LevelProgress {
  const ids = Object.values(level.courses).flat();
  return { total: ids.length, open: ids.filter(isOpen).length, examined: ids.filter(examined).length };
}

/** The first level with an open course not yet examined; past the last, the last. */
export function currentLevel(levels: readonly Level[], isOpen: (id: string) => boolean, examined: (id: string) => boolean): Level {
  return levels.find((l) => Object.values(l.courses).flat().some((id) => isOpen(id) && !examined(id))) ?? levels[levels.length - 1];
}

/** The longest run of consecutive days with the training complete. */
export function longestStreak(days: readonly DayRecord[]): number {
  const ids = [...new Set(days.filter(isComplete).map((d) => Date.parse(d.id + 'T00:00:00Z') / 86_400_000))].sort((a, b) => a - b);
  let best = 0, run = 0;
  ids.forEach((d, i) => { run = i && d - ids[i - 1] === 1 ? run + 1 : 1; best = Math.max(best, run); });
  return best;
}

export interface Facts { lessonsCompleted: number; examsSat: number; labArtefacts: number; writtenWork: number; longestStreak: number; levelsComplete: number[] }
export interface Badge { id: string; title: string; hint: string; earned: boolean }

export function badges(f: Facts, levelTitles: Record<number, string>): Badge[] {
  return [
    { id: 'first-lesson', title: 'First lesson', hint: 'Complete a lesson.', earned: f.lessonsCompleted >= 1 },
    { id: 'ten-lessons', title: 'Ten lessons', hint: 'Complete ten lessons.', earned: f.lessonsCompleted >= 10 },
    { id: 'first-exam', title: 'First examination', hint: 'Sit a course examination.', earned: f.examsSat >= 1 },
    { id: 'first-written', title: 'First written work', hint: 'Hand in an explanation, analysis or critique.', earned: f.writtenWork >= 1 },
    { id: 'first-lab', title: 'First laboratory artefact', hint: 'Submit a result from a laboratory.', earned: f.labArtefacts >= 1 },
    { id: 'streak-3', title: 'Three days running', hint: 'Finish the daily training three days in a row.', earned: f.longestStreak >= 3 },
    { id: 'streak-7', title: 'A week running', hint: 'Finish the daily training seven days in a row.', earned: f.longestStreak >= 7 },
    ...Object.entries(levelTitles).map(([n, t]) => ({ id: `level-${n}`, title: `${t} complete`, hint: `Sit the examination of every course of level ${n}.`, earned: f.levelsComplete.includes(+n) })),
  ];
}
