import { toRad } from '../engine/constants.ts';
import { Arrow, Figure, Legend, nf } from '../kit.tsx';

/** A skater as a leaning line with the force triangle; forces drawn to scale in units of body weight. */
export function LeanFigure({ leanDeg, limitDeg, weightN, horizLabel, title }: { leanDeg: number; limitDeg?: number; weightN: number; horizLabel: string; title: string }) {
  const t = Math.tan(toRad(leanDeg));
  return (
    <Figure
      title={title} cls="K" height={() => 250}
      ariaLabel={`Skater as a line leaning ${nf(leanDeg, 1)} degrees from the vertical, with weight, horizontal force from the ice and their resultant along the body`}
      caption={<><Legend items={[{ kind: 'ink', label: 'weight and its support' }, { kind: 'line', label: horizLabel }]} /> Force arrows are to scale with one another (weight = {nf(weightN, 0)} N). In the triangle, weight W and the horizontal force W·tan θ add to a resultant W / cos θ (dashed) that runs along the body line, so nothing topples it.</>}
    >
      {(w) => {
        const cx = Math.min(w * 0.4, 190), base = 214, L = Math.min(150, w * 0.4), th = toRad(Math.min(leanDeg, 80));
        const comX = cx + L * Math.sin(th), comY = base - L * Math.cos(th);
        const u = Math.min(64, w * 0.16); // px per body weight
        const fx = Math.min(t, 2.4) * u, tx = 26, ty = 30; // triangle in the corner the body leans away from
        return (
          <>
            <line className="ink" x1={12} x2={w - 12} y1={base} y2={base} strokeWidth={1.5} />
            <line className="soft dash" x1={cx} x2={cx} y1={base} y2={base - L - 14} />
            {limitDeg !== undefined ? <line className="mid dot2" x1={cx} y1={base} x2={cx + (L + 10) * Math.sin(toRad(limitDeg))} y2={base - (L + 10) * Math.cos(toRad(limitDeg))} strokeWidth={1.5} /> : null}
            <line className="ink" x1={cx} y1={base} x2={comX} y2={comY} strokeWidth={4} strokeLinecap="round" />
            <circle className="f-ink" cx={comX} cy={comY} r={6} />
            <text className="strong" x={cx - 6} y={base - 22} textAnchor="end">θ = {nf(leanDeg, 1)}°</text>
            <Arrow x1={comX} y1={comY} x2={comX} y2={comY + u} className="ink" />
            <Arrow x1={cx} y1={base} x2={cx + fx} y2={base} className="acc" width={2.5} />
            <text className="acc" x={cx + fx + 5} y={base + 15}>{nf(t * weightN, 0)} N</text>
            <text x={cx} y={base + 15} textAnchor="middle" className="faint">blade</text>
            {/* force triangle */}
            <Arrow x1={tx} y1={ty} x2={tx} y2={ty + u} className="ink" />
            <Arrow x1={tx} y1={ty + u} x2={tx + fx} y2={ty + u} className="acc" width={2.5} />
            <line className="mid dash" x1={tx} y1={ty} x2={tx + fx} y2={ty + u} strokeWidth={1.5} />
            <text x={tx - 5} y={ty + u / 2} textAnchor="end" className="strong">W</text>
            <text x={tx + fx / 2} y={ty + u + 15} textAnchor="middle" className="acc">W·tan θ</text>
            
            <text x={tx - 14} y={ty - 12} className="faint">force triangle</text>
          </>
        );
      }}
    </Figure>
  );
}
