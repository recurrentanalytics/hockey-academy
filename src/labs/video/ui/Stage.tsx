/** The player: picture, transport, timeline, shortcut strip. */
import { useEffect, useMemo, useRef, useState, type DragEvent, type PointerEvent as RPointerEvent } from 'react';
import { Button, Segmented } from '../../../ui/index.tsx';
import { categoryOf } from '../engine/categories.ts';
import { formatBytes, type FileMatch } from '../engine/project.ts';
import { formatDuration, formatTime, frameIndex, SPEEDS } from '../engine/time.ts';
import { assignBarLanes, assignLanes, fraction, timelineWindow } from '../engine/timeline.ts';
import { Glyph } from './bits.tsx';
import { useStudio } from './context.ts';
import { usePlayer } from './player.ts';

export const VIDEO_ACCEPT = 'video/*,.mp4,.m4v,.mov,.webm,.mkv,.ogv';

export function pickVideo(files: FileList | null | undefined): File | null {
  if (!files) return null;
  for (const f of files) if (f.type.startsWith('video/') || /\.(mp4|m4v|mov|webm|mkv|ogv|avi)$/i.test(f.name)) return f;
  return null;
}

export function Stage({ onFile, match, onAcceptFile, onRejectFile, loading }: {
  onFile: (f: File) => void;
  /** set when a re-selected file does not look like the recorded one */
  match: FileMatch | null;
  onAcceptFile: () => void;
  onRejectFile: () => void;
  loading: boolean;
}) {
  const s = useStudio();
  const { player, project } = s;
  const error = usePlayer(player, (p) => p.error);
  const size = usePlayer(player, (p) => (p.width && p.height ? `${p.width} / ${p.height}` : '16 / 9'));
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const f = pickVideo(e.dataTransfer.files);
    if (f) onFile(f); else s.say('That is not a video file.');
  };
  const f = project.file;
  return (
    <>
      <div
        className="vas-frame" data-over={over} data-empty={!s.url} style={{ aspectRatio: s.url ? size : undefined }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}
      >
        {s.url ? (
          // The source is an object URL of the local file: the browser reads it from disk; nothing is uploaded.
          <video ref={player.attach} src={s.url} playsInline preload="auto" onClick={() => player.toggle()} aria-label={`Footage: ${f?.name ?? 'selected file'}`} />
        ) : (
          <div className="vas-reselect">
            <div className="kicker">Video not loaded</div>
            <h3>{f ? 'Select the footage again' : 'Select the footage'}</h3>
            <p className="small">
              {f
                ? <>The Academy keeps your annotations, never the video. To watch it, choose the same file again: <b className="mono">{f.name}</b> <span className="muted">({formatBytes(f.size)}{f.duration > 0 ? `, ${formatDuration(f.duration)}` : ''})</span>.</>
                : 'No file is recorded for this project. Any video you choose becomes its footage.'}
            </p>
            <div className="row">
              <Button onClick={() => input.current?.click()}>Choose the video file</Button>
              <span className="small muted">or drop it here</span>
            </div>
            <p className="small faint">Lists, summaries, the report and exports work without the video.</p>
          </div>
        )}
        {s.url && loading && !error ? <div className="vas-veil"><span className="kicker">Reading the file…</span></div> : null}
        {error ? <div className="vas-veil"><div className="vas-reselect"><h3>The video cannot be played</h3><p className="small">{error}</p><Button onClick={() => input.current?.click()}>Choose another file</Button></div></div> : null}
      </div>
      <input ref={input} type="file" accept={VIDEO_ACCEPT} className="sr-only" tabIndex={-1} aria-label="Video file" data-testid="vas-file"
        onChange={(e) => { const file = pickVideo(e.target.files); e.target.value = ''; if (file) onFile(file); }} />
      {match && match.status !== 'same' && match.status !== 'unrecorded' ? (
        <div className="vas-warning" role="alert">
          <h4>{match.status === 'renamed' ? 'Same size and length, different name' : 'This does not look like the file the project was made from'}</h4>
          <table className="tbl vas-compact">
            <thead><tr><th /><th>Recorded</th><th>Selected now</th></tr></thead>
            <tbody>{match.differences.map((d) => <tr key={d.field}><td className="label">{d.field}</td><td className="mono">{d.expected}</td><td className="mono">{d.actual}</td></tr>)}</tbody>
          </table>
          <p className="small">
            {match.status === 'renamed'
              ? 'It is probably the same footage, renamed. If so, your timestamps still fit.'
              : 'If this is a different cut or encoding, your timestamps may point at the wrong moments. Check a few markers before trusting them.'}
          </p>
          <div className="row">
            <Button small onClick={onAcceptFile}>Use this file and record it</Button>
            <Button small variant="ghost" onClick={onRejectFile}>Choose another file</Button>
          </div>
        </div>
      ) : null}
      <Transport />
      <Timeline />
      <Status />
      <Shortcuts />
    </>
  );
}

function Clock() {
  const s = useStudio();
  const tenth = usePlayer(s.player, (p) => Math.floor(p.time * 10 + 1e-6));
  const frame = frameIndex(tenth / 10, s.project.fps);
  return (
    <div className="vas-clock" title={`Frame number is an estimate at the assumed ${s.project.fps} fps`}>
      <span className="num">{formatTime(tenth / 10)}</span>
      <span className="mono faint"> / {formatTime(s.duration)}</span>
      <span className="mono faint vas-frame-no">≈ frame {frame} @ {s.project.fps} fps (assumed)</span>
    </div>
  );
}

function Transport() {
  const s = useStudio();
  const { player } = s;
  const playing = usePlayer(player, (p) => p.playing);
  const rate = usePlayer(player, (p) => p.rate);
  const off = !s.hasVideo;
  return (
    <div className="vas-transport">
      <Clock />
      <div className="vas-buttons" role="group" aria-label="Playback">
        <Button small variant="ghost" disabled={off} onClick={() => player.nudge(-5)} title="Back 5 seconds (Shift + ←)">−5 s</Button>
        <Button small variant="ghost" disabled={off} onClick={() => player.step(-1)} title="Back one frame (←)">−1 f</Button>
        <Button small disabled={off} onClick={() => player.toggle()} className="vas-play" title="Play / pause (Space)">{playing ? 'Pause' : 'Play'}</Button>
        <Button small variant="ghost" disabled={off} onClick={() => player.step(1)} title="Forward one frame (→)">+1 f</Button>
        <Button small variant="ghost" disabled={off} onClick={() => player.nudge(5)} title="Forward 5 seconds (Shift + →)">+5 s</Button>
        <label className="vas-speed">
          <span className="label">Speed</span>
          <select value={String(rate)} disabled={off} onChange={(e) => player.setRate(Number(e.target.value))} aria-label="Playback speed">
            {SPEEDS.map((v) => <option key={v} value={v}>{v}×</option>)}
          </select>
        </label>
      </div>
      <div className="vas-buttons" role="group" aria-label="Annotate">
        <Button small variant="ghost" disabled={off} onClick={() => s.setIo({ ...s.io, in: null, out: null })} title="Clear the in and out points" className="vas-clear" style={{ visibility: s.io.in === null && s.io.out === null ? 'hidden' : 'visible' }}>Clear</Button>
        <Button small variant="ghost" disabled={off} onClick={() => s.markIn()} title="Set the in point here (I)">In{s.io.in !== null ? ` ${formatTime(s.io.in)}` : ''}</Button>
        <Button small variant="ghost" disabled={off} onClick={() => s.markOut()} title="Set the out point here (O)">Out{s.io.out !== null ? ` ${formatTime(s.io.out)}` : ''}</Button>
        <Button small variant="ghost" disabled={off || s.io.in === null || s.io.out === null} onClick={() => s.saveClip()} title="Save the stretch between in and out as a clip (C)">Save clip</Button>
        <Button small disabled={off} onClick={() => s.mark()} title="Mark an event at the current time (M)">Mark</Button>
      </div>
    </div>
  );
}
const ZOOMS = [{ value: '0', label: 'All' }, { value: '600', label: '10 min' }, { value: '120', label: '2 min' }, { value: '30', label: '30 s' }] as const;

function Timeline() {
  const s = useStudio();
  const { player, project, duration } = s;
  const [span, setSpan] = useState<string>('0');
  const [width, setWidth] = useState(600);
  const box = useRef<HTMLDivElement>(null);
  const scrub = useRef<HTMLDivElement>(null);
  const start = usePlayer(player, (p) => timelineWindow(p.time, duration, Number(span)).start);
  const range = usePlayer(player, (p) => p.range);
  const w = useMemo(() => { const win = timelineWindow(start, duration, Number(span)); return win; }, [start, duration, span]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth || 600));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const visible = project.markers.filter((m) => m.t >= w.start - 1e-6 && m.t <= w.end + 1e-6);
  const perPx = (w.end - w.start) / Math.max(1, width);
  const lanes = assignLanes(visible.map((m) => m.t), perPx * 40, 3);
  const clips = project.clips.filter((c) => c.end > w.start && c.start < w.end);
  const clipLanes = assignBarLanes(clips, 2, perPx * 2);
  const pct = (t: number) => `${Math.min(100, Math.max(0, fraction(t, w) * 100))}%`;
  const zooms = ZOOMS.filter((z) => z.value === '0' || Number(z.value) < duration);

  const at = (e: RPointerEvent) => {
    const r = scrub.current!.getBoundingClientRect();
    return w.start + Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (w.end - w.start);
  };
  const dragging = useRef(false);
  const off = duration <= 0;
  const labels = [0, 0.25, 0.5, 0.75, 1].map((f) => w.start + f * (w.end - w.start));

  return (
    <div className="vas-timeline" data-off={off}>
      <div className="spread vas-tl-head">
        <span className="label">Timeline <span className="faint mono">{project.markers.length} markers · {project.clips.length} clips</span></span>
        {zooms.length > 1 ? <Segmented label="Timeline zoom" options={zooms} value={span as (typeof ZOOMS)[number]['value']} onChange={setSpan} /> : null}
      </div>
      <div className="vas-tl" ref={box}>
        <div className="vas-tl-marks" aria-label="Markers">
          {visible.map((m, i) => {
            const cat = categoryOf(project.categories, m.category);
            const f = fraction(m.t, w);
            return (
              <button
                key={m.id} type="button" className="vas-tick" data-tone={cat.tone} data-flip={f > 0.9} data-on={s.selectedMarker === m.id}
                style={{ left: pct(m.t), top: lanes[i] * 20 }}
                title={`${formatTime(m.t)} · ${cat.label}${m.outcome ? ` (${m.outcome})` : ''}${m.team ? ` · ${project.teams[m.team]}` : ''}`}
                aria-label={`Marker ${formatTime(m.t)}, ${cat.label}${m.outcome ? `, ${m.outcome}` : ''}`}
                onClick={() => { s.seek(m.t); s.selectMarker(m.id); }}
              >
                <Glyph shape={cat.shape} size={10} /><b>{cat.code}</b>
              </button>
            );
          })}
        </div>
        <div
          className="vas-tl-scrub" ref={scrub} role="slider" tabIndex={off ? -1 : 0} aria-label="Position in the video"
          aria-valuemin={0} aria-valuemax={Math.round(duration)} aria-valuenow={Math.round(start)} aria-valuetext="Use the arrow keys to step, or drag"
          onPointerDown={(e) => { if (off || !s.hasVideo) return; dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); player.seek(at(e)); }}
          onPointerMove={(e) => { if (dragging.current) player.seek(at(e)); }}
          onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }}
        >
          {s.io.in !== null && s.io.out !== null && s.io.out > w.start && s.io.in < w.end ? <div className="vas-io" style={{ left: pct(s.io.in), right: `calc(100% - ${pct(s.io.out)})` }} /> : null}
          {s.io.in !== null && s.io.in >= w.start && s.io.in <= w.end ? <div className="vas-iomark" data-kind="in" style={{ left: pct(s.io.in) }}><b>I</b></div> : null}
          {s.io.out !== null && s.io.out >= w.start && s.io.out <= w.end ? <div className="vas-iomark" data-kind="out" style={{ left: pct(s.io.out) }}><b>O</b></div> : null}
          <Progress w={w} />
        </div>
        <div className="vas-tl-clips" aria-label="Clips">
          {clips.map((c, i) => (
            <button
              key={c.id} type="button" className="vas-clipbar" data-on={range?.label === c.id}
              style={{ left: pct(c.start), width: `max(10px, calc(${pct(c.end)} - ${pct(c.start)}))`, top: clipLanes[i] * 20 }}
              title={`Clip “${c.title}” ${formatTime(c.start)}–${formatTime(c.end)} — press to play`}
              aria-label={`Clip ${c.title}, ${formatTime(c.start)} to ${formatTime(c.end)}`}
              onClick={() => s.playClip(c.id)}
            ><span>{c.title}</span></button>
          ))}
        </div>
        <Playhead w={w} />
      </div>
      <div className="vas-tl-axis mono faint" aria-hidden="true">{labels.map((t, i) => <span key={i}>{formatTime(t)}</span>)}</div>
    </div>
  );
}

function Progress({ w }: { w: { start: number; end: number } }) {
  const s = useStudio();
  const time = usePlayer(s.player, (p) => p.time);
  return <div className="vas-progress" style={{ width: `${Math.min(100, Math.max(0, fraction(time, w) * 100))}%` }} />;
}
function Playhead({ w }: { w: { start: number; end: number } }) {
  const s = useStudio();
  const time = usePlayer(s.player, (p) => p.time);
  const f = fraction(time, w);
  if (!s.hasVideo || f < 0 || f > 1) return null;
  return <div className="vas-playhead" style={{ left: `${f * 100}%` }} />;
}

function Status() {
  const s = useStudio();
  const range = usePlayer(s.player, (p) => p.range);
  const clip = range ? s.project.clips.find((c) => c.id === range.label) : null;
  return (
    <div className="vas-status">
      {range ? (
        <div className="row vas-range">
          <span className="small">Playing {clip ? <>clip <b>“{clip.title}”</b></> : 'a stretch'} <span className="mono">{formatTime(range.start)}–{formatTime(range.end)}</span></span>
          <Button small variant="ghost" aria-pressed={range.loop} onClick={() => s.player.setLoop(!range.loop)}>{range.loop ? 'Looping' : 'Loop'}</Button>
          <Button small variant="quiet" onClick={() => s.player.clearRange()}>Release</Button>
        </div>
      ) : null}
      <StatusLine />
    </div>
  );
}
function StatusLine() {
  const line = useStatusLine();
  return <div className="small vas-say" role="status" aria-live="polite">{line}</div>;
}

/* The status line lives outside React state of the studio so that a message does not re-render every tool. */
let statusText = '';
const statusSubs = new Set<() => void>();
export function setStatusLine(text: string) { statusText = text; for (const fn of statusSubs) fn(); }
function useStatusLine(): string {
  const [, bump] = useState(0);
  useEffect(() => { const fn = () => bump((n) => n + 1); statusSubs.add(fn); return () => { statusSubs.delete(fn); }; }, []);
  return statusText;
}

function Shortcuts() {
  const keys: [string, string][] = [
    ['Space', 'play / pause'], ['← →', 'one frame'], ['Shift + ← →', '5 s'], ['I', 'in point'], ['O', 'out point'], ['C', 'save clip'], ['M', 'mark'], ['Ctrl + Z', 'undo'],
  ];
  return (
    <div className="vas-help" aria-label="Keyboard shortcuts">
      <span className="kicker">Keys</span>
      {keys.map(([k, what]) => <span key={k}><kbd>{k}</kbd> {what}</span>)}
    </div>
  );
}
