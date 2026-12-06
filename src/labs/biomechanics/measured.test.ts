import { describe, it, expect } from 'vitest';
import type { Reference } from '../../content/schema.ts';
import { documentedGaps, measuredFor } from './measured.ts';

const ref = (o: Partial<Reference> & { id: string }): Reference => ({ status: 'verified', type: 'journal-article', authors: ['A, B'], year: 2000, title: 't', venue: 'v', ...o });
const m = (quantity: string) => ({ quantity, value: '1', population: 'p', sample: 'n = 1' });

describe('measured values for a model', () => {
  const refs = [
    ref({ id: 'a', topics: ['skating', 'stride'], measured: [m('q1')], year: 1990 }),
    ref({ id: 'b', topics: ['skating'], measured: [], year: 1980 }),
    ref({ id: 'c', topics: ['puck'], measured: [m('q2')] }),
    ref({ id: 'd', status: 'not_found', topics: ['skating'], measured: [m('q3')] }),
    ref({ id: 'e', topics: ['skating'], measured: [m('q4'), m('q5')], year: 1970 }),
    ref({ id: 'f', measured: [m('q6')] }),
  ];

  it('keeps only citable references with a matching topic and at least one measured value', () => {
    expect(measuredFor(['skating', 'stride'], refs).map((g) => g.ref.id)).toEqual(['a', 'e']);
    expect(measuredFor(['puck'], refs).map((g) => g.ref.id)).toEqual(['c']);
    expect(measuredFor(['gaze'], refs)).toEqual([]);
    expect(measuredFor(['skating'], [])).toEqual([]);
  });

  it('never surfaces a not_found record as a measurement, but reports it as a documented gap', () => {
    expect(measuredFor(['skating'], refs).some((g) => g.ref.id === 'd')).toBe(false);
    expect(documentedGaps(['d', 'a', 'zzz'], refs)).toEqual(['d']);
  });
});
