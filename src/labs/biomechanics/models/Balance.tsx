import { Stat } from '../../../ui/index.tsx';
import { linePath } from '../../../ui/chart.tsx';
import { G } from '../engine/constants.ts';
import { stance } from '../engine/balance.ts';
import { Arrow, Chart, Eq, Figure, Frac, Group, Legend, ModelLayout, Param, V, nf, niceMax, num, sample, type ModelDef, type ModelProps, type Params } from '../kit.tsx';

const calc = (p: Params) => { const inp = { width: num(p, 'width'), comHeight: num(p, 'h'), offset: num(p, 'offset'), mass: num(p, 'm') }; return { inp, r: stance(inp) }; };

function View({ p, set }: ModelProps) {
  const { inp, r } = calc(p), W = inp.mass * G;
  const worst = Math.min(r.tipForceLeft, r.tipForceRight);
  return (
    <ModelLayout
      def={balance} cls="K"
      figure={<div className="bm-two">
        <Figure title="Stance seen from the front, to scale" cls="K" height={() => 260}
          ariaLabel={`Front view: blades ${nf(inp.width, 2)} metres apart, centre of mass ${nf(inp.comHeight, 2)} metres high and ${nf(inp.offset, 2)} metres off centre; ${r.stable ? 'inside' : 'outside'} the base of support`}
          caption={<><Legend items={[{ kind: 'line', label: 'base of support and blade loads' }, { kind: 'ink', label: 'body and weight' }]} /> Lengths to scale (ticks every 0.25 m). The dashed plumb line from the centre of mass must land on the base.</>}>
          {(w) => {
            const s = Math.min(150, (w - 40) / 1.5), cx = w / 2, base = 226, X = (m: number) => cx + m * s, Y = (m: number) => base - m * s;
            return (<>
              <line className="ink" x1={10} x2={w - 10} y1={base} y2={base} strokeWidth={1.5} />
              {[-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].map((t) => <line key={t} className="soft" x1={X(t)} x2={X(t)} y1={base} y2={base + 5} />)}
              <line className="acc" x1={X(-inp.width / 2)} x2={X(inp.width / 2)} y1={base} y2={base} strokeWidth={5} />
              <line className="ink" x1={X(-inp.width / 2)} y1={base} x2={X(inp.offset)} y2={Y(inp.comHeight)} strokeWidth={3} strokeLinecap="round" />
              <line className="ink" x1={X(inp.width / 2)} y1={base} x2={X(inp.offset)} y2={Y(inp.comHeight)} strokeWidth={3} strokeLinecap="round" />
              <line className="mid dash" x1={X(inp.offset)} x2={X(inp.offset)} y1={Y(inp.comHeight)} y2={base} strokeWidth={1.5} />
              <circle className="f-ink" cx={X(inp.offset)} cy={Y(inp.comHeight)} r={7} />
              <Arrow x1={X(inp.offset)} y1={Y(inp.comHeight)} x2={X(inp.offset)} y2={Y(inp.comHeight) + 46} className="ink" />
              <Arrow x1={X(-inp.width / 2)} y1={base + 8 + r.loadLeft * 46} x2={X(-inp.width / 2)} y2={base + 8} className="acc" width={2.5} />
              <Arrow x1={X(inp.width / 2)} y1={base + 8 + r.loadRight * 46} x2={X(inp.width / 2)} y2={base + 8} className="acc" width={2.5} />
              <text className="acc" x={X(-inp.width / 2) - 6} y={base + 26} textAnchor="end">{nf(r.loadLeft * 100, 0)} %</text>
              <text className="acc" x={X(inp.width / 2) + 6} y={base + 26}>{nf(r.loadRight * 100, 0)} %</text>
            </>);
          }}
        </Figure>
        <Chart title="Tipping force against stance width" x={[0, 1.2]} y={[0, niceMax((W * 0.6) / inp.comHeight)]} xLabel="stance width, m" yLabel="sideways push that tips, N" aspect={0.8}
          ariaLabel="Sideways force needed to tip the stance, against stance width" caption="For a centred stance, at the current height of the centre of mass. Wider and lower both raise the line.">
          {({ x, y }) => (<>
            <path className="series" d={linePath(sample((q) => stance({ ...inp, width: q, offset: 0 }).tipForceLeft, 0, 1.2, 40).map((q) => ({ x: x(q.x), y: y(q.y) })))} />
            <circle className="dot" cx={x(inp.width)} cy={y(stance({ ...inp, offset: 0 }).tipForceLeft)} r={4} />
          </>)}
        </Chart>
      </div>}
      instruments={<Group title="The stance">
        <Param label="Stance width" k="width" p={p} set={set} min={0.05} max={1.2} step={0.01} unit="m" assumed={false} />
        <Param label="Height of the centre of mass" k="h" p={p} set={set} min={0.5} max={1.3} step={0.01} unit="m" hint="lower in a deeper knee bend" />
        <Param label="Sideways offset of the centre of mass" k="offset" p={p} set={set} min={-0.6} max={0.6} step={0.01} unit="m" assumed={false} />
        <Param label="Mass with equipment" k="m" p={p} set={set} min={30} max={120} step={1} unit="kg" />
      </Group>}
      results={<>
        <Stat label="Static balance" value={r.stable ? 'Holds' : 'Lost'} note={r.stable ? 'centre of mass projects inside the base' : 'centre of mass projects outside the base'} />
        <Stat label="Margin to the nearer blade" value={nf(Math.min(r.marginLeft, r.marginRight) * 100, 0)} unit="cm" />
        <Stat label="Push that tips (weaker side)" value={nf(worst, 0)} unit="N" note={`${nf(worst / W, 2)} × body weight, applied at centre-of-mass height`} />
        <Stat label="Tilt before toppling" value={nf(Math.min(r.tipAngleLeft, r.tipAngleRight), 1)} unit="°" note="rotation about the nearer blade" />
      </>}
      note={<><b>Statics of a rigid body, not a description of a skater’s balance.</b> A skater balances dynamically: moving, on edges that grip sideways but glide lengthwise, correcting constantly. This model only shows why a wide, low stance is harder to push over.</>}
      equations={<>
        <Eq n="1" where={<>Static balance: the centre of mass, offset <V>e</V> from the middle of a stance of width <V>w</V>, must project inside the base.</>}>
          |<V>e</V>| ≤ <Frac n={<V>w</V>} d="2" />
        </Eq>
        <Eq n="2" where={<>Moments about a blade: a sideways force <V>F</V> at height <V>h</V> tips the body when it outweighs the restoring moment of the weight. Blade loads follow the lever rule.</>}>
          <V>F</V><sub>tip</sub> = <Frac n={<><V>m</V><V>g</V> (<V>w</V>/2 − <V>e</V>)</>} d={<V>h</V>} />, &nbsp; <V>N</V><sub>right</sub> = <V>m</V><V>g</V> <Frac n={<><V>w</V>/2 + <V>e</V></>} d={<V>w</V>} />
        </Eq>
      </>}
      assumptions={['The body is rigid and at rest; two point contacts that do not slide sideways.', 'Two dimensions only: the frontal plane.', 'The push acts horizontally at the height of the centre of mass.']}
      omits={['Dynamic balance: stepping, edging, and moving the centre of mass in response.', 'Fore–aft balance along the blade, where the base is the blade length and the skate can simply glide.', 'Where on the body a real push lands, and for how long.']}
    />
  );
}

export const balance: ModelDef = {
  id: 'balance', title: 'Base of support in a static stance', short: 'Balance', cls: 'K',
  question: 'Why is a wide, low stance harder to push over?',
  topics: ['skating', 'blade'],
  defaults: () => ({ width: 0.4, h: 1, offset: 0, m: 80 }),
  summary: (p) => { const { inp, r } = calc(p); return `width ${nf(inp.width, 2)} m, centre of mass ${nf(inp.comHeight, 2)} m high, offset ${nf(inp.offset, 2)} m → ${r.stable ? 'balanced' : 'not balanced'}, tips at ${nf(Math.min(r.tipForceLeft, r.tipForceRight), 0)} N`; },
  View,
};
