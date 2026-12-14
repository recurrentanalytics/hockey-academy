/** Lecture Hall: the open courses with their lessons, and the reader. */
import { useEffect, useMemo } from 'react';
import { Button, EVIDENCE_CLASS, Empty, LevelMeter, LinkButton, PageHeader, Tag, fmt } from '../ui/index.tsx';
import { href, useRoute } from '../app/router.ts';
import { MODE_LABEL, type Course, type Lesson, type Task } from '../content/schema.ts';
import { PHASES } from '../content/institution.ts';
import { catalog } from '../content/render/catalog.ts';
import { Blocks, headingId } from '../content/render/Blocks.tsx';
import { Inline } from '../content/render/Inline.tsx';
import { plainText } from '../content/render/inline.ts';
import { narrationScript } from '../content/render/narration.ts';
import { RATES, useNarration } from '../app/speech.ts';
import type { AutoGrade } from '../content/render/grading.ts';
import { recordRecall, useLedger } from '../learning/ledger.ts';
import { courseStanding, markLessonCompleted, markLessonOpened, useProgress } from '../learning/progress.ts';
import { competencyFor } from '../learning/competency.ts';
import { isoDay, type ReviewState } from '../learning/srs.ts';
import { records } from '../records/store.ts';
import { nextLesson, scheduleFromAnswer } from './study/logic.ts';
import './study/study.css';

export default function Page() {
  const { params } = useRoute();
  const l = params.lesson ? catalog().lesson(params.lesson) : undefined;
  if (params.lesson && !l) {
    return <div className="page"><PageHeader code="10 · Lecture Hall" title="Lecture Hall" /><Empty title="This lesson is not in the catalogue">It may still be in preparation. <a href={href('lecture')}>Return to the Lecture Hall.</a></Empty></div>;
  }
  return l ? <Reader lesson={l} /> : <Index only={params.course} />;
}

function Index({ only }: { only?: string }) {
  const cat = catalog(), progress = useProgress(), ledger = useLedger();
  const open = cat.openCourses().filter((c) => !only || c.id === only);
  const next = nextLesson(cat.courses, progress);
  const nl = next ? cat.lesson(next.lessonId) : undefined;
  return (
    <div className="page">
      <PageHeader code="10 · Lecture Hall" title="Lecture Hall" lede="Lectures, seminars and laboratory briefs of the open courses. Every claim is typed by its evidence; recall questions are part of the text, not an appendix." />
      {!open.length ? <Empty title="No course is open yet">Courses appear here as soon as they are written. The <a href={href('curriculum')}>Curriculum</a> shows what is planned.</Empty> : null}
      {next && nl && !only ? (
        <div className="st-next rule-top">
          <span className="kicker">Next recommended</span>
          <h3><a href={href('lecture', { lesson: nl.id })}>{nl.title}</a></h3>
          <p className="small muted">{next.course.code} · {next.course.title} · {MODE_LABEL[nl.mode]} · {nl.minutes} min</p>
        </div>
      ) : null}
      {only ? <p className="small"><a href={href('lecture')}>All open courses</a></p> : null}
      {PHASES.filter((p) => open.some((c) => c.phase === p.id)).map((p) => (
        <section key={p.id} className="st-phase">
          <h2><span className="mono faint">Phase {p.id}</span> {p.title}</h2>
          {open.filter((c) => c.phase === p.id).map((c) => {
            const st = courseStanding(c, progress, ledger);
            return (
              <details key={c.id} className="st-course st-fold" open={!!only || st.state === 'in-progress' || st.state === 'lessons-complete'}>
                <summary className="spread">
                  <div><span className="kicker">{c.code}</span><h3>{c.title}</h3></div>
                  <span className="small muted">{st.lessonsDone}/{st.lessonsTotal} worked through{st.examTaken ? ` · examined ${fmt.pct(st.examScore ?? 0)}` : ''}</span>
                </summary>
                {only ? <><p className="measure">{c.description}</p><ul className="st-outcomes measure">{c.outcomes.map((o, i) => <li key={i}>{o}</li>)}</ul></> : null}
                {!only ? <p className="small" style={{ margin: '0 0 6px' }}><a href={href('lecture', { course: c.id })}>Course page: description and outcomes</a></p> : null}
                <ol className="st-lessons">
                  {cat.lessonsOf(c).map((l, i) => {
                    const pr = progress.find((x) => x.id === l.id);
                    return (
                      <li key={l.id}>
                        <span className="mono faint">{i + 1}</span>
                        <a href={href('lecture', { lesson: l.id })}>{l.title}</a>
                        <Tag>{MODE_LABEL[l.mode]}</Tag>
                        <span className="mono faint">{l.minutes} min</span>
                        <span className="small st-state" data-done={!!pr?.completedAt}>{pr?.completedAt ? `Worked through ${fmt.date(pr.completedAt)}` : pr ? 'Opened' : '—'}</span>
                      </li>
                    );
                  })}
                  <li><span className="mono faint">E</span><a href={href('examinations', { tab: 'exams', course: c.id })}>Course examination</a><Tag>{MODE_LABEL.examination}</Tag><span className="mono faint">{c.examTaskIds.length} items</span><span className="small st-state" data-done={st.examTaken}>{st.examTaken ? `Taken · ${fmt.pct(st.examScore ?? 0)}` : '—'}</span></li>
                </ol>
              </details>
            );
          })}
        </section>
      ))}
    </div>
  );
}

function Reader({ lesson: l }: { lesson: Lesson }) {
  const cat = catalog(), progress = useProgress(), ledger = useLedger();
  const c: Course | undefined = cat.course(l.courseId);
  const siblings = c ? cat.lessonsOf(c) : [l];
  const i = siblings.findIndex((x) => x.id === l.id), prev = siblings[i - 1], next = siblings[i + 1];
  const pr = progress.find((p) => p.id === l.id);
  const recall = cat.tasksInLesson(l).filter((t) => t.grading === 'auto');
  const answered = recall.filter((t) => ledger.some((e) => e.taskId === t.id)).length;
  const heads = l.blocks.flatMap((b, k) => (b.type === 'heading' ? [{ k, text: plainText(b.text) }] : []));

  useEffect(() => { void markLessonOpened(l.id); window.scrollTo(0, 0); }, [l.id]);

  const script = useMemo(() => narrationScript(l.blocks, {
    taskPrompt: (id) => cat.task(id)?.prompt,
    classWord: (k) => EVIDENCE_CLASS[k as keyof typeof EVIDENCE_CLASS]?.word ?? k,
  }), [l, cat]);
  const voice = useNarration(script);
  useEffect(() => {
    if (voice.block >= 0) document.getElementById(`cr-b-${voice.block}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [voice.block]);

  const onRecall = (t: Task, g: AutoGrade) => {
    void recordRecall(t.id, t.concepts, g.correct, t.format, { courseId: l.courseId, note: `Lesson ${l.id}` });
    const cur = records().get<ReviewState>('reviews', t.id);
    const nextState = scheduleFromAnswer(cur, t.id, g.correct, isoDay(new Date()));
    if (nextState !== cur) void records().save('reviews', nextState);
  };
  const recallNote = (id: string) => {
    const last = ledger.filter((e) => e.taskId === id).sort((a, b) => b.date.localeCompare(a.date))[0];
    return last ? `Last answered ${fmt.date(last.date)} · ${last.score >= 1 ? 'correct' : 'not correct'}` : undefined;
  };

  return (
    <div className="page st-reader">
      <header className="st-reader-head">
        <div className="kicker"><a href={href('lecture', { course: l.courseId })}>{c ? `${c.code} · ${c.title}` : l.courseId}</a> · {MODE_LABEL[l.mode]} {i + 1} of {siblings.length}</div>
        <h1>{l.title}</h1>
        <p className="st-summary"><Inline text={l.summary} /></p>
        <div className="row small muted"><Tag>{MODE_LABEL[l.mode]}</Tag><span className="mono">{l.minutes} min</span>{recall.length ? <span className="mono">{recall.length} recall items</span> : null}
          {voice.supported && voice.status === 'idle' ? <Button variant="ghost" onClick={() => voice.play(0)} aria-label="Read this lesson aloud">▶ Listen</Button> : null}</div>
        <ul className="st-concepts" aria-label="Concepts taught">
          {l.concepts.map((id) => {
            const k = cat.concept(id), cp = competencyFor(id, ledger);
            return <li key={id}><a href={href('atlas', { concept: id })}>{k?.name ?? id}</a><LevelMeter level={cp.level} self={cp.selfAssessed} showNumber={false} /></li>;
          })}
        </ul>
        {heads.length > 2 ? (
          <details className="st-toc-m">
            <summary className="small">In this lesson · {heads.length} sections</summary>
            <ol>{heads.map((h) => <li key={h.k}><button type="button" onClick={(e) => { (e.currentTarget.closest('details') as HTMLDetailsElement).open = false; document.getElementById(headingId(h.k))?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{h.text}</button></li>)}</ol>
          </details>
        ) : null}
      </header>
      <div className="st-reader-body">
        <Blocks blocks={l.blocks} ctx={{ onRecall, recallNote }} reading={voice.block} />
        {heads.length > 2 ? (
          <nav className="st-toc" aria-label="In this lesson">
            <span className="kicker">In this lesson</span>
            {heads.map((h) => <button key={h.k} type="button" onClick={() => document.getElementById(headingId(h.k))?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{h.text}</button>)}
          </nav>
        ) : null}
      </div>
      {voice.supported && voice.status !== 'idle' ? (
        <div className="st-listen" role="region" aria-label="Reading aloud">
          <span className="mono small">{voice.status === 'waiting' ? 'Your turn — then ▶' : voice.status === 'paused' ? 'Paused' : 'Reading'} · {voice.index + 1}/{voice.total}</span>
          <div className="st-listen-ctl">
            <button type="button" onClick={() => voice.skip(-1)} aria-label="Previous section">⏮</button>
            {voice.status === 'playing'
              ? <button type="button" onClick={voice.pause} aria-label="Pause">⏸</button>
              : <button type="button" onClick={voice.resume} aria-label={voice.status === 'waiting' ? 'Continue' : 'Resume'}>▶</button>}
            <button type="button" onClick={() => voice.skip(1)} aria-label="Next section">⏭</button>
            <button type="button" onClick={() => voice.setRate(RATES[(RATES.indexOf(voice.rate as typeof RATES[number]) + 1) % RATES.length])} aria-label="Reading speed">{voice.rate}×</button>
            <button type="button" onClick={voice.stop} aria-label="Stop reading">✕</button>
          </div>
        </div>
      ) : null}
      <footer className="st-reader-foot rule-top">
        <div className="spread">
          <div>
            <span className="label">Progress</span>
            <p className="small muted">{recall.length ? `${answered} of ${recall.length} recall items answered at least once. ` : ''}{pr?.completedAt ? `Worked through on ${fmt.date(pr.completedAt)}.` : 'Not yet marked as worked through.'}</p>
          </div>
          <Button variant={pr?.completedAt ? 'ghost' : 'primary'} onClick={() => void markLessonCompleted(l.id)}>{pr?.completedAt ? 'Mark again as worked through' : 'Mark as worked through'}</Button>
        </div>
        <div className="spread st-prevnext">
          {prev ? <LinkButton variant="ghost" href={href('lecture', { lesson: prev.id })}>← {prev.title}</LinkButton> : <span />}
          {next ? <LinkButton variant="ghost" href={href('lecture', { lesson: next.id })}>{next.title} →</LinkButton>
            : c ? <LinkButton variant="ghost" href={href('examinations', { tab: 'exams', course: c.id })}>Course examination →</LinkButton> : null}
        </div>
      </footer>
    </div>
  );
}
