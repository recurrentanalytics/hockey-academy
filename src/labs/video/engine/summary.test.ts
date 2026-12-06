import { describe, expect, it } from 'vitest';
import { addMarker, createProject, type MarkerInput, type VideoProject } from './project.ts';
import { entrySummary, filterMarkers, MIN_N, NO_OUTCOME, outcomeShares, share, summarise, timeBetween } from './summary.ts';

function build(markers: MarkerInput[]): VideoProject {
  let p = createProject({ id: 'vp', now: '2026-01-01T00:00:00.000Z' });
  markers.forEach((m, i) => { p = addMarker(p, m, `m${i}`); });
  return p;
}
const many = (n: number, m: Omit<MarkerInput, 't'>, from = 0): MarkerInput[] => Array.from({ length: n }, (_, i) => ({ ...m, t: from + i }));

describe('shares and small samples', () => {
  it('suppresses a rate below MIN_N observations but keeps the count', () => {
    expect(MIN_N).toBe(10);
    expect(share('x', 3, 9)).toEqual({ key: 'x', count: 3, n: 9, rate: null, lowN: true });
    expect(share('x', 3, 10)).toEqual({ key: 'x', count: 3, n: 10, rate: 0.3, lowN: false });
    expect(share('x', 0, 0).rate).toBeNull();
  });
  it('lists the vocabulary first, then other outcomes used, then unrecorded', () => {
    const p = build([
      { t: 1, category: 'face-off', outcome: 'won' }, { t: 2, category: 'face-off', outcome: 'tied up' }, { t: 3, category: 'face-off' },
    ]);
    const shares = outcomeShares(p.markers, ['won', 'lost']);
    expect(shares.map((s) => [s.key, s.count])).toEqual([['won', 1], ['lost', 0], ['tied up', 1], [NO_OUTCOME, 1]]);
    expect(shares.every((s) => s.n === 3 && s.rate === null)).toBe(true);
  });
});

describe('summarise', () => {
  const p = build([
    ...many(6, { category: 'shot-attempt', team: 'A', outcome: 'on goal', pos: { x: 20, y: 0 } }),
    ...many(4, { category: 'shot-attempt', team: 'B', outcome: 'blocked' }, 100),
    { t: 200, category: 'turnover' },
    { t: 201, category: 'retired-category', team: 'A' },
  ]);
  it('counts by category, team and outcome', () => {
    const s = summarise(p);
    expect(s.total).toBe(12);
    expect(s.teams).toEqual({ A: 7, B: 4, none: 1 });
    const shots = s.byCategory.find((c) => c.category.id === 'shot-attempt')!;
    expect(shots).toMatchObject({ count: 10, teamA: 6, teamB: 4, noTeam: 0, withPosition: 6 });
    expect(shots.outcomes.find((o) => o.key === 'on goal')).toMatchObject({ count: 6, n: 10, rate: 0.6, lowN: false });
    expect(s.byCategory.find((c) => c.category.id === 'face-off')!.count).toBe(0);
  });
  it('still counts markers whose category has been removed from the vocabulary', () => {
    const row = summarise(p).byCategory.find((c) => c.category.id === 'retired-category')!;
    expect(row.count).toBe(1);
    expect(row.category.code).toBe('?');
  });
  it('can be restricted to one team', () => {
    const s = summarise(p, 'B');
    expect(s.total).toBe(4);
    expect(s.byCategory.find((c) => c.category.id === 'shot-attempt')!.outcomes.find((o) => o.key === 'blocked')).toMatchObject({ count: 4, n: 4, rate: null, lowN: true });
  });
  it('filters the marker list', () => {
    expect(filterMarkers(p.markers, { category: 'shot-attempt', team: 'B' }).length).toBe(4);
    expect(filterMarkers(p.markers, { team: 'none' }).length).toBe(1);
    expect(filterMarkers(p.markers, { text: 'BLOCK' }).length).toBe(4);
    expect(filterMarkers(p.markers, {}).length).toBe(12);
  });
});

describe('zone entries by type', () => {
  const p = build([
    ...many(8, { category: 'entry-carried', team: 'A', outcome: 'controlled' }),
    ...many(4, { category: 'entry-carried', team: 'A', outcome: 'failed' }, 20),
    ...many(3, { category: 'entry-dumped', team: 'A', outcome: 'uncontrolled' }, 40),
    ...many(2, { category: 'entry-dumped', team: 'B', outcome: 'controlled' }, 60),
    { t: 90, category: 'shot-attempt', team: 'A', outcome: 'goal' },
  ]);
  it('gives a row per entry type with n and outcome shares', () => {
    const s = entrySummary(p);
    expect(s.outcomeKeys).toEqual(['controlled', 'uncontrolled', 'failed']);
    expect(s.rows.map((r) => [r.type, r.n, r.lowN])).toEqual([['carried', 12, false], ['dumped', 5, true], ['passed', 0, true]]);
    const carried = s.rows[0];
    expect(carried.outcomes.map((o) => o.count)).toEqual([8, 0, 4]);
    expect(carried.outcomes[0].rate).toBeCloseTo(8 / 12, 10);
    expect(carried.ofEntries).toMatchObject({ count: 12, n: 17 });
    expect(carried.ofEntries.rate).toBeCloseTo(12 / 17, 10);
  });
  it('does not report a rate where n < 10', () => {
    const dumped = entrySummary(p).rows[1];
    expect(dumped.n).toBe(5);
    expect(dumped.outcomes.map((o) => o.rate)).toEqual([null, null, null]);
    expect(dumped.outcomes.map((o) => o.count)).toEqual([2, 3, 0]);
  });
  it('totals all entries and ignores other categories', () => {
    const total = entrySummary(p).total;
    expect(total.n).toBe(17);
    expect(total.outcomes.map((o) => o.count)).toEqual([10, 3, 4]);
    expect(total.outcomes[0].rate).toBeCloseTo(10 / 17, 10);
  });
  it('can be restricted to a team, which may push n below the threshold', () => {
    const b = entrySummary(p, 'B');
    expect(b.total.n).toBe(2);
    expect(b.total.outcomes.every((o) => o.rate === null)).toBe(true);
  });
  it('adds a column for entries with no outcome recorded', () => {
    const q = addMarker(p, { t: 95, category: 'entry-passed', team: 'A' }, 'extra');
    const s = entrySummary(q);
    expect(s.outcomeKeys[s.outcomeKeys.length - 1]).toBe(NO_OUTCOME);
    expect(s.rows[2].outcomes[s.outcomeKeys.length - 1].count).toBe(1);
  });
  it('is empty but well-formed with no markers', () => {
    const s = entrySummary(build([]));
    expect(s.total.n).toBe(0);
    expect(s.rows.length).toBe(3);
  });
});

describe('time between events', () => {
  it('measures the gaps between consecutive events', () => {
    const g = timeBetween(build([{ t: 10, category: 'other' }, { t: 4, category: 'other' }, { t: 20, category: 'other' }, { t: 22, category: 'other' }]).markers);
    expect(g.gaps).toEqual([6, 10, 2]);
    expect(g).toMatchObject({ events: 4, n: 3, mean: 6, median: 6, min: 2, max: 10 });
  });
  it('takes the middle pair for an even number of gaps', () => {
    expect(timeBetween(build([{ t: 0, category: 'other' }, { t: 2, category: 'other' }, { t: 10, category: 'other' }]).markers).median).toBe(5);
  });
  it('has nothing to say about fewer than two events', () => {
    expect(timeBetween([])).toMatchObject({ events: 0, n: 0, mean: null, median: null });
    expect(timeBetween(build([{ t: 3, category: 'other' }]).markers)).toMatchObject({ events: 1, n: 0, mean: null });
  });
});
