/** Decision analyses: for a marker or a clip — the situation, the options, the choice, the outcome, a better alternative, the principle. */
import { useState } from 'react';
import { Button, Empty } from '../../../../ui/index.tsx';
import { categoryOf } from '../../engine/categories.ts';
import { newDecision, removeDecision, targetTime, upsertDecision, type Decision, type DecisionTarget, type VideoProject } from '../../engine/project.ts';
import { formatTime } from '../../engine/time.ts';
import { Note, TextArea, TextField, TimeLink } from '../bits.tsx';
import { useStudio } from '../context.ts';

export function targetLabel(project: VideoProject, target: DecisionTarget): string {
  if (target.kind === 'marker') {
    const m = project.markers.find((x) => x.id === target.id);
    return m ? `${categoryOf(project.categories, m.category).label}${m.outcome ? ` (${m.outcome})` : ''}` : 'marker removed';
  }
  return `clip “${project.clips.find((x) => x.id === target.id)?.title ?? 'removed'}”`;
}

function DecisionCard({ d }: { d: Decision }) {
  const s = useStudio();
  // Options are edited as lines of text; the raw text is kept locally so that an empty line can be typed.
  const [optionsText, setOptionsText] = useState(d.options.join('\n'));
  const set = (patch: Partial<Decision>, key: string) => s.apply((p) => upsertDecision(p, { ...d, ...patch }), `d:${d.id}:${key}`);
  const at = targetTime(s.project, d.target);
  return (
    <li className="vas-decision stack">
      <div className="spread">
        <div>
          {at ? <TimeLink t={at.t} end={at.end} onSeek={s.seek} /> : null} <b>{targetLabel(s.project, d.target)}</b>
        </div>
        <Button small variant="quiet" danger onClick={() => { s.apply((p) => removeDecision(p, d.id)); s.say('Decision analysis deleted. Undo brings it back.'); }}>Delete</Button>
      </div>
      <TextArea label="Situation" rows={2} value={d.situation} onChange={(v) => set({ situation: v }, 'situation')} placeholder="Who has the puck, where, under what pressure, with what support?" />
      <TextArea label="Options available" rows={3} value={optionsText} placeholder={'one option per line'}
        onChange={(v) => { setOptionsText(v); set({ options: v.split('\n') }, 'options'); }} hint="List what the player could have done, one per line — including the option taken." />
      <div className="vas-pair">
        <TextField label="Decision taken" value={d.decision} onChange={(v) => set({ decision: v }, 'decision')} />
        <TextField label="Outcome" value={d.outcome} onChange={(v) => set({ outcome: v }, 'outcome')} />
      </div>
      <TextField label="Better alternative" value={d.alternative} onChange={(v) => set({ alternative: v }, 'alternative')} placeholder="if any — and why it was better at that moment, not in hindsight" />
      <TextField label="Principle involved" value={d.principle} onChange={(v) => set({ principle: v }, 'principle')} placeholder="the general idea this decision illustrates" />
    </li>
  );
}

export function DecisionsTool() {
  const s = useStudio();
  const { project } = s;
  const [pick, setPick] = useState('');
  const add = () => {
    const [kind, id] = pick.split('|');
    if ((kind !== 'marker' && kind !== 'clip') || !id) return;
    s.apply((p) => upsertDecision(p, newDecision({ kind, id })));
    setPick('');
  };
  const nothing = project.markers.length === 0 && project.clips.length === 0;
  return (
    <div className="stack">
      <div className="stack vas-tight">
        <h4>Decision analysis</h4>
        <p className="small muted measure">
          Attach an analysis to a marker or a clip: the situation, the options that were open, the decision taken, what came of it,
          a better alternative if there was one, and the principle involved. Judge the decision by what the player could know then, not by the result.
        </p>
      </div>
      {nothing ? <Note>Mark an event or save a clip first; an analysis is always attached to one of them.</Note> : (
        <div className="vas-pair vas-newtrack">
          <label className="field"><span className="label">Analyse</span>
            <select value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="">Choose a marker or clip…</option>
              {project.clips.length ? <optgroup label="Clips">{project.clips.map((c) => <option key={c.id} value={`clip|${c.id}`}>{formatTime(c.start)}–{formatTime(c.end)} · {c.title}</option>)}</optgroup> : null}
              {project.markers.length ? <optgroup label="Markers">{project.markers.map((m) => <option key={m.id} value={`marker|${m.id}`}>{formatTime(m.t)} · {targetLabel(project, { kind: 'marker', id: m.id })}</option>)}</optgroup> : null}
            </select>
          </label>
          <Button small variant="ghost" disabled={!pick} onClick={add}>Add analysis</Button>
        </div>
      )}
      {project.decisions.length === 0 && !nothing ? <Empty title="No decision analyses yet">Choose a marker or clip above, or press “Analyse” on one.</Empty> : null}
      <ul className="vas-decisions">{project.decisions.map((d) => <DecisionCard key={d.id} d={d} />)}</ul>
    </div>
  );
}
