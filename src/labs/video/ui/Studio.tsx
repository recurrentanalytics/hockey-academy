/** One open project: the player on one side, the tools on the other. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { records } from '../../../records/store.ts';
import { Button } from '../../../ui/index.tsx';
import { addClip, addMarker, checkClipRange, formatBytes, makeId, matchFile, touch, type FileMatch, type Team, type VideoProject } from '../engine/project.ts';
import { EMPTY_IN_OUT, formatDuration, formatTime, roundTime, setInPoint, setOutPoint, type InOut } from '../engine/time.ts';
import { StudioContext, TABS, type Studio as StudioApi, type TabId } from './context.ts';
import { PlayerController, usePlayer } from './player.ts';
import { pickVideo, setStatusLine, Stage } from './Stage.tsx';
import { MarkTool } from './tools/Mark.tsx';
import { MarkersTool } from './tools/Markers.tsx';
import { ClipsTool } from './tools/Clips.tsx';
import { TrackingTool } from './tools/Tracking.tsx';
import { DecisionsTool } from './tools/Decisions.tsx';
import { SummaryTool } from './tools/Summary.tsx';
import { CompareTool } from './tools/Compare.tsx';
import { ReportTool } from './tools/Report.tsx';
import { ProjectTool } from './tools/Project.tsx';

const COLLECTION = 'video-projects';
const UNDO_DEPTH = 60;
const COALESCE_MS = 2500;

export function Studio({ initial, initialFile, onClose, onDeleted }: { initial: VideoProject; initialFile: File | null; onClose: () => void; onDeleted: () => void }) {
  const [project, setProject] = useState(initial);
  const [player] = useState(() => new PlayerController());
  const [file, setFile] = useState<File | null>(initialFile);
  const [url, setUrl] = useState<string | null>(null);
  const [match, setMatch] = useState<FileMatch | null>(null);
  const [tab, setTab] = useState<TabId>('mark');
  const [selectedMarker, selectMarker] = useState<string | null>(null);
  const [editingClip, setEditingClip] = useState<string | null>(null);
  const [io, setIo] = useState<InOut>(EMPTY_IN_OUT);
  const [saved, setSaved] = useState<'saved' | 'saving' | 'error'>('saved');
  const [canUndo, setCanUndo] = useState(false);
  const [pauseOnMark, setPauseOnMark] = useState(true);

  const ready = usePlayer(player, (p) => p.ready);
  const playerDuration = usePlayer(player, (p) => p.duration);
  const hasVideo = Boolean(url) && ready;
  const duration = hasVideo ? playerDuration : project.file?.duration ?? 0;

  const live = useRef(project);
  live.current = project;
  const undo = useRef<{ project: VideoProject; key?: string; at: number }[]>([]);
  const last = useRef<{ category: string; team?: Team }>({ category: initial.categories[0]?.id ?? 'other' });

  /* ----- the file: an object URL of a local file, made here and revoked here; never sent anywhere ----- */
  useEffect(() => {
    if (!file) { setUrl(null); return; }
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => { URL.revokeObjectURL(u); };
  }, [file]);
  useEffect(() => { player.fps = project.fps; }, [player, project.fps]);

  const say = useCallback((m: string) => setStatusLine(m), []);
  useEffect(() => { setStatusLine(''); return () => setStatusLine(''); }, []);

  /* ----- saving: annotations only, debounced ----- */
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flush = useCallback(() => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (!dirty.current) return;
    dirty.current = false;
    records().save(COLLECTION, touch(live.current)).then(() => { if (!dirty.current) setSaved('saved'); }, () => setSaved('error'));
  }, []);
  const schedule = useCallback(() => {
    dirty.current = true;
    setSaved('saving');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 450);
  }, [flush]);
  useEffect(() => {
    window.addEventListener('pagehide', flush);
    return () => { window.removeEventListener('pagehide', flush); flush(); };
  }, [flush]);

  const apply = useCallback((fn: (p: VideoProject) => VideoProject, coalesce?: string) => {
    const before = live.current;
    let next: VideoProject;
    try { next = fn(before); } catch (e) { say(e instanceof Error ? e.message : 'That change could not be made.'); return; }
    if (next === before) return;
    const top = undo.current[undo.current.length - 1];
    const now = Date.now();
    if (!(coalesce && top && top.key === coalesce && now - top.at < COALESCE_MS)) {
      undo.current.push({ project: before, key: coalesce, at: now });
      if (undo.current.length > UNDO_DEPTH) undo.current.shift();
    } else top.at = now;
    live.current = next;
    setProject(next);
    setCanUndo(true);
    schedule();
  }, [say, schedule]);
  const undoLast = useCallback(() => {
    const step = undo.current.pop();
    if (!step) return;
    live.current = step.project;
    setProject(step.project);
    setCanUndo(undo.current.length > 0);
    schedule();
    say('Undone.');
  }, [say, schedule]);

  /* ----- recognising the file when the video has loaded ----- */
  useEffect(() => {
    if (!file || !hasVideo) return;
    const candidate = { name: file.name, size: file.size, duration: playerDuration };
    const ref = live.current.file;
    const fresh = !ref || (ref.duration === 0 && ref.name === file.name && ref.size === file.size);
    if (fresh) {
      const next = { ...live.current, file: { name: file.name, size: file.size, duration: roundTime(playerDuration), ...(file.type ? { type: file.type } : {}) } };
      live.current = next; setProject(next); schedule();
      setMatch(null);
      return;
    }
    const m = matchFile(ref, candidate);
    setMatch(m);
    if (m.status === 'same') say(`Footage recognised: ${file.name}.`);
  }, [file, hasVideo, playerDuration, say, schedule]);
  const chooseFile = useCallback((f: File) => { setMatch(null); setFile(f); }, []);
  const acceptFile = () => {
    if (!file) return;
    apply((p) => ({ ...p, file: { name: file.name, size: file.size, duration: roundTime(player.state.duration), ...(file.type ? { type: file.type } : {}) } }));
    setMatch(null);
    say('The project now records this file as its footage.');
  };
  const rejectFile = () => { setFile(null); setMatch(null); };

  /* ----- actions shared by buttons and keys ----- */
  const now = useCallback(() => (player.state.ready ? roundTime(player.getTime()) : 0), [player]);
  const seek = useCallback((t: number) => {
    setTab((cur) => (cur === 'compare' ? 'clips' : cur));
    if (!player.state.ready) { say(`Select the video file to go to ${formatTime(t)}.`); return; }
    player.seek(t);
  }, [player, say]);
  const playClip = useCallback((id: string, loop = false) => {
    const c = live.current.clips.find((x) => x.id === id);
    if (!c) return;
    setTab((cur) => (cur === 'compare' ? 'clips' : cur));
    if (!player.state.ready) { say('Select the video file to play the clip.'); return; }
    player.playRange({ start: c.start, end: Math.min(c.end, player.state.duration), loop, label: c.id });
  }, [player, say]);
  const mark = useCallback(() => {
    if (!player.state.ready) { say('Select the video file first; a marker needs a moment in the footage.'); return; }
    const t = now();
    const id = makeId('m');
    const cats = live.current.categories;
    const category = cats.some((c) => c.id === last.current.category) ? last.current.category : cats[0].id;
    if (pauseOnMark) player.pause();
    apply((p) => addMarker(p, { t, category, team: last.current.team }, id));
    selectMarker(id);
    setTab('mark');
    say(`Marker placed at ${formatTime(t)}. Describe it in the Mark panel.`);
  }, [apply, now, pauseOnMark, player, say]);
  const markIn = useCallback(() => {
    if (!player.state.ready) return;
    const r = setInPoint(io, now());
    setIo(r.io);
    say(r.message ?? `In point at ${formatTime(r.io.in ?? 0)}.`);
  }, [io, now, player, say]);
  const markOut = useCallback(() => {
    if (!player.state.ready) return;
    const r = setOutPoint(io, now());
    setIo(r.io);
    say(r.message ?? `Out point at ${formatTime(r.io.out ?? 0)}.`);
  }, [io, now, player, say]);
  const saveClip = useCallback(() => {
    const problem = checkClipRange(io.in, io.out, player.state.ready ? player.state.duration : undefined);
    if (problem) { say(problem); return; }
    const id = makeId('c');
    apply((p) => addClip(p, { start: io.in as number, end: io.out as number }, id));
    setIo(EMPTY_IN_OUT);
    setEditingClip(id);
    setTab('clips');
    say(`Clip saved: ${formatTime(io.in as number)}–${formatTime(io.out as number)} (${formatDuration((io.out as number) - (io.in as number))}). Give it a title.`);
  }, [apply, io, player, say]);

  /* ----- keyboard ----- */
  const keys = useRef({ mark, markIn, markOut, saveClip, undoLast, tab });
  keys.current = { mark, markIn, markOut, saveClip, undoLast, tab };
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = keys.current;
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
      if (typing) return;
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); k.undoLast(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (k.tab === 'compare') return; // the comparison has its own two players
      const inStage = !!el && !!stageRef.current?.contains(el);
      const onControl = !!el && (el.tagName === 'BUTTON' || el.tagName === 'A' || el.getAttribute('role') === 'tab');
      switch (e.key) {
        case ' ':
          if (onControl && !inStage) return; // Space keeps its normal meaning on buttons in the tools
          e.preventDefault(); player.toggle(); break;
        case 'ArrowLeft': e.preventDefault(); if (e.shiftKey) player.nudge(-5); else player.step(-1); break;
        case 'ArrowRight': e.preventDefault(); if (e.shiftKey) player.nudge(5); else player.step(1); break;
        case 'i': case 'I': k.markIn(); break;
        case 'o': case 'O': k.markOut(); break;
        case 'c': case 'C': k.saveClip(); break;
        case 'm': case 'M': e.preventDefault(); k.mark(); break;
        default: return;
      }
    };
    // Space on a transport button would otherwise also "click" it when the key is released.
    const onKeyUp = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key === ' ' && el?.tagName === 'BUTTON' && stageRef.current?.contains(el) && keys.current.tab !== 'compare') e.preventDefault();
    };
    // A video dropped beside the drop zone must not make the browser navigate to it.
    const stop = (e: DragEvent) => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); };
    const dropAnywhere = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files') || e.defaultPrevented) return;
      e.preventDefault();
      const f = pickVideo(e.dataTransfer.files);
      if (f) chooseFile(f);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('dragover', stop);
    window.addEventListener('drop', dropAnywhere);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('dragover', stop);
      window.removeEventListener('drop', dropAnywhere);
    };
  }, [player, chooseFile]);

  // The main player rests while the comparison plays the same file in its own two elements.
  useEffect(() => { if (tab === 'compare') { player.pause(); player.clearRange(); } }, [tab, player]);

  const api: StudioApi = useMemo(() => ({
    project, apply, player, url, hasVideo, duration, now, seek, playClip, tab, setTab, selectedMarker, selectMarker, editingClip, setEditingClip,
    io, setIo, mark, markIn, markOut, saveClip, say,
  }), [project, apply, player, url, hasVideo, duration, now, seek, playClip, tab, selectedMarker, editingClip, io, mark, markIn, markOut, saveClip, say]);

  const remember = useCallback((category: string, team?: Team) => { last.current = { category, team }; }, []);
  const f = project.file;
  const counts: Partial<Record<TabId, number>> = { markers: project.markers.length, clips: project.clips.length, tracking: project.tracks.length, decisions: project.decisions.length };

  return (
    <StudioContext.Provider value={api}>
      <div className="vas-bar">
        <div className="vas-bar-title">
          <label className="sr-only" htmlFor="vas-title">Project title</label>
          <input id="vas-title" type="text" className="vas-title" value={project.title} onChange={(e) => apply((p) => ({ ...p, title: e.target.value }), 'title')} />
          <div className="small muted mono vas-fileline">
            {f ? <>{f.name} · {formatBytes(f.size)}{f.duration > 0 ? ` · ${formatDuration(f.duration)}` : ''}</> : 'no file recorded'}
            <span className="vas-saved" data-state={saved}>{saved === 'saved' ? 'Annotations saved' : saved === 'saving' ? 'Saving…' : 'Could not save — check the Academy server'}</span>
          </div>
        </div>
        <div className="row">
          <Button small variant="ghost" disabled={!canUndo} onClick={undoLast} title="Undo the last change (Ctrl + Z)">Undo</Button>
          <Button small variant="ghost" onClick={() => { flush(); onClose(); }}>Close project</Button>
        </div>
      </div>
      <div className="vas-work" data-mode={tab === 'compare' ? 'compare' : 'player'}>
        <div className="vas-stage" ref={stageRef}>
          <Stage onFile={chooseFile} match={match} onAcceptFile={acceptFile} onRejectFile={rejectFile} loading={Boolean(url) && !ready} />
        </div>
        <div className="vas-tools">
          <div className="vas-tabs" role="tablist" aria-label="Studio tools">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" id={`vas-tab-${t.id}`} aria-selected={tab === t.id} aria-controls="vas-panel" onClick={() => setTab(t.id)}>
                {t.label}{counts[t.id] ? <span className="mono"> {counts[t.id]}</span> : null}
              </button>
            ))}
          </div>
          <div className="vas-panel" id="vas-panel" role="tabpanel" aria-labelledby={`vas-tab-${tab}`}>
            {tab === 'mark' ? <MarkTool pauseOnMark={pauseOnMark} setPauseOnMark={setPauseOnMark} remember={remember} /> : null}
            {tab === 'markers' ? <MarkersTool /> : null}
            {tab === 'clips' ? <ClipsTool /> : null}
            {tab === 'tracking' ? <TrackingTool /> : null}
            {tab === 'decisions' ? <DecisionsTool /> : null}
            {tab === 'summary' ? <SummaryTool /> : null}
            {tab === 'compare' ? <CompareTool /> : null}
            {tab === 'report' ? <ReportTool /> : null}
            {tab === 'project' ? <ProjectTool onDelete={() => { dirty.current = false; if (timer.current) clearTimeout(timer.current); void records().remove(COLLECTION, project.id); onDeleted(); }} /> : null}
          </div>
        </div>
      </div>
    </StudioContext.Provider>
  );
}
