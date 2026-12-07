import { useEffect, useMemo, useState, type ReactNode } from 'react';
import './institute/institute.css';
import { href } from '../app/router.ts';
import { teamFor } from '../content/almanac.ts';
import { LEVELS } from '../content/path.ts';
import { PROMPTS } from '../content/watching.ts';
import { course as courseById } from '../content/index.ts';
import { COMPANION_LEAGUES, fetchCached, outcome, parseGames, parseStandings, splitSchedule, urls, type CompanionLeague, type Fetched, type Game, type StandingRow } from '../companion/espn.ts';
import { records, useCollection, type Doc } from '../records/store.ts';
import { useLedger } from '../learning/ledger.ts';
import { courseStanding, useProgress } from '../learning/progress.ts';
import { currentLevel } from '../learning/standing.ts';
import { Button, Empty, LinkButton, PageHeader, Select } from '../ui/index.tsx';

/**
 * Your Team: follow one NHL or PWHL team — its next games, its last results, its place in the table —
 * and watch each game with the Game Log at your level. Data from ESPN’s public site API, read on demand.
 */

interface Follow extends Doc { league: CompanionLeague; teamId: string; name: string; abbr: string }
type Load<T> = { state: 'idle' } | { state: 'loading' } | { state: 'error'; message: string } | ({ state: 'ok' } & Fetched<T>);

function useFetched<T>(url: string | null, parse: (j: never) => T, nonce: number): Load<T> {
  const [s, set] = useState<Load<T>>({ state: 'idle' });
  useEffect(() => {
    if (!url) { set({ state: 'idle' }); return; }
    let live = true; set({ state: 'loading' });
    fetchCached(url, parse as (j: unknown) => T).then((r) => live && set({ state: 'ok', ...r }), (e: Error) => live && set({ state: 'error', message: e.message }));
    return () => { live = false; };
  }, [url, nonce]); // eslint-disable-line react-hooks/exhaustive-deps
  return s;
}

const when = (iso: string) => new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const localDay = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export default function Team() {
  const follows = useCollection<Follow>('follow');
  const saved = follows.find((f) => f.id === 'team');
  const [league, setLeague] = useState<CompanionLeague>(saved?.league ?? 'nhl');
  useEffect(() => { if (saved) setLeague(saved.league); }, [saved?.league]); // eslint-disable-line react-hooks/exhaustive-deps
  const [nonce, setNonce] = useState(0);
  const ledger = useLedger(); const progress = useProgress();
  const level = useMemo(() => currentLevel(LEVELS, (id) => courseById(id)?.status === 'open', (id) => { const c = courseById(id); return !!c && c.status === 'open' && courseStanding(c, progress, ledger).state === 'examined'; }), [ledger, progress]);

  const table = useFetched(urls.standings(league), parseStandings, nonce);
  const team = saved && saved.league === league ? saved : undefined;
  const sched = useFetched(team ? urls.schedule(league, team.teamId) : null, parseGames, nonce);
  const today = useFetched(urls.scoreboard(league), parseGames, nonce);

  const teams = table.state === 'ok' ? [...table.data].sort((a, b) => a.name.localeCompare(b.name)) : [];
  const choose = (id: string) => {
    const t = teams.find((x) => x.teamId === id);
    if (t) void records().save<Follow>('follow', { id: 'team', league, teamId: t.teamId, name: t.name, abbr: t.abbr });
    else void records().remove('follow', 'team');
  };
  const almanac = (name: string) => { const t = teamFor(league, name); return t ? <a href={href('almanac', { view: 'teams', team: t.id })}>{name}</a> : <>{name}</>; };
  const report = (g: Game) => href('gamelog', { new: '1', league, home: g.home.name, away: g.away.name, date: localDay(g.date), level: String(level.id) });

  return (
    <div className="page">
      <PageHeader code="15 · Your Team" title="Your Team"
        lede="Follow one team through its season: the next games, the last results, the table — and watch each game with the Game Log at your level of the learning path." />

      <div className="ins-tools">
        <Select label="League" value={league} onChange={(v) => setLeague(v as CompanionLeague)} options={COMPANION_LEAGUES.map((l) => ({ value: l.id, label: l.label }))} />
        <Select label="Team" value={team?.teamId ?? ''} onChange={choose}
          options={[{ value: '', label: table.state === 'ok' ? '— choose your team —' : table.state === 'loading' ? 'Loading teams…' : '— no team list —' }, ...teams.map((t) => ({ value: t.teamId, label: t.name }))]} />
        <Button variant="ghost" onClick={() => setNonce((n) => n + 1)}>Refresh</Button>
      </div>

      {team ? <TeamView team={team} sched={sched} table={table} almanac={almanac} report={report} level={level.id} levelTitle={level.title} /> : (
        <Empty title="No team chosen">Choose a league and a team. Your choice stays on this device. The DEL has no feed that a browser may read; for the DEL, use the <a href={href('almanac', { id: 'del' })}>Almanac</a> and the <a href={href('gamelog')}>Game Log</a>.</Empty>
      )}

      <section aria-labelledby="today-h" style={{ marginTop: 'var(--s-7)' }}>
        <h2 id="today-h" className="rule-top">On the {COMPANION_LEAGUES.find((l) => l.id === league)?.label} scoreboard</h2>
        {today.state === 'ok' ? (today.data.length ? (
          <ul className="ins-list team-games">{today.data.map((g) => <GameRow key={g.id} g={g} mine={team?.teamId} report={report} />)}</ul>
        ) : <p className="muted">No games on the league’s current scoreboard.</p>) : <Status s={today} />}
      </section>

      <p className="small faint" style={{ marginTop: 'var(--s-7)' }}>
        Data: ESPN’s public site API, read on demand from this device; unofficial and unchecked by the Academy, so times and scores can be late or wrong.
        {[table, sched, today].some((s) => s.state === 'ok' && s.cached) ? ' Offline: showing the copy kept on this device.' : ''}
        {' '}Times are in your time zone. Nothing about you is sent.
      </p>
    </div>
  );
}

function Status({ s }: { s: Load<unknown> }) {
  if (s.state === 'loading') return <p className="muted">Loading…</p>;
  if (s.state === 'error') return <p className="muted">No data: the feed could not be reached ({s.message}) and no copy is kept on this device yet.</p>;
  return null;
}

function GameRow({ g, mine, report }: { g: Game; mine?: string; report: (g: Game) => string }) {
  const ours = !!mine && (g.home.id === mine || g.away.id === mine);
  const o = ours ? outcome(g, mine!) : null;
  return (
    <li data-mine={ours || undefined}>
      <span className="t"><span className="mono">{g.away.abbr}</span> at <span className="mono">{g.home.abbr}</span>{g.state !== 'pre' ? <span className="mono team-score"> {g.away.score ?? '–'}–{g.home.score ?? '–'}</span> : null}{o ? <span className="team-out" data-o={o}>{o}</span> : null}</span>
      <span className="r small faint">{g.state === 'in' ? <b className="team-live">Live · {g.detail}</b> : g.state === 'post' ? g.detail : when(g.date)}</span>
      <span className="d small">{g.away.name} at {g.home.name}{g.venue ? ` · ${g.venue}` : ''}{g.broadcasts.length ? ` · ${g.broadcasts.join(', ')}` : ''} · <a href={report(g)}>Game report</a></span>
    </li>
  );
}

function TeamView({ team, sched, table, almanac, report, level, levelTitle }: {
  team: Follow; sched: Load<Game[]>; table: Load<StandingRow[]>; almanac: (n: string) => ReactNode; report: (g: Game) => string; level: number; levelTitle: string;
}) {
  const split = sched.state === 'ok' ? splitSchedule(sched.data, new Date()) : null;
  const next = split?.live[0] ?? split?.upcoming[0];
  const row = table.state === 'ok' ? table.data.find((r) => r.teamId === team.teamId) : undefined;
  const group = row && table.state === 'ok' ? table.data.filter((r) => r.group === row.group) : [];
  const watch = (PROMPTS[level] ?? []).filter((p) => p.phase !== 'after').slice(0, 3);
  const form = split?.results ?? [];
  return (
    <div className="team-view">
      <section className="team-hero" aria-label="Your team">
        <div className="label">Your team</div>
        <h2 className="team-name">{almanac(team.name)}</h2>
        {row ? <p className="team-line"><b>{group.indexOf(row) + 1}.</b> in the {row.group} · {row.pts} {row.pts === 1 ? 'point' : 'points'} from {row.gp} {row.gp === 1 ? 'game' : 'games'} · {row.w}–{row.l}–{row.otl}{row.streak ? ` · streak ${row.streak}` : ''}</p> : null}
        {form.length ? <p className="team-form" aria-label={`Last ${form.length} results, newest first`}>{form.map((g) => { const o = outcome(g, team.teamId); return <span key={g.id} className="team-out" data-o={o ?? ''} title={`${g.away.abbr} ${g.away.score}–${g.home.score} ${g.home.abbr} · ${g.detail}`}>{o}</span>; })}<span className="small faint"> newest first</span></p> : null}
      </section>

      <section className="team-next" aria-labelledby="next-h">
        <h2 id="next-h" className="rule-top">{split?.live.length ? 'Live now' : 'Next game'}</h2>
        {next ? (
          <div className="team-card">
            <div className="team-card-when">{next.state === 'in' ? <b className="team-live">Live · {next.detail}</b> : when(next.date)}</div>
            <div className="team-card-match">{next.away.name} <span className="faint">at</span> {next.home.name}{next.state === 'in' ? <span className="mono team-score"> {next.away.score}–{next.home.score}</span> : null}</div>
            <div className="small muted">{[next.venue, next.broadcasts.join(', ')].filter(Boolean).join(' · ')}</div>
            <div className="label" style={{ marginTop: 'var(--s-4)' }}>Watch for · level {level}, {levelTitle}</div>
            <ul className="team-watch">{watch.map((p) => <li key={p.id}>{p.text}</li>)}</ul>
            <LinkButton href={report(next)}>Start the game report</LinkButton>
          </div>
        ) : sched.state === 'ok' ? <p className="muted">No upcoming game in the schedule.</p> : <Status s={sched} />}
        {split && split.upcoming.length > 1 ? <ul className="ins-list team-games">{split.upcoming.slice(next?.state === 'pre' ? 1 : 0).map((g) => <GameRow key={g.id} g={g} mine={team.teamId} report={report} />)}</ul> : null}
      </section>

      <section aria-labelledby="res-h">
        <h2 id="res-h" className="rule-top">Recent results</h2>
        {form.length ? <ul className="ins-list team-games">{form.map((g) => <GameRow key={g.id} g={g} mine={team.teamId} report={report} />)}</ul> : <Status s={sched} />}
      </section>

      <section aria-labelledby="tab-h">
        <h2 id="tab-h" className="rule-top">{row?.group ?? 'Standings'}</h2>
        {group.length ? (
          <div className="ins-scroll">
            <table className="team-table">
              <thead><tr><th scope="col">#</th><th scope="col">Team</th><th scope="col" title="Games played">GP</th><th scope="col">W</th><th scope="col">L</th><th scope="col" title="Lost after regulation">OTL</th><th scope="col">PTS</th><th scope="col" title="Goals for and against" className="team-gfga">GF–GA</th></tr></thead>
              <tbody>{group.map((r, i) => (
                <tr key={r.teamId} data-mine={r.teamId === team.teamId || undefined}><td>{i + 1}</td><th scope="row">{r.name}</th><td>{r.gp}</td><td>{r.w}</td><td>{r.l}</td><td>{r.otl}</td><td><b>{r.pts}</b></td><td className="team-gfga">{r.gf}–{r.ga}</td></tr>
              ))}</tbody>
            </table>
          </div>
        ) : <Status s={table} />}
        <p className="small faint">Ordered by points, then fewer games played; the league’s own tie-breakers are not applied.</p>
      </section>
    </div>
  );
}
