/** Pure logic for the student's standing and the Academic Advisor. No React, no storage. */
import type { Concept, Course, Lesson, Task } from '../../content/schema.ts';
import type { Evidence, Level } from '../../learning/types.ts';
import { kindForFormat } from '../../learning/types.ts';
import { competencyFor, RULES, type ConceptCompetency } from '../../learning/competency.ts';
import { courseStanding, type CourseStanding, type LessonProgress } from '../../learning/progress.ts';
import { isDue, type ReviewState } from '../../learning/srs.ts';

export function byConcept(ledger: readonly Evidence[]): Map<string, Evidence[]> {
  const m = new Map<string, Evidence[]>();
  for (const e of ledger) for (const c of e.concepts) { const l = m.get(c); if (l) l.push(e); else m.set(c, [e]); }
  return m;
}

export interface CourseRow { course: Course; standing: CourseStanding; next: Lesson | null }
/** Open courses the student has begun and not yet been examined in. */
export function coursesInProgress(courses: readonly Course[], lessons: readonly Lesson[], progress: readonly LessonProgress[], ledger: readonly Evidence[]): CourseRow[] {
  const lm = new Map(lessons.map((l) => [l.id, l]));
  const done = new Set(progress.filter((p) => p.completedAt).map((p) => p.id));
  return courses.filter((c) => c.status === 'open').map((course) => {
    const standing = courseStanding(course, progress, ledger);
    const nextId = course.lessons.find((id) => !done.has(id));
    return { course, standing, next: nextId ? lm.get(nextId) ?? null : null };
  }).filter((r) => r.standing.state === 'in-progress' || r.standing.state === 'lessons-complete');
}

/** The level a concept holds and the date of the evidence that last raised it (replaying the ledger). */
export function levelHistory(concept: string, evidence: readonly Evidence[]): { level: Level; advancedAt: string | null } {
  const ev = evidence.filter((e) => e.concepts.includes(concept)).sort((a, b) => a.date.localeCompare(b.date));
  let level: Level = 0, advancedAt: string | null = null;
  for (let i = 0; i < ev.length; i++) {
    const l = competencyFor(concept, ev.slice(0, i + 1)).level;
    if (l > level) advancedAt = ev[i].date;
    level = l;
  }
  return { level, advancedAt };
}
export function recentAdvances(concepts: readonly Concept[], ledger: readonly Evidence[], n = 5) {
  const g = byConcept(ledger);
  return concepts.map((c) => ({ concept: c, ...levelHistory(c.id, g.get(c.id) ?? []) }))
    .filter((r) => r.advancedAt && r.level > 0)
    .sort((a, b) => b.advancedAt!.localeCompare(a.advancedAt!) || a.concept.name.localeCompare(b.concept.name)).slice(0, n);
}

const NEED: Record<number, Evidence['kind'][]> = { 1: ['explanation'], 2: ['analysis'], 3: ['lab-artefact'], 4: ['critique', 'research-paper'] };
/** An open task that can supply the evidence the concept needs next. */
export function taskForNext(conceptId: string, level: number, tasks: readonly Task[]): Task | undefined {
  const kinds = NEED[level];
  if (!kinds) return undefined;
  return tasks.find((t) => t.kind === 'open' && t.concepts.includes(conceptId)
    && (level === 3 ? !!t.lab : kinds.includes(kindForFormat(t.format, 'rubric'))));
}
export interface Near { concept: Concept; comp: ConceptCompetency; distance: 0 | 1 | 2; reason: string; task?: Task }
/** Concepts the student has touched, ordered by how little separates them from the next level. */
export function nearestNext(concepts: readonly Concept[], ledger: readonly Evidence[], tasks: readonly Task[], n = 5): Near[] {
  const g = byConcept(ledger);
  const out: Near[] = [];
  for (const concept of concepts) {
    const ev = g.get(concept.id);
    if (!ev?.length) continue;
    const comp = competencyFor(concept.id, ev);
    if (comp.level >= 5) continue;
    if (comp.level === 0) {
      const missing = Math.max(0, RULES.recallItems - comp.recall.items);
      out.push({ concept, comp, distance: missing <= 1 ? 1 : 2, reason: `${comp.recall.items} of ${RULES.recallItems} recall items answered${comp.recall.accuracy !== null ? `, recent accuracy ${Math.round(comp.recall.accuracy * 100)} %` : ''}.` });
      continue;
    }
    const task = taskForNext(concept.id, comp.level, tasks);
    const waiting = ev.some((e) => NEED[comp.level].includes(e.kind) && e.grader === 'self' && e.score >= RULES.pass);
    if (comp.level >= 3 && waiting) out.push({ concept, comp, distance: 0, reason: 'Work is filed and self-assessed; it counts once an Examiner has graded it.', task });
    else if (task) out.push({ concept, comp, distance: 1, reason: comp.next, task });
    else out.push({ concept, comp, distance: 2, reason: `${comp.next} No open task offers this yet.` });
  }
  return out.sort((a, b) => a.distance - b.distance || b.comp.level - a.comp.level
    || (b.comp.lastActivity ?? '').localeCompare(a.comp.lastActivity ?? '') || a.concept.name.localeCompare(b.concept.name)).slice(0, n);
}

/** Self-assessed written work or artefacts that no Examiner has graded since. */
export function examinerQueue(ledger: readonly Evidence[]): Evidence[] {
  const graded = new Set(ledger.filter((e) => e.grader === 'ai-examiner' && e.taskId).map((e) => e.taskId));
  const latest = new Map<string, Evidence>();
  for (const e of ledger) {
    if (e.grader !== 'self' || e.kind === 'recall') continue;
    if (e.taskId && graded.has(e.taskId)) continue;
    const k = e.taskId ?? e.id;
    const cur = latest.get(k);
    if (!cur || cur.date < e.date) latest.set(k, e);
  }
  return [...latest.values()].sort((a, b) => b.date.localeCompare(a.date));
}

/* ---------- Academic Advisor ---------- */
export const ADVISOR_RULES = [
  { id: 'begin', name: 'Begin', statement: 'With no records, begin with the first open course that has no prerequisites.' },
  { id: 'recall', name: 'Recall due', statement: 'Recall cards whose review date has arrived come before new material.' },
  { id: 'resume', name: 'Finish what is open', statement: 'A lesson opened but not completed is finished before another is begun.' },
  { id: 'next-lesson', name: 'Next lesson', statement: 'In a course in progress, the next lesson in teaching order follows.' },
  { id: 'draft', name: 'Drafts', statement: 'A written task with a saved draft is brought to submission.' },
  { id: 'explain', name: 'From terminology to explanation', statement: 'A concept at level 1 with an open explanation task available is ready for that task.' },
  { id: 'analyse', name: 'From explanation to analysis', statement: 'A concept at level 2 with an open analysis task available is ready for that task.' },
  { id: 'examination', name: 'Examination', statement: 'A course whose lessons are all complete and which has not been examined is ready for its examination.' },
  { id: 'new-course', name: 'Next course', statement: 'An open course not yet begun is recommended when the lessons of all its prerequisites are complete.' },
  { id: 'weak-recall', name: 'Weak recall', statement: 'A concept whose recent recall accuracy is below 70 % sends the student back to the lesson that teaches it.' },
  { id: 'examiner', name: 'Unexamined work', statement: 'Self-assessed work that no Examiner has graded is listed for re-grading.' },
] as const;
export type AdvisorRule = (typeof ADVISOR_RULES)[number]['id'];
export interface Advice { rule: AdvisorRule; title: string; reason: string; href: string; action: string }
export interface AdvisorInput {
  courses: readonly Course[]; lessons: readonly Lesson[]; tasks: readonly Task[]; concepts: readonly Concept[];
  progress: readonly LessonProgress[]; ledger: readonly Evidence[]; reviews: readonly ReviewState[];
  draftTaskIds: readonly string[]; today: string;
}

export function advise(i: AdvisorInput): Advice[] {
  const out: Advice[] = [];
  const open = i.courses.filter((c) => c.status === 'open');
  const lm = new Map(i.lessons.map((l) => [l.id, l]));
  const cm = new Map(i.courses.map((c) => [c.id, c]));
  const tm = new Map(i.tasks.map((t) => [t.id, t]));
  const done = new Set(i.progress.filter((p) => p.completedAt).map((p) => p.id));
  const opened = new Set(i.progress.map((p) => p.id));
  const lessonHref = (id: string) => `#lecture?lesson=${encodeURIComponent(id)}`;
  const taskHref = (id: string) => `#examinations?task=${encodeURIComponent(id)}`;
  const label = (c: Course) => `${c.code} ${c.title}`;

  if (!i.progress.length && !i.ledger.length) {
    const first = open.find((c) => c.id === 'rules-and-rink') ?? open.find((c) => !c.prerequisites.length) ?? open[0];
    const l = first && lm.get(first.lessons[0]);
    if (first && l) out.push({ rule: 'begin', title: `Begin ${label(first)}`, reason: 'There are no records yet. This course has no prerequisites.', href: lessonHref(l.id), action: `Open “${l.title}”` });
    return out;
  }
  const due = i.reviews.filter((s) => tm.has(s.id) && isDue(s, i.today)).length;
  if (due) out.push({ rule: 'recall', title: `${due} recall ${due === 1 ? 'card is' : 'cards are'} due`, reason: 'Their review date has arrived; delay lengthens nothing but the forgetting.', href: '#examinations?tab=recall', action: 'Start recall' });

  for (const p of [...i.progress].filter((p) => !p.completedAt && lm.has(p.id)).sort((a, b) => b.openedAt.localeCompare(a.openedAt)).slice(0, 3)) {
    const l = lm.get(p.id)!; const c = cm.get(l.courseId);
    out.push({ rule: 'resume', title: `Finish “${l.title}”`, reason: `Opened on ${p.openedAt.slice(0, 10)} and not completed${c ? ` (${c.code})` : ''}.`, href: lessonHref(l.id), action: 'Resume lesson' });
  }
  for (const c of open) {
    const st = courseStanding(c, i.progress, i.ledger);
    if (st.state === 'in-progress' && !c.lessons.some((id) => opened.has(id) && !done.has(id))) {
      const l = lm.get(c.lessons.find((id) => !done.has(id)) ?? '');
      if (l) out.push({ rule: 'next-lesson', title: `Continue ${label(c)}`, reason: `${st.lessonsDone} of ${st.lessonsTotal} lessons complete.`, href: lessonHref(l.id), action: `Open “${l.title}”` });
    }
  }
  for (const id of i.draftTaskIds) {
    const t = tm.get(id);
    if (t) out.push({ rule: 'draft', title: 'Complete a written task in draft', reason: `A draft is saved for ${id}.`, href: taskHref(id), action: 'Open draft' });
  }
  const g = byConcept(i.ledger);
  const drafts = new Set(i.draftTaskIds);
  const ready: Record<'explain' | 'analyse', Advice[]> = { explain: [], analyse: [] };
  const weak: Advice[] = [];
  for (const c of i.concepts) {
    const ev = g.get(c.id);
    if (!ev) continue;
    const comp = competencyFor(c.id, ev);
    if (comp.level === 1 || comp.level === 2) {
      const t = taskForNext(c.id, comp.level, i.tasks);
      if (t && !drafts.has(t.id)) ready[comp.level === 1 ? 'explain' : 'analyse'].push({
        rule: comp.level === 1 ? 'explain' : 'analyse', title: `${c.name}: ${comp.level === 1 ? 'explain it in writing' : 'analyse with it'}`,
        reason: `Level ${comp.level} is held; ${comp.level === 1 ? 'a written explanation' : 'a graded analysis'} is the evidence for level ${comp.level + 1}.`, href: taskHref(t.id), action: 'Open task',
      });
    }
    if (comp.recall.items >= RULES.recallItems && (comp.recall.accuracy ?? 1) < RULES.recallAccuracy) {
      const l = i.lessons.find((x) => x.concepts.includes(c.id));
      if (l) weak.push({ rule: 'weak-recall', title: `Revisit ${c.name}`, reason: `Recent recall accuracy is ${Math.round((comp.recall.accuracy ?? 0) * 100)} %.`, href: lessonHref(l.id), action: `Re-read “${l.title}”` });
    }
  }
  out.push(...ready.explain.slice(0, 3), ...ready.analyse.slice(0, 3));
  for (const c of open) {
    const st = courseStanding(c, i.progress, i.ledger);
    if (st.state === 'lessons-complete') out.push({ rule: 'examination', title: `Sit the examination in ${label(c)}`, reason: `All ${st.lessonsTotal} lessons are complete and the course has not been examined.`, href: `#examinations?course=${encodeURIComponent(c.id)}`, action: 'Go to the Examination Office' });
  }
  for (const c of open) {
    if (c.lessons.some((id) => opened.has(id)) || !c.lessons.length) continue;
    const met = c.prerequisites.every((p) => { const pc = cm.get(p); return !!pc && pc.lessons.length > 0 && pc.lessons.every((id) => done.has(id)); });
    const l = lm.get(c.lessons[0]);
    if (met && l) out.push({ rule: 'new-course', title: `Begin ${label(c)}`, reason: c.prerequisites.length ? `Prerequisites complete: ${c.prerequisites.map((p) => cm.get(p)?.code ?? p).join(', ')}.` : 'The course has no prerequisites.', href: lessonHref(l.id), action: `Open “${l.title}”` });
  }
  out.push(...weak.slice(0, 3));
  const q = examinerQueue(i.ledger).length;
  if (q) out.push({ rule: 'examiner', title: `${q} self-assessed ${q === 1 ? 'piece' : 'pieces'} of work`, reason: 'Self-assessment counts to level 3 at most and is marked as such on the transcript.', href: '#faculty?desk=examiner', action: 'See the Examiner’s queue' });
  return out;
}
