/** Examination Office: daily recall, written work, course examinations. */
import { useMemo, useState } from 'react';
import { Button, Empty, LinkButton, PageHeader, Panel, Segmented, Select, Stat, Tag, Toggle, fmt } from '../ui/index.tsx';
import { ChartFrame } from '../ui/chart.tsx';
import { href, navigate, useRoute } from '../app/router.ts';
import { useSettings } from '../app/settings.ts';
import type { Course, OpenTask } from '../content/schema.ts';
import { catalog } from '../content/render/catalog.ts';
import { AutoItem, type AutoAnswer, type AutoTask } from '../content/render/Tasks.tsx';
import { gradeAuto, isAuto } from '../content/render/grading.ts';
import { plainText } from '../content/render/inline.ts';
import { recordGraded, recordRecall, useLedger } from '../learning/ledger.ts';
import { useProgress } from '../learning/progress.ts';
import { RULES } from '../learning/competency.ts';
import { GRADE_LABEL, buildQueue, forecast, isoDay, newCard, review, type Grade, type ReviewState } from '../learning/srs.ts';
import { EXAM_FORMATS, FORMAT_LABEL, GRADER_LABEL, graderLabel, LEVEL_LABEL, type Level } from '../learning/types.ts';
import { records, useCollection, type Doc } from '../records/store.ts';
import { WritingDesk } from './study/WritingDesk.tsx';
import { advanceQueue, allowedGrades, defaultGrade, evidenceKindFor, examIdFor, examItems, lessonsNotWorked, levelChanges, newAllowance, recallPool, sittings, summariseSitting } from './study/logic.ts';
import './study/study.css';

type Tab = 'recall' | 'written' | 'exams';
type Card = ReviewState & { introduced?: string };

export default function Page() {
  const { params } = useRoute();
  const tab: Tab = params.tab === 'written' || params.tab === 'exams' ? params.tab : params.task ? 'written' : 'recall';
  return (
    <div className="page">
      <PageHeader code="11 · Examination Office" title="Examination Office" lede="Recall keeps terminology alive; written work is graded against a published rubric; course examinations are cumulative. Every result is filed in the evidence ledger." />
      <div className="st-tabs"><Segmented label="Section" value={tab} onChange={(t) => navigate('examinations', { tab: t })} options={[{ value: 'recall', label: 'Daily recall' }, { value: 'written', label: 'Written work' }, { value: 'exams', label: 'Course examinations' }]} /></div>
      {tab === 'recall' ? <Recall /> : tab === 'written' ? <Written taskId={params.task} /> : <Exams courseId={params.course} sitting={params.sitting} />}
    </div>
  );
}

/* ---------- daily recall ---------- */
function Recall() {
  const cat = catalog(), settings = useSettings(), progress = useProgress(), states = useCollection<Card>('reviews');
  const [all, setAll] = useState(false);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [value, setValue] = useState<AutoAnswer>(null);
  const [checked, setChecked] = useState<boolean | null>(null); // null = not yet checked, else correctness
  const [done, setDone] = useState(0);
  const today = isoDay(new Date());
  const pool = useMemo(() => recallPool(cat.openCourses().flatMap((c) => cat.lessonsOf(c)), cat.task, new Set(progress.map((p) => p.id)), all), [progress, all]); // eslint-disable-line
  const mine = states.filter((s) => pool.includes(s.id));
  const due = mine.filter((s) => s.due <= today).length, fresh = pool.filter((id) => !states.some((s) => s.id === id)).length;
  const allowance = newAllowance(settings.newCardsPerDay, states, today);
  const fc = forecast(mine, today, 14);
  const task = queue?.length ? cat.task(queue[0]) : undefined;

  const check = () => {
    if (!task || !isAuto(task) || checked !== null) return;
    const g = gradeAuto(task, value);
    setChecked(g.correct);
    void recordRecall(task.id, task.concepts, g.correct, task.format, { courseId: cat.courseOfTask(task.id)?.id, response: g.given, note: 'Daily recall' });
  };
  const grade = (g: Grade) => {
    if (!task || !queue) return;
    const cur = records().get<Card>('reviews', task.id);
    void records().save<Card>('reviews', { ...review(cur ?? newCard(task.id, today), g, today), introduced: cur?.introduced ?? today });
    setQueue(advanceQueue(queue, g)); setValue(null); setChecked(null); setDone(done + 1);
  };

  if (queue && task && isAuto(task)) {
    return (
      <div className="st-card st-stack">
        <div className="spread"><span className="kicker">{queue.length} left in this session · {cat.courseOfTask(task.id)?.code ?? ''}</span><Button variant="quiet" small onClick={() => setQueue(null)}>End session</Button></div>
        <form onSubmit={(e) => { e.preventDefault(); check(); }}>
          <AutoItem key={`${task.id}-${done}`} task={task as AutoTask} value={value} onChange={setValue} reveal={checked !== null} />
          {checked === null ? <Button disabled={value === null || value === ''} onClick={check}>Check answer</Button> : (
            <div>
              <p className="label">How well did you know it?</p>
              <div className="st-grades">{([0, 1, 2, 3] as Grade[]).map((g) => <Button key={g} variant={g === defaultGrade(checked) ? 'primary' : 'ghost'} disabled={!allowedGrades(checked).includes(g)} onClick={() => grade(g)}>{GRADE_LABEL[g]}</Button>)}</div>
              <p className="small faint">“Again” brings the card back in this session. A wrong answer cannot be rated Good or Easy.</p>
            </div>
          )}
        </form>
      </div>
    );
  }
  return (
    <div className="st-stack">
      {queue ? <p className="st-prompt">Session complete: {done} answers recorded.</p> : null}
      <div className="grid grid-4" style={{ maxWidth: '56rem' }}>
        <Stat label="Due today" value={due} /><Stat label="New, unseen" value={fresh} note={`${Math.min(fresh, allowance)} of them today (limit ${settings.newCardsPerDay} a day)`} /><Stat label="Cards in rotation" value={mine.length} /><Stat label="Pool" value={pool.length} note={all ? 'all lessons' : 'lessons you have opened'} />
      </div>
      <div className="row">
        <Button disabled={!due && !Math.min(fresh, allowance)} onClick={() => { setQueue(buildQueue(pool, states, today, allowance)); setDone(0); setValue(null); setChecked(null); }}>Start today’s recall</Button>
        <Toggle label="Include lessons not yet opened" checked={all} onChange={setAll} />
      </div>
      {!pool.length ? <Empty title="Nothing to recall yet">Recall items come from the lessons you have opened. <a href={href('lecture')}>Go to the Lecture Hall.</a></Empty> : (
        <div style={{ maxWidth: '40rem' }}>
          <ChartFrame x={[0, 14]} y={[0, Math.max(4, ...fc)]} height={200} xLabel="days from today" yLabel="cards due" title="14-day forecast" ariaLabel={`Cards due over the next 14 days: ${fc.join(', ')}`} xTicks={[0, 2, 4, 6, 8, 10, 12].map((d) => d + 0.5)} xFormat={(v) => String(Math.floor(v))}>
            {({ x, y, h }) => <g className="st-bars">{fc.map((n, d) => <rect key={d} className={d === 0 ? 'today' : ''} x={x(d) + 2} width={Math.max(1, x(d + 1) - x(d) - 4)} y={y(n)} height={h - y(n)} />)}</g>}
          </ChartFrame>
        </div>
      )}
    </div>
  );
}

/* ---------- written work ---------- */
function Written({ taskId }: { taskId?: string }) {
  const cat = catalog(), ledger = useLedger();
  const [course, setCourse] = useState(''), [format, setFormat] = useState(''), [level, setLevel] = useState('');
  const t = taskId ? cat.task(taskId) : undefined;
  if (t && t.kind === 'open') {
    return <div className="st-stack"><p className="small"><a href={href('examinations', { tab: 'written' })}>← All written work</a> · {cat.courseOfTask(t.id)?.code}</p><WritingDesk key={t.id} task={t} courseId={cat.courseOfTask(t.id)?.id} /></div>;
  }
  const open = cat.openCourses(), tasks = cat.openTasks().filter((x) => { const c = cat.courseOfTask(x.id); return !!c && c.status === 'open'; });
  const rows = tasks.filter((x) => (!course || cat.courseOfTask(x.id)?.id === course) && (!format || x.format === format) && (!level || String(x.level) === level));
  if (!tasks.length) return <Empty title="No written work is set yet">Written tasks arrive with the courses.</Empty>;
  return (
    <div>
      <div className="st-filters">
        <Select label="Course" value={course} onChange={setCourse} options={[{ value: '', label: 'All courses' }, ...open.map((c) => ({ value: c.id, label: `${c.code} ${c.title}` }))]} />
        <Select label="Format" value={format} onChange={setFormat} options={[{ value: '', label: 'All formats' }, ...EXAM_FORMATS.filter((f) => tasks.some((x) => x.format === f)).map((f) => ({ value: f, label: FORMAT_LABEL[f] }))]} />
        <Select label="Level" value={level} onChange={setLevel} options={[{ value: '', label: 'All levels' }, ...[2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n} · ${LEVEL_LABEL[n as Level]}` }))]} />
      </div>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Course</th><th>Task</th><th>Format</th><th className="n">Level</th><th>Status</th></tr></thead>
        <tbody>{rows.map((x) => {
          const ev = ledger.filter((e) => e.taskId === x.id && e.rubric).sort((a, b) => b.date.localeCompare(a.date))[0];
          const draft = records().get('notes', `draft-${x.id}`);
          return (
            <tr key={x.id}>
              <td className="mono">{cat.courseOfTask(x.id)?.code}</td>
              <td><a href={href('examinations', { tab: 'written', task: x.id })}>{plainText(x.prompt).slice(0, 150)}{plainText(x.prompt).length > 150 ? '…' : ''}</a>{x.lab ? <> <Tag>Laboratory</Tag></> : null}</td>
              <td>{FORMAT_LABEL[x.format]}</td><td className="n">{x.level}</td>
              <td>{ev ? `${fmt.pct(ev.score)} · ${graderLabel(ev)} · ${fmt.date(ev.date)}` : draft ? 'Draft' : '—'}</td>
            </tr>
          );
        })}</tbody>
      </table></div>
    </div>
  );
}

/* ---------- course examinations ---------- */
interface Sitting extends Doc { examId: string; answers: Record<string, AutoAnswer>; handedIn: boolean }

function Exams({ courseId, sitting }: { courseId?: string; sitting?: string }) {
  const cat = catalog(), ledger = useLedger(), progress = useProgress();
  const c = courseId ? cat.course(courseId) : undefined;
  if (c && c.status === 'open') return sitting ? <Result course={c} examId={sitting} /> : <ExamRoom course={c} />;
  const open = cat.openCourses();
  if (!open.length) return <Empty title="No examination is open yet">Each open course ends in a cumulative examination.</Empty>;
  return (
    <div className="tbl-wrap"><table className="tbl">
      <thead><tr><th>Course</th><th>Examination</th><th>Lessons</th><th>Sittings</th><th className="n">Last score</th></tr></thead>
      <tbody>{open.map((x) => {
        const s = sittings(x.id, ledger), it = examItems(x, cat.task), last = s.at(-1);
        return (
          <tr key={x.id}>
            <td className="mono">{x.code}</td>
            <td><a href={href('examinations', { tab: 'exams', course: x.id })}>{x.title}</a><div className="small faint">{it.auto.length} automatic · {it.written.length} written items</div></td>
            <td>{x.lessons.length - lessonsNotWorked(x, progress).length}/{x.lessons.length} worked through</td>
            <td>{s.length || '—'}</td><td className="n">{last ? fmt.pct(summariseSitting(last.evidence).score ?? 0) : '—'}</td>
          </tr>
        );
      })}</tbody>
    </table></div>
  );
}

function ExamRoom({ course: c }: { course: Course }) {
  const cat = catalog(), ledger = useLedger(), progress = useProgress();
  const id = `exam-sitting-${c.id}`;
  const sit = useCollection<Sitting>('notes').find((n) => n.id === id);
  const { auto, written } = examItems(c, cat.task);
  const missing = lessonsNotWorked(c, progress), past = sittings(c.id, ledger).filter((s) => s.examId !== sit?.examId);
  const back = <p className="small"><a href={href('examinations', { tab: 'exams' })}>← All examinations</a></p>;
  const formats = [...new Set([...auto, ...written].map((t) => FORMAT_LABEL[t.format]))];

  if (!sit) {
    return (
      <div className="st-stack measure">
        {back}
        <div><span className="kicker">{c.code} · Course examination</span><h2>{c.title}</h2></div>
        <p>{auto.length + written.length} items, cumulative over the whole course: {auto.length} automatically graded, then {written.length} written. Formats: {formats.join(', ')}.</p>
        <p className="small muted">Grading: automatic items are right or wrong, and their answers stay hidden until the sitting is over. Written items are graded after submission against the rubric shown at the desk — by the Examiner, or self-assessed (flagged, counting up to level 3). The examination score is the mean over all items; a written item passes at {fmt.pct(RULES.pass)}. An item not handed in scores zero.</p>
        {missing.length ? <p className="st-note" role="note">{missing.length} of {c.lessons.length} lessons of this course are not yet marked as worked through. You may sit the examination anyway.</p> : null}
        <div className="row"><Button onClick={() => void records().save<Sitting>('notes', { id, examId: examIdFor(c.id, new Date().toISOString()), answers: {}, handedIn: auto.length === 0 })}>Begin the sitting</Button></div>
        {past.length ? <div><h3>Earlier sittings</h3>{past.map((s) => <p key={s.examId} className="small"><a href={href('examinations', { tab: 'exams', course: c.id, sitting: s.examId })}>{fmt.date(s.examId.slice(`exam:${c.id}:`.length))}</a> · {fmt.pct(summariseSitting(s.evidence).score ?? 0)} over {s.evidence.length} items</p>)}</div> : null}
      </div>
    );
  }
  const save = (p: Partial<Sitting>) => records().save<Sitting>('notes', { ...sit, ...p });
  const finish = async (pendingTasks: OpenTask[]) => {
    for (const t of pendingTasks) await recordGraded({ taskId: t.id, concepts: t.concepts, format: t.format, kind: evidenceKindFor(t), grader: 'self', response: '', courseId: c.id, examId: sit.examId, note: 'Not handed in during the examination.', rubric: t.rubric.map((r) => ({ criterion: r.criterion, max: r.max, points: 0 })) });
    await records().remove('notes', id);
    navigate('examinations', { tab: 'exams', course: c.id, sitting: sit.examId });
  };
  if (!sit.handedIn) {
    const n = auto.filter((t) => sit.answers[t.id] !== undefined && sit.answers[t.id] !== null && sit.answers[t.id] !== '').length;
    const handIn = async () => {
      for (const t of auto) { const g = gradeAuto(t, sit.answers[t.id]); await recordRecall(t.id, t.concepts, g.correct, t.format, { courseId: c.id, examId: sit.examId, response: g.given, note: 'Course examination' }); }
      await save({ handedIn: true });
    };
    return (
      <div className="st-stack">
        <div><span className="kicker">{c.code} · Examination · Part 1 of 2</span><h2>Automatic items</h2><p className="small muted">Answers and explanations are shown when the sitting is over.</p></div>
        <div>{auto.map((t, i) => <div key={t.id} className="st-exam-item"><span className="kicker">Item {i + 1} · {FORMAT_LABEL[t.format]}</span><AutoItem task={t as AutoTask} value={sit.answers[t.id] ?? null} onChange={(v) => void save({ answers: { ...sit.answers, [t.id]: v } })} /></div>)}</div>
        <div className="row"><Button onClick={() => void handIn()}>Hand in part 1 ({n} of {auto.length} answered)</Button><Button variant="quiet" small danger onClick={() => void records().remove('notes', id)}>Abandon the sitting (nothing is recorded)</Button></div>
      </div>
    );
  }
  const pending = written.filter((t) => !ledger.some((e) => e.examId === sit.examId && e.taskId === t.id));
  if (!pending.length) {
    return <div className="st-stack measure"><h2>All items handed in</h2><div className="row"><Button onClick={() => void finish([])}>Close the sitting and see the result</Button></div></div>;
  }
  const t = pending[0];
  return (
    <div className="st-stack">
      <div className="spread"><div><span className="kicker">{c.code} · Examination · Part 2 of 2 · written item {written.length - pending.length + 1} of {written.length}</span><h2>Written work</h2></div>
        <Button variant="quiet" small danger onClick={() => { if (confirm(`End the sitting now? ${pending.length} written item(s) not handed in will score zero.`)) void finish(pending); }}>End the sitting early</Button></div>
      <WritingDesk key={t.id} task={t} examId={sit.examId} courseId={c.id} draftId={`draft-exam.${t.id}`} />
    </div>
  );
}

function Result({ course: c, examId }: { course: Course; examId: string }) {
  const cat = catalog(), ledger = useLedger();
  const ev = ledger.filter((e) => e.examId === examId);
  if (!ev.length) return <Empty title="No such sitting">Nothing is recorded under this examination. <a href={href('examinations', { tab: 'exams', course: c.id })}>Back to the examination.</a></Empty>;
  const s = summariseSitting(ev);
  const concepts = [...new Set(ev.flatMap((e) => e.concepts))];
  const changes = levelChanges(concepts, ledger.filter((e) => e.examId !== examId && e.date < examId.slice(`exam:${c.id}:`.length)), ledger.filter((e) => e.examId === examId || e.date < examId.slice(`exam:${c.id}:`.length)));
  return (
    <div className="st-stack">
      <p className="small"><a href={href('examinations', { tab: 'exams', course: c.id })}>← {c.code} examination</a></p>
      <div><span className="kicker">{c.code} · Examination result · {fmt.date(ev[0].date)}</span><h2>{c.title}</h2></div>
      <div className="grid grid-4" style={{ maxWidth: '56rem' }}><Stat label="Score" value={fmt.pct(s.score ?? 0)} note="mean over all items" /><Stat label="Items" value={s.items} /><Stat label="Self-assessed" value={s.selfAssessed} note={s.selfAssessed ? 'flagged in the transcript' : undefined} /></div>
      <Panel title="Score by format" flush><div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Format</th><th className="n">Items</th><th className="n">Score</th><th>Graded by</th></tr></thead>
        <tbody>{s.byFormat.map((f) => <tr key={f.format}><td>{FORMAT_LABEL[f.format]}</td><td className="n">{f.items}</td><td className="n">{fmt.pct(f.score)}</td><td>{f.grader.split(', ').map((g) => GRADER_LABEL[g as keyof typeof GRADER_LABEL]).join(', ')}</td></tr>)}</tbody>
      </table></div></Panel>
      <p className="small muted measure">Criteria: automatic items score 1 or 0. Written items score their rubric points over the maximum; {fmt.pct(RULES.pass)} passes an explanation or analysis, {fmt.pct(RULES.passTop)} a critique or research paper. Recall can lift a concept to level 1 only; self-assessed written work counts up to level 3; levels 4 and 5 need the Examiner.</p>
      <Panel title="What this sitting changed in the transcript">
        {changes.length ? <ul className="small">{changes.map((x) => <li key={x.concept}><a href={href('transcript', { concept: x.concept })}>{cat.concept(x.concept)?.name ?? x.concept}</a>: level {x.from} → {x.to}</li>)}</ul>
          : <p className="small muted">No competency level changed. The evidence is on file for {concepts.length} concepts and counts towards their next level.</p>}
        <LinkButton small variant="ghost" href={href('transcript')}>Open the transcript</LinkButton>
      </Panel>
      <div><h3>Items</h3>{ev.map((e, i) => {
        const t = e.taskId ? cat.task(e.taskId) : undefined;
        if (!t) return null;
        return (
          <div key={e.id} className="st-exam-item"><span className="kicker">Item {i + 1} · {FORMAT_LABEL[t.format]} · {fmt.pct(e.score)}</span>
            {isAuto(t) ? <AutoItem task={t} value={t.kind === 'choice' ? (t.choices.indexOf(e.response ?? '') >= 0 ? t.choices.indexOf(e.response ?? '') : null) : (e.response ?? '')} onChange={() => {}} reveal />
              : <><p>{plainText(t.prompt)}</p><table className="tbl"><tbody>{(e.rubric ?? []).map((r, k) => <tr key={k}><td>{r.criterion}{r.comment ? <div className="small muted">{r.comment}</div> : null}</td><td className="n">{r.points} / {r.max}</td></tr>)}</tbody></table>{e.note ? <p className="small muted">{e.note}</p> : null}</>}
          </div>
        );
      })}</div>
    </div>
  );
}
