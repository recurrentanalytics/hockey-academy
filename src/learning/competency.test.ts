import { describe, it, expect } from 'vitest';
import { competencyFor, levelHistogram, competencyMap } from './competency.ts';
import type { Evidence } from './types.ts';

let n = 0;
const ev = (p: Partial<Evidence>): Evidence => ({
  id: `e${++n}`, date: `2026-01-${String(n).padStart(2, '0')}T10:00:00Z`, kind: 'recall', concepts: ['offside'],
  score: 1, grader: 'automatic', ...p,
});

describe('competency levels are derived from evidence', () => {
  it('starts at 0 and needs two recall items for level 1', () => {
    expect(competencyFor('offside', []).level).toBe(0);
    expect(competencyFor('offside', [ev({})]).level).toBe(0);
    expect(competencyFor('offside', [ev({}), ev({})]).level).toBe(1);
  });
  it('requires 70 % recent recall accuracy', () => {
    const c = competencyFor('offside', [ev({ score: 1 }), ev({ score: 0 }), ev({ score: 0 })]);
    expect(c.level).toBe(0);
    expect(c.recall.accuracy).toBeCloseTo(1 / 3);
    // older failures fall out of the window of five
    const recovered = [ev({ score: 0 }), ev({ score: 0 }), ...Array.from({ length: 5 }, () => ev({ score: 1 }))];
    expect(competencyFor('offside', recovered).level).toBe(1);
  });
  it('never exceeds level 1 from multiple choice alone', () => {
    const many = Array.from({ length: 40 }, () => ev({ format: 'multiple-choice' }));
    expect(competencyFor('offside', many).level).toBe(1);
  });
  it('climbs 2 → 3 with graded written work, and flags self-assessment', () => {
    const base = [ev({}), ev({})];
    const l2 = competencyFor('offside', [...base, ev({ kind: 'explanation', score: 0.7, grader: 'self' })]);
    expect(l2.level).toBe(2);
    expect(l2.selfAssessed).toBe(true);
    const l3 = competencyFor('offside', [...base,
      ev({ kind: 'explanation', score: 0.7, grader: 'ai-examiner' }), ev({ kind: 'analysis', score: 0.65, grader: 'ai-examiner' })]);
    expect(l3.level).toBe(3);
    expect(l3.selfAssessed).toBe(false);
  });
  it('does not skip a level: an analysis without an explanation stays at 1', () => {
    expect(competencyFor('offside', [ev({}), ev({}), ev({ kind: 'analysis', score: 0.9, grader: 'ai-examiner' })]).level).toBe(1);
  });
  it('a failed explanation does not count', () => {
    expect(competencyFor('offside', [ev({}), ev({}), ev({ kind: 'explanation', score: 0.5, grader: 'ai-examiner' })]).level).toBe(1);
  });
  it('levels 4 and 5 need the Examiner; self-assessed artefacts do not unlock them', () => {
    const upTo3 = [ev({}), ev({}), ev({ kind: 'explanation', score: 0.8, grader: 'self' }), ev({ kind: 'analysis', score: 0.8, grader: 'self' })];
    expect(competencyFor('offside', [...upTo3, ev({ kind: 'lab-artefact', score: 0.9, grader: 'self' })]).level).toBe(3);
    const l4 = [...upTo3, ev({ kind: 'lab-artefact', score: 0.7, grader: 'ai-examiner' })];
    expect(competencyFor('offside', l4).level).toBe(4);
    expect(competencyFor('offside', [...l4, ev({ kind: 'research-paper', score: 0.65, grader: 'ai-examiner' })]).level).toBe(4);
    expect(competencyFor('offside', [...l4, ev({ kind: 'critique', score: 0.75, grader: 'ai-examiner' })]).level).toBe(5);
  });
  it('a passed explanation alone demonstrates terminology too', () => {
    expect(competencyFor('offside', [ev({ kind: 'explanation', score: 0.8, grader: 'ai-examiner' })]).level).toBe(2);
  });
  it('only counts evidence tagged with the concept, and records its basis', () => {
    const ledger = [ev({ concepts: ['icing'] }), ev({ concepts: ['icing'] }), ev({})];
    const m = competencyMap(['offside', 'icing'], ledger);
    expect(m.get('offside')!.level).toBe(0);
    expect(m.get('icing')!.level).toBe(1);
    expect(m.get('icing')!.basis[1]).toHaveLength(2);
    expect(levelHistogram(m.values())).toEqual([1, 1, 0, 0, 0, 0]);
  });
});

describe('grader label', () => {
  it('says when an Examiner reply was pasted in by hand', async () => {
    const { graderLabel } = await import('./types.ts');
    expect(graderLabel({ grader: 'ai-examiner', via: 'pasted' })).toBe('Examiner, pasted reply');
    expect(graderLabel({ grader: 'ai-examiner', via: 'adapter' })).toBe('AI Examiner');
    expect(graderLabel({ grader: 'ai-examiner' })).toBe('AI Examiner');
    expect(graderLabel({ grader: 'self', via: 'pasted' })).toBe('Self-assessed');
  });
});
