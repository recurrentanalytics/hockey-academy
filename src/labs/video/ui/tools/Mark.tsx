/** Tagging: press Mark, then describe the event — category, outcome, team, player, note, and where on the ice. */
import { Rink, RinkLabel } from '../../../../rink/Rink.tsx';
import { Button, Segmented, Toggle } from '../../../../ui/index.tsx';
import { categoryOf, ENTRY_OUTCOME_NOTE } from '../../engine/categories.ts';
import {
  addPeriod, directionAt, knownPlayers, newDecision, periodAt, removeMarker, removePeriod, setPeriodDirection, toScreen, toStored, updateMarker, upsertDecision,
  type Marker, type Team,
} from '../../engine/project.ts';
import { formatTime } from '../../engine/time.ts';
import { CatBadge, Note, RinkMark, teamOptions, TextField, TimeInput, TimeLink, type TeamChoice } from '../bits.tsx';
import { useStudio } from '../context.ts';
import { usePlayer } from '../player.ts';

export const POSITION_CONVENTION =
  'Convention: the diagram is drawn as your camera sees the rink (near boards at the bottom). Positions are stored normalised — ' +
  'turned so that Team A always attacks to the right — so that periods played in opposite directions can be compared and plotted together.';

/** Which way Team A attacks on screen during the period at time t; start a new period when the teams change ends. */
export function DirectionControl({ t }: { t: number }) {
  const s = useStudio();
  const period = periodAt(s.project, t);
  const index = s.project.periods.indexOf(period);
  const onBoundary = s.project.periods.some((p) => Math.abs(p.from - t) < 0.005);
  return (
    <div className="vas-direction stack">
      <div className="spread">
        <span className="label">Period {index + 1} <span className="mono faint">from {formatTime(period.from)}</span></span>
        <Segmented
          label={`Direction in which ${s.project.teams.A} attacks on screen in this period`}
          value={period.attackA === 1 ? 'right' : 'left'}
          options={[{ value: 'left', label: '← A attacks left' }, { value: 'right', label: 'A attacks right →' }]}
          onChange={(v) => s.apply((p) => setPeriodDirection(p, period.id, v === 'right' ? 1 : -1))}
        />
      </div>
      <div className="row">
        <Button small variant="ghost" disabled={t <= 0 || onBoundary} onClick={() => { s.apply((p) => addPeriod(p, t)); s.say(`A new period starts at ${formatTime(t)}; the teams have changed ends.`); }}>
          New period from {formatTime(t)}
        </Button>
        {index > 0 ? <Button small variant="quiet" onClick={() => s.apply((p) => removePeriod(p, period.id))}>Remove this period start</Button> : null}
      </div>
    </div>
  );
}

function PositionPicker({ m }: { m: Marker }) {
  const s = useStudio();
  const dir = directionAt(s.project, m.t);
  const seen = m.pos ? toScreen(m.pos, dir) : null;
  const cat = categoryOf(s.project.categories, m.category);
  return (
    <div className="stack vas-pos">
      <div className="spread">
        <span className="label">Position on the ice <span className="faint">(optional — tap the diagram)</span></span>
        {m.pos ? <Button small variant="quiet" onClick={() => s.apply((p) => updateMarker(p, m.id, { pos: undefined }))}>Clear position</Button> : null}
      </div>
      <Rink
        standard={s.project.standard} className="vas-rink-pick" ariaLabel="Rink diagram as seen by the camera: tap where the event happened"
        onPointerDown={(p) => s.apply((prj) => updateMarker(prj, m.id, { pos: toStored(p, directionAt(prj, m.t)) }))}
      >
        <RinkLabel x={dir * 21} y={-10.6} size={1.7} className="vas-rink-note">{`A attacks ${dir === 1 ? '→' : '←'}`}</RinkLabel>
        {seen ? <g className="vas-mark" data-tone={cat.tone}><RinkMark shape={cat.shape} x={seen.x} y={seen.y} r={1.25} /><RinkLabel x={seen.x} y={seen.y - 2.6} size={2}>{cat.code}</RinkLabel></g> : null}
      </Rink>
      <DirectionControl t={m.t} />
      <Note>{POSITION_CONVENTION} A tap on a small diagram is a rough placement, not a measurement.</Note>
    </div>
  );
}

function MarkerForm({ m, remember }: { m: Marker; remember: (category: string, team?: Team) => void }) {
  const s = useStudio();
  const { project } = s;
  const cat = categoryOf(project.categories, m.category);
  const patch = (p: Partial<Omit<Marker, 'id'>>, key?: string) => s.apply((prj) => updateMarker(prj, m.id, p), key ? `m:${m.id}:${key}` : undefined);
  const done = (play: boolean) => { s.selectMarker(null); if (play) s.player.play(); };
  const outcomes = m.outcome && !cat.outcomes.includes(m.outcome) ? [...cat.outcomes, m.outcome] : cat.outcomes;
  return (
    <form className="stack vas-form" onSubmit={(e) => { e.preventDefault(); done(false); }}>
      <div className="spread">
        <h4>Marker</h4>
        <div className="row">
          <TimeInput label="Time of the marker" hideLabel value={m.t} onCommit={(t) => patch({ t })} />
          <Button small variant="ghost" disabled={!s.hasVideo} onClick={() => patch({ t: s.now() })} title="Move this marker to the moment now showing">Set to now</Button>
          <Button small variant="quiet" onClick={() => s.seek(m.t)}>Show</Button>
        </div>
      </div>

      <div className="stack vas-tight">
        <span className="label">Situation</span>
        <div className="vas-catgrid" role="group" aria-label="Situation category">
          {project.categories.map((c) => (
            <button key={c.id} type="button" className="vas-catbtn" data-tone={c.tone} aria-pressed={c.id === m.category}
              onClick={() => { patch({ category: c.id, outcome: c.outcomes.includes(m.outcome ?? '') ? m.outcome : undefined }); remember(c.id, m.team); }}>
              <CatBadge cat={c} /><span>{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      {outcomes.length > 0 ? (
        <div className="stack vas-tight">
          <span className="label">Outcome <span className="faint">(press again to clear)</span></span>
          <div className="vas-chips" role="group" aria-label="Outcome">
            {outcomes.map((o) => (
              <button key={o} type="button" className="vas-chipbtn" aria-pressed={m.outcome === o} onClick={() => patch({ outcome: m.outcome === o ? undefined : o })}>{o}</button>
            ))}
          </div>
          {cat.entry ? <Note>{ENTRY_OUTCOME_NOTE}</Note> : null}
        </div>
      ) : null}

      <div className="vas-pair">
        <div className="stack vas-tight">
          <span className="label">Team</span>
          <Segmented<TeamChoice> label="Team" value={m.team ?? 'none'} options={teamOptions(project.teams, '—')}
            onChange={(v) => { const team = v === 'none' ? undefined : v; patch({ team }); remember(m.category, team); }} />
        </div>
        <TextField label="Player" value={m.player ?? ''} placeholder="number or name" list="vas-players" onChange={(v) => patch({ player: v || undefined }, 'player')} />
        <datalist id="vas-players">{knownPlayers(project).map((p) => <option key={p} value={p} />)}</datalist>
      </div>
      <TextField label="Note" value={m.note} placeholder="what you saw" onChange={(v) => patch({ note: v }, 'note')} />

      <PositionPicker m={m} />

      <div className="row vas-actions">
        <Button type="submit">Done</Button>
        <Button variant="ghost" disabled={!s.hasVideo} onClick={() => done(true)}>Done &amp; play</Button>
        <Button variant="ghost" onClick={() => {
          const existing = project.decisions.find((d) => d.target.kind === 'marker' && d.target.id === m.id);
          if (!existing) s.apply((p) => upsertDecision(p, newDecision({ kind: 'marker', id: m.id })));
          s.setTab('decisions');
        }}>Analyse the decision</Button>
        <Button variant="quiet" danger onClick={() => { s.apply((p) => removeMarker(p, m.id)); s.selectMarker(null); s.say(`Marker at ${formatTime(m.t)} deleted. Undo brings it back.`); }}>Delete</Button>
      </div>
    </form>
  );
}

export function MarkTool({ pauseOnMark, setPauseOnMark, remember }: { pauseOnMark: boolean; setPauseOnMark: (v: boolean) => void; remember: (category: string, team?: Team) => void }) {
  const s = useStudio();
  const m = s.project.markers.find((x) => x.id === s.selectedMarker);
  if (m) return <MarkerForm m={m} remember={remember} />;
  return <MarkIdle pauseOnMark={pauseOnMark} setPauseOnMark={setPauseOnMark} />;
}

function MarkIdle({ pauseOnMark, setPauseOnMark }: { pauseOnMark: boolean; setPauseOnMark: (v: boolean) => void }) {
  const s = useStudio();
  const second = usePlayer(s.player, (p) => Math.floor(p.time));
  const recent = s.project.markers.filter((m) => m.t <= second + 1).slice(-4).reverse();
  return (
    <div className="stack">
      <div className="stack vas-tight">
        <h4>Mark what you observe</h4>
        <p className="small muted measure">
          Press <kbd>M</kbd> (or the button) the moment something happens. The marker takes that timestamp at once; you then describe it —
          situation, outcome, team, player, a note, and where on the ice. Every marker is your own observation: the studio detects nothing by itself.
        </p>
      </div>
      <div className="row">
        <Button disabled={!s.hasVideo} onClick={() => s.mark()}>Mark at the current time</Button>
        <Toggle label="Pause the video when I mark" checked={pauseOnMark} onChange={setPauseOnMark} />
      </div>
      {!s.hasVideo ? <Note>Select the video file to place new markers. Existing markers can be edited from the Markers list without it.</Note> : null}
      <div className="hair-top stack vas-tight">
        <span className="label">Attacking direction at the playhead</span>
        <DirectionControl t={second} />
        <Note>{POSITION_CONVENTION}</Note>
      </div>
      {recent.length > 0 ? (
        <div className="hair-top stack vas-tight">
          <span className="label">Markers up to here</span>
          <ul className="vas-recent">
            {recent.map((m) => {
              const cat = categoryOf(s.project.categories, m.category);
              return (
                <li key={m.id}>
                  <TimeLink t={m.t} onSeek={s.seek} /> <CatBadge cat={cat} label />{m.outcome ? <span className="muted"> · {m.outcome}</span> : null}
                  <Button small variant="quiet" onClick={() => s.selectMarker(m.id)}>Edit</Button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
