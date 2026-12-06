/** The writing desk: one open task, its rubric in view, an autosaved draft, and three honest ways of grading. */
import { useEffect, useState } from 'react';
import type { OpenTask } from '../../content/schema.ts';
import { reference, ruleFact } from '../../content/library.ts';
import { Inline, Paragraphs } from '../../content/render/Inline.tsx';
import { FigureView } from '../../content/render/figures/Figure.tsx';
import { wordCount } from '../../content/render/grading.ts';
import { Button, LinkButton, Panel, Segmented, Select, fmt } from '../../ui/index.tsx';
import { href } from '../../app/router.ts';
import { destination } from '../../app/destinations.ts';
import { faculty } from '../../faculty/adapter.ts';
import { EXAMINER_SYSTEM, examinerPrompt, parseExaminerReply } from '../../faculty/examiner.ts';
import { recordGraded, useLedger } from '../../learning/ledger.ts';
import { FORMAT_LABEL, graderLabel, LEVEL_LABEL, type Evidence, type Grader, type RubricScore } from '../../learning/types.ts';
import { records, useCollection, type Doc } from '../../records/store.ts';
import { LAB_COLLECTION, evidenceKindFor } from './logic.ts';

interface Draft extends Doc { taskId: string; text: string; updatedAt: string; artefact?: Evidence['artefact'] }
const labelOf = (d: Doc) => { const x = d as unknown as Record<string, unknown>; return String(x.title ?? x.name ?? x.label ?? d.id); };

export function WritingDesk({ task, examId, courseId, draftId = `draft-${task.id}`, onRecorded }: { task: OpenTask; examId?: string; courseId?: string; draftId?: string; onRecorded?: (e: Evidence) => void }) {
  const live = faculty();
  const saved = records().get<Draft>('notes', draftId);
  const [text, setText] = useState(saved?.text ?? '');
  const [artefact, setArtefact] = useState<Evidence['artefact'] | undefined>(saved?.artefact);
  const [phase, setPhase] = useState<'write' | 'grade' | 'done'>('write');
  const [path, setPath] = useState<'self' | 'paste'>('self');
  const [points, setPoints] = useState<Record<string, number>>({});
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Evidence | null>(null);
  const [copied, setCopied] = useState(false);
  const earlier = useLedger().filter((e) => e.taskId === task.id && e.rubric && e.id !== result?.id).sort((a, b) => b.date.localeCompare(a.date));
  const collection = task.lab ? LAB_COLLECTION[task.lab] : undefined;
  const artefacts = useCollection<Doc>(collection ?? 'scenarios');
  const words = wordCount(text), min = task.minWords ?? 0;

  useEffect(() => {
    if (phase === 'done' || (!text && !saved)) return;
    const t = setTimeout(() => { void records().save<Draft>('notes', { id: draftId, taskId: task.id, text, updatedAt: new Date().toISOString(), artefact }); }, 600);
    return () => clearTimeout(t);
  }, [text, artefact, phase]); // eslint-disable-line

  const prompt = examinerPrompt(task, text, (task.sources ?? []).map(reference).filter((r) => !!r), (task.rules ?? []).map(ruleFact).filter((f) => !!f));
  const file = async (rubric: RubricScore[], grader: Grader, note: string, via?: 'adapter' | 'pasted') => {
    const e = await recordGraded({ taskId: task.id, concepts: task.concepts, format: task.format, kind: evidenceKindFor(task), rubric, grader, via, response: text, courseId, examId, note, artefact });
    await records().remove('notes', draftId);
    setResult(e); setPhase('done'); onRecorded?.(e);
  };
  const submit = async () => {
    setError('');
    if (!live.live || !live.complete) { setPhase('grade'); return; }
    setBusy(true);
    try {
      const g = parseExaminerReply(task, await live.complete(prompt, { system: EXAMINER_SYSTEM }));
      await file(g.rubric, 'ai-examiner', g.overall, 'adapter');
    } catch (err) { setError(`The Examiner could not grade this answer (${(err as Error).message}). Use one of the paths below.`); setPhase('grade'); }
    setBusy(false);
  };
  const fileSelf = () => file(task.rubric.map((c) => ({ criterion: c.criterion, max: c.max, points: Math.max(0, Math.min(c.max, points[c.id] ?? 0)) })), 'self', 'Self-assessed against the published rubric.');
  const filePasted = async () => {
    try { const g = parseExaminerReply(task, reply); await file(g.rubric, 'ai-examiner', `${g.overall} (Examiner reply transported by hand.)`.trim(), 'pasted'); }
    catch (err) { setError((err as Error).message); }
  };

  const rubric = (
    <Panel title="Rubric" flush>
      <div className="tbl-wrap"><table className="tbl st-rubric">
        <thead><tr><th>Criterion</th><th className="n">{phase === 'grade' && path === 'self' ? 'Your score' : result ? 'Score' : 'Points'}</th></tr></thead>
        <tbody>{task.rubric.map((c, i) => {
          const got = result?.rubric?.[i];
          return (
            <tr key={c.id}>
              <td><b>{c.criterion}</b><div className="small muted">Full marks: {c.full}</div>{c.partial ? <div className="small faint">Part marks: {c.partial}</div> : null}{got?.comment ? <div className="small">Examiner: {got.comment}</div> : null}</td>
              <td className="n">{phase === 'grade' && path === 'self'
                ? <><input type="number" min={0} max={c.max} step={0.5} value={points[c.id] ?? ''} aria-label={`Score for ${c.criterion}`} onChange={(e) => setPoints({ ...points, [c.id]: Number(e.target.value) })} /> / {c.max}</>
                : got ? `${got.points} / ${c.max}` : c.max}</td>
            </tr>
          );
        })}</tbody>
      </table></div>
    </Panel>
  );

  return (
    <div className="st-desk">
      <div className="st-stack">
        <div>
          <span className="kicker">{FORMAT_LABEL[task.format]} · evidences level {task.level} ({LEVEL_LABEL[task.level]})</span>
          <p className="st-prompt"><Inline text={task.prompt} /></p>
          {task.figure ? <FigureView figure={task.figure} /> : null}
          {task.lab ? (
            <div className="row small">
              <LinkButton small variant="ghost" href={href(task.lab)}>Open {destination(task.lab)?.label ?? task.lab}</LinkButton>
              {collection ? (
                <Select label="Attach an artefact from your records" value={artefact?.id ?? ''} options={[{ value: '', label: artefacts.length ? '— none —' : `— no saved ${collection} yet —` }, ...artefacts.map((d) => ({ value: d.id, label: labelOf(d) }))]}
                  onChange={(id) => { const d = artefacts.find((x) => x.id === id); setArtefact(d ? { collection, id: d.id, label: labelOf(d) } : undefined); }} />
              ) : null}
            </div>
          ) : null}
        </div>
        {phase !== 'done' ? (<>
          <div>
            <textarea value={text} onChange={(e) => setText(e.target.value)} disabled={phase !== 'write' || busy} placeholder="Write your answer here. The draft is saved as you write." aria-label="Your answer" />
            <div className="spread small muted"><span className="mono" data-short={words < min}>{words} words{min ? ` · at least ${min} expected` : ''}</span><span>{text ? 'Draft saved automatically' : ''}</span></div>
          </div>
          {phase === 'write' ? (
            <div className="row">
              <Button disabled={!text.trim() || busy} onClick={() => void submit()}>{busy ? 'The Examiner is reading…' : 'Submit for grading'}</Button>
              {min && words < min ? <span className="small muted">Shorter than the expected length; you may still submit.</span> : null}
            </div>
          ) : (
            <div className="st-stack">
              <div className="row"><Segmented label="Grading path" value={path} onChange={(v) => { setPath(v); setError(''); }} options={[{ value: 'self', label: 'Self-assessment' }, { value: 'paste', label: 'External Examiner' }]} /><Button variant="quiet" small onClick={() => setPhase('write')}>Back to writing</Button></div>
              {error ? <p className="st-note" role="alert">{error}</p> : null}
              {path === 'self' ? (<>
                <p className="st-note">No AI Examiner is connected ({live.label}). Score each criterion yourself against its descriptors. The work is recorded as <b>self-assessed</b>: it counts up to competency level 3 only and is flagged as such in the transcript{task.level > 3 ? '; this task aims higher, so an Examiner’s grade is needed for it to raise that level' : ''}.</p>
                <Panel title="Examiner notes — the points a strong answer makes"><Paragraphs text={task.examinerNotes} className="small" /></Panel>
                <div className="row"><Button disabled={task.rubric.some((c) => points[c.id] === undefined || Number.isNaN(points[c.id]))} onClick={() => void fileSelf()}>Record self-assessment</Button></div>
              </>) : (<>
                <p className="st-note">Copy the complete Examiner prompt into an AI model of your choice, then paste its JSON reply below. The grade is recorded as the Examiner’s, with the note “transported by hand”.</p>
                <pre className="st-pre">{prompt}</pre>
                <div className="row"><Button small variant="ghost" onClick={() => { void navigator.clipboard?.writeText(prompt).then(() => setCopied(true)); }}>{copied ? 'Copied' : 'Copy the prompt'}</Button></div>
                <textarea style={{ minHeight: '8em' }} value={reply} onChange={(e) => setReply(e.target.value)} placeholder='{"rubric":[…],"overall":"…"}' aria-label="Examiner reply (JSON)" />
                <div className="row"><Button disabled={!reply.trim()} onClick={() => void filePasted()}>Record the Examiner’s grade</Button></div>
              </>)}
            </div>
          )}
        </>) : result ? (
          <div className="st-stack">
            <p className="st-prompt"><b>{fmt.pct(result.score)}</b> · {graderLabel(result)} · filed in the evidence ledger as {result.kind}.</p>
            {result.note ? <p className="measure">{result.note}</p> : null}
            <Panel title="Examiner notes"><Paragraphs text={task.examinerNotes} className="small" /></Panel>
            <Panel title="Your answer"><Paragraphs text={result.response ?? ''} className="small" /></Panel>
            <div className="row"><LinkButton variant="ghost" small href={href('transcript', { concept: task.concepts[0] })}>See it in the transcript</LinkButton></div>
          </div>
        ) : null}
      </div>
      <div className="st-stack">
        {rubric}
        {earlier.length ? <p className="small muted">Earlier submissions: {earlier.map((e) => `${fmt.date(e.date)} ${fmt.pct(e.score)} (${graderLabel(e)})`).join(' · ')}</p> : null}
      </div>
    </div>
  );
}
