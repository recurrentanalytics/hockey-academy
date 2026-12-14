/** The Academy's shared interface kit. Small, typographic, no decoration. */
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useId } from 'react';

/* ---------- evidence classes ---------- */
export type EvidenceClass = 'R' | 'F' | 'E' | 'C' | 'S' | 'K' | 'I' | 'H' | 'M';
export const EVIDENCE_CLASS: Record<EvidenceClass, { word: string; meaning: string }> = {
  R: { word: 'Regulation', meaning: 'An official rule, cited with league, edition and rule number.' },
  F: { word: 'Verified fact', meaning: 'A documented fact confirmed from a reliable source.' },
  E: { word: 'Scientific evidence', meaning: 'A finding of a study, cited with its sample and method.' },
  C: { word: 'Coaching convention', meaning: 'What coaches conventionally teach; practice, not proof.' },
  S: { word: 'Statistical association', meaning: 'A relationship observed in data; not by itself causal.' },
  K: { word: 'Causal explanation', meaning: 'A mechanism that explains why; physical or logical argument.' },
  I: { word: 'Interpretation', meaning: 'A reasoned expert reading that others may dispute.' },
  H: { word: 'Hypothesis', meaning: 'A plausible but untested claim.' },
  M: { word: 'Model', meaning: 'A simulated or constructed example; an educational model, not a measurement.' },
};

export function EvidenceChip({ cls, detail }: { cls: EvidenceClass; detail?: string }) {
  const c = EVIDENCE_CLASS[cls];
  return (
    <span className="chip" data-cls={cls} title={c.meaning}>
      <b>{cls}</b><span>{c.word}{detail ? ` · ${detail}` : ''}</span>
    </span>
  );
}

/** The standing label for anything computed by an Academy model rather than measured. */
export function ModelNote({ children, cls = 'M' }: { children: ReactNode; cls?: EvidenceClass }) {
  return <div className="model-note"><EvidenceChip cls={cls} /><div>{children}</div></div>;
}

/* ---------- controls ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'quiet'; small?: boolean; danger?: boolean };
export function Button({ variant = 'primary', small, danger, className = '', ...rest }: BtnProps) {
  const cls = ['btn', variant !== 'primary' ? variant : '', small ? 'sm' : '', danger ? 'danger' : '', className].filter(Boolean).join(' ');
  return <button type="button" {...rest} className={cls} />;
}

export function LinkButton({ href, children, variant = 'primary', small }: { href: string; children: ReactNode; variant?: 'primary' | 'ghost' | 'quiet'; small?: boolean }) {
  return <a href={href} className={['btn', variant !== 'primary' ? variant : '', small ? 'sm' : ''].filter(Boolean).join(' ')}>{children}</a>;
}

export function Segmented<T extends string>({ options, value, onChange, label }: {
  options: readonly { value: T; label: string; title?: string }[]; value: T; onChange: (v: T) => void; label: string;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} title={o.title} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

/** Views of one page, as links: each view has its own address, so Back works and a view can be linked to. */
export function ViewTabs({ items, current, label }: { items: readonly { id: string; label: string; href: string; count?: number }[]; current: string; label: string }) {
  return (
    <nav className="view-tabs" aria-label={label}>
      {items.map((t) => <a key={t.id} href={t.href} aria-current={t.id === current ? 'page' : undefined}>{t.label}{t.count !== undefined ? <span className="n">{t.count}</span> : null}</a>)}
    </nav>
  );
}

export function Slider({ label, value, min, max, step = 1, unit = '', onChange, format, hint }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string;
  onChange: (v: number) => void; format?: (v: number) => string; hint?: ReactNode;
}) {
  const id = useId();
  return (
    <div className="field">
      <div className="field-top">
        <label className="label" htmlFor={id}>{label}</label>
        <output htmlFor={id}>{format ? format(value) : value}{unit ? ` ${unit}` : ''}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      {hint ? <div className="hint">{hint}</div> : null}
    </div>
  );
}

export function Toggle({ label, checked, onChange, title }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; title?: string }) {
  return (
    <label className="toggle" title={title}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}
    </label>
  );
}

export function Select<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div className="field">
      <label className="label" htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

/* ---------- structure ---------- */
export function PageHeader({ code, title, lede, children }: { code: string; title: string; lede?: ReactNode; children?: ReactNode }) {
  return (
    <header className="page-head">
      <div className="kicker">{code}</div>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
      {children}
    </header>
  );
}

/** True on a phone-sized screen, read once when the component mounts. */
const narrowNow = () => typeof window !== 'undefined' && !!window.matchMedia?.('(max-width: 900px)').matches;

/** A panel. With `fold`, it is a secondary panel: open on a wide screen, folded to its title on a phone. */
export function Panel({ title, actions, children, flush, className = '', fold }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; flush?: boolean; className?: string; fold?: boolean }) {
  if (fold && title) {
    return (
      <details className={`panel panel-fold ${flush ? 'flush' : ''} ${className}`} open={!narrowNow()}>
        <summary>{<h3>{title}</h3>}{actions ? <div className="row">{actions}</div> : null}</summary>
        <div className="panel-body">{children}</div>
      </details>
    );
  }
  return (
    <section className={`panel ${flush ? 'flush' : ''} ${className}`}>
      {title || actions ? <header>{title ? <h3>{title}</h3> : <span />}{actions ? <div className="row">{actions}</div> : null}</header> : null}
      <div className="panel-body">{children}</div>
    </section>
  );
}

export function Stat({ label, value, unit, note }: { label: string; value: ReactNode; unit?: string; note?: ReactNode }) {
  return (
    <div className="stat">
      <span className="label">{label}</span>
      <span className="num">{value}{unit ? <small>{unit}</small> : null}</span>
      {note ? <span className="note">{note}</span> : null}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="empty"><h4>{title}</h4><div className="small">{children}</div></div>;
}

export function Tag({ children, tone }: { children: ReactNode; tone?: 'open' | 'prep' }) {
  return <span className={`tag ${tone ?? ''}`}>{children}</span>;
}

/** Competency level 0–5 as five segments. Hatched when the level rests on self-assessment. */
export function LevelMeter({ level, self, showNumber = true }: { level: number; self?: boolean; showNumber?: boolean }) {
  return (
    <span className="level" data-self={self ? 'true' : 'false'} role="img" aria-label={`Competency level ${level} of 5${self ? ', self-assessed' : ''}`}>
      {[1, 2, 3, 4, 5].map((i) => <i key={i} data-on={i <= level} />)}
      {showNumber ? <span className="mono">{level}/5</span> : null}
    </span>
  );
}

export const fmt = {
  pct: (v: number, d = 0) => `${(v * 100).toFixed(d)} %`,
  n: (v: number, d = 1) => v.toFixed(d),
  date: (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
};
