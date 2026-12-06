/** The clips table: filter by tag, play, loop, edit, delete. */
import { useState } from 'react';
import { downloadText } from '../../../../records/store.ts';
import { Button, Empty } from '../../../../ui/index.tsx';
import { clipsCsv, exportBaseName } from '../../engine/csv.ts';
import { allTags, checkClipRange, newDecision, parseTags, removeClip, updateClip, upsertDecision, type Clip } from '../../engine/project.ts';
import { formatDuration } from '../../engine/time.ts';
import { TextField, TimeInput, TimeLink } from '../bits.tsx';
import { useStudio } from '../context.ts';
import { usePlayer } from '../player.ts';

function ClipEditor({ clip, onClose }: { clip: Clip; onClose: () => void }) {
  const s = useStudio();
  const [title, setTitle] = useState(clip.title);
  const [tags, setTags] = useState(clip.tags.join(', '));
  const [note, setNote] = useState(clip.note);
  const [start, setStart] = useState(clip.start);
  const [end, setEnd] = useState(clip.end);
  const problem = checkClipRange(start, end, s.duration > 0 ? s.duration : undefined);
  const save = () => {
    if (problem) return;
    s.apply((p) => updateClip(p, clip.id, { title, tags: parseTags(tags), note, start, end }));
    onClose();
  };
  return (
    <form className="stack vas-form vas-clipedit" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <TextField label="Title" value={title} onChange={setTitle} />
      <div className="vas-pair">
        <div className="row vas-timepair">
          <TimeInput label="Start" value={start} onCommit={setStart} />
          <Button small variant="quiet" disabled={!s.hasVideo} onClick={() => setStart(s.now())}>= now</Button>
        </div>
        <div className="row vas-timepair">
          <TimeInput label="End" value={end} onCommit={setEnd} />
          <Button small variant="quiet" disabled={!s.hasVideo} onClick={() => setEnd(s.now())}>= now</Button>
        </div>
      </div>
      {problem ? <div className="small vas-bad" role="alert">{problem}</div> : null}
      <TextField label="Tags" value={tags} onChange={setTags} placeholder="comma-separated, e.g. breakout, pp" list="vas-tags" />
      <datalist id="vas-tags">{allTags(s.project).map((t) => <option key={t} value={t} />)}</datalist>
      <TextField label="Note" value={note} onChange={setNote} />
      <div className="row">
        <Button small type="submit" disabled={Boolean(problem)}>Save clip</Button>
        <Button small variant="ghost" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  );
}

export function ClipsTool() {
  const s = useStudio();
  const { project } = s;
  const [wanted, setTag] = useState('');
  const range = usePlayer(s.player, (p) => p.range);
  const tags = allTags(project);
  const tag = tags.includes(wanted) ? wanted : '';
  const rows = tag ? project.clips.filter((c) => c.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) : project.clips;
  if (project.clips.length === 0) {
    return (
      <Empty title="No clips yet">
        Set an in point (<kbd>I</kbd>) and an out point (<kbd>O</kbd>) while watching, then save the stretch as a clip (<kbd>C</kbd>).
        A clip is only a pair of timestamps with a title — no video is cut or copied.
      </Empty>
    );
  }
  return (
    <div className="stack">
      <div className="spread">
        <div className="vas-filters">
          <label><span className="label">Tag</span>
            <select value={tag} onChange={(e) => setTag(e.target.value)}>
              <option value="">All tags</option>
              {tags.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
        </div>
        <Button small variant="ghost" onClick={() => downloadText(`${exportBaseName(project)}-clips.csv`, clipsCsv(project), 'text/csv')}>Export clips CSV</Button>
      </div>
      <span className="small muted">{rows.length} of {project.clips.length} clips · a clip is two timestamps and a title; no video is cut or copied</span>
      <ul className="vas-cliplist">
        {rows.map((c) => {
          const on = range?.label === c.id;
          return (
            <li key={c.id} data-on={on}>
              <div className="vas-cliphead">
                <div>
                  <b className="vas-cliptitle">{c.title}</b>
                  <div className="small"><TimeLink t={c.start} end={c.end} onSeek={s.seek} /> <span className="muted mono">· {formatDuration(c.end - c.start)}</span></div>
                  {c.tags.length ? <div className="vas-tagrow">{c.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div> : null}
                  {c.note ? <div className="small muted">{c.note}</div> : null}
                </div>
                <div className="vas-rowact">
                  <Button small variant="ghost" onClick={() => s.playClip(c.id, false)}>Play</Button>
                  <Button small variant="ghost" aria-pressed={on && range?.loop} onClick={() => (on && range?.loop ? s.player.clearRange() : s.playClip(c.id, true))}>Loop</Button>
                  <Button small variant="quiet" onClick={() => s.setEditingClip(s.editingClip === c.id ? null : c.id)}>Edit</Button>
                  <Button small variant="quiet" onClick={() => {
                    if (!project.decisions.some((d) => d.target.kind === 'clip' && d.target.id === c.id)) s.apply((p) => upsertDecision(p, newDecision({ kind: 'clip', id: c.id })));
                    s.setTab('decisions');
                  }}>Analyse</Button>
                  <Button small variant="quiet" danger aria-label={`Delete clip ${c.title}`} onClick={() => { s.apply((p) => removeClip(p, c.id)); s.say(`Clip “${c.title}” deleted. Undo brings it back.`); }}>Delete</Button>
                </div>
              </div>
              {s.editingClip === c.id ? <ClipEditor clip={c} onClose={() => s.setEditingClip(null)} /> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
