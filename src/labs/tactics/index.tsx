/**
 * Tactical Rink Laboratory — the Academy's flagship room.
 * Build, animate and read tactical sequences on a rulebook-accurate rink; the overlays are the Academy's
 * own transparent geometric model (time-to-intercept → space control; passing-lane margins), always labelled M.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, EvidenceChip, ModelNote, PageHeader, Panel, Segmented, Slider, Toggle } from '../../ui/index.tsx';
import { navigate, useRoute } from '../../app/router.ts';
import { downloadText, records, useCollection } from '../../records/store.ts';
import { submitArtefact } from '../../learning/ledger.ts';
import type { Standard } from '../../rink/rulebook.ts';
import type { ViewPreset } from '../../three/stage.ts';
import { analyse, DEFAULT_SETTINGS, type Analysis, type ModelSettings } from './engine/analyse.ts';
import { FAMILIES, LIBRARY, libraryScenario } from './engine/library.ts';
import { adaptScenario, blankScenario, sample, totalDuration, uid, type Scenario } from './engine/model.ts';
import { conceptsFor, parseScenario, roleOf } from './engine/meta.ts';
import { Board, type BoardShow } from './ui/Board.tsx';
import { Stage3D } from './ui/Stage3D.tsx';
import { Timeline } from './ui/Timeline.tsx';
import { PieceInspector, Toolbar } from './ui/Tools.tsx';
import { useEditor } from './ui/useEditor.ts';
import { useNarrow } from './ui/useNarrow.ts';
import './ui/board.css';
import './tactics.css';

type Tab = 'brief' | 'model' | 'notes';
export const CAMERAS: { value: ViewPreset; label: string }[] = [
  { value: 'broadcast', label: 'Broadcast' }, { value: 'perspective', label: 'Corner' }, { value: 'top', label: 'Overhead' },
  { value: 'end-right', label: 'Behind the net' }, { value: 'side', label: 'Bench' },
];

export function ScenarioSelect({ value, mine, onChange, label = 'Scenario' }: { value: string; mine: Scenario[]; onChange: (id: string) => void; label?: string }) {
  return (
    <label className="field tl-select">
      <span className="label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {!libraryScenario(value) && !mine.some((m) => m.id === value) ? <option value={value}>Unsaved scenario</option> : null}
        {FAMILIES.map((fam) => (
          <optgroup key={fam} label={fam}>
            {LIBRARY.filter((s) => s.family === fam).map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </optgroup>
        ))}
        {mine.length ? <optgroup label="My scenarios">{mine.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</optgroup> : null}
      </select>
    </label>
  );
}

function Reading({ s, a }: { s: Scenario; a: Analysis }) {
  const sh = a.control.shareA;
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  return (
    <div className="stack" style={{ gap: 'var(--s-3)' }}>
      <div>
        <div className="label">Space control, dark team</div>
        <table className="tbl tl-tbl">
          <thead><tr><th className="n">Left end</th><th className="n">Neutral</th><th className="n">Right end</th><th className="n">All ice</th></tr></thead>
          <tbody><tr><td className="n">{pct(sh.left)}</td><td className="n">{pct(sh.neutral)}</td><td className="n">{pct(sh.right)}</td><td className="n">{pct(sh.all)}</td></tr></tbody>
        </table>
      </div>
      {a.carrier ? (
        <div>
          <div className="label">Outlets for {roleOf(s, a.carrier.id)}</div>
          <div className="tbl-wrap">
            <table className="tbl tl-tbl">
              <thead><tr><th>To</th><th className="n">Length</th><th className="n">Margin</th><th>Lane</th><th>Closest</th></tr></thead>
              <tbody>
                {a.outlets.map((o) => (
                  <tr key={o.to}>
                    <td>{roleOf(s, o.to)}</td>
                    <td className="n">{o.length.toFixed(1)} m</td>
                    <td className="n">{o.margin >= 0 ? '+' : '−'}{Math.abs(o.margin).toFixed(2)} s</td>
                    <td><span className={`tl-verdict ${o.verdict}`}>{o.verdict}</span></td>
                    <td>{o.interceptor ? roleOf(s, o.interceptor) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {a.pressure && a.pressure.by ? (
            <p className="small" style={{ marginTop: 'var(--s-2)' }}>
              Pressure: <b>{roleOf(s, a.pressure.by)}</b> can reach the carrier in <span className="mono">{a.pressure.t.toFixed(2)} s</span>.
            </p>
          ) : null}
        </div>
      ) : <p className="small muted">Nobody has the puck at this moment, so there are no outlets to read. Drop the puck on a player to see the lanes.</p>}
    </div>
  );
}

export default function TacticsLab() {
  const route = useRoute();
  const mine = useCollection<Scenario>('scenarios');
  const find = (id: string | undefined | null) => (id ? libraryScenario(id) ?? records().get<Scenario>('scenarios', id) : undefined);
  const ed = useEditor(find(route.params.scenario) ?? LIBRARY[0]);
  const s = ed.scenario;
  const narrow = useNarrow();

  const [show, setShow] = useState<BoardShow>({ control: route.params.overlay === 'control', lanes: route.params.overlay === 'lanes', marks: true, labels: true });
  const [mode, setMode] = useState<'2d' | '3d'>('2d');
  const [view3, setView3] = useState<ViewPreset>('broadcast');
  const [tab, setTab] = useState<Tab>(route.params.overlay ? 'model' : 'brief');
  const [settings, setSettings] = useState<ModelSettings>(DEFAULT_SETTINGS);
  const [editing, setEditing] = useState(false);
  const [compareId, setCompareId] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  // follow the address bar (links from lessons: #lab-tactics?scenario=…&overlay=…)
  const wanted = route.params.scenario;
  useEffect(() => {
    if (!wanted || wanted === ed.scenario.id) return;
    const next = find(wanted);
    if (next) { ed.load(next); setStatus(''); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);
  useEffect(() => {
    const o = route.params.overlay;
    if (o === 'control' || o === 'lanes') { setShow((v) => ({ ...v, control: o === 'control', lanes: o === 'lanes' })); setTab('model'); }
  }, [route.params.overlay]);

  const leave = () => !ed.dirty || window.confirm('Leave this scenario without saving your changes?');
  const open = (id: string) => {
    const next = find(id); if (!next || !leave()) return;
    ed.load(next); setStatus(''); navigate('lab-tactics', { scenario: id }, true);
  };

  const a = useMemo(() => analyse(s, ed.t === null ? ed.frame : { t: ed.t }, settings, true), [s, ed.frame, ed.t, settings]);
  const other = find(compareId);
  const otherT = other && ed.duration > 0 ? (ed.now / ed.duration) * totalDuration(other) : 0;
  const otherA = useMemo(() => (other ? analyse(other, { t: otherT }, settings, true) : null), [other, otherT, settings]);
  const otherS = useMemo(() => (other ? sample(other, otherT) : null), [other, otherT]);

  const isMine = s.origin === 'student' && mine.some((m) => m.id === s.id);
  const save = async () => {
    const now = new Date().toISOString();
    const doc: Scenario = s.origin === 'library'
      ? { ...s, id: uid('scn-'), origin: 'student', title: `${s.title} — my version`, family: 'Own work', createdAt: now, updatedAt: now }
      : { ...s, createdAt: s.createdAt ?? now, updatedAt: now };
    await records().save('scenarios', doc);
    ed.markSaved(doc); setStatus(`Saved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`);
    navigate('lab-tactics', { scenario: doc.id }, true);
  };
  const create = () => {
    if (!leave()) return;
    ed.load(blankScenario('scenario', s.standard)); setEditing(true); setStatus(''); navigate('lab-tactics', {}, true);
  };
  const remove = async () => {
    if (!isMine || !window.confirm(`Delete “${s.title}” from your records?`)) return;
    await records().remove('scenarios', s.id);
    ed.load(LIBRARY[0]); navigate('lab-tactics', { scenario: LIBRARY[0].id }, true);
  };
  const importFile = async (file: File) => {
    try {
      const doc = parseScenario(JSON.parse(await file.text()));
      ed.load({ ...doc, id: uid('scn-'), origin: 'student' }); setEditing(true); setStatus('Imported. Not yet saved.');
    } catch (e) { setStatus(`Import failed: ${(e as Error).message}.`); }
  };
  const fileIt = async () => {
    if (!isMine || ed.dirty) { setStatus('Save the scenario first: the transcript files what is in your records.'); return; }
    await submitArtefact({ collection: 'scenarios', id: s.id, label: s.title, concepts: conceptsFor(s), note: s.notes.slice(0, 400) });
    setStatus('Filed in the transcript as a laboratory artefact (self-assessed until an Examiner grades it).');
  };

  const onKey = (e: React.KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
    if (e.key === ' ') { e.preventDefault(); if (ed.playing) ed.pause(); else ed.play(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); ed.stepFrame(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); ed.stepFrame(1); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) ed.redo(); else ed.undo(); }
  };

  const f = s.frames[ed.frame];
  const vertical = narrow && (s.view ?? 'full') !== 'full';
  const setSkater = (p: Partial<ModelSettings['skater']>) => setSettings((v) => ({ ...v, skater: { ...v.skater, ...p } }));
  const saveLabel = s.origin === 'library' ? 'Save as mine' : 'Save';

  return (
    <div className="page wide tl">
      <PageHeader code="L1 · Laboratory" title="Tactical Rink Laboratory"
        lede="Build a sequence, step through it frame by frame, and read it with a model you can inspect. The structures are coaching conventions drawn to scale; the overlays are geometry, not truth." />

      <div className="tl-bar">
        <ScenarioSelect value={s.id} mine={mine} onChange={open} />
        <div className="row" style={{ gap: 6 }}>
          <Button small variant="ghost" onClick={create}>New</Button>
          <Button small onClick={save} disabled={!ed.dirty && isMine}>{saveLabel}</Button>
          <Button small variant="quiet" onClick={() => downloadText(`${s.title.replace(/[^\w-]+/g, '-').toLowerCase() || 'scenario'}.json`, JSON.stringify(s, null, 2))}>Export</Button>
          <Button small variant="quiet" onClick={() => fileInput.current?.click()}>Import</Button>
          {isMine ? <Button small variant="quiet" danger onClick={remove}>Delete</Button> : null}
          <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => { const fl = e.target.files?.[0]; if (fl) void importFile(fl); e.target.value = ''; }} />
        </div>
        <div className="row tl-bar-right" style={{ gap: 'var(--s-3)' }}>
          <Segmented label="Rink standard" value={s.standard} options={[{ value: 'NHL', label: 'NHL' }, { value: 'IIHF', label: 'IIHF' }]}
            onChange={(v) => ed.commit(adaptScenario(s, v as Standard))} />
          <Segmented label="Dimension" value={mode} options={[{ value: '2d', label: '2D' }, { value: '3d', label: '3D' }]} onChange={setMode} />
          <Toggle label="Edit" checked={editing} onChange={setEditing} />
        </div>
      </div>
      {status ? <p className="small muted" role="status" style={{ margin: '0 0 var(--s-3)' }}>{status}</p> : null}

      <div className="lab tl-lab">
        <div className="stage" tabIndex={0} onKeyDown={onKey} aria-label="Tactical board. Space plays, the arrow keys step through the frames.">
          {editing && mode === '2d' ? <Toolbar ed={ed} /> : null}
          <div className={other ? 'tl-pair' : undefined}>
            <div>
              {other ? <div className="kicker tl-cap">{s.title}</div> : null}
              {mode === '2d' ? (
                <Board scenario={s} frame={ed.frame} sample={ed.sample} vertical={vertical} show={show} analysis={a}
                  tool={ed.tool} editable={editing} selected={ed.selected} onSelect={ed.select} onBegin={ed.begin} onChange={ed.change} />
              ) : (
                <Stage3D scenario={s} frame={ed.frame} sample={ed.sample} now={ed.now} view={view3} />
              )}
            </div>
            {other && otherA && otherS ? (
              <div>
                <div className="kicker tl-cap">{other.title}</div>
                {mode === '2d'
                  ? <Board scenario={other} frame={0} sample={otherS} vertical={vertical} show={show} analysis={otherA} />
                  : <Stage3D scenario={other} frame={0} sample={otherS} now={otherT} view={view3} />}
              </div>
            ) : null}
          </div>
          {mode === '3d' ? (
            <div className="row" style={{ marginTop: 'var(--s-2)' }}>
              <Segmented label="Camera" value={view3} options={CAMERAS} onChange={setView3} />
              <span className="small muted">Drag to orbit, scroll to zoom.</span>
            </div>
          ) : null}
          <Timeline ed={ed} editable={editing && mode === '2d'} />
          <div className="tl-caption">
            <span className="kicker">{ed.t === null ? `Frame ${ed.frame + 1} of ${s.frames.length}` : 'Between frames'}{f.title && ed.t === null ? ` · ${f.title}` : ''}</span>
            {ed.t === null && f.note ? <p>{f.note}</p> : null}
            {ed.t !== null && editing ? <p className="muted small">Step to a keyframe to move the pieces.</p> : null}
          </div>
        </div>

        <div className="stack tl-side">
          <Segmented label="Panel" value={tab} onChange={setTab}
            options={[{ value: 'brief', label: 'Brief' }, { value: 'model', label: 'Model' }, { value: 'notes', label: 'Notes' }]} />

          {tab === 'brief' ? (
            <Panel title={editing ? 'Scenario' : s.title}>
              {editing ? (
                <div className="stack" style={{ gap: 'var(--s-2)' }}>
                  <label className="field"><span className="label">Title</span>
                    <input type="text" value={s.title} onFocus={ed.begin} onChange={(e) => ed.change({ ...s, title: e.target.value })} /></label>
                  <label className="field"><span className="label">Summary</span>
                    <textarea rows={3} value={s.summary} onFocus={ed.begin} onChange={(e) => ed.change({ ...s, summary: e.target.value })} /></label>
                  <div className="hair-top" style={{ paddingTop: 'var(--s-2)' }}><PieceInspector ed={ed} /></div>
                </div>
              ) : (
                <div className="tl-brief">
                  <p>{s.summary || 'An empty sheet. Switch on Edit, add players, and build the sequence frame by frame.'}</p>
                  {s.origin === 'library' ? <p className="small"><EvidenceChip cls="C" /> A convention as coaches commonly draw it. Positions are an illustration to scale, not tracking data.</p> : null}
                  {s.principles.length ? <><h4>Principles</h4><ul>{s.principles.map((x, i) => <li key={i}>{x}</li>)}</ul></> : null}
                  {s.vulnerabilities.length ? <><h4>Where it is vulnerable</h4><ul>{s.vulnerabilities.map((x, i) => <li key={i}>{x}</li>)}</ul></> : null}
                  {s.questions.length ? <><h4>Investigate</h4><ol>{s.questions.map((x, i) => <li key={i}>{x}</li>)}</ol></> : null}
                </div>
              )}
            </Panel>
          ) : null}

          {tab === 'model' ? (
            <>
              <Panel title="Overlays">
                <div className="stack" style={{ gap: 'var(--s-2)' }}>
                  <Toggle label="Space control" checked={show.control} onChange={(v) => setShow({ ...show, control: v })} />
                  <Toggle label="Passing lanes from the puck carrier" checked={show.lanes} onChange={(v) => setShow({ ...show, lanes: v })} />
                  <Toggle label="Routes and passes" checked={show.marks} onChange={(v) => setShow({ ...show, marks: v })} />
                  <Toggle label="Role labels" checked={show.labels} onChange={(v) => setShow({ ...show, labels: v })} />
                </div>
              </Panel>
              <Panel title="Reading">
                <Reading s={s} a={a} />
                {other && otherA ? <div className="hair-top" style={{ marginTop: 'var(--s-3)', paddingTop: 'var(--s-3)' }}><div className="kicker">{other.title}</div><Reading s={other} a={otherA} /></div> : null}
              </Panel>
              <details className="panel tl-details">
                <summary><h3>Assumptions</h3><span className="small muted">adjust the model</span></summary>
                <div className="panel-body stack" style={{ gap: 'var(--s-2)' }}>
                  <Slider label="Reaction time" value={settings.skater.reaction} min={0} max={0.8} step={0.05} unit="s" onChange={(v) => setSkater({ reaction: v })} />
                  <Slider label="Acceleration" value={settings.skater.accel} min={1.5} max={7} step={0.25} unit="m/s²" onChange={(v) => setSkater({ accel: v })} />
                  <Slider label="Top speed" value={settings.skater.vmax} min={4} max={11} step={0.25} unit="m/s" onChange={(v) => setSkater({ vmax: v })} />
                  <Slider label="Stick reach" value={settings.skater.reach} min={0.4} max={2.2} step={0.1} unit="m" onChange={(v) => setSkater({ reach: v })} />
                  <Slider label="Pass speed" value={settings.pass.speed} min={8} max={32} step={1} unit="m/s" onChange={(v) => setSettings((x) => ({ ...x, pass: { ...x.pass, speed: v } }))} />
                  <Toggle label="Skaters keep their current velocity" checked={settings.useVelocities} onChange={(v) => setSettings((x) => ({ ...x, useVelocities: v }))} />
                  <Button small variant="quiet" onClick={() => setSettings(DEFAULT_SETTINGS)}>Reset to defaults</Button>
                </div>
              </details>
              <ModelNote>
                A <b>time-to-intercept</b> model. Every skater is identical: reacts, accelerates in a straight line to a top speed, and wins a puck within stick reach.
                A patch of ice is shaded for the team that could get a skater there first; a lane’s margin is how much sooner the puck passes each point than the nearest opponent could.
                No deception, no body position, no fatigue, no handedness; goaltenders are left out. The parameters are adjustable assumptions, not measurements. Change them and see which conclusions survive.
              </ModelNote>
            </>
          ) : null}

          {tab === 'notes' ? (
            <Panel title="Coaching notes">
              <div className="stack" style={{ gap: 'var(--s-2)' }}>
                <textarea rows={8} value={s.notes} onFocus={ed.begin} onChange={(e) => ed.change({ ...s, notes: e.target.value })}
                  placeholder="What is the structure trying to take away? What does it concede? What would you change, and what does the model say about it?" />
                <div className="row">
                  <Button small onClick={save} disabled={!ed.dirty && isMine}>{saveLabel}</Button>
                  <Button small variant="ghost" onClick={fileIt}>File in transcript</Button>
                </div>
                <p className="small muted">A filed scenario counts as a laboratory artefact for: {conceptsFor(s).join(', ')}. It is self-assessed until an Examiner grades it.</p>
              </div>
            </Panel>
          ) : null}

          <Panel title="Compare">
            <div className="stack" style={{ gap: 'var(--s-2)' }}>
              <Toggle label="Show a second scenario alongside" checked={!!compareId}
                onChange={(v) => setCompareId(v ? (LIBRARY.find((x) => x.family === s.family && x.id !== s.id) ?? LIBRARY.find((x) => x.id !== s.id)!).id : null)} />
              {compareId ? <ScenarioSelect label="Second scenario" value={compareId} mine={mine} onChange={setCompareId} /> : null}
              {compareId ? <p className="small muted">Both sequences run on one clock, each scaled to its own length.</p> : null}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
