import { href } from '../../app/router.ts';
import { reference, ruleFact, shortCite, fullCite } from '../library.ts';

/** Citations of a block: rule records as league · edition · rule number, sources as short citations; the records themselves on request. */
export function Cite({ rules, sources }: { rules?: string[]; sources?: string[] }) {
  const fs = (rules ?? []).map((id) => ({ id, f: ruleFact(id) }));
  const rs = (sources ?? []).map((id) => ({ id, r: reference(id) }));
  if (!fs.length && !rs.length) return null;
  return (
    <div className="cr-cite">
      <div className="cr-cite-line">
        {fs.map(({ id, f }) => (
          <span key={id} className="mono">{!f ? id : f.kind === 'history' ? `Documented history · ${f.subject}` : `${f.league} · ${f.edition} · Rule ${f.rule}`}</span>
        ))}
        {rs.map(({ id, r }) => <a key={id} className="mono" href={href('library', { ref: id })}>{r ? shortCite(r) : id}</a>)}
      </div>
      <details>
        <summary>Records</summary>
        {fs.map(({ id, f }) => f ? (
          <div key={id} className="cr-record">
            <b>{f.subject}</b> <span className="mono faint">{id}</span>
            <p>{f.statement}</p>
            {f.quote ? <p className="cr-quoted">“{f.quote}”</p> : null}
            {f.note ? <p className="faint">Note: {f.note}</p> : null}
          </div>
        ) : null)}
        {rs.map(({ id, r }) => r ? (
          <div key={id} className="cr-record">
            <p>{fullCite(r)} <span className="mono faint">{r.accessLevel ?? ''}</span></p>
            {r.finding ? <p>Finding as verified: {r.finding}</p> : null}
            {(r.measured ?? []).map((m, i) => <p key={i} className="faint">{m.quantity}: {m.value}{m.sample ? ` (${m.sample})` : ''}{m.quote ? ` — “${m.quote}”` : ''}</p>)}
          </div>
        ) : null)}
      </details>
    </div>
  );
}
