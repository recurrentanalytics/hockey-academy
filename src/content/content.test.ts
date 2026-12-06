import { describe, it, expect } from 'vitest';
import { COURSES, LESSONS, TASKS, CONCEPTS } from './index.ts';
import { REFERENCES, RULE_FACTS } from './library.ts';
import { validateContent } from './validate.ts';
import { DESTINATIONS } from '../app/destinations.ts';
import { LIBRARY_IDS } from '../labs/tactics/engine/library.ts';

describe('academic content obeys the integrity rules', () => {
  it('has no issues', () => {
    const issues = validateContent({
      courses: COURSES, lessons: LESSONS, tasks: TASKS, concepts: CONCEPTS,
      references: REFERENCES, ruleFacts: RULE_FACTS, destinations: DESTINATIONS.map((d) => d.id), scenarioIds: LIBRARY_IDS,
    });
    expect(issues.map((i) => `${i.where}: ${i.problem}`)).toEqual([]);
  });
});

const OPEN = COURSES.filter((c) => c.status === 'open');

describe('the Foundation Term is complete in all five modes', () => {
  it('has the announced scope', () => {
    expect(OPEN.length).toBeGreaterThanOrEqual(7);
    expect(LESSONS.length).toBeGreaterThanOrEqual(15);
    expect(CONCEPTS.length).toBeGreaterThanOrEqual(70);
    expect(new Set(TASKS.map((t) => t.format)).size).toBeGreaterThanOrEqual(6);
  });
  it.each(OPEN.map((c) => [c.code, c] as const))('%s has lecture, seminar, laboratory, examination and research', (_code, c) => {
    const modes = new Set(LESSONS.filter((l) => l.courseId === c.id).map((l) => l.mode));
    expect([...modes]).toEqual(expect.arrayContaining(['lecture', 'seminar', 'laboratory']));
    expect(c.examTaskIds.length).toBeGreaterThanOrEqual(8);
    expect(c.research?.question.length ?? 0).toBeGreaterThan(20);
    const exam = TASKS.filter((t) => c.examTaskIds.includes(t.id));
    expect(exam.length).toBe(c.examTaskIds.length);
    expect(new Set(exam.map((t) => t.format)).size).toBeGreaterThanOrEqual(4);
    expect(exam.filter((t) => t.kind === 'open').length).toBeGreaterThanOrEqual(3);
    for (const t of TASKS.filter((x) => x.kind === 'open' && x.id.startsWith(`${c.id}.`))) expect((t as { rubric?: unknown[] }).rubric?.length ?? 0, t.id).toBeGreaterThanOrEqual(3);
  });
});

