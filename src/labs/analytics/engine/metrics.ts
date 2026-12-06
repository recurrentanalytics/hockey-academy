/**
 * Descriptive statistics from shot events. Every definition is written out here once and printed by the UI
 * from METRIC_DEFS, so the page and the code cannot disagree.
 *
 * Counting rules (per team, "for" = attempts by the team, "against" = attempts by its opponents):
 *   Corsi   C = blocked + missed + saved + goals      (all shot attempts)
 *   Fenwick F = missed + saved + goals                (unblocked attempts)
 *   Shots   S = saved + goals                         (shots on goal)
 *   Goals   G
 * Shares   XF% = XF / (XF + XA)   for X in {C, F, S, G}
 * Sh%  = GF / SF        Sv% = 1 − GA / SA        PDO = 100 · (Sh% + Sv%)
 * Rates   X/60 = X / minutes · 60, minutes = games × 60 (the simulated league plays 60 minutes of 5v5).
 */
import { addTally, countShot, emptyTally, type Game, type ShotEvent, type Tally } from './types.ts';

export type MetricKey = 'cfPct' | 'ffPct' | 'sfPct' | 'gfPct' | 'shPct' | 'svPct' | 'pdo';

export interface MetricDef { key: MetricKey; label: string; name: string; formula: string; definition: string; kind: 'share' | 'rate' | 'index' }

export const METRIC_DEFS: readonly MetricDef[] = [
  { key: 'cfPct', label: 'CF%', name: 'Corsi share', kind: 'share', formula: 'CF% = CF / (CF + CA)', definition: 'Share of all shot attempts (blocked, missed, saved, goals) taken by the team.' },
  { key: 'ffPct', label: 'FF%', name: 'Fenwick share', kind: 'share', formula: 'FF% = FF / (FF + FA)', definition: 'Share of unblocked shot attempts (missed, saved, goals) taken by the team.' },
  { key: 'sfPct', label: 'SF%', name: 'Shot share', kind: 'share', formula: 'SF% = SF / (SF + SA)', definition: 'Share of shots on goal (saved shots and goals) taken by the team.' },
  { key: 'gfPct', label: 'GF%', name: 'Goal share', kind: 'share', formula: 'GF% = GF / (GF + GA)', definition: 'Share of goals scored by the team.' },
  { key: 'shPct', label: 'Sh%', name: 'Shooting percentage', kind: 'rate', formula: 'Sh% = GF / SF', definition: 'Goals per shot on goal by the team.' },
  { key: 'svPct', label: 'Sv%', name: 'Save percentage', kind: 'rate', formula: 'Sv% = 1 − GA / SA', definition: 'Share of opponents’ shots on goal that did not score.' },
  { key: 'pdo', label: 'PDO', name: 'PDO', kind: 'index', formula: 'PDO = 100 · (Sh% + Sv%)', definition: 'Sum of shooting and save percentage; exactly 100 for the league as a whole.' },
];
export const metricDef = (key: MetricKey) => METRIC_DEFS.find((d) => d.key === key)!;

const ratio = (a: number, b: number) => (b > 0 ? a / b : NaN);

/** The value of a metric for a tally; NaN when its denominator is zero. */
export function metricValue(key: MetricKey, t: Tally): number {
  switch (key) {
    case 'cfPct': return ratio(t.cf, t.cf + t.ca);
    case 'ffPct': return ratio(t.ff, t.ff + t.fa);
    case 'sfPct': return ratio(t.sf, t.sf + t.sa);
    case 'gfPct': return ratio(t.gf, t.gf + t.ga);
    case 'shPct': return ratio(t.gf, t.sf);
    case 'svPct': return 1 - ratio(t.ga, t.sa);
    case 'pdo': return 100 * (ratio(t.gf, t.sf) + 1 - ratio(t.ga, t.sa));
  }
}

/** For a binomial-type metric: successes and trials, so that an interval can be computed. null for PDO. */
export function metricCounts(key: MetricKey, t: Tally): { k: number; n: number } | null {
  switch (key) {
    case 'cfPct': return { k: t.cf, n: t.cf + t.ca };
    case 'ffPct': return { k: t.ff, n: t.ff + t.fa };
    case 'sfPct': return { k: t.sf, n: t.sf + t.sa };
    case 'gfPct': return { k: t.gf, n: t.gf + t.ga };
    case 'shPct': return { k: t.gf, n: t.sf };
    case 'svPct': return { k: t.sa - t.ga, n: t.sa };
    case 'pdo': return null;
  }
}

export interface TeamLine extends Tally {
  team: number;
  minutes: number;
  cfPct: number; ffPct: number; sfPct: number; gfPct: number; shPct: number; svPct: number; pdo: number;
  cf60: number; ca60: number; ff60: number; fa60: number; sf60: number; sa60: number; gf60: number; ga60: number;
}

/** All descriptive statistics of one team from its tally. `minutesPerGame` defaults to 60 (regulation, 5v5). */
export function teamLine(team: number, t: Tally, minutesPerGame = 60): TeamLine {
  const minutes = t.gp * minutesPerGame;
  const per60 = (v: number) => (minutes > 0 ? (v / minutes) * 60 : NaN);
  return {
    team, ...t, minutes,
    cfPct: metricValue('cfPct', t), ffPct: metricValue('ffPct', t), sfPct: metricValue('sfPct', t), gfPct: metricValue('gfPct', t),
    shPct: metricValue('shPct', t), svPct: metricValue('svPct', t), pdo: metricValue('pdo', t),
    cf60: per60(t.cf), ca60: per60(t.ca), ff60: per60(t.ff), fa60: per60(t.fa), sf60: per60(t.sf), sa60: per60(t.sa), gf60: per60(t.gf), ga60: per60(t.ga),
  };
}

/**
 * Per-team, per-game tallies from raw events: out[team][k] is the team's k-th game in order of game id.
 * A game exists for a team if at least one event of that game involves it.
 */
export function teamGameTallies(events: readonly ShotEvent[], teams: number): Tally[][] {
  const perTeam: Map<number, Tally>[] = Array.from({ length: teams }, () => new Map());
  const get = (team: number, game: number) => {
    let t = perTeam[team].get(game);
    if (!t) { t = { ...emptyTally(), gp: 1 }; perTeam[team].set(game, t); }
    return t;
  };
  for (const e of events) {
    if (e.team < 0 || e.team >= teams || e.opp < 0 || e.opp >= teams) continue;
    countShot(get(e.team, e.game), e.result, 'f');
    countShot(get(e.opp, e.game), e.result, 'a');
  }
  return perTeam.map((m) => [...m.entries()].sort((a, b) => a[0] - b[0]).map(([, t]) => t));
}

export function sumTallies(list: readonly Tally[], from = 0, to = list.length): Tally {
  let out = emptyTally();
  for (let i = from; i < Math.min(to, list.length); i++) out = addTally(out, list[i]);
  return out;
}

/** Season totals per team. */
export function teamTotals(events: readonly ShotEvent[], teams: number): Tally[] {
  return teamGameTallies(events, teams).map((g) => sumTallies(g));
}

/** League totals: every attempt counted once on the "for" side. */
export function leagueTotals(totals: readonly Tally[]): Tally {
  return totals.reduce((a, t) => addTally(a, t), emptyTally());
}

/** Reconstruct games from events (imported files): the two teams of a game and the goals recorded for each. */
export function gamesFromEvents(events: readonly ShotEvent[]): Game[] {
  const map = new Map<number, Game>();
  let round = 0;
  for (const e of events) {
    let g = map.get(e.game);
    if (!g) {
      g = { id: e.game, round: round++, home: e.home ? e.team : e.opp, away: e.home ? e.opp : e.team, homeGoals: 0, awayGoals: 0, overtime: false, winner: null };
      map.set(e.game, g);
    }
    if (e.result === 'goal') { if (e.team === g.home) g.homeGoals++; else if (e.team === g.away) g.awayGoals++; }
  }
  const out = [...map.values()].sort((a, b) => a.id - b.id);
  for (const g of out) g.winner = g.homeGoals > g.awayGoals ? g.home : g.awayGoals > g.homeGoals ? g.away : null;
  return out;
}

/* ---------- standings ---------- */

export interface PointsRule { win: number; overtimeLoss: number; tie: number; loss: number }
/** The simulated league's convention: 2 for any win, 1 for an overtime loss; an undecided tie (imports) gives 1 each. */
export const DEFAULT_POINTS: PointsRule = { win: 2, overtimeLoss: 1, tie: 1, loss: 0 };

export interface StandingRow { team: number; gp: number; w: number; l: number; otl: number; t: number; pts: number; gf: number; ga: number; diff: number; rank: number }

/**
 * Standings from game results. Order: points, then wins, then goal difference, then goals for, then team index.
 * W counts all wins; L regulation losses; OTL losses after regulation ended level; T undecided ties.
 */
export function standings(games: readonly Game[], teams: number, rule: PointsRule = DEFAULT_POINTS): StandingRow[] {
  const rows: StandingRow[] = Array.from({ length: teams }, (_, team) => ({ team, gp: 0, w: 0, l: 0, otl: 0, t: 0, pts: 0, gf: 0, ga: 0, diff: 0, rank: 0 }));
  for (const g of games) {
    const h = rows[g.home], a = rows[g.away];
    if (!h || !a) continue;
    h.gp++; a.gp++;
    h.gf += g.homeGoals; h.ga += g.awayGoals; a.gf += g.awayGoals; a.ga += g.homeGoals;
    if (g.winner === null) { h.t++; a.t++; h.pts += rule.tie; a.pts += rule.tie; continue; }
    const win = g.winner === g.home ? h : a, lose = g.winner === g.home ? a : h;
    win.w++; win.pts += rule.win;
    if (g.overtime) { lose.otl++; lose.pts += rule.overtimeLoss; } else { lose.l++; lose.pts += rule.loss; }
  }
  for (const r of rows) r.diff = r.gf - r.ga;
  rows.sort((x, y) => y.pts - x.pts || y.w - x.w || y.diff - x.diff || y.gf - x.gf || x.team - y.team);
  rows.forEach((r, i) => { r.rank = i + 1; });
  return rows;
}
