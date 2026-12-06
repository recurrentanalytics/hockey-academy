/**
 * The goal plane, to scale, as the shooter faces it: posts, crossbar, the rulebook dimensions and the exact
 * shadow polygon(s) with every open region labelled by its share of the mouth. Drawn in centimetres.
 */
import { metresToFeet, type RinkGeometry } from '../../../rink/geometry.ts';
import type { ShadowResult } from '../engine/projection.ts';
import type { Mouth, PlanePt, Puck } from '../engine/types.ts';

export const pct = (v: number): string => {
  const p = v * 100;
  return `${p > 0 && p < 9.95 ? p.toFixed(1) : p.toFixed(0)} %`;
};
const cmIn = (m: number) => `${(m * 100).toFixed(1)} cm · ${(metresToFeet(m) * 12).toFixed(1)} in`;

export function GoalPlane({ g, mouth, shadow, puck, shortSide, title }: {
  g: RinkGeometry; mouth: Mouth; shadow: ShadowResult; puck: Puck; shortSide: 'left' | 'right' | null; title: string;
}) {
  const W = mouth.width * 100, H = mouth.height * 100, hw = W / 2;
  const padX = 46, padTop = 34, padBottom = 40;
  const X = (u: number) => u * 100, Y = (z: number) => -z * 100;
  const poly = (p: PlanePt[]) => p.map((q) => `${X(q.u).toFixed(2)},${Y(q.z).toFixed(2)}`).join(' ');
  const o = shadow.open, span = shadow.span;
  const lo = span ? X(span.uMin) : -hw, hi = span ? X(span.uMax) : hw;
  // top of the shadow at the middle of its span, for placing the "above" label
  let top = 0, bottom = Infinity;
  for (const c of shadow.clipped) for (const q of c) { if (q.z * 100 > top) top = q.z * 100; if (q.z * 100 < bottom) bottom = q.z * 100; }
  const sideName = (s: 'left' | 'right') => (shortSide === null ? `${s} side` : shortSide === s ? 'short side' : 'far side');
  const fx = X(puck.u), fy = Y(puck.h);
  const footVisible = Math.abs(fx) < hw + padX - 4 && -fy < H + padTop - 4;

  return (
    <svg className="gk-plane" viewBox={`${-hw - padX} ${-H - padTop} ${W + 2 * padX} ${H + padTop + padBottom}`} role="img"
      aria-label={`${title}. Goal mouth ${cmIn(mouth.width)} wide and ${cmIn(mouth.height)} high. Covered ${pct(shadow.coveredFraction)}; open ${sideName('left')} ${pct(o.left.fraction)}, ${sideName('right')} ${pct(o.right.fraction)}, above ${pct(o.above.fraction)}${o.under.fraction > 0.0005 ? `, under the hands ${pct(o.under.fraction)}` : ''}.`}>
      <rect className="gk-open" x={-hw} y={-H} width={W} height={H} />
      {shadow.shadows.map((p, i) => <polygon key={`f${i}`} className="gk-shadow-full" points={poly(p)} />)}
      {shadow.clipped.map((p, i) => <polygon key={`c${i}`} className="gk-shadow" points={poly(p)} />)}
      <line className="gk-ice" x1={-hw - padX} x2={hw + padX} y1={0} y2={0} />
      <path className="gk-frame" d={`M${-hw - 2.5},0 V${-H - 2.5} H${hw + 2.5} V0`} />
      {footVisible ? <g><path className="gk-foot" d={`M${fx - 4},${fy} H${fx + 4} M${fx},${fy - 4} V${fy + 4}`} /><title>Foot of the perpendicular from the puck: the shadow is enlarged about this point</title></g> : null}

      {/* percentages, written where they fit */}
      {shadow.coveredFraction > 0.03 && hi - lo > 36 && top - Math.max(0, bottom) > 16 ? (
        <text className="gk-pct inv" x={(lo + hi) / 2} y={-(Math.max(0, bottom) + Math.min(top - Math.max(0, bottom), 60) / 2) + 3} textAnchor="middle">{pct(shadow.coveredFraction)}</text>
      ) : null}
      {o.left.fraction > 0.004 && lo + hw > 26 ? <text className="gk-pct" x={(-hw + lo) / 2} y={-H / 2 + 3} textAnchor="middle">{pct(o.left.fraction)}</text> : null}
      {o.right.fraction > 0.004 && hw - hi > 26 ? <text className="gk-pct" x={(hw + hi) / 2} y={-H / 2 + 3} textAnchor="middle">{pct(o.right.fraction)}</text> : null}
      {o.above.fraction > 0.004 && span && H - top > 13 && hi - lo > 26 ? <text className="gk-pct" x={(lo + hi) / 2} y={-(top + H) / 2 + 3} textAnchor="middle">{pct(o.above.fraction)}</text> : null}

      {/* which post is which */}
      <text className="gk-tag" x={-hw - 6} y={-H - 12} textAnchor="start" style={{ textTransform: 'uppercase' }}>{sideName('left')}</text>
      <text className="gk-tag" x={hw + 6} y={-H - 12} textAnchor="end" style={{ textTransform: 'uppercase' }}>{sideName('right')}</text>
      <text className="gk-tag" x={-hw - padX + 4} y={-H - 22} textAnchor="start" style={{ textTransform: 'uppercase' }}>shooter's left</text>
      <text className="gk-tag" x={hw + padX - 4} y={-H - 22} textAnchor="end" style={{ textTransform: 'uppercase' }}>shooter's right</text>

      {/* rulebook dimensions */}
      <path className="gk-dim" d={`M${-hw},12 V22 M${hw},12 V22 M${-hw},17 H${hw}`} />
      <text x={0} y={31} textAnchor="middle">{cmIn(mouth.width)}</text>
      <path className="gk-dim" d={`M${hw + 14},0 H${hw + 24} M${hw + 14},${-H} H${hw + 24} M${hw + 19},0 V${-H}`} />
      <text transform={`translate(${hw + 31},${-H / 2}) rotate(-90)`} textAnchor="middle">{cmIn(mouth.height)}</text>
      <text className="gk-tag" x={-hw - padX + 4} y={31} textAnchor="start">{g.spec.label}</text>
    </svg>
  );
}

/** The same numbers as a line of text under the figure (never colour alone, never only inside the drawing). */
export function PlaneReadout({ shadow, shortSide }: { shadow: ShadowResult; shortSide: 'left' | 'right' | null }) {
  const o = shadow.open;
  const name = (s: 'left' | 'right') => (shortSide === null ? `Open ${s}` : shortSide === s ? 'Open short side' : 'Open far side');
  return (
    <div className="gk-readout" aria-hidden="true">
      <span>Covered <b>{pct(shadow.coveredFraction)}</b></span>
      <span>{name('left')} <b>{pct(o.left.fraction)}</b></span>
      <span>{name('right')} <b>{pct(o.right.fraction)}</b></span>
      <span>Open above <b>{pct(o.above.fraction)}</b></span>
      {o.under.fraction > 0.0005 ? <span>Open under the hands <b>{pct(o.under.fraction)}</b></span> : null}
    </div>
  );
}
