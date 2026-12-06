/** The markers table: filter, seek, edit, delete. */
import { useState } from 'react';
import { Button, Empty } from '../../../../ui/index.tsx';
import { categoryOf } from '../../engine/categories.ts';
import { markersCsv, exportBaseName } from '../../engine/csv.ts';
import { removeMarker, type Team } from '../../engine/project.ts';
import { filterMarkers } from '../../engine/summary.ts';
import { formatTime } from '../../engine/time.ts';
import { downloadText } from '../../../../records/store.ts';
import { CatBadge, TimeLink } from '../bits.tsx';
import { useStudio } from '../context.ts';

export function MarkersTool() {
  const s = useStudio();
  const { project } = s;
  const [category, setCategory] = useState('');
  const [team, setTeam] = useState<'' | Team | 'none'>('');
  const [text, setText] = useState('');
  const rows = filterMarkers(project.markers, { category: category || undefined, team: team || undefined, text });
  const used = project.categories.filter((c) => project.markers.some((m) => m.category === c.id));
  if (project.markers.length === 0) {
    return <Empty title="No markers yet">Press <kbd>M</kbd> while the video plays to mark an event; it appears here and on the timeline.</Empty>;
  }
  return (
    <div className="stack">
      <div className="vas-filters">
        <label><span className="label">Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {used.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.label}</option>)}
          </select>
        </label>
        <label><span className="label">Team</span>
          <select value={team} onChange={(e) => setTeam(e.target.value as typeof team)}>
            <option value="">All</option><option value="A">A · {project.teams.A}</option><option value="B">B · {project.teams.B}</option><option value="none">No team</option>
          </select>
        </label>
        <label><span className="label">Contains</span>
          <input type="search" value={text} placeholder="note, player, outcome" onChange={(e) => setText(e.target.value)} />
        </label>
      </div>
      <div className="spread">
        <span className="small muted">{rows.length} of {project.markers.length} markers</span>
        <Button small variant="ghost" onClick={() => downloadText(`${exportBaseName(project)}-markers.csv`, markersCsv(project), 'text/csv')}>Export markers CSV</Button>
      </div>
      <div className="tbl-wrap">
        <table className="tbl vas-compact">
          <thead><tr><th>Time</th><th>Situation</th><th>Outcome</th><th>Team</th><th>Player</th><th>Pos.</th><th>Note</th><th /></tr></thead>
          <tbody>
            {rows.map((m) => {
              const cat = categoryOf(project.categories, m.category);
              return (
                <tr key={m.id} data-on={s.selectedMarker === m.id}>
                  <td><TimeLink t={m.t} onSeek={s.seek} /></td>
                  <td><CatBadge cat={cat} label /></td>
                  <td>{m.outcome ?? <span className="faint">—</span>}</td>
                  <td>{m.team ? <span title={project.teams[m.team]}>{m.team}</span> : <span className="faint">—</span>}</td>
                  <td>{m.player ?? <span className="faint">—</span>}</td>
                  <td className="mono" title={m.pos ? 'Normalised rink metres (Team A attacks +x)' : 'No position'}>{m.pos ? `${m.pos.x.toFixed(0)}, ${m.pos.y.toFixed(0)}` : <span className="faint">—</span>}</td>
                  <td className="vas-notecell">{m.note}</td>
                  <td className="vas-rowact">
                    <Button small variant="quiet" onClick={() => { s.selectMarker(m.id); s.setTab('mark'); }}>Edit</Button>
                    <Button small variant="quiet" danger aria-label={`Delete marker at ${formatTime(m.t)}`} onClick={() => { s.apply((p) => removeMarker(p, m.id)); s.say(`Marker at ${formatTime(m.t)} deleted. Undo brings it back.`); }}>Delete</Button>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 ? <tr><td colSpan={8} className="muted">No marker matches these filters.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
