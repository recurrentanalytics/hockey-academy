import { Stat } from '../../../ui/index.tsx';
import { linePath, ticks } from '../../../ui/chart.tsx';
import { stickShot } from '../engine/stick.ts';
import { puckMass } from '../rules.ts';
import { Chart, Eq, Figure, Frac, Group, Legend, ModelLayout, Param, PuckMassParam, Sqrt, V, kmh, nf, niceMax, num, sample, type Ctx, type ModelDef, type ModelProps, type Params } from '../kit.tsx';

const calc = (p: Params, ctx: Ctx) => {
  const inp = { swingSpeed: num(p, 'swing'), k: num(p, 'k'), x: num(p, 'x'), eta: num(p, 'eta'), mass: puckMass(ctx.puck, num(p, 'mass')) };
  return { inp, r: stickShot(inp) };
};

function View({ p, set, ctx }: ModelProps) {
  const { inp, r } = calc(p, ctx);
  const xMax = 0.2, fMax = niceMax(inp.k * xMax);
  const eMax = niceMax(Math.max(r.puckEnergy, r.stored) * 1.05);
  const xr = inp.x * Math.sqrt(inp.eta);
  return (
    <ModelLayout
      def={stick}
      figure={<>
        <div className="bm-two">
          <Chart title="Force against deflection" x={[0, xMax * 100]} y={[0, fMax]} xLabel="deflection, cm" yLabel="force, N"
            ariaLabel="Spring force against deflection; the area under the line is the stored energy"
            caption={<><Legend items={[{ kind: 'soft', label: `stored ${nf(r.stored, 1)} J` }, { kind: 'fill', label: `returned to the puck ${nf(r.returned, 1)} J` }]} /> Areas are energies: the triangle under <V>F</V> = <V>k</V><V>x</V> is ½<V>k</V><V>x</V>².</>}>
            {({ x, y }) => (
              <>
                <path className="area" d={`M${x(0)},${y(0)} L${x(inp.x * 100)},${y(inp.k * inp.x)} L${x(inp.x * 100)},${y(0)} Z`} />
                <path className="area strong" d={`M${x(0)},${y(0)} L${x(xr * 100)},${y(inp.k * xr)} L${x(xr * 100)},${y(0)} Z`} />
                <path className="series ink" d={linePath([{ x: x(0), y: y(0) }, { x: x(xMax * 100), y: y(inp.k * xMax) }])} />
                <circle className="dot ink" cx={x(inp.x * 100)} cy={y(inp.k * inp.x)} r={4} />
              </>
            )}
          </Chart>
          <Chart title="Puck speed against deflection" x={[0, xMax * 100]} y={[0, niceMax(stickShot({ ...inp, x: xMax }).speed)]} xLabel="deflection, cm" yLabel="puck speed, m/s"
            ariaLabel="Puck speed against stick deflection, compared with the swing alone"
            caption={<><Legend items={[{ kind: 'line', label: 'swing + stick' }, { kind: 'inkdash', label: 'swing alone' }]} /> The curve starts flat: small deflections add almost nothing to an already fast swing.</>}>
            {({ x, y }) => (
              <>
                <path className="series ink dash thin" d={linePath([{ x: x(0), y: y(inp.swingSpeed) }, { x: x(xMax * 100), y: y(inp.swingSpeed) }])} />
                <path className="series" d={linePath(sample((q) => stickShot({ ...inp, x: q / 100 }).speed, 0, xMax * 100).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
                <circle className="dot" cx={x(inp.x * 100)} cy={y(r.speed)} r={4} />
              </>
            )}
          </Chart>
        </div>
        <Figure title="Energy account, to scale" cls="M" height={() => 128} ariaLabel={`Energy bars in joules: puck ${nf(r.puckEnergy, 1)}, of which swing ${nf(r.swingEnergy, 1)} and stick ${nf(r.returned, 1)}; shaft stored ${nf(r.stored, 1)}`}
          caption={<><Legend items={[{ kind: 'ink', label: 'from the swing' }, { kind: 'fill', label: 'returned by the stick' }, { kind: 'soft', label: 'stored but not returned' }]} /></>}>
          {(w) => {
            const left = 66, X = (e: number) => left + (e * (w - left - 16)) / eMax;
            return (
              <>
                {ticks(0, eMax, w < 420 ? 4 : 8).map((t) => <g key={t}><line className="soft" x1={X(t)} x2={X(t)} y1={10} y2={96} strokeDasharray="2 3" /><text x={X(t)} y={110} textAnchor="middle">{t}</text></g>)}
                <text x={w - 16} y={124} textAnchor="end" className="faint">energy, J</text>
                <text x={left - 8} y={34} textAnchor="end" className="strong">puck</text>
                <rect className="f-ink" x={X(0)} y={20} width={X(r.swingEnergy) - X(0)} height={22} />
                <rect className="f-acc" opacity={0.75} x={X(r.swingEnergy)} y={20} width={X(r.puckEnergy) - X(r.swingEnergy)} height={22} />
                <text x={left - 8} y={76} textAnchor="end" className="strong">shaft</text>
                <rect className="f-acc" opacity={0.75} x={X(0)} y={62} width={X(r.returned) - X(0)} height={22} />
                <rect className="f-accsoft" x={X(r.returned)} y={62} width={X(r.stored) - X(r.returned)} height={22} />
                <rect className="soft" x={X(0)} y={62} width={X(r.stored) - X(0)} height={22} />
              </>
            );
          }}
        </Figure>
      </>}
      instruments={<>
        <Group title="The swing">
          <Param label="Puck speed from the swing alone" k="swing" p={p} set={set} min={0} max={45} step={0.5} unit="m/s" hint={<>{nf(kmh(inp.swingSpeed), 0)} km/h, as if the stick were rigid</>} />
        </Group>
        <Group title="The stick as a spring">
          <Param label="Shaft stiffness" k="k" p={p} set={set} min={1} max={40} step={0.5} unit="kN/m" scale={0.001} hint="no verified stiffness value in the Library" />
          <Param label="Deflection at full load" k="x" p={p} set={set} min={0} max={20} step={0.5} unit="cm" scale={100} />
          <Param label="Fraction returned to the puck" k="eta" p={p} set={set} min={0} max={1} step={0.01} hint="unknown; the rest goes to vibration, the ice, the hands" />
        </Group>
        <Group title="The puck (rulebook)"><PuckMassParam p={p} set={set} ctx={ctx} /></Group>
      </>}
      results={<>
        <Stat label="Puck speed" value={nf(r.speed, 1)} unit="m/s" note={`${nf(kmh(r.speed), 0)} km/h`} />
        <Stat label="Gain over the swing" value={`+${nf(r.gain, 1)}`} unit="m/s" note="speeds add as energies, not linearly" />
        <Stat label="Stored in the shaft" value={nf(r.stored, 1)} unit="J" note={`${nf(r.returned, 1)} J returned · load ${nf(r.loadForce, 0)} N`} />
        <Stat label="Stick’s share of puck energy" value={nf(r.stickShare * 100, 0)} unit="%" />
      </>}
      extra={
        <div className="tbl-wrap"><table className="tbl bm-cmp">
          <thead><tr><th>Sensitivity at this setting</th><th className="n">Change in puck speed</th></tr></thead>
          <tbody>
            <tr><td>+1 cm deflection</td><td className="n">+{nf(r.dv.dx * 0.01, 2)} m/s</td></tr>
            <tr><td>+1 kN/m stiffness (same deflection)</td><td className="n">+{nf(r.dv.dk * 1000, 2)} m/s</td></tr>
            <tr><td>+0.1 returned fraction</td><td className="n">+{nf(r.dv.deta * 0.1, 2)} m/s</td></tr>
            <tr><td>+1 m/s swing speed</td><td className="n">+{nf(r.dv.dswing, 2)} m/s</td></tr>
          </tbody>
        </table></div>
      }
      note={<><b>The simplest defensible model, not a description of a real shot.</b> Real stick–puck–ice interaction involves a shaft that bends and twists along its length, a blade, the ice and tens of milliseconds of changing contact. The Library’s studies measured puck speed, contact time and recoil timing; none in the Library measured stored and returned energy, so stiffness, deflection and the returned fraction here are assumptions.</>}
      equations={<>
        <Eq n="1" where={<>Elastic energy of a linear spring of stiffness <V>k</V> deflected by <V>x</V>; holding it takes a force <V>k</V><V>x</V>.</>}>
          <V>E</V><sub>stick</sub> = <Frac n="1" d="2" /> <V>k</V> <V>x</V>²
        </Eq>
        <Eq n="2" where={<>Energy balance for the puck (mass <V>m</V>): the swing alone would give <V>v</V><sub>swing</sub>; a fraction <V>η</V> of the stored energy is added.</>}>
          <Frac n="1" d="2" /> <V>m</V> <V>v</V>² = <Frac n="1" d="2" /> <V>m</V> <V>v</V><sub>swing</sub>² + <V>η</V> <Frac n="1" d="2" /> <V>k</V> <V>x</V>² &nbsp;⟹&nbsp; <V>v</V> = <Sqrt><V>v</V><sub>swing</sub>² + <V>η</V><V>k</V><V>x</V>² / <V>m</V></Sqrt>
        </Eq>
        <Eq n="3" where="Sensitivities: each is divided by v, so the faster the shot already is, the less a given change adds.">
          <Frac n={<>∂<V>v</V></>} d={<>∂<V>x</V></>} /> = <Frac n={<><V>η</V><V>k</V><V>x</V></>} d={<><V>m</V><V>v</V></>} />, &nbsp; <Frac n={<>∂<V>v</V></>} d={<>∂<V>k</V></>} /> = <Frac n={<><V>η</V><V>x</V>²</>} d={<>2<V>m</V><V>v</V></>} />
        </Eq>
      </>}
      assumptions={['The shaft is a linear spring with a single stiffness.', 'A fixed fraction of the stored energy reaches the puck; swing and recoil contributions add as energies.', 'Stiffness and deflection are independent sliders: in reality a stiffer shaft bends less under the same load.']}
      omits={['Timing: the recoil only helps if the shaft unloads while the puck is still on the blade.', 'The mass and vibration of the stick, torsion, the blade, and the ice contact that loads the shaft.', 'The player: how the load is produced, and that it is limited by strength and technique.', 'Any measured energy return. What was measured is listed below; energy storage is not among it.']}
    />
  );
}

export const stick: ModelDef = {
  id: 'stick', title: 'The stick as an energy store', short: 'Stick', cls: 'M',
  question: 'If a bent shaft is a loaded spring, how much can it add to the speed of a shot?',
  topics: ['stick', 'slap-shot', 'wrist-shot'],
  defaults: (ctx) => ({ swing: 25, k: 10000, x: 0.05, eta: 0.5, mass: puckMass(ctx.puck) }),
  summary: (p, ctx) => { const { inp, r } = calc(p, ctx); return `swing ${nf(inp.swingSpeed, 1)} m/s, k ${nf(inp.k / 1000, 1)} kN/m, x ${nf(inp.x * 100, 1)} cm, η ${nf(inp.eta, 2)} → ${nf(r.speed, 1)} m/s (+${nf(r.gain, 1)}), stored ${nf(r.stored, 1)} J`; },
  View,
};
