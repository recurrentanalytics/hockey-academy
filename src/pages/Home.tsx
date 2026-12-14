import { useMemo } from 'react';
import './institute/institute.css';
import { COURSES, CONCEPTS, LESSONS, TASKS, course as courseById, task as taskById } from '../content/index.ts';
import { MODE_LABEL } from '../content/schema.ts';
import { DESTINATIONS } from '../app/destinations.ts';
import { href } from '../app/router.ts';
import { useSettings } from '../app/settings.ts';
import { useCollection, type Doc } from '../records/store.ts';
import { useLedger } from '../learning/ledger.ts';
import { useProgress } from '../learning/progress.ts';
import { competencyMap, levelHistogram } from '../learning/competency.ts';
import { LEVEL_LABEL, type Level } from '../learning/types.ts';
import { addDays, forecast, isoDay, type ReviewState } from '../learning/srs.ts';
import { Rink } from '../rink/Rink.tsx';
import { getRink, formatBoth } from '../rink/geometry.ts';
import { EVIDENCE_CLASS, EvidenceChip, LevelMeter, LinkButton, fmt, type EvidenceClass } from '../ui/index.tsx';
import { nextOnPath } from '../content/path.ts';
import { courseStanding } from '../learning/progress.ts';
import { DailyTraining } from './institute/DailyTraining.tsx';
import { Standing } from './institute/Standing.tsx';
import { coursesInProgress, nearestNext, recentAdvances } from './institute/study.ts';

const lessonHref = (id: string) => href('lecture', { lesson: id });

export default function Home() {
  const settings = useSettings();
  const ledger = useLedger();
  const progress = useProgress();
  const reviews = useCollection<ReviewState>('reviews');
  const notes = useCollection<Doc & { updatedAt?: string }>('notes');
  const research = useCollection<Doc & { question?: string; title?: string; updatedAt?: string }>('research');
  const today = isoDay(new Date());
  const g = getRink(settings.standard);
  const firstRun = !ledger.length && !progress.length && !reviews.length;

  const data = useMemo(() => {
    const comps = competencyMap(CONCEPTS.map((c) => c.id), ledger);
    return {
      rows: coursesInProgress(COURSES, LESSONS, progress, ledger),
      hist: levelHistogram(comps.values()),
      recent: recentAdvances(CONCEPTS, ledger, 5),
      near: nearestNext(CONCEPTS, ledger, TASKS, 5),
      fore: forecast(reviews.filter((r) => !!taskById(r.id)), today, 7),
      artefacts: ledger.filter((e) => e.kind === 'lab-artefact').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4),
    };
  }, [ledger, progress, reviews, today]);
  const drafts = notes.filter((n) => n.id.startsWith('draft-')).map((n) => n.id.slice(6)).filter((id) => taskById(id));
  const exams = data.rows.filter((r) => r.standing.state === 'lessons-complete');
  const start = nextOnPath((id) => { const c = courseById(id); return !!c && c.status === 'open' && courseStanding(c, progress, ledger).state === 'examined'; }).open ?? courseById('rules-and-rink');
  const maxFore = Math.max(1, ...data.fore), maxHist = Math.max(1, ...data.hist);
  const started = data.hist.slice(1).reduce((a, b) => a + b, 0);
  const cont = data.rows.find((r) => r.next) ;

  return (
    <div className="page">
      <header className="ins-mast">
        <div>
          <div className="kicker">Foundation Term · {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
          <h1>The Hockey Academy</h1>
          <p className="lede">Institute for the Study of Ice Hockey.{settings.studentName ? ` Standing of ${settings.studentName}.` : ''}</p>
        </div>
        <figure>
          <Rink standard={settings.standard} ariaLabel={`The ${settings.standard} sheet, drawn from the rulebook`} />
          <figcaption>{g.spec.label} · {formatBoth(g.halfLength * 2)} × {formatBoth(g.halfWidth * 2)} · drawn from the rulebook</figcaption>
        </figure>
      </header>

      {!firstRun && (cont?.next || exams.length) ? (
        <section className="ins-continue" aria-label="Continue">
          {cont?.next ? <>
            <div className="label">Continue · {cont.course.code} {cont.course.title}</div>
            <a className="ins-continue-t" href={lessonHref(cont.next.id)}>{cont.next.title}</a>
            <div className="small muted">{MODE_LABEL[cont.next.mode]} · {cont.next.minutes} min · lesson {cont.standing.lessonsDone + 1} of {cont.standing.lessonsTotal}</div>
            <LinkButton href={lessonHref(cont.next.id)}>Open the lesson</LinkButton>
          </> : null}
          {exams.length ? <p className="small" style={{ margin: cont?.next ? 'var(--s-3) 0 0' : 0 }}><b>Examination ready:</b> {exams.map(({ course }, i) => <span key={course.id}>{i ? ', ' : ''}<a href={href('examinations', { course: course.id })}>{course.code} {course.title}</a></span>)}</p> : null}
        </section>
      ) : null}

      <div className="ins-cols" style={{ marginBottom: 'var(--s-7)' }}><DailyTraining today={today} due={data.fore[0]} readLessons={progress.map((p) => p.id)} /><Standing ledger={ledger} progress={progress} /></div>

      {firstRun ? (
        <div className="ins-cols">
          <section className="ins-sec wide">
            <header><h2>How the Academy works</h2></header>
            <div className="ins-prose">
              <p>The Academy is an institute for one student. It teaches ice hockey as a subject of study: its rules, its mechanics, its tactics, its numbers and its history. Nothing here assumes that you skate.</p>
              <p><strong>Five modes of study.</strong> A course is worked through as {(['lecture', 'seminar', 'laboratory', 'examination', 'research'] as const).map((m) => MODE_LABEL[m].toLowerCase()).join(', ')}. Lectures explain and ask as they go; seminars set competing positions against each other; laboratories let you test an idea on the rink; examinations ask for written work; research begins where the course ends.</p>
              <p><strong>Every claim is typed.</strong> A statement carries the class of knowledge it belongs to, so that a rule, a measured finding, a coaching habit and a guess are never confused.</p>
              <p className="row">{(Object.keys(EVIDENCE_CLASS) as EvidenceClass[]).map((c) => <EvidenceChip key={c} cls={c} />)}</p>
              <p><strong>Competency is derived from evidence.</strong> Each concept of the Atlas holds a level from 0 to 5. A level is never awarded; it follows from what you have submitted: recall for terminology, a written explanation, a graded analysis, a laboratory artefact, a defended critique. Multiple choice alone never lifts a concept above level 1.</p>
            </div>
          </section>
          <section className="ins-sec narrow">
            <header><h2>Where to begin</h2></header>
            {start && start.lessons[0] ? (
              <div className="stack">
                <div><span className="ins-code">{start.code}</span><h3 style={{ display: 'inline' }}>{start.title}</h3></div>
                <p className="muted" style={{ margin: 0 }}>{start.description}</p>
                <div className="row"><LinkButton href={lessonHref(start.lessons[0])}>Open lesson 1</LinkButton><LinkButton variant="ghost" href={href('curriculum')}>The curriculum</LinkButton></div>
              </div>
            ) : <p className="muted">The courses of the Foundation Term are being set. The <a href={href('curriculum')}>Curriculum</a> shows what is announced.</p>}
            <ol className="ins-list" style={{ marginTop: 'var(--s-5)' }}>
              {LEVELS.map((l) => <li key={l}><span className="t"><LevelMeter level={l} showNumber={false} /> &nbsp;{LEVEL_LABEL[l]}</span><span className="r">Level {l}</span></li>)}
            </ol>
          </section>
        </div>
      ) : (
        <div className="ins-cols">
          <section className="ins-sec wide">
            <header><h2>Courses in progress</h2><a href={href('curriculum')}>Curriculum</a></header>
            {data.rows.length ? (
              <ul className="ins-list">
                {data.rows.map(({ course, standing, next }) => (
                  <li key={course.id}>
                    <span className="t"><span className="ins-code">{course.code}</span><a href={href('curriculum', { course: course.id })}>{course.title}</a></span>
                    <span className="r">{standing.lessonsDone}/{standing.lessonsTotal} lessons</span>
                    <span className="ins-bar" role="img" aria-label={`${standing.lessonsDone} of ${standing.lessonsTotal} lessons complete`}><i style={{ width: `${(standing.lessonsDone / Math.max(1, standing.lessonsTotal)) * 100}%` }} /></span>
                    <span className="d">{next ? <>Next: <a href={lessonHref(next.id)}>{next.title}</a> · {MODE_LABEL[next.mode]}, {next.minutes} min</> : <>All lessons complete. The examination is open in the <a href={href('examinations', { course: course.id })}>Examination Office</a>.</>}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="muted">No course is in progress. {start ? <>Next on your learning path: <a href={href('curriculum', { course: start.id })}>{start.code} {start.title}</a>.</> : null}</p>}
          </section>

        </div>
      )}

      {firstRun ? null : (
        <details className="ins-more">
          <summary><span className="ins-more-t">Your progress in detail</span><span className="ins-more-d">{data.fore[0]} {data.fore[0] === 1 ? 'card' : 'cards'} due · {started} of {CONCEPTS.length} concepts begun · {exams.length} {exams.length === 1 ? 'examination' : 'examinations'} ready</span></summary>
          <div className="ins-cols">
          <section className="ins-sec narrow">
            <header><h2>Recall</h2><a href={href('examinations', { tab: 'recall' })}>Start recall</a></header>
            <div className="row" style={{ alignItems: 'flex-end', gap: 'var(--s-5)', flexWrap: 'nowrap' }}>
              <div><div className="ins-big">{data.fore[0]}</div><div className="label">due today</div></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="ins-fore" role="img" aria-label={`Cards due over seven days: ${data.fore.join(', ')}`}>
                  {data.fore.map((n, i) => (
                    <div key={i}><b>{n}</b><i style={{ height: `${(n / maxFore) * 62}%` }} /><span>{i === 0 ? 'Today' : new Date(addDays(today, i) + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' })}</span></div>
                  ))}
                </div>
              </div>
            </div>
            <p className="small faint" style={{ marginTop: 'var(--s-3)' }}>{reviews.length} cards in rotation; up to {settings.newCardsPerDay} new cards a day.</p>
          </section>

          <section className="ins-sec">
            <header><h2>Competencies</h2><a href={href('transcript')}>Transcript</a></header>
            <div className="ins-hist" role="img" aria-label={`Concepts by level: ${data.hist.map((n, l) => `level ${l}: ${n}`).join(', ')}`}>
              {data.hist.map((n, l) => (
                <div key={l}><span className="mono">{l}</span><span>{LEVEL_LABEL[l as Level]}</span><span className="track"><i style={{ width: `${(n / maxHist) * 100}%` }} /></span><span className="n">{n}</span></div>
              ))}
            </div>
            <p className="small faint" style={{ marginTop: 'var(--s-3)' }}>{CONCEPTS.length} concepts in the <a href={href('atlas')}>Atlas</a>. Levels follow from the evidence ledger.</p>
          </section>

          <section className="ins-sec">
            <header><h2>Recently advanced</h2></header>
            {data.recent.length ? (
              <ul className="ins-list">
                {data.recent.map((r) => (
                  <li key={r.concept.id}><span className="t"><a href={href('atlas', { concept: r.concept.id })}>{r.concept.name}</a></span><span className="r"><LevelMeter level={r.level} /></span><span className="d">{LEVEL_LABEL[r.level]} · {fmt.date(r.advancedAt!)}</span></li>
                ))}
              </ul>
            ) : <p className="muted">No concept has reached level 1 yet. Two correct recall items on a concept are the first step.</p>}
          </section>

          <section className="ins-sec">
            <header><h2>Closest to the next level</h2></header>
            {data.near.length ? (
              <ul className="ins-list">
                {data.near.map((r) => (
                  <li key={r.concept.id}><span className="t"><a href={href('atlas', { concept: r.concept.id })}>{r.concept.name}</a></span><span className="r"><LevelMeter level={r.comp.level} self={r.comp.selfAssessed} /></span>
                    <span className="d">{r.reason}{r.task ? <> <a href={href('examinations', { task: r.task.id })}>Open the task</a></> : null}</span></li>
                ))}
              </ul>
            ) : <p className="muted">Nothing is under way.</p>}
          </section>

          <section className="ins-sec">
            <header><h2>Examinations</h2><a href={href('examinations')}>Examination Office</a></header>
            {exams.length || drafts.length ? (
              <ul className="ins-list">
                {exams.map(({ course }) => <li key={course.id}><span className="t"><span className="ins-code">{course.code}</span><a href={href('examinations', { course: course.id })}>{course.title}</a></span><span className="r">Ready</span><span className="d">Lessons complete; not yet examined. {course.examTaskIds.length} tasks, cumulative.</span></li>)}
                {drafts.map((id) => <li key={id}><span className="t"><a href={href('examinations', { task: id })}>Written task in draft</a></span><span className="r">Draft</span><span className="d mono">{id}</span></li>)}
              </ul>
            ) : <p className="muted">No examination is due. A course is examined when all its lessons are complete.</p>}
          </section>

          <section className="ins-sec full">
            <header><h2>Research</h2><a href={href('faculty', { desk: 'supervisor' })}>Research Supervisor</a></header>
            {research.length || data.artefacts.length ? (
              <ul className="ins-list">
                {research.map((r) => <li key={r.id}><span className="t"><a href={href('faculty', { desk: 'supervisor', plan: r.id })}>{r.question || r.title || 'Untitled plan'}</a></span><span className="r">{r.updatedAt ? fmt.date(r.updatedAt) : 'Plan'}</span></li>)}
                {data.artefacts.map((e) => <li key={e.id}><span className="t">{e.artefact?.label ?? 'Laboratory artefact'}</span><span className="r">{fmt.date(e.date)}</span><span className="d">Laboratory artefact · {e.grader === 'self' ? 'self-assessed, awaiting an Examiner' : 'graded by the Examiner'}</span></li>)}
              </ul>
            ) : <p className="muted">No research plan and no laboratory artefact on record. Each open course ends with a research prompt.</p>}
          </section>
          </div>
        </details>
      )}

      <nav className="ins-labs" aria-label="Laboratories" style={{ marginTop: 'var(--s-8)' }}>
        <span className="kicker">Laboratories</span>
        {DESTINATIONS.filter((d) => d.group === 'Labs').map((d) => <a key={d.id} href={href(d.id)} title={d.blurb}><span className="ins-code">{d.code}</span>{d.label}</a>)}
      </nav>
    </div>
  );
}
const LEVELS: Level[] = [1, 2, 3, 4, 5];
