import { describe, it, expect } from 'vitest';
import { examinerPrompt, parseExaminerReply } from './examiner.ts';
import type { OpenTask } from '../content/schema.ts';

const task: OpenTask = {
  id: 't', format: 'conceptual-explanation', grading: 'rubric', kind: 'open', concepts: ['offside'], level: 2, prompt: 'Explain offside.',
  rubric: [{ id: 'def', criterion: 'Defines the rule', max: 3, full: 'Complete' }, { id: 'why', criterion: 'Explains its purpose', max: 2, full: 'Clear' }],
  examinerNotes: 'Skates, not the puck carrier’s stick, decide.',
};

describe('Examiner workflow', () => {
  it('builds a prompt from rubric, notes and sources, without lecture text', () => {
    const p = examinerPrompt(task, 'My answer', [], [{ id: 'nhl.offside', kind: 'regulation', league: 'NHL', edition: '2026-27', rule: '83.1', subject: '', statement: 'Players must not precede the puck.', status: 'verified' }]);
    expect(p).toContain('id "def" (max 3)');
    expect(p).toContain('NHL 2026-27 Rule 83.1');
    expect(p).toContain('My answer');
  });
  it('parses a reply, clamps points and tolerates surrounding prose', () => {
    const r = parseExaminerReply(task, 'Here you go:\n{"rubric":[{"id":"def","points":9,"comment":"ok"},{"id":"why","points":1}],"overall":"Fine."}');
    expect(r.rubric.map((x) => x.points)).toEqual([3, 1]);
    expect(r.overall).toBe('Fine.');
  });
  it('rejects replies that skip a criterion or are not JSON', () => {
    expect(() => parseExaminerReply(task, '{"rubric":[{"id":"def","points":1}]}')).toThrow(/why/);
    expect(() => parseExaminerReply(task, 'no json here')).toThrow();
  });
});
