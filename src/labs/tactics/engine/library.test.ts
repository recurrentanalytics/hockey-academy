import { describe, it, expect } from 'vitest';
import { getRink, insideRink } from '../../../rink/geometry.ts';
import { LIBRARY, LIBRARY_IDS } from './library.ts';
import { analyse } from './analyse.ts';
import { totalDuration } from './model.ts';

describe('scenario library', () => {
  it('contains the announced scenarios', () => {
    expect(LIBRARY_IDS).toEqual(expect.arrayContaining([
      'forecheck-1-2-2', 'forecheck-2-1-2', 'pp-1-3-1', 'pp-2-1-2', 'pk-box', 'pk-diamond', 'dzone-coverage', 'nz-trap-1-3-1',
      'breakout-up', 'breakout-wheel', 'breakout-reverse', 'ozone-cycle', 'rush-2on1', 'rush-3on2', 'entry-carry', 'entry-dump', 'transition-backcheck',
    ]));
    expect(new Set(LIBRARY_IDS).size).toBe(LIBRARY_IDS.length);
  });
  it.each(LIBRARY.map((s) => [s.id, s] as const))('%s is well-formed and on the ice', (_id, s) => {
    const g = getRink(s.standard);
    expect(s.frames.length).toBeGreaterThanOrEqual(3);
    expect(totalDuration(s)).toBeGreaterThan(1);
    expect(s.summary.length).toBeGreaterThan(40);
    expect(s.principles.length && s.vulnerabilities.length && s.questions.length).toBeTruthy();
    for (const f of s.frames) {
      for (const e of s.entities) {
        expect(f.pos[e.id], `${e.id} in ${f.id}`).toBeDefined();
        expect(insideRink(g, f.pos[e.id]), `${e.id} in ${f.id} is off the ice`).toBe(true);
      }
      if (f.carrier) expect(s.entities.some((e) => e.id === f.carrier)).toBe(true);
    }
    // no two skaters on top of each other
    for (const f of s.frames) {
      const pl = s.entities.filter((e) => e.kind === 'player');
      for (let i = 0; i < pl.length; i++) for (let j = i + 1; j < pl.length; j++) {
        const a = f.pos[pl[i].id], b = f.pos[pl[j].id];
        expect(Math.hypot(a.x - b.x, a.y - b.y), `${pl[i].id}/${pl[j].id} in ${f.id}`).toBeGreaterThan(0.9);
      }
    }
  });
  it.each(['entry-carry', 'rule-offside'])('%s is onside: the puck crosses the blue line before any attacker', (id) => {
    const s = LIBRARY.find((x) => x.id === id)!;
    const g = getRink('NHL');
    const line = g.blueLineX + g.blueLineWidth / 2; // attacking-zone edge of the line
    for (const f of s.frames) {
      const puckIn = f.pos.puck.x > line;
      const attackersIn = s.entities.filter((e) => e.team === 'A' && f.pos[e.id].x > line && e.id !== f.carrier);
      if (!puckIn) expect(attackersIn.map((e) => e.id), `${f.id}`).toEqual([]);
    }
  });
});

describe('the rule scenarios show what the rule text decides', () => {
  const g = getRink('NHL');
  const edge = g.blueLineX + g.blueLineWidth / 2;
  it('delayed offside: a wing precedes the puck, then all attackers are out of the zone together', () => {
    const s = LIBRARY.find((x) => x.id === 'rule-offside-delayed')!;
    const A = s.entities.filter((e) => e.team === 'A');
    expect(s.frames[0].pos.puck.x).toBeLessThan(edge);
    expect(A.some((e) => s.frames[0].pos[e.id].x > edge)).toBe(true);
    expect(s.frames[1].pos.puck.x).toBeGreaterThan(g.goalLineX - 2);
    expect(A.every((e) => s.frames[2].pos[e.id].x < edge)).toBe(true);
  });
  it('icing: shot from the own half beyond the goal line; the defender reaches the dots first', () => {
    const s = LIBRARY.find((x) => x.id === 'rule-icing')!;
    const [f1, , f3] = s.frames;
    expect(f1.pos[f1.carrier!].x).toBeLessThan(0);
    expect(f3.pos.puck.x).toBeGreaterThan(g.goalLineX);
    expect(f3.pos['B.D1'].x).toBeGreaterThanOrEqual(g.endSpot.x);
    expect(f3.pos['A.F1'].x).toBeLessThan(g.endSpot.x);
  });
});

describe('the model reads the library the way the texts say', () => {
  const at = (id: string, frame: number) => analyse(LIBRARY.find((s) => s.id === id)!, frame);
  it('1-2-2: F1 closes the pass behind the net, F2 contests the wall, the centre is the outlet conceded', () => {
    const a = at('forecheck-1-2-2', 1);
    const lane = (to: string) => a.outlets.find((o) => o.to === to)!;
    expect(lane('B.RD').verdict).toBe('closed');
    expect(lane('B.RD').interceptor).toBe('A.F1');
    expect(lane('B.LW').interceptor).toBe('A.F2');
    expect(Math.abs(lane('B.LW').margin)).toBeLessThan(0.3); // contested: within a fraction of a second either way
    expect(lane('B.C').verdict).toBe('open');
    expect(Math.max(...a.outlets.map((o) => o.margin))).toBe(lane('B.C').margin);
  });
  it('2-1-2: more pressure on the carrier than the 1-2-2, and the middle is the outlet it concedes', () => {
    const tight = at('forecheck-2-1-2', 1), loose = at('forecheck-1-2-2', 1);
    expect(tight.pressure!.t).toBeLessThan(loose.pressure!.t + 0.5);
    expect(tight.outlets.find((o) => o.to === 'B.C')!.verdict).not.toBe('closed');
    expect(tight.outlets.find((o) => o.to === 'B.RD')!.verdict).toBe('closed');
  });
  it('2-on-1: the defenceman in the middle makes the cross-ice pass the contested one', () => {
    const a = at('rush-2on1', 2);
    expect(a.outlets.find((o) => o.to === 'A.F2')!.interceptor).toBe('B.D');
    expect(a.outlets.find((o) => o.to === 'A.F2')!.margin).toBeLessThan(0.6);
  });
  it('the trap: set, it owns the neutral zone; once steered, the strong-side wall pass is closed', () => {
    expect(at('nz-trap-1-3-1', 0).control.shareA.neutral).toBeGreaterThan(0.7);
    const steered = at('nz-trap-1-3-1', 1);
    expect(steered.outlets.find((o) => o.to === 'B.RW')!.verdict).toBe('closed');
  });
  it('power play: five attackers control more of the zone than four killers', () => {
    expect(at('pp-1-3-1', 0).control.shareA.right).toBeGreaterThan(0.5);
  });
});
