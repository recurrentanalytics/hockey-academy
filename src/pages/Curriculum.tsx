import { useEffect, useMemo } from 'react';
import './institute/institute.css';
import { COURSES, LESSONS, TASKS, course as courseById, lessonsOf } from '../content/index.ts';
import { DEPARTMENTS, PHASES } from '../content/institution.ts';
import { MODE_LABEL, type Course, type DepartmentId, type LessonMode } from '../content/schema.ts';
import { href, navigate, useRoute } from '../app/router.ts';
import { useLedger } from '../learning/ledger.ts';
import { courseStanding, useProgress, type CourseStanding } from '../learning/progress.ts';
import { FORMAT_LABEL, type ExamFormat } from '../learning/types.ts';
import { Empty, LinkButton, PageHeader, Select, Tag, ViewTabs, fmt } from '../ui/index.tsx';
import { countBy, coverageMatrix, unlocks } from './institute/audit.ts';
import { currentLevel, levelProgress, pathState, type PathState } from '../learning/standing.ts';
import { LEVELS, STRAND_AIM, STRAND_LABEL, nextOnPath, type Strand } from '../content/path.ts';

const dept = (id: DepartmentId) => DEPARTMENTS.find((d) => d.id === id)!;
const STATE: Record<CourseStanding['state'], string> = { 'not-started': 'Not begun', 'in-progress': 'In progress', 'lessons-complete': 'Lessons complete', examined: 'Examined' };
const StatusTag = ({ c }: { c: Course }) => (c.status === 'open' ? <Tag tone="open">Open</Tag> : <Tag tone="prep">In preparation</Tag>);
function CourseLink({ id }: { id: string }) {
  const c = courseById(id);
  return c ? <a href={href('curriculum', { course: id })}>{c.code} {c.title}</a> : <span className="faint">{id} (not yet announced)</span>;
}

export default function Curriculum() {
  const { params } = useRoute();
  const selected = params.course ? courseById(params.course) : undefined;
  if (params.course) return selected ? <CourseDetail c={selected} /> : (
    <div className="page"><PageHeader code="01 · Curriculum" title="Curriculum" /><Empty title="No such course">The course “{params.course}” is not in the catalogue. <a href={href('curriculum')}>Back to the curriculum.</a></Empty></div>
  );
  return <Overview />;
}

const MARK: Record<PathState, string> = { examined: 'Examined', active: 'In progress', open: 'Open', locked: 'Open after its prerequisites', prep: 'In preparation' };

function LearningPath() {
  const ledger = useLedger(); const progress = useProgress();
  const state = (c: Course) => (c.status === 'open' ? courseStanding(c, progress, ledger).state : null);
  const examined = (id: string) => { const c = courseById(id); return !!c && state(c) === 'examined'; };
  const isOpen = (id: string) => courseById(id)?.status === 'open';
  const next = nextOnPath(examined);
  const here = currentLevel(LEVELS, isOpen, examined);
  return (
    <section aria-label="Learning path" className="path">
      <h2 className="rule-top">Learning path</h2>
      <p className="small muted measure">Four levels, each through three strands: {(Object.keys(STRAND_LABEL) as Strand[]).map((k, i) => <span key={k}>{i ? '; ' : ''}<b>{STRAND_LABEL[k]}</b> — {STRAND_AIM[k].replace(/\.$/, '').toLowerCase()}</span>)}. Within a level the order is a suggestion; a course never comes before one it requires.</p>
      {next.open ? <p className="path-next"><span className="label">Next step</span> <a href={href('curriculum', { course: next.open.id })}>{next.open.code} {next.open.title}</a>{next.firstGap ? <span className="small faint"> · earlier on the path, still in preparation: {next.firstGap.code} {next.firstGap.title}</span> : null}</p> : null}
      <ul className="path-legend small muted" aria-label="Legend">{(Object.keys(MARK) as PathState[]).map((k) => <li key={k}><i className="path-mark" data-mark={k} aria-hidden="true" />{MARK[k]}</li>)}</ul>
      <div className="path-levels">
        {LEVELS.map((l) => { const p = levelProgress(l, isOpen, examined); return (
          <div key={l.id} className="path-level" data-current={l.id === here.id || undefined}>
            <header><span className="ins-big">{l.id}</span><div><h3>{l.title}{l.id === here.id ? <span className="path-here">You are here</span> : null}</h3><p className="small muted">{l.goal}</p></div></header>
            <div className="path-progress" role="img" aria-label={`${p.examined} of ${p.total} courses examined; ${p.open} open`}>
              <span className="path-track"><i className="o" style={{ width: `${(p.open / p.total) * 100}%` }} /><i className="e" style={{ width: `${(p.examined / p.total) * 100}%` }} /></span>
              <span className="small faint">{p.examined}/{p.total} examined · {p.open} open</span>
            </div>
            <details className="path-courses" open={l.id === here.id}><summary className="small">The {p.total} courses</summary>
            {(Object.keys(STRAND_LABEL) as Strand[]).map((k) => l.courses[k].length ? (
              <div key={k} className="path-strand"><div className="label">{STRAND_LABEL[k]}</div>
                <ol>{l.courses[k].map((id) => { const c = courseById(id)!; const m = pathState(c, state(c), examined); return (
                  <li key={id} data-mark={m} data-next={next.open?.id === id || undefined}><i className="path-mark" data-mark={m} title={MARK[m]} aria-hidden="true" /><a href={href('curriculum', { course: id })}><span className="mono">{c.code}</span> {c.title}</a><span className="sr-only"> — {MARK[m]}</span></li>); })}</ol>
              </div>) : null)}
            </details>
          </div>); })}
      </div>
    </section>
  );
}

function Overview() {
  const { params } = useRoute();
  const ledger = useLedger();
  const progress = useProgress();
  const filter = (DEPARTMENTS.some((d) => d.id === params.dept) ? params.dept : '') as DepartmentId | '';
  const matrix = useMemo(() => coverageMatrix(COURSES, PHASES.map((p) => p.id), DEPARTMENTS.map((d) => d.id)), []);
  const open = COURSES.filter((c) => c.status === 'open').length;
  const view = params.view === 'courses' || params.view === 'coverage' ? params.view : params.dept || params.phase ? 'courses' : 'path';
  const phase = PHASES.some((p) => String(p.id) === params.phase) ? Number(params.phase) : null;
  useEffect(() => { if (view === 'courses' && phase) document.getElementById(`phase-${phase}`)?.scrollIntoView(); }, [view, phase]);
  const inPhase = (id: number) => COURSES.filter((c) => c.phase === id && (!filter || c.department === filter));
  return (
    <div className="page">
      <PageHeader code="01 · Curriculum" title="Curriculum"
        lede={<>Eight phases, seven departments. {open} {open === 1 ? 'course is' : 'courses are'} open and can be studied; {COURSES.length - open} are announced and in preparation. An announced course has a description and outcomes, and nothing else yet.</>} />

      <ViewTabs label="Views of the curriculum" current={view} items={[
        { id: 'path', label: 'Path', href: href('curriculum') },
        { id: 'courses', label: 'Courses', href: href('curriculum', { view: 'courses' }), count: COURSES.length },
        { id: 'coverage', label: 'Coverage', href: href('curriculum', { view: 'coverage' }) },
      ]} />

      {view === 'path' ? <LearningPath /> : null}

      {view === 'coverage' ? (
      <section aria-label="Coverage by phase and department">
        <h2 className="rule-top">Phases and departments</h2>
        <div className="ins-scroll">
          <table className="ins-matrix">
            <thead><tr><th>Phase</th>{DEPARTMENTS.map((d) => <th key={d.id} title={d.name}><a href={href('curriculum', { view: 'courses', dept: d.id })} style={{ color: 'inherit' }}>{d.prefix}</a></th>)}</tr></thead>
            <tbody>
              {PHASES.map((p, pi) => (
                <tr key={p.id}><th scope="row"><a href={href('curriculum', { view: 'courses', phase: String(p.id) })} style={{ color: 'inherit', textDecoration: 'none' }}>{p.id} · {p.title}</a></th>
                  {matrix[pi].map((cell, di) => (
                    <td key={di} title={[...cell.open, ...cell.prep].map((c) => `${c.code} ${c.title}`).join('\n')} aria-label={`${cell.open.length} open, ${cell.prep.length} in preparation`}>
                      {cell.open.map((c) => <i key={c.id} className="o" />)}{cell.prep.map((c) => <i key={c.id} />)}
                      {cell.open.length + cell.prep.length ? <span> {cell.open.length}/{cell.open.length + cell.prep.length}</span> : <span>—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small faint" style={{ marginTop: 8 }}>Filled square: open course. Dashed square: in preparation. Figures: open / announced in total. A phase or a department opens its courses.</p>
      </section>
      ) : null}

      {view === 'courses' ? <>
      <div className="ins-tools" style={{ marginBottom: 0 }}>
        <Select label="Department" value={filter} onChange={(v) => navigate('curriculum', { view: 'courses', dept: v }, true)}
          options={[{ value: '', label: 'All departments' }, ...DEPARTMENTS.map((d) => ({ value: d.id, label: `${d.numeral} · ${d.name}` }))]} />
        {filter ? <p className="small muted" style={{ margin: 0, flex: '2 1 300px' }}>{dept(filter).aim}</p> : null}
      </div>

      {PHASES.map((p, pi) => {
        const cs = inPhase(p.id);
        const openHere = cs.filter((c) => c.status === 'open').length;
        return (
          <details key={p.id} id={`phase-${p.id}`} className="fold ins-phase-fold" open={phase ? phase === p.id : pi === 0 || !!filter}>
            <summary><span className="mono">{p.id}</span><span className="fold-t">{p.title}</span><span className="fold-d">{openHere}/{cs.length} open</span></summary>
          <section className="ins-phase">
            <header><span className="ins-big">{p.id}</span><h2>{p.title}</h2><p>{p.aim}</p></header>
            {cs.length ? cs.map((c) => {
              const st = c.status === 'open' ? courseStanding(c, progress, ledger) : null;
              const modes = countBy(lessonsOf(c), (l) => l.mode);
              return (
                <article key={c.id} className="ins-course" data-status={c.status}>
                  <span className="code">{c.code}</span>
                  <h3><a href={href('curriculum', { course: c.id })}>{c.title}</a></h3>
                  <StatusTag c={c} />
                  <div className="meta">
                    {dept(c.department).name}
                    {c.prerequisites.length ? <> · Requires {c.prerequisites.map((id, i) => <span key={id}>{i ? ', ' : ''}<a href={href('curriculum', { course: id })}>{courseById(id)?.code ?? id}</a></span>)}</> : null}
                    {st ? <><br />{(Object.keys(MODE_LABEL) as LessonMode[]).filter((m) => modes[m]).map((m) => `${modes[m]} ${MODE_LABEL[m].toLowerCase()}${modes[m]! > 1 ? 's' : ''}`).join(', ')} · {STATE[st.state]}{st.lessonsDone ? ` (${st.lessonsDone}/${st.lessonsTotal})` : ''}{st.examScore !== null ? ` · examination ${fmt.pct(st.examScore)}` : ''}</> : null}
                  </div>
                </article>
              );
            }) : <p className="faint small">No course of this department in this phase.</p>}
          </section>
          </details>
        );
      })}
      </> : null}
    </div>
  );
}

function CourseDetail({ c }: { c: Course }) {
  const ledger = useLedger();
  const progress = useProgress();
  const d = dept(c.department), phase = PHASES.find((p) => p.id === c.phase);
  const isOpen = c.status === 'open';
  const lessons = lessonsOf(c);
  const st = courseStanding(c, progress, ledger);
  const exam = c.examTaskIds.map((id) => TASKS.find((t) => t.id === id)).filter((t) => !!t);
  const formats = countBy(exam, (t) => t!.format);
  const next = unlocks(c.id, COURSES);
  const done = new Set(progress.filter((p) => p.completedAt).map((p) => p.id));
  return (
    <div className="page">
      <PageHeader code={`01 · Curriculum · ${c.code}`} title={c.title} lede={c.description}>
        <p className="row" style={{ marginTop: 'var(--s-4)' }}><StatusTag c={c} /><span className="small muted">{d.numeral} · {d.name} · Phase {c.phase}{phase ? `, ${phase.title}` : ''}</span><a className="small" href={href('curriculum')}>All courses</a></p>
      </PageHeader>
      {!isOpen ? <p className="ins-notice">This course is announced and in preparation. It has no lessons, no tasks and no examination, and cannot be studied yet. What follows states its intended subject matter only.</p> : null}
      <div className="ins-cols" style={{ marginTop: 'var(--s-6)' }}>
        <section className="ins-sec wide">
          <header><h2>{isOpen ? 'Outcomes' : 'Intended outcomes'}</h2></header>
          <ol className="ins-prose" style={{ paddingLeft: '1.2em', margin: 0 }}>{c.outcomes.map((o, i) => <li key={i} style={{ marginBottom: 6 }}>{o}</li>)}</ol>
        </section>
        <section className="ins-sec narrow">
          <header><h2>Place in the curriculum</h2></header>
          <dl className="ins-dl">
            <dt>Requires</dt><dd>{c.prerequisites.length ? c.prerequisites.map((id) => <div key={id}><CourseLink id={id} /></div>) : 'No prerequisites.'}</dd>
            <dt>Unlocks</dt><dd>{next.length ? next.map((n) => <div key={n.id}><CourseLink id={n.id} /> {n.status !== 'open' ? <span className="faint small">· in preparation</span> : null}</div>) : 'No announced course builds on it directly.'}</dd>
            {c.crossLinks?.length ? <><dt>See also</dt><dd>{c.crossLinks.map((id) => <div key={id}><CourseLink id={id} /></div>)}</dd></> : null}
            {isOpen ? <><dt>Standing</dt><dd>{STATE[st.state]} · {st.lessonsDone}/{st.lessonsTotal} lessons{st.examScore !== null ? ` · examination ${fmt.pct(st.examScore)}` : ''}</dd></> : null}
          </dl>
        </section>
        {isOpen ? (
          <>
            <section className="ins-sec wide">
              <header><h2>Lessons</h2>{lessons[0] ? <a href={href('lecture', { course: c.id })}>Lecture Hall</a> : null}</header>
              <ul className="ins-list">
                {lessons.map((l, i) => (
                  <li key={l.id}><span className="t"><span className="ins-code">{i + 1}</span><a href={href('lecture', { lesson: l.id })}>{l.title}</a></span>
                    <span className="r">{MODE_LABEL[l.mode]} · {l.minutes} min{done.has(l.id) ? ' · done' : ''}</span><span className="d">{l.summary}</span></li>
                ))}
              </ul>
            </section>
            <section className="ins-sec narrow">
              <header><h2>Examination</h2></header>
              <p className="small muted">{exam.length} tasks, cumulative; {exam.filter((t) => t!.grading === 'rubric').length} graded against a rubric, {exam.filter((t) => t!.grading === 'auto').length} automatically.</p>
              <ul className="ins-list">{(Object.keys(formats) as ExamFormat[]).map((f) => <li key={f}><span className="t" style={{ fontWeight: 550 }}>{FORMAT_LABEL[f]}</span><span className="r">{formats[f]}</span></li>)}</ul>
              <p style={{ marginTop: 'var(--s-4)' }}><LinkButton variant="ghost" small href={href('examinations', { course: c.id })}>Examination Office</LinkButton></p>
              {c.research ? (<><header style={{ borderTop: '2px solid var(--ink)', paddingTop: 12, marginTop: 'var(--s-6)' }}><h2 style={{ fontSize: '1.35rem' }}>Research prompt</h2></header>
                <p style={{ fontStyle: 'italic', marginTop: 12 }}>{c.research.question}</p><p className="small muted">{c.research.brief}</p>
                {c.research.taskId ? <a className="small" href={href('examinations', { task: c.research.taskId })}>The research assignment</a> : null}</>) : null}
            </section>
          </>
        ) : null}
      </div>
      <p className="small faint" style={{ marginTop: 'var(--s-7)' }}>{LESSONS.length} lessons and {TASKS.length} tasks are published across the open courses.</p>
    </div>
  );
}
