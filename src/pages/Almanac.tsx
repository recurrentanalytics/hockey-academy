import { useEffect, useMemo, useState } from 'react';
import './institute/institute.css';
import { href, navigate, useRoute } from '../app/router.ts';
import { KIND_LABEL, LEAGUES, LEAGUES_NOT_FOUND, REGION_LABEL, SOURCE_LABEL, TEAMS, foundedYear, league as leagueById, teamFor, type League, type Region, type Sourced, type Team } from '../content/almanac.ts';
import { records, useRecord, type Doc } from '../records/store.ts';
import { RULE_FACTS } from '../content/library.ts';
import { Empty, PageHeader, Segmented, Select, Tag, ViewTabs } from '../ui/index.tsx';

type View = 'leagues' | 'teams' | 'timeline';
const REGIONS = Object.keys(REGION_LABEL) as Region[];

function Fact({ label, f }: { label: string; f: Sourced | null }) {
  if (!f) return <><dt>{label}</dt><dd className="faint">Not found in the sources read.</dd></>;
  return <><dt>{label}</dt><dd><strong>{f.value}</strong>{f.quote ? <> <q>{f.quote}</q></> : null} <a href={f.url} target="_blank" rel="noreferrer">source</a></dd></>;
}

function Note({ id }: { id: string }) {
  const saved = useRecord<Doc & { text: string }>('notes', `alm-${id}`);
  const [text, setText] = useState(saved?.text ?? '');
  const save = () => {
    if (text === (saved?.text ?? '')) return;
    if (text.trim()) records().save('notes', { id: `alm-${id}`, kind: 'almanac-note', league: id, text, updatedAt: new Date().toISOString() });
    else if (saved) records().remove('notes', `alm-${id}`);
  };
  return (
    <div className="field"><label className="label" htmlFor={`alm-note-${id}`}>Your note</label>
      <textarea id={`alm-note-${id}`} value={text} onChange={(e) => setText(e.target.value)} onBlur={save} placeholder="Teams you follow, games you watched, questions. Saved when you leave the field." style={{ minHeight: '4.5em' }} /></div>
  );
}

function LeagueRow({ l, open }: { l: League; open: boolean }) {
  const y = foundedYear(l);
  return (
    <details className="ins-ref" id={`alm-${l.id}`} open={open || undefined}>
      <summary>
        <span className="who">{l.abbr || l.name}{l.status === 'partial' ? <> <Tag>Partly verified</Tag></> : null}</span>
        <span className="ins-access" data-a={l.active ? 'full-text' : 'bibliographic-only'}>{l.active ? (y ? `since ${y}` : 'active') : 'historical'}</span>
        <span className="ttl">{l.name}. <i>{l.countries.join(', ')} · {KIND_LABEL[l.kind]} · {l.sex}{l.tier ? ` · tier ${l.tier}` : ''}</i></span>
      </summary>
      <div className="body">
        {l.summary ? <p style={{ margin: 0 }}>{l.summary}</p> : null}
        <dl className="ins-dl">
          <Fact label="Founded" f={l.founded} />
          {!l.active ? <Fact label="Ended" f={l.ended} /> : null}
          <Fact label="Champion receives" f={l.championship} />
          {l.governingBody ? <Fact label="Governed by" f={l.governingBody} /> : null}
          <dt>Teams</dt>
          <dd>{l.teams ? <>
            {l.teams.count !== null ? <strong>{l.teams.count}</strong> : null} <span className="faint">({l.teams.season}, as read{l.teams.quote ? <>: <q>{l.teams.quote}</q></> : null} <a href={l.teams.url} target="_blank" rel="noreferrer">source</a>)</span>
            {l.teams.names.length ? <ul className="alm-teams">{l.teams.names.map((n) => { const t = teamFor(l.id, n); return <li key={n}>{t ? <a href={href('almanac', { view: 'teams', team: t.id })}>{n}</a> : n}</li>; })}</ul> : null}
          </> : <span className="faint">No team list found in the sources read.</span>}</dd>
          {l.notes ? <><dt>Notes</dt><dd>{l.notes}</dd></> : null}
          <dt>Sources</dt><dd>{l.sources.map((s, i) => <span key={s.url}>{i ? ' · ' : ''}<a href={s.url} target="_blank" rel="noreferrer">{new URL(s.url).hostname.replace(/^www\./, '')}</a> <span className="faint">({SOURCE_LABEL[s.kind]})</span></span>)}</dd>
          <dt>Record</dt><dd className="mono">{l.id}</dd>
        </dl>
        <Note id={l.id} />
      </div>
    </details>
  );
}

function Leagues({ q, id }: { q: string; id?: string }) {
  const [f, setF] = useState({ region: '', sex: '', kind: '', state: '' });
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));
  const w = q.toLowerCase().trim();
  const list = useMemo(() => LEAGUES.filter((l) =>
    (!f.region || l.region === f.region) && (!f.sex || l.sex === f.sex) && (!f.kind || l.kind === f.kind)
    && (!f.state || (f.state === 'active') === l.active)
    && (!w || `${l.name} ${l.abbr} ${l.countries.join(' ')} ${l.championship?.value ?? ''} ${l.teams?.names.join(' ') ?? ''}`.toLowerCase().includes(w))), [f, w]);
  useEffect(() => { if (id) document.getElementById(`alm-${id}`)?.scrollIntoView({ block: 'start' }); }, [id]);
  const groups = REGIONS.map((r) => ({ r, items: list.filter((l) => l.region === r) })).filter((g) => g.items.length);
  const filtered = !!(f.region || f.sex || f.kind || f.state);
  const unfold = filtered || !!w || groups.length === 1;
  return (
    <>
      <div className="ins-tools">
        <div className="field q"><label className="label" htmlFor="alm-q">Search</label><input id="alm-q" type="search" value={q} placeholder="League, country, trophy, team" onChange={(e) => navigate('almanac', { q: e.target.value }, true)} /></div>
      </div>
      <details className="lib-filters" open={filtered}><summary className="small">Filters{filtered ? ' · in use' : ''}</summary>
      <div className="ins-tools">
        <Select label="Region" value={f.region} onChange={set('region')} options={[{ value: '', label: 'All' }, ...REGIONS.map((r) => ({ value: r, label: REGION_LABEL[r] }))]} />
        <Select label="Played by" value={f.sex} onChange={set('sex')} options={[{ value: '', label: 'All' }, { value: 'men', label: 'Men' }, { value: 'women', label: 'Women' }, { value: 'mixed', label: 'Mixed' }]} />
        <Select label="Kind" value={f.kind} onChange={set('kind')} options={[{ value: '', label: 'All' }, ...Object.entries(KIND_LABEL).map(([value, label]) => ({ value, label }))]} />
        <Select label="State" value={f.state} onChange={set('state')} options={[{ value: '', label: 'Active and historical' }, { value: 'active', label: 'Active' }, { value: 'historical', label: 'Historical' }]} />
      </div>
      </details>
      <div className="kicker" style={{ borderBottom: '2px solid var(--ink)', paddingBottom: 6 }}>{list.length} of {LEAGUES.length} leagues and competitions</div>
      {groups.length ? groups.map((g) => <details key={g.r} className="fold" open={unfold || g.items.some((l) => l.id === id)}><summary><span className="fold-t">{REGION_LABEL[g.r]}</span><span className="fold-d">{g.items.length}</span></summary>{g.items.map((l) => <LeagueRow key={l.id} l={l} open={l.id === id} />)}</details>)
        : <Empty title="Nothing matches">Loosen a filter.</Empty>}
      {LEAGUES_NOT_FOUND.length ? (
        <details className="fold" style={{ marginTop: 'var(--s-8)' }}>
          <summary><span className="fold-t">Looked for, not confirmed</span><span className="fold-d">{LEAGUES_NOT_FOUND.length}</span></summary>
          <p className="small muted measure">No reliable source confirmed these. They are listed so the search is not repeated in ignorance; nothing is stated about them.</p>
          <ul className="small">{LEAGUES_NOT_FOUND.map((l) => <li key={l.id}>{l.name}{l.notes ? <span className="faint"> — {l.notes}</span> : null}</li>)}</ul>
        </details>
      ) : null}
    </>
  );
}

function TeamRow({ t, open }: { t: Team; open: boolean }) {
  const lg = leagueById(t.league);
  return (
    <details className="ins-ref" id={`team-${t.id}`} open={open || undefined}>
      <summary>
        <span className="who">{t.name}{t.status === 'partial' ? <> <Tag>Partly verified</Tag></> : null}</span>
        <span className="ins-access" data-a="full-text">{lg?.abbr || t.league.toUpperCase()}</span>
        <span className="ttl">{t.city}, {t.country}{t.arena ? <i> · {t.arena.value}</i> : null}</span>
      </summary>
      <div className="body">
        {t.summary ? <p style={{ margin: 0 }}>{t.summary}</p> : null}
        <dl className="ins-dl">
          <Fact label="Founded" f={t.founded} />
          <Fact label="Arena" f={t.arena} />
          <Fact label="Championships" f={t.championships} />
          {t.formerNames ? <Fact label="Earlier names" f={t.formerNames} /> : null}
          <dt>League</dt><dd>{lg ? <a href={href('almanac', { id: lg.id })}>{lg.name}</a> : t.league}</dd>
          {t.notes ? <><dt>Notes</dt><dd>{t.notes}</dd></> : null}
          <dt>Sources</dt><dd>{t.sources.map((s, i) => <span key={s.url}>{i ? ' · ' : ''}<a href={s.url} target="_blank" rel="noreferrer">{new URL(s.url).hostname.replace(/^www\./, '')}</a> <span className="faint">({s.kind === 'league' ? 'league site' : SOURCE_LABEL[s.kind]})</span></span>)}</dd>
          <dt>Record</dt><dd className="mono">{t.id}</dd>
        </dl>
        <Note id={t.id} />
      </div>
    </details>
  );
}

function Teams({ q, id }: { q: string; id?: string }) {
  const leagues = [...new Set(TEAMS.map((t) => t.league))];
  const [lg, setLg] = useState('');
  const w = q.toLowerCase().trim();
  const list = TEAMS.filter((t) => (!lg || t.league === lg) && (!w || `${t.name} ${t.city} ${t.country} ${t.arena?.value ?? ''} ${t.formerNames?.value ?? ''}`.toLowerCase().includes(w)));
  useEffect(() => { if (id) document.getElementById(`team-${id}`)?.scrollIntoView({ block: 'start' }); }, [id]);
  if (!TEAMS.length) return <Empty title="No team records yet">Team records are added league by league.</Empty>;
  return (
    <>
      <div className="ins-tools">
        <div className="field q"><label className="label" htmlFor="team-q">Search</label><input id="team-q" type="search" value={q} placeholder="Team, city, arena, earlier name" onChange={(e) => navigate('almanac', { view: 'teams', q: e.target.value }, true)} /></div>
        <Select label="League" value={lg} onChange={setLg} options={[{ value: '', label: 'All' }, ...leagues.map((l) => ({ value: l, label: leagueById(l)?.abbr || l }))]} />
      </div>
      <div className="kicker" style={{ borderBottom: '2px solid var(--ink)', paddingBottom: 6 }}>{list.length} of {TEAMS.length} teams</div>
      {leagues.filter((l) => !lg || l === lg).map((l) => { const items = list.filter((t) => t.league === l); return items.length ? <details key={l} className="fold" open={!!lg || !!w || items.some((t) => t.id === id)}><summary><span className="fold-t">{leagueById(l)?.name ?? l}</span><span className="fold-d">{items.length}</span></summary>{items.map((t) => <TeamRow key={t.id} t={t} open={t.id === id} />)}</details> : null; })}
    </>
  );
}

/** Year of a history fact: its value when the unit is a year, else the first year in its subject, then its statement. */
export function historyYear(f: { value?: unknown; unit?: string; subject: string; statement: string }): number | null {
  if (f.unit === 'year' && typeof f.value === 'number') return f.value;
  const m = /\b(1[6-9]\d\d|20\d\d)\b/.exec(f.subject) ?? /\b(1[6-9]\d\d|20\d\d)\b/.exec(f.statement);
  return m ? Number(m[1]) : null;
}

/** Facts dated after the current year (a rule agreed until 2030, a season that ends next spring) are not history yet. */
const THIS_YEAR = new Date().getFullYear();

function Timeline() {
  const [show, setShow] = useState<'all' | 'leagues' | 'history'>('all');
  const ev: { year: number; text: string; href: string; kind: 'league' | 'history' }[] = [];
  if (show !== 'history') for (const l of LEAGUES) {
    const y0 = foundedYear(l); if (y0) ev.push({ year: y0, text: `${l.abbr || l.name} founded`, href: href('almanac', { id: l.id }), kind: 'league' });
    const m = /\d{4}/.exec(l.ended?.value ?? ''); if (m) ev.push({ year: Number(m[0]), text: `${l.abbr || l.name} ends`, href: href('almanac', { id: l.id }), kind: 'league' });
  }
  if (show !== 'leagues') for (const f of RULE_FACTS) {
    if (f.kind !== 'history' || f.status !== 'verified') continue;
    const y = historyYear(f); if (y && y <= THIS_YEAR) ev.push({ year: y, text: f.statement, href: href('library', { tab: 'rules', q: f.id }), kind: 'history' });
  }
  ev.sort((a, b) => a.year - b.year || a.kind.localeCompare(b.kind) || a.text.localeCompare(b.text));
  const decades = [...new Set(ev.map((e) => Math.floor(e.year / 10) * 10))];
  return (
    <>
      <p className="small muted measure">Leagues founded and ended, from the league records, on one axis with the verified facts of history from the Research Library. Each line opens its record with the quote and the source.</p>
      <div className="ins-tools"><div className="field"><span className="label">Show</span><Segmented label="Show" value={show} onChange={setShow} options={[{ value: 'all', label: 'All' }, { value: 'leagues', label: 'Leagues' }, { value: 'history', label: 'History' }]} /></div></div>
      {decades.map((d) => <section key={d}><h2 className="rule-top">{d}s</h2>
        <ul className="ins-list">{ev.filter((e) => Math.floor(e.year / 10) * 10 === d).map((e, i) => <li key={i}><span className="t mono">{e.year}</span><span className="r">{e.kind === 'history' ? 'History' : 'League'}</span><span className="d"><a href={e.href}>{e.text}</a></span></li>)}</ul></section>)}
    </>
  );
}

export default function Almanac() {
  const { params } = useRoute();
  const view = (params.view as View) || 'leagues';
  const active = LEAGUES.filter((l) => l.active).length;
  const ENC = LEAGUES.filter((l) => l.sources.some((x) => x.kind === 'encyclopedia')).length;
  return (
    <div className="page">
      <PageHeader code="04 · Almanac" title="Almanac"
        lede={`The hockey world as a reference: ${LEAGUES.length} leagues and competitions (${active} active, ${LEAGUES.length - active} historical). Every fact carries a quote and the page it was read on; team lists carry the season they were read for and will age.`} />
      <details className="lib-filters" style={{ marginBottom: 'var(--s-5)' }}><summary className="small">How far to trust it</summary>
      <p className="small muted measure">How far to trust it: {ENC} of {LEAGUES.length} records rest wholly or partly on an encyclopedia, because the league's own pages could not be read; the source list of each record names the kind of every page. Pages were read through a fetch tool that returns extracts, so a quote can be an infobox value or a close extract rather than a full sentence; where the researcher noticed this, the record's notes say so. Kinds such as “semi-professional” and tiers that no source stated are flagged in the notes.</p>
      </details>
      <ViewTabs label="Views of the Almanac" current={view} items={[
        { id: 'leagues', label: 'Leagues', href: href('almanac'), count: LEAGUES.length },
        { id: 'teams', label: 'Teams', href: href('almanac', { view: 'teams' }), count: TEAMS.length },
        { id: 'timeline', label: 'Timeline', href: href('almanac', { view: 'timeline' }) },
      ]} />
      {view === 'timeline' ? <Timeline /> : view === 'teams' ? <Teams q={params.q ?? ''} id={params.team} /> : <Leagues q={params.q ?? ''} id={params.id} />}
    </div>
  );
}
