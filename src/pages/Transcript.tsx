/** Academic Transcript: the student's standing, derived from the evidence ledger and nothing else. */
import { Fragment, useMemo, useState } from 'react';
import { Button, Empty, LevelMeter, PageHeader, Select, ViewTabs, fmt } from '../ui/index.tsx';
import { href, useRoute } from '../app/router.ts';
import { useSettings } from '../app/settings.ts';
import { DEPARTMENTS } from '../content/institution.ts';
import { catalog } from '../content/render/catalog.ts';
import { Inline } from '../content/render/Inline.tsx';
import { plainText } from '../content/render/inline.ts';
import { RULES, competencyFor, levelHistogram, type ConceptCompetency } from '../learning/competency.ts';
import { useLedger } from '../learning/ledger.ts';
import { courseStanding, useProgress } from '../learning/progress.ts';
import { FORMAT_LABEL, GRADER_LABEL, graderLabel, LEVEL_LABEL, type Evidence, type Level } from '../learning/types.ts';
import { destination } from '../app/destinations.ts';
import { downloadText } from '../records/store.ts';
import { LAB_COLLECTION } from './study/logic.ts';
import './study/study.css';

const STATE = { 'not-started': 'Not started', 'in-progress': 'In progress', 'lessons-complete': 'Lessons complete', examined: 'Examined' } as const;
const labFor = (collection: string) => Object.entries(LAB_COLLECTION).find(([, c]) => c === collection)?.[0];

export default function Page() {
  const { params } = useRoute();
  const cat = catalog(), ledger = useLedger(), progress = useProgress(), settings = useSettings();
  const comp = useMemo(() => new Map(cat.concepts.map((c) => [c.id, competencyFor(c.id, ledger)])), [ledger]); // eslint-disable-line
  const name = (id: string) => cat.concept(id)?.name ?? id;
  // Printing shows every part with every department open, so the printed transcript is complete.
  const [printing, setPrinting] = useState(false);
  const printAll = () => { setPrinting(true); setTimeout(() => { window.print(); setPrinting(false); }, 50); };
  if (params.concept) return <ConceptDetail id={params.concept} ledger={ledger} />;

  const view = params.view === 'concepts' || params.view === 'evidence' ? params.view : 'overview';
  const open = cat.openCourses();
  const inCourse = new Set(open.flatMap((c) => cat.conceptsOf(c)));
  const hist = levelHistogram(comp.values()), most = Math.max(1, ...hist);
  const exportJson = () => downloadText(`hockey-academy-transcript-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({
    format: 'hockey-academy-transcript', version: 1, generatedAt: new Date().toISOString(), student: settings.studentName || null, rules: RULES,
    courses: open.map((c) => ({ id: c.id, code: c.code, title: c.title, ...courseStanding(c, progress, ledger) })),
    concepts: [...comp.values()].map((k) => ({ ...k, name: name(k.concept), levelLabel: LEVEL_LABEL[k.level] })),
    evidence: ledger,
  }, null, 2));
  const rows = (ids: string[]) => (
    <div className="tbl-wrap"><table className="tbl">
      <thead><tr><th>Concept</th><th>Level</th><th>Last activity</th><th>Next requirement</th></tr></thead>
      <tbody>{ids.map((id) => {
        const k = comp.get(id) ?? competencyFor(id, ledger);
        return (
          <tr key={id}><td><a href={href('transcript', { concept: id })}>{name(id)}</a></td>
            <td style={{ whiteSpace: 'nowrap' }}><LevelMeter level={k.level} self={k.selfAssessed} /> <span className="small muted">{LEVEL_LABEL[k.level]}{k.selfAssessed ? ' (self-assessed)' : ''}</span></td>
            <td className="mono">{k.lastActivity ? fmt.date(k.lastActivity) : '—'}</td><td className="small">{k.next}</td></tr>
        );
      })}</tbody>
    </table></div>
  );

  return (
    <div className="page st-transcript">
      <PageHeader code="12 · Academic Transcript" title="Academic Transcript" lede="Competency levels are never asserted; each is derived from the evidence on file. Hatched meters rest on self-assessed work." />
      <div className="spread">
        <p className="small muted">{settings.studentName ? `${settings.studentName} · ` : ''}Issued {fmt.date(new Date().toISOString())} · {ledger.length} {ledger.length === 1 ? "piece" : "pieces"} of evidence · {cat.concepts.length} concepts in the Atlas</p>
        <div className="row st-noprint"><Button small variant="ghost" onClick={exportJson}>Export as JSON</Button><Button small variant="ghost" onClick={printAll}>Print</Button></div>
      </div>

      <ViewTabs label="Parts of the transcript" current={view} items={[
        { id: 'overview', label: 'Overview', href: href('transcript') },
        { id: 'concepts', label: 'Concepts', href: href('transcript', { view: 'concepts' }), count: cat.concepts.length },
        { id: 'evidence', label: 'Evidence', href: href('transcript', { view: 'evidence' }), count: ledger.length },
      ]} />

      {view === 'overview' || printing ? <>
      <h2>Courses</h2>
      {open.length ? (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Code</th><th>Course</th><th>Lessons</th><th className="n">Examination</th><th>Standing</th></tr></thead>
          <tbody>{open.map((c) => { const s = courseStanding(c, progress, ledger); return <tr key={c.id}><td className="mono">{c.code}</td><td>{c.title}</td><td>{s.lessonsDone}/{s.lessonsTotal}</td><td className="n">{s.examScore === null ? '—' : fmt.pct(s.examScore)}</td><td>{STATE[s.state]}</td></tr>; })}</tbody>
        </table></div>
      ) : <Empty title="No course is open yet">The transcript fills as courses open and evidence is filed.</Empty>}

      <h2>Competency levels</h2>
      <div className="st-hist" role="img" aria-label={`Concepts by level: ${hist.map((n, l) => `level ${l}: ${n}`).join(', ')}`}>
        {hist.map((n, l) => <div key={l}><span>{n}</span><i style={{ height: `${(n / most) * 70}%` }} /><span>L{l}</span></div>)}
      </div>
      <p className="small faint measure">Level 1 needs {RULES.recallItems} recall items at {fmt.pct(RULES.recallAccuracy)} recent accuracy; levels 2 and 3 a rubric-graded explanation and analysis at {fmt.pct(RULES.pass)}; level 4 an Examiner-graded laboratory artefact; level 5 a defended critique or paper at {fmt.pct(RULES.passTop)}.</p>

      </> : null}

      {view === 'concepts' || printing ? <>
      <h2>Standing by department</h2>
      {DEPARTMENTS.map((d) => {
        const courses = open.filter((c) => c.department === d.id);
        const other = cat.concepts.filter((k) => k.department === d.id && !inCourse.has(k.id)).map((k) => k.id);
        if (!courses.length && !other.length) return null;
        return (
          <details key={d.id} className="fold" open={printing}>
            <summary><span className="mono">{d.numeral}</span><span className="fold-t">{d.name}</span><span className="fold-d">{courses.length} {courses.length === 1 ? 'course' : 'courses'} · {cat.concepts.filter((k) => k.department === d.id).length} concepts</span></summary>
            {courses.map((c) => <div key={c.id}><p className="label">{c.code} · {c.title}</p>{rows(cat.conceptsOf(c))}</div>)}
            {other.length ? <div><p className="label">Further concepts of the department</p>{rows(other)}</div> : null}
          </details>
        );
      })}

      </> : null}

      {view === 'evidence' || printing ? <>
      <h2>Evidence ledger</h2>
      <Ledger ledger={ledger} />
      </> : null}
    </div>
  );
}

function Ledger({ ledger, fixedConcept }: { ledger: Evidence[]; fixedConcept?: string }) {
  const cat = catalog();
  const [kind, setKind] = useState(''), [grader, setGrader] = useState(''), [course, setCourse] = useState(''), [openId, setOpenId] = useState('');
  const courseOf = (e: Evidence) => e.courseId ?? (e.taskId ? cat.courseOfTask(e.taskId)?.id : undefined);
  const rows = ledger.filter((e) => (!kind || e.kind === kind) && (!grader || e.grader === grader) && (!course || courseOf(e) === course)).sort((a, b) => b.date.localeCompare(a.date));
  if (!ledger.length) return <Empty title="No evidence on file">Answer recall items, submit written work or sit an examination; every result is recorded here.</Empty>;
  const opt = (vals: string[], all: string, label: (v: string) => string = (v) => v) => [{ value: '', label: all }, ...[...new Set(vals)].map((v) => ({ value: v, label: label(v) }))];
  return (<>
    <div className="st-filters st-noprint">
      <Select label="Kind" value={kind} onChange={setKind} options={opt(ledger.map((e) => e.kind), 'All kinds')} />
      <Select label="Grader" value={grader} onChange={setGrader} options={opt(ledger.map((e) => e.grader), 'All graders', (g) => GRADER_LABEL[g as keyof typeof GRADER_LABEL])} />
      <Select label="Course" value={course} onChange={setCourse} options={opt(ledger.map(courseOf).filter((x): x is string => !!x), 'All courses', (id) => cat.course(id)?.code ?? id)} />
      <span className="small muted">{rows.length} of {ledger.length}</span>
    </div>
    <div className="tbl-wrap"><table className="tbl">
      <thead><tr><th>Date</th><th>Kind</th><th>Format</th><th>Concepts</th><th className="n">Score</th><th>Grader</th><th>Artefact</th></tr></thead>
      <tbody>{rows.map((e) => {
        const lab = e.artefact ? labFor(e.artefact.collection) : undefined;
        return (<Fragment key={e.id}>
          <tr>
            <td className="mono" style={{ whiteSpace: 'nowrap' }}>{fmt.date(e.date)}</td><td>{e.kind}{e.examId ? <div className="small faint">examination</div> : null}</td><td>{e.format ? FORMAT_LABEL[e.format] : '—'}</td>
            <td>{e.concepts.map((id, i) => <span key={id}>{i ? ', ' : ''}{id === fixedConcept ? (cat.concept(id)?.name ?? id) : <a href={href('transcript', { concept: id })}>{cat.concept(id)?.name ?? id}</a>}</span>)}</td>
            <td className="n">{fmt.pct(e.score)}</td><td>{graderLabel(e)}</td>
            <td>{e.artefact ? (lab ? <a href={href(lab)}>{e.artefact.label}</a> : e.artefact.label) : null}{e.artefact && e.rubric ? ' · ' : ''}{e.rubric ? <button type="button" className="btn quiet sm st-noprint" aria-expanded={openId === e.id} onClick={() => setOpenId(openId === e.id ? '' : e.id)}>Written answer</button> : !e.artefact ? '—' : null}</td>
          </tr>
          {openId === e.id ? (
            <tr key={`${e.id}-d`}><td colSpan={7}>
              {e.taskId && cat.task(e.taskId) ? <p className="small"><b>Task.</b> {plainText(cat.task(e.taskId)!.prompt)}</p> : null}
              <p className="small" style={{ whiteSpace: 'pre-wrap' }}>{e.response || '(no answer handed in)'}</p>
              <p className="small muted">{(e.rubric ?? []).map((r) => `${r.criterion}: ${r.points}/${r.max}${r.comment ? ` — ${r.comment}` : ''}`).join(' · ')}</p>
              {e.note ? <p className="small muted">{e.note}</p> : null}
              {lab ? <p className="small faint">Artefact kept in {destination(lab)?.label}.</p> : null}
            </td></tr>
          ) : null}
        </Fragment>);
      })}</tbody>
    </table></div>
  </>);
}

function ConceptDetail({ id, ledger }: { id: string; ledger: Evidence[] }) {
  const cat = catalog(), c = cat.concept(id);
  const k: ConceptCompetency = competencyFor(id, ledger);
  const mine = ledger.filter((e) => e.concepts.includes(id));
  const byId = new Map(ledger.map((e) => [e.id, e]));
  const tasks = cat.openTasks().filter((t) => t.concepts.includes(id));
  return (
    <div className="page st-transcript">
      <PageHeader code="12 · Academic Transcript · Concept" title={c?.name ?? id} lede={c ? <Inline text={c.definition} /> : 'This concept is not (yet) in the Atlas; the evidence filed under its id is shown.'} />
      <p className="small st-noprint"><a href={href('transcript')}>← Transcript</a> · <a href={href('atlas', { concept: id })}>Open in the Atlas</a></p>
      <p><LevelMeter level={k.level} self={k.selfAssessed} /> <b>{LEVEL_LABEL[k.level]}</b>{k.selfAssessed ? ' — rests on self-assessed work' : ''}</p>
      <p className="measure"><span className="label">Next</span> {k.next}</p>
      <p className="small muted">Recall: {k.recall.items} items{k.recall.accuracy === null ? '' : `, recent accuracy ${fmt.pct(k.recall.accuracy)}`}.</p>
      <h2>Evidence carrying each level</h2>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>Level</th><th>Carried by</th></tr></thead>
        <tbody>{([1, 2, 3, 4, 5] as Level[]).map((l) => (
          <tr key={l}><td style={{ whiteSpace: 'nowrap' }}><span className="mono">{l}</span> {LEVEL_LABEL[l]}</td>
            <td>{k.basis[l]?.length ? k.basis[l]!.map((eid) => { const e = byId.get(eid); return e ? <div key={eid} className="small">{fmt.date(e.date)} · {e.kind}{e.format ? ` · ${FORMAT_LABEL[e.format]}` : ''} · {fmt.pct(e.score)} · {graderLabel(e)}</div> : null; }) : <span className="faint">not yet reached</span>}</td></tr>
        ))}</tbody>
      </table></div>
      {tasks.length ? <><h2 className="st-noprint">Written work on this concept</h2><ul className="small st-noprint">{tasks.map((t) => <li key={t.id}><a href={href('examinations', { tab: 'written', task: t.id })}>{FORMAT_LABEL[t.format]} (level {t.level})</a> — {plainText(t.prompt).slice(0, 120)}…</li>)}</ul></> : null}
      <h2>All evidence on this concept</h2>
      <Ledger ledger={mine} fixedConcept={id} />
    </div>
  );
}
