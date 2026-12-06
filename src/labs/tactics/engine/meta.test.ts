import { describe, it, expect } from 'vitest';
import { CONCEPTS } from '../../../content/index.ts';
import { LIBRARY } from './library.ts';
import { blankScenario } from './model.ts';
import { conceptsFor, parseScenario, roleOf, TACTICS_CONCEPTS } from './meta.ts';

describe('scenario metadata', () => {
  it('files evidence only under concepts the Atlas defines', () => {
    const known = new Set(CONCEPTS.map((c) => c.id));
    expect(TACTICS_CONCEPTS.filter((id) => !known.has(id))).toEqual([]);
  });
  it('every library scenario maps to at least two concepts', () => {
    for (const s of LIBRARY) expect(conceptsFor(s).length, s.id).toBeGreaterThanOrEqual(2);
    expect(conceptsFor(blankScenario('scenario', 'NHL'))).toContain('space-control');
  });
  it('names pieces by sweater and role', () => {
    expect(roleOf(LIBRARY[0], 'A.F1')).toBe('dark F1');
    expect(roleOf(LIBRARY[0], 'B.LD')).toBe('white LD');
  });
  it('round-trips an exported scenario and rejects broken files', () => {
    for (const s of LIBRARY) expect(parseScenario(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(() => parseScenario({})).toThrow();
    expect(() => parseScenario({ ...LIBRARY[0], standard: 'KHL' })).toThrow(/standard/);
    const broken = JSON.parse(JSON.stringify(LIBRARY[0])); delete broken.frames[1].pos['A.F1'];
    expect(() => parseScenario(broken)).toThrow(/A\.F1/);
    const ghost = JSON.parse(JSON.stringify(LIBRARY[0])); ghost.frames[0].carrier = 'nobody';
    expect(() => parseScenario(ghost)).toThrow(/carrier/);
  });
});
