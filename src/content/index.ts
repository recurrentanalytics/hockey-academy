/**
 * Content registry. Courses, lessons, tasks and concepts are collected from their folders,
 * so adding a course means adding a folder, never editing a shared index.
 *
 *   src/content/courses/<course-id>/course.ts   → export const course: Course
 *   src/content/courses/<course-id>/lessons.ts  → export const lessons: Lesson[]
 *   src/content/courses/<course-id>/tasks.ts    → export const tasks: Task[]
 *   src/content/atlas/<area>.ts                 → export const concepts: Concept[]
 *   src/content/catalogue.ts                    → courses announced but not yet open
 */
import type { Concept, Course, Lesson, Task } from './schema.ts';
import { CATALOGUE } from './catalogue.ts';

const courseFiles = import.meta.glob('./courses/*/course.ts', { eager: true }) as Record<string, { course: Course }>;
const lessonFiles = import.meta.glob('./courses/*/lessons*.ts', { eager: true }) as Record<string, { lessons: Lesson[] }>;
const taskFiles = import.meta.glob('./courses/*/tasks*.ts', { eager: true }) as Record<string, { tasks: Task[] }>;
const atlasFiles = import.meta.glob('./atlas/*.ts', { eager: true }) as Record<string, { concepts: Concept[] }>;

const open = Object.values(courseFiles).map((m) => m.course).filter(Boolean);
const openIds = new Set(open.map((c) => c.id));

export const COURSES: Course[] = [...open, ...CATALOGUE.filter((c) => !openIds.has(c.id))]
  .sort((a, b) => a.phase - b.phase || a.code.localeCompare(b.code));
export const LESSONS: Lesson[] = Object.values(lessonFiles).flatMap((m) => m.lessons ?? []);
export const TASKS: Task[] = Object.values(taskFiles).flatMap((m) => m.tasks ?? []);
export const CONCEPTS: Concept[] = Object.entries(atlasFiles)
  .filter(([p]) => !p.endsWith('.test.ts'))
  .flatMap(([, m]) => m.concepts ?? [])
  .sort((a, b) => a.name.localeCompare(b.name));

const courseMap = new Map(COURSES.map((c) => [c.id, c]));
const lessonMap = new Map(LESSONS.map((l) => [l.id, l]));
const taskMap = new Map(TASKS.map((t) => [t.id, t]));
const conceptMap = new Map(CONCEPTS.map((c) => [c.id, c]));

export const course = (id: string) => courseMap.get(id);
export const lesson = (id: string) => lessonMap.get(id);
export const task = (id: string) => taskMap.get(id);
export const concept = (id: string) => conceptMap.get(id);

export const lessonsOf = (c: Course): Lesson[] => c.lessons.map((id) => lessonMap.get(id)).filter((l): l is Lesson => !!l);
export const tasksForConcept = (id: string): Task[] => TASKS.filter((t) => t.concepts.includes(id));
export const lessonsForConcept = (id: string): Lesson[] => LESSONS.filter((l) => l.concepts.includes(id));
export const openCourses = (): Course[] => COURSES.filter((c) => c.status === 'open');

/** Concepts that point at `id`, with the relation they hold. */
export function incoming(id: string): { from: Concept; type: Concept['relations'][number]['type'] }[] {
  const out: { from: Concept; type: Concept['relations'][number]['type'] }[] = [];
  for (const c of CONCEPTS) for (const r of c.relations) if (r.to === id) out.push({ from: c, type: r.type });
  return out;
}

/** Tasks a lesson embeds, in order. */
export function tasksInLesson(l: Lesson): Task[] {
  return l.blocks.flatMap((b) => (b.type === 'task' ? [taskMap.get(b.taskId)] : [])).filter((t): t is Task => !!t);
}
/** Automatically graded tasks: the pool for spaced recall. */
export const recallTasks = (): Task[] => TASKS.filter((t) => t.grading === 'auto');
