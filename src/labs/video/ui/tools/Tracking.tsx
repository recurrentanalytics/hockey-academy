/** Manual tracking: click the rink diagram where a named player is, step the video, click again. */
import { useState } from 'react';
import { downloadText } from '../../../../records/store.ts';
import { Rink, RinkLabel } from '../../../../rink/Rink.tsx';
import { Button, ModelNote, Segmented, Slider, Stat } from '../../../../ui/index.tsx';
import { exportBaseName, tracksCsv } from '../../engine/csv.ts';
import { addSample, addTrack, directionAt, removeSample, removeTrack, toScreen, toStored, updateTrack, type Team } from '../../engine/project.ts';
import { formatDuration, formatTime } from '../../engine/time.ts';
import { msToKmh, TRACK_ESTIMATE_NOTE, trackStats } from '../../engine/tracking.ts';
import { Note, teamOptions, TextField, TimeLink, type TeamChoice } from '../bits.tsx';
import { useStudio } from '../context.ts';
import { usePlayer } from '../player.ts';
import { DirectionControl } from './Mark.tsx';

const ADVANCE = [
  { value: 'none', label: 'Stay' }, { value: 'f1', label: '1 frame' }, { value: 'f5', label: '5 frames' }, { value: 's05', label: '0.5 s' }, { value: 's1', label: '1 s' },
] as const;
type Advance = (typeof ADVANCE)[number]['value'];

export function TrackingTool() {
  const s = useStudio();
  const { project, player } = s;
  const [wanted, setTrackId] = useState<string>('');
  const [name, setName] = useState('');
  const [advance, setAdvance] = useState<Advance>('s05');
  const [clickError, setClickError] = useState(1);
  const tenth = usePlayer(player, (p) => Math.round(p.time * 10) / 10);
  const track = project.tracks.find((t) => t.id === wanted) ?? project.tracks[0];
  const dir = directionAt(project, tenth);

  const create = () => {
    const before = new Set(project.tracks.map((t) => t.id));
    s.apply((p) => { const next = addTrack(p, { player: name }); const made = next.tracks.find((t) => !before.has(t.id)); if (made) setTrackId(made.id); return next; });
    setName('');
  };
  const place = (p: { x: number; y: number }) => {
    if (!track) { s.say('Name a player and start a track first.'); return; }
    if (!s.hasVideo) { s.say('Select the video file first: a sample needs a moment in the footage.'); return; }
    const t = s.now();
    player.pause();
    s.apply((prj) => addSample(prj, track.id, { t, ...toStored(p, directionAt(prj, t)) }));
    if (advance === 'f1') player.step(1);
    else if (advance === 'f5') player.step(5);
    else if (advance === 's05') player.nudge(0.5);
    else if (advance === 's1') player.nudge(1);
    s.say(`Sample placed for ${track.player} at ${formatTime(t)}.`);
  };

  const stats = track ? trackStats(track, clickError) : null;
  const near = (t: number) => Math.abs(t - tenth) < 0.06;

  return (
    <div className="stack">
      <div className="stack vas-tight">
        <h4>Manual tracking</h4>
        <p className="small muted measure">
          Follow one player by hand: pause, tap the diagram where the player is, step the video, tap again. Nothing is tracked automatically —
          every sample is your own placement, by eye, from a camera picture onto a top-down drawing.
        </p>
      </div>

      <div className="vas-pair vas-newtrack">
        <TextField label="New track — player" value={name} onChange={setName} placeholder="number or name" />
        <Button small variant="ghost" onClick={create}>Start track</Button>
      </div>

      {project.tracks.length > 0 && track ? (
        <>
          <div className="vas-filters">
            <label><span className="label">Track</span>
              <select value={track.id} onChange={(e) => setTrackId(e.target.value)}>
                {project.tracks.map((t) => <option key={t.id} value={t.id}>{t.player} ({t.samples.length} samples)</option>)}
              </select>
            </label>
            <label><span className="label">Player</span>
              <input type="text" value={track.player} onChange={(e) => s.apply((p) => updateTrack(p, track.id, { player: e.target.value }), `tr:${track.id}`)} />
            </label>
          </div>
          <div className="spread">
            <Segmented<TeamChoice> label="Team of the tracked player" value={track.team ?? 'none'} options={teamOptions(project.teams, '—')}
              onChange={(v) => s.apply((p) => updateTrack(p, track.id, { team: v === 'none' ? undefined : (v as Team) }))} />
            <Button small variant="quiet" danger onClick={() => { s.apply((p) => removeTrack(p, track.id)); s.say(`Track “${track.player}” deleted. Undo brings it back.`); }}>Delete track</Button>
          </div>

          <div className="stack vas-tight">
            <div className="spread">
              <span className="label">Tap where {track.player} is at <span className="mono">{formatTime(tenth)}</span></span>
              <span className="row"><span className="label">then</span><Segmented label="After placing a sample, advance the video by" value={advance} options={ADVANCE} onChange={setAdvance} /></span>
            </div>
            <Rink standard={project.standard} className="vas-rink-track" ariaLabel="Rink diagram as seen by the camera: tap where the tracked player is now" onPointerDown={place}>
              <RinkLabel x={dir * 21} y={-10.6} size={1.7} className="vas-rink-note">{`A attacks ${dir === 1 ? '→' : '←'}`}</RinkLabel>
              <polyline className="vas-path" points={track.samples.map((p) => { const q = toScreen(p, directionAt(project, p.t)); return `${q.x},${q.y}`; }).join(' ')} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
              {track.samples.map((p, i) => {
                const q = toScreen(p, directionAt(project, p.t));
                return (
                  <g key={p.t} className="vas-sample" data-now={near(p.t)}>
                    <circle cx={q.x} cy={q.y} r={near(p.t) ? 0.95 : 0.6} />
                    {track.samples.length <= 40 || near(p.t) ? <RinkLabel x={q.x} y={q.y - 1.7} size={1.5}>{i + 1}</RinkLabel> : null}
                  </g>
                );
              })}
            </Rink>
            <DirectionControl t={tenth} />
          </div>

          {stats ? (
            <div className="stack hair-top">
              <div className="grid vas-stats">
                <Stat label="Samples" value={stats.samples} />
                <Stat label="Path length (est.)" value={stats.samples >= 2 ? stats.pathLength.toFixed(1) : '—'} unit="m" note={stats.samples >= 2 && clickError > 0 ? `± up to ${stats.pathLengthBound.toFixed(1)} m` : undefined} />
                <Stat label="Avg. speed between samples (est.)" value={stats.averageSpeed !== null ? stats.averageSpeed.toFixed(1) : '—'} unit="m/s"
                  note={stats.averageSpeed !== null ? `${msToKmh(stats.averageSpeed).toFixed(1)} km/h over ${formatDuration(stats.duration)}` : 'needs two samples at different times'} />
              </div>
              <ModelNote>
                {TRACK_ESTIMATE_NOTE} The ± figure is a worst case under an assumption you set: if every click may be off by up to {clickError.toFixed(1)} m,
                each straight segment may be off by twice that.
              </ModelNote>
              <Slider label="Assumed click error" value={clickError} min={0} max={3} step={0.1} unit="m" onChange={setClickError} format={(v) => v.toFixed(1)}
                hint="An assumption, not a known quantity: how far a tap on the diagram may be from where the player really was." />
              {track.samples.length > 0 ? (
                <div className="tbl-wrap">
                  <table className="tbl vas-compact">
                    <thead><tr><th>#</th><th>Time</th><th className="n">x, y (m, norm.)</th><th className="n">From previous (est.)</th><th className="n">Speed (est.)</th><th /></tr></thead>
                    <tbody>
                      {track.samples.map((p, i) => {
                        const seg = i > 0 ? stats.segments[i - 1] : null;
                        return (
                          <tr key={p.t} data-on={near(p.t)}>
                            <td className="mono">{i + 1}</td>
                            <td><TimeLink t={p.t} onSeek={s.seek} /></td>
                            <td className="n">{p.x.toFixed(1)}, {p.y.toFixed(1)}</td>
                            <td className="n">{seg ? `${seg.distance.toFixed(1)} m in ${seg.dt.toFixed(2)} s` : '—'}</td>
                            <td className="n">{seg && seg.speed !== null ? `${seg.speed.toFixed(1)} m/s` : '—'}</td>
                            <td className="vas-rowact"><Button small variant="quiet" danger aria-label={`Delete sample ${i + 1}`} onClick={() => s.apply((prj) => removeSample(prj, track.id, p.t))}>Delete</Button></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : null}
              <div className="row">
                <Button small variant="ghost" onClick={() => downloadText(`${exportBaseName(project)}-tracks.csv`, tracksCsv(project), 'text/csv')}>Export tracks CSV</Button>
              </div>
            </div>
          ) : null}
        </>
      ) : (
        <Note>No track yet. Name a player above and start one; then tap the diagram while stepping through the video.</Note>
      )}
    </div>
  );
}
