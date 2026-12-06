/** Transport, scrub bar and keyframe strip. */
import { Button, Segmented, Toggle } from '../../../ui/index.tsx';
import { deleteFrame, duplicateFrame, frameTimes, patchFrame } from '../engine/model.ts';
import type { Editor } from './useEditor.ts';
import { frameFractions } from './Stage3D.tsx';

const SPEEDS = [
  { value: '0.1', label: '⅒×' }, { value: '0.25', label: '¼×' }, { value: '0.5', label: '½×' }, { value: '1', label: '1×' }, { value: '2', label: '2×' },
] as const;

export function Timeline({ ed, editable = false, slow = false }: { ed: Editor; editable?: boolean; slow?: boolean }) {
  const s = ed.scenario, n = s.frames.length;
  const f = s.frames[ed.frame];
  const fr = frameFractions(s);
  const times = frameTimes(s);
  const speeds = slow ? SPEEDS : SPEEDS.slice(1);
  return (
    <div className="tb-timeline">
      <div className="tb-transport">
        <div className="row" style={{ gap: 6 }}>
          <Button small variant="ghost" onClick={() => ed.stepFrame(-1)} disabled={ed.t === null && ed.frame === 0} aria-label="Previous keyframe">‹ Frame</Button>
          <Button small onClick={() => (ed.playing ? ed.pause() : ed.play())} disabled={n < 2} style={{ minWidth: 76 }}>{ed.playing ? 'Pause' : 'Play'}</Button>
          <Button small variant="ghost" onClick={() => ed.stepFrame(1)} disabled={ed.t === null && ed.frame === n - 1} aria-label="Next keyframe">Frame ›</Button>
        </div>
        <span className="mono small tb-clock">{ed.now.toFixed(1)} / {ed.duration.toFixed(1)} s</span>
        <Segmented label="Playback speed" value={String(ed.speed) as (typeof SPEEDS)[number]['value']} options={speeds} onChange={(v) => ed.setSpeed(Number(v))} />
        <Toggle label="Loop" checked={ed.loop} onChange={ed.setLoop} />
      </div>
      <div className="tb-scrub">
        <input
          type="range" min={0} max={Math.max(0.01, ed.duration)} step={0.02} value={ed.now} disabled={n < 2}
          aria-label="Time in the sequence" onChange={(e) => ed.seek(Number(e.target.value))}
        />
        <div className="tb-ticks" aria-hidden="true">{fr.map((x, i) => <i key={i} style={{ left: `${x * 100}%` }} data-on={ed.t === null && i === ed.frame} />)}</div>
      </div>
      <div className="tb-frames" role="group" aria-label="Keyframes">
        {s.frames.map((k, i) => (
          <button key={k.id} type="button" aria-pressed={ed.t === null && i === ed.frame} onClick={() => ed.setFrame(i)} title={`${times[i].toFixed(1)} s`}>
            <b className="mono">{i + 1}</b><span>{k.title || 'Frame'}</span>
          </button>
        ))}
        {editable ? (
          <>
            <Button small variant="quiet" onClick={() => { ed.commit(duplicateFrame(s, ed.frame)); ed.setFrame(ed.frame + 1); }} title="Copy this frame as the next step, then move the pieces">+ Frame</Button>
            <Button small variant="quiet" danger disabled={n < 2} onClick={() => { ed.commit(deleteFrame(s, ed.frame)); ed.setFrame(Math.max(0, ed.frame - 1)); }}>Delete frame</Button>
          </>
        ) : null}
      </div>
      {editable && ed.t === null ? (
        <div className="tb-frame-fields">
          <label className="field"><span className="label">Frame title</span>
            <input type="text" value={f.title} onFocus={ed.begin} onChange={(e) => ed.change(patchFrame(s, ed.frame, { title: e.target.value }))} placeholder="e.g. Retrieval" />
          </label>
          <label className="field" style={{ maxWidth: 130 }}><span className="label">Seconds to here</span>
            <input type="number" min={0.2} max={20} step={0.1} value={f.duration} disabled={ed.frame === 0} onFocus={ed.begin}
              onChange={(e) => ed.change(patchFrame(s, ed.frame, { duration: Math.max(0.2, Number(e.target.value) || 0.2) }))} />
          </label>
          <label className="field" style={{ gridColumn: '1 / -1' }}><span className="label">What happens in this frame</span>
            <textarea rows={2} value={f.note} onFocus={ed.begin} onChange={(e) => ed.change(patchFrame(s, ed.frame, { note: e.target.value }))} />
          </label>
        </div>
      ) : null}
    </div>
  );
}
