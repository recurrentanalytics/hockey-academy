import { Segmented, Stat } from '../../../ui/index.tsx';
import { linePath } from '../../../ui/chart.tsx';
import { G } from '../engine/constants.ts';
import { collide, puckStop, shotContact } from '../engine/impulse.ts';
import { puckMass } from '../rules.ts';
import { Arrow, Chart, Eq, Figure, Frac, Group, Legend, ModelLayout, Param, PuckMassParam, V, kmh, nf, niceMax, num, sample, type Ctx, type ModelDef, type ModelProps, type Params } from '../kit.tsx';

type Part = 'shot' | 'stop' | 'collision';
const PARTS: { value: Part; label: string }[] = [{ value: 'shot', label: 'A shot' }, { value: 'stop', label: 'Stopping a puck' }, { value: 'collision', label: 'Two skaters' }];
const partOf = (p: Params): Part => (PARTS.find((x) => x.value === p.part)?.value ?? 'shot');

const calc = (p: Params, ctx: Ctx) => {
  const mass = puckMass(ctx.puck, num(p, 'mass'));
  return {
    mass,
    shot: shotContact(mass, num(p, 'v0'), num(p, 'v'), num(p, 'contact')),
    stop: puckStop(mass, num(p, 'vIn'), num(p, 'stopDist')),
    col: collide({ m1: num(p, 'm1'), m2: num(p, 'm2'), u1: num(p, 'u1'), u2: num(p, 'u2'), e: num(p, 'e') }),
  };
};

function CollisionFigure({ p, c }: { p: Params; c: ReturnType<typeof collide> }) {
  const m1 = num(p, 'm1'), m2 = num(p, 'm2'), u1 = num(p, 'u1'), u2 = num(p, 'u2');
  return (
    <Figure title="Before and after, velocities to scale" cls="M" height={() => 210}
      ariaLabel={`Two skaters on a line: before ${nf(u1, 1)} and ${nf(u2, 1)} metres per second, after ${nf(c.v1, 1)} and ${nf(c.v2, 1)}`}
      caption={<><Legend items={[{ kind: 'ink', label: 'skater 1' }, { kind: 'line', label: 'skater 2' }]} /> Disc areas are proportional to mass; arrow lengths to velocity (right is positive).</>}>
      {(w) => {
        const cx = w / 2, s = Math.min(22, (w / 2 - 70) / 10), R = (m: number) => 4 + Math.sqrt(m) * 1.9;
        const row = (y: number, label: string, a: number, b: number) => (
          <g>
            <text x={10} y={y - 34} className="strong">{label}</text>
            <line className="soft" x1={10} x2={w - 10} y1={y + R(Math.max(m1, m2))} y2={y + R(Math.max(m1, m2))} />
            <circle className="f-ink" cx={cx - 46} cy={y} r={R(m1)} /><circle className="f-acc" cx={cx + 46} cy={y} r={R(m2)} opacity={0.8} />
            <Arrow x1={cx - 46} y1={y - R(m1) - 7} x2={cx - 46 + a * s} y2={y - R(m1) - 7} className="ink" width={2.25} />
            <Arrow x1={cx + 46} y1={y - R(m2) - 7} x2={cx + 46 + b * s} y2={y - R(m2) - 7} className="acc" width={2.25} />
            <text x={cx - 46 - R(m1) - 6} y={y + 4} textAnchor="end">{nf(a, 1)} m/s</text>
            <text x={cx + 46 + R(m2) + 6} y={y + 4} className="acc">{nf(b, 1)} m/s</text>
          </g>
        );
        return <>{row(62, 'before', u1, u2)}{row(162, 'after', c.v1, c.v2)}</>;
      }}
    </Figure>
  );
}

function View({ p, set, ctx }: ModelProps) {
  const part = partOf(p), r = calc(p, ctx);
  const pick = <Group title="Case"><Segmented label="Case" value={part} options={PARTS} onChange={(v) => set({ part: v })} /></Group>;
  const dt = num(p, 'contact'), sd = num(p, 'stopDist'), tc = num(p, 'colTime');
  let figure, instruments, results;
  if (part === 'shot') {
    const peak = (Math.PI / 2) * r.shot.avgForce, yMax = niceMax(peak * 1.05);
    figure = <div className="bm-two">
      <Chart title="Force against time" x={[0, 60]} y={[0, yMax]} xLabel="time, ms" yLabel="force on the puck, N" ariaLabel="Force on the puck against time: a constant force and a half-sine pulse with the same impulse"
        caption={<><Legend items={[{ kind: 'soft', label: 'constant force' }, { kind: 'line', label: 'half-sine pulse, same area' }]} /> Both deliver {nf(r.shot.impulse, 2)} N·s. The average says nothing about the peak: here {nf(peak, 0)} N.</>}>
        {({ x, y }) => (<>
          <rect className="area" x={x(0)} y={y(r.shot.avgForce)} width={x(dt * 1000) - x(0)} height={y(0) - y(r.shot.avgForce)} />
          <path className="series" d={linePath(sample((t) => peak * Math.sin((Math.PI * t) / (dt * 1000)), 0, dt * 1000, 60).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
        </>)}
      </Chart>
      <Chart title="Average force against contact time" x={[0, 60]} y={[0, niceMax(r.shot.impulse / 0.005)]} xLabel="contact time, ms" yLabel="average force, N" ariaLabel="Average force against contact time for the chosen change of puck speed" caption="Same change of momentum: halve the contact time and the average force doubles.">
        {({ x, y }) => (<>
          <path className="series" d={linePath(sample((t) => r.shot.impulse / (t / 1000), 5, 60).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
          <circle className="dot" cx={x(dt * 1000)} cy={y(Math.min(r.shot.avgForce, niceMax(r.shot.impulse / 0.005)))} r={4} />
        </>)}
      </Chart>
    </div>;
    instruments = <>
      <Group title="The shot">
        <Param label="Puck speed after contact" k="v" p={p} set={set} min={5} max={50} step={0.5} unit="m/s" hint={<>{nf(kmh(num(p, 'v')), 0)} km/h</>} />
        <Param label="Puck speed before contact" k="v0" p={p} set={set} min={0} max={20} step={0.5} unit="m/s" assumed={false} />
        <Param label="Blade–puck contact time" k="contact" p={p} set={set} min={5} max={60} step={1} unit="ms" scale={1000} hint="see the measured contact times below" />
      </Group>
      <Group title="The puck (rulebook)"><PuckMassParam p={p} set={set} ctx={ctx} /></Group>
    </>;
    results = <>
      <Stat label="Average force" value={nf(r.shot.avgForce, 0)} unit="N" note={`${nf(r.shot.avgForce / (r.mass * G), 0)} × the puck’s weight`} />
      <Stat label="Impulse" value={nf(r.shot.impulse, 2)} unit="N·s" note="m·Δv" />
      <Stat label="Puck travel in contact" value={nf(r.shot.contactDistance * 100, 0)} unit="cm" note="if the force is constant" />
      <Stat label="Average power" value={nf(r.shot.avgPower / 1000, 2)} unit="kW" note={`${nf(r.shot.energy, 1)} J in ${nf(dt * 1000, 0)} ms`} />
    </>;
  } else if (part === 'stop') {
    const yMax = niceMax(r.stop.energy / 0.02);
    figure = <Chart title="Average force against stopping distance" x={[0, 30]} y={[0, yMax]} xLabel="stopping distance, cm" yLabel="average force, N" aspect={0.42} ariaLabel="Average stopping force against the distance over which the puck is brought to rest"
      caption="The kinetic energy is fixed by the shot; the distance over which the glove or pad gives decides the force. Doubling the give halves the force.">
      {({ x, y }) => (<>
        <rect className="area" x={x(0)} y={y(Math.min(r.stop.avgForce, yMax))} width={x(sd * 100) - x(0)} height={y(0) - y(Math.min(r.stop.avgForce, yMax))} />
        <path className="series" d={linePath(sample((s) => r.stop.energy / (s / 100), 2, 30).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
        <circle className="dot" cx={x(sd * 100)} cy={y(Math.min(r.stop.avgForce, yMax))} r={4} />
        <text className="strong" x={x(sd * 100) + 8} y={y(Math.min(r.stop.avgForce, yMax)) - 6}>area = {nf(r.stop.energy, 1)} J</text>
      </>)}
    </Chart>;
    instruments = <>
      <Group title="The puck">
        <Param label="Puck speed on arrival" k="vIn" p={p} set={set} min={5} max={50} step={0.5} unit="m/s" hint={<>{nf(kmh(num(p, 'vIn')), 0)} km/h</>} />
        <Param label="Stopping distance" k="stopDist" p={p} set={set} min={0.5} max={30} step={0.5} unit="cm" scale={100} hint="how far glove, pad or body gives" />
        <PuckMassParam p={p} set={set} ctx={ctx} />
      </Group>
    </>;
    results = <>
      <Stat label="Average force" value={nf(r.stop.avgForce, 0)} unit="N" note="½·m·v² / s" />
      <Stat label="Stopping time" value={nf(r.stop.time * 1000, 1)} unit="ms" note="2·s / v, constant deceleration" />
      <Stat label="Impulse absorbed" value={nf(r.stop.impulse, 2)} unit="N·s" note="m·v, however it is stopped" />
      <Stat label="Energy absorbed" value={nf(r.stop.energy, 1)} unit="J" />
    </>;
  } else {
    const c = r.col, eMax = niceMax(c.energyBefore);
    figure = <>
      <CollisionFigure p={p} c={c} />
      <Figure title="Kinetic energy account, to scale" height={() => 112} ariaLabel={`Kinetic energy before ${nf(c.energyBefore, 0)} joules, after ${nf(c.energyAfter, 0)}, lost ${nf(c.energyLost, 0)}`}
        caption={<><Legend items={[{ kind: 'ink', label: 'skater 1' }, { kind: 'fill', label: 'skater 2' }, { kind: 'soft', label: 'left the motion (deformation, heat, sound)' }]} /> Momentum is {nf(c.momentumBefore, 0)} kg·m/s before and {nf(c.momentumAfter, 0)} kg·m/s after.</>}>
        {(w) => {
          const left = 58, X = (e: number) => left + (e * (w - left - 60)) / eMax;
          const ke = (m: number, v: number) => 0.5 * m * v * v;
          const bar = (y: number, label: string, a: number, b: number, lost: number) => (<g>
            <text x={left - 8} y={y + 15} textAnchor="end" className="strong">{label}</text>
            <rect className="f-ink" x={X(0)} y={y} width={X(a) - X(0)} height={22} />
            <rect className="f-acc" opacity={0.75} x={X(a)} y={y} width={X(a + b) - X(a)} height={22} />
            {lost > 0 ? <><rect className="f-accsoft" x={X(a + b)} y={y} width={X(a + b + lost) - X(a + b)} height={22} /><rect className="soft" x={X(a + b)} y={y} width={X(a + b + lost) - X(a + b)} height={22} /></> : null}
            <text x={X(a + b + lost) + 6} y={y + 15}>{nf(a + b, 0)} J</text>
          </g>);
          return <>{bar(18, 'before', ke(num(p, 'm1'), num(p, 'u1')), ke(num(p, 'm2'), num(p, 'u2')), 0)}{bar(62, 'after', ke(num(p, 'm1'), c.v1), ke(num(p, 'm2'), c.v2), c.energyLost)}</>;
        }}
      </Figure>
    </>;
    instruments = <>
      <Group title="Skater 1">
        <Param label="Mass" k="m1" p={p} set={set} min={40} max={130} step={1} unit="kg" />
        <Param label="Velocity before" k="u1" p={p} set={set} min={-10} max={10} step={0.1} unit="m/s" assumed={false} />
      </Group>
      <Group title="Skater 2">
        <Param label="Mass" k="m2" p={p} set={set} min={40} max={130} step={1} unit="kg" />
        <Param label="Velocity before" k="u2" p={p} set={set} min={-10} max={10} step={0.1} unit="m/s" assumed={false} />
      </Group>
      <Group title="The contact">
        <Param label="Coefficient of restitution" k="e" p={p} set={set} min={0} max={1} step={0.01} hint="0: they move on together · 1: perfectly elastic" />
        <Param label="Duration of contact" k="colTime" p={p} set={set} min={20} max={500} step={10} unit="ms" scale={1000} />
      </Group>
    </>;
    results = c.approaching ? <>
      <Stat label="Skater 1 after" value={nf(c.v1, 2)} unit="m/s" note={`Δv ${nf(c.dv1, 2)} m/s`} />
      <Stat label="Skater 2 after" value={nf(c.v2, 2)} unit="m/s" note={`Δv ${nf(c.dv2, 2)} m/s`} />
      <Stat label="Impulse on each" value={nf(c.impulse, 0)} unit="N·s" note="equal and opposite" />
      <Stat label="Average force" value={nf(c.impulse / tc, 0)} unit="N" note={`over ${nf(tc * 1000, 0)} ms · ${nf(c.impulse / tc / (num(p, 'm1') * G), 1)} × weight of skater 1`} />
      <Stat label="Energy leaving the motion" value={nf(c.energyLost, 0)} unit="J" note={`${nf((c.energyLost / Math.max(c.energyBefore, 1e-9)) * 100, 0)} % of the kinetic energy`} />
    </> : <Stat label="No collision" value="—" note="skater 1 is not closing on skater 2: set velocity 1 greater than velocity 2" />;
  }
  return (
    <ModelLayout
      def={impulse} cls="K"
      figure={figure} instruments={<>{pick}{instruments}</>} results={results}
      note={<><b>Bookkeeping from Newton’s laws, not a measurement.</b> Impulse and momentum fix the <em>average</em> force once a contact time or stopping distance is assumed; they say nothing about the peak force, where on the body it acts, or injury. The restitution of two colliding skaters is an assumption with no verified value in the Library.</>}
      equations={<>
        <Eq n="1" where={<>Impulse–momentum: the time-average force <V>F̄</V> over a contact of duration Δ<V>t</V> changes the velocity of a mass <V>m</V> by Δ<V>v</V>.</>}>
          <V>F̄</V> Δ<V>t</V> = <V>m</V> Δ<V>v</V>
        </Eq>
        <Eq n="2" where={<>Work–energy for stopping over a distance <V>s</V>: the same puck stopped over twice the distance needs half the force.</>}>
          <V>F̄</V> <V>s</V> = <Frac n="1" d="2" /> <V>m</V> <V>v</V>², &nbsp; Δ<V>t</V> = <Frac n={<>2<V>s</V></>} d={<V>v</V>} />
        </Eq>
        <Eq n="3" where={<>Collision on a line, restitution <V>e</V>: momentum is conserved, the closing speed is reversed and reduced by <V>e</V>. The energy that leaves the motion depends on the reduced mass <V>μ</V> = <V>m</V><sub>1</sub><V>m</V><sub>2</sub>/(<V>m</V><sub>1</sub>+<V>m</V><sub>2</sub>).</>}>
          <V>m</V><sub>1</sub><V>u</V><sub>1</sub> + <V>m</V><sub>2</sub><V>u</V><sub>2</sub> = <V>m</V><sub>1</sub><V>v</V><sub>1</sub> + <V>m</V><sub>2</sub><V>v</V><sub>2</sub>, &nbsp; <V>v</V><sub>2</sub> − <V>v</V><sub>1</sub> = <V>e</V> (<V>u</V><sub>1</sub> − <V>u</V><sub>2</sub>), &nbsp; Δ<V>E</V> = <Frac n="1" d="2" /> <V>μ</V> (1 − <V>e</V>²)(<V>u</V><sub>1</sub> − <V>u</V><sub>2</sub>)²
        </Eq>
      </>}
      assumptions={['Bodies are point masses moving along one line; no rotation.', 'The force is summarised by its average over the contact; where a shape is drawn it is illustrative.', 'During a collision no outside horizontal force acts: skates glide freely, nobody pushes or holds.']}
      omits={['Peak forces and their distribution over the body or equipment; padding and tissue behaviour.', 'Oblique contact, boards, falling, and deliberate bracing or pushing through a check.', 'The stick and the swing behind the shot (see the stick model); the rebound of a puck that is not caught.', 'Any statement about injury risk: that needs measurement, not this account.']}
    />
  );
}

export const impulse: ModelDef = {
  id: 'impulse', title: 'Impulse and momentum', short: 'Impulse', cls: 'K',
  question: 'What average force does it take to launch a puck, to stop one, or to change a skater’s velocity in a collision?',
  topics: ['shooting', 'slap-shot', 'stick'],
  defaults: (ctx) => ({ part: 'shot', v: 30, v0: 0, contact: 0.03, vIn: 30, stopDist: 0.05, m1: 90, m2: 80, u1: 6, u2: -3, e: 0.2, colTime: 0.1, mass: puckMass(ctx.puck) }),
  summary: (p, ctx) => {
    const r = calc(p, ctx), part = partOf(p);
    if (part === 'shot') return `shot ${nf(num(p, 'v0'), 1)} → ${nf(num(p, 'v'), 1)} m/s in ${nf(num(p, 'contact') * 1000, 0)} ms → average ${nf(r.shot.avgForce, 0)} N, impulse ${nf(r.shot.impulse, 2)} N·s`;
    if (part === 'stop') return `stop ${nf(num(p, 'vIn'), 1)} m/s over ${nf(num(p, 'stopDist') * 100, 1)} cm → average ${nf(r.stop.avgForce, 0)} N in ${nf(r.stop.time * 1000, 1)} ms`;
    return `collision ${nf(num(p, 'm1'), 0)} kg at ${nf(num(p, 'u1'), 1)} m/s, ${nf(num(p, 'm2'), 0)} kg at ${nf(num(p, 'u2'), 1)} m/s, e ${nf(num(p, 'e'), 2)} → ${nf(r.col.v1, 2)} and ${nf(r.col.v2, 2)} m/s, ${nf(r.col.energyLost, 0)} J lost`;
  },
  View,
};
