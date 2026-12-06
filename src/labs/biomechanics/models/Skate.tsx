import { Segmented, Stat } from '../../../ui/index.tsx';
import { linePath } from '../../../ui/chart.tsx';
import { Rink } from '../../../rink/Rink.tsx';
import { G, toRad } from '../engine/constants.ts';
import { accelAt, braking, distanceAt, forwardForce, pushDuration, pushOff, pushPower, speedAt, splits, timeToFraction } from '../engine/skate.ts';
import { Arrow, Chart, Eq, Figure, Frac, Group, Legend, ModelLayout, Param, V, feet, kmh, nf, niceMax, num, sample, type Ctx, type ModelDef, type ModelProps, type Params } from '../kit.tsx';
import { LeanFigure } from './Lean.tsx';

type Part = 'accel' | 'push' | 'brake';
const PARTS: { value: Part; label: string }[] = [{ value: 'accel', label: 'Acceleration' }, { value: 'push', label: 'Push-off' }, { value: 'brake', label: 'Braking' }];
const partOf = (p: Params): Part => (PARTS.find((x) => x.value === p.part)?.value ?? 'accel');
const marksOf = (ctx: Ctx) => { const g = ctx.rink; return [
  { label: 'near blue line', at: g.goalLineX - g.blueLineX }, { label: 'centre line', at: g.goalLineX },
  { label: 'far blue line', at: g.goalLineX + g.blueLineX }, { label: 'far goal line', at: 2 * g.goalLineX },
]; };

function View({ p, set, ctx }: ModelProps) {
  const part = partOf(p), g = ctx.rink;
  const pick = <Group title="Case"><Segmented label="Case" value={part} options={PARTS} onChange={(v) => set({ part: v })} /></Group>;
  let figure, instruments, results, extra;
  if (part === 'accel') {
    const m = { vMax: num(p, 'vMax'), tau: num(p, 'tau') }, marks = marksOf(ctx), sp = splits(m, marks.map((k) => k.at));
    const tEnd = niceMax(sp[3].time), strobe: number[] = [];
    for (let t = 0; distanceAt(m, t) <= 2 * g.goalLineX && strobe.length < 80; t += 0.5) strobe.push(distanceAt(m, t));
    figure = <>
      <figure className="bm-fig">
        <div className="bm-fig-title"><span className="label">Goal line to goal line, to scale</span></div>
        <Rink standard={ctx.standard} view="full" ariaLabel="Full rink, top-down, with the skater's position every half second from one goal line to the other">
          {strobe.map((x, i) => <circle key={i} className="o-dot" cx={-g.goalLineX + x} cy={0} r={0.55} strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
        </Rink>
        <figcaption><Legend items={[{ kind: 'dot', label: 'skater every 0.5 s' }]} /> Starting from rest on the left goal line. The spacing grows until the speed levels off.</figcaption>
      </figure>
      <div className="bm-two">
        <Chart title="Speed against time" x={[0, tEnd]} y={[0, niceMax(m.vMax)]} xLabel="time, s" yLabel="speed, m/s" ariaLabel="Skating speed against time, rising towards the maximum speed" caption="After one time constant τ the skater has 63 % of top speed; the dotted line is the asymptote.">
          {({ x, y }) => (<>
            <line className="ref" x1={x(0)} x2={x(tEnd)} y1={y(m.vMax)} y2={y(m.vMax)} />
            <line className="ref" x1={x(m.tau)} x2={x(m.tau)} y1={y(0)} y2={y(speedAt(m, m.tau))} />
            <path className="series" d={linePath(sample((t) => speedAt(m, t), 0, tEnd).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
            <text className="strong" x={x(m.tau) + 5} y={y(0) - 6}>τ</text>
          </>)}
        </Chart>
        <Chart title="Distance against time" x={[0, tEnd]} y={[0, niceMax(2 * g.goalLineX)]} xLabel="time, s" yLabel="distance, m" ariaLabel="Distance skated against time, with the rink lines marked" caption="Horizontal rules are the rink lines of the table below.">
          {({ x, y }) => (<>
            {sp.map((k) => <line key={k.mark} className="ref" x1={x(0)} x2={x(k.time)} y1={y(k.mark)} y2={y(k.mark)} />)}
            <path className="series" d={linePath(sample((t) => distanceAt(m, t), 0, tEnd).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
            {sp.map((k) => <circle key={k.mark} className="dot" cx={x(k.time)} cy={y(k.mark)} r={3.5} />)}
          </>)}
        </Chart>
      </div>
    </>;
    instruments = <Group title="The skater">
      <Param label="Top speed" k="vMax" p={p} set={set} min={4} max={12} step={0.1} unit="m/s" hint={<>{nf(kmh(m.vMax), 0)} km/h; compare the measured speeds below</>} />
      <Param label="Time constant τ" k="tau" p={p} set={set} min={0.3} max={4} step={0.05} unit="s" hint="how quickly top speed is approached" />
    </Group>;
    results = <>
      <Stat label="Initial acceleration" value={nf(accelAt(m, 0), 1)} unit="m/s²" note={`v_max / τ = ${nf(accelAt(m, 0) / G, 2)} g`} />
      <Stat label="Time to 90 % of top speed" value={nf(timeToFraction(m, 0.9), 2)} unit="s" note="τ · ln 10" />
      <Stat label="To the near blue line" value={nf(sp[0].time, 2)} unit="s" note={`${nf(sp[0].mark, 1)} m, arriving at ${nf(sp[0].speed, 1)} m/s`} />
      <Stat label="Goal line to goal line" value={nf(sp[3].time, 2)} unit="s" note={`${nf(sp[3].mark, 1)} m`} />
    </>;
    extra = <div className="tbl-wrap"><table className="tbl bm-cmp">
      <thead><tr><th>Split at</th><th className="n">Distance</th><th className="n">Time</th><th className="n">Interval</th><th className="n">Speed there</th></tr></thead>
      <tbody>{sp.map((k, i) => <tr key={k.mark}><td>{marks[i].label}</td><td className="n">{nf(k.mark, 1)} m ({nf(feet(k.mark), 0)} ft)</td><td className="n">{nf(k.time, 2)} s</td><td className="n">{nf(k.interval, 2)} s</td><td className="n">{nf(k.speed, 1)} m/s</td></tr>)}</tbody>
    </table></div>;
  } else if (part === 'push') {
    const vg = num(p, 'vGlide'), vp = num(p, 'vPush'), F = num(p, 'F'), po = pushOff(vg, vp), dur = pushDuration(num(p, 'reach'), vp, vg);
    const a = toRad(po.alphaDeg);
    figure = <>
      <Figure title="Blade, velocities and force, seen from above" cls="K" height={() => 250}
        ariaLabel={`Top view: blade set at ${nf(po.alphaDeg, 1)} degrees to the direction of travel; the push from the ice is perpendicular to the blade, with forward share ${nf(po.forwardFraction, 2)}`}
        caption={<><Legend items={[{ kind: 'ink', label: 'blade and velocities' }, { kind: 'line', label: 'force of the ice on the skater' }, { kind: 'inkdash', label: 'its components' }]} /> Direction of travel is up the page. Left: velocity triangle to scale. Right: the push, perpendicular to the blade, split into forward and sideways parts.</>}>
        {(w) => {
          const s = 150 / Math.max(vg, vp, 4), ox = w * 0.14 + 20, oy = 222, fs = 120, fx = w * 0.72, fy = 150;
          const bx = Math.sin(a), by = -Math.cos(a); // blade direction on screen (travel = up)
          return (<>
            <Arrow x1={ox} y1={oy} x2={ox} y2={oy - vg * s} className="ink" /><text x={ox - 6} y={oy - (vg * s) / 2} textAnchor="end">v_glide</text>
            <Arrow x1={ox} y1={oy - vg * s} x2={ox + vp * s} y2={oy - vg * s} className="mid" /><text x={ox + (vp * s) / 2} y={oy - vg * s - 7} textAnchor="middle">v_push</text>
            <Arrow x1={ox} y1={oy} x2={ox + vp * s} y2={oy - vg * s} className="ink" width={2.5} />
            <text className="strong" x={ox + 12} y={oy - 26}>α = {nf(po.alphaDeg, 1)}°</text>
            <line className="ink" x1={fx - bx * 62} y1={fy - by * 62} x2={fx + bx * 62} y2={fy + by * 62} strokeWidth={5} strokeLinecap="round" />
            <line className="soft dash" x1={fx} y1={fy + 70} x2={fx} y2={fy - 110} />
            <Arrow x1={fx} y1={fy} x2={fx - Math.cos(a) * fs} y2={fy - Math.sin(a) * fs} className="acc" width={2.5} />
            <line className="ink dash" x1={fx} y1={fy} x2={fx} y2={fy - Math.sin(a) * Math.sin(a) * fs} strokeWidth={1.5} />
            <line className="ink dash" x1={fx} y1={fy - Math.sin(a) * Math.sin(a) * fs} x2={fx - Math.cos(a) * fs} y2={fy - Math.sin(a) * fs} strokeWidth={1.5} />
            <text className="strong" x={fx + 6} y={fy - (Math.sin(a) ** 2 * fs) / 2}>F·sin α</text>
            <text className="acc" x={fx - Math.cos(a) * fs} y={fy - Math.sin(a) * fs - 8} textAnchor="middle">F</text>
            <text className="faint" x={fx + bx * 66 + 4} y={fy + by * 66}>blade</text>
          </>);
        }}
      </Figure>
      <div className="bm-two">
        <Chart title="Usable blade angle against glide speed" x={[0, 12]} y={[0, 90]} xLabel="glide speed, m/s" yLabel="blade angle α, °" ariaLabel="Blade angle against glide speed" caption="At a standstill the blade can be square to the direction of travel; the faster the glide, the more nearly it must point along it.">
          {({ x, y }) => (<><path className="series" d={linePath(sample((v) => pushOff(v, vp).alphaDeg, 0, 12).map((q) => ({ x: x(q.x), y: y(q.y) })))} /><circle className="dot" cx={x(vg)} cy={y(po.alphaDeg)} r={4} /></>)}
        </Chart>
        <Chart title="Forward force and power against glide speed" x={[0, 12]} y={[0, niceMax(Math.max(F, F * vp))]} xLabel="glide speed, m/s" yLabel="N · W" ariaLabel="Forward force falling and forward power saturating as glide speed rises"
          caption={<><Legend items={[{ kind: 'line', label: 'forward force F·sin α, N' }, { kind: 'inkdash', label: 'forward power, W' }]} /> Power tends to F·v_push = {nf(F * vp, 0)} W: the leg, not the glide, sets the ceiling.</>}>
          {({ x, y }) => (<>
            <path className="series ink dash thin" d={linePath(sample((v) => pushPower(F, v, vp), 0, 12).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
            <path className="series" d={linePath(sample((v) => forwardForce(F, pushOff(v, vp).alphaDeg), 0, 12).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
            <circle className="dot" cx={x(vg)} cy={y(F * po.forwardFraction)} r={4} />
          </>)}
        </Chart>
      </div>
    </>;
    instruments = <Group title="The push">
      <Param label="Glide speed" k="vGlide" p={p} set={set} min={0} max={12} step={0.1} unit="m/s" assumed={false} hint={<>{nf(kmh(vg), 0)} km/h</>} />
      <Param label="Sideways speed of leg extension" k="vPush" p={p} set={set} min={0.5} max={5} step={0.1} unit="m/s" hint="how fast the skate can be driven away from the body" />
      <Param label="Push force on the blade" k="F" p={p} set={set} min={100} max={1500} step={10} unit="N" hint="horizontal part, perpendicular to the blade" />
      <Param label="Length of leg extension" k="reach" p={p} set={set} min={0.2} max={1} step={0.05} unit="m" />
    </Group>;
    results = <>
      <Stat label="Blade angle" value={nf(po.alphaDeg, 1)} unit="°" note="to the direction of travel" />
      <Stat label="Forward share of the push" value={nf(po.forwardFraction * 100, 0)} unit="%" note={`${nf(F * po.forwardFraction, 0)} N forward, ${nf(F * po.lateralFraction, 0)} N sideways`} />
      <Stat label="Forward power" value={nf(pushPower(F, vg, vp), 0)} unit="W" note={`ceiling F·v_push = ${nf(F * vp, 0)} W`} />
      <Stat label="One push lasts" value={nf(dur.time, 2)} unit="s" note={`${nf(dur.glide, 1)} m travelled meanwhile`} />
    </>;
  } else {
    const v = num(p, 'vBrake'), a = num(p, 'decel'), m = num(p, 'm'), b = braking(v, a);
    figure = <div className="bm-two">
      <LeanFigure title="Lean against the braking force" leanDeg={b.leanDeg} weightN={m * G} horizLabel="braking force from the ice" />
      <Chart title="Stopping distance against speed" x={[0, 12]} y={[0, niceMax(braking(12, a).distance)]} xLabel="speed before braking, m/s" yLabel="stopping distance, m" aspect={0.8} ariaLabel="Stopping distance against speed at the chosen deceleration"
        caption={`Distance grows with the square of speed.${g.goalLineX - g.blueLineX < niceMax(braking(12, a).distance) ? ` Horizontal rule: goal line to blue line, ${nf(g.goalLineX - g.blueLineX, 1)} m.` : ''}`}>
        {({ x, y }) => (<>
          {g.goalLineX - g.blueLineX < niceMax(braking(12, a).distance) ? <line className="ref" x1={x(0)} x2={x(12)} y1={y(g.goalLineX - g.blueLineX)} y2={y(g.goalLineX - g.blueLineX)} /> : null}
          <path className="series" d={linePath(sample((q) => braking(q, a).distance, 0, 12).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
          <circle className="dot" cx={x(v)} cy={y(b.distance)} r={4} />
        </>)}
      </Chart>
    </div>;
    instruments = <Group title="The stop">
      <Param label="Speed before braking" k="vBrake" p={p} set={set} min={1} max={12} step={0.1} unit="m/s" assumed={false} hint={<>{nf(kmh(v), 0)} km/h</>} />
      <Param label="Deceleration" k="decel" p={p} set={set} min={1} max={12} step={0.1} unit="m/s²" hint="constant; no verified hockey-stop value in the Library" />
      <Param label="Mass with equipment" k="m" p={p} set={set} min={30} max={120} step={1} unit="kg" />
    </Group>;
    results = <>
      <Stat label="Stopping distance" value={nf(b.distance, 1)} unit="m" note={`${nf(feet(b.distance), 0)} ft`} />
      <Stat label="Stopping time" value={nf(b.time, 2)} unit="s" note="v / a" />
      <Stat label="Lean against the stop" value={nf(b.leanDeg, 1)} unit="°" note="atan(a / g), from the vertical" />
      <Stat label="Braking force" value={nf(m * a, 0)} unit="N" note={`${nf(b.perWeight, 2)} × body weight`} />
    </>;
  }
  return (
    <ModelLayout
      def={skate} cls={part === 'accel' ? 'M' : 'K'}
      figure={figure} instruments={<>{pick}{instruments}</>} results={results} extra={extra}
      note={part === 'accel'
        ? <><b>A two-parameter description, not a measurement.</b> The curve is what a constant drive against a resistance proportional to speed would produce. Real starts are a sequence of discrete pushes; the sprint and start studies in the Library report what was actually timed.</>
        : part === 'push'
          ? <><b>A kinematic model.</b> It follows from one fact about a blade (it grips across its length and glides along it) and one assumed number, the sideways speed of leg extension. It explains <em>why</em> skaters push sideways and why acceleration fades with speed; it does not predict anyone’s stride.</>
          : <><b>Constant deceleration is an assumption.</b> How hard a skater can brake depends on edge, ice and technique; no verified value is in the Library, so the deceleration is yours to vary.</>}
      equations={part === 'accel' ? <>
        <Eq n="1" where={<>Speed from rest: top speed <V>v</V><sub>max</sub>, time constant <V>τ</V>. It solves <V>m</V> d<V>v</V>/d<V>t</V> = <V>F</V><sub>0</sub> − <V>c</V><V>v</V> with <V>v</V><sub>max</sub> = <V>F</V><sub>0</sub>/<V>c</V>, <V>τ</V> = <V>m</V>/<V>c</V>.</>}>
          <V>v</V>(<V>t</V>) = <V>v</V><sub>max</sub> (1 − e<sup>−<V>t</V>/<V>τ</V></sup>)
        </Eq>
        <Eq n="2" where="Distance is the integral of speed; split times invert it numerically. Initial acceleration is v_max / τ.">
          <V>x</V>(<V>t</V>) = <V>v</V><sub>max</sub> [<V>t</V> − <V>τ</V> (1 − e<sup>−<V>t</V>/<V>τ</V></sup>)], &nbsp; <V>a</V>(0) = <Frac n={<><V>v</V><sub>max</sub></>} d={<V>τ</V>} />
        </Eq>
      </> : part === 'push' ? <>
        <Eq n="1" where={<>The skate glides along its blade at speed <V>u</V>, the body travels at <V>v</V><sub>glide</sub>. For the skate to keep level with the body, <V>u</V> cos <V>α</V> = <V>v</V><sub>glide</sub>; the sideways separation speed <V>u</V> sin <V>α</V> is the leg’s extension speed.</>}>
          tan <V>α</V> ≈ <Frac n={<><V>v</V><sub>push</sub></>} d={<><V>v</V><sub>glide</sub></>} />
        </Eq>
        <Eq n="2" where={<>The ice pushes on the skater at right angles to the blade. Only the part along the direction of travel accelerates the skater; its power is bounded by <V>F</V><V>v</V><sub>push</sub>.</>}>
          <V>F</V><sub>forward</sub> = <V>F</V> sin <V>α</V>, &nbsp; <V>P</V> = <V>F</V> sin <V>α</V> · <V>v</V><sub>glide</sub> → <V>F</V> <V>v</V><sub>push</sub>
        </Eq>
      </> : <>
        <Eq n="1" where={<>Constant deceleration <V>a</V> from speed <V>v</V>.</>}>
          <V>d</V> = <Frac n={<><V>v</V>²</>} d={<>2<V>a</V></>} />, &nbsp; <V>t</V> = <Frac n={<V>v</V>} d={<V>a</V>} />
        </Eq>
        <Eq n="2" where="Lean from the vertical for the force from the ice to pass through the centre of mass; the same argument as in a turn.">
          tan <V>θ</V> = <Frac n={<V>a</V>} d={<V>g</V>} />, &nbsp; <V>F</V> = <V>m</V><V>a</V>
        </Eq>
      </>}
      assumptions={part === 'accel'
        ? ['Start from rest, in a straight line, with no puck and no opponent.', 'Speed rises smoothly along one exponential curve; individual strides are averaged out.', 'Top speed and time constant are independent of each other and constant.']
        : part === 'push'
          ? ['A blade transmits no force along its length and unlimited force across it.', 'The pushing skate stays level with the body; the leg extends sideways at a constant speed.', 'The push force is constant and horizontal; the body travels in a straight line.']
          : ['Deceleration is constant from first contact to standstill.', 'The skater is a rigid line; level ice.']}
      omits={part === 'accel'
        ? ['The first steps, where skaters run on their blades rather than glide (the Library’s start studies describe this).', 'Fatigue, air resistance as a separate term, and ice friction as a separate term.', 'Turning, crossovers and carrying a puck.']
        : part === 'push'
          ? ['The vertical part of the push, body lean, arm swing and the recovery of the leg.', 'Friction along the blade, and the limit of sideways grip (edge and ice).', 'How force and extension speed trade off in real muscle; here they are independent.']
          : ['The build-up of the braking force as the blades are turned, and the snow they shave.', 'One-foot versus two-foot stops, and turning out of the stop.', 'What limits the deceleration in reality: edge, ice hardness, strength.']}
    />
  );
}

export const skate: ModelDef = {
  id: 'skate', title: 'Skating: acceleration, push-off, braking', short: 'Skating', cls: 'M',
  question: 'How does speed build from a start, why does a skater push sideways, and how far does a stop take?',
  topics: ['skating', 'stride', 'starts', 'acceleration', 'blade'],
  defaults: () => ({ part: 'accel', vMax: 9, tau: 1.5, vGlide: 5, vPush: 2, F: 400, reach: 0.5, vBrake: 8, decel: 5, m: 80 }),
  summary: (p, ctx) => {
    const part = partOf(p);
    if (part === 'accel') { const m = { vMax: num(p, 'vMax'), tau: num(p, 'tau') }, sp = splits(m, marksOf(ctx).map((k) => k.at)); return `v_max ${nf(m.vMax, 1)} m/s, τ ${nf(m.tau, 2)} s → blue line ${nf(sp[0].time, 2)} s, goal line to goal line ${nf(sp[3].time, 2)} s`; }
    if (part === 'push') { const po = pushOff(num(p, 'vGlide'), num(p, 'vPush')); return `glide ${nf(num(p, 'vGlide'), 1)} m/s, leg ${nf(num(p, 'vPush'), 1)} m/s → blade angle ${nf(po.alphaDeg, 1)}°, forward share ${nf(po.forwardFraction * 100, 0)} %`; }
    const b = braking(num(p, 'vBrake'), num(p, 'decel')); return `brake from ${nf(num(p, 'vBrake'), 1)} m/s at ${nf(num(p, 'decel'), 1)} m/s² → ${nf(b.distance, 1)} m in ${nf(b.time, 2)} s, lean ${nf(b.leanDeg, 1)}°`;
  },
  View,
};
