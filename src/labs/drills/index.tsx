/**
 * Drill Designer — the tactical board with cones, nets and puck piles, plus the sheet a coach needs:
 * objective, progressions, coaching points, common mistakes. A drill is a design, not a finding.
 */
import { useEffect, useRef, useState } from 'react';
import { Button, EvidenceChip, PageHeader, Panel, Segmented, Select } from '../../ui/index.tsx';
import { navigate, useRoute } from '../../app/router.ts';
import { downloadText, records, useCollection } from '../../records/store.ts';
import { submitArtefact } from '../../learning/ledger.ts';
import type { RinkView } from '../../rink/Rink.tsx';
import type { Standard } from '../../rink/rulebook.ts';
import { adaptScenario, blankScenario, uid, type DrillSheet, type Scenario } from '../tactics/engine/model.ts';
import { LIBRARY, libraryScenario } from '../tactics/engine/library.ts';
import { conceptsFor, parseScenario } from '../tactics/engine/meta.ts';
import { Board, SHOW_PLAIN } from '../tactics/ui/Board.tsx';
import { Timeline } from '../tactics/ui/Timeline.tsx';
import { PieceInspector, Toolbar } from '../tactics/ui/Tools.tsx';
import { useEditor } from '../tactics/ui/useEditor.ts';
import { useNarrow } from '../tactics/ui/useNarrow.ts';
import { drillMarkdown, toLines } from './sheet.ts';
import '../tactics/ui/board.css';
import './drills.css';

const VIEWS: { value: RinkView; label: string }[] = [
  { value: 'full', label: 'Full ice' }, { value: 'right', label: 'Half ice' }, { value: 'right-zone', label: 'One zone' }, { value: 'neutral', label: 'Neutral zone' },
];
const EMPTY_SHEET: DrillSheet = { objective: '', difficulty: 'introductory', ageGroup: '', duration: '', equipment: '', progressions: [], coachingPoints: [], commonMistakes: [] };

function Lines({ label, value, onFocus, onChange, placeholder }: { label: string; value: string[]; onFocus: () => void; onChange: (v: string[]) => void; placeholder: string }) {
  // keep the raw text while typing, so a trailing newline is not eaten
  const [text, setText] = useState(value.join('\n'));
  const last = useRef(value);
  useEffect(() => { if (value !== last.current && value.join('\n') !== toLines(text).join('\n')) setText(value.join('\n')); last.current = value; }, [value, text]);
  return (
    <label className="field"><span className="label">{label}</span>
      <textarea rows={3} value={text} placeholder={placeholder} onFocus={onFocus} onChange={(e) => { setText(e.target.value); onChange(toLines(e.target.value)); }} />
      <span className="hint">One per line.</span>
    </label>
  );
}

export default function DrillDesigner() {
  const route = useRoute();
  const drills = useCollection<Scenario>('drills');
  const ed = useEditor(records().get<Scenario>('drills', route.params.drill ?? '') ?? blankScenario('drill', 'NHL'));
  const s = ed.scenario;
  const d = s.drill ?? EMPTY_SHEET;
  const narrow = useNarrow();
  const [status, setStatus] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const saved = drills.some((x) => x.id === s.id);

  const wanted = route.params.drill;
  useEffect(() => {
    if (!wanted || wanted === ed.scenario.id) return;
    const next = records().get<Scenario>('drills', wanted); if (next) ed.load(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);

  const leave = () => !ed.dirty || window.confirm('Leave this drill without saving your changes?');
  const open = (id: string) => {
    if (!leave()) return;
    if (id === 'new') { ed.load(blankScenario('drill', s.standard)); navigate('lab-drills', {}, true); setStatus(''); return; }
    if (id.startsWith('lib:')) {
      const src = libraryScenario(id.slice(4)); if (!src) return;
      ed.load({ ...src, id: uid('drill-'), kind: 'drill', origin: 'student', title: `${src.title} — drill`, family: 'Own work', drill: { ...EMPTY_SHEET }, questions: [], notes: '' });
      setStatus('Started from a library scenario. Not yet saved.'); navigate('lab-drills', {}, true); return;
    }
    const next = records().get<Scenario>('drills', id); if (!next) return;
    ed.load(next); setStatus(''); navigate('lab-drills', { drill: id }, true);
  };
  const save = async () => {
    const now = new Date().toISOString();
    const doc: Scenario = { ...s, kind: 'drill', origin: 'student', drill: d, createdAt: s.createdAt ?? now, updatedAt: now };
    await records().save('drills', doc);
    ed.markSaved(doc); setStatus(`Saved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`);
    navigate('lab-drills', { drill: doc.id }, true);
  };
  const remove = async () => {
    if (!saved || !window.confirm(`Delete “${s.title}” from your records?`)) return;
    await records().remove('drills', s.id);
    ed.load(blankScenario('drill', s.standard)); navigate('lab-drills', {}, true);
  };
  const importFile = async (file: File) => {
    try {
      const doc = parseScenario(JSON.parse(await file.text()));
      ed.load({ ...doc, id: uid('drill-'), kind: 'drill', origin: 'student', drill: doc.drill ?? { ...EMPTY_SHEET } }); setStatus('Imported. Not yet saved.');
    } catch (e) { setStatus(`Import failed: ${(e as Error).message}.`); }
  };
  const fileIt = async () => {
    if (!saved || ed.dirty) { setStatus('Save the drill first: the transcript files what is in your records.'); return; }
    await submitArtefact({ collection: 'drills', id: s.id, label: s.title, concepts: conceptsFor(s), note: d.objective.slice(0, 400) });
    setStatus('Filed in the transcript as a laboratory artefact (self-assessed until an Examiner grades it).');
  };
  const sheet = (p: Partial<DrillSheet>) => ed.change({ ...s, drill: { ...d, ...p } });
  const name = s.title.replace(/[^\w-]+/g, '-').toLowerCase() || 'drill';

  return (
    <div className="page wide dr">
      <PageHeader code="L7 · Laboratory" title="Drill Designer"
        lede="Draw a practice drill to scale, step by step, and write the sheet that goes with it: what it is for, how it progresses, what to watch." />

      <div className="dr-bar">
        <label className="field dr-select"><span className="label">Drill</span>
          <select value={saved ? s.id : ''} onChange={(e) => open(e.target.value)}>
            {!saved ? <option value="">{s.title} (unsaved)</option> : null}
            <option value="new">New blank drill</option>
            {drills.length ? <optgroup label="My drills">{drills.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</optgroup> : null}
            <optgroup label="Start from a library scenario">{LIBRARY.map((x) => <option key={x.id} value={`lib:${x.id}`}>{x.title}</option>)}</optgroup>
          </select>
        </label>
        <div className="row" style={{ gap: 6 }}>
          <Button small onClick={save} disabled={saved && !ed.dirty}>Save</Button>
          <Button small variant="quiet" onClick={() => downloadText(`${name}.md`, drillMarkdown(s), 'text/markdown')}>Export sheet</Button>
          <Button small variant="quiet" onClick={() => downloadText(`${name}.json`, JSON.stringify(s, null, 2))}>Export file</Button>
          <Button small variant="quiet" onClick={() => fileInput.current?.click()}>Import</Button>
          {saved ? <Button small variant="quiet" danger onClick={remove}>Delete</Button> : null}
          <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => { const fl = e.target.files?.[0]; if (fl) void importFile(fl); e.target.value = ''; }} />
        </div>
        <div className="row" style={{ gap: 'var(--s-3)', marginLeft: 'auto' }}>
          <Segmented label="Area" value={s.view} options={VIEWS} onChange={(v) => ed.commit({ ...s, view: v })} />
          <Segmented label="Rink standard" value={s.standard} options={[{ value: 'NHL', label: 'NHL' }, { value: 'IIHF', label: 'IIHF' }]} onChange={(v) => ed.commit(adaptScenario(s, v as Standard))} />
        </div>
      </div>
      {status ? <p className="small muted" role="status" style={{ margin: '0 0 var(--s-3)' }}>{status}</p> : null}

      <div className="lab dr-lab">
        <div className="stage">
          <Toolbar ed={ed} props />
          <Board scenario={s} frame={ed.frame} sample={ed.sample} vertical={narrow && s.view !== 'full'} show={SHOW_PLAIN}
            tool={ed.tool} editable selected={ed.selected} onSelect={ed.select} onBegin={ed.begin} onChange={ed.change} />
          <Timeline ed={ed} editable />
          {s.entities.length <= 1 ? <p className="small muted" style={{ marginTop: 'var(--s-2)' }}>Start with “+ Dark”, “+ Cone” or “+ Net” and click on the ice. “+ Frame” copies the current step so you can move the pieces to the next one.</p> : null}
        </div>

        <div className="stack dr-side">
          <Panel title="Drill sheet">
            <div className="stack" style={{ gap: 'var(--s-2)' }}>
              <label className="field"><span className="label">Name</span>
                <input type="text" value={s.title} onFocus={ed.begin} onChange={(e) => ed.change({ ...s, title: e.target.value })} /></label>
              <label className="field"><span className="label">Objective</span>
                <textarea rows={2} value={d.objective} onFocus={ed.begin} onChange={(e) => sheet({ objective: e.target.value })} placeholder="What should players be better at afterwards?" /></label>
              <div className="dr-two">
                <Select label="Difficulty" value={d.difficulty} onChange={(v) => { ed.begin(); sheet({ difficulty: v }); }}
                  options={[{ value: 'introductory', label: 'Introductory' }, { value: 'intermediate', label: 'Intermediate' }, { value: 'advanced', label: 'Advanced' }]} />
                <label className="field"><span className="label">Age group</span>
                  <input type="text" value={d.ageGroup} onFocus={ed.begin} onChange={(e) => sheet({ ageGroup: e.target.value })} placeholder="e.g. U13" /></label>
                <label className="field"><span className="label">Duration</span>
                  <input type="text" value={d.duration} onFocus={ed.begin} onChange={(e) => sheet({ duration: e.target.value })} placeholder="e.g. 8 min" /></label>
                <label className="field"><span className="label">Equipment</span>
                  <input type="text" value={d.equipment} onFocus={ed.begin} onChange={(e) => sheet({ equipment: e.target.value })} placeholder="e.g. 6 cones, pucks" /></label>
              </div>
              <Lines label="Progressions" value={d.progressions} onFocus={ed.begin} onChange={(v) => sheet({ progressions: v })} placeholder="How does it get harder?" />
              <Lines label="Coaching points" value={d.coachingPoints} onFocus={ed.begin} onChange={(v) => sheet({ coachingPoints: v })} placeholder="What do you say during the drill?" />
              <Lines label="Common mistakes" value={d.commonMistakes} onFocus={ed.begin} onChange={(v) => sheet({ commonMistakes: v })} placeholder="What goes wrong, and what does it look like?" />
            </div>
          </Panel>
          <Panel title="Selected piece"><PieceInspector ed={ed} /></Panel>
          <Panel fold title="Transcript">
            <div className="stack" style={{ gap: 'var(--s-2)' }}>
              <p className="small"><EvidenceChip cls="C" /> A drill is a design. That it trains what its objective says is your claim, to be argued, not something this room can show.</p>
              <Button small variant="ghost" onClick={fileIt}>File in transcript</Button>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
