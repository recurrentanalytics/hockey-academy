import { describe, expect, it } from 'vitest';
import { ALMANAC_ALL, LEAGUES, TEAMS, league, teamFor, validateAlmanac, validateTeams, type League } from './almanac.ts';

const base: League = {
  id: 'x', status: 'verified', name: 'X League', abbr: 'XL', countries: ['Nowhere'], region: 'europe', sex: 'men', kind: 'professional',
  tier: 1, active: true, founded: { value: '1990', quote: 'founded in 1990', url: 'https://example.org' }, ended: null,
  championship: { value: 'X Cup', quote: 'the X Cup', url: 'https://example.org' }, teams: null, governingBody: null,
  summary: '', sources: [{ url: 'https://example.org', kind: 'official' }], notes: '',
};

describe('almanac', () => {
  it('every record passes validation', () => {
    expect(validateAlmanac(ALMANAC_ALL)).toEqual([]);
  });
  it('every team record passes validation and is found from its league list', () => {
    expect(validateTeams(TEAMS, LEAGUES)).toEqual([]);
    const unmatched = TEAMS.filter((t) => !league(t.league)?.teams?.names.some((n) => teamFor(t.league, n) === t)).map((t) => t.id);
    expect(unmatched).toEqual([]);
  });
  it('rejects a fact without a quote, a stale team list, and verified without a championship', () => {
    const bad: League[] = [
      { ...base, id: 'a', founded: { value: '1990', quote: '', url: 'u' } },
      { ...base, id: 'b', teams: { count: 1, season: '', names: ['p', 'q'], quote: '', url: 'u' } },
      { ...base, id: 'c', championship: null },
      { ...base, id: 'd', active: false },
    ];
    const errs = validateAlmanac(bad).join('\n');
    expect(errs).toMatch(/a\.founded: a verbatim quote/);
    expect(errs).toMatch(/b\.teams: the season/);
    expect(errs).toMatch(/b\.teams: count 1 but 2 names/);
    expect(errs).toMatch(/c: "verified" needs/);
    expect(errs).toMatch(/d: inactive but no end/);
  });
});
