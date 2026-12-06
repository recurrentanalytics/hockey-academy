import { useMemo } from 'react';
import { Stat, Toggle } from '../../../ui/index.tsx';
import { linePath, ticks } from '../../../ui/chart.tsx';
import { G, RHO_AIR_STD } from '../engine/constants.ts';
import { puckFrontalArea } from '../engine/flight.ts';
import { requiredReleaseSpeed, slide } from '../engine/slide.ts';
import { puckMass } from '../rules.ts';
import {
  Chart, Eq, Figure, Frac, Group, Legend, ModelLayout, Param, PuckMassParam, Sqrt, V,
  feet, kmh, nf, niceMax, num, sample, type Ctx, type ModelDef, type ModelProps, type Params,
} from '../kit.tsx';

function compute(p: Params, ctx: Ctx) {
  const mass = puckMass(ctx.puck, num(p, 'mass'));
  const drag = num(p, 'drag') > 0;
  // a puck sliding flat presents its rim to the air: frontal area = diameter × thickness
  const area = puckFrontalArea(ctx.puck.diameter.si, ctx.puck.thickness.si, 'edge-on');
  const dragK = drag ? 0.5 * num(p, 'rho') * num(p, 'cd') * area : 0;
  const inp = { v0: num(p, 'v0'), mu: num(p, 'mu'), mass, dragK };
  const s = slide(inp), plain = slide({ v0: inp.v0, mu: inp.mu });
  const d = num(p, 'distance');
  return { inp, s, plain, d, drag, mass, tArrive: s.timeToDistance(d), vArrive: s.speedAtDistance(d), need: requiredReleaseSpeed(d, num(p, 'target'), inp) };
}

function View({ p, set, ctx }: ModelProps) {
  const r = useMemo(() => compute(p, ctx), [p, ctx]);
  const { s, plain, d, inp } = r;
  const rinkLen = 2 * ctx.rink.halfLength;
  const arrives = Number.isFinite(r.tArrive);
  const L = Math.min(rinkLen, Math.max(d * 1.15, Math.min(s.stopDistance, rinkLen)));
  const dt = 0.25;
  const strobe: number[] = [];
  for (let t = 0; t <= Math.min(s.stopTime, 60) + 1e-9 && strobe.length < 200; t += dt) { const x = s.distanceAtTime(t); if (x > L) break; strobe.push(x); }
  const tMax = niceMax(Math.min(arrives ? r.tArrive * 1.25 : s.stopTime * 1.05, 60));
  return (
    <ModelLayout
      def={slideModel}
      figure={<>
        <Figure
          title="The pass, drawn to scale" cls="M" height={() => 112}
          ariaLabel={`Stroboscopic strip of a puck sliding ${nf(L, 0)} metres: its position every quarter second, the receiver at ${nf(d, 1)} metres`}
          caption={<><Legend items={[{ kind: 'dot', label: `puck every ${dt} s` }, { kind: 'ink', label: 'receiver' }]} /> The gaps between successive positions shrink as friction takes speed away. Strip shown to {nf(L, 0)} m{L >= rinkLen ? ` (the length of the ${ctx.standard} rink)` : ''}.</>}
        >
          {(w) => {
            const left = 12, right = 14, y0 = 46;
            const X = (m: number) => left + (m * (w - left - right)) / L;
            const xt = ticks(0, L, w < 420 ? 5 : 10);
            const stopIn = s.stopDistance <= L;
            return (
              <>
                <rect className="ice-fill" x={X(0)} y={y0 - 20} width={X(L) - X(0)} height={40} />
                <line className="soft" x1={X(0)} x2={X(L)} y1={y0} y2={y0} strokeDasharray="1 4" />
                {strobe.map((x, i) => <circle key={i} className="f-acc" cx={X(x)} cy={y0} r={i === 0 ? 4 : 3} opacity={i === 0 ? 1 : 0.85} />)}
                {stopIn ? <g><line className="acc" x1={X(s.stopDistance)} x2={X(s.stopDistance)} y1={y0 - 20} y2={y0 + 20} strokeWidth={1.5} strokeDasharray="3 3" /><text className="acc" x={X(s.stopDistance)} y={y0 - 25} textAnchor={X(s.stopDistance) > w - 70 ? 'end' : 'middle'}>stops {nf(s.stopDistance, 1)} m</text></g> : null}
                <line className="ink" x1={X(d)} x2={X(d)} y1={y0 - 20} y2={y0 + 20} strokeWidth={2.5} />
                <text className="strong" x={X(d)} y={y0 - 25} textAnchor={stopIn && Math.abs(X(s.stopDistance) - X(d)) < 110 ? (s.stopDistance > d ? 'end' : 'start') : 'middle'}>receiver {nf(d, 1)} m</text>
                {xt.map((t) => <g key={t}><line className="ink" x1={X(t)} x2={X(t)} y1={y0 + 20} y2={y0 + 25} /><text x={X(t)} y={y0 + 37} textAnchor="middle">{t}</text></g>)}
                <text className="faint" x={X(0)} y={y0 + 54}>distance from release, m</text>
              </>
            );
          }}
        </Figure>
        <div className="bm-two">
          <Chart
            title="Speed against distance" x={[0, L]} y={[0, niceMax(inp.v0)]} xLabel="distance, m" yLabel="speed, m/s"
            ariaLabel="Speed of the sliding puck against distance travelled"
            caption={r.drag ? <Legend items={[{ kind: 'line', label: 'friction and air drag' }, { kind: 'inkdash', label: 'friction only' }]} /> : <>With friction alone, <V>v</V>² falls linearly with distance: the curve is a parabola on its side.</>}
          >
            {({ x, y }) => (
              <>
                {r.drag ? <path className="series ink dash thin" d={linePath(sample((q) => plain.speedAtDistance(q), 0, Math.min(L, plain.stopDistance), 160).map((q) => ({ x: x(q.x), y: y(q.y) })))} /> : null}
                <path className="series" d={linePath(sample((q) => s.speedAtDistance(q), 0, Math.min(L, s.stopDistance), 200).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
                <line className="ref" x1={x(d)} x2={x(d)} y1={y(0)} y2={y(niceMax(inp.v0))} />
                {arrives ? <><circle className="dot" cx={x(d)} cy={y(r.vArrive)} r={3.5} /><text className="strong" x={x(d) + (x(d) > x(L) - 90 ? -6 : 6)} y={y(r.vArrive) - 7} textAnchor={x(d) > x(L) - 90 ? 'end' : 'start'}>{nf(r.vArrive, 1)} m/s</text></> : null}
              </>
            )}
          </Chart>
          <Chart
            title="Distance against time" x={[0, tMax]} y={[0, niceMax(Math.min(L, s.distanceAtTime(tMax)) * 1.02)]} xLabel="time, s" yLabel="distance, m"
            ariaLabel="Distance travelled by the sliding puck against time"
            caption="The slope of this curve is the speed; it flattens to zero where the puck stops."
          >
            {({ x, y }) => (
              <>
                <path className="series" d={linePath(sample((t) => s.distanceAtTime(t), 0, tMax, 160).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
                {arrives ? <><line className="ref" x1={x(0)} x2={x(r.tArrive)} y1={y(d)} y2={y(d)} /><line className="ref" x1={x(r.tArrive)} x2={x(r.tArrive)} y1={y(0)} y2={y(d)} /><circle className="dot" cx={x(r.tArrive)} cy={y(d)} r={3.5} /><text className="strong" x={x(r.tArrive) + 6} y={y(d) + 14}>{nf(r.tArrive, 2)} s</text></> : null}
              </>
            )}
          </Chart>
        </div>
      </>}
      instruments={<>
        <Group title="The pass">
          <Param label="Release speed" k="v0" p={p} set={set} min={2} max={40} step={0.5} unit="m/s" hint={<>{nf(kmh(inp.v0), 0)} km/h</>} />
          <Param label="Distance to the receiver" k="distance" p={p} set={set} min={1} max={Math.floor(rinkLen)} step={0.5} unit="m" assumed={false} hint={<>{nf(feet(d), 0)} ft · rink length {nf(rinkLen, 1)} m</>} />
          <Param label="Wanted speed on arrival" k="target" p={p} set={set} min={0} max={30} step={0.5} unit="m/s" assumed={false} hint="for the inverse question below" />
        </Group>
        <Group title="The ice">
          <Param label="Kinetic friction coefficient" k="mu" p={p} set={set} min={0} max={0.3} step={0.005} digits={3} hint="no verified puck-on-ice measurement; 0 = frictionless" />
        </Group>
        <Group title="The air">
          <Toggle label="Include air drag on the sliding puck" checked={r.drag} onChange={(v) => set({ drag: v ? 1 : 0 })} />
          {r.drag ? <>
            <Param label="Drag coefficient" k="cd" p={p} set={set} min={0} max={2} step={0.05} hint="no verified measurement for a puck" />
            <Param label="Air density" k="rho" p={p} set={set} min={1} max={1.4} step={0.005} unit="kg/m³" assumed={false} hint={`standard atmosphere: ${RHO_AIR_STD}`} />
            <PuckMassParam p={p} set={set} ctx={ctx} />
          </> : null}
        </Group>
      </>}
      results={<>
        <Stat label="Time to the receiver" value={arrives ? nf(r.tArrive, 2) : '—'} unit="s" note={arrives ? `at constant speed it would be ${nf(d / inp.v0, 2)} s` : 'the puck stops short'} />
        <Stat label="Speed on arrival" value={arrives ? nf(r.vArrive, 1) : '0'} unit="m/s" note={arrives ? `${nf((r.vArrive / inp.v0) * 100, 0)} % of release speed · ${nf(kmh(r.vArrive), 0)} km/h` : `stops ${nf(d - s.stopDistance, 1)} m short`} />
        <Stat label="Stopping distance" value={nf(s.stopDistance, 1)} unit="m" note={Number.isFinite(s.stopDistance) ? `after ${nf(s.stopTime, 1)} s · ${nf(s.stopDistance / rinkLen, 1)} rink lengths` : 'never stops without friction'} />
        <Stat label={`Release speed to arrive at ${nf(num(p, 'target'), 1)} m/s`} value={nf(r.need, 1)} unit="m/s" note={`${nf(kmh(r.need), 0)} km/h`} />
      </>}
      note={<>
        <b>Computed, not measured.</b> The friction coefficient is an assumption: the Academy’s source search found no reliable measured
        value for a puck on ice. Deceleration here is {nf(inp.mu * G, 2)} m/s² at every speed; whether real puck friction is constant
        with speed and ice condition is exactly what this model does not know.
      </>}
      equations={<>
        <Eq n="1" where={<>Friction force <V>μ</V><V>m</V><V>g</V> opposes the motion; the mass cancels, so a heavier puck slides exactly as far. <V>μ</V> kinetic friction coefficient, <V>g</V> gravity.</>}>
          <Frac n={<>d<V>v</V></>} d={<>d<V>t</V></>} /> = −<V>μ</V><V>g</V> &nbsp;⟹&nbsp; <V>v</V>(<V>t</V>) = <V>v</V><sub>0</sub> − <V>μ</V><V>g</V><V>t</V>, &nbsp; <V>x</V>(<V>t</V>) = <V>v</V><sub>0</sub><V>t</V> − <Frac n="1" d="2" /><V>μ</V><V>g</V><V>t</V>²
        </Eq>
        <Eq n="2" where={<>Work–energy: the friction work <V>μ</V><V>m</V><V>g</V><V>d</V> equals the kinetic energy lost. Stopping distance grows with the <em>square</em> of the release speed.</>}>
          <V>v</V>(<V>d</V>) = <Sqrt><V>v</V><sub>0</sub>² − 2<V>μ</V><V>g</V><V>d</V></Sqrt>, &nbsp; <V>d</V><sub>stop</sub> = <Frac n={<><V>v</V><sub>0</sub>²</>} d={<>2<V>μ</V><V>g</V></>} />, &nbsp; <V>t</V>(<V>d</V>) = <Frac n={<><V>v</V><sub>0</sub> − <V>v</V>(<V>d</V>)</>} d={<><V>μ</V><V>g</V></>} />
        </Eq>
        <Eq n="3" where={<>With air drag (<V>a</V> = <V>μ</V><V>g</V>, <V>b</V> = ½<V>ρ</V><V>C</V><sub>d</sub><V>A</V>/<V>m</V>) the equation still has a closed solution, used by the engine and checked against numerical integration. Now the mass matters.</>}>
          <Frac n={<>d<V>v</V></>} d={<>d<V>t</V></>} /> = −(<V>a</V> + <V>b</V><V>v</V>²) &nbsp;⟹&nbsp; <V>x</V>(<V>v</V>) = <Frac n="1" d={<>2<V>b</V></>} /> ln <Frac n={<><V>a</V> + <V>b</V><V>v</V><sub>0</sub>²</>} d={<><V>a</V> + <V>b</V><V>v</V>²</>} />
        </Eq>
      </>}
      assumptions={[
        <>Coulomb friction: a single coefficient <V>μ</V>, the same at every speed, everywhere on the sheet.</>,
        'The puck stays flat on the ice, in a straight line, and does not spin, bounce or roll onto its edge.',
        'The ice is level and uniform: no snow, no water film, no ruts.',
        'If air drag is switched on: quadratic drag on the puck’s rim area (diameter × thickness) with a constant coefficient.',
      ]}
      omits={[
        'Any dependence of ice friction on speed, temperature, ice preparation, or how much snow has built up during a period.',
        'Spin of the puck and friction torque; a spinning puck curls and behaves differently at the end of its slide.',
        'The stick: how the pass is released and how it is received (see the impulse model).',
        'Interception: this is the puck’s own timetable, not whether the pass gets through.',
        'A measured friction coefficient for a puck. Measurements in the Library concern steel blades on ice, a different contact.',
      ]}
    />
  );
}

export const slideModel: ModelDef = {
  id: 'slide', title: 'Puck sliding on ice', short: 'Slide', cls: 'M',
  question: 'How much speed does a pass lose on the way, how long does it take, and how hard must it be struck to arrive as wanted?',
  topics: ['puck', 'ice-friction'],
  gaps: [{ id: 'topic-puck-ice-friction-coefficient', what: 'the friction coefficient between a puck and ice' }],
  defaults: (ctx) => ({ v0: 15, mu: 0.1, distance: 15, target: 10, drag: 0, cd: 0.5, rho: RHO_AIR_STD, mass: puckMass(ctx.puck) }),
  summary: (p, ctx) => {
    const r = compute(p, ctx);
    return `v0 ${nf(r.inp.v0, 1)} m/s, μ ${nf(r.inp.mu, 3)}${r.drag ? `, air drag Cd ${nf(num(p, 'cd'), 2)}` : ''}, ${nf(r.d, 1)} m → ${Number.isFinite(r.tArrive) ? `${nf(r.tArrive, 2)} s, arrives at ${nf(r.vArrive, 1)} m/s` : `stops after ${nf(r.s.stopDistance, 1)} m`}`;
  },
  View,
};
