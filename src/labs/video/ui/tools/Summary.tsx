/** Summaries of the student's markers: the rink plot, counts, entries by type, time between events. */
import { useState } from 'react';
import { Rink, RinkLabel } from '../../../../rink/Rink.tsx';
import { Empty, fmt, Segmented, Stat } from '../../../../ui/index.tsx';
import { categoryOf } from '../../engine/categories.ts';
import type { Team } from '../../engine/project.ts';
import { entrySummary, MIN_N, summarise, timeBetween, type Share } from '../../engine/summary.ts';
import { formatDuration, formatTime } from '../../engine/time.ts';
import { CatBadge, Note, RinkMark } from '../bits.tsx';
import { useStudio } from '../context.ts';

type TeamFilter = 'all' | Team;

/** A share as text: the count always; the percentage only when n is large enough to bear one. */
function ShareCell({ s }: { s: Share }) {
  if (s.n === 0) return <span className="faint">—</span>;
  return s.rate !== null
    ? <span title={`${s.count} of ${s.n}`}>{fmt.pct(s.rate)} <span className="faint">({s.count})</span></span>
    : <span title={`n = ${s.n} is below ${MIN_N}: no rate is shown`}>{s.count} <span className="faint">of {s.n}</span></span>;
}

export function PositionsPlot({ team }: { team: TeamFilter }) {
  const s = useStudio();
  const { project } = s;
  const [only, setOnly] = useState('');
  const placed = project.markers.filter((m) => m.pos && (team === 'all' || m.team === team));
  const cats = project.categories.filter((c) => placed.some((m) => m.category === c.id));
  const category = cats.some((c) => c.id === only) ? only : '';
  const shown = category ? placed.filter((m) => m.category === category) : placed;
  return (
    <div className="stack vas-tight">
      <div className="spread">
        <span className="label">Tagged positions <span className="mono faint">{shown.length} of {project.markers.length} markers have one{category || team !== 'all' ? ' (filtered)' : ''}</span></span>
      </div>
      <Rink standard={project.standard} className="vas-rink-plot" ariaLabel={`Rink plot of ${shown.length} tagged positions, normalised so that Team A attacks to the right`}>
        <RinkLabel x={21} y={-10.6} size={1.7} className="vas-rink-note">{`${project.teams.A} attacks →`}</RinkLabel>
        <RinkLabel x={-21} y={-10.6} size={1.7} className="vas-rink-note">{`← ${project.teams.B} attacks`}</RinkLabel>
        {shown.map((m) => {
          const cat = categoryOf(project.categories, m.category);
          const p = m.pos!;
          return (
            <g key={m.id} className="vas-mark vas-plotmark" data-tone={cat.tone} data-team={m.team ?? 'none'} tabIndex={0} role="button"
              aria-label={`${formatTime(m.t)} ${cat.label}${m.outcome ? `, ${m.outcome}` : ''}`}
              onPointerDown={(e) => { e.stopPropagation(); s.seek(m.t); s.selectMarker(m.id); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { s.seek(m.t); s.selectMarker(m.id); } }}>
              <title>{`${formatTime(m.t)} · ${cat.label}${m.outcome ? ` (${m.outcome})` : ''}${m.team ? ` · ${project.teams[m.team]}` : ''}${m.player ? ` · ${m.player}` : ''}`}</title>
              <RinkMark shape={cat.shape} x={p.x} y={p.y} r={0.85} />
              <RinkLabel x={p.x + 1.3} y={p.y} size={1.5} anchor="start">{cat.code}</RinkLabel>
            </g>
          );
        })}
      </Rink>
      {cats.length > 0 ? (
        <div className="vas-legend" role="group" aria-label="Show one category">
          <button type="button" className="vas-chipbtn" aria-pressed={category === ''} onClick={() => setOnly('')}>All</button>
          {cats.map((c) => (
            <button key={c.id} type="button" className="vas-chipbtn" aria-pressed={category === c.id} onClick={() => setOnly(category === c.id ? '' : c.id)}>
              <CatBadge cat={c} /> {c.label} <span className="mono faint">{placed.filter((m) => m.category === c.id).length}</span>
            </button>
          ))}
        </div>
      ) : <Note>No marker has a position yet. Tap the small rink in the Mark panel when you tag an event.</Note>}
      <Note>
        Plotted in the normalised frame: every position is turned so that {project.teams.A} attacks to the right, whatever the period.
        Each point is a tap on a small diagram — a rough placement by eye, not a measured location. Shape and letter identify the category; press a point to see the moment.
      </Note>
    </div>
  );
}

export function SummaryTool() {
  const s = useStudio();
  const { project } = s;
  const [team, setTeam] = useState<TeamFilter>('all');
  const [gapCat, setGapCat] = useState('');
  const t = team === 'all' ? undefined : team;
  const sum = summarise(project, t);
  const entries = entrySummary(project, t);
  const pool = project.markers.filter((m) => (!t || m.team === t) && (!gapCat || m.category === gapCat));
  const gaps = timeBetween(pool);
  if (project.markers.length === 0) {
    return <Empty title="Nothing to summarise yet">Summaries count your own markers. Mark some events first.</Empty>;
  }
  const rows = sum.byCategory.filter((c) => c.count > 0);
  return (
    <div className="stack vas-summary">
      <div className="spread">
        <h4>Summary of your markers</h4>
        <Segmented<TeamFilter> label="Team" value={team} onChange={setTeam}
          options={[{ value: 'all', label: 'Both' }, { value: 'A', label: `A · ${project.teams.A}` }, { value: 'B', label: `B · ${project.teams.B}` }]} />
      </div>
      <Note>
        These are counts of what one observer chose to mark in this footage — a description of your notes, not a measurement of the game.
        A percentage is shown only where n ≥ {MIN_N}; below that you see the count “k of n”.
      </Note>
      <div className="grid vas-stats">
        <Stat label="Markers" value={sum.total} note={team === 'all' ? `A ${sum.teams.A} · B ${sum.teams.B} · no team ${sum.teams.none}` : `of ${project.markers.length} in the project`} />
        <Stat label="Clips" value={project.clips.length} />
        <Stat label="With a position" value={project.markers.filter((m) => m.pos && (!t || m.team === t)).length} />
      </div>

      <PositionsPlot team={team} />

      <div className="stack vas-tight">
        <span className="label">Counts by situation and outcome</span>
        <div className="tbl-wrap">
          <table className="tbl vas-compact">
            <thead><tr><th>Situation</th><th className="n">n</th>{team === 'all' ? <><th className="n">A</th><th className="n">B</th></> : null}<th>Outcomes</th></tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.category.id}>
                  <td><CatBadge cat={c.category} label /></td>
                  <td className="n">{c.count}</td>
                  {team === 'all' ? <><td className="n">{c.teamA}</td><td className="n">{c.teamB}</td></> : null}
                  <td className="vas-outcomes">
                    {c.outcomes.filter((o) => o.count > 0).map((o) => <span key={o.key}>{o.key}: <ShareCell s={o} /></span>)}
                    {c.count < MIN_N && c.outcomes.some((o) => o.count > 0) ? <span className="tag prep">n &lt; {MIN_N}</span> : null}
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? <tr><td colSpan={5} className="muted">No markers for this team.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>

      <div className="stack vas-tight">
        <span className="label">Zone entries by type</span>
        {entries.total.n === 0 ? <Note>No zone entries marked{t ? ' for this team' : ''}.</Note> : (
          <div className="tbl-wrap">
            <table className="tbl vas-compact">
              <thead><tr><th>Type</th><th className="n">n</th><th className="n">Share of entries</th>{entries.outcomeKeys.map((k) => <th key={k} className="n">{k}</th>)}<th /></tr></thead>
              <tbody>
                {[...entries.rows, entries.total].map((r) => (
                  <tr key={r.type} className={r.type === 'all' ? 'vas-total' : undefined}>
                    <td>{r.label}</td>
                    <td className="n">{r.n}</td>
                    <td className="n">{r.type === 'all' ? '—' : <ShareCell s={r.ofEntries} />}</td>
                    {r.outcomes.map((o) => <td key={o.key} className="n"><ShareCell s={o} /></td>)}
                    <td>{r.lowN && r.n > 0 ? <span className="tag prep" title={`Fewer than ${MIN_N} observations: rates are not shown`}>n &lt; {MIN_N}</span> : null}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="stack vas-tight">
        <div className="spread">
          <span className="label">Time between events</span>
          <label className="vas-inline"><span className="sr-only">Events to consider</span>
            <select value={gapCat} onChange={(e) => setGapCat(e.target.value)}>
              <option value="">All markers</option>
              {project.categories.filter((c) => project.markers.some((m) => m.category === c.id)).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
        </div>
        {gaps.n === 0 ? <Note>At least two events are needed.</Note> : (
          <div className="grid vas-stats">
            <Stat label="Gaps" value={gaps.n} note={`between ${gaps.events} events`} />
            <Stat label="Median" value={formatDuration(gaps.median ?? 0)} />
            <Stat label="Mean" value={formatDuration(gaps.mean ?? 0)} />
            <Stat label="Shortest – longest" value={`${(gaps.min ?? 0).toFixed(1)} – ${(gaps.max ?? 0).toFixed(1)}`} unit="s" />
          </div>
        )}
        <Note>Video time, not game time: stoppages, replays and cuts in the footage are included in the gaps.{gaps.n > 0 && gaps.n < MIN_N ? ` With only ${gaps.n} gap${gaps.n === 1 ? '' : 's'}, read these as a description of a few moments, nothing more.` : ''}</Note>
      </div>
    </div>
  );
}
