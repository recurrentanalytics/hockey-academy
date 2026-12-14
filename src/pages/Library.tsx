import { useEffect, useMemo, useState } from 'react';
import './institute/institute.css';
import { CONCEPTS, LESSONS, TASKS } from '../content/index.ts';
import { REFERENCES, RULE_FACTS, fullCite, ruleCite, shortCite } from '../content/library.ts';
import type { Reference, RuleFact } from '../content/schema.ts';
import { href, navigate, useRoute } from '../app/router.ts';
import { records, useRecord, type Doc } from '../records/store.ts';
import { Button, Empty, PageHeader, Segmented, Select, Tag, ViewTabs } from '../ui/index.tsx';
import { ACCESS_LABEL, accessOf, citationIndex, filterReferences, pairRules, ruleSubject, type Access, type Use } from './institute/audit.ts';

type Tab = 'sources' | 'rules' | 'glossary';
const opt = (values: string[], all: string) => [{ value: '', label: all }, ...values.map((v) => ({ value: v, label: v }))];

function Uses({ uses }: { uses: Use[] | undefined }) {
  if (!uses?.length) return <span className="faint">Not yet cited in the curriculum.</span>;
  return <>{uses.map((u, i) => <span key={u.kind + u.id}>{i ? ' · ' : ''}<a href={u.href}>{u.label}</a> <span className="faint">({u.kind})</span></span>)}</>;
}

function Note({ id }: { id: string }) {
  const saved = useRecord<Doc & { text: string }>('notes', `ref-${id}`);
  const [text, setText] = useState(saved?.text ?? '');
  const save = () => {
    if (text === (saved?.text ?? '')) return;
    if (text.trim()) records().save('notes', { id: `ref-${id}`, kind: 'reference-note', ref: id, text, updatedAt: new Date().toISOString() });
    else if (saved) records().remove('notes', `ref-${id}`);
  };
  return (
    <div className="field"><label className="label" htmlFor={`note-${id}`}>Your research note</label>
      <textarea id={`note-${id}`} value={text} onChange={(e) => setText(e.target.value)} onBlur={save} placeholder="What you take from this work, and what you doubt. Saved when you leave the field." style={{ minHeight: '4.5em' }} /></div>
  );
}

function RefRow({ r, uses, open }: { r: Reference; uses?: Use[]; open: boolean }) {
  const a = accessOf(r);
  return (
    <details className="ins-ref" id={`ref-${r.id}`} open={open || undefined}>
      <summary>
        <span className="who">{shortCite(r)}{r.status === 'corrected' ? <> <Tag>Citation corrected</Tag></> : null}</span>
        <span className="ins-access" data-a={a}>{ACCESS_LABEL[a]}</span>
        <span className="ttl">{r.title}. <i>{r.venue}</i></span>
      </summary>
      <div className="body">
        <p style={{ margin: 0 }}>{fullCite(r)}{' '}
          {r.doi ? <a href={`https://doi.org/${r.doi}`} target="_blank" rel="noreferrer">doi:{r.doi}</a> : null}{r.doi && r.url ? ' · ' : ''}{r.url ? <a href={r.url} target="_blank" rel="noreferrer">Source page</a> : null}</p>
        <dl className="ins-dl">
          <dt>Read</dt><dd>{a === 'full-text' ? 'The full text was read.' : a === 'abstract' ? 'Only the abstract or publisher description was read.' : 'Only the bibliographic record was confirmed. The content was not read and no finding may be reported from it.'}</dd>
          {r.finding ? <><dt>Finding as verified</dt><dd>{r.finding}</dd></> : null}
          {r.correctionNote ? <><dt>{r.status === 'corrected' ? 'Correction' : 'Citation note'}</dt><dd>{r.correctionNote}</dd></> : null}
          {r.accessNote ? <><dt>Access note</dt><dd>{r.accessNote}</dd></> : null}
          <dt>Cited in</dt><dd><Uses uses={uses} /></dd>
          {r.topics?.length ? <><dt>Topics</dt><dd className="mono">{r.topics.join(' · ')}</dd></> : null}
          <dt>Record</dt><dd className="mono">{r.id} · {r.type}</dd>
        </dl>
        {r.measured?.length ? (
          <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Quantity</th><th>Value</th><th>Population</th><th>Sample</th><th>Quote</th></tr></thead>
            <tbody>{r.measured.map((m, i) => <tr key={i}><td>{m.quantity}</td><td><strong>{m.value}</strong></td><td>{m.population}</td><td>{m.sample}</td><td>{m.quote ? <q>{m.quote}</q> : null}</td></tr>)}</tbody></table></div>
        ) : null}
        <Note id={r.id} />
      </div>
    </details>
  );
}

/** Long lists show a first page and grow on request; a record linked to directly is always within reach. */
function useShown(total: number, step = 30, mustShow = -1) {
  const [n, setN] = useState(step);
  const shown = Math.max(n, mustShow + 1);
  const more = shown < total ? <div className="lib-more"><Button variant="ghost" onClick={() => setN(shown + step)}>Show {Math.min(step, total - shown)} more</Button><span className="small faint">{shown} of {total} shown</span></div> : null;
  return { shown, more };
}

function Sources({ q, refId, uses }: { q: string; refId?: string; uses: Map<string, Use[]> }) {
  const [f, setF] = useState({ author: '', type: '', topic: '', access: '', status: '', from: '', to: '' });
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));
  const citable = REFERENCES.filter((r) => r.status !== 'not_found');
  const types = [...new Set(citable.map((r) => r.type))].sort(), topics = [...new Set(citable.flatMap((r) => r.topics ?? []))].sort();
  const list = useMemo(() => filterReferences(REFERENCES, { q, ...f, yearFrom: Number(f.from) || undefined, yearTo: Number(f.to) || undefined }), [q, f]);
  const lost = REFERENCES.filter((r) => r.status === 'not_found');
  const n = (a: Access) => citable.filter((r) => accessOf(r) === a).length;
  const page = useShown(list.length, 30, refId ? list.findIndex((r) => r.id === refId) : -1);
  const extra = !!(f.author || f.type || f.topic || f.status || f.from || f.to);
  useEffect(() => { if (refId) document.getElementById(`ref-${refId}`)?.scrollIntoView({ block: 'start' }); }, [refId]);
  return (
    <>
      <p className="small muted measure">{citable.length} works may be cited: {n('full-text')} read in full, {n('abstract')} by abstract, {n('bibliographic-only')} confirmed bibliographically only. The label on each record says how much of the work was actually read.</p>
      <div className="ins-tools">
        <div className="field q"><label className="label" htmlFor="lib-q">Search</label><input id="lib-q" type="search" value={q} placeholder="Title, finding, venue, topic" onChange={(e) => navigate('library', { tab: 'sources', q: e.target.value }, true)} /></div>
        <Select label="Access" value={f.access} onChange={set('access')} options={[{ value: '', label: 'Any' }, ...(Object.keys(ACCESS_LABEL) as Access[]).map((a) => ({ value: a, label: ACCESS_LABEL[a] }))]} />
      </div>
      <details className="lib-filters" open={extra}><summary className="small">More filters{extra ? ' · in use' : ''}</summary>
      <div className="ins-tools">
        <div className="field"><label className="label" htmlFor="lib-a">Author</label><input id="lib-a" type="text" value={f.author} onChange={(e) => set('author')(e.target.value)} /></div>
        <Select label="Type" value={f.type} onChange={set('type')} options={opt(types, 'Any')} />
        <Select label="Topic" value={f.topic} onChange={set('topic')} options={opt(topics, 'Any')} />
        <Select label="Status" value={f.status} onChange={set('status')} options={[{ value: '', label: 'Verified and corrected' }, { value: 'verified', label: 'Verified' }, { value: 'corrected', label: 'Corrected' }]} />
        <div className="field" style={{ maxWidth: 110 }}><label className="label" htmlFor="lib-y0">From year</label><input id="lib-y0" type="number" value={f.from} onChange={(e) => set('from')(e.target.value)} /></div>
        <div className="field" style={{ maxWidth: 110 }}><label className="label" htmlFor="lib-y1">To year</label><input id="lib-y1" type="number" value={f.to} onChange={(e) => set('to')(e.target.value)} /></div>
      </div>
      </details>
      <div className="kicker" style={{ borderBottom: '2px solid var(--ink)', paddingBottom: 6 }}>{list.length} of {citable.length} records</div>
      {list.length ? <>{list.slice(0, page.shown).map((r) => <RefRow key={r.id} r={r} uses={uses.get(r.id)} open={r.id === refId} />)}{page.more}</> : <Empty title="No record matches">Loosen a filter. The Library holds only what passed verification.</Empty>}
      {lost.length ? (
        <details className="fold" style={{ marginTop: 'var(--s-8)' }}>
          <summary><span className="fold-t">Could not be verified — never cited</span><span className="fold-d">{lost.length}</span></summary>
          <p className="small muted measure">These were looked for and not found in a reliable source. They are kept so that the search is not repeated in ignorance, and the validator refuses any lesson that cites them.</p>
          {lost.map((r) => <details className="ins-ref" key={r.id}><summary><span className="who">{r.title}</span><span className="ins-access" data-a="bibliographic-only">Not found</span></summary>
            <div className="body"><p style={{ margin: 0 }}>{r.finding}</p>{r.correctionNote ? <p className="small muted" style={{ margin: 0 }}>{r.correctionNote}</p> : null}</div></details>)}
        </details>
      ) : null}
    </>
  );
}

function Rules({ q, uses }: { q: string; uses: Map<string, Use[]> }) {
  // A link to one fact (q = its id) or to a family of facts (q = an id prefix ending in '.') opens the view that lists it:
  // history facts are not in the rule table.
  const [view, setView] = useState<'table' | 'pairs' | 'diff' | 'history'>(() => {
    const k = q.trim();
    const f = RULE_FACTS.find((x) => x.id === k) ?? (k.endsWith('.') ? RULE_FACTS.find((x) => x.id.startsWith(k)) : undefined);
    return f?.kind === 'history' ? 'history' : f?.id.startsWith('diff.') ? 'diff' : 'table';
  });
  const [league, setLeague] = useState(''); const [subject, setSubject] = useState('');
  const ok = RULE_FACTS.filter((f) => f.status === 'verified'), lost = RULE_FACTS.filter((f) => f.status !== 'verified');
  // every rule read in a rulebook — NHL and IIHF, and the other books cited (women's play, national federations, PWHL)
  const regs = ok.filter((f) => f.kind === 'regulation' && !f.id.startsWith('diff.'));
  const leagues = [...new Set(regs.map((f) => f.league))];
  const w = q.toLowerCase().trim();
  const match = (f: RuleFact) => !w || `${f.id} ${f.subject} ${f.statement} ${f.rule} ${f.quote ?? ''}`.toLowerCase().includes(w);
  const rows = regs.filter((f) => (!league || f.league === league) && (!subject || ruleSubject(f) === subject) && match(f));
  const page = useShown(rows.length, 20, rows.findIndex((f) => f.id === q.trim()));
  const pairs = pairRules(RULE_FACTS).filter((p) => (!subject || ruleSubject((p.nhl ?? p.iihf)!) === subject) && [p.nhl, p.iihf].some((f) => f && match(f)));
  const side = (f?: RuleFact) => f ? <div><span className="mono">{ruleCite(f)}{f.status !== 'verified' ? ' · not found in the rule text' : ''}</span>{f.statement}{f.note ? <span className="small faint" style={{ display: 'block' }}>{f.note}</span> : null}</div> : <div className="faint">No record.</div>;
  const list = (items: RuleFact[]) => (
    <ul className="ins-list">{items.filter(match).map((f) => <li key={f.id} id={`rule-${f.id}`}><span className="t">{f.subject}</span><span className="r">{f.kind === 'history' ? 'History' : f.rule}</span>
      <span className="d">{f.statement}{f.quote ? <> <q>{f.quote}</q></> : null}{f.note ? <span className="faint" style={{ display: 'block', marginTop: 4 }}>Note: {f.note}</span> : null}<span style={{ display: 'block', marginTop: 4 }}><span className="mono faint">{f.id}</span> · <Uses uses={uses.get(f.id)} />{f.url ? <> · <a href={f.url.split(' ; ')[0]} target="_blank" rel="noreferrer">source</a></> : null}</span></span></li>)}</ul>
  );
  return (
    <>
      <p className="small muted measure">{regs.length} rule values read in the rulebooks named beside each ({leagues.map((l) => `${regs.filter((f) => f.league === l).length} ${l}`).join(', ')}), {ok.filter((f) => f.id.startsWith('diff.')).length} recorded differences and {ok.filter((f) => f.kind === 'history').length} documented facts of history and of how the game is organised. A rule is always cited with league, edition and number.</p>
      <div className="ins-tools">
        <div className="field"><span className="label">View</span><Segmented label="View" value={view} onChange={setView} options={[{ value: 'table', label: 'Table' }, { value: 'pairs', label: 'NHL / IIHF' }, { value: 'diff', label: 'Differences' }, { value: 'history', label: 'History' }]} /></div>
        <div className="field q"><label className="label" htmlFor="rule-q">Search</label><input id="rule-q" type="search" value={q} onChange={(e) => navigate('library', { tab: 'rules', q: e.target.value }, true)} placeholder="Subject, rule number, record id" /></div>
        {view === 'table' ? <Select label="League" value={league} onChange={setLeague} options={opt(leagues, 'All')} /> : null}
        {view === 'table' || view === 'pairs' ? <Select label="Subject" value={subject} onChange={setSubject} options={opt([...new Set(regs.map(ruleSubject))], 'All')} /> : null}
      </div>
      {view === 'table' ? (
        <div className="tbl-wrap"><table className="tbl"><thead><tr><th>League</th><th>Rule</th><th>Subject</th><th>Statement</th><th>Edition</th></tr></thead>
          <tbody>{rows.slice(0, page.shown).map((f) => <tr key={f.id} id={`rule-${f.id}`}><td>{f.league}</td><td className="mono" style={{ whiteSpace: 'nowrap' }}>{f.rule}</td><td><strong>{f.subject}</strong><br /><span className="mono faint">{f.id}</span></td>
            <td style={{ minWidth: 280 }}>{f.statement}{f.quote ? <span className="small muted" style={{ display: 'block' }}><q>{f.quote}</q></span> : null}{f.note ? <span className="small faint" style={{ display: 'block' }}>Note: {f.note}</span> : null}{uses.get(f.id) ? <span className="small" style={{ display: 'block' }}>Cited in: <Uses uses={uses.get(f.id)} /></span> : null}</td><td className="mono">{f.edition}</td></tr>)}</tbody></table>
          {!rows.length ? <p className="faint small">No rule matches.</p> : null}{page.more}</div>
      ) : view === 'pairs' ? pairs.map((p) => <div className="ins-pair" key={p.suffix}><h4>{(p.nhl ?? p.iihf)!.subject} <span className="mono faint">{p.suffix}</span></h4>{side(p.nhl)}{side(p.iihf)}</div>)
        : view === 'diff' ? list(ok.filter((f) => f.id.startsWith('diff.'))) : list(ok.filter((f) => f.kind === 'history'))}
      {lost.length ? (<details className="fold" style={{ marginTop: 'var(--s-7)' }}><summary><span className="fold-t">Looked for and not found — never cited</span><span className="fold-d">{lost.length}</span></summary>
        <ul className="ins-list">{lost.map((f) => <li key={f.id}><span className="t" style={{ fontWeight: 550 }}>{f.subject} <span className="mono faint">{f.id}</span></span><span className="r">{f.league}</span><span className="d">{f.statement} {f.note}</span></li>)}</ul></details>) : null}
    </>
  );
}

function Glossary({ q }: { q: string }) {
  const w = q.toLowerCase().trim();
  const list = CONCEPTS.filter((c) => !w || `${c.name} ${c.de ?? ''}`.toLowerCase().includes(w));
  const letters = [...new Set(list.map((c) => c.name[0].toUpperCase()))].sort();
  return (
    <>
      <div className="ins-tools"><div className="field q"><label className="label" htmlFor="gl-q">Search</label><input id="gl-q" type="search" value={q} onChange={(e) => navigate('library', { tab: 'glossary', q: e.target.value }, true)} placeholder="English or German term" /></div>
        <p className="small muted" style={{ margin: 0 }}>{CONCEPTS.length} terms, {CONCEPTS.filter((c) => c.de && !c.deCoined).length} with an established German equivalent, {CONCEPTS.filter((c) => c.deCoined).length} with the Academy’s own rendering (marked *).</p></div>
      {letters.length > 3 ? <nav className="gl-az" aria-label="Letters">{letters.map((L) => <a key={L} href={`#gl-${L}`} onClick={(e) => { e.preventDefault(); document.getElementById(`gl-${L}`)?.scrollIntoView({ behavior: 'smooth' }); }}>{L}</a>)}</nav> : null}
      {list.length ? <div className="ins-gloss">{letters.map((L) => <section key={L} id={`gl-${L}`}><h3>{L}</h3>{list.filter((c) => c.name[0].toUpperCase() === L).map((c) => <div key={c.id}><a href={href('atlas', { concept: c.id })}>{c.name}</a>{c.de ? <i lang="de">{c.de}{c.deCoined ? ' *' : ''}</i> : null}</div>)}</section>)}</div>
        : <Empty title="No term">{CONCEPTS.length ? 'No term matches.' : 'The Atlas has no concepts yet.'}</Empty>}
    </>
  );
}

export default function Library() {
  const { params } = useRoute();
  const tab: Tab = params.tab === 'rules' || params.tab === 'glossary' ? params.tab : 'sources';
  const uses = useMemo(() => citationIndex(LESSONS, TASKS, CONCEPTS), []);
  const q = params.q ?? '';
  return (
    <div className="page">
      <PageHeader code="03 · Research Library" title="Research Library" lede="Everything the Academy cites, and nothing else. The Library is generated from the verified records; a work, a rule or a number that is not here cannot appear in a lesson." />
      <details className="ins-notice" style={{ marginBottom: 'var(--s-5)' }}>
        <summary className="label" style={{ cursor: 'pointer' }}>The verification protocol, in brief</summary>
        <ol style={{ margin: '10px 0 0', paddingLeft: '1.2em' }}>
          <li>Each work was searched for and a primary or bibliographic page was opened and read.</li>
          <li>The finding is written only from text actually read, never from memory; the record states how much was read.</li>
          <li>A wrong citation is corrected and marked as corrected, with a note on what was wrong.</li>
          <li>A work for which no reliable evidence was found is marked not found and is never cited; no DOI, page or volume is guessed.</li>
          <li>Numbers are recorded exactly as the source states them, with population, sample and a short verbatim quote.</li>
          <li>Rules are recorded from the rulebook edition actually read, with the rule number as printed.</li>
        </ol>
      </details>
      <ViewTabs label="Sections of the Library" current={tab} items={[
        { id: 'sources', label: 'Sources', href: href('library'), count: REFERENCES.filter((r) => r.status !== 'not_found').length },
        { id: 'rules', label: 'Rules & facts', href: href('library', { tab: 'rules' }), count: RULE_FACTS.filter((f) => f.status === 'verified').length },
        { id: 'glossary', label: 'Glossary', href: href('library', { tab: 'glossary' }), count: CONCEPTS.length },
      ]} />
      {tab === 'sources' ? <Sources q={q} refId={params.ref} uses={uses} /> : tab === 'rules' ? <Rules q={q} uses={uses} /> : <Glossary q={q} />}
    </div>
  );
}
