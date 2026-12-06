import { describe, expect, it } from 'vitest';
import type { Course, Lesson, OpenTask, Task } from '../../content/schema.ts';
import type { Evidence } from '../../learning/types.ts';
import { newCard, review } from '../../learning/srs.ts';
import { advanceQueue, allowedGrades, defaultGrade, evidenceKindFor, examItems, levelChanges, nextLesson, newAllowance, recallPool, scheduleFromAnswer, sittings, summariseSitting } from './logic.ts';

const auto = (id: string): Task => ({ id, format: 'multiple-choice', concepts: ['c'], level: 1, prompt: '?', grading: 'auto', kind: 'choice', choices: ['a', 'b', 'c'], answer: 0, explanation: 'x' });
const open = (id: string, p: Partial<OpenTask> = {}): OpenTask => ({ id, format: 'conceptual-explanation', concepts: ['c'], level: 2, prompt: '?', grading: 'rubric', kind: 'open', rubric: [{ id: 'a', criterion: 'A', max: 4, full: 'f' }], examinerNotes: 'n', ...p });
const tasks = [auto('k.t1'), auto('k.t2'), open('k.o1'), auto('k.t3')];
const task = (id: string) => tasks.find((t) => t.id === id);
const lesson = (id: string, ids: string[]): Lesson => ({ id, courseId: 'k', mode: 'lecture', title: id, minutes: 10, summary: '', concepts: ['c'], blocks: ids.map((taskId) => ({ type: 'task', taskId })) });
const lessons = [lesson('k.1', ['k.t1', 'k.o1', 'k.t2']), lesson('k.2', ['k.t3', 'k.t1'])];
const course = (id: string, p: Partial<Course> = {}): Course => ({ id, code: id, title: id, department: 'studies', phase: 1, status: 'open', description: '', outcomes: [], prerequisites: [], lessons: [`${id}.1`, `${id}.2`], examTaskIds: [], ...p });
const ev = (p: Partial<Evidence>): Evidence => ({ id: Math.random().toString(36), date: '2026-01-01T10:00:00Z', kind: 'recall', concepts: ['c'], score: 1, grader: 'automatic', ...p });

describe('recall', () => {
  it('pools automatic tasks of opened lessons only, in order, without duplicates', () => {
    expect(recallPool(lessons, task, new Set(['k.1']), false)).toEqual(['k.t1', 'k.t2']);
    expect(recallPool(lessons, task, new Set(), false)).toEqual([]);
    expect(recallPool(lessons, task, new Set(), true)).toEqual(['k.t1', 'k.t2', 'k.t3']);
  });
  it('counts cards introduced today against the new-card limit', () => {
    const s = [{ ...newCard('a', '2026-01-02'), introduced: '2026-01-02' }, { ...newCard('b', '2026-01-01'), introduced: '2026-01-01' }];
    expect(newAllowance(10, s, '2026-01-02')).toBe(9);
    expect(newAllowance(1, [...s, { ...newCard('c', '2026-01-02'), introduced: '2026-01-02' }], '2026-01-02')).toBe(0);
  });
  it('defaults the grade from correctness and never lets a wrong answer be rated good', () => {
    expect(defaultGrade(true)).toBe(2); expect(defaultGrade(false)).toBe(0);
    expect(allowedGrades(false)).toEqual([0, 1]); expect(allowedGrades(true)).toEqual([0, 1, 2, 3]);
  });
  it('sends an "again" card to the back of the queue and drops the others', () => {
    expect(advanceQueue(['a', 'b', 'c'], 0)).toEqual(['b', 'c', 'a']);
    expect(advanceQueue(['a', 'b', 'c'], 2)).toEqual(['b', 'c']);
    expect(advanceQueue(['a'], 0)).toEqual(['a']);
    expect(advanceQueue([], 2)).toEqual([]);
  });
  it('schedules an answer given in a lesson', () => {
    const first = scheduleFromAnswer(undefined, 'a', true, '2026-01-01');
    expect(first).toMatchObject({ id: 'a', reps: 1, due: '2026-01-02', introduced: '2026-01-01' });
    expect(scheduleFromAnswer(undefined, 'a', false, '2026-01-01')).toMatchObject({ reps: 0, lapses: 1, due: '2026-01-01' });
    expect(scheduleFromAnswer(first, 'a', true, '2026-01-01')).toBe(first);               // not due, correct: unchanged
    expect(scheduleFromAnswer(first, 'a', false, '2026-01-01')).toMatchObject({ reps: 0, lapses: 1, introduced: '2026-01-01' });
    expect(scheduleFromAnswer(first, 'a', true, '2026-01-02')).toMatchObject({ reps: 2, due: review(first, 2, '2026-01-02').due });
  });
});

describe('written work', () => {
  it('derives the evidence kind from the format, and a lab artefact from an applied laboratory task', () => {
    expect(evidenceKindFor(open('o'))).toBe('explanation');
    expect(evidenceKindFor(open('o', { format: 'tactical-scenario', level: 3, lab: 'lab-tactics' }))).toBe('analysis');
    expect(evidenceKindFor(open('o', { format: 'tactical-scenario', level: 4, lab: 'lab-tactics' }))).toBe('lab-artefact');
    expect(evidenceKindFor(open('o', { format: 'literature-critique', level: 5 }))).toBe('critique');
  });
});

describe('examinations', () => {
  it('splits the examination into automatic and written items and skips unknown ids', () => {
    const x = examItems(course('k', { examTaskIds: ['k.o1', 'k.t1', 'nope', 'k.t3'] }), task);
    expect(x.auto.map((t) => t.id)).toEqual(['k.t1', 'k.t3']);
    expect(x.written.map((t) => t.id)).toEqual(['k.o1']);
  });
  const ledger = [
    ev({ examId: 'exam:k:2026-01-01T10:00:00.000Z', format: 'multiple-choice', score: 1 }),
    ev({ examId: 'exam:k:2026-01-01T10:00:00.000Z', format: 'multiple-choice', score: 0 }),
    ev({ examId: 'exam:k:2026-01-01T10:00:00.000Z', format: 'conceptual-explanation', kind: 'explanation', grader: 'self', score: 0.75 }),
    ev({ examId: 'exam:k:2026-02-01T10:00:00.000Z', format: 'short-answer', score: 1 }),
    ev({ examId: 'exam:kk:2026-03-01T10:00:00.000Z', format: 'short-answer', score: 0 }),
    ev({ format: 'short-answer' }),
  ];
  it('groups evidence into sittings of one course, oldest first', () => {
    const s = sittings('k', ledger);
    expect(s.map((x) => [x.examId.slice(7, 17), x.evidence.length])).toEqual([['2026-01-01', 3], ['2026-02-01', 1]]);
  });
  it('scores a sitting as the mean of its items and by format', () => {
    const s = summariseSitting(sittings('k', ledger)[0].evidence);
    expect(s.items).toBe(3); expect(s.score).toBeCloseTo((1 + 0 + 0.75) / 3); expect(s.selfAssessed).toBe(1);
    expect(s.byFormat).toEqual([
      { format: 'multiple-choice', items: 2, score: 0.5, grader: 'automatic' },
      { format: 'conceptual-explanation', items: 1, score: 0.75, grader: 'self' },
    ]);
    expect(summariseSitting([]).score).toBeNull();
  });
  it('reports which concepts changed level', () => {
    const before = [ev({ concepts: ['c'] })];
    const after = [...before, ev({ concepts: ['c', 'd'] }), ev({ concepts: ['c'], kind: 'explanation', grader: 'self', score: 0.8 })];
    expect(levelChanges(['c', 'd', 'e'], before, after)).toEqual([{ concept: 'c', from: 0, to: 2 }]);
  });
});

describe('next lesson', () => {
  const a = course('a'), b = course('b', { prerequisites: ['a'] }), prep = course('p', { status: 'in-preparation', lessons: [] });
  const done = (id: string) => ({ id, openedAt: 'x', completedAt: 'y' });
  it('starts with the first course and respects prerequisites', () => {
    expect(nextLesson([b, a, prep], [])).toMatchObject({ lessonId: 'a.1' });
    expect(nextLesson([b, a], [done('a.1'), { id: 'a.2', openedAt: 'x' }])).toMatchObject({ lessonId: 'a.2' });
    expect(nextLesson([b, a], [done('a.1'), done('a.2')])).toMatchObject({ lessonId: 'b.1' });
    expect(nextLesson([b, a], ['a.1', 'a.2', 'b.1', 'b.2'].map(done))).toBeNull();
    expect(nextLesson([b], [])).toMatchObject({ lessonId: 'b.1' });
  });
});
