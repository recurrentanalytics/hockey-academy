/**
 * Exhibition — a chromeless gallery for a television: rulebook plates of the rink and looping tactical plates.
 * Every plate can be saved as a 3840 × 2160 still. Arrow keys change the plate, space pauses, S saves, Esc leaves.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ruleCite, ruleFact } from '../content/library.ts';
import { Rink } from '../rink/Rink.tsx';
import type { Standard } from '../rink/rulebook.ts';
import { navigate, useRoute } from '../app/router.ts';
import { analyse } from '../labs/tactics/engine/analyse.ts';
import { libraryScenario } from '../labs/tactics/engine/library.ts';
import { Board } from '../labs/tactics/ui/Board.tsx';
import { useEditor } from '../labs/tactics/ui/useEditor.ts';
import { renderStill, type StillLabel } from './exhibition/still.ts';
import '../labs/tactics/ui/board.css';
import './exhibition/exhibition.css';

type Plate =
  | { id: string; kind: 'rink'; standard: Standard }
  | { id: string; kind: 'scenario'; scenario: string; overlay: 'none' | 'control' | 'lanes' };

const PLATES: Plate[] = [
  { id: 'sheet-nhl', kind: 'rink', standard: 'NHL' },
  { id: 'forecheck', kind: 'scenario', scenario: 'forecheck-1-2-2', overlay: 'lanes' },
  { id: 'trap', kind: 'scenario', scenario: 'nz-trap-1-3-1', overlay: 'control' },
  { id: 'power-play', kind: 'scenario', scenario: 'pp-1-3-1', overlay: 'lanes' },
  { id: 'sheet-iihf', kind: 'rink', standard: 'IIHF' },
  { id: 'wheel', kind: 'scenario', scenario: 'breakout-wheel', overlay: 'none' },
  { id: 'two-on-one', kind: 'scenario', scenario: 'rush-2on1', overlay: 'lanes' },
  { id: 'cycle', kind: 'scenario', scenario: 'ozone-cycle', overlay: 'control' },
];
const DWELL = 40; // seconds per plate

function rinkLabel(standard: Standard): Omit<StillLabel, 'kicker'> {
  if (standard === 'NHL') {
    const l = ruleFact('nhl.rink.length'), w = ruleFact('nhl.rink.width');
    const L = Number(l?.value), W = Number(w?.value);
    return {
      title: 'The sheet',
      caption: `${L} ft long and ${W} ft wide (${(L * 0.3048).toFixed(2)} m × ${(W * 0.3048).toFixed(2)} m), every line and circle drawn from the rulebook.`,
      footer: l ? `R · ${ruleCite(l)}` : '',
    };
  }
  const l = ruleFact('iihf.rink.length');
  return {
    title: 'The international sheet',
    caption: `${Number(l?.value)} m long and 26 m to 30 m wide by rule; drawn here at 30 m. The same game on a different geometry.`,
    footer: l ? `R · IIHF ${l.edition.split(' ')[0]}, Rule ${l.rule}` : '',
  };
}

function ScenarioPlate({ id, overlay, paused }: { id: string; overlay: 'none' | 'control' | 'lanes'; paused: boolean }) {
  const s = libraryScenario(id)!;
  const ed = useEditor(s);
  useEffect(() => { ed.setLoop(true); ed.setSpeed(0.5); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (paused) ed.pause(); else ed.play(); }, [paused]); // eslint-disable-line react-hooks/exhaustive-deps
  const a = useMemo(() => (overlay === 'none' ? null : analyse(s, ed.t === null ? ed.frame : { t: ed.t })), [s, ed.t, ed.frame, overlay]);
  return <Board scenario={s} frame={ed.frame} sample={ed.sample} analysis={a} show={{ control: overlay === 'control', lanes: overlay === 'lanes', marks: true, labels: true }} />;
}

export default function Exhibition() {
  const route = useRoute();
  const start = Math.max(0, PLATES.findIndex((p) => p.id === route.params.plate));
  const [index, setIndex] = useState(start);
  const [paused, setPaused] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [note, setNote] = useState('');
  const frame = useRef<HTMLDivElement>(null);
  const plate = PLATES[index];

  const go = useCallback((d: number) => setIndex((i) => (i + d + PLATES.length) % PLATES.length), []);
  useEffect(() => { navigate('exhibition', { plate: plate.id }, true); }, [plate.id]);
  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => go(1), DWELL * 1000);
    return () => window.clearTimeout(t);
  }, [index, paused, go]);

  // the controls fade when the pointer rests
  useEffect(() => {
    let t = 0;
    const wake = () => { setQuiet(false); window.clearTimeout(t); t = window.setTimeout(() => setQuiet(true), 3500); };
    wake();
    window.addEventListener('pointermove', wake); window.addEventListener('keydown', wake); window.addEventListener('pointerdown', wake);
    return () => { window.clearTimeout(t); window.removeEventListener('pointermove', wake); window.removeEventListener('keydown', wake); window.removeEventListener('pointerdown', wake); };
  }, []);

  const scenario = plate.kind === 'scenario' ? libraryScenario(plate.scenario)! : null;
  const label: StillLabel = plate.kind === 'rink'
    ? { kicker: `Plate ${index + 1} · ${plate.standard === 'NHL' ? 'National Hockey League' : 'International Ice Hockey Federation'}`, ...rinkLabel(plate.standard) }
    : {
      kicker: `Plate ${index + 1} · ${scenario!.family}`, title: scenario!.title, caption: scenario!.summary,
      footer: plate.overlay === 'none' ? 'C · Coaching convention, drawn to scale' : `C · Convention, drawn to scale\nM · ${plate.overlay === 'control' ? 'Space control' : 'Passing lanes'}: the Academy’s model`,
    };

  const saveStill = useCallback(async () => {
    const svg = frame.current?.querySelector('svg');
    if (!svg) return;
    setNote('Preparing the still…');
    try {
      const cs = getComputedStyle(document.documentElement);
      const v = (name: string) => cs.getPropertyValue(name).trim();
      const blob = await renderStill(svg as SVGSVGElement, label, { ground: v('--ice'), ink: v('--ink'), muted: v('--ink-3'), accent: v('--red') });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `hockey-academy-${plate.id}-3840x2160.png`; a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setNote('Saved a 3840 × 2160 still.');
    } catch (e) { setNote(`The still could not be made: ${(e as Error).message}.`); }
    window.setTimeout(() => setNote(''), 5000);
  }, [label, plate.id]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p); }
      else if (e.key.toLowerCase() === 's') void saveStill();
      else if (e.key.toLowerCase() === 'f') { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen?.(); }
      else if (e.key === 'Escape' && !document.fullscreenElement) navigate('academy');
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [go, saveStill]);

  return (
    <div className="ex" data-quiet={quiet}>
      <div className="ex-frame" ref={frame}>
        {plate.kind === 'rink'
          ? <Rink key={plate.id} standard={plate.standard} view="full" pad={0.4} />
          : <ScenarioPlate key={plate.id} id={plate.scenario} overlay={plate.overlay} paused={paused} />}
      </div>
      <div className="ex-label">
        <div>
          <span className="kicker">{label.kicker}</span>
          <h1>{label.title}</h1>
          <p>{label.caption}</p>
        </div>
        <span className="mono ex-foot">{label.footer}</span>
      </div>
      <nav className="ex-controls" aria-label="Exhibition controls">
        <span className="small" role="status">{note}</span>
        <button type="button" className="btn ghost sm" onClick={() => go(-1)}>‹ Previous</button>
        <button type="button" className="btn ghost sm" onClick={() => setPaused((p) => !p)}>{paused ? 'Resume' : 'Pause'}</button>
        <button type="button" className="btn ghost sm" onClick={() => go(1)}>Next ›</button>
        <button type="button" className="btn ghost sm" onClick={() => void saveStill()} title="Save this plate as a 3840 × 2160 PNG">Save still</button>
        <a className="btn quiet sm" href="#academy">Leave</a>
      </nav>
    </div>
  );
}
