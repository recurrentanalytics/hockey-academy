import { describe, expect, it } from 'vitest';
import { metricValue, sumTallies, type MetricKey } from './metrics.ts';
import { Replicator, bootstrapProportionInterval, firstVsRestCurve, gamesToReach, halfSignalGames, linearFit, metricAfter, oddEvenCurve, pearson, prefixTallies, ranks, rmse, sampleSizes, shrinkMetric, shrinkProportions, spearman, theoreticalReliability, truthCurve, wilsonInterval } from './reliability.ts';
import { Rng } from './rng.ts';
import { simulateSeason, type Season } from './simulate.ts';
import { emptyTally, type Tally } from './types.ts';

describe('correlation', () => {
  it('pearson on known cases', () => {
    expect(pearson([1, 2, 3, 4], [2, 4, 6, 8])).toBeCloseTo(1, 12);
    expect(pearson([1, 2, 3, 4], [8, 6, 4, 2])).toBeCloseTo(-1, 12);
    // hand-computed: x = 1,2,3,4,5; y = 2,1,4,3,5 → r = 0.8
    expect(pearson([1, 2, 3, 4, 5], [2, 1, 4, 3, 5])).toBeCloseTo(0.8, 12);
    expect(pearson([1, 1, 1], [1, 2, 3])).toBeNaN();
    expect(pearson([1, 2], [1, 2])).toBeNaN();
    expect(pearson([1, 2, NaN, 4, 5], [2, 4, 1, 8, 10])).toBeCloseTo(1, 12);
  });
  it('ranks with ties and spearman', () => {
    expect(ranks([10, 20, 20, 5])).toEqual([2, 3.5, 3.5, 1]);
    expect(spearman([1, 2, 3, 4], [1, 8, 27, 64])).toBeCloseTo(1, 12);
  });
  it('linear fit', () => {
    const f = linearFit([0, 1, 2, 3], [1, 3, 5, 7]);
    expect(f.slope).toBeCloseTo(2, 12); expect(f.intercept).toBeCloseTo(1, 12);
  });
});

describe('sample-size curves', () => {
  const s = simulateSeason({ gamesPerTeam: 40, sdRateFor: 0.15, sdRateAgainst: 0.15 }, 17, { events: false });
  const ns = sampleSizes(40);
  it('sampleSizes covers 1 … G−1 in increasing order', () => {
    expect(ns[0]).toBe(1); expect(ns[ns.length - 1]).toBe(39);
    for (let i = 1; i < ns.length; i++) expect(ns[i]).toBeGreaterThan(ns[i - 1]);
    expect(sampleSizes(82).length).toBeLessThan(82);
  });
  it('prefix tallies and metricAfter', () => {
    const p = prefixTallies(s.tallies);
    expect(p[0]).toHaveLength(41);
    expect(p[2][40]).toEqual(sumTallies(s.tallies[2]));
    expect(metricAfter(p, 'cfPct', 10)[5]).toBeCloseTo(metricValue('cfPct', sumTallies(s.tallies[5], 0, 10)), 12);
  });
  it('first-vs-rest at n uses disjoint games', () => {
    const c = firstVsRestCurve(s.tallies, 'cfPct', [10]);
    const first = s.tallies.map((g) => metricValue('cfPct', sumTallies(g, 0, 10)));
    const rest = s.tallies.map((g) => metricValue('cfPct', sumTallies(g, 10, 40)));
    expect(c[0].r).toBeCloseTo(pearson(first, rest), 12);
    expect(firstVsRestCurve(s.tallies, 'cfPct', [40])[0].r).toBeNaN();
  });
  it('odd-even split uses alternate games', () => {
    const c = oddEvenCurve(s.tallies, 'cfPct', [20]);
    const pick = (g: Tally[], parity: number) => g.slice(0, 20).filter((_, i) => i % 2 === parity).reduce((a, t) => ({ ...a, cf: a.cf + t.cf, ca: a.ca + t.ca }), emptyTally());
    expect(c[0].r).toBeCloseTo(pearson(s.tallies.map((g) => metricValue('cfPct', pick(g, 0))), s.tallies.map((g) => metricValue('cfPct', pick(g, 1)))), 12);
  });
  it('with a wide spread of attempt talent, CF% tracks the truth closely and early', () => {
    const c = truthCurve(s.tallies, 'cfPct', s.truth.map((t) => t.cfPct), [1, 5, 20, 39]);
    expect(c[2].r).toBeGreaterThan(0.85);
    expect(c[3].r).toBeGreaterThan(c[0].r);
  });
});

describe('replication shows what a single season cannot', () => {
  const run = (params: Parameters<typeof simulateSeason>[0], key: MetricKey, leagues = 30) => {
    const ns = [2, 5, 10, 20, 39];
    const rep = new Replicator(key, ns);
    for (let i = 0; i < leagues; i++) {
      const s: Season = simulateSeason({ gamesPerTeam: 40, ...params }, `rep-${i}`, { events: false });
      rep.add({ tallies: s.tallies, truth: (k) => s.truth.map((t) => t[k]) });
    }
    return rep.result();
  };
  const cf = run({}, 'cfPct'), gf = run({}, 'gfPct');
  it('correlation with the truth rises with n', () => {
    expect(cf.leagues).toBe(30);
    expect(cf.truth[4].mean).toBeGreaterThan(cf.truth[0].mean);
    expect(gf.truth[4].mean).toBeGreaterThan(gf.truth[0].mean);
    for (const p of cf.truth) { expect(p.lo).toBeLessThanOrEqual(p.mean + 1e-9); expect(p.hi).toBeGreaterThanOrEqual(p.mean - 1e-9); }
  });
  it('under the default assumptions attempt share is the more reliable statistic at every n', () => {
    for (let i = 0; i < 5; i++) expect(cf.truth[i].mean).toBeGreaterThan(gf.truth[i].mean);
    expect(gamesToReach(cf.truth, 0.7)).not.toBeNull();
    expect(gamesToReach(cf.truth, 0.7)!).toBeLessThanOrEqual(gamesToReach(gf.truth, 0.7) ?? Infinity);
  });
  it('and the order REVERSES when the assumptions are reversed: it is a property of the model', () => {
    const flip = { sdRateFor: 0, sdRateAgainst: 0, sdQuality: 0, sdFinishing: 0.3, sdGoaltending: 0.3 };
    const g2 = run(flip, 'gfPct', 20), c2 = run(flip, 'cfPct', 20);
    expect(g2.truth[4].mean).toBeGreaterThan(0.6);
    // with no spread in attempt talent CF% has (almost) nothing to find
    expect(Math.abs(c2.split[2].mean)).toBeLessThan(0.25);
    expect(g2.split[2].mean).toBeGreaterThan(c2.split[2].mean);
  });
  it('gamesToReach', () => {
    expect(gamesToReach([{ n: 1, r: 0.1 }, { n: 2, r: 0.5 }, { n: 3, r: 0.9 }], 0.5)).toBe(2);
    expect(gamesToReach([{ n: 1, mean: 0.1 }], 0.5)).toBeNull();
  });
});

describe('classical reliability', () => {
  it('matches a direct simulation of talent + noise', () => {
    const rng = new Rng(77);
    const teams = 4000, n = 9, sdT = 1, sdE = 3; // k = 9 → reliability at n = 9 is exactly 0.5
    const talent = Array.from({ length: teams }, () => rng.normal(0, sdT));
    const sample = () => talent.map((t) => { let s = 0; for (let i = 0; i < n; i++) s += t + rng.normal(0, sdE); return s / n; });
    const a = sample(), b = sample();
    expect(theoreticalReliability(sdT ** 2, sdE ** 2, n)).toBeCloseTo(0.5, 12);
    expect(halfSignalGames(sdT ** 2, sdE ** 2)).toBe(9);
    expect(pearson(a, b)).toBeCloseTo(0.5, 1);
    expect(pearson(a, talent)).toBeCloseTo(Math.sqrt(0.5), 1);
    expect(theoreticalReliability(0, 1, 5)).toBe(0);
  });
});

describe('intervals for a proportion', () => {
  it('Wilson interval, textbook value', () => {
    // 10 of 20: 0.5 with 95 % interval 0.299 … 0.701
    const w = wilsonInterval(10, 20);
    expect(w.estimate).toBe(0.5);
    expect(w.lo).toBeCloseTo(0.299, 3);
    expect(w.hi).toBeCloseTo(0.701, 3);
    const z = wilsonInterval(0, 10);
    expect(z.lo).toBe(0);
    expect(z.hi).toBeCloseTo(0.2775, 3);
    expect(wilsonInterval(0, 0).estimate).toBeNaN();
  });
  it('covers the true proportion about 95 % of the time', () => {
    const rng = new Rng(123);
    let covered = 0;
    const trials = 4000, p = 0.08, n = 150;
    for (let i = 0; i < trials; i++) { const w = wilsonInterval(rng.binomial(n, p), n); if (w.lo <= p && p <= w.hi) covered++; }
    expect(covered / trials).toBeGreaterThan(0.93);
    expect(covered / trials).toBeLessThan(0.975);
  });
  it('bootstrap interval agrees with Wilson for moderate n, and is deterministic by seed', () => {
    const b = bootstrapProportionInterval(60, 200, new Rng(1), 4000);
    const w = wilsonInterval(60, 200);
    expect(b.lo).toBeCloseTo(w.lo, 1);
    expect(b.hi).toBeCloseTo(w.hi, 1);
    expect(bootstrapProportionInterval(60, 200, new Rng(1), 500)).toEqual(bootstrapProportionInterval(60, 200, new Rng(1), 500));
    const big = bootstrapProportionInterval(3000, 6000, new Rng(2), 2000);
    expect(big.hi - big.lo).toBeCloseTo(2 * 1.96 * Math.sqrt(0.25 / 6000), 2);
  });
});

describe('regression to the mean', () => {
  it('shrinks towards the pooled mean, more when there is less data', () => {
    const s = shrinkProportions([30, 10, 300], [50, 50, 500]);
    expect(s.mean).toBeCloseTo(340 / 600, 12);
    for (let i = 0; i < 3; i++) {
      expect(s.weight[i]).toBeGreaterThanOrEqual(0); expect(s.weight[i]).toBeLessThanOrEqual(1);
      expect(Math.abs(s.shrunk[i] - s.mean)).toBeLessThanOrEqual(Math.abs(s.observed[i] - s.mean) + 1e-12);
    }
    expect(s.weight[2]).toBeGreaterThan(s.weight[0]);
  });
  it('pure noise is shrunk (almost) completely', () => {
    const rng = new Rng(8);
    const n = Array.from({ length: 200 }, () => 100);
    const k = n.map((ni) => rng.binomial(ni, 0.5));
    const s = shrinkProportions(k, n);
    expect(s.varTrue).toBeLessThan(0.0006);
    expect(Math.max(...s.weight)).toBeLessThan(0.2);
  });
  it('recovers the true variance and beats the raw estimate against known truth', () => {
    const rng = new Rng(9);
    const truth = Array.from({ length: 400 }, () => 0.5 + rng.normal(0, 0.04));
    const n = truth.map(() => 60);
    const k = truth.map((p, i) => rng.binomial(n[i], p));
    const s = shrinkProportions(k, n);
    expect(Math.sqrt(s.varTrue)).toBeCloseTo(0.04, 1);
    expect(rmse(s.shrunk, truth)).toBeLessThan(rmse(s.observed, truth));
  });
  it('on the simulated league: shrunk goal share is closer to true talent than the raw one after 20 games', () => {
    let better = 0;
    for (let i = 0; i < 12; i++) {
      const s = simulateSeason({ gamesPerTeam: 20 }, `sh-${i}`, { events: false });
      const sh = shrinkMetric('gfPct', s.tallies.map((g) => sumTallies(g)))!;
      if (rmse(sh.shrunk, s.truth.map((t) => t.gfPct)) < rmse(sh.observed, s.truth.map((t) => t.gfPct))) better++;
    }
    expect(better).toBeGreaterThanOrEqual(10);
    expect(shrinkMetric('pdo', [emptyTally()])).toBeNull();
  });
});
