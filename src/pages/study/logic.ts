/** Pure logic of the study rooms: recall selection and scheduling, examination scoring, what to read next. */
import type { Course, Lesson, OpenTask, Task } from '../../content/schema.ts';
import { competencyFor } from '../../learning/competency.ts';
import { newCard, review, type Grade, type ReviewState } from '../../learning/srs.ts';
import { kindForFormat, type Evidence, type EvidenceKind, type ExamFormat, type Level } from '../../learning/types.ts';
import type { LessonProgress } from '../../learning/progress.ts';

/* ---------- recall ---------- */
/** Card ids for daily recall: automatic tasks embedded in opened lessons (or in every lesson), in teaching order. */
export function recallPool(lessons: readonly Lesson[], task: (id: string) => Task | undefined, opened: ReadonlySet<string>, includeUnopened: boolean): string[] {
  const out: string[] = [];
  for (const l of lessons) {
    if (!includeUnopened && !opened.has(l.id)) continue;
    for (const b of l.blocks) if (b.type === 'task' && task(b.taskId)?.grading === 'auto' && !out.includes(b.taskId)) out.push(b.taskId);
  }
  return out;
}
/** New cards still allowed today: the daily limit less the cards first seen today. */
export function newAllowance(limit: number, states: readonly (ReviewState & { introduced?: string })[], today: string): number {
  return Math.max(0, limit - states.filter((s) => s.introduced === today).length);
}
export const defaultGrade = (correct: boolean): Grade => (correct ? 2 : 0);
/** A wrong answer cannot be rated Good or Easy. */
export const allowedGrades = (correct: boolean): Grade[] => (correct ? [0, 1, 2, 3] : [0, 1]);
/** The session queue after grading its first card: "Again" sends the card to the back. */
export function advanceQueue(queue: readonly string[], grade: Grade): string[] {
  const [head, ...rest] = queue;
  return head === undefined ? [] : grade === 0 ? [...rest, head] : rest;
}
/**
 * Scheduling an answer given outside a recall session (in a lesson). A first answer creates the card;
 * a due card is reviewed; a correct answer on a card that is not due changes nothing; a wrong one is a lapse.
 */
export function scheduleFromAnswer(state: ReviewState | undefined, id: string, correct: boolean, today: string): ReviewState & { introduced?: string } {
  if (!state) return { ...review(newCard(id, today), defaultGrade(correct), today), introduced: today };
  if (state.due <= today || !correct) return { ...state, ...review(state, defaultGrade(correct), today) };
  return state;
}

/* ---------- written work ---------- */
/** An applied laboratory task (level 4, produced in a laboratory) yields a lab artefact; otherwise the format decides. */
export function evidenceKindFor(t: OpenTask): EvidenceKind {
  return t.lab && t.level >= 4 ? 'lab-artefact' : kindForFormat(t.format, 'rubric');
}
export const LAB_COLLECTION: Record<string, string> = {
  'lab-tactics': 'scenarios', 'lab-3d': 'scenarios', 'lab-analytics': 'analyses', 'lab-drills': 'drills',
  'lab-video': 'video-projects', 'lab-goalie': 'goalie', 'lab-biomechanics': 'biomech',
};

/* ---------- examinations ---------- */
export const examIdFor = (courseId: string, iso: string) => `exam:${courseId}:${iso}`;
export function examItems(c: Course, task: (id: string) => Task | undefined): { auto: Task[]; written: OpenTask[] } {
  const all = c.examTaskIds.map(task).filter((t): t is Task => !!t);
  return { auto: all.filter((t) => t.grading === 'auto'), written: all.filter((t): t is OpenTask => t.kind === 'open') };
}
/** Sittings of a course examination, oldest first. */
export function sittings(courseId: string, ledger: readonly Evidence[]): { examId: string; evidence: Evidence[] }[] {
  const m = new Map<string, Evidence[]>();
  for (const e of ledger) if (e.examId?.startsWith(`exam:${courseId}:`)) m.set(e.examId, [...(m.get(e.examId) ?? []), e]);
  return [...m.keys()].sort().map((examId) => ({ examId, evidence: m.get(examId)! }));
}
export interface ExamSummary {
  items: number; score: number | null;
  byFormat: { format: ExamFormat; items: number; score: number; grader: string }[];
  selfAssessed: number;
}
/** Score of a sitting: the mean over its items (as the course standing computes it), and by format. */
export function summariseSitting(evidence: readonly Evidence[]): ExamSummary {
  const groups = new Map<ExamFormat, Evidence[]>();
  for (const e of evidence) if (e.format) groups.set(e.format, [...(groups.get(e.format) ?? []), e]);
  const mean = (es: readonly Evidence[]) => es.reduce((s, e) => s + e.score, 0) / es.length;
  return {
    items: evidence.length, score: evidence.length ? mean(evidence) : null,
    byFormat: [...groups].map(([format, es]) => ({ format, items: es.length, score: mean(es), grader: [...new Set(es.map((e) => e.grader))].join(', ') })),
    selfAssessed: evidence.filter((e) => e.grader === 'self').length,
  };
}
/** Concepts whose competency level differs between two states of the ledger. */
export function levelChanges(concepts: readonly string[], before: readonly Evidence[], after: readonly Evidence[]): { concept: string; from: Level; to: Level }[] {
  return concepts.map((c) => ({ concept: c, from: competencyFor(c, before).level, to: competencyFor(c, after).level })).filter((x) => x.from !== x.to);
}

/* ---------- lecture hall ---------- */
export const lessonsNotWorked = (c: Course, progress: readonly LessonProgress[]) => c.lessons.filter((id) => !progress.some((p) => p.id === id && p.completedAt));
/** The next lesson to read: the first unfinished lesson of the first open course whose prerequisites are worked through (else of any open course). */
export function nextLesson(courses: readonly Course[], progress: readonly LessonProgress[]): { course: Course; lessonId: string } | null {
  const open = courses.filter((c) => c.status === 'open');
  const complete = (id: string) => { const c = courses.find((x) => x.id === id); return !c || c.status !== 'open' || lessonsNotWorked(c, progress).length === 0; };
  const pick = (list: readonly Course[]) => { for (const c of list) { const left = lessonsNotWorked(c, progress); if (left.length) return { course: c, lessonId: left[0] }; } return null; };
  return pick(open.filter((c) => c.prerequisites.every(complete))) ?? pick(open);
}
