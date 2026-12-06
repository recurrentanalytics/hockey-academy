import { describe, it, expect } from 'vitest';
import type { RuleFact } from '../../content/schema.ts';
import { PENDING, puckMass, puckSpec, ruleLength, ruleMassRange } from './rules.ts';

const fact = (o: Partial<RuleFact> & { id: string }): RuleFact => ({
  kind: 'regulation', league: 'NHL', edition: '2026-27', rule: '13.1', subject: '', statement: '', status: 'verified', ...o,
});
const table = (facts: RuleFact[]) => (id: string) => facts.find((f) => f.id === id);

describe('rulebook quantities', () => {
  it('converts rulebook units to SI and cites the rule', () => {
    const l = ruleLength(table([fact({ id: 'nhl.puck.diameter', value: 3, unit: 'in' })]), 'nhl.puck.diameter', 9);
    expect(l.si).toBeCloseTo(0.0762, 12);
    expect(l.verified).toBe(true);
    expect(l.shown).toBe('3 in');
    expect(l.cite).toBe('NHL 2026-27, Rule 13.1');
    expect(ruleLength(table([fact({ id: 'x', value: 7.6, unit: 'cm', league: 'IIHF', edition: '2026/27 (Version 1.0, June 2026)' })]), 'x', 9).cite).toBe('IIHF 2026/27, Rule 13.1');
  });

  it('falls back, flagged as pending, when a record is missing, unverified or has no value', () => {
    for (const lookup of [table([]), table([fact({ id: 'a', value: 3, unit: 'in', status: 'not_found' })]), table([fact({ id: 'a' })])]) {
      const l = ruleLength(lookup, 'a', 0.5);
      expect(l.si).toBe(0.5);
      expect(l.verified).toBe(false);
      expect(l.cite).toBe(PENDING);
    }
  });

  it('reads a mass range from the verified statement', () => {
    const nhl = ruleMassRange(table([fact({ id: 'w', statement: 'The puck weighs between 5.5 and 6 ounces.' })]), 'w', [1, 2]);
    expect(nhl.min).toBeCloseTo(0.155922, 5);
    expect(nhl.max).toBeCloseTo(0.170097, 5);
    expect(nhl.shown).toBe('5.5–6 oz');
    const iihf = ruleMassRange(table([fact({ id: 'w', statement: 'The puck weighs between 156 g and 170 g.' })]), 'w', [1, 2]);
    expect(iihf.min).toBeCloseTo(0.156, 12);
    expect(iihf.max).toBeCloseTo(0.17, 12);
    expect(iihf.verified).toBe(true);
    const none = ruleMassRange(table([fact({ id: 'w', statement: 'A puck has a weight.' })]), 'w', [0.156, 0.17]);
    expect(none.verified).toBe(false);
    expect(none.cite).toBe(PENDING);
  });

  it('assembles a puck and keeps a chosen mass inside the rule range', () => {
    const spec = puckSpec(table([]), 'IIHF');
    expect(spec.diameter.verified).toBe(false);
    expect(puckMass(spec)).toBeCloseTo(0.163, 12);
    expect(puckMass(spec, 0.5)).toBe(spec.mass.max);
    expect(puckMass(spec, 0.01)).toBe(spec.mass.min);
    expect(puckMass(spec, 0.16)).toBe(0.16);
  });
});
