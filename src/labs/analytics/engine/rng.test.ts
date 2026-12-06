import { describe, expect, it } from 'vitest';
import { Rng, hashSeed, mulberry32 } from './rng.ts';

const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const variance = (a: number[]) => { const m = mean(a); return a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1); };

describe('seeded generator', () => {
  it('is deterministic: same seed, same stream', () => {
    const a = new Rng(42), b = new Rng(42);
    for (let i = 0; i < 100; i++) expect(a.next()).toBe(b.next());
  });
  it('different seeds give different streams, including neighbouring integers', () => {
    const a = new Rng(1), b = new Rng(2);
    const xs = Array.from({ length: 20 }, () => a.next()), ys = Array.from({ length: 20 }, () => b.next());
    expect(xs).not.toEqual(ys);
    expect(hashSeed(1)).not.toBe(hashSeed(2));
    expect(hashSeed('season')).toBe(hashSeed('season'));
    expect(hashSeed(1)).not.toBe(hashSeed('1'));
  });
  it('mulberry32 stays in [0, 1) and is roughly uniform', () => {
    const g = mulberry32(123);
    const xs = Array.from({ length: 50_000 }, () => g());
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...xs)).toBeLessThan(1);
    expect(mean(xs)).toBeCloseTo(0.5, 2);
    expect(variance(xs)).toBeCloseTo(1 / 12, 2);
    // ten equal bins: chi-square with 9 df stays well under 30 for a healthy generator
    const bins = new Array(10).fill(0);
    for (const x of xs) bins[Math.floor(x * 10)]++;
    const chi = bins.reduce((s, c) => s + (c - 5000) ** 2 / 5000, 0);
    expect(chi).toBeLessThan(30);
  });
  it('fork depends on the labels only, not on the parent position', () => {
    const p1 = new Rng('s'), p2 = new Rng('s');
    for (let i = 0; i < 17; i++) p1.next();
    expect(p1.fork('game', 3).next()).toBe(p2.fork('game', 3).next());
    expect(p1.fork('game', 3).next()).not.toBe(p1.fork('game', 4).next());
  });
});

describe('distributions', () => {
  it('normal has the requested mean and sd', () => {
    const r = new Rng(7);
    const xs = Array.from({ length: 40_000 }, () => r.normal(3, 2));
    expect(mean(xs)).toBeCloseTo(3, 1);
    expect(Math.sqrt(variance(xs))).toBeCloseTo(2, 1);
    const within = xs.filter((x) => Math.abs(x - 3) < 2).length / xs.length;
    expect(within).toBeCloseTo(0.6827, 2);
  });
  it('poisson has mean = variance = λ, for small and large λ', () => {
    for (const lambda of [0.3, 4, 55, 140]) {
      const r = new Rng(11, lambda);
      const xs = Array.from({ length: 30_000 }, () => r.poisson(lambda));
      expect(mean(xs) / lambda).toBeCloseTo(1, 1);
      expect(variance(xs) / lambda).toBeCloseTo(1, 1);
      expect(xs.every((x) => Number.isInteger(x) && x >= 0)).toBe(true);
    }
    expect(new Rng(1).poisson(0)).toBe(0);
  });
  it('poisson(2) reproduces the probability of zero', () => {
    const r = new Rng(5);
    const zeros = Array.from({ length: 40_000 }, () => r.poisson(2)).filter((x) => x === 0).length / 40_000;
    expect(zeros).toBeCloseTo(Math.exp(-2), 2);
  });
  it('bernoulli, binomial and exponential', () => {
    const r = new Rng(9);
    const hits = Array.from({ length: 40_000 }, () => r.bernoulli(0.08)).filter(Boolean).length / 40_000;
    expect(hits).toBeCloseTo(0.08, 2);
    const bs = Array.from({ length: 10_000 }, () => r.binomial(20, 0.3));
    expect(mean(bs)).toBeCloseTo(6, 1);
    const es = Array.from({ length: 40_000 }, () => r.exponential(4));
    expect(mean(es)).toBeCloseTo(0.25, 2);
  });
  it('weighted, pick, int and shuffle', () => {
    const r = new Rng(3);
    const counts = [0, 0, 0];
    for (let i = 0; i < 30_000; i++) counts[r.weighted([1, 2, 7])]++;
    expect(counts[0] / 30_000).toBeCloseTo(0.1, 1);
    expect(counts[2] / 30_000).toBeCloseTo(0.7, 1);
    expect(['a', 'b']).toContain(r.pick(['a', 'b']));
    for (let i = 0; i < 100; i++) { const k = r.int(6); expect(k).toBeGreaterThanOrEqual(0); expect(k).toBeLessThan(6); }
    const s = r.shuffle([1, 2, 3, 4, 5, 6]);
    expect(s.slice().sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });
});
