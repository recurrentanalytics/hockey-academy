import { useMemo, useState } from 'react';
import './institute/institute.css';
import { COURSES, CONCEPTS, LESSONS, TASKS, concept as conceptById, task as taskById } from '../content/index.ts';
import { DEPARTMENTS } from '../content/institution.ts';
import { COURSE_SUBJECTS } from '../content/catalogue.ts';
import { REFERENCES, RULE_FACTS, reference, ruleFact, shortCite } from '../content/library.ts';
import type { OpenTask, Reference, RuleFact } from '../content/schema.ts';
import { href, navigate, useRoute } from '../app/router.ts';
import { newId, records, useCollection, type Doc } from '../records/store.ts';
import { recordGraded, useLedger } from '../learning/ledger.ts';
import { useProgress } from '../learning/progress.ts';
import { isoDay, type ReviewState } from '../learning/srs.ts';
import { EXAM_FORMATS, FORMAT_LABEL, kindForFormat, type Evidence } from '../learning/types.ts';
import { faculty } from '../faculty/adapter.ts';
import { examinerPrompt, parseExaminerReply } from '../faculty/examiner.ts';
import { Button, EVIDENCE_CLASS, Empty, EvidenceChip, LinkButton, PageHeader, Segmented, Tag, fmt } from '../ui/index.tsx';
import { ADVISOR_RULES, advise, examinerQueue } from './institute/study.ts';
import { ACCESS_LABEL, CLASSES, accessOf, deanAudit } from './institute/audit.ts';
import { emptyPlan, reviewPlan, supervisorPrompt, type ResearchPlan } from './institute/research.ts';

type Desk = 'advisor' | 'dean' | 'examiner' | 'supervisor' | 'teaching';
const copy = (text: string) => navigator.clipboard?.writeText(text).catch(() => {});

function Advisor() {
  const ledger = useLedger(), progress = useProgress();
  const reviews = useCollection<ReviewState>('reviews'), notes = useCollection<Doc>('notes');
  const advice = useMemo(() => advise({ courses: COURSES, lessons: LESSONS, tasks: TASKS, concepts: CONCEPTS, progress, ledger, reviews,
    draftTaskIds: notes.filter((n) => n.id.startsWith('draft-')).map((n) => n.id.slice(6)), today: isoDay(new Date()) }), [ledger, progress, reviews, notes]);
  const name = (id: string) => ADVISOR_RULES.find((r) => r.id === id)!.name;
  return (
    <div className="ins-cols">
      <section className="ins-sec wide">
        <header><h2>Next steps</h2></header>
        {advice.length ? (
          <ol className="ins-list">{advice.map((a, i) => <li key={i}><span className="t"><span className="ins-code">{i + 1}</span>{a.title}</span><span className="r"><a href={a.href}>{a.action}</a></span><span className="d">{a.reason} <span className="faint">Rule: {name(a.rule)}.</span></span></li>)}</ol>
        ) : <Empty title="Nothing is pending">No rule applies: no recall is due, no lesson is open and no course is waiting. {COURSES.some((c) => c.status === 'open') ? 'The remaining courses are in preparation.' : 'No course is open yet.'}</Empty>}
      </section>
      <section className="ins-sec narrow">
        <header><h2>The rules applied</h2></header>
        <p className="small muted">The Advisor is a fixed set of rules computed from your transcript, your progress and the recall schedule, in this order. It involves no model and no judgement.</p>
        <ol className="small" style={{ paddingLeft: '1.3em', margin: 0 }}>{ADVISOR_RULES.map((r) => <li key={r.id} style={{ marginBottom: 6 }}><strong>{r.name}.</strong> {r.statement}</li>)}</ol>
      </section>
    </div>
  );
}

function Dean() {
  const a = useMemo(() => deanAudit({ departments: DEPARTMENTS, courses: COURSES, lessons: LESSONS, tasks: TASKS, concepts: CONCEPTS, references: REFERENCES, ruleFacts: RULE_FACTS, courseSubjects: COURSE_SUBJECTS }), []);
  const maxC = Math.max(1, ...CLASSES.map((c) => a.claimsByClass[c]));
  const names = (cs: { id: string; name: string }[]) => cs.length ? cs.map((c, i) => <span key={c.id}>{i ? ', ' : ''}<a href={href('atlas', { concept: c.id })}>{c.name}</a></span>) : 'None.';
  return (
    <div className="ins-cols">
      <section className="ins-sec full">
        <header><h2>Subjects against courses</h2><span className="small muted">{a.open} open · {a.announced} announced</span></header>
        <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Department</th><th className="n">Subjects</th><th className="n">Taught now</th><th className="n">Announced only</th><th className="n">No course</th><th>Subjects taught in an open course</th></tr></thead>
          <tbody>{a.subjects.map((s) => <tr key={s.department.id}><td><strong>{s.department.prefix}</strong> {s.department.name}</td><td className="n">{s.rows.length}</td><td className="n">{s.taught}</td><td className="n">{s.rows.length - s.taught - s.uncovered.length}</td><td className="n">{s.uncovered.length}</td>
            <td className="small">{s.rows.filter((r) => r.open.length).map((r) => `${r.subject} (${r.open.map((c) => c.code).join(', ')})`).join('; ') || <span className="faint">None yet.</span>}{s.uncovered.length ? <span style={{ display: 'block', color: 'var(--red)' }}>Without any course: {s.uncovered.join(', ')}</span> : null}</td></tr>)}</tbody></table></div>
      </section>
      <section className="ins-sec">
        <header><h2>What kind of knowledge is taught</h2><span className="small muted">{a.claimsTotal} typed statements</span></header>
        {CLASSES.map((c) => <div className="ins-cls" key={c}><EvidenceChip cls={c} /><span className="track"><i style={{ width: `${(a.claimsByClass[c] / maxC) * 100}%` }} /></span><span className="n">{a.claimsByClass[c]} · {a.claimsTotal ? fmt.pct(a.claimsByClass[c] / a.claimsTotal) : '—'}</span></div>)}
        <p className="small faint" style={{ marginTop: 8 }}>Claims, seminar positions and typed tables and figures in all published lessons.</p>
      </section>
      <section className="ins-sec">
        <header><h2>Tasks by format</h2><span className="small muted">{a.tasksAuto} automatic · {a.tasksRubric} rubric</span></header>
        <ul className="ins-list">{EXAM_FORMATS.map((f) => <li key={f}><span className="t" style={{ fontWeight: 550, color: a.tasksByFormat[f] ? undefined : 'var(--ink-3)' }}>{FORMAT_LABEL[f]}</span><span className="r">{a.tasksByFormat[f] || 'none'}</span></li>)}</ul>
      </section>
      <section className="ins-sec">
        <header><h2>Concepts without a task</h2><span className="small muted">{a.conceptsWithoutTasks.length} of {CONCEPTS.length}</span></header>
        <p className="small">{names(a.conceptsWithoutTasks)}</p>
        <header style={{ marginTop: 'var(--s-5)' }}><h2>Concepts without a lesson</h2><span className="small muted">{a.conceptsWithoutLessons.length}</span></header>
        <p className="small">{names(a.conceptsWithoutLessons)}</p>
      </section>
      <section className="ins-sec">
        <header><h2>Sources never cited</h2><span className="small muted">{a.sourcesNeverCited.length} of {a.sourcesCitable}</span></header>
        <p className="small muted">{a.rulesNeverCited.length} verified rule and fact records are also uncited. {a.unverifiedCited.length ? <strong style={{ color: 'var(--red)' }}>Unverified records cited: {a.unverifiedCited.join(', ')}.</strong> : 'No unverified record is cited anywhere.'}</p>
        <details><summary className="small" style={{ cursor: 'pointer' }}>List the uncited works</summary>
          <ul className="small" style={{ paddingLeft: '1.2em' }}>{a.sourcesNeverCited.map((r) => <li key={r.id}><a href={href('library', { tab: 'sources', ref: r.id })}>{shortCite(r)}</a> — {r.title} <span className="faint">({ACCESS_LABEL[accessOf(r)].toLowerCase()})</span></li>)}</ul></details>
      </section>
    </div>
  );
}

function Regrade({ e, task }: { e: Evidence; task: OpenTask }) {
  const [reply, setReply] = useState(''); const [state, setState] = useState('');
  const prompt = useMemo(() => examinerPrompt(task, e.response ?? '', (task.sources ?? []).map(reference).filter((r): r is Reference => !!r), (task.rules ?? []).map(ruleFact).filter((f): f is RuleFact => !!f)), [task, e]);
  async function file() {
    try {
      const g = parseExaminerReply(task, reply);
      const saved = await recordGraded({ taskId: task.id, concepts: task.concepts, format: task.format, kind: kindForFormat(task.format, 'rubric'), rubric: g.rubric, grader: 'ai-examiner', via: 'pasted', response: e.response ?? '', courseId: e.courseId,
        note: `${g.overall} [Graded by an external model through the copy-and-paste transport; replaces self-assessed evidence ${e.id}.]`.trim() });
      await records().save('faculty-log', { id: newId('fl'), date: new Date().toISOString(), role: 'examiner', transport: 'copy-and-paste', taskId: task.id, evidenceId: saved.id, replaces: e.id });
      setState(`Filed: ${fmt.pct(saved.score)}.`);
    } catch (err) { setState((err as Error).message); }
  }
  return (
    <details style={{ gridColumn: '1 / -1' }}><summary className="small" style={{ cursor: 'pointer' }}>Re-grade by copy and paste</summary>
      <div className="stack" style={{ marginTop: 10 }}>
        <p className="small muted" style={{ margin: 0 }}>1. Copy the prompt and give it to a model of your choice. It contains the rubric, the examiner notes, the verified records and your answer, and nothing from the lecture. 2. Paste the reply below.</p>
        <pre className="ins-pre">{prompt}</pre>
        <div><Button small variant="ghost" onClick={() => copy(prompt)}>Copy prompt</Button></div>
        <textarea aria-label="Examiner reply" value={reply} onChange={(ev) => setReply(ev.target.value)} placeholder='Paste the reply: {"rubric":[…],"overall":"…"}' style={{ minHeight: '5em', fontFamily: 'var(--font-mono)', fontSize: '.8rem' }} />
        <div className="row"><Button small disabled={!reply.trim()} onClick={file}>File the grade</Button>{state ? <span className="small" role="status">{state}</span> : null}</div>
      </div>
    </details>
  );
}
function Examiner() {
  const ledger = useLedger();
  const queue = useMemo(() => examinerQueue(ledger), [ledger]);
  return (
    <section className="ins-sec full">
      <header><h2>Self-assessed work awaiting an Examiner</h2><span className="small muted">{queue.length} in the queue</span></header>
      <p className="small muted measure">Written work you marked against the rubric yourself counts to level 3 at most, and laboratory artefacts do not count towards level 4 until an Examiner has graded them. With no backend connected the Examiner can still be reached by hand: the prompt is generated here, you carry it to a model, and the reply is checked against the rubric before it is filed.</p>
      {queue.length ? (
        <ul className="ins-list">{queue.map((e) => { const t = e.taskId ? taskById(e.taskId) : undefined; const open = t?.kind === 'open' ? t : undefined; return (
          <li key={e.id}><span className="t">{open ? FORMAT_LABEL[open.format] : e.artefact?.label ?? 'Laboratory artefact'}</span><span className="r">{fmt.pct(e.score)} self · {fmt.date(e.date)}</span>
            <span className="d">{e.concepts.map((c) => conceptById(c)?.name ?? c).join(', ') || 'No concept attached'}{e.taskId ? <> · <a href={href('examinations', { task: e.taskId })}>{e.taskId}</a></> : null}</span>
            {open && e.response ? <Regrade e={e} task={open} /> : <span className="d faint">{open ? 'No written response is stored with this evidence.' : 'Filed directly from a laboratory, without a rubric. Submit it under a laboratory task in the Examination Office to have it graded.'}</span>}</li>
        ); })}</ul>
      ) : <Empty title="The queue is empty">No self-assessed written work or artefact is on the ledger.</Empty>}
    </section>
  );
}

function Supervisor({ planId }: { planId?: string }) {
  const plans = useCollection<ResearchPlan>('research').filter((p) => p.kind === 'research-plan');
  const [p, setP] = useState<ResearchPlan>(() => plans.find((x) => x.id === planId) ?? emptyPlan(newId('plan'), new Date().toISOString()));
  const [saved, setSaved] = useState(''); const [lq, setLq] = useState('');
  const set = (k: keyof ResearchPlan) => (e: { target: { value: string } }) => { setP((s) => ({ ...s, [k]: e.target.value })); setSaved(''); };
  const citable = useMemo(() => REFERENCES.filter((r) => r.status !== 'not_found'), []);
  const shown = citable.filter((r) => p.literature.includes(r.id) || !lq.trim() || `${r.title} ${r.authors.join(' ')} ${(r.topics ?? []).join(' ')}`.toLowerCase().includes(lq.toLowerCase()));
  const flags = useMemo(() => reviewPlan(p, REFERENCES), [p]);
  const prompt = useMemo(() => supervisorPrompt(p, REFERENCES, flags), [p, flags]);
  const toggle = (id: string) => { setP((s) => ({ ...s, literature: s.literature.includes(id) ? s.literature.filter((x) => x !== id) : [...s.literature, id] })); setSaved(''); };
  const save = async () => { const doc = { ...p, updatedAt: new Date().toISOString() }; await records().save('research', doc); setP(doc); setSaved('Saved to your research records.'); };
  const field = (k: 'question' | 'why' | 'method' | 'data' | 'threats' | 'limitations', label: string, hint: string) => (
    <div className="field"><label className="label" htmlFor={`rp-${k}`}>{label}</label><textarea id={`rp-${k}`} value={p[k]} onChange={set(k)} placeholder={hint} style={k === 'question' ? { minHeight: '3.4em' } : undefined} /></div>
  );
  return (
    <div className="ins-cols">
      <section className="ins-sec wide">
        <header><h2>Research plan</h2>
          <span className="row">{plans.length ? <select aria-label="Open a saved plan" value={plans.some((x) => x.id === p.id) ? p.id : ''} onChange={(e) => { const x = plans.find((y) => y.id === e.target.value); if (x) { setP(x); setSaved(''); } }} style={{ width: 'auto', maxWidth: 260 }}><option value="">Saved plans…</option>{plans.map((x) => <option key={x.id} value={x.id}>{x.question.slice(0, 60) || 'Untitled plan'}</option>)}</select> : null}
            <Button small variant="ghost" onClick={() => { setP(emptyPlan(newId('plan'), new Date().toISOString())); setSaved(''); }}>New plan</Button></span></header>
        <div className="ins-form">
          {field('question', 'Research question', 'One sentence, ending in a question mark, that names what is compared and in whom.')}
          {field('why', 'Why it matters', 'What would change, in teaching or in analysis, if the answer were known?')}
          <div className="field"><span className="label">Literature from the Library · {p.literature.length} chosen</span>
            <input type="search" aria-label="Filter the literature" value={lq} onChange={(e) => setLq(e.target.value)} placeholder="Filter verified records by title, author or topic" />
            <div className="ins-pick">{shown.map((r) => <label key={r.id}><input type="checkbox" checked={p.literature.includes(r.id)} onChange={() => toggle(r.id)} /><span><strong>{shortCite(r)}</strong> {r.title} <span className="faint">· {ACCESS_LABEL[accessOf(r)].toLowerCase()}</span></span></label>)}</div></div>
          {field('method', 'Method', 'The comparison, the measure and how it is calculated.')}
          {field('data', 'Data needed', 'Source, unit of observation, period and how many observations.')}
          {field('threats', 'Threats to validity', 'What could make the result wrong: sample, selection, confounding, measurement, chance.')}
          {field('limitations', 'Expected limitations', 'What the study will not be able to show, even if it goes well.')}
          <div className="row"><Button onClick={save} disabled={!p.question.trim()}>Save plan</Button>{plans.some((x) => x.id === p.id) ? <Button variant="quiet" danger onClick={async () => { if (confirm('Delete this plan?')) { await records().remove('research', p.id); setP(emptyPlan(newId('plan'), new Date().toISOString())); } }}>Delete</Button> : null}{saved ? <span className="small" role="status">{saved}</span> : null}</div>
        </div>
      </section>
      <section className="ins-sec narrow">
        <header><h2>Checklist</h2><span className="small muted">{flags.filter((f) => f.status === 'met').length} of {flags.length} met</span></header>
        <p className="small muted">A checklist, not a judgement. Each line is a keyword rule that looks for something a plan should state; it cannot tell whether what is stated is sound.</p>
        {flags.map((f) => <div className="ins-flag" key={f.id} data-s={f.status}><span className="s">{f.status === 'met' ? 'Met' : f.status === 'open' ? 'Missing' : 'Look again'}</span><strong>{f.check}</strong><span className="x">{f.detail}</span></div>)}
        <header style={{ marginTop: 'var(--s-6)' }}><h2>Supervisor prompt</h2><Button small variant="ghost" onClick={() => copy(prompt)}>Copy</Button></header>
        <p className="small muted">No supervisor is connected. This prompt carries the plan, the chosen records as verified and the checklist to a model of your choice; the reply is yours to weigh and is not filed as a grade.</p>
        <pre className="ins-pre">{prompt}</pre>
      </section>
    </div>
  );
}

const TEACHING = [
  ['Professor', 'Seminar dialogue on a lesson: answers questions, asks for your reasoning and points to the block, source or rule that settles a point.'],
  ['Tactical Analyst', 'Discussion of a scenario from the Tactical Rink Lab: alternatives at each decision, with the model’s assumptions stated.'],
  ['Skills Scientist', 'Questions on the mechanics of a movement, answered from the biomechanics records and the laboratory models.'],
  ['Data Scientist', 'Review of an analysis from the Workbench: definitions, sample, uncertainty and what the result does not show.'],
];
function Teaching() {
  return (
    <section className="ins-sec full">
      <header><h2>Teaching roles</h2><Tag tone="prep">Not connected</Tag></header>
      <p className="small muted measure">These roles need a model and none is connected, so they do nothing yet. When a backend is connected each will hold a seminar dialogue grounded in the Research Library and the Atlas, and will be bound to cite only verified records. Until then no conversation is simulated.</p>
      <ul className="ins-list">{TEACHING.map(([n, d]) => <li key={n}><span className="t" style={{ color: 'var(--ink-3)' }}>{n}</span><span className="r">Not connected</span><span className="d">{d}</span></li>)}</ul>
    </section>
  );
}

export default function Faculty() {
  const { params } = useRoute();
  const desk: Desk = (['advisor', 'dean', 'examiner', 'supervisor', 'teaching'] as const).find((d) => d === params.desk) ?? 'advisor';
  const a = faculty();
  return (
    <div className="page">
      <PageHeader code="13 · Faculty Office" title="Faculty Office" lede="The Faculty works on your records through defined workflows, not through chat. What needs no model is computed here and shown with its rules; what needs one waits for a decision." />
      <div className="ins-notice" style={{ marginBottom: 'var(--s-5)', maxWidth: 980 }}>
        <p style={{ margin: '0 0 6px' }}><strong>{a.live ? `${a.label} — connected.` : 'No AI backend connected — a founder decision is pending.'}</strong></p>
        <p className="small" style={{ margin: 0 }}>Three transports are foreseen. <strong>None</strong> (the present state): written work is self-assessed against the published rubric and recorded as self-assessed. <strong>Copy and paste</strong> (available now): the Academy writes the complete prompt, you carry it to a model and paste the reply back; nothing is sent by the application. <strong>A connected backend</strong> (an API key or a local Claude Code session; not built in): grading and seminar dialogue without carrying text by hand. Which, if any, is the founder’s decision.</p>
      </div>
      <div className="ins-scroll" style={{ marginBottom: 'var(--s-6)' }}>
        <Segmented label="Desk" value={desk} onChange={(d) => navigate('faculty', { desk: d })} options={[{ value: 'advisor', label: 'Academic Advisor' }, { value: 'dean', label: 'Dean' }, { value: 'examiner', label: 'Examiner' }, { value: 'supervisor', label: 'Research Supervisor' }, { value: 'teaching', label: 'Teaching roles' }]} />
      </div>
      {desk === 'advisor' ? <Advisor /> : desk === 'dean' ? <Dean /> : desk === 'examiner' ? <div className="ins-cols"><Examiner /></div> : desk === 'supervisor' ? <Supervisor key={params.plan} planId={params.plan} /> : <div className="ins-cols"><Teaching /></div>}
    </div>
  );
}
