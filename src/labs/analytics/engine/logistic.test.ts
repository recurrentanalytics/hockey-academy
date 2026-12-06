import { describe, expect, it } from 'vitest';
import { auc, brier, calibrationError, calibrationTable, fitLogistic, logLoss, predict, sigmoid, splitByGame, type Design } from './logistic.ts';
import { Rng } from './rng.ts';

function design(rows: number[][], names?: string[]): Design {
  const n = rows.length, p = rows[0]?.length ?? 0;
  const X = new Float64Array(n * p);
  rows.forEach((r, i) => r.forEach((v, j) => { X[i * p + j] = v; }));
  return { X, n, p, names: names ?? Array.from({ length: p }, (_, j) => `x${j + 1}`) };
}

describe('fit', () => {
  it('intercept-only model reproduces the log-odds of the mean', () => {
    const y = [1, 0, 0, 0, 1, 0, 0, 0, 0, 0];
    const f = fitLogistic({ X: new Float64Array(0), n: 10, p: 0, names: [] }, y);
    expect(f.coef[0]).toBeCloseTo(Math.log(0.2 / 0.8), 8);
    // SE of a logit of a proportion: sqrt(1 / (n p (1 − p)))
    expect(f.se[0]).toBeCloseTo(Math.sqrt(1 / (10 * 0.2 * 0.8)), 6);
    expect(f.converged).toBe(true);
  });
  it('a 2×2 table: slope = log odds ratio, SE = sqrt(Σ 1/cell) (closed form)', () => {
    // x = 0: 30 goals of 100; x = 1: 60 goals of 100
    const rows: number[][] = [], y: number[] = [];
    const add = (x: number, goal: number, count: number) => { for (let i = 0; i < count; i++) { rows.push([x]); y.push(goal); } };
    add(0, 1, 30); add(0, 0, 70); add(1, 1, 60); add(1, 0, 40);
    const f = fitLogistic(design(rows), y);
    expect(f.coef[0]).toBeCloseTo(Math.log(30 / 70), 7);
    expect(f.coef[1]).toBeCloseTo(Math.log((60 / 40) / (30 / 70)), 7);
    expect(f.se[1]).toBeCloseTo(Math.sqrt(1 / 30 + 1 / 70 + 1 / 60 + 1 / 40), 6);
    expect(f.se[0]).toBeCloseTo(Math.sqrt(1 / 30 + 1 / 70), 6);
    expect(f.z[1]).toBeCloseTo(f.coef[1] / f.se[1], 12);
    expect(f.logLik).toBeCloseTo(30 * Math.log(0.3) + 70 * Math.log(0.7) + 60 * Math.log(0.6) + 40 * Math.log(0.4), 6);
  });
  it('recovers known coefficients from simulated data, within their standard errors', () => {
    const rng = new Rng(2024);
    const beta = [-2.5, -0.1, 0.8, 0.02];
    const rows: number[][] = [], y: number[] = [];
    for (let i = 0; i < 40_000; i++) {
      const x = [rng.uniform(0, 20), rng.bernoulli(0.2) ? 1 : 0, rng.normal(30, 15)];
      rows.push(x);
      y.push(rng.bernoulli(sigmoid(beta[0] + beta[1] * x[0] + beta[2] * x[1] + beta[3] * x[2])) ? 1 : 0);
    }
    const f = fitLogistic(design(rows), y);
    expect(f.converged).toBe(true);
    expect(f.iterations).toBeLessThan(15);
    for (let k = 0; k < 4; k++) {
      expect(Math.abs(f.coef[k] - beta[k])).toBeLessThan(4 * f.se[k]);
      expect(f.se[k]).toBeGreaterThan(0);
    }
    expect(f.coef[1]).toBeCloseTo(-0.1, 1);
    expect(f.coef[2]).toBeCloseTo(0.8, 0);
    // the score equations hold: mean prediction = mean outcome
    const p = predict(f, design(rows));
    const mp = p.reduce((s, v) => s + v, 0) / p.length, my = y.reduce((s, v) => s + v, 0) / y.length;
    expect(mp).toBeCloseTo(my, 8);
  });
  it('standard errors shrink like 1/sqrt(n)', () => {
    const make = (n: number) => {
      const rng = new Rng(5);
      const rows: number[][] = [], y: number[] = [];
      for (let i = 0; i < n; i++) { const x = rng.normal(0, 1); rows.push([x]); y.push(rng.bernoulli(sigmoid(-1 + 0.5 * x)) ? 1 : 0); }
      return fitLogistic(design(rows), y);
    };
    const ratio = make(2000).se[1] / make(32_000).se[1];
    expect(ratio).toBeGreaterThan(3.2);
    expect(ratio).toBeLessThan(4.8);
  });
  it('ridge shrinks coefficients towards zero and leaves the intercept free', () => {
    const rng = new Rng(6);
    const rows: number[][] = [], y: number[] = [];
    for (let i = 0; i < 300; i++) { const x = [rng.normal(0, 1), rng.normal(0, 1), rng.normal(0, 1)]; rows.push(x); y.push(rng.bernoulli(sigmoid(-1 + 1.2 * x[0])) ? 1 : 0); }
    const d = design(rows);
    const f0 = fitLogistic(d, y), f1 = fitLogistic(d, y, { ridge: 20 }), f2 = fitLogistic(d, y, { ridge: 2000 });
    const norm = (f: typeof f0) => Math.hypot(...f.coef.slice(1));
    expect(norm(f1)).toBeLessThan(norm(f0));
    expect(norm(f2)).toBeLessThan(norm(f1));
    expect(norm(f2)).toBeLessThan(0.1);
    const ybar = y.reduce((s, v) => s + v, 0) / y.length;
    const p2 = predict(f2, d);
    expect(p2.reduce((s, v) => s + v, 0) / p2.length).toBeCloseTo(ybar, 4);
    expect(f1.logLik).toBeLessThan(f0.logLik);
    expect(f1.se[1]).toBeLessThan(f0.se[1]);
  });
  it('a constant column is reported as aliased, not fitted', () => {
    const rng = new Rng(7);
    const rows: number[][] = [], y: number[] = [];
    for (let i = 0; i < 500; i++) { const x = rng.normal(0, 1); rows.push([x, 3]); y.push(rng.bernoulli(sigmoid(0.3 * x)) ? 1 : 0); }
    const f = fitLogistic(design(rows, ['x', 'const']), y);
    expect(f.aliased).toEqual(['const']);
    expect(f.coef[2]).toBe(0);
    expect(f.se[2]).toBeNaN();
    expect(f.se[1]).toBeGreaterThan(0);
  });
  it('perfectly collinear columns are survived and flagged', () => {
    const rng = new Rng(8);
    const rows: number[][] = [], y: number[] = [];
    for (let i = 0; i < 500; i++) { const x = rng.normal(0, 1); rows.push([x, 2 * x]); y.push(rng.bernoulli(sigmoid(0.5 * x)) ? 1 : 0); }
    const f = fitLogistic(design(rows), y);
    expect(f.stabilised).toBe(true);
    expect(f.coef[1] + 2 * f.coef[2]).toBeCloseTo(fitLogistic(design(rows.map((r) => [r[0]])), y).coef[1], 2);
  });
  it('separable data does not blow up', () => {
    const rows = Array.from({ length: 40 }, (_, i) => [i]);
    const y = rows.map((r) => (r[0] >= 20 ? 1 : 0));
    const f = fitLogistic(design(rows), y, { maxIter: 25 });
    expect(Number.isFinite(f.coef[1])).toBe(true);
    const p = predict(f, design(rows));
    expect(p[0]).toBeLessThan(0.01); expect(p[39]).toBeGreaterThan(0.99);
  });
  it('rejects mismatched input', () => {
    expect(() => fitLogistic(design([[1], [2]]), [1])).toThrow();
    expect(() => predict({ coef: [0, 1, 2] }, design([[1]]))).toThrow();
  });
});

describe('scores', () => {
  it('log loss and Brier by hand', () => {
    expect(logLoss([0.5, 0.5], [1, 0])).toBeCloseTo(Math.log(2), 12);
    expect(logLoss([0.9, 0.2], [1, 0])).toBeCloseTo(-(Math.log(0.9) + Math.log(0.8)) / 2, 12);
    expect(Number.isFinite(logLoss([0, 1], [1, 0]))).toBe(true);
    expect(brier([0.9, 0.2], [1, 0])).toBeCloseTo((0.01 + 0.04) / 2, 12);
    expect(brier([1, 0], [1, 0])).toBe(0);
  });
  it('AUC: perfect, inverted, uninformative, ties, and a hand count', () => {
    expect(auc([0.1, 0.2, 0.8, 0.9], [0, 0, 1, 1])).toBe(1);
    expect(auc([0.9, 0.8, 0.2, 0.1], [0, 0, 1, 1])).toBe(0);
    expect(auc([0.5, 0.5, 0.5, 0.5], [0, 1, 0, 1])).toBe(0.5);
    // positives 0.8, 0.4; negatives 0.6, 0.4, 0.1 → pairs won: (0.8>all 3)=3, (0.4>0.1)=1, tie with 0.4 = 0.5 → 4.5/6
    expect(auc([0.8, 0.4, 0.6, 0.4, 0.1], [1, 1, 0, 0, 0])).toBeCloseTo(0.75, 12);
    expect(auc([0.1, 0.2], [0, 0])).toBeNaN();
  });
  it('the true probabilities are calibrated and have the lowest expected log loss', () => {
    const rng = new Rng(11);
    const p: number[] = [], y: number[] = [], worse: number[] = [];
    for (let i = 0; i < 60_000; i++) { const q = rng.uniform(0.01, 0.4); p.push(q); y.push(rng.bernoulli(q) ? 1 : 0); worse.push(Math.min(0.99, q * 1.5)); }
    const table = calibrationTable(p, y, 10);
    expect(table).toHaveLength(10);
    expect(table.reduce((s, b) => s + b.n, 0)).toBe(60_000);
    expect(table[0].n).toBe(6000);
    for (const b of table) expect(Math.abs(b.observed - b.meanPredicted)).toBeLessThan(0.02);
    expect(calibrationError(table)).toBeLessThan(0.01);
    expect(calibrationError(calibrationTable(worse, y, 10))).toBeGreaterThan(0.05);
    expect(logLoss(p, y)).toBeLessThan(logLoss(worse, y));
    expect(brier(p, y)).toBeLessThan(brier(worse, y));
    for (let i = 1; i < table.length; i++) expect(table[i].meanPredicted).toBeGreaterThan(table[i - 1].meanPredicted);
  });
  it('uniform bins have equal width and keep every row', () => {
    const p = [0.05, 0.1, 0.15, 0.2, 0.6, 0.9, 1.0], y = [0, 0, 0, 1, 1, 1, 1];
    const t = calibrationTable(p, y, 5, 'uniform');
    expect(t.reduce((s, b) => s + b.n, 0)).toBe(7);
    expect(t[0]).toMatchObject({ lo: 0, hi: 0.2, n: 4, goals: 1 });
    expect(calibrationTable([], [], 5)).toEqual([]);
  });
});

describe('split by game', () => {
  it('keeps games whole, is seeded, and respects the fraction', () => {
    const ids = Array.from({ length: 1000 }, (_, i) => Math.floor(i / 10) + 1); // 100 games × 10 shots
    const a = splitByGame(ids, 0.25, new Rng(3)), b = splitByGame(ids, 0.25, new Rng(3)), c = splitByGame(ids, 0.25, new Rng(4));
    expect(a).toEqual(b);
    expect(a.test).not.toEqual(c.test);
    expect(a.test).toHaveLength(25);
    expect(a.train).toHaveLength(75);
    expect(new Set([...a.test, ...a.train]).size).toBe(100);
    expect(a.test.filter((g) => a.train.includes(g))).toHaveLength(0);
    expect(splitByGame([7], 0.5, new Rng(1))).toEqual({ train: [7], test: [] });
  });
});
