/**
 * L3 · Goaltending Geometry Laboratory — "the geometry of the save".
 * Geometry (class K) applied to a deliberately simple goalkeeper model (class M). Nothing here is a
 * measurement of a real goaltender. The engine lives in ./engine (pure TypeScript, tested); this file draws it.
 */
import { useEffect, useMemo, useState } from 'react';
import { navigate, useRoute } from '../../app/router.ts';
import { useSettings } from '../../app/settings.ts';
import { REFERENCES, ruleCite, ruleFact, shortCite } from '../../content/library.ts';
import { submitArtefact, useLedger } from '../../learning/ledger.ts';
import { newId, records, useCollection } from '../../records/store.ts';
import { getRink } from '../../rink/geometry.ts';
import type { Standard } from '../../rink/rulebook.ts';
import { Button, Empty, EvidenceChip, ModelNote, PageHeader, Panel, Segmented, Slider, Stat, Tag, Toggle, fmt } from '../../ui/index.tsx';
import { DEG, openings as openingsOf, blockEnds, positionAt } from './engine/angles.ts';
import { PRESETS, type Preset } from './engine/projection.ts';
import { recoveryCurve, type PathKind } from './engine/recovery.ts';
import { coverageMap, coverageUnderRule, coverageVsDepth, coverageVsDistance, mouthAngleVsOffCentre } from './engine/sweeps.ts';
import type { Ice } from './engine/types.ts';
import './goalie.css';
import { buildScene, clampPuck, CLEARANCE, DEFAULT_STATE, isView, MAX_DEPTH, reviveState, ruleLabel, VIEWS, type GoalieSetup, type LabState, type Policy, type Scene, type ViewId } from './state.ts';
import { LineChart } from './ui/Charts.tsx';
import { GoalPlane, PlaneReadout, pct } from './ui/GoalPlane.tsx';
import { ShooterEye } from './ui/ShooterEye.tsx';
import { Theory } from './ui/Theory.tsx';
import { TopView } from './ui/TopView.tsx';

const ROUTE = 'lab-goalie';
const Assumed = () => <span className="gk-assumed" title="An assumption you set, not a measurement">assumed</span>;
const pctTick = (v: number) => `${Math.round(v * 100)}`;
const m2 = (v: number) => `${v.toFixed(2)} m`;
const polarOf = (q: Ice) => ({ r: Math.hypot(q.u, q.d), a: Math.atan2(q.u, q.d) * DEG });
const fromPolar = (r: number, a: number): Ice => ({ u: r * Math.sin(a / DEG), d: r * Math.cos(a / DEG) });

export default function Page() {
  const { params } = useRoute();
  const settings = useSettings();
  const view: ViewId = isView(params.view) ? params.view : 'shadow';
  const [state, setState] = useState<LabState>(() => ({ ...DEFAULT_STATE, standard: settings.standard }));
  const set = (patch: Partial<LabState>) => setState((s) => ({ ...s, ...patch }));
  const setView = (v: ViewId) => navigate(ROUTE, { ...params, view: v }, true);
  const [hover, setHover] = useState<Ice | null>(null);

  const saved = useCollection<GoalieSetup>('goalie');
  // a lesson may link straight to a saved setup: #lab-goalie?setup=<id>
  useEffect(() => {
    const doc = params.setup ? saved.find((d) => d.id === params.setup) : undefined;
    if (doc) setState(reviveState(doc.state));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.setup, saved.length]);

  const scene = useMemo(() => buildScene(state), [state]);
  const { g, mouth, puck, puck2, silhouette } = scene;
  const sh = scene.shadow, rec = scene.recovery;
  const short = scene.openings.shortSide;
  const sideWord = (s: 'left' | 'right') => (short === null ? s : short === s ? 'short side' : 'far side');
  const movePuck = (q: Ice) => set({ puck: clampPuck(g, q) });
  const movePuck2 = (q: Ice) => set({ puck2: clampPuck(g, q) });
  const p1 = polarOf(state.puck), p2 = polarOf(state.puck2);
  const maxR = Math.floor(g.goalLineX - g.blueLineX + 2);

  /* ---------- sweeps (only what the open view shows) ---------- */
  const depthSweep = useMemo(() => (view === 'shadow' ? coverageVsDepth(puck, silhouette, mouth, { gMax: MAX_DEPTH, n: 80, e: scene.eEff, clearance: CLEARANCE }) : []),
    [view, puck, silhouette, mouth, scene.eEff]);
  const distSweep = useMemo(() => (view === 'shadow' || view === 'map'
    ? coverageVsDistance({ offCentreDeg: Math.atan2(puck.u, puck.d) * DEG, h: puck.h, rMin: 1, rMax: maxR, n: 84 }, scene.rule, silhouette, mouth, CLEARANCE) : []),
    [view, puck, scene.rule, silhouette, mouth, maxR]);
  const angleSweep = useMemo(() => (view === 'angles' ? mouthAngleVsOffCentre(scene.distance, mouth, 90) : []), [view, scene.distance, mouth]);
  const offsetSweep = useMemo(() => {
    if (view !== 'angles') return [];
    const out: { e: number; short: number; far: number }[] = [];
    for (let i = 0; i <= 60; i++) {
      const e = -1.5 + (3 * i) / 60;
      const o = openingsOf(puck, blockEnds(positionAt(puck, scene.gEff, e), puck, silhouette.width), mouth);
      out.push({ e, short: o.short * DEG, far: o.far * DEG });
    }
    return out;
  }, [view, puck, scene.gEff, silhouette.width, mouth]);
  const family = state.policy === 'arc' ? 'arc' : 'depth';
  const curve = useMemo(() => (view === 'recovery' ? recoveryCurve({
    p1: puck, p2: puck2, passSpeed: state.passSpeed, releaseDelay: state.releaseDelay, path: state.path,
    movement: { reaction: state.reaction, accel: state.accel, topSpeed: state.topSpeed }, silhouette, mouth, clearance: CLEARANCE,
  }, { family, max: Math.max(0.5, Math.min(MAX_DEPTH, Math.min(puck.d, puck2.d) - CLEARANCE)), n: 80 }) : null),
    [view, puck, puck2, state.passSpeed, state.releaseDelay, state.path, state.reaction, state.accel, state.topSpeed, silhouette, mouth, family]);
  const map = useMemo(() => (view === 'map' ? coverageMap(g, scene.rule, silhouette, { step: 0.5, h: state.h, clearance: CLEARANCE }) : null),
    [view, g, scene.rule, silhouette, state.h]);
  const hoverOpen = view === 'map' && hover && hover.d > 0 && hover.d < g.goalLineX - g.blueLineX
    ? 1 - coverageUnderRule({ ...hover, h: state.h }, scene.rule, silhouette, mouth, CLEARANCE) : null;

  /* ---------- notebook ---------- */
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const ledger = useLedger();
  const filed = (id: string) => ledger.some((e) => e.artefact?.collection === 'goalie' && e.artefact.id === id);
  const save = async () => {
    const doc: GoalieSetup = {
      id: newId('gk'), savedAt: new Date().toISOString(), view,
      title: title.trim() || `${VIEWS.find((v) => v.value === view)!.label} · ${g.spec.label} · ${ruleLabel(state)}`,
      note: note.trim(), state,
      summary: { covered: view === 'recovery' ? rec.coverageAtRelease : sh.coveredFraction, magnification: scene.magnification, depth: scene.gEff },
    };
    await records().save<GoalieSetup>('goalie', doc);
    setTitle(''); setNote('');
  };

  /* ---------- library ---------- */
  const libraryWorks = REFERENCES.filter((r) => r.status !== 'not_found' && (r.topics ?? []).some((t) => t === 'goaltending' || t === 'gaze'));
  const measured = libraryWorks.flatMap((r) => (r.measured ?? []).map((mv) => ({ r, mv })));
  const wFact = ruleFact(g.spec.goalWidth.fact);

  /* ---------- figures ---------- */
  const top = (
    <figure className="gk-fig">
      <span className="kicker">Top view · {g.spec.label} · goal at the top, as the shooter faces it</span>
      <TopView view={view} state={state} scene={scene} map={map} onPuck={movePuck} onPuck2={movePuck2} onHover={view === 'map' ? setHover : undefined}
        onKeeper={(depth, offset) => set(state.lock || view === 'recovery' ? { policy: 'depth', depth } : { policy: 'depth', depth, offset })} />
      <figcaption>
        {view === 'recovery'
          ? <>Drag <b>P1</b>, <b>P2</b> or the block. Grey: set for P1. Solid: where the goalkeeper is when the shot leaves P2{rec.margin < 0 ? '; blue: where the rule wanted them' : ''}. The dark strip is the ice hidden from P2.</>
          : view === 'map'
            ? <>Each cell is a release point; the deeper the blue, the more of the mouth is open from there for a goalkeeper {ruleLabel(state)}. Drag <b>P</b> to probe.</>
            : <>Drag the puck <b>P</b> or the block. Blue wedge: every straight line from the puck into the mouth. Dark strip: the lines the block stops{view === 'angles' ? '. Arcs: the open angle on each side (red: short side)' : ''}.</>}
      </figcaption>
    </figure>
  );
  const planeShadow = view === 'recovery' ? rec.shadowAtRelease : sh;
  const planePuck = view === 'recovery' ? puck2 : puck;
  const planeShort = view === 'recovery' ? (puck2.u < -1e-6 ? 'left' : puck2.u > 1e-6 ? 'right' : null) : short;
  const plane = (
    <figure className="gk-fig">
      <span className="kicker">Goal plane · to scale · exact reference</span>
      <GoalPlane g={g} mouth={mouth} shadow={planeShadow} puck={planePuck} shortSide={planeShort}
        title={view === 'recovery' ? 'Shadow on the goal plane at the moment of the one-timer from P2' : 'Shadow of the block on the goal plane, seen from the puck'} />
      <PlaneReadout shadow={planeShadow} shortSide={planeShort} />
      <figcaption>
        Dark: the part of the mouth the block hides from {view === 'recovery' ? 'P2 at release' : 'the puck'}. Dashed: the whole shadow, including what falls outside the frame.
        Percentages are shares of the mouth's area. <EvidenceChip cls="R" detail={wFact && wFact.status === 'verified' ? ruleCite(wFact) : `${g.spec.label} rulebook, via the rink engine`} />{' '}
        <span className="mono">{g.spec.goalWidth.value} {g.spec.unit} × {g.spec.goalHeight.value} {g.spec.unit}</span>
      </figcaption>
    </figure>
  );

  let stage;
  if (view === 'shadow') stage = (
    <>
      <div className="gk-figs">{top}{plane}</div>
      <Panel title="Shooter's eye">
        <ShooterEye scene={scene} />
        <p className="small muted" style={{ margin: '10px 0 0' }}>
          The boxes are the model, not a figure of a goalkeeper. From the puck the shadow patch on the goal plane is hidden exactly behind the
          block; release the camera to see the rays that carry the block's corners to the net. The goal-plane figure is the exact reference.
        </p>
      </Panel>
      <div className="gk-figs">
        <LineChart title="Coverage against depth" ariaLabel="Line chart: share of the goal mouth covered as the block comes out from the goal line"
          x={[0, MAX_DEPTH]} y={[0, 1]} xLabel="depth g, m" yLabel="covered, % of mouth" yTickFormat={pctTick} tableX="g, m"
          series={[{ name: 'Covered share of the mouth', slot: 0, points: depthSweep.map((p) => ({ x: p.g, y: p.covered })), short: 'covered' }]}
          markX={scene.gEff} markLabel={`g = ${scene.gEff.toFixed(2)} m`} xFormat={(v) => `g = ${v.toFixed(2)} m`} yFormat={pct}
          note={<>Puck fixed at P; the block keeps its present line{Math.abs(scene.eEff) > 0.005 ? ` (displaced ${scene.eEff.toFixed(2)} m)` : ' (on angle)'}. The curve ends {CLEARANCE} m short of the puck.</>} />
        <LineChart title="Coverage against shot distance" ariaLabel="Line chart: share of the goal mouth covered as the puck moves away from the goal along the ray through P"
          x={[0, maxR]} y={[0, 1]} xLabel="distance from goal centre, m" yLabel="covered, % of mouth" yTickFormat={pctTick} tableX="r, m"
          series={[{ name: 'Covered share of the mouth', slot: 0, points: distSweep.map((p) => ({ x: p.r, y: p.covered })), short: 'covered' }]}
          markX={scene.distance} markLabel={`P at ${scene.distance.toFixed(1)} m`} xFormat={(v) => `${v.toFixed(1)} m out`} yFormat={pct}
          note={<>Puck moved along the ray from the goal centre through P; goalkeeper {ruleLabel(state)}.</>} />
      </div>
    </>
  );
  else if (view === 'angles') stage = (
    <>
      <div className="gk-figs">{top}{plane}</div>
      <div className="gk-figs">
        <LineChart title="Why a sharp angle sees a narrow mouth" ariaLabel="Line chart: the angle the open goal mouth subtends at the puck against the puck's angle off the centre line, at the puck's present distance"
          x={[0, 90]} y={[0, Math.max(1, Math.ceil((angleSweep[0]?.mouthAngleDeg ?? 1) * 1.1))]} xLabel="angle off centre, °" yLabel="mouth angle, °" tableX="off centre, °"
          series={[{ name: 'Angle subtended by the open mouth', slot: 0, points: angleSweep.map((p) => ({ x: p.offCentreDeg, y: p.mouthAngleDeg })), short: 'mouth angle' }]}
          markX={scene.offCentreDeg} markLabel={`P at ${scene.offCentreDeg.toFixed(0)}°`} xFormat={(v) => `${v.toFixed(0)}° off centre`} yFormat={(v) => `${v.toFixed(1)}°`}
          note={<>At the puck's present distance of {scene.distance.toFixed(1)} m from the goal centre, with no goalkeeper.</>} />
        <LineChart title="Off the line: short side against far side" ariaLabel="Line chart: open angle on the short side and on the far side as the block is displaced along the goal line"
          x={[-1.5, 1.5]} y={[0, Math.max(1, Math.ceil(scene.mouthAngleDeg))]} xLabel="displacement e, m (+ = shooter's right)" yLabel="open angle, °" tableX="e, m"
          series={[
            { name: short ? 'Open on the short side' : 'Open on the left', slot: 1, points: offsetSweep.map((p) => ({ x: p.e, y: p.short })), short: short ? 'short side' : 'left' },
            { name: short ? 'Open on the far side' : 'Open on the right', slot: 0, points: offsetSweep.map((p) => ({ x: p.e, y: p.far })), short: short ? 'far side' : 'right' },
          ]}
          markX={scene.eEff} markLabel={`e = ${scene.eEff.toFixed(2)} m`} xFormat={(v) => `e = ${v.toFixed(2)} m`} yFormat={(v) => `${v.toFixed(1)}°`}
          note={<>Block square to the puck at the present depth g = {scene.gEff.toFixed(2)} m; top view, at ice level.{state.lock ? ' Unlock the goalkeeper to move along this axis.' : ''}</>} />
      </div>
    </>
  );
  else if (view === 'recovery') stage = (
    <>
      <div className="gk-figs">{top}{plane}</div>
      {curve ? (
        <LineChart title="The depth trade-off" ariaLabel="Line chart: covered share of the mouth against depth, for the shot from P1 and for the one-timer from P2 after the pass"
          x={[0, MAX_DEPTH]} y={[0, 1]} xLabel={family === 'arc' ? 'arc radius ρ, m' : 'depth g, m'} yLabel="covered, % of mouth" yTickFormat={pctTick} tableX={family === 'arc' ? 'ρ, m' : 'g, m'}
          series={[
            { name: 'Shot from P1, goalkeeper set', slot: 0, points: curve.points.map((p) => ({ x: p.x, y: p.coverageP1 })), short: 'P1, set' },
            { name: 'One-timer from P2 after the pass', slot: 1, points: curve.points.map((p) => ({ x: p.x, y: p.coverageP2 })), short: 'P2, after pass' },
            { name: 'From P2 had the goalkeeper arrived', slot: 2, dash: true, points: curve.points.map((p) => ({ x: p.x, y: p.coverageP2Set })), short: 'P2, if set' },
          ]}
          markX={family === 'arc' ? state.rho : state.policy === 'depth' ? state.depth : rec.start.d}
          markLabel={state.policy === 'crease' ? 'top of crease (depth for P1)' : family === 'arc' ? `ρ = ${state.rho.toFixed(2)} m` : `g = ${state.depth.toFixed(2)} m`}
          dots={[{ x: curve.optimum.x, y: curve.optimum.coverageP2, slot: 1, label: `best after the pass: ${curve.optimum.x.toFixed(2)} m` }]}
          xFormat={(v) => `${family === 'arc' ? 'ρ' : 'g'} = ${v.toFixed(2)} m`} yFormat={pct}
          note={<>The optimum is a consequence of the assumed pass speed and movement model, not a finding. {curve.lastOnTime ? `Under them the goalkeeper still arrives in time up to ${curve.lastOnTime.x.toFixed(2)} m.` : 'Under them the goalkeeper never arrives in time.'}</>} />
      ) : null}
    </>
  );
  else stage = (
    <div className="gk-figs">
      {top}
      <div className="stack">
        <Panel fold title="Legend">
          <div className="gk-ramp" role="img" aria-label="Colour scale: transparent means none of the mouth is open, full blue means all of it">
            <div className="bar" />
            <div className="ticks"><span>0 %</span><span>50 %</span><span>100 % of mouth open</span></div>
          </div>
          <p className="small muted" style={{ margin: '10px 0 0' }}>
            Open-net share for a puck released {state.h.toFixed(2)} m above the ice at each point, goalkeeper {ruleLabel(state)}.
            In this map it runs from {pct(map?.min ?? 0)} to {pct(map?.max ?? 0)}. Behind the goal line no straight line enters the mouth.
          </p>
          <div className="gk-readout" style={{ paddingTop: 10 }}>
            <span>At P <b>{pct(sh.openFraction)}</b> open</span>
            {hoverOpen !== null && hover ? <span>Pointer · {hover.d.toFixed(1)} m out, {Math.abs(hover.u).toFixed(1)} m {hover.u >= 0 ? 'right' : 'left'} <b>{pct(hoverOpen)}</b> open</span> : <span className="faint">Move the pointer over the zone to read a cell</span>}
          </div>
        </Panel>
        {plane}
        <LineChart title="Open net along the ray through P" ariaLabel="Line chart: open share of the mouth against distance from the goal along the ray through P"
          x={[0, maxR]} y={[0, 1]} xLabel="distance from goal centre, m" yLabel="open, % of mouth" yTickFormat={pctTick} tableX="r, m"
          series={[{ name: 'Open share of the mouth', slot: 0, points: distSweep.map((p) => ({ x: p.r, y: p.open })), short: 'open' }]}
          markX={scene.distance} markLabel={`P at ${scene.distance.toFixed(1)} m`} xFormat={(v) => `${v.toFixed(1)} m out`} yFormat={pct} />
      </div>
    </div>
  );

  return (
    <div className="page wide gk">
      <PageHeader code="L3 · Laboratory" title="Goaltending Geometry"
        lede="A puck that travels in a straight line can score only through the goal mouth. Whatever stands between the puck and that rectangle casts a shadow on it. Move the puck and the block, and read the shadow exactly." />
      <div className="gk-intro">
        <ModelNote cls="K">
          The projection is geometry: it follows from the premises listed under “Assumptions” at the foot of the page and from nothing else.
          The goalkeeper is a rigid block of adjustable size and every movement number is an assumption (class M). Nothing on this page is a measurement of a real goaltender.
        </ModelNote>
      </div>
      <div className="row spread gk-bar">
        <Segmented label="View" options={VIEWS} value={view} onChange={setView} />
        <Segmented label="Rulebook" options={[{ value: 'NHL', label: 'NHL' }, { value: 'IIHF', label: 'IIHF' }] as const} value={state.standard}
          onChange={(v: Standard) => setState((s) => ({ ...s, standard: v, puck: clampPuck(getRink(v), s.puck), puck2: clampPuck(getRink(v), s.puck2) }))} />
      </div>

      <div className="lab">
        <div className="stack" style={{ minWidth: 0 }}>{stage}</div>

        <aside className="stack gk-instruments" aria-label="Instruments">
          <Panel title="Readings"><Readings view={view} scene={scene} sideWord={sideWord} /></Panel>

          <Panel title={view === 'recovery' ? 'Pucks' : 'Puck'}>
            <div className="gk-fields">
              <Slider label={view === 'recovery' ? 'P1 · distance from goal centre' : 'Distance from goal centre'} value={Number(p1.r.toFixed(1))} min={1} max={maxR + 4} step={0.1} unit="m" onChange={(r) => movePuck(fromPolar(r, p1.a))} />
              <Slider label={view === 'recovery' ? 'P1 · angle off centre' : 'Angle off centre'} value={Math.round(p1.a)} min={-85} max={85} step={1} unit="°" onChange={(a) => movePuck(fromPolar(p1.r, a))} hint="Positive = to the shooter's right." />
              {view === 'recovery' ? (
                <>
                  <Slider label="P2 · distance from goal centre" value={Number(p2.r.toFixed(1))} min={1} max={maxR + 4} step={0.1} unit="m" onChange={(r) => movePuck2(fromPolar(r, p2.a))} />
                  <Slider label="P2 · angle off centre" value={Math.round(p2.a)} min={-85} max={85} step={1} unit="°" onChange={(a) => movePuck2(fromPolar(p2.r, a))} />
                </>
              ) : null}
              <Slider label="Release height h" value={state.h} min={0} max={1.5} step={0.05} unit="m" format={(v) => v.toFixed(2)} onChange={(h) => set({ h })} hint="0 = off the ice. The 3-D camera never goes below 0.10 m." />
            </div>
          </Panel>

          <Panel fold title="Goalkeeper model" actions={<Assumed />}>
            <div className="gk-fields">
              <Segmented label="Silhouette preset" options={(Object.keys(PRESETS) as Preset[]).map((k) => ({ value: k, label: PRESETS[k].label, title: PRESETS[k].note }))} value={state.preset}
                onChange={(k: Preset) => set({ preset: k, width: PRESETS[k].width, height: PRESETS[k].height })} />
              <Slider label="Block width w" value={state.width} min={0.3} max={1.6} step={0.05} unit="m" format={(v) => v.toFixed(2)} onChange={(width) => set({ width })} />
              <Slider label="Block height H" value={state.height} min={0.4} max={2} step={0.05} unit="m" format={(v) => v.toFixed(2)} onChange={(height) => set({ height })} />
              <Toggle label="Glove and blocker: a rectangle beside each edge" checked={state.hands} onChange={(hands) => set({ hands })} />
              {state.hands ? <Slider label="Reach of each hand" value={state.reach} min={0} max={0.4} step={0.01} unit="m" format={(v) => v.toFixed(2)} onChange={(reach) => set({ reach })} hint={`Between ${(0.45 * state.height).toFixed(2)} and ${(0.75 * state.height).toFixed(2)} m above the ice (45–75 % of H).`} /> : null}
              <p className="small faint" style={{ margin: 0 }}>Round teaching sizes. They describe a rectangle, not any goaltender.</p>
            </div>
          </Panel>

          <Panel title="Position">
            <div className="gk-fields">
              <Segmented label="Positioning rule" value={state.policy} onChange={(policy: Policy) => set({ policy })}
                options={[{ value: 'depth', label: 'Depth g', title: 'A constant depth in front of the goal plane' }, { value: 'crease', label: 'Top of crease', title: 'Where the centre line leaves the crease' }, { value: 'arc', label: 'Arc ρ', title: 'On an arc about the middle of the goal line' }] as const} />
              {state.policy === 'depth' ? <Slider label="Depth g" value={state.depth} min={0} max={MAX_DEPTH} step={0.05} unit="m" format={(v) => v.toFixed(2)} onChange={(depth) => set({ depth })}
                hint={scene.gEff < state.depth - 1e-6 && view !== 'recovery' ? `Held at ${scene.gEff.toFixed(2)} m: the block stays ${CLEARANCE} m short of the puck.` : 'Perpendicular distance in front of the goal plane.'} /> : null}
              {state.policy === 'arc' ? <Slider label="Arc radius ρ" value={state.rho} min={0} max={MAX_DEPTH} step={0.05} unit="m" format={(v) => v.toFixed(2)} onChange={(rho) => set({ rho })} hint="Distance from the middle of the goal line." /> : null}
              {state.policy === 'crease' ? <p className="small muted" style={{ margin: 0 }}>The crease is drawn from the rulebook: half-width {m2(g.creaseHalfWidth)}, radius {m2(g.creaseRadius)} ({g.spec.label}).</p> : null}
              {view !== 'recovery' ? (
                <>
                  <Toggle label="Locked on angle and square to the puck" checked={state.lock} onChange={(lock) => set(lock ? { lock } : { lock, policy: 'depth' })} />
                  {!state.lock ? (
                    <>
                      <Slider label="Lateral offset e" value={state.offset} min={-1.5} max={1.5} step={0.05} unit="m" format={(v) => v.toFixed(2)} onChange={(offset) => set({ offset, policy: 'depth' })} hint="Along the goal line; positive = shooter's right. 0 = on angle." />
                      <Slider label="Turned away from square" value={state.yaw} min={-60} max={60} step={1} unit="°" onChange={(yaw) => set({ yaw })} />
                    </>
                  ) : null}
                </>
              ) : <p className="small muted" style={{ margin: 0 }}>In this study the goalkeeper starts on angle for P1 and makes for the on-angle point for P2 under the same rule.</p>}
            </div>
          </Panel>

          {view === 'recovery' ? (
            <Panel fold title="Pass and movement" actions={<Assumed />}>
              <div className="gk-fields">
                <Slider label="Pass speed" value={state.passSpeed} min={5} max={40} step={1} unit="m/s" onChange={(passSpeed) => set({ passSpeed })} hint={`${(state.passSpeed * 3.6).toFixed(0)} km/h · assumed`} />
                <Slider label="Release delay after the pass arrives" value={state.releaseDelay} min={0} max={1} step={0.05} unit="s" format={(v) => v.toFixed(2)} onChange={(releaseDelay) => set({ releaseDelay })} hint="0 = one-timer · assumed" />
                <Slider label="Reaction time" value={state.reaction} min={0} max={0.6} step={0.01} unit="s" format={(v) => v.toFixed(2)} onChange={(reaction) => set({ reaction })} hint="assumed" />
                <Slider label="Acceleration" value={state.accel} min={1} max={12} step={0.5} unit="m/s²" format={(v) => v.toFixed(1)} onChange={(accel) => set({ accel })} hint="assumed, constant until top speed" />
                <Slider label="Top speed" value={state.topSpeed} min={0.5} max={6} step={0.1} unit="m/s" format={(v) => v.toFixed(1)} onChange={(topSpeed) => set({ topSpeed })} hint="assumed" />
                <Segmented label="Path" value={state.path} onChange={(path: PathKind) => set({ path })} options={[{ value: 'straight', label: 'Straight push', title: 'The chord between the two positions' }, { value: 'arc', label: 'Along the arc', title: 'Radius and bearing about the goal centre change evenly' }] as const} />
              </div>
            </Panel>
          ) : null}

          <Panel fold title="Notebook">
            <div className="gk-fields">
              <div className="field">
                <label className="label" htmlFor="gk-title">Title</label>
                <input id="gk-title" type="text" value={title} maxLength={120} placeholder="e.g. Cross-slot pass, depth 1.2 m" onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="field">
                <label className="label" htmlFor="gk-note">Note — what does this setup show, and on which assumptions?</label>
                <textarea id="gk-note" value={note} maxLength={2000} style={{ minHeight: '5.5em' }} onChange={(e) => setNote(e.target.value)} />
              </div>
              <div className="row"><Button small onClick={save}>Save setup</Button><Button small variant="ghost" onClick={() => setState({ ...DEFAULT_STATE, standard: state.standard })}>Reset</Button></div>
              <div className="gk-saved">
                {saved.length === 0 ? <p className="small faint" style={{ margin: 0 }}>No saved setups yet.</p> : null}
                {[...saved].sort((a, b) => (b.savedAt ?? '').localeCompare(a.savedAt ?? '')).map((d) => (
                  <div className="item" key={d.id}>
                    <div className="spread"><h4>{d.title}</h4><span className="mono faint">{d.savedAt ? fmt.date(d.savedAt) : ''}</span></div>
                    {d.note ? <p className="small" style={{ margin: 0 }}>{d.note}</p> : null}
                    <div className="mono faint">{d.summary ? `covered ${pct(d.summary.covered)} · g ${d.summary.depth.toFixed(2)} m · ×${d.summary.magnification.toFixed(2)}` : ''}</div>
                    <div className="row">
                      <Button small variant="ghost" onClick={() => { setState(reviveState(d.state)); if (isView(d.view)) setView(d.view); }}>Load</Button>
                      {filed(d.id)
                        ? <Tag tone="open">In transcript · self-assessed</Tag>
                        : <Button small variant="ghost" onClick={() => submitArtefact({ collection: 'goalie', id: d.id, label: d.title, concepts: [], note: d.note || undefined })}>Submit to transcript</Button>}
                      <Button small variant="quiet" danger onClick={() => records().remove('goalie', d.id)}>Delete</Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Panel>

          <Panel fold title="Measured values in the Library">
            {measured.length ? (
              <div className="tbl-wrap">
                <table className="tbl">
                  <thead><tr><th>Quantity</th><th>Value</th><th>Source</th></tr></thead>
                  <tbody>
                    {measured.map(({ r, mv }, i) => (
                      <tr key={`${r.id}-${i}`}><td>{mv.quantity}{mv.population ? <span className="faint"> · {mv.population}</span> : null}</td><td className="n">{mv.value}</td><td>{shortCite(r)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty title="No verified measurement in the Library yet">
                Nothing measured about goaltending or gaze has been verified for citation, so this room quotes none.
                {libraryWorks.length ? ` Related verified work without quoted values: ${libraryWorks.map((r) => shortCite(r)).join('; ')}.` : ''}
              </Empty>
            )}
            <p className="small faint" style={{ margin: '10px 0 0' }}>Measurements are never mixed into the model: its sizes and speeds stay your assumptions.</p>
          </Panel>
        </aside>
      </div>

      <Theory />
    </div>
  );
}

function Readings({ view, scene, sideWord }: { view: ViewId; scene: Scene; sideWord: (s: 'left' | 'right') => string }) {
  const sh = scene.shadow, op = scene.openings, rec = scene.recovery;
  if (view === 'recovery') {
    const late = rec.margin < 0;
    return (
      <div className="gk-stats">
        <Stat label="Pass" value={rec.passLength.toFixed(1)} unit="m" note={`${rec.passTime.toFixed(2)} s in flight`} />
        <Stat label="Goalkeeper's path" value={rec.pathLength.toFixed(2)} unit="m" note={`from depth ${rec.start.d.toFixed(2)} m`} />
        <Stat label="Speed required" value={Number.isFinite(rec.requiredSpeed) ? rec.requiredSpeed.toFixed(1) : '∞'} unit="m/s" note="average, to arrive with the pass" />
        <Stat label="Time needed" value={Number.isFinite(rec.timeNeeded) ? rec.timeNeeded.toFixed(2) : '∞'} unit="s" note="under the movement model" />
        <Stat label="Margin" value={`${rec.margin >= 0 ? '+' : '−'}${Number.isFinite(rec.margin) ? Math.abs(rec.margin).toFixed(2) : '∞'}`} unit="s" note={late ? `late: ${rec.shortBy.toFixed(2)} m short` : 'arrives in time'} />
        <Stat label="Covered at release" value={pct(rec.coverageAtRelease)} note={`${pct(rec.coverageSet)} had they arrived`} />
        <Stat label="Covered from P1" value={pct(rec.coverageP1)} note="before the pass, set" />
        <Stat label="Path completed" value={pct(rec.fractionDone)} note="when the shot leaves P2" />
      </div>
    );
  }
  if (view === 'angles') {
    return (
      <div className="gk-stats">
        <Stat label="Mouth angle" value={scene.mouthAngleDeg.toFixed(1)} unit="°" note="open net seen from P" />
        <Stat label="Off centre" value={scene.offCentreDeg.toFixed(0)} unit="°" note={`${scene.distance.toFixed(1)} m from goal centre`} />
        <Stat label={`Open ${sideWord('left')}`} value={(op.openLeft * DEG).toFixed(1)} unit="°" note={`${(op.openLeftWidth * 100).toFixed(0)} cm on the goal line`} />
        <Stat label={`Open ${sideWord('right')}`} value={(op.openRight * DEG).toFixed(1)} unit="°" note={`${(op.openRightWidth * 100).toFixed(0)} cm on the goal line`} />
        <Stat label="Hidden angle" value={(op.covered * DEG).toFixed(1)} unit="°" note={`${pct(op.mouth > 0 ? op.covered / op.mouth : 0)} of the wedge, at ice level`} />
        <Stat label="Off the line" value={`${scene.eEff >= 0 ? '+' : '−'}${Math.abs(scene.eEff).toFixed(2)}`} unit="m" note={Math.abs(scene.eEff) < 0.005 ? 'on angle' : `towards the shooter's ${scene.eEff > 0 ? 'right' : 'left'}`} />
        <Stat label="Depth g" value={scene.gEff.toFixed(2)} unit="m" />
        <Stat label="Covered" value={pct(sh.coveredFraction)} note="share of the mouth's area" />
      </div>
    );
  }
  return (
    <div className="gk-stats">
      <Stat label="Puck distance D" value={scene.D.toFixed(2)} unit="m" note="perpendicular to the goal plane" />
      <Stat label="Depth g" value={scene.gEff.toFixed(2)} unit="m" note="block in front of the goal plane" />
      <Stat label="Magnification" value={Number.isFinite(scene.magnification) ? `${scene.magnification.toFixed(2)}×` : '∞'} note="D / (D − g)" />
      <Stat label="Covered" value={pct(sh.coveredFraction)} note={`${sh.coveredArea.toFixed(2)} of ${sh.mouthArea.toFixed(2)} m²`} />
      <Stat label={`Open ${sideWord('left')}`} value={pct(sh.open.left.fraction)} note={op.shortSide ? "shooter's left" : undefined} />
      <Stat label={`Open ${sideWord('right')}`} value={pct(sh.open.right.fraction)} note={op.shortSide ? "shooter's right" : undefined} />
      <Stat label="Open top" value={pct(sh.open.above.fraction)} note="over the block" />
      {sh.open.under.fraction > 0.0005
        ? <Stat label="Open under hands" value={pct(sh.open.under.fraction)} />
        : <Stat label="Open in all" value={pct(sh.openFraction)} />}
    </div>
  );
}
