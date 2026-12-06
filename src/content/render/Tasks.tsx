/** Task widgets: automatically graded recall items (immediate or deferred feedback) and the card of an open task. */
import { useId, useState } from 'react';
import type { ChoiceTask, OpenTask, ShortTask } from '../schema.ts';
import { FORMAT_LABEL } from '../../learning/types.ts';
import { useLedger } from '../../learning/ledger.ts';
import { Button, LinkButton, Tag, fmt } from '../../ui/index.tsx';
import { href } from '../../app/router.ts';
import { Inline } from './Inline.tsx';
import { Cite } from './Cite.tsx';
import { FigureView } from './figures/Figure.tsx';
import { gradeAuto, type AutoGrade } from './grading.ts';

export type AutoTask = ChoiceTask | ShortTask;
export type AutoAnswer = number | number[] | string | null;

/** The item itself. `reveal` shows correctness, the expected answer and the explanation. */
export function AutoItem({ task, value, onChange, reveal, disabled }: { task: AutoTask; value: AutoAnswer; onChange: (v: AutoAnswer) => void; reveal?: boolean; disabled?: boolean }) {
  const name = useId();
  const g = reveal ? gradeAuto(task, value) : null;
  return (
    <div className="cr-item">
      <p className="cr-prompt"><Inline text={task.prompt} /></p>
      {task.figure ? <FigureView figure={task.figure} /> : null}
      {task.kind === 'choice' ? (
        task.answers ? (
          <div className="cr-choices" role="group" aria-label="Tick every answer that applies">
            <p className="small faint" style={{ margin: 0 }}>Tick every answer that applies.</p>
            {task.choices.map((c, i) => {
              const ticked = Array.isArray(value) && value.includes(i);
              const right = task.answers!.includes(i);
              return (
                <label key={i} className="cr-choice" data-state={reveal ? (right ? 'right' : ticked ? 'wrong' : '') : ''}>
                  <input type="checkbox" checked={ticked} disabled={disabled || reveal}
                    onChange={() => { const cur = Array.isArray(value) ? value : []; const next = ticked ? cur.filter((x) => x !== i) : [...cur, i].sort((a, b) => a - b); onChange(next.length ? next : null); }} />
                  <span><Inline text={c} /></span>
                </label>
              );
            })}
          </div>
        ) : (
          <div className="cr-choices" role="radiogroup">
            {task.choices.map((c, i) => (
              <label key={i} className="cr-choice" data-state={reveal ? (i === task.answer || task.alsoAccept?.includes(i) ? 'right' : value === i ? 'wrong' : '') : ''}>
                <input type="radio" name={name} checked={value === i} disabled={disabled || reveal} onChange={() => onChange(i)} />
                <span><Inline text={c} /></span>
              </label>
            ))}
          </div>
        )
      ) : (
        <div className="cr-short">
          <input type="text" value={typeof value === 'string' ? value : ''} disabled={disabled || reveal} onChange={(e) => onChange(e.target.value)}
            placeholder={task.numeric ? `A number${task.numeric.unit ? ` in ${task.numeric.unit}` : ''}` : 'Your answer'} aria-label="Your answer" autoComplete="off" />
          {task.numeric?.unit ? <span className="mono">{task.numeric.unit}</span> : null}
        </div>
      )}
      {g ? (
        <div className="cr-feedback" data-ok={g.correct} role="status">
          <b>{g.correct ? 'Correct.' : value === null || value === '' ? 'Not answered.' : 'Not correct.'}</b>{' '}
          {!g.correct ? <>Expected: <Inline text={g.expected.replace(/\.$/, "")} />. </> : null}
          <Inline text={task.explanation} />
          <Cite rules={task.rules} sources={task.sources} />
        </div>
      ) : null}
    </div>
  );
}

/** A recall item with immediate feedback. `onGraded` fires once per checked answer. */
export function RecallTask({ task, onGraded, note }: { task: AutoTask; onGraded?: (g: AutoGrade, answer: AutoAnswer) => void; note?: string }) {
  const [value, setValue] = useState<AutoAnswer>(null);
  const [checked, setChecked] = useState(false);
  const empty = value === null || value === '';
  const check = () => { if (empty || checked) return; setChecked(true); onGraded?.(gradeAuto(task, value), value); };
  return (
    <form className="cr-task" onSubmit={(e) => { e.preventDefault(); check(); }}>
      <div className="cr-task-head"><span className="kicker">Recall · {FORMAT_LABEL[task.format]}</span>{note ? <span className="small faint">{note}</span> : null}</div>
      <AutoItem task={task} value={value} onChange={setValue} reveal={checked} />
      <div className="row">
        {checked ? <Button variant="ghost" small onClick={() => { setChecked(false); setValue(null); }}>Answer again</Button>
          : <Button small disabled={empty} onClick={check}>Check answer</Button>}
      </div>
    </form>
  );
}

/** An open task as it appears inside a lesson: the prompt and the way to the writing desk. */
export function OpenTaskCard({ task }: { task: OpenTask }) {
  const done = useLedger().filter((e) => e.taskId === task.id && e.rubric).sort((a, b) => b.date.localeCompare(a.date))[0];
  return (
    <div className="cr-task">
      <div className="cr-task-head"><span className="kicker">Written work · {FORMAT_LABEL[task.format]} · Level {task.level}</span>
        {done ? <Tag>{fmt.pct(done.score)} · {done.grader === 'self' ? 'self-assessed' : done.via === 'pasted' ? 'Examiner, pasted reply' : 'Examiner'} · {fmt.date(done.date)}</Tag> : null}</div>
      <p className="cr-prompt"><Inline text={task.prompt} /></p>
      {task.figure ? <FigureView figure={task.figure} /> : null}
      <div className="row">
        <LinkButton small href={href('examinations', { tab: 'written', task: task.id })}>Write this in the Examination Office</LinkButton>
        <span className="small faint">{task.rubric.length} rubric criteria{task.minWords ? ` · at least ${task.minWords} words` : ''}</span>
      </div>
    </div>
  );
}
