import { describe, it, expect } from 'vitest';
import { validateContent, type ContentSet } from './validate.ts';
import type { Concept, Course, Lesson, Task } from './schema.ts';

const concept: Concept = { id: 'offside', name: 'Offside', department: 'studies', definition: 'x', cls: 'R', rules: ['nhl.offside'], relations: [] };
const mc: Task = { id: 't1', format: 'multiple-choice', grading: 'auto', kind: 'choice', concepts: ['offside'], level: 1, prompt: 'p', choices: ['a', 'b', 'c'], answer: 0, explanation: 'e' };
const open: Task = { id: 't2', format: 'conceptual-explanation', grading: 'rubric', kind: 'open', concepts: ['offside'], level: 2, prompt: 'p',
  rubric: [{ id: 'a', criterion: 'c', max: 2, full: 'f' }, { id: 'b', criterion: 'c', max: 2, full: 'f' }], examinerNotes: 'n' };
const sa: Task = { id: 't3', format: 'short-answer', grading: 'auto', kind: 'short', concepts: ['offside'], level: 1, prompt: 'p', accept: ['x'], explanation: 'e' };
const dia: Task = { ...mc, id: 't4', format: 'diagram-interpretation' };
const lesson = (id: string, mode: Lesson['mode'], blocks: Lesson['blocks']): Lesson => ({ id, courseId: 'c1', mode, title: id, minutes: 10, summary: '', concepts: ['offside'], blocks });
const course: Course = { id: 'c1', code: 'X 1', title: 'x', department: 'studies', phase: 1, status: 'open', description: '', outcomes: [], prerequisites: [],
  lessons: ['l1', 'l2', 'l3'], examTaskIds: ['t1', 't2', 't3', 't4'], research: { question: 'q', brief: 'b' } };
const base = (): ContentSet => ({
  courses: [course],
  lessons: [
    lesson('l1', 'lecture', [{ type: 'claim', cls: 'R', text: 'A [[offside]] claim', rules: ['nhl.offside'] }, { type: 'task', taskId: 't1' }]),
    lesson('l2', 'seminar', [{ type: 'positions', question: 'q', positions: [{ label: 'a', argument: 'x', cls: 'I' }, { label: 'b', argument: 'y', cls: 'H' }] }]),
    lesson('l3', 'laboratory', [{ type: 'lab', lab: 'lab-tactics', title: 't', brief: 'b' }]),
  ],
  tasks: [mc, open, sa, dia], concepts: [concept],
  references: [{ id: 'good-2020', status: 'verified', type: 'journal-article', authors: ['A, B'], year: 2020, title: 't', venue: 'v' },
    { id: 'ghost-1999', status: 'not_found', type: 'journal-article', authors: [], year: 1999, title: 't', venue: 'v' }],
  ruleFacts: [{ id: 'nhl.offside', kind: 'regulation', league: 'NHL', edition: '2026-27', rule: '83.1', subject: 's', statement: 's', status: 'verified' },
    { id: 'nhl.vague', kind: 'regulation', league: 'NHL', edition: '', rule: '', subject: 's', statement: 's', status: 'verified' }],
  destinations: ['lab-tactics'],
});
const problems = (s: ContentSet) => validateContent(s).map((i) => i.problem);

describe('content validation', () => {
  it('accepts a well-formed set', () => { expect(validateContent(base())).toEqual([]); });
  it('rejects citing a work that was not found, or does not exist', () => {
    const s = base(); s.lessons[0].blocks.push({ type: 'claim', cls: 'E', text: 'x', sources: ['ghost-1999', 'nobody-2000'] });
    expect(problems(s)).toEqual(expect.arrayContaining([expect.stringContaining('could not be verified'), expect.stringContaining('unknown source')]));
  });
  it('requires sources for E, S and K claims and rule records for R claims', () => {
    const s = base();
    s.lessons[0].blocks.push({ type: 'claim', cls: 'S', text: 'x' }, { type: 'claim', cls: 'R', text: 'x' }, { type: 'claim', cls: 'R', text: 'x', rules: ['nhl.vague'] });
    const p = problems(s);
    expect(p).toContain('a claim of class S must cite a source');
    expect(p).toContain('a Regulation claim must cite at least one rule record');
    expect(p.some((x) => x.includes('lacks a rule number or edition'))).toBe(true);
  });
  it('requires rubrics and concept mapping for tasks, and caps automatic tasks at level 1', () => {
    const s = base();
    s.tasks.push({ ...open, id: 't5', rubric: [], concepts: [] }, { ...mc, id: 't6', level: 3 });
    const p = problems(s);
    expect(p).toContain('an open task needs a rubric of at least two criteria');
    expect(p).toContain('maps to no concept');
    expect(p).toContain('automatically graded tasks can only evidence level 1');
  });
  it('requires all teaching modes, mixed exam formats and written work in an open course', () => {
    const s = base(); s.courses = [{ ...course, lessons: ['l1'], examTaskIds: ['t1', 't1', 't1', 't1'], research: undefined }];
    s.lessons = [s.lessons[0]];
    const p = problems(s);
    expect(p).toContain('an open course needs a seminar');
    expect(p).toContain('an open course needs a laboratory');
    expect(p).toContain('an open course needs a research prompt');
    expect(p).toContain('the examination must mix at least three formats');
    expect(p).toContain('the examination must include rubric-graded written work');
  });
  it('catches broken concept links and relations', () => {
    const s = base();
    s.lessons[0].blocks.push({ type: 'prose', text: 'see [[nowhere|there]]' });
    s.concepts = [{ ...concept, relations: [{ type: 'counters', to: 'ghost' }] }];
    const p = problems(s);
    expect(p).toContain('links to unknown concept "nowhere"');
    expect(p).toContain('relation points to unknown concept "ghost"');
  });
});
