import { Stat } from '../../../ui/index.tsx';
import { linePath } from '../../../ui/chart.tsx';
import { Rink, RinkLabel } from '../../../rink/Rink.tsx';
import { boardsPath } from '../../../rink/geometry.ts';
import { G } from '../engine/constants.ts';
import { centripetalForce, horizontalPerWeight, leanAngleDeg, loadFactor, maxSpeed, minRadius, turnTime } from '../engine/turn.ts';
import { Chart, Eq, Frac, Group, Legend, ModelLayout, Param, V, kmh, nf, num, sample, useClipId, type ModelDef, type ModelProps, type Params } from '../kit.tsx';
import { LeanFigure } from './Lean.tsx';

const calc = (p: Params) => {
  const v = num(p, 'v'), r = num(p, 'r'), m = num(p, 'm'), lim = num(p, 'maxLean');
  return { v, r, m, lim, lean: leanAngleDeg(v, r), F: centripetalForce(m, v, r), ratio: horizontalPerWeight(v, r), load: loadFactor(v, r), rMin: minRadius(v, lim), vMax: maxSpeed(r, lim) };
};

function View({ p, set, ctx }: ModelProps) {
  const c = calc(p), g = ctx.rink, clip = useClipId();
  const over = c.lean > c.lim;
  return (
    <ModelLayout
      def={turn} cls="K"
      figure={<>
        <div className="bm-two">
          <LeanFigure title="Lean and forces, seen from behind" leanDeg={c.lean} limitDeg={c.lim} weightN={c.m * G} horizLabel="centripetal force from the ice" />
          <figure className="bm-fig">
            <div className="bm-fig-title"><span className="label">The turn on the rink, to scale</span></div>
            <Rink standard={ctx.standard} view="right-zone" ariaLabel={`End zone, top-down, with a turn of radius ${nf(c.r, 1)} metres centred on a face-off spot`}>
              <defs><clipPath id={clip}><path d={boardsPath(g)} /></clipPath></defs>
              <g clipPath={`url(#${clip})`}>
                <circle className="o-acc" cx={g.endSpot.x} cy={g.endSpot.y} r={c.r} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
                <circle className="o-ink" cx={g.endSpot.x} cy={g.endSpot.y} r={c.rMin} strokeWidth={1.5} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
              </g>
              <RinkLabel x={g.endSpot.x} y={g.endSpot.y - 1.2} size={1} className="o-label">r = {nf(c.r, 1)} m</RinkLabel>
            </Rink>
            <figcaption><Legend items={[{ kind: 'line', label: 'the turn' }, { kind: 'inkdash', label: `tightest turn at ${nf(c.lim, 0)}° lean` }]} /> Centred on an end-zone face-off spot; the painted circle has radius {nf(g.circleRadius, 2)} m (rulebook).</figcaption>
          </figure>
        </div>
        <Chart title="Lean against speed at this radius" x={[0, 12]} y={[0, 90]} xLabel="speed, m/s" yLabel="lean from vertical, °" aspect={0.4}
          ariaLabel="Lean angle against speed for the chosen radius" caption="The dotted line is the assumed maximum lean; where the curve crosses it is the highest speed this radius allows.">
          {({ x, y }) => (
            <>
              <line className="ref" x1={x(0)} x2={x(12)} y1={y(c.lim)} y2={y(c.lim)} />
              <path className="series" d={linePath(sample((v) => leanAngleDeg(v, c.r), 0, 12).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
              <circle className="dot" cx={x(c.v)} cy={y(c.lean)} r={4} />
            </>
          )}
        </Chart>
      </>}
      instruments={<>
        <Group title="The turn">
          <Param label="Speed" k="v" p={p} set={set} min={1} max={12} step={0.1} unit="m/s" hint={<>{nf(kmh(c.v), 0)} km/h</>} />
          <Param label="Radius of the turn" k="r" p={p} set={set} min={1} max={15} step={0.1} unit="m" assumed={false} hint={`face-off circle: ${nf(g.circleRadius, 2)} m`} />
        </Group>
        <Group title="The skater">
          <Param label="Mass with equipment" k="m" p={p} set={set} min={30} max={120} step={1} unit="kg" />
          <Param label="Greatest lean that can be held" k="maxLean" p={p} set={set} min={10} max={70} step={1} unit="°" hint="set by edge grip and strength; not a measured value" />
        </Group>
      </>}
      results={<>
        <Stat label="Lean from vertical" value={nf(c.lean, 1)} unit="°" note={<span className="bm-verdict">{over ? 'beyond the assumed maximum' : 'within the assumed maximum'}</span>} />
        <Stat label="Centripetal force" value={nf(c.F, 0)} unit="N" note={`${nf(c.ratio, 2)} × body weight, sideways from the ice`} />
        <Stat label="Load along the body" value={nf(c.load, 2)} unit="× weight" note="1 / cos θ: what the leg must carry" />
        <Stat label="Tightest radius" value={nf(c.rMin, 1)} unit="m" note={`at ${nf(c.v, 1)} m/s and ${nf(c.lim, 0)}° lean`} />
        <Stat label="Highest speed" value={nf(c.vMax, 1)} unit="m/s" note={`on this radius at ${nf(c.lim, 0)}° lean`} />
        <Stat label="Half circle takes" value={nf(turnTime(c.v, c.r, 180), 2)} unit="s" note="π·r / v" />
      </>}
      note={<><b>A causal argument from mechanics, not a measurement.</b> The lean follows from Newton’s laws for a rigid line in a steady circle; the mass cancels out of the angle. Whether a blade can actually supply {nf(c.ratio, 2)} × body weight sideways is a question about steel, edge and ice that this model does not answer.</>}
      equations={<>
        <Eq n="1" where={<>Torque balance about the blade: the resultant of weight <V>m</V><V>g</V> and the centripetal requirement <V>m</V><V>v</V>²/<V>r</V> must pass along the body. <V>θ</V> is measured from the vertical.</>}>
          tan <V>θ</V> = <Frac n={<><V>v</V>²</>} d={<><V>r</V> <V>g</V></>} />
        </Eq>
        <Eq n="2" where="Horizontal force the ice must supply, its ratio to body weight, and the load along the leaning body.">
          <V>F</V> = <Frac n={<><V>m</V> <V>v</V>²</>} d={<V>r</V>} />, &nbsp; <Frac n={<V>F</V>} d={<><V>m</V><V>g</V></>} /> = tan <V>θ</V>, &nbsp; <V>R</V> = <Frac n={<><V>m</V><V>g</V></>} d={<>cos <V>θ</V></>} />
        </Eq>
        <Eq n="3" where="Inverting (1) for a greatest lean: the radius grows with the square of the speed.">
          <V>r</V><sub>min</sub> = <Frac n={<><V>v</V>²</>} d={<><V>g</V> tan <V>θ</V><sub>max</sub></>} />
        </Eq>
      </>}
      assumptions={['The skater is a rigid line from the blade’s contact to the centre of mass.', 'Steady turn: constant speed, constant radius, level ice.', 'The blade supplies whatever sideways force is required, up to the assumed maximum lean.']}
      omits={['The body is jointed: hips and knees angulate, so the trunk can be more upright than the line through the centre of mass.', 'Crossovers, two-foot versus one-foot turns, and speed lost or gained in the turn.', 'What limits the lean in reality: edge hold, blade hollow and profile, ice condition, strength. No verified limit is in the Library.']}
    />
  );
}

export const turn: ModelDef = {
  id: 'turn', title: 'Lean angle in a turn', short: 'Turn', cls: 'K',
  question: 'How far must a skater lean to hold a turn, and how hard must the ice push sideways?',
  topics: ['skating', 'blade', 'ice-friction'],
  defaults: (ctx) => ({ v: 7, r: Number(ctx.rink.circleRadius.toFixed(1)), m: 80, maxLean: 45 }),
  summary: (p) => { const c = calc(p); return `v ${nf(c.v, 1)} m/s, r ${nf(c.r, 1)} m, m ${nf(c.m, 0)} kg → lean ${nf(c.lean, 1)}°, ${nf(c.F, 0)} N (${nf(c.ratio, 2)} × weight), r_min ${nf(c.rMin, 1)} m at ${nf(c.lim, 0)}°`; },
  View,
};
