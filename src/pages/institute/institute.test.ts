import { describe, it, expect } from 'vitest';
import type { Concept, Course, Lesson, Reference, RuleFact, Task } from '../../content/schema.ts';
import type { Evidence } from '../../learning/types.ts';
import { CATALOGUE, COURSE_SUBJECTS, FOUNDATION_COURSE_IDS } from '../../content/catalogue.ts';
import { DEPARTMENTS, PHASES } from '../../content/institution.ts';
import { validateContent } from '../../content/validate.ts';
import { advise, examinerQueue, levelHistory, nearestNext, recentAdvances } from './study.ts';
import { citationIndex, coverageMatrix, deanAudit, filterReferences, pairRules, ruleSubject, unlocks } from './audit.ts';
import { layout, neighbourhood, overview, sideOf } from './graph.ts';
import { emptyPlan, reviewPlan, supervisorPrompt } from './research.ts';
import { inlineTokens, plainText } from './inlineTokens.ts';

const FOUNDATION_PHASE: Record<string, number> = { 'rules-and-rink': 1, 'hockey-knowledge': 1, 'positions-and-structure': 1, 'first-statistics': 1, 'principles-of-play': 3, forechecking: 3, 'watching-the-game': 1, 'history-of-the-game': 1, 'hockey-world-today': 1, 'skating-stride': 2, 'international-hockey': 7, 'womens-hockey': 7, 'skating-edges': 2, 'shooting-mechanics': 2, 'para-ice-hockey': 7, 'equipment-and-materials': 2, 'equipment-evolution': 7, 'stick-and-puck': 2 };
const stub = (id: string): Course => ({ id, code: id, title: id, department: 'studies', phase: FOUNDATION_PHASE[id], status: 'in-preparation', description: '', outcomes: [], prerequisites: [], lessons: [], examTaskIds: [] });

describe('catalogue', () => {
  const all = [...FOUNDATION_COURSE_IDS.map(stub), ...CATALOGUE];
  it('is a coherent announced curriculum', () => {
    // courses leave the catalogue as they open; the curriculum as a whole keeps its size
    expect(all.length).toBeGreaterThanOrEqual(60);
    expect(all.length).toBeLessThanOrEqual(75);
    expect(new Set(CATALOGUE.map((c) => c.id)).size).toBe(CATALOGUE.length);
    expect(new Set(CATALOGUE.map((c) => c.code)).size).toBe(CATALOGUE.length);
    for (const c of CATALOGUE) {
      expect(FOUNDATION_COURSE_IDS).not.toContain(c.id);
      expect(['HST 101', 'HST 110', 'GIA 101', 'HAD 101', 'TAC 301', 'TAC 302']).not.toContain(c.code);
      const d = DEPARTMENTS.find((x) => x.id === c.department)!;
      expect(c.code, c.id).toMatch(new RegExp(`^${d.prefix} ${c.phase}\\d\\d$`));
      expect(c.status).toBe('in-preparation');
      expect(c.lessons).toEqual([]); expect(c.examTaskIds).toEqual([]);
      expect(c.outcomes.length, c.id).toBeGreaterThanOrEqual(3); expect(c.outcomes.length).toBeLessThanOrEqual(4);
      expect(c.description.match(/[.?](\s|$)/g)?.length, c.id).toBe(2);
      expect(c.description, c.id).not.toMatch(/\d/);
    }
  });
  it('passes the content validator (prerequisites exist, none from a later phase)', () => {
    const issues = validateContent({ courses: all, lessons: [], tasks: [], concepts: [], references: [], ruleFacts: [], destinations: [] });
    expect(issues).toEqual([]);
  });
  it('covers every phase and every subject of every department', () => {
    for (const p of PHASES) expect(all.some((c) => c.phase === p.id), `phase ${p.id}`).toBe(true);
    for (const d of DEPARTMENTS) {
      const mine = CATALOGUE.filter((c) => c.department === d.id).map((c) => c.id);
      const foundation = FOUNDATION_COURSE_IDS; // foundation courses are checked by subject string only
      const covered = new Set([...mine, ...foundation].flatMap((id) => COURSE_SUBJECTS[id] ?? []));
      for (const s of d.subjects) expect(covered.has(s), `${d.name}: ${s}`).toBe(true);
    }
    for (const [id, subjects] of Object.entries(COURSE_SUBJECTS)) {
      const c = CATALOGUE.find((x) => x.id === id);
      if (c) for (const s of subjects) expect(DEPARTMENTS.find((d) => d.id === c.department)!.subjects, `${id}: ${s}`).toContain(s);
    }
  });
  it('has the goaltending strand and the research sequence', () => {
    expect(CATALOGUE.filter((c) => /^Goaltending/.test(c.title)).map((c) => c.phase)).toEqual([2, 3, 4]);
    expect(CATALOGUE.filter((c) => c.phase === 8).map((c) => c.id)).toEqual(['research-literature-review', 'research-design', 'research-analysis', 'final-project']);
  });
});

/* fixtures */
const concepts: Concept[] = [
  { id: 'a', name: 'Alpha', department: 'tactics', definition: 'A.', cls: 'C', relations: [{ type: 'prerequisite-of', to: 'b' }, { type: 'counters', to: 'c' }] },
  { id: 'b', name: 'Beta', department: 'tactics', definition: 'B.', cls: 'C', relations: [{ type: 'measured-by', to: 'd' }] },
  { id: 'c', name: 'Gamma', department: 'analytics', definition: 'C.', cls: 'C', relations: [{ type: 'instance-of', to: 'a' }] },
  { id: 'd', name: 'Delta', department: 'analytics', definition: 'D.', cls: 'S', sources: ['ref1'], relations: [] },
  { id: 'e', name: 'Epsilon', department: 'studies', definition: 'E.', cls: 'C', relations: [{ type: 'prerequisite-of', to: 'a' }] },
];
const courses: Course[] = [
  { id: 'c1', code: 'HST 101', title: 'One', department: 'studies', phase: 1, status: 'open', description: '', outcomes: [], prerequisites: [], lessons: ['c1.1', 'c1.2'], examTaskIds: [] },
  { id: 'c2', code: 'TAC 301', title: 'Two', department: 'tactics', phase: 3, status: 'open', description: '', outcomes: [], prerequisites: ['c1'], lessons: ['c2.1'], examTaskIds: [] },
  { id: 'c3', code: 'TAC 401', title: 'Three', department: 'tactics', phase: 4, status: 'in-preparation', description: '', outcomes: [], prerequisites: ['c2'], lessons: [], examTaskIds: [] },
];
const lessons: Lesson[] = [
  { id: 'c1.1', courseId: 'c1', mode: 'lecture', title: 'L1', minutes: 10, summary: '', concepts: ['a'], blocks: [{ type: 'claim', cls: 'R', text: 'x', rules: ['nhl.rink.length'] }, { type: 'claim', cls: 'S', text: 'y', sources: ['ref1'] }, { type: 'positions', question: 'q', positions: [{ label: 'p', argument: 'x', cls: 'H' }, { label: 'q', argument: 'y', cls: 'I' }] }] },
  { id: 'c1.2', courseId: 'c1', mode: 'seminar', title: 'L2', minutes: 10, summary: '', concepts: ['b'], blocks: [] },
  { id: 'c2.1', courseId: 'c2', mode: 'lecture', title: 'L3', minutes: 10, summary: '', concepts: ['c'], blocks: [] },
];
const tasks: Task[] = [
  { id: 't.r', format: 'multiple-choice', concepts: ['a'], level: 1, prompt: '', grading: 'auto', kind: 'choice', choices: ['1', '2', '3'], answer: 0, explanation: 'x' },
  { id: 't.e', format: 'conceptual-explanation', concepts: ['a'], level: 2, prompt: '', grading: 'rubric', kind: 'open', rubric: [], examinerNotes: 'n', sources: ['ref2'] },
  { id: 't.s', format: 'tactical-scenario', concepts: ['a'], level: 3, prompt: '', grading: 'rubric', kind: 'open', rubric: [], examinerNotes: 'n' },
];
const ref = (id: string, o: Partial<Reference> = {}): Reference => ({ id, status: 'verified', type: 'journal-article', authors: ['Haché, Alain'], year: 2010, title: `Title ${id}`, venue: 'Journal', accessLevel: 'abstract', topics: ['skating'], ...o });
const refs = [ref('ref1'), ref('ref2', { year: 1999, accessLevel: 'full-text', authors: ['Smith, Jo'], topics: ['xg'] }), ref('ref3', { accessLevel: 'bibliographic-only', type: 'book' }), ref('gone', { status: 'not_found' })];
const fact = (id: string, o: Partial<RuleFact> = {}): RuleFact => ({ id, kind: 'regulation', league: 'NHL', edition: '2026-27', rule: '1.2', subject: 's', statement: 's', status: 'verified', ...o });
const facts = [fact('nhl.rink.length'), fact('iihf.rink.length', { league: 'IIHF' }), fact('nhl.penalty.match'), fact('diff.rinkSize'), fact('history.nhl1917', { kind: 'history' })];
const ev = (id: string, date: string, o: Partial<Evidence>): Evidence => ({ id, date, kind: 'recall', concepts: ['a'], score: 1, grader: 'automatic', ...o });

describe('standing and advisor', () => {
  const base = { courses, lessons, tasks, concepts, reviews: [], draftTaskIds: [], today: '2026-12-06' };
  it('sends a new student to the first lesson and says nothing else', () => {
    const a = advise({ ...base, progress: [], ledger: [] });
    expect(a.map((x) => x.rule)).toEqual(['begin']);
    expect(a[0].href).toBe('#lecture?lesson=c1.1');
  });
  it('orders recall, unfinished lessons, readiness, examinations and next courses', () => {
    const ledger = [ev('1', '2026-12-01', {}), ev('2', '2026-12-02', {})];
    const a = advise({ ...base, ledger, progress: [{ id: 'c1.1', openedAt: '2026-12-01', completedAt: '2026-12-02' }, { id: 'c1.2', openedAt: '2026-12-03' }],
      reviews: [{ id: 't.r', reps: 1, lapses: 0, ease: 2.5, interval: 1, due: '2026-12-05', last: '2026-12-04' }] });
    expect(a.map((x) => x.rule)).toEqual(['recall', 'resume', 'explain']);
    expect(a[2].href).toBe('#examinations?task=t.e');
    const b = advise({ ...base, ledger, progress: [{ id: 'c1.1', openedAt: 'x', completedAt: 'y' }, { id: 'c1.2', openedAt: 'x', completedAt: 'y' }] });
    expect(b.map((x) => x.rule)).toEqual(['explain', 'examination', 'new-course']);
    expect(b.find((x) => x.rule === 'new-course')!.title).toContain('TAC 301');
  });
  it('derives when a level was reached and what is nearest', () => {
    const ledger = [ev('1', '2026-12-01', {}), ev('2', '2026-12-02', {}), ev('3', '2026-12-03', {}), ev('4', '2026-12-04', { kind: 'explanation', grader: 'self', score: 0.8, taskId: 't.e' })];
    expect(levelHistory('a', ledger.slice(0, 3))).toEqual({ level: 1, advancedAt: '2026-12-02' });
    expect(recentAdvances(concepts, ledger)[0]).toMatchObject({ level: 2, advancedAt: '2026-12-04' });
    const near = nearestNext(concepts, ledger, tasks);
    expect(near).toHaveLength(1);
    expect(near[0]).toMatchObject({ distance: 1 }); expect(near[0].task?.id).toBe('t.s');
    expect(examinerQueue(ledger).map((e) => e.id)).toEqual(['4']);
    expect(examinerQueue([...ledger, ev('5', '2026-12-05', { kind: 'explanation', grader: 'ai-examiner', taskId: 't.e' })])).toEqual([]);
  });
});

describe('dean, curriculum and library', () => {
  it('audits coverage', () => {
    const a = deanAudit({ departments: DEPARTMENTS, courses, lessons, tasks, concepts, references: refs, ruleFacts: facts, courseSubjects: { c2: ['Forechecking systems'], c3: ['Power play'] } });
    const tac = a.subjects.find((s) => s.department.id === 'tactics')!;
    expect(tac.rows.find((r) => r.subject === 'Forechecking systems')!.open).toHaveLength(1);
    expect(tac.rows.find((r) => r.subject === 'Power play')!.announced).toHaveLength(1);
    expect(tac.uncovered).toContain('Backchecking');
    expect(a.conceptsWithoutTasks.map((c) => c.id)).toEqual(['b', 'c', 'd', 'e']);
    expect(a.conceptsWithoutLessons.map((c) => c.id)).toEqual(['d', 'e']);
    expect(a.tasksByFormat['multiple-choice']).toBe(1); expect(a.tasksByFormat['video-analysis']).toBe(0);
    expect(a.claimsByClass).toMatchObject({ R: 1, S: 1, H: 1, I: 1, E: 0 }); expect(a.claimsTotal).toBe(4);
    expect(a.sourcesNeverCited.map((r) => r.id)).toEqual(['ref3']);
    expect(a.unverifiedCited).toEqual([]);
  });
  it('builds the phase by department matrix and unlocks', () => {
    const m = coverageMatrix(courses, [1, 3, 4], ['tactics', 'studies']);
    expect(m.map((row) => row.map((c) => `${c.open.length}/${c.prep.length}`))).toEqual([['0/0', '1/0'], ['1/0', '0/0'], ['0/1', '0/0']]);
    expect(unlocks('c1', courses).map((c) => c.id)).toEqual(['c2']);
  });
  it('finds where a record is cited', () => {
    const idx = citationIndex(lessons, tasks, concepts);
    expect(idx.get('ref1')!.map((u) => `${u.kind}:${u.id}`)).toEqual(['lesson:c1.1', 'concept:d']);
    expect(idx.get('nhl.rink.length')![0].href).toBe('#lecture?lesson=c1.1');
    expect(idx.get('ref2')![0].kind).toBe('task');
  });
  it('filters sources and never returns unverifiable ones', () => {
    expect(filterReferences(refs, {}).map((r) => r.id)).toEqual(['ref1', 'ref2', 'ref3']);
    expect(filterReferences(refs, { q: 'hache title' }).map((r) => r.id)).toEqual(['ref1', 'ref3']);
    expect(filterReferences(refs, { author: 'smith' }).map((r) => r.id)).toEqual(['ref2']);
    expect(filterReferences(refs, { access: 'bibliographic-only' }).map((r) => r.id)).toEqual(['ref3']);
    expect(filterReferences(refs, { yearFrom: 2000, type: 'journal-article' }).map((r) => r.id)).toEqual(['ref1']);
    expect(filterReferences(refs, { topic: 'xg', yearTo: 2000 }).map((r) => r.id)).toEqual(['ref2']);
  });
  it('pairs NHL and IIHF records by suffix', () => {
    expect(pairRules(facts).map((p) => [p.suffix, !!p.nhl, !!p.iihf])).toEqual([['rink.length', true, true], ['penalty.match', true, false]]);
    expect(facts.map(ruleSubject)).toEqual(['Rink and markings', 'Rink and markings', 'Penalties', 'Differences', 'History']);
  });
});

describe('atlas graph', () => {
  it('places neighbours by the meaning of the relation', () => {
    expect(sideOf('prerequisite-of', true)).toBe('right'); expect(sideOf('prerequisite-of', false)).toBe('left');
    const nb = neighbourhood(concepts, 'a', 1);
    expect(Object.fromEntries(nb.nodes.map((n) => [n.id, n.side]))).toEqual({ a: 'centre', b: 'right', c: 'above', e: 'left' });
    expect(nb.edges).toHaveLength(4); // a→b, a→c, c→a, e→a
    const two = neighbourhood(concepts, 'a', 2);
    expect(two.nodes.find((n) => n.id === 'd')).toMatchObject({ depth: 2, side: 'right', parent: 'b' });
  });
  it('lays out deterministically without overlap', () => {
    const many: Concept[] = [{ id: 'x', name: 'X', department: 'tactics', definition: '.', cls: 'C', relations: [] },
      ...Array.from({ length: 12 }, (_, i): Concept => ({ id: `n${i}`, name: `N${i}`, department: 'tactics', definition: '.', cls: 'C', relations: [{ type: (['prerequisite-of', 'counters', 'measured-by', 'instance-of'] as const)[i % 4], to: 'x' }] }))];
    const nb = neighbourhood(many, 'x', 2);
    const a = layout(nb), b = layout(neighbourhood(many, 'x', 2));
    expect(a).toEqual(b);
    for (const p of a.nodes) for (const q of a.nodes) if (p.id < q.id) expect(Math.abs(p.x - q.x) >= a.w || Math.abs(p.y - q.y) >= a.h, `${p.id}/${q.id}`).toBe(true);
    const capped = neighbourhood([many[0], ...Array.from({ length: 9 }, (_, i): Concept => ({ id: `r${i}`, name: 'r', department: 'tactics', definition: '.', cls: 'C', relations: [{ type: 'related-to', to: 'x' }] }))], 'x');
    expect(capped.nodes).toHaveLength(6); expect(capped.hidden).toBe(4);
  });
  it('lays the whole Atlas out in department columns', () => {
    const o = overview(concepts, DEPARTMENTS.map((d) => d.id));
    expect(o.cols).toEqual(['tactics', 'analytics', 'studies']);
    expect(o.nodes.find((n) => n.id === 'b')!.y).toBeGreaterThan(o.nodes.find((n) => n.id === 'a')!.y);
    expect(o.edges).toHaveLength(5);
  });
});

describe('research plan checklist and inline markup', () => {
  it('flags what a plan does not state', () => {
    const p = emptyPlan('p1', '2026-12-06');
    expect(reviewPlan(p, refs).filter((f) => f.status === 'met').map((f) => f.id)).toEqual(['causal']);
    const full = { ...p, question: 'Do controlled entries produce more shot attempts than dump-ins at even strength?', why: 'It bears on how the neutral zone is taught.', literature: ['ref1', 'ref3'],
      method: 'Compare shot attempts per entry between controlled entries and dump-ins.', data: 'Manually tracked entries from 40 games of one season.', threats: 'Selection: better players attempt controlled entries; small sample.', limitations: 'One league and one season; no causal claim.' };
    const flags = reviewPlan(full, refs);
    expect(flags.filter((f) => f.status === 'open')).toEqual([]);
    expect(flags.filter((f) => f.status === 'attention').map((f) => f.id)).toEqual(['literature']);
    expect(reviewPlan({ ...full, question: 'Does carrying the puck in cause more goals?' }, refs).find((f) => f.id === 'causal')!.status).toBe('attention');
    const prompt = supervisorPrompt(full, refs, flags);
    expect(prompt).toContain('[ref3]'); expect(prompt).toContain('bibliographic-only'); expect(prompt).not.toContain('gone');
  });
  it('tokenizes inline markup', () => {
    expect(inlineTokens('An **odd** [[rush|attack]] with `n` and [[gap-control]].').map((t) => t.t)).toEqual(['text', 'bold', 'text', 'concept', 'text', 'code', 'text', 'concept', 'text']);
    expect(plainText('See [[a]] and *this*.', (id) => (id === 'a' ? 'Alpha' : undefined))).toBe('See Alpha and this.');
  });
});
