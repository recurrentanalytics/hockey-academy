import { describe, expect, it } from 'vitest';
import { getRink, insideRink, distanceToGoal, angleOffCentre } from '../../../rink/geometry.ts';
import { Rng } from './rng.ts';
import { DEFAULT_PARAMS, P_MAX, calibrate, describeGenerator, drawRawShot, drawTalents, normaliseParams, placeShot, schedule, simulateSeason, trueGoalProbability, truthEta } from './simulate.ts';

const season = simulateSeason({}, 20260);

describe('parameters', () => {
  it('normalises into legal ranges', () => {
    const p = normaliseParams({ teams: 7, gamesPerTeam: 1e6, fenwickShooting: 3, sdQuality: -1 });
    expect(p.teams).toBe(8);
    expect(p.gamesPerTeam).toBe(164);
    expect(p.fenwickShooting).toBe(0.4);
    expect(p.sdQuality).toBe(0);
    expect(p.truth.type.wrist).toBe(0);
    expect(normaliseParams({})).toEqual(DEFAULT_PARAMS);
    expect(normaliseParams({ teams: NaN as unknown as number }).teams).toBe(16);
  });
});

describe('schedule', () => {
  it('every team plays exactly once per round and meets everyone in a cycle', () => {
    const fx = schedule(8, 14);
    expect(fx).toHaveLength(8 / 2 * 14);
    for (let round = 0; round < 14; round++) {
      const seen = fx.filter((f) => f.round === round).flatMap((f) => [f.home, f.away]).sort((a, b) => a - b);
      expect(seen).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    }
    const opponents = new Set(fx.filter((f) => f.round < 7 && (f.home === 0 || f.away === 0)).map((f) => (f.home === 0 ? f.away : f.home)));
    expect(opponents.size).toBe(7);
    // home and away are close to balanced over two cycles
    const home0 = fx.filter((f) => f.home === 3).length;
    expect(home0).toBeGreaterThanOrEqual(5);
    expect(home0).toBeLessThanOrEqual(9);
  });
});

describe('determinism', () => {
  it('same seed and parameters → the same season, event for event', () => {
    const again = simulateSeason({}, 20260);
    expect(again.events.length).toBe(season.events.length);
    expect(again.events[1234]).toEqual(season.events[1234]);
    expect(again.games).toEqual(season.games);
    expect(again.talents).toEqual(season.talents);
  });
  it('a different seed → a different season', () => {
    const other = simulateSeason({}, 20261);
    expect(other.talents).not.toEqual(season.talents);
    expect(other.games.map((g) => g.homeGoals)).not.toEqual(season.games.map((g) => g.homeGoals));
  });
  it('a longer season extends the shorter one without changing its games', () => {
    const short = simulateSeason({ gamesPerTeam: 10 }, 20260);
    expect(season.games.slice(0, short.games.length)).toEqual(short.games);
  });
  it('the tallies-only fast path gives the same counts as the full play-by-play', () => {
    const fast = simulateSeason({}, 20260, { events: false });
    expect(fast.events).toHaveLength(0);
    expect(fast.tallies).toEqual(season.tallies);
    expect(fast.games).toEqual(season.games);
  });
});

describe('events', () => {
  const g = getRink('NHL');
  it('are on the ice, in front of the attacked goal line, ordered in time within a game', () => {
    let lastGame = 0, lastT = -1;
    for (const e of season.events) {
      expect(insideRink(g, e)).toBe(true);
      expect(e.x).toBeLessThan(g.goalLineX);
      expect(e.t).toBeGreaterThanOrEqual(0);
      expect(e.t).toBeLessThan(3600);
      expect(e.period).toBe(Math.min(3, Math.floor(e.t / 1200) + 1));
      expect(e.strength).toBe('5v5');
      expect(e.team).not.toBe(e.opp);
      if (e.game === lastGame) expect(e.t).toBeGreaterThanOrEqual(lastT);
      else expect(e.game).toBeGreaterThan(lastGame);
      lastGame = e.game; lastT = e.t;
    }
  });
  it('carry a true probability consistent with the published function', () => {
    const p = season.params;
    for (const e of season.events.slice(0, 3000)) {
      const eta = truthEta({ distance: distanceToGoal(g, e, 1), angle: angleOffCentre(g, e, 1), rebound: e.rebound, rush: e.rush, xpass: !!e.xpass, type: e.type as 'wrist' }, p.truth);
      const mult = Math.exp(season.talents[e.team].finishing - season.talents[e.opp].goaltending);
      // coordinates are rounded to centimetres in the event file, so allow a small tolerance
      expect(e.pTrue!).toBeCloseTo(trueGoalProbability(eta, season.calibration.intercept, mult), 2);
      expect(e.pTrue!).toBeLessThanOrEqual(P_MAX);
    }
  });
  it('a rebound follows a saved shot of the same team within 3 seconds', () => {
    const byGame = new Map<number, typeof season.events>();
    for (const e of season.events) { if (!byGame.has(e.game)) byGame.set(e.game, []); byGame.get(e.game)!.push(e); }
    let checked = 0;
    for (const list of byGame.values()) {
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e.rebound) continue;
        const parent = list.slice(Math.max(0, i - 12), i).reverse().find((q) => q.team === e.team && q.result === 'saved' && e.t - q.t <= 3.05 && e.t - q.t >= 0);
        expect(parent).toBeTruthy();
        checked++;
      }
      if (checked > 300) break;
    }
    expect(checked).toBeGreaterThan(100);
  });
  it('game scores equal the goals in the play-by-play', () => {
    for (const game of season.games.slice(0, 60)) {
      const ev = season.events.filter((e) => e.game === game.id);
      expect(ev.filter((e) => e.team === game.home && e.result === 'goal')).toHaveLength(game.homeGoals);
      expect(ev.filter((e) => e.team === game.away && e.result === 'goal')).toHaveLength(game.awayGoals);
      expect(game.overtime).toBe(game.homeGoals === game.awayGoals);
      expect([game.home, game.away]).toContain(game.winner);
    }
  });
});

describe('league averages hit their targets', () => {
  // a long season with no talent spread isolates the calibration from sampling of talents
  const flat = simulateSeason({ gamesPerTeam: 164, sdRateFor: 0, sdRateAgainst: 0, sdQuality: 0, sdFinishing: 0, sdGoaltending: 0 }, 99);
  const n = flat.events.length;
  const unblocked = flat.events.filter((e) => e.result !== 'blocked');
  const goals = flat.events.filter((e) => e.result === 'goal').length;
  it('attempts per team per 60', () => {
    const perTeamGame = n / (flat.games.length * 2);
    expect(perTeamGame / flat.params.attemptsPer60).toBeCloseTo(1, 1);
    expect(Math.abs(perTeamGame - 55)).toBeLessThan(0.6);
  });
  it('goals per unblocked attempt', () => {
    expect(goals / unblocked.length).toBeCloseTo(0.06, 2);
    expect(Math.abs(goals / unblocked.length - 0.06)).toBeLessThan(0.003);
  });
  it('block and miss shares', () => {
    expect(1 - unblocked.length / n).toBeCloseTo(0.25, 2);
    const noGoal = unblocked.filter((e) => e.result !== 'goal');
    expect(noGoal.filter((e) => e.result === 'missed').length / noGoal.length).toBeCloseTo(0.25, 2);
  });
  it('rebounds per primary attempt match the calibration', () => {
    const reb = flat.events.filter((e) => e.rebound).length;
    expect(reb / (n - reb)).toBeCloseTo(flat.calibration.reboundsPerPrimary, 2);
  });
  it('the mean true probability equals the realised goal rate (the generator is honest)', () => {
    const meanP = unblocked.reduce((s, e) => s + e.pTrue!, 0) / unblocked.length;
    expect(meanP).toBeCloseTo(goals / unblocked.length, 2);
  });
  it('a different target moves the intercept', () => {
    const lo = calibrate(normaliseParams({ fenwickShooting: 0.04 }), new Rng(1));
    const hi = calibrate(normaliseParams({ fenwickShooting: 0.09 }), new Rng(1));
    expect(hi.intercept).toBeGreaterThan(lo.intercept);
    expect(lo.primaryRateFactor).toBeLessThan(1);
  });
});

describe('talent', () => {
  it('is centred and has roughly the requested spread', () => {
    const t = drawTalents(normaliseParams({ teams: 24, sdRateFor: 0.2 }), new Rng(4));
    const m = t.reduce((s, x) => s + x.rateFor, 0) / t.length;
    expect(m).toBeCloseTo(0, 10);
    const sd = Math.sqrt(t.reduce((s, x) => s + x.rateFor ** 2, 0) / (t.length - 1));
    expect(sd).toBeGreaterThan(0.1);
    expect(sd).toBeLessThan(0.3);
  });
  it('zero spread → every team has the same true talent', () => {
    const s = simulateSeason({ gamesPerTeam: 2, sdRateFor: 0, sdRateAgainst: 0, sdQuality: 0, sdFinishing: 0, sdGoaltending: 0 }, 5);
    for (const t of s.truth) { expect(t.cfPct).toBeCloseTo(0.5, 10); expect(t.gfPct).toBeCloseTo(0.5, 10); expect(t.pdo).toBeCloseTo(100, 8); }
    expect(s.truth[0].cf60).toBeCloseTo(55, 6);
    expect(s.truth[0].gf60 / s.truth[0].ff60).toBeCloseTo(0.06, 6);
  });
  it('true expectations predict the observed statistics of a long season', () => {
    const s = simulateSeason({ gamesPerTeam: 164, sdRateFor: 0.12, sdRateAgainst: 0.12, sdFinishing: 0.15, sdGoaltending: 0.15, sdQuality: 0.1 }, 31, { events: false });
    const obs = s.tallies.map((games) => games.reduce((a, t) => ({ cf: a.cf + t.cf, ca: a.ca + t.ca, gf: a.gf + t.gf, ga: a.ga + t.ga }), { cf: 0, ca: 0, gf: 0, ga: 0 }));
    const corr = (x: number[], y: number[]) => {
      const mx = x.reduce((s2, v) => s2 + v, 0) / x.length, my = y.reduce((s2, v) => s2 + v, 0) / y.length;
      let sxy = 0, sxx = 0, syy = 0;
      for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
      return sxy / Math.sqrt(sxx * syy);
    };
    expect(corr(obs.map((o) => o.cf / (o.cf + o.ca)), s.truth.map((t) => t.cfPct))).toBeGreaterThan(0.95);
    expect(corr(obs.map((o) => o.gf / (o.gf + o.ga)), s.truth.map((t) => t.gfPct))).toBeGreaterThan(0.85);
    // and without bias: the league-wide mean absolute error of CF/60 is small
    const err = obs.map((o, i) => Math.abs(o.cf / 164 - s.truth[i].cf60));
    expect(err.reduce((a, b) => a + b, 0) / err.length).toBeLessThan(1.2);
  });
  it('a quality tendency moves shots closer', () => {
    const g = getRink('NHL');
    const r = new Rng(2);
    const raws = Array.from({ length: 2000 }, () => drawRawShot(r, false, DEFAULT_PARAMS));
    const mean = (q: number) => raws.reduce((s, raw) => s + placeShot(raw, q, g).distance, 0) / raws.length;
    expect(mean(0.2)).toBeLessThan(mean(0));
    expect(mean(-0.2)).toBeGreaterThan(mean(0));
  });
});

describe('generator description', () => {
  it('prints the parameters actually used', () => {
    const lines = describeGenerator(season.params, season.calibration);
    const text = lines.map((l) => l.formula).join('\n');
    expect(text).toContain('Poisson( 55');
    expect(text).toContain(season.calibration.intercept.toFixed(4));
    expect(text).toContain('− 0.11·distance');
    expect(lines.length).toBeGreaterThanOrEqual(6);
  });
});
