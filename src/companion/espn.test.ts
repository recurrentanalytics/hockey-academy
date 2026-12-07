import { describe, expect, it } from 'vitest';
import { fetchCached, outcome, parseGames, parseStandings, splitSchedule } from './espn.ts';

// Synthetic answers in the shape of ESPN's site API (teams invented). Scoreboards give scores as strings,
// team schedules as objects; standings come in conference groups; the PWHL names its columns differently.
const team = (id: string, abbr: string) => ({ id, abbreviation: abbr, displayName: `Team ${abbr}` });
const ev = (id: string, date: string, state: string, detail: string, h: unknown, a: unknown, hw?: boolean) => ({
  id, date, status: { type: { state, shortDetail: detail } },
  competitions: [{ venue: { fullName: 'Arena' }, broadcasts: [{ names: ['TV1'] }],
    competitors: [{ homeAway: 'home', team: team('1', 'AAA'), score: h, winner: hw }, { homeAway: 'away', team: team('2', 'BBB'), score: a, winner: hw === undefined ? undefined : !hw }] }],
});
const scoreboard = { events: [ev('g2', '2026-12-06T20:00Z', 'post', 'Final/OT', '3', '2', true), ev('g1', '2026-12-05T20:00Z', 'post', 'Final', '1', '4', false)] };
const schedule = { events: [
  ev('s1', '2026-12-01T00:00Z', 'post', 'Final', { value: 2, displayValue: '2' }, { value: 5, displayValue: '5' }, false),
  ev('s2', '2026-12-03T00:00Z', 'post', 'Final/SO', { value: 3, displayValue: '3' }, { value: 4, displayValue: '4' }, false),
  ev('s3', '2026-12-05T00:00Z', 'in', '2nd 10:00', { value: 1, displayValue: '1' }, { value: 0, displayValue: '0' }),
  ev('s4', '2026-12-09T00:00Z', 'pre', 'Wed 7:00 PM', undefined, undefined),
] };
const stats = (o: Record<string, number | string>) => Object.entries(o).map(([name, v]) => ({ name, value: typeof v === 'number' ? v : undefined, displayValue: String(v) }));
const standings = { children: [
  { name: 'East', standings: { entries: [
    { team: team('1', 'AAA'), stats: stats({ gamesPlayed: 10, wins: 5, losses: 4, otLosses: 1, points: 11, pointsFor: 30, pointsAgainst: 28, streak: 'W2' }) },
    { team: team('2', 'BBB'), stats: stats({ gamesPlayed: 9, wins: 6, losses: 3, otLosses: 0, points: 12, pointsFor: 31, pointsAgainst: 20, streak: 'L1' }) },
  ] } },
] };
const pwhl = { children: [{ name: 'PWHL', standings: { entries: [{ team: team('7', 'CCC'), stats: stats({ gamesPlayed: 4, wins: 2, OTWins: 1, OTLosses: 1, losses: 0, points: 9, pointsFor: 12, pointsAgainst: 7, streak: 'W3' }) }] } }] };

describe('parseGames', () => {
  it('reads scoreboards, sorted by time, scores as numbers', () => {
    const g = parseGames(scoreboard);
    expect(g.map((x) => x.id)).toEqual(['g1', 'g2']);
    expect(g[1]).toMatchObject({ state: 'post', detail: 'Final/OT', venue: 'Arena', broadcasts: ['TV1'], home: { abbr: 'AAA', score: 3, winner: true }, away: { score: 2 } });
  });
  it('reads team schedules with object scores, and drops scores of games not begun', () => {
    const g = parseGames(schedule);
    expect(g[0].home.score).toBe(2);
    expect(g[3]).toMatchObject({ state: 'pre', home: { score: null }, away: { score: null } });
  });
  it('tolerates missing parts', () => {
    expect(parseGames({})).toEqual([]);
    expect(parseGames({ events: [{ id: 'x' }, { id: 'y', competitions: [{ competitors: [] }] }] })).toEqual([]);
  });
});

describe('schedule from the team’s view', () => {
  const g = parseGames(schedule);
  it('splits results, live and upcoming', () => {
    const s = splitSchedule(g, new Date('2026-12-05T01:00:00Z'));
    expect(s.results.map((x) => x.id)).toEqual(['s2', 's1']);
    expect(s.live.map((x) => x.id)).toEqual(['s3']);
    expect(s.upcoming.map((x) => x.id)).toEqual(['s4']);
  });
  it('names wins, losses and losses after regulation', () => {
    expect(outcome(g[0], '2')).toBe('W');
    expect(outcome(g[0], '1')).toBe('L');
    expect(outcome(g[1], '1')).toBe('OTL');
    expect(outcome(g[3], '1')).toBeNull();
  });
});

describe('parseStandings', () => {
  it('ranks by points, then fewer games', () => {
    const r = parseStandings(standings);
    expect(r.map((x) => x.abbr)).toEqual(['BBB', 'AAA']);
    expect(r[1]).toMatchObject({ group: 'East', gp: 10, w: 5, l: 4, otl: 1, pts: 11, gf: 30, ga: 28, streak: 'W2' });
  });
  it('reads the PWHL’s column names', () => {
    expect(parseStandings(pwhl)[0]).toMatchObject({ otl: 1, pts: 9, streak: 'W3' });
  });
});

describe('fetchCached', () => {
  const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
  it('keeps the last answer and falls back to it offline', async () => {
    const store = mem();
    const ok = (async () => new Response(JSON.stringify(scoreboard))) as unknown as typeof fetch;
    const fresh = await fetchCached('u', parseGames, ok, store);
    expect(fresh.cached).toBe(false);
    const down = (async () => { throw new TypeError('offline'); }) as unknown as typeof fetch;
    const old = await fetchCached('u', parseGames, down, store);
    expect(old).toMatchObject({ cached: true, at: fresh.at });
    expect(old.data).toHaveLength(2);
    await expect(fetchCached('other', parseGames, down, store)).rejects.toThrow('offline');
  });
  it('treats an HTTP error like a failure', async () => {
    const bad = (async () => new Response('no', { status: 503 })) as unknown as typeof fetch;
    await expect(fetchCached('u', parseGames, bad, mem())).rejects.toThrow('HTTP 503');
  });
});
