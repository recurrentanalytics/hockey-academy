/** Project settings: teams, assumed frame rate, rink, categories, exports. */
import { useState } from 'react';
import { downloadText } from '../../../../records/store.ts';
import { Button, Select } from '../../../../ui/index.tsx';
import { addCategory, defaultCategories, parseList, removeCategory, SHAPES, TONES, updateCategory, type Shape, type Tone } from '../../engine/categories.ts';
import { clipsCsv, exportBaseName, markersCsv, tracksCsv } from '../../engine/csv.ts';
import { exportProject } from '../../engine/io.ts';
import { FPS_NOTE, sanitiseFps } from '../../engine/time.ts';
import { CatBadge, Note, TextField } from '../bits.tsx';
import { useStudio } from '../context.ts';

export function ProjectTool({ onDelete }: { onDelete: () => void }) {
  const s = useStudio();
  const { project } = s;
  const [fps, setFps] = useState(String(project.fps));
  const [label, setLabel] = useState('');
  const [sure, setSure] = useState(false);
  const base = exportBaseName(project);
  return (
    <div className="stack">
      <h4>Project</h4>
      <div className="vas-pair">
        <TextField label="Team A" value={project.teams.A} onChange={(v) => s.apply((p) => ({ ...p, teams: { ...p.teams, A: v } }), 'teamA')} />
        <TextField label="Team B" value={project.teams.B} onChange={(v) => s.apply((p) => ({ ...p, teams: { ...p.teams, B: v } }), 'teamB')} />
      </div>
      <div className="vas-pair">
        <div className="field">
          <label className="label" htmlFor="vas-fps">Assumed frame rate (fps)</label>
          <input id="vas-fps" type="number" min={1} max={240} step="any" value={fps} onChange={(e) => setFps(e.target.value)}
            onBlur={() => { const v = sanitiseFps(fps); setFps(String(v)); s.apply((p) => ({ ...p, fps: v })); }} />
        </div>
        <Select label="Rink drawn" value={project.standard} options={[{ value: 'NHL', label: 'NHL' }, { value: 'IIHF', label: 'IIHF' }]} onChange={(v) => s.apply((p) => ({ ...p, standard: v }))} />
      </div>
      <Note>{FPS_NOTE}</Note>

      <div className="stack vas-tight hair-top">
        <span className="label">Export</span>
        <div className="row">
          <Button small variant="ghost" onClick={() => downloadText(`${base}-markers.csv`, markersCsv(project), 'text/csv')}>Markers CSV</Button>
          <Button small variant="ghost" onClick={() => downloadText(`${base}-clips.csv`, clipsCsv(project), 'text/csv')}>Clips CSV</Button>
          <Button small variant="ghost" onClick={() => downloadText(`${base}-tracks.csv`, tracksCsv(project), 'text/csv')}>Tracks CSV</Button>
          <Button small variant="ghost" onClick={() => downloadText(`${base}.video-project.json`, exportProject(project))}>Project JSON</Button>
        </div>
        <Note>Exports contain annotations and the file's name, size and length — never the video. Timestamps are given as seconds and as mm:ss.t; positions in the normalised frame.</Note>
      </div>

      <div className="stack vas-tight hair-top">
        <span className="label">Situation categories and outcomes</span>
        <ul className="vas-cats">
          {project.categories.map((c) => (
            <li key={c.id}>
              <CatBadge cat={c} />
              <input type="text" aria-label={`Label of ${c.label}`} value={c.label} onChange={(e) => s.apply((p) => ({ ...p, categories: updateCategory(p.categories, c.id, { label: e.target.value }) }), `cat:${c.id}:l`)} />
              <input type="text" className="vas-code mono" aria-label={`Code of ${c.label}`} value={c.code} maxLength={3} onChange={(e) => s.apply((p) => ({ ...p, categories: updateCategory(p.categories, c.id, { code: e.target.value }) }), `cat:${c.id}:c`)} />
              <select aria-label={`Colour of ${c.label}`} value={c.tone} onChange={(e) => s.apply((p) => ({ ...p, categories: updateCategory(p.categories, c.id, { tone: e.target.value as Tone }) }))}>{TONES.map((t) => <option key={t}>{t}</option>)}</select>
              <select aria-label={`Shape of ${c.label}`} value={c.shape} onChange={(e) => s.apply((p) => ({ ...p, categories: updateCategory(p.categories, c.id, { shape: e.target.value as Shape }) }))}>{SHAPES.map((t) => <option key={t}>{t}</option>)}</select>
              <input type="text" className="vas-outs" aria-label={`Outcomes of ${c.label}, comma-separated`} defaultValue={c.outcomes.join(', ')} placeholder="outcomes, comma-separated"
                onBlur={(e) => s.apply((p) => ({ ...p, categories: updateCategory(p.categories, c.id, { outcomes: parseList(e.target.value) }) }))} />
              <Button small variant="quiet" danger aria-label={`Remove ${c.label}`} onClick={() => {
                const r = removeCategory(project.categories, c.id, project.markers);
                if (r.ok) s.apply((p) => ({ ...p, categories: r.categories })); else s.say(r.error);
              }}>Remove</Button>
            </li>
          ))}
        </ul>
        <div className="vas-pair vas-newtrack">
          <TextField label="New category" value={label} onChange={setLabel} placeholder="e.g. Board battle" />
          <Button small variant="ghost" disabled={!label.trim()} onClick={() => { s.apply((p) => ({ ...p, categories: addCategory(p.categories, { label }) })); setLabel(''); }}>Add</Button>
        </div>
        <div className="row"><Button small variant="quiet" onClick={() => s.apply((p) => ({ ...p, categories: [...defaultCategories(), ...p.categories.filter((c) => !defaultCategories().some((d) => d.id === c.id))] }))}>Restore the default set</Button></div>
        <Note>The default set is a working vocabulary, not a standard. Shape and letter code identify a category wherever colour is used.</Note>
      </div>

      <div className="stack vas-tight hair-top">
        <span className="label">Delete</span>
        <div className="row">
          {sure
            ? <><Button small danger onClick={onDelete}>Yes, delete these annotations</Button><Button small variant="ghost" onClick={() => setSure(false)}>Keep</Button></>
            : <Button small variant="ghost" danger onClick={() => setSure(true)}>Delete this project…</Button>}
        </div>
        <Note>Deleting removes the annotations from the Academy's records. Your video file is not touched — the Academy never had it.</Note>
      </div>
    </div>
  );
}
