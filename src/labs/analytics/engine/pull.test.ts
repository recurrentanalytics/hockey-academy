import { describe, expect, it } from 'vitest';
import { DEFAULT_PULL, bestThreshold, neverPull, neverPullClosedForm, optimalPolicy, poissonPmf, pullCurve, pullValue, raceClosedForm, thresholdPolicy, thresholdsByDeficit, type PullConfig } from './pull.ts';

const cfg = (over: Omit<Partial<PullConfig>, 'rates'> & { rates?: Partial<PullConfig['rates']> } = {}): PullConfig =>
  ({ ...DEFAULT_PULL, ...over, rates: { ...DEFAULT_PULL.rates, ...(over.rates ?? {}) } });

describe('closed forms', () => {
  it('poisson pmf', () => {
    expect(poissonPmf(0, 2)).toBeCloseTo(Math.exp(-2), 14);
    expect(poissonPmf(3, 2)).toBeCloseTo((Math.exp(-2) * 8) / 6, 14);
    expect(poissonPmf(0, 0)).toBe(1);
  });
  it('down one, opponent cannot score, never pull: P = 1 − exp(−aT)', () => {
    const c = cfg({ rates: { trail5: 3, lead5: 0 }, horizon: 600 });
    const exact = 1 - Math.exp((-3 * 600) / 3600);
    expect(neverPullClosedForm(c)).toBeCloseTo(exact, 12);
    expect(pullValue(c, neverPull)).toBeCloseTo(exact, 7);
  });
  it('never pulling equals the Skellam tail, down one and down two, for several rate pairs', () => {
    for (const deficit of [1, 2]) for (const [a, b] of [[2.5, 2.5], [4, 1], [1, 6], [9, 9]]) {
      const c = cfg({ deficit, rates: { trail5: a, lead5: b }, horizon: 1200 });
      expect(pullValue(c, neverPull)).toBeCloseTo(neverPullClosedForm(c), 6);
    }
  });
  it('the tie value enters as stated', () => {
    const c1 = cfg({ tieValue: 1 }), c0 = cfg({ tieValue: 0 }), ch = cfg({ tieValue: 0.5 });
    expect(pullValue(c0, neverPull)).toBeCloseTo(neverPullClosedForm(c0), 6);
    expect(pullValue(ch, neverPull)).toBeCloseTo((pullValue(c1, neverPull) + pullValue(c0, neverPull)) / 2, 9);
    expect(pullValue(c0, neverPull)).toBeLessThan(pullValue(c1, neverPull));
  });
  it('race of two clocks: goalkeeper out for the last τ seconds, no 5v5 scoring', () => {
    for (const tau of [30, 120, 600]) for (const [a, b] of [[5, 15], [8, 8], [12, 30]]) {
      const c = cfg({ rates: { trail5: 0, lead5: 0, trail6: a, leadEN: b }, horizon: 600 });
      expect(pullValue(c, thresholdsByDeficit({ 1: tau, 2: 0 }))).toBeCloseTo(raceClosedForm(a, b, tau), 6);
      // letting the team keep its goalkeeper out when two down can only help (comebacks become possible)
      expect(pullValue(c, thresholdPolicy(tau))).toBeGreaterThan(raceClosedForm(a, b, tau));
    }
    expect(raceClosedForm(0, 0, 100)).toBe(0);
  });
  it('the answer does not depend on the integration step', () => {
    const coarse = pullValue(cfg({ dt: 5 }), thresholdPolicy(120));
    const fine = pullValue(cfg({ dt: 0.25 }), thresholdPolicy(120));
    expect(coarse).toBeCloseTo(fine, 5);
  });
});

describe('policies', () => {
  it('τ = 0 is never pulling; the curve starts there', () => {
    const c = cfg();
    const curve = pullCurve(c, 30);
    expect(curve[0]).toEqual({ tau: 0, value: pullValue(c, neverPull) });
    expect(curve[curve.length - 1].tau).toBe(600);
    expect(curve).toHaveLength(21);
    for (const p of curve) { expect(p.value).toBeGreaterThan(0); expect(p.value).toBeLessThan(1); }
  });
  it('if the extra attacker is free (no empty-net penalty), pull at once', () => {
    const c = cfg({ rates: { trail5: 2.5, lead5: 2.5, trail6: 5, leadEN: 2.5 } });
    const best = bestThreshold(c);
    expect(best.tau).toBe(600);
    expect(optimalPolicy(c).pullAt[1]).toBe(600);
  });
  it('if the extra attacker adds nothing, never pull', () => {
    const c = cfg({ rates: { trail5: 2.5, lead5: 2.5, trail6: 2.5, leadEN: 15 } });
    const best = bestThreshold(c);
    expect(best.tau).toBe(0);
    expect(best.gain).toBe(0);
    expect(optimalPolicy(c).pullAt[1]).toBe(0);
  });
  it('in between there is an interior optimum, and the unconstrained optimum is at least as good', () => {
    const c = cfg({ rates: { trail5: 2.5, lead5: 2.5, trail6: 4, leadEN: 14 }, horizon: 1200 });
    const best = bestThreshold(c);
    expect(best.tau).toBeGreaterThan(0);
    expect(best.tau).toBeLessThan(1200);
    expect(best.value).toBeGreaterThan(best.never);
    expect(best.gain).toBeCloseTo(best.value - best.never, 12);
    const opt = optimalPolicy(c);
    expect(opt.value).toBeGreaterThanOrEqual(best.value - 1e-9);
    expect(opt.contiguous).toBe(true);
    // the best single threshold is close to the optimal threshold when one down; the optimal policy gains a
    // little more by pulling earlier still once the team has fallen two behind
    expect(Math.abs(opt.pullAt[1] - best.tau)).toBeLessThanOrEqual(15);
    expect(opt.pullAt[2]).toBeGreaterThan(opt.pullAt[1]);
    expect(opt.value - best.value).toBeLessThan(0.002);
    expect(pullValue(c, thresholdsByDeficit(opt.pullAt))).toBeCloseTo(opt.value, 6);
    // neighbours of the optimum are worse
    expect(pullValue(c, thresholdPolicy(best.tau + 60))).toBeLessThan(best.value);
    expect(pullValue(c, thresholdPolicy(Math.max(1, best.tau - 60)))).toBeLessThan(best.value);
  });
  it('down two: the optimum pulls earlier than down one, and separate thresholds beat a single one', () => {
    const c = cfg({ deficit: 2, rates: { trail5: 2.5, lead5: 2.5, trail6: 4, leadEN: 14 }, horizon: 1200 });
    const opt = optimalPolicy(c);
    expect(opt.pullAt[2]).toBeGreaterThan(opt.pullAt[1]);
    const single = bestThreshold(c);
    expect(opt.value).toBeGreaterThanOrEqual(single.value - 1e-9);
    expect(pullValue(c, thresholdsByDeficit(opt.pullAt))).toBeCloseTo(opt.value, 6);
    expect(pullValue(c, thresholdsByDeficit(opt.pullAt))).toBeLessThan(pullValue(cfg({ ...c, deficit: 1 }), neverPull));
  });
  it('more time and a smaller deficit never hurt', () => {
    const base = cfg();
    expect(pullValue(cfg({ horizon: 1200 }), neverPull)).toBeGreaterThan(pullValue(base, neverPull));
    expect(pullValue(cfg({ deficit: 2 }), neverPull)).toBeLessThan(pullValue(base, neverPull));
    expect(pullValue(cfg({ horizon: 0 }), neverPull)).toBe(0);
  });
});
