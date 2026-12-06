/** Small shared pieces of the studio's interface. */
import { useId, useState, type ReactNode } from 'react';
import type { Category, Shape } from '../engine/categories.ts';
import type { Team } from '../engine/project.ts';
import { formatTime, parseTime } from '../engine/time.ts';

const SHAPE_PATH: Record<Shape, string> = {
  circle: 'M6 1a5 5 0 1 0 0 10A5 5 0 0 0 6 1Z',
  square: 'M1.5 1.5h9v9h-9Z',
  triangle: 'M6 1 11.2 10.5H.8Z',
  diamond: 'M6 .6 11.4 6 6 11.4.6 6Z',
};

/** The category's shape, filled with its tone. Shape and code carry the meaning; colour only helps. */
export function Glyph({ shape, size = 12 }: { shape: Shape; size?: number }) {
  return <svg className="vas-glyph" width={size} height={size} viewBox="0 0 12 12" aria-hidden="true"><path d={SHAPE_PATH[shape]} /></svg>;
}

export function CatBadge({ cat, label = false }: { cat: Category; label?: boolean }) {
  return (
    <span className="vas-cat" data-tone={cat.tone} title={cat.label}>
      <Glyph shape={cat.shape} /><b>{cat.code}</b>{label ? <span>{cat.label}</span> : null}
    </span>
  );
}

/** A category mark drawn in rink metres. */
export function RinkMark({ shape, x, y, r = 0.9 }: { shape: Shape; x: number; y: number; r?: number }) {
  if (shape === 'circle') return <circle cx={x} cy={y} r={r} />;
  if (shape === 'square') return <rect x={x - r * 0.88} y={y - r * 0.88} width={r * 1.76} height={r * 1.76} />;
  if (shape === 'triangle') return <path d={`M${x},${y - r * 1.1} L${x + r * 1.05},${y + r * 0.8} L${x - r * 1.05},${y + r * 0.8} Z`} />;
  return <path d={`M${x},${y - r * 1.15} L${x + r * 1.15},${y} L${x},${y + r * 1.15} L${x - r * 1.15},${y} Z`} />;
}

/** A time the student can type (`mm:ss.t` or seconds). Commits on Enter or when the field is left. */
export function TimeInput({ label, value, onCommit, hideLabel }: { label: string; value: number; onCommit: (t: number) => void; hideLabel?: boolean }) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const commit = () => {
    if (draft === null) return;
    const t = parseTime(draft);
    if (t === null) { setBad(true); return; }
    setBad(false);
    setDraft(null);
    if (t !== value) onCommit(t);
  };
  return (
    <div className="field vas-time-field">
      <label className={hideLabel ? 'sr-only' : 'label'} htmlFor={id}>{label}</label>
      <input
        id={id} type="text" inputMode="decimal" className="mono" value={draft ?? formatTime(value)} aria-invalid={bad}
        onChange={(e) => { setDraft(e.target.value); setBad(false); }}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } if (e.key === 'Escape') { setDraft(null); setBad(false); } }}
      />
      {bad ? <div className="hint vas-bad">Write a time as mm:ss.t or seconds.</div> : null}
    </div>
  );
}

export function TextField({ label, value, onChange, placeholder, list, hint }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; list?: string; hint?: ReactNode }) {
  const id = useId();
  return (
    <div className="field">
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} type="text" value={value} placeholder={placeholder} list={list} onChange={(e) => onChange(e.target.value)} />
      {hint ? <div className="hint">{hint}</div> : null}
    </div>
  );
}

export function TextArea({ label, value, onChange, rows = 3, hint, placeholder }: { label: string; value: string; onChange: (v: string) => void; rows?: number; hint?: ReactNode; placeholder?: string }) {
  const id = useId();
  return (
    <div className="field">
      <label className="label" htmlFor={id}>{label}</label>
      <textarea id={id} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint ? <div className="hint">{hint}</div> : null}
    </div>
  );
}

export type TeamChoice = Team | 'none';
export function teamOptions(teams: { A: string; B: string }, noneLabel = 'No team') {
  return [{ value: 'A' as const, label: `A · ${teams.A}` }, { value: 'B' as const, label: `B · ${teams.B}` }, { value: 'none' as const, label: noneLabel }];
}

/** A time that seeks the player when pressed. */
export function TimeLink({ t, end, onSeek, children }: { t: number; end?: number; onSeek: (t: number) => void; children?: ReactNode }) {
  return (
    <button type="button" className="vas-timelink mono" onClick={() => onSeek(t)} title={`Go to ${formatTime(t)}`}>
      {children ?? (end === undefined ? formatTime(t) : `${formatTime(t)}–${formatTime(end)}`)}
    </button>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="vas-note small">{children}</p>;
}
