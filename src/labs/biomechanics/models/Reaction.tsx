import { useMemo, useRef } from 'react';
import { Stat } from '../../../ui/index.tsx';
import { linePath, ticks } from '../../../ui/chart.tsx';
import { Rink, RinkLabel } from '../../../rink/Rink.tsx';
import { boardsPath, clampToRink, type Pt } from '../../../rink/geometry.ts';
import { toDeg, toRad } from '../engine/constants.ts';
import { reactionBudget } from '../engine/reaction.ts';
import {
  Chart, Eq, Figure, Frac, Group, Legend, ModelLayout, Param, Sqrt, V,
  feet, kmh, nf, niceMax, num, useClipId, type Ctx, type ModelDef, type ModelProps, type Params,
} from '../kit.tsx';

function compute(p: Params) {
  const inp = { distance: num(p, 'distance'), speed: num(p, 'speed'), reactionTime: num(p, 'reaction'), lateral: num(p, 'lateral'), accel: num(p, 'accel') };
  return { inp, r: reactionBudget(inp) };
}
const maxDistance = (ctx: Ctx) => Math.floor(ctx.rink.goalLineX - 1);

function RinkView({ p, set, ctx, threshold }: ModelProps & { threshold: number }) {
  const clip = useClipId();
  const g = ctx.rink;
  const dragging = useRef(false);
  const d = num(p, 'distance'), b = toRad(num(p, 'bearing'));
  const goal: Pt = { x: g.goalLineX, y: 0 };
  const puck: Pt = { x: goal.x - d * Math.cos(b), y: d * Math.sin(b) };
  const move = (q: Pt) => {
    const c = clampToRink(g, { x: Math.min(q.x, goal.x - 0.5), y: q.y }, 0.3);
    const dist = Math.min(maxDistance(ctx), Math.max(1, Math.hypot(goal.x - c.x, c.y)));
    set({ distance: Math.round(dist * 10) / 10, bearing: Math.round(toDeg(Math.atan2(c.y, goal.x - c.x))) });
  };
  return (
    <figure className="bm-fig">
      <div className="bm-fig-title"><span className="label">Where the shot is released, to scale</span></div>
      <Rink
        standard={ctx.standard} view="right" className="bm-drag" ariaLabel={`Half rink, top-down: release point ${nf(d, 1)} metres from the goal; inside ${nf(threshold, 1)} metres the puck arrives before the response is complete`}
        onPointerDown={(q, e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(q); }}
        onPointerMove={(q) => { if (dragging.current) move(q); }}
        onPointerUp={() => { dragging.current = false; }}
      >
        <defs><clipPath id={clip}><path d={boardsPath(g)} /></clipPath></defs>
        <g clipPath={`url(#${clip})`}>
          <circle className="o-fill" cx={goal.x} cy={0} r={threshold} />
          <circle className="o-acc" cx={goal.x} cy={0} r={threshold} strokeWidth={1.75} strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
        </g>
        <line className="o-ink" x1={puck.x} y1={puck.y} x2={goal.x} y2={0} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        <circle className="o-puck" cx={puck.x} cy={puck.y} r={0.45} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        <RinkLabel x={puck.x - 0.9} y={puck.y + (puck.y > 0 ? 1.5 : -1.5)} size={1.05} anchor="end" className="o-label">{nf(d, 1)} m</RinkLabel>
        {threshold > 2 && threshold < g.goalLineX ? <RinkLabel x={goal.x - threshold * Math.cos(0.9)} y={-threshold * Math.sin(0.9) - 0.9} size={0.95} className="o-label">{nf(threshold, 1)} m</RinkLabel> : null}
      </Rink>
      <figcaption>
        <Legend items={[{ kind: 'dash', label: 'threshold distance' }, { kind: 'ink', label: 'line of the shot' }]} /> Drag the puck.
        Inside the shaded region a shot at this speed reaches the goal line before reaction plus movement can be completed: the response would have to begin before the release.
      </figcaption>
    </figure>
  );
}

function View({ p, set, ctx }: ModelProps) {
  const { inp, r } = useMemo(() => compute(p), [p]);
  const ok = r.margin >= 0;
  const tMaxMs = niceMax(Math.max(r.flightTime, r.budget) * 1000 * 1.08);
  const dMax = maxDistance(ctx);
  return (
    <ModelLayout
      def={reaction}
      figure={<>
        <Figure
          title="The time budget, drawn to scale" cls="M" height={() => 150}
          ariaLabel={`Timeline in milliseconds: puck flight ${nf(r.flightTime * 1000, 0)}, reaction ${nf(inp.reactionTime * 1000, 0)} plus movement ${nf(r.moveTime * 1000, 0)}`}
          caption={<><Legend items={[{ kind: 'ink', label: 'puck in flight' }, { kind: 'soft', label: 'reaction time' }, { kind: 'fill', label: 'movement' }]} /> Both rows start at the release. {ok ? `The response is complete ${nf(r.margin * 1000, 0)} ms before the puck arrives.` : `The puck arrives ${nf(-r.margin * 1000, 0)} ms before the response is complete.`}</>}
        >
          {(w) => {
            const left = 74, right = 16, X = (ms: number) => left + (ms * (w - left - right)) / tMaxMs;
            const xt = ticks(0, tMaxMs, w < 420 ? 4 : 8);
            const tf = r.flightTime * 1000, tr = inp.reactionTime * 1000, tb = r.budget * 1000;
            return (
              <>
                {xt.map((t) => <g key={t}><line className="soft" x1={X(t)} x2={X(t)} y1={18} y2={112} strokeDasharray="2 3" /><text x={X(t)} y={127} textAnchor="middle">{t}</text></g>)}
                <text x={w - right} y={144} textAnchor="end" className="faint">time after release, ms</text>
                <text x={left - 8} y={45} textAnchor="end" className="strong">puck</text>
                <rect className="f-ink" x={X(0)} y={30} width={X(tf) - X(0)} height={22} />
                <text x={X(tf) + 6} y={45} className="strong">{nf(tf, 0)} ms</text>
                <text x={left - 8} y={87} textAnchor="end" className="strong">response</text>
                <rect className="f-accsoft" x={X(0)} y={72} width={X(tr) - X(0)} height={22} />
                <rect className="soft" x={X(0)} y={72} width={X(tr) - X(0)} height={22} />
                <rect className="f-acc" x={X(tr)} y={72} width={Math.max(0, X(tb) - X(tr))} height={22} opacity={0.75} />
                <text x={X(tb) + 6} y={87} className="acc">{nf(tb, 0)} ms</text>
                <line className="ink" x1={X(tf)} x2={X(tf)} y1={20} y2={112} strokeWidth={1.5} strokeDasharray="4 3" />
                <text x={X(tf)} y={14} textAnchor={X(tf) > w - 60 ? 'end' : 'middle'} className="strong">arrival</text>
              </>
            );
          }}
        </Figure>
        <div className="bm-two">
          <RinkView p={p} set={set} ctx={ctx} threshold={r.thresholdDistance} />
          <Chart
            title="Flight time against distance" x={[0, dMax]} y={[0, niceMax(Math.max(dMax / inp.speed, r.budget) * 1000 * 1.05)]} xLabel="distance of release, m" yLabel="time, ms" aspect={0.72}
            ariaLabel="Flight time against distance of release, with the fixed response budget as a horizontal line"
            caption={<><Legend items={[{ kind: 'line', label: 'flight time d / v' }, { kind: 'inkdash', label: 'reaction + movement' }]} /> The lines cross at the threshold distance.</>}
          >
            {({ x, y }) => (
              <>
                <path className="series ink dash thin" d={linePath([{ x: x(0), y: y(r.budget * 1000) }, { x: x(dMax), y: y(r.budget * 1000) }])} />
                <path className="series" d={linePath([{ x: x(0), y: y(0) }, { x: x(dMax), y: y((dMax / inp.speed) * 1000) }])} />
                {r.thresholdDistance <= dMax ? <><line className="ref" x1={x(r.thresholdDistance)} x2={x(r.thresholdDistance)} y1={y(0)} y2={y(r.budget * 1000)} /><text className="strong" x={x(r.thresholdDistance) + 5} y={y(0) - 6}>{nf(r.thresholdDistance, 1)} m</text></> : null}
                <circle className="dot" cx={x(inp.distance)} cy={y(r.flightTime * 1000)} r={4} />
              </>
            )}
          </Chart>
        </div>
      </>}
      instruments={<>
        <Group title="The shot">
          <Param label="Distance of release from the goal line" k="distance" p={p} set={set} min={1} max={dMax} step={0.1} unit="m" assumed={false} hint={<>{nf(feet(inp.distance), 0)} ft · or drag the puck on the rink</>} />
          <Param label="Puck speed" k="speed" p={p} set={set} min={5} max={50} step={0.5} unit="m/s" hint={<>{nf(kmh(inp.speed), 0)} km/h, taken constant over the flight</>} />
        </Group>
        <Group title="The response">
          <Param label="Visual reaction time" k="reaction" p={p} set={set} min={50} max={500} step={5} unit="ms" scale={1000} hint="release → first movement; no hockey-specific value verified" />
          <Param label="Lateral distance to cover" k="lateral" p={p} set={set} min={0} max={1.5} step={0.01} unit="m" assumed={false} hint={`half the goal width is ${nf(ctx.rink.goalWidth / 2, 2)} m`} />
          <Param label="Acceleration of the movement" k="accel" p={p} set={set} min={2} max={80} step={1} unit="m/s²" hint="constant, from rest; a limb can be far quicker than the whole body" />
        </Group>
      </>}
      results={<>
        <Stat label="Flight time" value={nf(r.flightTime * 1000, 0)} unit="ms" note="d / v" />
        <Stat label="Reaction + movement" value={nf(r.budget * 1000, 0)} unit="ms" note={`${nf(inp.reactionTime * 1000, 0)} + ${nf(r.moveTime * 1000, 0)} ms`} />
        <Stat label="Margin" value={`${r.margin >= 0 ? '+' : ''}${nf(r.margin * 1000, 0)}`} unit="ms" note={<span className="bm-verdict">{ok ? 'time to spare' : 'not enough time after release'}</span>} />
        <Stat label="Threshold distance" value={nf(r.thresholdDistance, 1)} unit="m" note={`${nf(feet(r.thresholdDistance), 0)} ft · inside it the response must start before release`} />
        <Stat label="Reachable after reacting" value={nf(r.reachable, 2)} unit="m" note="lateral distance covered when the puck arrives" />
        <Stat label="Fastest answerable shot" value={nf(r.maxSpeed, 1)} unit="m/s" note={`from ${nf(inp.distance, 1)} m · ${nf(kmh(r.maxSpeed), 0)} km/h`} />
      </>}
      note={<>
        <b>A model of time budgets, not of goaltender perception.</b> It compares two durations and nothing more. Real goaltenders read the
        shooter before the release, position themselves so that little movement is needed, and are not well described by a single
        reaction time; the gaze studies in the Library concern exactly what happens <em>before</em> the release. A negative margin
        therefore does not mean “a goal”, it means “this save cannot be made by reacting to the release alone”.
      </>}
      equations={<>
        <Eq n="1" where={<>Flight time of a puck released at distance <V>d</V> with constant speed <V>v</V>.</>}>
          <V>t</V><sub>flight</sub> = <Frac n={<V>d</V>} d={<V>v</V>} />
        </Eq>
        <Eq n="2" where={<>Response time: a reaction time <V>t</V><sub>r</sub> during which nothing moves, then a movement over lateral distance <V>s</V> from rest at constant acceleration <V>a</V> (from <V>s</V> = ½<V>a</V><V>t</V>²).</>}>
          <V>t</V><sub>budget</sub> = <V>t</V><sub>r</sub> + <Sqrt>2<V>s</V> / <V>a</V></Sqrt>, &nbsp; margin = <V>t</V><sub>flight</sub> − <V>t</V><sub>budget</sub>
        </Eq>
        <Eq n="3" where={<>Setting the margin to zero gives the threshold distance; and the lateral distance that can be covered in the time left after reacting.</>}>
          <V>d</V>* = <V>v</V> · (<V>t</V><sub>r</sub> + <Sqrt>2<V>s</V> / <V>a</V></Sqrt>), &nbsp; <V>s</V><sub>reach</sub> = <Frac n="1" d="2" /> <V>a</V> (<V>t</V><sub>flight</sub> − <V>t</V><sub>r</sub>)²
        </Eq>
      </>}
      assumptions={[
        'The puck travels in a straight line at constant speed from release to the goal line.',
        'Nothing happens before the release: the response begins only when the puck leaves the blade, after a fixed reaction time.',
        'The movement starts from rest and has constant acceleration for its whole duration (no top speed, no deceleration at the end).',
        'One lateral distance has to be covered; depth, height and the size of the body or equipment are not modelled.',
      ]}
      omits={[
        'Anticipation: reading the shooter’s body, stick and puck position before release, which shifts the start of the response earlier.',
        'Positioning and angle play, which reduce the distance that has to be covered in the first place (see the Goaltending Geometry laboratory).',
        'Loss of puck speed in flight (see the flight model) and the travel from the goal line to the body.',
        'Screens, deflections and passes that change the release point after the response has begun.',
        'Variability: reaction and movement times differ between people, situations and repetitions.',
      ]}
    />
  );
}

export const reaction: ModelDef = {
  id: 'reaction', title: 'The reaction budget', short: 'Reaction', cls: 'M',
  question: 'From how close does a shot arrive before a response that starts at the release can be completed?',
  topics: ['goaltending', 'gaze', 'shooting', 'slap-shot', 'wrist-shot'],
  defaults: () => ({ distance: 10, bearing: 0, speed: 30, reaction: 0.2, lateral: 0.5, accel: 20 }),
  summary: (p) => {
    const { inp, r } = compute(p);
    return `${nf(inp.distance, 1)} m at ${nf(inp.speed, 1)} m/s, reaction ${nf(inp.reactionTime * 1000, 0)} ms, ${nf(inp.lateral, 2)} m at ${nf(inp.accel, 0)} m/s² → flight ${nf(r.flightTime * 1000, 0)} ms, budget ${nf(r.budget * 1000, 0)} ms, margin ${nf(r.margin * 1000, 0)} ms, threshold ${nf(r.thresholdDistance, 1)} m`;
  },
  View,
};
