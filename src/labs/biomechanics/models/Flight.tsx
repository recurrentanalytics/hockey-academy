import { useMemo } from 'react';
import { Select, Stat } from '../../../ui/index.tsx';
import { linePath, ticks } from '../../../ui/chart.tsx';
import { RHO_AIR_STD, toRad } from '../engine/constants.ts';
import { puckFrontalArea, simulateFlight, vacuumFlight, type FlightResult, type Orientation, type VacuumResult } from '../engine/flight.ts';
import { puckMass } from '../rules.ts';
import {
  Chart, Eq, Figure, Frac, Group, Legend, ModelLayout, Param, PuckMassParam, RuleRow, Sqrt, V,
  feet, kmh, nf, niceMax, num, useClipId, type Ctx, type ModelDef, type ModelProps, type Params,
} from '../kit.tsx';

const ORIENT: { value: Orientation; label: string }[] = [
  { value: 'edge-on', label: 'Flat, edge-on to the air (d × h)' },
  { value: 'tumbling', label: 'Tumbling, orientation-averaged (S / 4)' },
  { value: 'face-on', label: 'Broadside, face-on (π d² / 4)' },
];

function compute(p: Params, ctx: Ctx) {
  const mass = puckMass(ctx.puck, num(p, 'mass'));
  const orientation = (ORIENT.find((o) => o.value === p.orientation)?.value ?? 'edge-on') as Orientation;
  const area = puckFrontalArea(ctx.puck.diameter.si, ctx.puck.thickness.si, orientation);
  const inp = { speed: num(p, 'speed'), angleDeg: num(p, 'angle'), height0: num(p, 'height0'), distance: num(p, 'distance'), mass, cd: num(p, 'cd'), area, rho: num(p, 'rho') };
  return { inp, mass, area, orientation, air: simulateFlight(inp), vac: vacuumFlight(inp) };
}

function RinkStrip({ air, vac, p, ctx }: { air: FlightResult; vac: VacuumResult; p: Params; ctx: Ctx }) {
  const clip = useClipId();
  const d = num(p, 'distance'), g = ctx.rink;
  const behind = g.halfLength - g.goalLineX;
  const marks = [
    { at: g.creaseRadius, label: 'crease' },
    { at: g.goalLineX - g.endSpot.x, label: 'face-off spots' },
    { at: g.goalLineX - g.blueLineX, label: 'blue line' },
  ].filter((m) => m.at < d - 0.3);
  return (
    <Figure
      title="Side view, drawn to scale" cls="M"
      ariaLabel={`Side view of the shot to scale: release ${nf(d, 1)} metres from the goal line, trajectory with air drag and vacuum parabola, goal ${nf(g.goalHeight, 2)} metres high`}
      height={(w) => Math.min(250, Math.max(150, w * 0.3))}
      caption={<>
        <Legend items={[{ kind: 'line', label: 'with air drag' }, { kind: 'inkdash', label: 'vacuum parabola' }, { kind: 'dot', label: 'puck every 0.05 s' }]} />
        {' '}Horizontal and vertical scales are equal. Goal height and depth, end boards and line positions from the {ctx.standard} rulebook.
      </>}
    >
      {(w, h) => {
        const left = 30, right = 10, base = h - 50, top = 16;
        const s = (w - left - right) / (d + behind + 0.2);
        const X = (m: number) => left + m * s, Y = (m: number) => base - m * s;
        const yMaxM = (base - top) / s;
        const stride = Math.max(1, Math.round(air.points.length / 240));
        const path = linePath(air.points.filter((_, i) => i % stride === 0 || i === air.points.length - 1).map((q) => ({ x: X(q.x), y: Y(q.y) })));
        const vEnd = Math.min(d, vac.range);
        const vacPath = linePath(Array.from({ length: 81 }, (_, i) => { const x = (vEnd * i) / 80; return { x: X(x), y: Y(Math.max(0, vac.y(x))) }; }));
        const strobe: { x: number; y: number }[] = [];
        for (let t = 0.05, i = 0; i < air.points.length; i++) if (air.points[i].t >= t - 1e-9) { strobe.push(air.points[i]); t += 0.05; }
        const xt = ticks(0, d, w < 420 ? 4 : 8).filter((t) => t <= d);
        const vt = ticks(0, yMaxM, 3).filter((t) => t > 0 && t <= yMaxM);
        const aimEnd = Math.min(d, yMaxM / Math.max(1e-6, Math.tan(toRad(num(p, 'angle')))));
        const off = air.apex > yMaxM || vac.apex > yMaxM;
        return (
          <>
            <defs><clipPath id={clip}><rect x={0} y={top - 8} width={w} height={base - top + 9} /></clipPath></defs>
            {/* ice */}
            <rect className="f-soft" x={X(0) - 12} y={base} width={X(d + behind) - X(0) + 12} height={5} />
            <line className="ink" x1={X(0) - 12} x2={X(d + behind)} y1={base} y2={base} strokeWidth={1.5} />
            {/* vertical scale */}
            <line className="soft" x1={left - 14} x2={left - 14} y1={base} y2={Y(vt[vt.length - 1] ?? 0)} />
            {vt.map((t) => <g key={t}><line className="soft" x1={left - 18} x2={left - 10} y1={Y(t)} y2={Y(t)} /><text x={left - 20} y={Y(t) + 3.5} textAnchor="end">{t}</text></g>)}
            <text x={2} y={top - 4} className="faint">m</text>
            {/* distance scale */}
            {xt.map((t) => <g key={t}><line className="ink" x1={X(t)} x2={X(t)} y1={base} y2={base + 4} /><text x={X(t)} y={base + 15} textAnchor="middle">{t}</text></g>)}
            <text x={X(0) - 12} y={base + 45} textAnchor="start" className="faint">distance from release, m</text>
            {/* rink landmarks, measured back from the goal line; labelled only where there is room */}
            {marks.map((m, i) => {
              const room = (m.at - (i ? marks[i - 1].at : 0)) * s;
              return (
                <g key={m.label}>
                  <line className="mid" x1={X(d - m.at)} x2={X(d - m.at)} y1={base - 5} y2={base + 5} strokeWidth={1.5} />
                  {room > m.label.length * 3.4 + 34 ? <text x={X(d - m.at)} y={base + 30} textAnchor="middle" className="faint">{m.label}</text> : null}
                </g>
              );
            })}
            {/* goal frame: post to crossbar height, base to goal depth */}
            <path className="soft" d={`M${X(d)},${Y(g.goalHeight)} Q${X(d + g.goalDepth * 0.55)},${Y(g.goalHeight)} ${X(d + g.goalDepth)},${Y(0)}`} strokeWidth={1.25} />
            <line className="ink" x1={X(d)} x2={X(d)} y1={Y(0)} y2={Y(g.goalHeight)} strokeWidth={2.5} />
            <text x={X(d) + 3} y={Y(g.goalHeight) - 5} textAnchor="middle" className="strong">{nf(g.goalHeight, 2)} m</text>
            <text x={X(d)} y={base + 30} textAnchor="middle" className="strong">goal line</text>
            <text x={X(d + behind)} y={base + 30} textAnchor="end" className="faint">{w > 520 ? 'end boards' : ''}</text>
            {/* end boards at the rule's ideal height */}
            <line className="ink" x1={X(d + behind)} x2={X(d + behind)} y1={Y(0)} y2={Y(ctx.boards.si)} strokeWidth={2} />
            <g clipPath={`url(#${clip})`}>
              <line className="soft dot2" x1={X(0)} y1={Y(num(p, 'height0'))} x2={X(aimEnd)} y2={Y(num(p, 'height0') + aimEnd * Math.tan(toRad(num(p, 'angle'))))} strokeWidth={1.25} />
              <path className="ink dash" d={vacPath} strokeWidth={1.25} />
              <path className="acc" d={path} strokeWidth={2} />
              {strobe.map((q, i) => <circle key={i} className="f-acc" cx={X(q.x)} cy={Y(q.y)} r={2.6} />)}
              <circle className="f-ink" cx={X(0)} cy={Y(num(p, 'height0'))} r={3} />
            </g>
            {off ? <text x={w - right} y={top - 4} textAnchor="end" className="faint">apex {nf(Math.max(air.apex, vac.apex), 1)} m, above the frame</text> : null}
          </>
        );
      }}
    </Figure>
  );
}

function View({ p, set, ctx }: ModelProps) {
  const r = useMemo(() => compute(p, ctx), [p, ctx]);
  const { air, vac, inp } = r;
  const d = inp.distance, g = ctx.rink;
  const arrives = air.end === 'goal-line';
  const under = arrives && air.last.y <= g.goalHeight;
  const stride = Math.max(1, Math.round(air.points.length / 160));
  const pts = air.points.filter((_, i) => i % stride === 0 || i === air.points.length - 1);
  const yTop = niceMax(Math.max(air.apex, vac.apex, g.goalHeight) * 1.05);
  const vEnd = Math.min(d, vac.range);
  const vxVac = inp.speed * Math.cos(toRad(inp.angleDeg)), vyVac = inp.speed * Math.sin(toRad(inp.angleDeg));
  const vacSpeed = (x: number) => Math.hypot(vxVac, vyVac - 9.80665 * (x / vxVac));
  const speedLo = Math.floor(Math.min(air.last.speed, vacSpeed(vEnd), inp.speed) * 0.96);
  const verdict = !arrives
    ? `comes down on the ice ${nf(air.last.x, 1)} m from release, ${nf(d - air.last.x, 1)} m short of the goal line`
    : under ? `crosses the goal line under the crossbar (${nf(g.goalHeight, 2)} m)` : `crosses the goal line ${nf(air.last.y - g.goalHeight, 2)} m above the crossbar`;
  const row = (label: string, a: number, v: number, digits: number, unit: string) => (
    <tr><td>{label}</td><td className="n">{nf(a, digits)} {unit}</td><td className="n">{nf(v, digits)} {unit}</td><td className="n">{a - v >= 0 ? '+' : ''}{nf(a - v, digits)} {unit}</td></tr>
  );
  return (
    <ModelLayout
      def={flight}
      figure={<>
        <RinkStrip air={air} vac={vac} p={p} ctx={ctx} />
        <div className="bm-two">
          <Chart
            title="Height along the flight" x={[0, d]} y={[0, yTop]} xLabel="distance from release, m" yLabel="height, m"
            ariaLabel="Height of the puck against distance, with air drag and in a vacuum; vertical scale exaggerated"
            caption="Vertical scale exaggerated to separate the two curves. The horizontal rule is the crossbar."
          >
            {({ x, y }) => (
              <>
                <line className="ref" x1={x(0)} x2={x(d)} y1={y(g.goalHeight)} y2={y(g.goalHeight)} />
                <text x={x(0) + 4} y={y(g.goalHeight) - 4}>crossbar {nf(g.goalHeight, 2)} m</text>
                <path className="series ink dash thin" d={linePath(Array.from({ length: 81 }, (_, i) => { const xx = (vEnd * i) / 80; return { x: x(xx), y: y(Math.max(0, vac.y(xx))) }; }))} />
                <path className="series" d={linePath(pts.map((q) => ({ x: x(q.x), y: y(q.y) })))} />
                <circle className="dot" cx={x(air.last.x)} cy={y(air.last.y)} r={3.5} />
              </>
            )}
          </Chart>
          <Chart
            title="Speed along the flight" x={[0, d]} y={[Math.max(0, speedLo), Math.ceil(inp.speed * 1.02)]} xLabel="distance from release, m" yLabel="speed, m/s"
            ariaLabel="Speed of the puck against distance, with air drag and in a vacuum"
            caption="In a vacuum the puck only trades speed for height; in air it also loses energy to drag all the way."
          >
            {({ x, y }) => (
              <>
                <path className="series ink dash thin" d={linePath(Array.from({ length: 61 }, (_, i) => { const xx = (vEnd * i) / 60; return { x: x(xx), y: y(vacSpeed(xx)) }; }))} />
                <path className="series" d={linePath(pts.map((q) => ({ x: x(q.x), y: y(q.speed) })))} />
                <circle className="dot" cx={x(air.last.x)} cy={y(air.last.speed)} r={3.5} />
              </>
            )}
          </Chart>
        </div>
      </>}
      instruments={<>
        <Group title="The shot">
          <Param label="Launch speed" k="speed" p={p} set={set} min={5} max={50} step={0.5} unit="m/s" hint={<>{nf(kmh(inp.speed), 0)} km/h</>} />
          <Param label="Launch angle" k="angle" p={p} set={set} min={0} max={30} step={0.5} unit="°" hint="above the ice" />
          <Param label="Distance to the goal line" k="distance" p={p} set={set} min={2} max={30} step={0.5} unit="m" assumed={false} hint={<>{nf(feet(d), 0)} ft · blue line to goal line is {nf(g.goalLineX - g.blueLineX, 1)} m</>} />
          <Param label="Release height" k="height0" p={p} set={set} min={0} max={1} step={0.05} unit="m" hint="0 = off the ice surface" />
        </Group>
        <Group title="The air">
          <Param label="Drag coefficient" k="cd" p={p} set={set} min={0} max={2} step={0.05} hint="no verified measurement for a puck; 0 = vacuum" />
          <Select label="Orientation in flight (sets the frontal area)" value={r.orientation} options={ORIENT} onChange={(v) => set({ orientation: v })} />
          <Param label="Air density" k="rho" p={p} set={set} min={1} max={1.4} step={0.005} unit="kg/m³" assumed={false} hint={`standard atmosphere at sea level, 15 °C: ${RHO_AIR_STD}`} />
        </Group>
        <Group title="The puck (rulebook)">
          <PuckMassParam p={p} set={set} ctx={ctx} />
          <RuleRow label="Diameter d" value={`${nf(ctx.puck.diameter.si * 1000, 1)} mm (${ctx.puck.diameter.shown})`} rule={ctx.puck.diameter} />
          <RuleRow label="Thickness h" value={`${nf(ctx.puck.thickness.si * 1000, 1)} mm (${ctx.puck.thickness.shown})`} rule={ctx.puck.thickness} />
          <div className="bm-rule"><div className="field-top"><span className="label">Frontal area A</span><output>{nf(r.area * 1e4, 1)} cm²</output></div><div className="hint">from the rule dimensions and the orientation assumed above</div></div>
        </Group>
      </>}
      results={<>
        <Stat label="Time to the goal line" value={arrives ? nf(air.last.t * 1000, 0) : '—'} unit="ms" note={arrives ? `vacuum: ${nf(vac.time * 1000, 0)} ms` : 'does not arrive in the air'} />
        <Stat label="Speed on arrival" value={nf(air.last.speed, 1)} unit="m/s" note={`${nf(kmh(air.last.speed), 0)} km/h · ${nf((air.last.speed / inp.speed) * 100, 0)} % of launch speed`} />
        <Stat label="Height at the goal line" value={arrives ? nf(air.last.y, 2) : '—'} unit="m" note={arrives ? (under ? 'under the crossbar' : 'over the crossbar') : `lands ${nf(d - air.last.x, 1)} m short`} />
        <Stat label="Drop below the line of launch" value={arrives ? nf(air.drop * 100, 0) : '—'} unit="cm" note={arrives ? `vacuum: ${nf(vac.drop * 100, 0)} cm (½·g·t²)` : undefined} />
      </>}
      note={<>
        <b>Computed, not measured.</b> With these settings the puck {verdict}. The drag coefficient and the orientation are assumptions:
        the Library holds no verified measurement of a puck’s aerodynamic coefficients, so read the difference between the two curves as
        “what drag of this size would do”, not as what a real puck does.
      </>}
      extra={
        <div className="tbl-wrap">
          <table className="tbl bm-cmp">
            <thead><tr><th>At the goal line</th><th className="n">With air</th><th className="n">Vacuum</th><th className="n">Difference</th></tr></thead>
            <tbody>
              {arrives && vac.reaches ? <>
                {row('Flight time', air.last.t * 1000, vac.time * 1000, 1, 'ms')}
                {row('Speed', air.last.speed, vac.speed, 2, 'm/s')}
                {row('Height', air.last.y * 100, vac.height * 100, 1, 'cm')}
                {row('Drop below line of launch', air.drop * 100, vac.drop * 100, 1, 'cm')}
              </> : <tr><td colSpan={4}>The puck returns to the ice before the goal line{vac.reaches ? ' when air drag is included (in a vacuum it would arrive)' : ''}; vacuum range {nf(vac.range, 1)} m.</td></tr>}
              {row('Highest point', air.apex * 100, vac.apex * 100, 1, 'cm')}
              <tr><td>Mechanical energy lost to the air</td><td className="n">{nf(air.points[0].energy - air.last.energy, 2)} J of {nf(air.points[0].energy, 1)} J</td><td className="n">0 J</td><td className="n" /></tr>
            </tbody>
          </table>
        </div>
      }
      equations={<>
        <Eq n="1" where={<>Newton’s second law for a point mass <V>m</V>: gravity <V>g</V> acts downward, drag acts against the velocity <b>v</b> and grows with the square of the speed. <V>ρ</V> air density, <V>C</V><sub>d</sub> drag coefficient, <V>A</V> frontal area.</>}>
          <V>m</V> <Frac n={<>d<b>v</b></>} d={<>d<V>t</V></>} /> = −<V>m</V><V>g</V> <b>ŷ</b> − <Frac n="1" d="2" /> <V>ρ</V> <V>C</V><sub>d</sub> <V>A</V> |<b>v</b>| <b>v</b>
        </Eq>
        <Eq n="2" where={<>The vacuum parabola (<V>C</V><sub>d</sub> = 0), launched at speed <V>v</V><sub>0</sub> and angle <V>θ</V> from height <V>y</V><sub>0</sub>. The drop below the straight line of launch after time <V>t</V> is ½<V>g</V><V>t</V>².</>}>
          <V>y</V>(<V>x</V>) = <V>y</V><sub>0</sub> + <V>x</V> tan <V>θ</V> − <Frac n={<><V>g</V> <V>x</V>²</>} d={<>2 <V>v</V><sub>0</sub>² cos² <V>θ</V></>} />, &nbsp; <V>t</V> = <Frac n={<V>x</V>} d={<><V>v</V><sub>0</sub> cos <V>θ</V></>} />
        </Eq>
        <Eq n="3" where={<>Frontal area of a disc of diameter <V>d</V> and thickness <V>h</V>. The tumbling value is Cauchy’s theorem: the mean projected area of a convex body is a quarter of its surface <V>S</V>.</>}>
          <V>A</V><sub>edge</sub> = <V>d</V> <V>h</V>, &nbsp; <V>A</V><sub>face</sub> = <Frac n={<>π <V>d</V>²</>} d="4" />, &nbsp; <V>A</V><sub>tumbling</sub> = <Frac n={<V>S</V>} d="4" /> = <Frac n={<>π <V>d</V>² / 2 + π <V>d</V> <V>h</V></>} d="4" />
        </Eq>
        <Eq n="4" where={<>Equation (1) has no closed solution with gravity; it is integrated numerically (fourth-order Runge–Kutta, step 1 ms). The engine is tested against (2) for <V>C</V><sub>d</sub> = 0 and against the closed form of pure drag, <V>v</V>(<V>t</V>) = <V>v</V><sub>0</sub> / (1 + <V>k</V><V>v</V><sub>0</sub><V>t</V>/<V>m</V>).</>}>
          <V>k</V> = <Frac n="1" d="2" /> <V>ρ</V> <V>C</V><sub>d</sub> <V>A</V> = {nf(air.k * 1000, 3)} g/m, &nbsp; <V>v</V><sub>terminal</sub> = <Sqrt><V>m</V><V>g</V> / <V>k</V></Sqrt> = {nf(Math.sqrt((r.mass * 9.80665) / Math.max(air.k, 1e-12)), 0)} m/s
        </Eq>
      </>}
      assumptions={[
        'The puck is a point mass; its orientation, and therefore its frontal area, stays the same for the whole flight.',
        <>Drag is purely quadratic with a constant coefficient <V>C</V><sub>d</sub>, independent of speed and spin.</>,
        'The air is still and of uniform density; gravity is uniform.',
        'The flight ends at the goal line or where the puck first meets the ice; nothing is in the way.',
        `Puck dimensions and mass are the ${ctx.standard} rulebook values; the mass may be chosen within the rule’s range.`,
      ]}
      omits={[
        'Aerodynamic lift. A spinning, slightly tilted disc generates lift (it is a small frisbee); this model has none, so real shots may rise or sink differently.',
        'Spin and gyroscopic stability, wobble, and any change of orientation in flight.',
        'How the launch speed and angle are produced. They are inputs here; see the stick and impulse models.',
        'Deflections, screens, the goaltender, and whether the puck is on target laterally: the model is two-dimensional.',
        'Any measured aerodynamic coefficient: none has been verified for the Library, so the size of the drag effect is an assumption.',
      ]}
    />
  );
}

export const flight: ModelDef = {
  id: 'flight', title: 'Puck flight', short: 'Flight', cls: 'M',
  question: 'How long does a lifted puck take to reach the goal line, how far does it drop, and how much does the air matter?',
  topics: ['puck', 'aerodynamics', 'shooting', 'slap-shot', 'wrist-shot'],
  gaps: [{ id: 'topic-puck-drag-coefficient', what: 'a puck’s aerodynamic drag coefficient' }],
  defaults: (ctx) => ({ speed: 30, angle: 6, distance: 10, height0: 0, cd: 0.5, rho: RHO_AIR_STD, orientation: 'edge-on', mass: puckMass(ctx.puck) }),
  summary: (p, ctx) => {
    const { air, inp } = compute(p, ctx);
    const base = `v0 ${nf(inp.speed, 1)} m/s at ${nf(inp.angleDeg, 1)}° from ${nf(inp.distance, 1)} m, Cd ${nf(inp.cd, 2)} (${p.orientation})`;
    return air.end === 'goal-line'
      ? `${base} → ${nf(air.last.t * 1000, 0)} ms, arrives at ${nf(air.last.speed, 1)} m/s, ${nf(air.last.y, 2)} m high`
      : `${base} → lands ${nf(air.last.x, 1)} m from release`;
  },
  View,
};
