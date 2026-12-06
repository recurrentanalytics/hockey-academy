/**
 * The study rooms read academic content through this one door, so the renderer and the pages
 * can be exercised with a small specimen set (tests, development) as well as with the registry.
 */
import type { Concept, Course, Lesson, OpenTask, Task } from '../schema.ts';
import { CONCEPTS, COURSES, LESSONS, TASKS } from '../index.ts';

export interface Catalog {
  courses: Course[]; lessons: Lesson[]; tasks: Task[]; concepts: Concept[];
  course(id: string): Course | undefined;
  lesson(id: string): Lesson | undefined;
  task(id: string): Task | undefined;
  concept(id: string): Concept | undefined;
  openCourses(): Course[];
  lessonsOf(c: Course): Lesson[];
  tasksInLesson(l: Lesson): Task[];
  /** the course a task belongs to: by its id prefix, else by the lesson or examination that uses it */
  courseOfTask(taskId: string): Course | undefined;
  /** the first lesson that embeds the task */
  lessonOfTask(taskId: string): Lesson | undefined;
  /** concepts a course teaches, in teaching order */
  conceptsOf(c: Course): string[];
  openTasks(): OpenTask[];
}

export function makeCatalog(courses: Course[], lessons: Lesson[], tasks: Task[], concepts: Concept[]): Catalog {
  const cm = new Map(courses.map((c) => [c.id, c]));
  const lm = new Map(lessons.map((l) => [l.id, l]));
  const tm = new Map(tasks.map((t) => [t.id, t]));
  const km = new Map(concepts.map((c) => [c.id, c]));
  const lessonsOf = (c: Course) => c.lessons.map((id) => lm.get(id)).filter((l): l is Lesson => !!l);
  const embeds = (l: Lesson, taskId: string) => l.blocks.some((b) => b.type === 'task' && b.taskId === taskId);
  const lessonOfTask = (taskId: string) => {
    for (const c of courses) for (const l of lessonsOf(c)) if (embeds(l, taskId)) return l;
    return lessons.find((l) => embeds(l, taskId));
  };
  const byLength = [...courses].sort((a, b) => b.id.length - a.id.length);
  return {
    courses, lessons, tasks, concepts,
    course: (id) => cm.get(id), lesson: (id) => lm.get(id), task: (id) => tm.get(id), concept: (id) => km.get(id),
    openCourses: () => courses.filter((c) => c.status === 'open'),
    lessonsOf,
    tasksInLesson: (l) => l.blocks.flatMap((b) => (b.type === 'task' ? [tm.get(b.taskId)] : [])).filter((t): t is Task => !!t),
    courseOfTask: (taskId) => {
      const byPrefix = byLength.find((c) => taskId.startsWith(`${c.id}.`));
      if (byPrefix) return byPrefix;
      const l = lessonOfTask(taskId);
      if (l) return cm.get(l.courseId);
      return courses.find((c) => c.examTaskIds.includes(taskId) || c.research?.taskId === taskId);
    },
    lessonOfTask,
    conceptsOf: (c) => {
      const out: string[] = [];
      for (const l of lessonsOf(c)) for (const id of l.concepts) if (!out.includes(id)) out.push(id);
      for (const id of c.examTaskIds) for (const k of tm.get(id)?.concepts ?? []) if (!out.includes(k)) out.push(k);
      return out;
    },
    openTasks: () => tasks.filter((t): t is OpenTask => t.kind === 'open'),
  };
}

const active: Catalog = makeCatalog(COURSES, LESSONS, TASKS, CONCEPTS);

export function catalog(): Catalog { return active; }
