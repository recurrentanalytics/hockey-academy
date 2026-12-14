/** Pieces shared by every model page of the Biomechanics & Physics Laboratory. */
import { useEffect, useId, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { ChartFrame, type FrameProps } from '../../ui/chart.tsx';
import { EvidenceChip, ModelNote, Panel, Slider, type EvidenceClass } from '../../ui/index.tsx';
import { REFERENCES, shortCite } from '../../content/library.ts';
import { href } from '../../app/router.ts';
import type { RinkGeometry } from '../../rink/geometry.ts';
import type { Standard } from '../../rink/rulebook.ts';
import { documentedGaps, measuredFor } from './measured.ts';
import type { PuckSpec, RuleValue } from './rules.ts';

/* ---------- model registry types ---------- */
export type Params = Record<string, number | string>;
export interface Ctx { standard: Standard; rink: RinkGeometry; puck: PuckSpec; boards: RuleValue }
export interface ModelProps { p: Params; set: (patch: Params) => void; ctx: Ctx }
export interface ModelDef {
  id: string;
  title: string;
  /** label in the selector */
  short: string;
  /** the question the model answers */
  question: string;
  cls: EvidenceClass;
  /** Library topic tags that bear on this model */
  topics: string[];
  /** ids of Library search records that ended `not_found`: quantities without a verified measurement */
  gaps?: { id: string; what: string }[];
  defaults: (ctx: Ctx) => Params;
  /** one line describing a parameter set and its main result, stored with a saved set */
  summary: (p: Params, ctx: Ctx) => string;
  View: ComponentType<ModelProps>;
}

/* ---------- numbers ---------- */
export function nf(v: number, digits = 1): string {
  if (Number.isNaN(v)) return '—';
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '−∞';
  const s = v.toFixed(digits);
  return (Number(s) === 0 ? (0).toFixed(digits) : s).replace('-', '−');
}
export const kmh = (ms: number) => ms * 3.6;
export const feet = (m: number) => m / 0.3048;
export const num = (p: Params, k: string): number => Number(p[k]);

/* ---------- responsive figures: the viewBox follows the real width, so type stays legible on a phone ---------- */
export function useFigureWidth<T extends HTMLElement>(fallback = 560): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      // drawings are laid out in "figure units": CSS pixels at the base type size, larger on a television
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const body = parseFloat(getComputedStyle(document.body).fontSize) || 17;
      const k = Math.max(1, body / 17, root / 16);
      const next = Math.max(240, Math.round(el.clientWidth / k));
      setW((cur) => (Math.abs(cur - next) > 1 ? next : cur));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

export function Figure({ title, caption, children, height, ariaLabel, cls }: {
  title?: ReactNode; caption?: ReactNode; ariaLabel: string; cls?: EvidenceClass;
  height: (w: number) => number;
  children: (w: number, h: number) => ReactNode;
}) {
  const [ref, w] = useFigureWidth<HTMLDivElement>();
  const h = Math.round(height(w));
  return (
    <figure className="bm-fig">
      {title ? <div className="bm-fig-title"><span className="label">{title}</span>{cls ? <EvidenceChip cls={cls} /> : null}</div> : null}
      <div ref={ref}>
        <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={ariaLabel} style={{ width: '100%', height: 'auto', display: 'block' }}>
          {children(w, h)}
        </svg>
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/** ChartFrame at the measured width. */
export function Chart({ title, caption, aspect = 0.56, ...rest }: Omit<FrameProps, 'width' | 'height' | 'title'> & { title?: ReactNode; caption?: ReactNode; aspect?: number }) {
  const [ref, w] = useFigureWidth<HTMLDivElement>(480);
  const h = Math.round(Math.min(360, Math.max(210, w * aspect)));
  return (
    <figure className="bm-fig">
      {title ? <div className="bm-fig-title"><span className="label">{title}</span></div> : null}
      <div ref={ref}><ChartFrame width={w} height={h} margin={{ top: 22, right: 14, bottom: 40, left: 46 }} {...rest} /></div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/** Sample a function into chart points. */
export function sample(fn: (x: number) => number, x0: number, x1: number, n = 120): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; const y = fn(x); if (Number.isFinite(y)) out.push({ x, y }); }
  return out;
}
/** A round upper bound for an axis. */
export function niceMax(v: number): number {
  if (!(v > 0) || !Number.isFinite(v)) return 1;
  const mag = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * mag >= v * 0.999) return m * mag;
  return 10 * mag;
}

/** An arrow with a drawn head (no markers, so it follows the theme colours). */
export function Arrow({ x1, y1, x2, y2, className = 'ink', head = 7, width = 1.75 }: { x1: number; y1: number; x2: number; y2: number; className?: string; head?: number; width?: number }) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
  if (!(len > 0.5)) return null;
  const ux = dx / len, uy = dy / len, hd = Math.min(head, len * 0.6);
  const bx = x2 - ux * hd, by = y2 - uy * hd, wx = -uy * hd * 0.45, wy = ux * hd * 0.45;
  return (
    <g className={`bm-arrow ${className}`}>
      <line x1={x1} y1={y1} x2={bx} y2={by} strokeWidth={width} />
      <polygon points={`${x2},${y2} ${bx + wx},${by + wy} ${bx - wx},${by - wy}`} />
    </g>
  );
}

export function Legend({ items }: { items: { kind: 'line' | 'dash' | 'dot' | 'fill' | 'soft' | 'ink' | 'inkdash'; label: ReactNode }[] }) {
  return (
    <span className="bm-legend">
      {items.map((it, i) => <span key={i}><i data-kind={it.kind} aria-hidden="true" />{it.label}</span>)}
    </span>
  );
}

/* ---------- instruments ---------- */
export function Param({ label, k, p, set, min, max, step, unit, digits, hint, assumed = true, scale = 1 }: {
  label: string; k: string; p: Params; set: (patch: Params) => void;
  min: number; max: number; step: number; unit?: string; digits?: number; hint?: ReactNode;
  /** false for a quantity the student simply chooses (a distance, a speed to try) rather than a property assumed of the world */
  assumed?: boolean;
  /** display = stored × scale (e.g. metres stored, centimetres shown) */
  scale?: number;
}) {
  const d = digits ?? (step >= 1 ? 0 : step >= 0.1 ? 1 : step >= 0.01 ? 2 : 3);
  return (
    <Slider
      label={label} unit={unit} min={min} max={max} step={step}
      value={Number((num(p, k) * scale).toFixed(6))}
      onChange={(v) => set({ [k]: v / scale })}
      format={(v) => nf(v, d)}
      hint={assumed || hint ? <>{assumed ? <b className="bm-assumed">assumed</b> : null}{hint}</> : undefined}
    />
  );
}

/** A quantity fixed by the rulebook: shown, cited, not adjustable. */
export function RuleRow({ label, value, rule }: { label: string; value: ReactNode; rule: { verified: boolean; cite: string } }) {
  return (
    <div className="bm-rule">
      <div className="field-top"><span className="label">{label}</span><output>{value}</output></div>
      <div className="hint">{rule.verified ? <><b className="bm-rulemark">rule</b>{rule.cite}</> : <><b className="bm-pending">pending</b>{rule.cite}</>}</div>
    </div>
  );
}

/** Puck mass: the rule gives a range, so the student chooses within it. */
export function PuckMassParam({ p, set, ctx }: ModelProps) {
  const r = ctx.puck.mass;
  const value = Math.min(r.max, Math.max(r.min, num(p, 'mass')));
  if (r.max - r.min < 1e-6) return <RuleRow label="Puck mass" value={`${nf(value * 1000, 0)} g`} rule={r} />;
  return (
    <Slider
      label="Puck mass" unit="g" min={Math.ceil(r.min * 1000)} max={Math.floor(r.max * 1000)} step={1}
      value={Math.round(value * 1000)} onChange={(v) => set({ mass: v / 1000 })}
      hint={<>{r.verified ? <b className="bm-rulemark">rule</b> : <b className="bm-pending">pending</b>}{r.shown} · {r.cite}; your choice within the range</>}
    />
  );
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return <div className="bm-group"><div className="kicker">{title}</div>{children}</div>;
}

/* ---------- equations (plain HTML, no typesetting library) ---------- */
export const V = ({ children }: { children: ReactNode }) => <i className="bm-var">{children}</i>;
export function Frac({ n, d }: { n: ReactNode; d: ReactNode }) {
  return <span className="bm-frac"><span>{n}</span><span>{d}</span></span>;
}
export function Sqrt({ children }: { children: ReactNode }) {
  return <span className="bm-sqrt">√<span>{children}</span></span>;
}
export function Eq({ children, where, n }: { children: ReactNode; where?: ReactNode; n?: string }) {
  return (
    <div className="bm-eq">
      <div className="bm-eq-line"><div className="bm-eq-main">{children}</div>{n ? <span className="bm-eq-n">({n})</span> : null}</div>
      {where ? <div className="bm-eq-where">{where}</div> : null}
    </div>
  );
}

/* ---------- the standing layout of a model ---------- */
export function ModelLayout({ figure, instruments, results, note, cls = 'M', equations, assumptions, omits, def, extra }: {
  figure: ReactNode; instruments: ReactNode; results: ReactNode; note: ReactNode; cls?: EvidenceClass;
  equations: ReactNode; assumptions: ReactNode[]; omits: ReactNode[]; def: ModelDef; extra?: ReactNode;
}) {
  return (
    <div className="bm-lab">
      <div className="bm-figs stage">{figure}</div>
      <aside className="bm-inst"><Panel title="Instruments">{<div className="bm-params">{instruments}</div>}</Panel></aside>
      <div className="bm-body">
        <div className="bm-results">{results}</div>
        <ModelNote cls={cls}>{note}</ModelNote>
        {extra}
        <div className="bm-text">
          <Panel fold title="Equations"><div className="bm-eqs">{equations}</div></Panel>
          <Panel fold title="Assumptions"><ul className="bm-list">{assumptions.map((a, i) => <li key={i}>{a}</li>)}</ul></Panel>
          <Panel fold title="What this omits"><ul className="bm-list">{omits.map((a, i) => <li key={i}>{a}</li>)}</ul></Panel>
        </div>
        <MeasuredPanel def={def} />
      </div>
    </div>
  );
}

/* ---------- measured values in the Library ---------- */
export function MeasuredPanel({ def }: { def: ModelDef }) {
  const groups = measuredFor(def.topics, REFERENCES);
  const gaps = def.gaps ? documentedGaps(def.gaps.map((g) => g.id), REFERENCES).map((id) => def.gaps!.find((g) => g.id === id)!) : [];
  const total = groups.reduce((s, g) => s + g.entries.length, 0);
  return (
    <Panel fold title="Measured values in the Library" actions={<EvidenceChip cls="E" detail={total ? `${total} values · ${groups.length} sources` : undefined} />}>
      <p className="small muted bm-measured-lede">
        Quoted exactly as the verified source states them, with the population they were measured on. They are <em>not</em> fed into the
        model: set a slider yourself if you want to try one, and mind whether its population fits your question.
        Topics searched: <span className="mono">{def.topics.join(' · ')}</span>.
      </p>
      {gaps.map((g) => (
        <p key={g.id} className="small bm-gap"><b>No verified measurement of {g.what}.</b> The Academy’s source search found none that could be read and verified, so the parameter stays an assumption.</p>
      ))}
      {groups.length === 0 ? <p className="bm-none">No verified measurement in the Library yet.</p> : (
        <div className="bm-measured">
          {groups.map((g) => (
            <details key={g.ref.id} open={total <= 6}>
              <summary>
                <span className="bm-cite">{shortCite(g.ref)}</span>
                <span className="bm-ref-title">{g.ref.title}</span>
                <span className="mono faint">{g.entries.length} {g.entries.length === 1 ? 'value' : 'values'}{g.ref.accessLevel ? ` · read: ${g.ref.accessLevel}` : ''}</span>
              </summary>
              <div className="tbl-wrap">
                <table className="tbl bm-mtbl">
                  <thead><tr><th>Quantity</th><th>Value</th><th>Population</th><th>Sample</th></tr></thead>
                  <tbody>
                    {g.entries.map((m, j) => (
                      <tr key={j}><td>{m.quantity}</td><td className="bm-mval">{m.value}</td><td>{m.population ?? '—'}</td><td>{m.sample ?? '—'}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="small faint bm-ref-foot">{shortCite(g.ref)}, {g.ref.venue}. <a href={href('library', { ref: g.ref.id })}>Open in the Research Library</a></p>
            </details>
          ))}
        </div>
      )}
    </Panel>
  );
}

/** SVG clip helper: a unique id per figure instance. */
export function useClipId(): string {
  return `bm${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
}
