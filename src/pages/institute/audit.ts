/** Pure logic for the Curriculum, the Dean's audit and the Research Library. */
import type { Block, Concept, Course, Department, DepartmentId, Lesson, Reference, RuleFact, Task } from '../../content/schema.ts';
import type { EvidenceClass } from '../../ui/index.tsx';
import { EXAM_FORMATS, type ExamFormat } from '../../learning/types.ts';

/* ---------- curriculum ---------- */
export interface Cell { open: Course[]; prep: Course[] }
export function coverageMatrix(courses: readonly Course[], phases: readonly number[], depts: readonly DepartmentId[]): Cell[][] {
  return phases.map((p) => depts.map((d) => {
    const cs = courses.filter((c) => c.phase === p && c.department === d);
    return { open: cs.filter((c) => c.status === 'open'), prep: cs.filter((c) => c.status !== 'open') };
  }));
}
export const unlocks = (id: string, courses: readonly Course[]) => courses.filter((c) => c.prerequisites.includes(id));
export function countBy<T, K extends string>(items: readonly T[], key: (t: T) => K): Partial<Record<K, number>> {
  const out: Partial<Record<K, number>> = {};
  for (const it of items) { const k = key(it); out[k] = (out[k] ?? 0) + 1; }
  return out;
}

/* ---------- citations ---------- */
export interface Use { kind: 'lesson' | 'task' | 'concept'; id: string; label: string; href: string }
function blockIds(b: Block): string[] {
  switch (b.type) {
    case 'claim': case 'table': return [...(b.sources ?? []), ...(b.rules ?? [])];
    case 'quote': return [b.source];
    case 'positions': return b.positions.flatMap((p) => [...(p.sources ?? []), ...(p.rules ?? [])]);
    default: return [];
  }
}
/** Where each source or rule record is cited: record id → the lessons, tasks and concepts that cite it. */
export function citationIndex(lessons: readonly Lesson[], tasks: readonly Task[], concepts: readonly Concept[]): Map<string, Use[]> {
  const m = new Map<string, Use[]>();
  const add = (id: string, u: Use) => { const l = m.get(id) ?? []; if (!l.some((x) => x.kind === u.kind && x.id === u.id)) l.push(u); m.set(id, l); };
  for (const l of lessons) for (const b of l.blocks) for (const id of blockIds(b)) add(id, { kind: 'lesson', id: l.id, label: l.title, href: `#lecture?lesson=${encodeURIComponent(l.id)}` });
  for (const t of tasks) for (const id of [...(t.sources ?? []), ...(t.rules ?? [])]) add(id, { kind: 'task', id: t.id, label: t.id, href: `#examinations?task=${encodeURIComponent(t.id)}` });
  for (const c of concepts) for (const id of [...(c.sources ?? []), ...(c.rules ?? [])]) add(id, { kind: 'concept', id: c.id, label: c.name, href: `#atlas?concept=${encodeURIComponent(c.id)}` });
  return m;
}

/* ---------- library ---------- */
export type Access = 'full-text' | 'abstract' | 'bibliographic-only';
export const ACCESS_LABEL: Record<Access, string> = { 'full-text': 'Full text read', abstract: 'Abstract read', 'bibliographic-only': 'Bibliographic only' };
export const accessOf = (r: Reference): Access => (r.accessLevel === 'full-text' || r.accessLevel === 'abstract' ? r.accessLevel : 'bibliographic-only');
export interface RefFilter { q?: string; author?: string; type?: string; topic?: string; access?: string; status?: string; yearFrom?: number; yearTo?: number }
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
/** Verified and corrected records matching every given criterion. not_found records are never returned. */
export function filterReferences(refs: readonly Reference[], f: RefFilter): Reference[] {
  const words = norm(f.q ?? '').split(/\s+/).filter(Boolean);
  const author = norm(f.author ?? '').trim();
  return refs.filter((r) => {
    if (r.status === 'not_found') return false;
    if (f.status && r.status !== f.status) return false;
    if (f.type && r.type !== f.type) return false;
    if (f.access && accessOf(r) !== f.access) return false;
    if (f.topic && !(r.topics ?? []).includes(f.topic)) return false;
    if (f.yearFrom && (r.year ?? -Infinity) < f.yearFrom) return false;
    if (f.yearTo && (r.year ?? Infinity) > f.yearTo) return false;
    if (author && !(r.authors ?? []).some((a) => norm(a).includes(author))) return false;
    if (!words.length) return true;
    const hay = norm([r.id, r.title, r.venue, r.year, r.finding, ...(r.authors ?? []), ...(r.topics ?? [])].join(' '));
    return words.every((w) => hay.includes(w));
  });
}
const SUBJECT_OF: Record<string, string> = {
  rink: 'Rink and markings', boards: 'Rink and markings', goalLine: 'Rink and markings', blueLine: 'Rink and markings', centreLine: 'Rink and markings',
  neutralZone: 'Rink and markings', crease: 'Rink and markings', goalkeeperRestrictedArea: 'Rink and markings', restrictedArea: 'Rink and markings',
  refereeCrease: 'Rink and markings', benches: 'Rink and markings', faceoff: 'Face-offs', goal: 'Goal, puck and stick', puck: 'Goal, puck and stick', stick: 'Goal, puck and stick',
  team: 'Teams and the game', game: 'Teams and the game', overtime: 'Teams and the game', shootout: 'Teams and the game', points: 'Teams and the game', goalkeeper: 'Teams and the game',
  offside: 'Play', icing: 'Play', handPass: 'Play', highStick: 'Play', tooManyMen: 'Play', penalty: 'Penalties', videoReview: 'Review', coachsChallenge: 'Review',
};
export function ruleSubject(f: RuleFact): string {
  const [head, second] = f.id.split('.');
  if (head === 'diff') return 'Differences';
  if (head === 'history') return 'History';
  return SUBJECT_OF[second] ?? 'Other';
}
export const ruleSuffix = (id: string) => id.slice(id.indexOf('.') + 1);
/** NHL and IIHF records that share an id suffix, side by side, in rulebook order. */
export function pairRules(facts: readonly RuleFact[]): { suffix: string; nhl?: RuleFact; iihf?: RuleFact }[] {
  const out = new Map<string, { suffix: string; nhl?: RuleFact; iihf?: RuleFact }>();
  for (const f of facts) {
    const head = f.id.split('.')[0];
    if (head !== 'nhl' && head !== 'iihf') continue;
    const s = ruleSuffix(f.id);
    const row = out.get(s) ?? { suffix: s };
    row[head] = f; out.set(s, row);
  }
  return [...out.values()];
}

/* ---------- Dean ---------- */
export interface DeanInput {
  departments: readonly Department[]; courses: readonly Course[]; lessons: readonly Lesson[]; tasks: readonly Task[];
  concepts: readonly Concept[]; references: readonly Reference[]; ruleFacts: readonly RuleFact[]; courseSubjects: Record<string, string[]>;
}
export const CLASSES: EvidenceClass[] = ['R', 'F', 'E', 'C', 'S', 'K', 'I', 'H', 'M'];
export function deanAudit(i: DeanInput) {
  const subjects = i.departments.map((department) => {
    const cs = i.courses.filter((c) => c.department === department.id);
    const rows = department.subjects.map((subject) => {
      const on = cs.filter((c) => (i.courseSubjects[c.id] ?? []).includes(subject));
      return { subject, open: on.filter((c) => c.status === 'open'), announced: on.filter((c) => c.status !== 'open') };
    });
    return { department, rows, uncovered: rows.filter((r) => !r.open.length && !r.announced.length).map((r) => r.subject), taught: rows.filter((r) => r.open.length).length };
  });
  const tested = new Set(i.tasks.flatMap((t) => t.concepts));
  const taught = new Set(i.lessons.flatMap((l) => l.concepts));
  const tasksByFormat = Object.fromEntries(EXAM_FORMATS.map((f) => [f, 0])) as Record<ExamFormat, number>;
  for (const t of i.tasks) tasksByFormat[t.format]++;
  const claimsByClass = Object.fromEntries(CLASSES.map((c) => [c, 0])) as Record<EvidenceClass, number>;
  for (const l of i.lessons) for (const b of l.blocks) {
    if (b.type === 'claim') claimsByClass[b.cls]++;
    else if (b.type === 'positions') for (const p of b.positions) claimsByClass[p.cls]++;
    else if ((b.type === 'table' || b.type === 'figure') && b.cls) claimsByClass[b.cls]++;
  }
  const cited = citationIndex(i.lessons, i.tasks, i.concepts);
  const citable = i.references.filter((r) => r.status !== 'not_found');
  return {
    subjects,
    open: i.courses.filter((c) => c.status === 'open').length,
    announced: i.courses.filter((c) => c.status !== 'open').length,
    conceptsWithoutTasks: i.concepts.filter((c) => !tested.has(c.id)),
    conceptsWithoutLessons: i.concepts.filter((c) => !taught.has(c.id)),
    tasksByFormat,
    tasksAuto: i.tasks.filter((t) => t.grading === 'auto').length,
    tasksRubric: i.tasks.filter((t) => t.grading === 'rubric').length,
    claimsByClass,
    claimsTotal: CLASSES.reduce((s, c) => s + claimsByClass[c], 0),
    sourcesCitable: citable.length,
    sourcesNeverCited: citable.filter((r) => !cited.has(r.id)),
    rulesNeverCited: i.ruleFacts.filter((f) => f.status === 'verified' && !cited.has(f.id)),
    unverifiedCited: [...i.references.filter((r) => r.status === 'not_found'), ...i.ruleFacts.filter((f) => f.status !== 'verified')].filter((r) => cited.has(r.id)).map((r) => r.id),
  };
}
export type DeanAudit = ReturnType<typeof deanAudit>;
