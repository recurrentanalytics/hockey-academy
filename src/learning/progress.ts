/** Study progress: which lessons were worked through, and course standing derived from it and the ledger. */
import { records, useCollection } from '../records/store.ts';
import type { Course } from '../content/schema.ts';
import type { Evidence } from './types.ts';

export interface LessonProgress { id: string /* lesson id */; openedAt: string; completedAt?: string; lastBlock?: number }

export function useProgress(): LessonProgress[] { return useCollection<LessonProgress>('progress'); }

export function markLessonOpened(lessonId: string) {
  const cur = records().get<LessonProgress>('progress', lessonId);
  if (cur) return Promise.resolve(cur);
  return records().save<LessonProgress>('progress', { id: lessonId, openedAt: new Date().toISOString() });
}
export function markLessonCompleted(lessonId: string) {
  const cur = records().get<LessonProgress>('progress', lessonId);
  return records().save<LessonProgress>('progress', { id: lessonId, openedAt: cur?.openedAt ?? new Date().toISOString(), completedAt: new Date().toISOString() });
}

export interface CourseStanding {
  lessonsDone: number; lessonsTotal: number;
  examTaken: boolean; examScore: number | null;
  state: 'not-started' | 'in-progress' | 'lessons-complete' | 'examined';
}
/** Examination evidence carries `examId = "exam:<courseId>:<timestamp>"`. The most recent sitting counts. */
export function courseStanding(c: Course, progress: readonly LessonProgress[], ledger: readonly Evidence[]): CourseStanding {
  const done = c.lessons.filter((id) => progress.some((p) => p.id === id && p.completedAt)).length;
  const started = c.lessons.some((id) => progress.some((p) => p.id === id));
  const sittings = new Map<string, Evidence[]>();
  for (const e of ledger) if (e.examId?.startsWith(`exam:${c.id}:`)) sittings.set(e.examId, [...(sittings.get(e.examId) ?? []), e]);
  const last = [...sittings.keys()].sort().pop();
  const ev = last ? sittings.get(last)! : [];
  const examScore = ev.length ? ev.reduce((s, e) => s + e.score, 0) / ev.length : null;
  const state = ev.length ? 'examined' : done === c.lessons.length && c.lessons.length > 0 ? 'lessons-complete' : started ? 'in-progress' : 'not-started';
  return { lessonsDone: done, lessonsTotal: c.lessons.length, examTaken: ev.length > 0, examScore, state };
}
