/** Comparative scenes: two clips from the same local file, side by side (two video elements on one object URL) or one after the other. */
import { useEffect, useState } from 'react';
import { Button, Empty, Segmented } from '../../../../ui/index.tsx';
import type { Clip } from '../../engine/project.ts';
import { formatTime } from '../../engine/time.ts';
import { Note } from '../bits.tsx';
import { useStudio } from '../context.ts';
import { PlayerController, usePlayer } from '../player.ts';

function Pane({ player, clip, url, label }: { player: PlayerController; clip: Clip; url: string; label: string }) {
  const ready = usePlayer(player, (p) => p.ready);
  const playing = usePlayer(player, (p) => p.playing);
  const tenth = usePlayer(player, (p) => Math.floor(p.time * 10 + 1e-6) / 10);
  useEffect(() => { if (ready) player.seek(clip.start); }, [ready, clip.start, clip.id, player]);
  return (
    <div className="vas-pane stack vas-tight">
      <div className="spread"><b>{label} · {clip.title}</b><span className="mono small">{formatTime(tenth)} <span className="faint">in {formatTime(clip.start)}–{formatTime(clip.end)}</span></span></div>
      <div className="vas-frame"><video ref={player.attach} src={url} playsInline muted preload="auto" aria-label={`Scene ${label}: ${clip.title}`} /></div>
      <div className="vas-buttons" role="group" aria-label={`Scene ${label} controls`}>
        <Button small variant="ghost" onClick={() => player.step(-1)}>−1 f</Button>
        <Button small onClick={() => (playing ? player.pause() : player.playRange({ start: tenth >= clip.end - 0.05 || tenth < clip.start ? clip.start : tenth, end: clip.end, loop: false, label: clip.id }))}>{playing ? 'Pause' : 'Play'}</Button>
        <Button small variant="ghost" onClick={() => player.step(1)}>+1 f</Button>
        <Button small variant="quiet" onClick={() => { player.pause(); player.seek(clip.start); }}>To start</Button>
      </div>
    </div>
  );
}

export function CompareTool() {
  const s = useStudio();
  const { project, url } = s;
  const [a] = useState(() => new PlayerController());
  const [b] = useState(() => new PlayerController());
  const [idA, setA] = useState('');
  const [idB, setB] = useState('');
  const [mode, setMode] = useState<'side' | 'sequence'>('side');
  useEffect(() => { a.fps = project.fps; b.fps = project.fps; }, [a, b, project.fps]);
  const clipA = project.clips.find((c) => c.id === idA) ?? project.clips[0];
  const clipB = project.clips.find((c) => c.id === idB) ?? project.clips[1] ?? project.clips[0];
  if (project.clips.length < 2) return <Empty title="Two clips are needed">Save at least two clips (I, O, then C) to compare scenes.</Empty>;
  if (!url) return <Empty title="Video not loaded">Select the footage again in the Mark tab to compare scenes; the Academy keeps no copy of it.</Empty>;
  const pick = (value: string, set: (v: string) => void, label: string) => (
    <label><span className="label">{label}</span>
      <select value={value} onChange={(e) => set(e.target.value)}>{project.clips.map((c) => <option key={c.id} value={c.id}>{formatTime(c.start)} · {c.title}</option>)}</select>
    </label>
  );
  const both = () => { a.playRange({ start: clipA.start, end: clipA.end, loop: false }); b.playRange({ start: clipB.start, end: clipB.end, loop: false }); };
  const sequence = () => { b.pause(); b.seek(clipB.start); a.playRange({ start: clipA.start, end: clipA.end, loop: false }, () => b.playRange({ start: clipB.start, end: clipB.end, loop: false })); };
  return (
    <div className="stack">
      <div className="spread">
        <div className="vas-filters">{pick(clipA.id, setA, 'Scene A')}{pick(clipB.id, setB, 'Scene B')}</div>
        <Segmented label="Comparison mode" value={mode} onChange={setMode} options={[{ value: 'side', label: 'Side by side' }, { value: 'sequence', label: 'One after the other' }]} />
      </div>
      <div className="row">
        {mode === 'side' ? <Button small onClick={both}>Play both from their starts</Button> : <Button small onClick={sequence}>Play A, then B</Button>}
        <Button small variant="ghost" onClick={() => { a.pause(); b.pause(); }}>Pause both</Button>
      </div>
      <div className="vas-compare">
        <Pane player={a} clip={clipA} url={url} label="A" />
        <Pane player={b} clip={clipB} url={url} label="B" />
      </div>
      <Note>Both scenes play from the same local file through the same object URL; each steps independently at the assumed {project.fps} fps. Sound is muted here. The main player rests while you compare.</Note>
    </div>
  );
}
