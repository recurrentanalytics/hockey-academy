import { describe, expect, it } from 'vitest';
import { getRink } from '../../../rink/geometry.ts';
import { simulateSeason } from './simulate.ts';
import { ANGLE_BANDS, DEFAULT_FEATURES, DISTANCE_BANDS, buildDesign, cellLabel, cellOf, levelsOf, runXg, shotGeometry, teamXg, trueCoefficient, type FeatureSpec } from './xg.ts';

const season = simulateSeason({ gamesPerTeam: 60 }, 4242);
const ALL: FeatureSpec = { distance: true, angle: true, rebound: true, rush: true, shotType: true, distanceSq: false, cells: false, xpass: true };

describe('features', () => {
  const g = getRink('NHL');
  it('distance and angle follow the rink geometry', () => {
    const s = shotGeometry({ x: g.goalLineX - 10, y: 0 }, 'NHL');
    expect(s.distance).toBeCloseTo(10, 10); expect(s.angle).toBeCloseTo(0, 10);
    const t = shotGeometry({ x: g.goalLineX - 5, y: 5 }, 'NHL');
    expect(t.distance).toBeCloseTo(Math.hypot(5, 5), 10); expect(t.angle).toBeCloseTo(45, 10);
  });
  it('cells partition distance and angle', () => {
    expect(cellOf({ distance: 1, angle: 0 })).toBe('0.0');
    expect(cellOf({ distance: 3, angle: 15 })).toBe('1.1');
    expect(cellOf({ distance: 40, angle: 80 })).toBe(`${DISTANCE_BANDS.length}.${ANGLE_BANDS.length}`);
    expect(cellLabel('0.0')).toBe('cell <3 m, <15°');
    expect(cellLabel('1.3')).toBe('cell 3–6 m, ≥45°');
    expect(cellLabel('6.1')).toBe('cell ≥18 m, 15–30°');
  });
  it('design holds the unblocked attempts, with dummies against a reference level', () => {
    const levels = levelsOf(season.events, 'NHL');
    expect(levels.typeReference).toBe('wrist');
    expect(levels.types).toEqual(['backhand', 'deflection', 'slap', 'snap']);
    const d = buildDesign(season.events, 'NHL', { ...ALL, distanceSq: true }, levels);
    expect(d.n).toBe(season.events.filter((e) => e.result !== 'blocked').length);
    expect(d.names).toEqual(['distance (m)', 'angle (°)', 'distance² (m²)', 'rebound', 'rush', 'hidden pass', 'type: backhand', 'type: deflection', 'type: slap', 'type: snap']);
    for (let r = 0; r < 200; r++) {
      const e = season.events[d.index[r]];
      const row = d.X.subarray(r * d.p, (r + 1) * d.p);
      expect(e.result).not.toBe('blocked');
      expect(row[0]).toBeCloseTo(shotGeometry(e, 'NHL').distance, 10);
      expect(row[2]).toBeCloseTo(row[0] ** 2, 8);
      expect(row[3]).toBe(e.rebound ? 1 : 0);
      expect(row[6] + row[7] + row[8] + row[9]).toBe(e.type === 'wrist' ? 0 : 1);
      expect(d.y[r]).toBe(e.result === 'goal' ? 1 : 0);
    }
    const cells = buildDesign(season.events, 'NHL', { ...DEFAULT_FEATURES, distance: false, angle: false, cells: true }, levels);
    expect(cells.p).toBe(levels.cells.length);
    for (let r = 0; r < 100; r++) expect(cells.X.subarray(r * cells.p, (r + 1) * cells.p).reduce((s, v) => s + v, 0)).toBeLessThanOrEqual(1);
  });
  it('a type unseen in training is treated as the reference, not an error', () => {
    const levels = levelsOf(season.events.filter((e) => e.type !== 'slap'), 'NHL');
    const d = buildDesign(season.events.slice(0, 500), 'NHL', { ...DEFAULT_FEATURES, shotType: true }, levels);
    expect(d.names).not.toContain('type: slap');
    expect(d.n).toBeGreaterThan(0);
  });
});

describe('fitting the league whose truth is known', () => {
  const full = runXg(season.events, 'NHL', ALL, { seed: 1 });
  it('the split is by game and reproducible', () => {
    expect(full.testGames.length + full.trainGames.length).toBe(season.games.length);
    expect(full.testGames.filter((g) => full.trainGames.includes(g))).toHaveLength(0);
    expect(full.testGames.length).toBe(Math.round(season.games.length * 0.25));
    expect(runXg(season.events, 'NHL', ALL, { seed: 1 }).testGames).toEqual(full.testGames);
    expect(runXg(season.events, 'NHL', ALL, { seed: 2 }).testGames).not.toEqual(full.testGames);
    expect(full.train.n + full.test.n).toBe(full.index.length);
  });
  it('with every true feature the fit recovers the generator’s coefficients', () => {
    const t = season.params.truth;
    for (let k = 0; k < full.fit.names.length; k++) {
      const truth = trueCoefficient(full.fit.names[k], t, season.calibration.intercept)!;
      expect(truth).not.toBeUndefined();
      expect(Math.abs(full.fit.coef[k] - truth)).toBeLessThan(4.5 * full.fit.se[k]);
    }
    expect(full.fit.coef[full.fit.names.indexOf('distance (m)')]).toBeCloseTo(t.distance, 1);
    expect(full.fit.coef[full.fit.names.indexOf('rebound')]).toBeGreaterThan(0.5);
    expect(trueCoefficient('distance² (m²)', t, 0)).toBeUndefined();
  });
  it('beats the constant model, cannot beat the truth, and lands close to it', () => {
    expect(full.test.logLoss).toBeLessThan(full.baselineTest.logLoss);
    expect(full.test.auc).toBeGreaterThan(0.65);
    expect(full.baselineTest.auc).toBe(0.5);
    expect(full.truth).not.toBeNull();
    expect(full.truth!.test.logLoss).toBeLessThan(full.test.logLoss + 0.002);
    expect(full.truth!.rmse).toBeLessThan(0.02);
    expect(full.truth!.correlation).toBeGreaterThan(0.95);
  });
  it('is calibrated on held-out games', () => {
    expect(full.calibrationTest).toHaveLength(10);
    for (const b of full.calibrationTest) expect(Math.abs(b.observed - b.meanPredicted)).toBeLessThan(0.035);
  });
  it('dropping features costs accuracy against the truth; the hidden variable matters', () => {
    const noPass = runXg(season.events, 'NHL', { ...ALL, xpass: false }, { seed: 1 });
    const locOnly = runXg(season.events, 'NHL', DEFAULT_FEATURES, { seed: 1 });
    expect(noPass.truth!.rmse).toBeGreaterThan(full.truth!.rmse);
    expect(locOnly.truth!.rmse).toBeGreaterThan(noPass.truth!.rmse);
    expect(locOnly.test.logLoss).toBeGreaterThan(full.test.logLoss);
  });
  it('overfitting is visible: a flexible model on few games fits training better and test worse', () => {
    const flexible: FeatureSpec = { ...ALL, distanceSq: true, cells: true };
    const small = runXg(season.events, 'NHL', flexible, { seed: 1, trainGames: 12 });
    const simple = runXg(season.events, 'NHL', DEFAULT_FEATURES, { seed: 1, trainGames: 12 });
    expect(small.trainGames).toHaveLength(12);
    expect(small.train.logLoss).toBeLessThan(simple.train.logLoss);
    expect(small.test.logLoss).toBeGreaterThan(simple.test.logLoss);
    expect(small.test.logLoss - small.train.logLoss).toBeGreaterThan(simple.test.logLoss - simple.train.logLoss);
    // ridge pulls the flexible model back
    const ridged = runXg(season.events, 'NHL', flexible, { seed: 1, trainGames: 12, ridge: 30 });
    expect(ridged.test.logLoss).toBeLessThan(small.test.logLoss);
    // role 2 = games used for neither
    expect(Array.from(small.role).filter((r) => r === 2).length).toBeGreaterThan(0);
  });
  it('team xG sums add up', () => {
    const table = teamXg(season.events, full.index, full.predicted, season.teams.length);
    const sum = (f: (t: (typeof table)[number]) => number) => table.reduce((s, t) => s + f(t), 0);
    expect(sum((t) => t.xgf)).toBeCloseTo(sum((t) => t.xga), 6);
    expect(sum((t) => t.gf)).toBe(season.events.filter((e) => e.result === 'goal').length);
    expect(sum((t) => t.xgf)).toBeCloseTo(Array.from(full.predicted).reduce((s, v) => s + v, 0), 6);
    // league-wide, expected goals are close to actual goals
    expect(Math.abs(sum((t) => t.xgf) / sum((t) => t.gf) - 1)).toBeLessThan(0.03);
    for (const t of table) expect(t.gfMinusXgf).toBeCloseTo(t.gf - t.xgf, 10);
  });
  it('works without truth columns (imported data)', () => {
    const bare = season.events.slice(0, 8000).map(({ pTrue: _p, xpass: _x, ...e }) => e);
    const r = runXg(bare, 'NHL', DEFAULT_FEATURES, { seed: 3 });
    expect(r.truth).toBeNull();
    expect(r.test.n).toBeGreaterThan(0);
  });
});
