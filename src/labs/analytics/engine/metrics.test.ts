import { describe, expect, it } from 'vitest';
import { DEFAULT_POINTS, METRIC_DEFS, gamesFromEvents, leagueTotals, metricCounts, metricValue, standings, sumTallies, teamGameTallies, teamLine, teamTotals } from './metrics.ts';
import { simulateSeason } from './simulate.ts';
import type { Game, ShotEvent, ShotResult, Tally } from './types.ts';

const ev = (game: number, team: number, opp: number, result: ShotResult, home = team === 0): ShotEvent =>
  ({ game, period: 1, t: 0, team, opp, home, x: 20, y: 0, type: 'wrist', rebound: false, rush: false, result, strength: '5v5' });

// a hand-countable game: team 0 takes 10 attempts (2 blocked, 3 missed, 4 saved, 1 goal), team 1 takes 5 (1 blocked, 1 missed, 1 saved, 2 goals)
const hand: ShotEvent[] = [
  ...Array.from({ length: 2 }, () => ev(1, 0, 1, 'blocked')), ...Array.from({ length: 3 }, () => ev(1, 0, 1, 'missed')),
  ...Array.from({ length: 4 }, () => ev(1, 0, 1, 'saved')), ev(1, 0, 1, 'goal'),
  ev(1, 1, 0, 'blocked'), ev(1, 1, 0, 'missed'), ev(1, 1, 0, 'saved'), ev(1, 1, 0, 'goal'), ev(1, 1, 0, 'goal'),
];

describe('counting', () => {
  const [a, b] = teamTotals(hand, 2);
  it('Corsi, Fenwick, shots, goals by hand', () => {
    expect(a).toEqual({ gp: 1, cf: 10, ca: 5, ff: 8, fa: 4, sf: 5, sa: 3, gf: 1, ga: 2 });
    expect(b).toEqual({ gp: 1, cf: 5, ca: 10, ff: 4, fa: 8, sf: 3, sa: 5, gf: 2, ga: 1 });
  });
  it('shares, percentages, PDO and rates', () => {
    const l = teamLine(0, a);
    expect(l.cfPct).toBeCloseTo(10 / 15, 12);
    expect(l.ffPct).toBeCloseTo(8 / 12, 12);
    expect(l.sfPct).toBeCloseTo(5 / 8, 12);
    expect(l.gfPct).toBeCloseTo(1 / 3, 12);
    expect(l.shPct).toBeCloseTo(0.2, 12);
    expect(l.svPct).toBeCloseTo(1 - 2 / 3, 12);
    expect(l.pdo).toBeCloseTo(100 * (0.2 + 1 / 3), 10);
    expect(l.minutes).toBe(60);
    expect(l.cf60).toBe(10);
    expect(teamLine(0, { ...a, gp: 2 }).cf60).toBe(5);
    expect(teamLine(0, a, 30).cf60).toBe(20);
  });
  it('two teams’ shares are complementary', () => {
    for (const k of ['cfPct', 'ffPct', 'sfPct', 'gfPct'] as const) expect(metricValue(k, a) + metricValue(k, b)).toBeCloseTo(1, 12);
  });
  it('empty denominators give NaN, not a made-up number', () => {
    const z: Tally = { gp: 0, cf: 0, ca: 0, ff: 0, fa: 0, sf: 0, sa: 0, gf: 0, ga: 0 };
    expect(metricValue('cfPct', z)).toBeNaN();
    expect(metricValue('shPct', z)).toBeNaN();
    expect(teamLine(0, z).cf60).toBeNaN();
  });
  it('metricCounts agree with metricValue', () => {
    for (const d of METRIC_DEFS) {
      const c = metricCounts(d.key, a);
      if (c) expect(c.k / c.n).toBeCloseTo(metricValue(d.key, a), 12); else expect(d.key).toBe('pdo');
    }
  });
  it('every metric has a formula and a definition', () => {
    for (const d of METRIC_DEFS) { expect(d.formula).toContain('='); expect(d.definition.length).toBeGreaterThan(20); }
  });
});

describe('on a simulated season', () => {
  const s = simulateSeason({ gamesPerTeam: 30 }, 8);
  const totals = teamTotals(s.events, s.teams.length);
  it('event-derived tallies equal the simulator’s own', () => {
    expect(teamGameTallies(s.events, s.teams.length)).toEqual(s.tallies);
    expect(totals[3]).toEqual(sumTallies(s.tallies[3]));
    expect(sumTallies(s.tallies[3], 0, 10).gp).toBe(10);
  });
  it('league identities: for = against, league PDO = 100, shares average one half', () => {
    const L = leagueTotals(totals);
    expect(L.cf).toBe(L.ca); expect(L.ff).toBe(L.fa); expect(L.sf).toBe(L.sa); expect(L.gf).toBe(L.ga);
    expect(L.cf).toBe(s.events.length);
    expect(metricValue('pdo', L)).toBeCloseTo(100, 10);
    expect(metricValue('cfPct', L)).toBeCloseTo(0.5, 12);
    for (const t of totals) { expect(t.cf).toBeGreaterThanOrEqual(t.ff); expect(t.ff).toBeGreaterThanOrEqual(t.sf); expect(t.sf).toBeGreaterThanOrEqual(t.gf); }
  });
  it('games rebuilt from events carry the same scores', () => {
    const rebuilt = gamesFromEvents(s.events);
    expect(rebuilt).toHaveLength(s.games.length);
    for (let i = 0; i < 40; i++) {
      expect(rebuilt[i].homeGoals).toBe(s.games[i].homeGoals);
      expect(rebuilt[i].awayGoals).toBe(s.games[i].awayGoals);
      expect(rebuilt[i].home).toBe(s.games[i].home);
    }
  });
  it('standings: points add up and ranks are ordered', () => {
    const table = standings(s.games, s.teams.length);
    const ot = s.games.filter((g) => g.overtime).length;
    expect(table.reduce((a, r) => a + r.pts, 0)).toBe(2 * s.games.length + ot);
    expect(table.reduce((a, r) => a + r.w, 0)).toBe(s.games.length);
    expect(table.reduce((a, r) => a + r.diff, 0)).toBe(0);
    for (const r of table) { expect(r.gp).toBe(30); expect(r.w + r.l + r.otl + r.t).toBe(30); expect(r.pts).toBe(2 * r.w + r.otl); }
    for (let i = 1; i < table.length; i++) expect(table[i - 1].pts).toBeGreaterThanOrEqual(table[i].pts);
    expect(table.map((r) => r.rank)).toEqual(table.map((_, i) => i + 1));
  });
});

describe('standings rules', () => {
  const games: Game[] = [
    { id: 1, round: 0, home: 0, away: 1, homeGoals: 3, awayGoals: 1, overtime: false, winner: 0 },
    { id: 2, round: 1, home: 1, away: 2, homeGoals: 2, awayGoals: 2, overtime: true, winner: 2 },
    { id: 3, round: 2, home: 2, away: 0, homeGoals: 1, awayGoals: 1, overtime: false, winner: null },
  ];
  it('win 2, overtime loss 1, undecided tie 1 each', () => {
    const t = standings(games, 3, DEFAULT_POINTS);
    const by = (team: number) => t.find((r) => r.team === team)!;
    expect(by(0)).toMatchObject({ gp: 2, w: 1, l: 0, otl: 0, t: 1, pts: 3, gf: 4, ga: 2 });
    expect(by(1)).toMatchObject({ gp: 2, w: 0, l: 1, otl: 1, pts: 1 });
    expect(by(2)).toMatchObject({ gp: 2, w: 1, t: 1, pts: 3 });
    // 0 and 2 level on points and wins; goal difference decides
    expect(t[0].team).toBe(0);
  });
  it('another points rule changes the table', () => {
    const t = standings(games, 3, { win: 3, overtimeLoss: 1, tie: 1, loss: 0 });
    expect(t.find((r) => r.team === 0)!.pts).toBe(4);
  });
});
