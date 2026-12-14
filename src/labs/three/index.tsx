/**
 * 3D Hockey Laboratory — the library's scenarios (and the student's own) on a three-dimensional rink:
 * camera presets, the puck carrier's view, slow motion, velocity vectors, skating trails, side-by-side comparison.
 * Motion is the interpolation of an illustrated sequence, not measured tracking.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, ModelNote, PageHeader, Panel, Segmented, Toggle } from '../../ui/index.tsx';
import { navigate, useRoute } from '../../app/router.ts';
import { records, useCollection } from '../../records/store.ts';
import { getRink, goalCentre } from '../../rink/geometry.ts';
import type { Standard } from '../../rink/rulebook.ts';
import type { RinkStage, ViewPreset } from '../../three/stage.ts';
import { LIBRARY, libraryScenario } from '../tactics/engine/library.ts';
import { adaptScenario, sample, totalDuration, type Scenario } from '../tactics/engine/model.ts';
import { roleOf } from '../tactics/engine/meta.ts';
import { CAMERAS, ScenarioSelect } from '../tactics/ui/ScenarioSelect.tsx';
import { Stage3D } from '../tactics/ui/Stage3D.tsx';
import { Timeline } from '../tactics/ui/Timeline.tsx';
import { useEditor } from '../tactics/ui/useEditor.ts';
import '../tactics/ui/board.css';
import './three.css';

type Cam = ViewPreset | 'carrier';
const CAMS: { value: Cam; label: string; title?: string }[] = [...CAMERAS, { value: 'carrier', label: 'Puck carrier', title: 'Through the eyes of the player with the puck' }];

export default function ThreeLab() {
  const route = useRoute();
  const mine = useCollection<Scenario>('scenarios');
  const find = (id: string | undefined | null) => (id ? libraryScenario(id) ?? records().get<Scenario>('scenarios', id) : undefined);
  const ed = useEditor(find(route.params.scenario) ?? LIBRARY[0]);
  const s = ed.scenario;
  const [cam, setCam] = useState<Cam>('broadcast');
  const [vectors, setVectors] = useState(true);
  const [trails, setTrails] = useState(false);
  const [marks, setMarks] = useState(true);
  const [compareId, setCompareId] = useState<string | null>(null);
  const [stage, setStage] = useState<RinkStage | null>(null);
  const still = useRef<HTMLAnchorElement>(null);

  const wanted = route.params.scenario;
  useEffect(() => {
    if (!wanted || wanted === ed.scenario.id) return;
    const next = find(wanted); if (next) ed.load(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);
  const open = (id: string) => { const next = find(id); if (!next) return; ed.load(next); navigate('lab-3d', { scenario: id }, true); };

  const other = find(compareId);
  const otherT = other && ed.duration > 0 ? (ed.now / ed.duration) * totalDuration(other) : 0;
  const otherS = useMemo(() => (other ? sample(other, otherT) : null), [other, otherT]);

  // the puck carrier's view: eyes 1.7 m above the ice, looking at the goal being attacked
  const smp = ed.sample ?? sample(s, ed.now);
  useEffect(() => {
    if (!stage || cam !== 'carrier') return;
    const id = smp.carrier ?? s.frames[ed.frame].carrier;
    const p = id ? smp.pos[id] : smp.pos.puck;
    if (!p) return;
    const e = s.entities.find((x) => x.id === id);
    const side = (e?.team === 'B' ? -s.attackA : s.attackA) as 1 | -1;
    const goal = goalCentre(getRink(s.standard), side);
    const dx = goal.x - p.x, dy = goal.y - p.y, L = Math.hypot(dx, dy) || 1;
    stage.setView({ position: [p.x + (dx / L) * 0.6, 1.75, p.y + (dy / L) * 0.6], target: [p.x + (dx / L) * 12, 0.9, p.y + (dy / L) * 12] });
  }, [stage, cam, smp, s, ed.frame]);

  // what the drawing demands: mean speed of each skater over the step that is under way (or about to start)
  const seg = Math.min(ed.t === null ? ed.frame : smp.index, Math.max(0, s.frames.length - 2));
  const speeds = useMemo(() => {
    const a = s.frames[seg], b = s.frames[seg + 1];
    if (!b) return [];
    return s.entities.filter((e) => e.kind === 'player' && !e.goalie && a.pos[e.id] && b.pos[e.id])
      .map((e) => ({ id: e.id, v: Math.hypot(b.pos[e.id].x - a.pos[e.id].x, b.pos[e.id].y - a.pos[e.id].y) / Math.max(0.05, b.duration) }))
      .sort((x, y) => y.v - x.v).slice(0, 6);
  }, [s, seg]);

  const saveStill = () => {
    if (!stage || !still.current) return;
    still.current.href = stage.snapshot();
    still.current.download = `${s.title.replace(/[^\w-]+/g, '-').toLowerCase()}-${ed.now.toFixed(1)}s.png`;
    still.current.click();
  };

  return (
    <div className="page wide th">
      <PageHeader code="L2 · Laboratory" title="3D Hockey Laboratory"
        lede="The same sequences, seen from the stands, from above, from behind the net, or through the eyes of the player with the puck." />

      <div className="th-bar">
        <ScenarioSelect value={s.id} mine={mine} onChange={open} />
        <div className="row" style={{ gap: 'var(--s-3)', marginLeft: 'auto' }}>
          <Segmented label="Rink standard" value={s.standard} options={[{ value: 'NHL', label: 'NHL' }, { value: 'IIHF', label: 'IIHF' }]}
            onChange={(v) => ed.change(adaptScenario(s, v as Standard))} />
          <Button small variant="ghost" onClick={saveStill} disabled={!stage}>Save still</Button>
          <a ref={still} hidden aria-hidden="true" />
        </div>
      </div>

      <div className="lab th-lab">
        <div className="stage">
          <div className={other ? 'th-pair' : undefined}>
            <div>
              {other ? <div className="kicker">{s.title}</div> : null}
              <Stage3D scenario={s} frame={ed.frame} sample={ed.sample} now={ed.now} view={cam === 'carrier' ? 'broadcast' : cam}
                vectors={vectors} trails={trails} marks={marks} onStage={setStage} style={other ? undefined : { aspectRatio: '16 / 9' }} />
            </div>
            {other && otherS ? (
              <div>
                <div className="kicker">{other.title}</div>
                <Stage3D scenario={other} frame={0} sample={otherS} now={otherT} view={cam === 'carrier' ? 'broadcast' : cam} vectors={vectors} trails={trails} marks={false} />
              </div>
            ) : null}
          </div>
          <div className="row" style={{ marginTop: 'var(--s-3)' }}>
            <Segmented label="Camera" value={cam} options={CAMS} onChange={setCam} />
            <span className="small muted">Drag to orbit, scroll to zoom.</span>
          </div>
          <Timeline ed={ed} slow />
          <div className="th-caption">
            <span className="kicker">{ed.t === null ? `Frame ${ed.frame + 1} of ${s.frames.length}` : 'Between frames'}{ed.t === null && s.frames[ed.frame].title ? ` · ${s.frames[ed.frame].title}` : ''}</span>
            {ed.t === null && s.frames[ed.frame].note ? <p>{s.frames[ed.frame].note}</p> : null}
          </div>
        </div>

        <div className="stack">
          <Panel title="Show">
            <div className="stack" style={{ gap: 'var(--s-2)' }}>
              <Toggle label="Velocity vectors" checked={vectors} onChange={setVectors} />
              <Toggle label="Skating trails through the whole sequence" checked={trails} onChange={setTrails} />
              <Toggle label="Routes and passes of the current frame" checked={marks} onChange={setMarks} />
            </div>
          </Panel>
          <Panel title={`Mean speed, frame ${seg + 1} to ${seg + 2}`}>
            <table className="tbl" style={{ width: '100%', fontSize: '.88rem' }}>
              <thead><tr><th>Skater</th><th className="n">m/s</th><th className="n">km/h</th></tr></thead>
              <tbody>{speeds.map((r) => <tr key={r.id}><td>{roleOf(s, r.id)}</td><td className="n">{r.v.toFixed(1)}</td><td className="n">{(r.v * 3.6).toFixed(0)}</td></tr>)}</tbody>
            </table>
          </Panel>
          <ModelNote>
            Distance between two keyframes divided by the time between them: what the drawing <i>demands</i> of each skater. It is a check on
            whether a diagram is physically plausible, not a measurement of play. Between keyframes each skater follows a smooth
            curve through the keyframes, at rest only at the start, at the end, and where the drawing has a skater stand or turn back; the vectors on
            the ice show that curve, not a skater’s real stride.
          </ModelNote>
          <Panel fold title="Compare">
            <div className="stack" style={{ gap: 'var(--s-2)' }}>
              <Toggle label="Show a second scenario alongside" checked={!!compareId}
                onChange={(v) => setCompareId(v ? (LIBRARY.find((x) => x.family === s.family && x.id !== s.id) ?? LIBRARY.find((x) => x.id !== s.id)!).id : null)} />
              {compareId ? <ScenarioSelect label="Second scenario" value={compareId} mine={mine} onChange={setCompareId} /> : null}
            </div>
          </Panel>
          <p className="small muted">To change a sequence, open it in the <a href={`#lab-tactics?scenario=${s.id}`}>Tactical Rink Laboratory</a>.</p>
        </div>
      </div>
    </div>
  );
}
