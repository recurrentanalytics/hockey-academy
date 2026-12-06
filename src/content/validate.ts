/**
 * Integrity rules for academic content. The test suite fails on any issue, so a claim
 * without its source, a rule without its number or a task without a rubric cannot ship.
 */
import type { Block, Concept, Course, Lesson, Reference, RuleFact, Task } from './schema.ts';

export interface ContentSet {
  courses: Course[]; lessons: Lesson[]; tasks: Task[]; concepts: Concept[];
  references: Reference[]; ruleFacts: RuleFact[]; destinations: string[];
  /** figure scenarios that exist in the tactical library */
  scenarioIds?: string[];
}
export interface Issue { where: string; problem: string }

const NEEDS_SOURCE = new Set(['E', 'S', 'K']);

export function validateContent(set: ContentSet): Issue[] {
  const issues: Issue[] = [];
  const bad = (where: string, problem: string) => issues.push({ where, problem });

  const refs = new Map(set.references.map((r) => [r.id, r]));
  const facts = new Map(set.ruleFacts.map((f) => [f.id, f]));
  const concepts = new Map(set.concepts.map((c) => [c.id, c]));
  const lessons = new Map(set.lessons.map((l) => [l.id, l]));
  const tasks = new Map(set.tasks.map((t) => [t.id, t]));
  const courses = new Map(set.courses.map((c) => [c.id, c]));

  const dup = (kind: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) { if (seen.has(id)) bad(`${kind} ${id}`, 'duplicate id'); seen.add(id); }
  };
  dup('course', set.courses.map((c) => c.id));
  dup('lesson', set.lessons.map((l) => l.id));
  dup('task', set.tasks.map((t) => t.id));
  dup('concept', set.concepts.map((c) => c.id));
  dup('reference', set.references.map((r) => r.id));
  dup('rule fact', set.ruleFacts.map((f) => f.id));

  const checkSources = (where: string, ids: string[] | undefined) => {
    for (const id of ids ?? []) {
      const r = refs.get(id);
      if (!r) bad(where, `cites unknown source "${id}"`);
      else if (r.status === 'not_found') bad(where, `cites "${id}", which could not be verified`);
    }
  };
  const checkRules = (where: string, ids: string[] | undefined, regulation: boolean) => {
    for (const id of ids ?? []) {
      const f = facts.get(id);
      if (!f) { bad(where, `cites unknown rule/fact "${id}"`); continue; }
      if (f.status !== 'verified') bad(where, `cites "${id}", which is not verified`);
      if (regulation && f.kind === 'regulation' && (!f.rule || !f.edition)) bad(where, `regulation "${id}" lacks a rule number or edition`);
    }
  };
  const checkClaim = (where: string, cls: string, sources?: string[], rules?: string[]) => {
    checkSources(where, sources);
    // a finding may only be reported from a work whose abstract or text was actually read
    if (cls === 'E' || cls === 'S') {
      for (const id of sources ?? []) {
        const r = refs.get(id);
        if (r && r.status !== 'not_found' && r.accessLevel === 'bibliographic-only') bad(where, `reports a finding from "${id}", which was verified bibliographically only (its content was not read)`);
      }
    }
    checkRules(where, rules, cls === 'R');
    if (cls === 'R') {
      if (!rules?.length) bad(where, 'a Regulation claim must cite at least one rule record');
      else if (!rules.some((id) => facts.get(id)?.kind === 'regulation')) bad(where, 'a Regulation claim must cite a regulation, not only history');
    }
    if (NEEDS_SOURCE.has(cls) && !sources?.length) bad(where, `a claim of class ${cls} must cite a source`);
    if (cls === 'F' && !sources?.length && !rules?.length) bad(where, 'a Verified fact must cite a source or a fact record');
  };
  const checkInline = (where: string, text: string) => {
    for (const m of text.matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)) {
      if (!concepts.has(m[1])) bad(where, `links to unknown concept "${m[1]}"`);
    }
  };
  const checkFigure = (where: string, fig: { kind: string; scenarioId?: string }) => {
    if (fig.kind === 'scenario' && set.scenarioIds && !set.scenarioIds.includes(fig.scenarioId!)) bad(where, `figure uses unknown scenario "${fig.scenarioId}"`);
  };

  /* concepts */
  for (const c of set.concepts) {
    const w = `concept ${c.id}`;
    if (!c.definition?.trim()) bad(w, 'has no definition');
    if (c.deCoined && !c.de?.trim()) bad(w, 'is marked deCoined but has no German rendering');
    checkClaim(w, c.cls, c.sources, c.rules);
    for (const r of c.relations) {
      if (!concepts.has(r.to)) bad(w, `relation points to unknown concept "${r.to}"`);
      if (r.to === c.id) bad(w, 'relates to itself');
    }
  }

  /* tasks */
  for (const t of set.tasks) {
    const w = `task ${t.id}`;
    if (!t.concepts.length) bad(w, 'maps to no concept');
    for (const id of t.concepts) if (!concepts.has(id)) bad(w, `maps to unknown concept "${id}"`);
    checkSources(w, t.sources); checkRules(w, t.rules, false);
    checkInline(w, t.prompt);
    if (t.figure) checkFigure(w, t.figure);
    if (t.kind === 'choice') {
      const trueFalse = t.choices.length === 2 && /^true$/i.test(t.choices[0]) && /^false$/i.test(t.choices[1]);
      if (t.choices.length < 3 && !trueFalse) bad(w, 'needs at least three choices (or exactly True / False)');
      if (!(t.answer >= 0 && t.answer < t.choices.length)) bad(w, 'answer index out of range');
      const inRange = (xs?: number[]) => (xs ?? []).every((i) => Number.isInteger(i) && i >= 0 && i < t.choices.length);
      if (!inRange(t.answers) || !inRange(t.alsoAccept)) bad(w, 'an answer index is out of range');
      if (t.answers && (!t.answers.length || t.answers[0] !== t.answer)) bad(w, 'a multiple-answer item lists its answers, the first of them as `answer`');
      if (t.answers && t.alsoAccept) bad(w, 'a multiple-answer item cannot also accept other answers');
      if (t.format === 'evidence-classification' && !t.choices.every((c) => /^[RFESKCIHM] · /.test(c))) bad(w, 'an evidence classification offers the classes as choices ("E · Scientific evidence")');
      if (!t.explanation?.trim()) bad(w, 'has no explanation');
      if (t.level > 1) bad(w, 'automatically graded tasks can only evidence level 1');
    } else if (t.kind === 'short') {
      if (!t.accept?.length && !t.numeric) bad(w, 'needs accepted answers or a numeric answer');
      if (!t.explanation?.trim()) bad(w, 'has no explanation');
      if (t.level > 1) bad(w, 'automatically graded tasks can only evidence level 1');
    } else {
      if (t.rubric.length < 2) bad(w, 'an open task needs a rubric of at least two criteria');
      if (t.rubric.some((r) => !(r.max > 0) || !r.full?.trim())) bad(w, 'every rubric criterion needs points and a full-marks descriptor');
      if (!t.examinerNotes?.trim()) bad(w, 'has no examiner notes');
      if (t.level < 2) bad(w, 'an open task should evidence level 2 or higher');
      if (t.lab && !set.destinations.includes(t.lab)) bad(w, `names unknown laboratory "${t.lab}"`);
      if (t.level >= 4 && !t.lab && t.format !== 'research-assignment' && t.format !== 'literature-critique') bad(w, 'a level-4 task must be produced in a laboratory');
    }
  }

  /* lessons */
  const checkBlock = (w: string, b: Block) => {
    switch (b.type) {
      case 'prose': case 'heading': checkInline(w, b.text); break;
      case 'claim': checkInline(w, b.text); checkClaim(w, b.cls, b.sources, b.rules); break;
      case 'table': if (b.cls) checkClaim(w, b.cls, b.sources, b.rules); else { checkSources(w, b.sources); checkRules(w, b.rules, false); }
        if (b.rows.some((r) => r.length !== b.head.length)) bad(w, `table "${b.caption}" has ragged rows`); break;
      case 'quote': checkSources(w, [b.source]); break;
      case 'formula': if (b.where) checkInline(w, b.where); if (b.cls) checkClaim(w, b.cls, b.sources, b.rules); else { checkSources(w, b.sources); checkRules(w, b.rules, false); }
        if (/\\[a-z]+|\$/.test(b.text)) bad(w, 'a formula is written in plain notation, not TeX'); break;
      case 'task': if (!tasks.has(b.taskId)) bad(w, `embeds unknown task "${b.taskId}"`); break;
      case 'lab': if (!set.destinations.includes(b.lab)) bad(w, `points to unknown laboratory "${b.lab}"`); break;
      case 'figure': checkFigure(w, b.figure); break;
      case 'positions':
        if (b.positions.length < 2) bad(w, 'a seminar question needs at least two positions');
        for (const p of b.positions) { checkInline(w, p.argument); checkClaim(`${w} (position "${p.label}")`, p.cls, p.sources, p.rules); }
        break;
    }
  };
  for (const l of set.lessons) {
    const w = `lesson ${l.id}`;
    if (!courses.has(l.courseId)) bad(w, `belongs to unknown course "${l.courseId}"`);
    else if (!courses.get(l.courseId)!.lessons.includes(l.id)) bad(w, 'is not listed in its course');
    if (!l.concepts.length) bad(w, 'teaches no concept');
    for (const id of l.concepts) if (!concepts.has(id)) bad(w, `teaches unknown concept "${id}"`);
    if (!l.blocks.length) bad(w, 'is empty');
    l.blocks.forEach((b, i) => checkBlock(`${w} block ${i + 1}`, b));
    if (l.mode === 'seminar' && !l.blocks.some((b) => b.type === 'positions')) bad(w, 'a seminar must present competing positions');
    if (l.mode === 'laboratory' && !l.blocks.some((b) => b.type === 'lab')) bad(w, 'a laboratory session must open a laboratory');
    if (l.mode === 'lecture' && !l.blocks.some((b) => b.type === 'task')) bad(w, 'a lecture must contain recall tasks');
  }

  /* courses */
  for (const c of set.courses) {
    const w = `course ${c.id}`;
    for (const p of c.prerequisites) if (!courses.has(p)) bad(w, `unknown prerequisite "${p}"`);
    for (const p of c.crossLinks ?? []) if (!courses.has(p)) bad(w, `unknown cross-link "${p}"`);
    for (const p of c.prerequisites) { const pc = courses.get(p); if (pc && pc.phase > c.phase) bad(w, `prerequisite "${p}" is in a later phase`); }
    if (c.status !== 'open') { if (c.lessons.length) bad(w, 'is in preparation but lists lessons'); continue; }
    const ls = c.lessons.map((id) => lessons.get(id));
    c.lessons.forEach((id, i) => { if (!ls[i]) bad(w, `lists unknown lesson "${id}"`); });
    const modes = new Set(ls.filter(Boolean).map((l) => l!.mode));
    for (const m of ['lecture', 'seminar', 'laboratory'] as const) if (!modes.has(m)) bad(w, `an open course needs a ${m}`);
    if (!c.research) bad(w, 'an open course needs a research prompt');
    if (c.research?.taskId && !tasks.has(c.research.taskId)) bad(w, `unknown research task "${c.research.taskId}"`);
    if (c.examTaskIds.length < 4) bad(w, 'the examination needs at least four tasks');
    const formats = new Set<string>();
    for (const id of c.examTaskIds) { const t = tasks.get(id); if (!t) bad(w, `examination lists unknown task "${id}"`); else formats.add(t.format); }
    if (c.examTaskIds.length >= 4 && formats.size < 3) bad(w, 'the examination must mix at least three formats');
    if (!c.examTaskIds.some((id) => tasks.get(id)?.grading === 'rubric')) bad(w, 'the examination must include rubric-graded written work');
  }
  return issues;
}
