/** Today's training on the Home page: recall, the play of the day, the concept of the day — about ten minutes. */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { CONCEPTS, LESSONS, concept as conceptById, course as courseById, lessonsOf } from '../../content/index.ts';
import { Inline } from '../../content/render/Inline.tsx';
import { FigureView } from '../../content/render/figures/Figure.tsx';
import { LIBRARY } from '../../labs/tactics/engine/library.ts';
import { href } from '../../app/router.ts';
import { records, useCollection } from '../../records/store.ts';
import { conceptPool, isComplete, ofTheDay, streak, STEP_MINUTES, type DayRecord, type Step } from '../../learning/daily.ts';
import type { ReviewState } from '../../learning/srs.ts';
import { Button, EvidenceChip, LinkButton } from '../../ui/index.tsx';

const known = new Set(CONCEPTS.map((c) => c.id));

export function DailyTraining({ today, due, readLessons }: { today: string; due: number; readLessons: string[] }) {
  const days = useCollection<DayRecord>('daily');
  const reviews = useCollection<ReviewState>('reviews');
  const rec = days.find((d) => d.id === today) ?? { id: today };
  const mark = (s: Step, v = true) => void records().save<DayRecord>('daily', { ...(records().get<DayRecord>('daily', today) ?? { id: today }), [s]: v });

  const play = ofTheDay(LIBRARY, today, 'play');
  const conceptId = useMemo(() => {
    const read = LESSONS.filter((l) => readLessons.includes(l.id));
    const first = courseById('rules-and-rink');
    return ofTheDay(conceptPool(read, first ? lessonsOf(first).flatMap((l) => l.concepts) : [], (id) => known.has(id)), today, 'concept');
  }, [readLessons, today]);
  const c = conceptId ? conceptById(conceptId) : undefined;

  // Recall counts as done once nothing is due and a card was answered today — or when there is nothing to recall yet.
  const recallDone = due === 0 && (reviews.some((r) => r.last === today) || readLessons.length === 0);
  useEffect(() => { if (recallDone && !rec.recall) mark('recall'); }, [recallDone, rec.recall]); // eslint-disable-line react-hooks/exhaustive-deps

  const n = streak(days, today), complete = isComplete(rec);
  // On a phone the three steps fold: the first one not done is open, the others show only their line.
  const [open, setOpen] = useState<Step | 'none' | null>(null);
  const shown = open ?? (['recall', 'play', 'concept'] as Step[]).find((s) => !rec[s]) ?? null;
  const Head = ({ step, n: i, title }: { step: Step; n: number; title: ReactNode }) => (
    <button type="button" className="ins-daily-head" aria-expanded={shown === step} onClick={() => setOpen(shown === step ? 'none' : step)}>
      <span className="kicker">{i} · {title} · {STEP_MINUTES[step]} min</span>{rec[step] ? <span className="ins-daily-ok" aria-label="done">✓</span> : null}
    </button>
  );
  const minutesLeft = (['recall', 'play', 'concept'] as Step[]).filter((s) => !rec[s]).reduce((m, s) => m + STEP_MINUTES[s], 0);

  return (
    <section className="ins-sec full ins-daily" aria-labelledby="daily-h">
      <header>
        <h2 id="daily-h">Today’s training</h2>
        <span className="ins-daily-meta">{complete ? 'Done for today' : `About ${minutesLeft} min left`} · {n ? `${n} ${n === 1 ? 'day' : 'days'} in a row` : 'Start a streak today'}</span>
      </header>
      <div className="ins-daily-grid">
        <article className={rec.recall ? 'done' : ''} data-open={shown === 'recall'}>
          <Head step="recall" n={1} title="Recall" />
          <div className="ins-daily-body">
          {rec.recall
            ? <p>{readLessons.length ? 'Nothing left to recall today.' : 'Recall begins after your first lesson: its questions become cards.'}</p>
            : <p><span className="ins-big">{due}</span> {due === 1 ? 'card is' : 'cards are'} due, plus new cards from lessons you have read.</p>}
          {!rec.recall ? <LinkButton href={href('examinations', { tab: 'recall' })}>Start recall</LinkButton> : <span className="ins-daily-tick" aria-label="Done">✓</span>}
          </div>
        </article>

        <article className={rec.play ? 'done' : ''} data-open={shown === 'play'}>
          <Head step="play" n={2} title="Play of the day" />
          <div className="ins-daily-body">
          {play ? <>
            <h3>{play.title}</h3>
            <FigureView figure={{ kind: 'scenario', scenarioId: play.id, overlay: 'none' }} />
            <p className="small muted">{play.summary}</p>
            {rec.play ? <span className="ins-daily-tick" aria-label="Done">✓</span> : <Button variant="ghost" onClick={() => mark('play')}>Watched it</Button>}
          </> : null}
          </div>
        </article>

        <article className={rec.concept ? 'done' : ''} data-open={shown === 'concept'}>
          <Head step="concept" n={3} title="Concept of the day" />
          <div className="ins-daily-body">
          {c ? <>
            <h3>{c.name}{c.de ? <span className="muted" lang="de"> · {c.de}</span> : null}</h3>
            <p><Inline text={c.definition} /></p>
            <p className="row"><EvidenceChip cls={c.cls} /></p>
            <p className="small muted">Say it in your own words before you go on: what is it, and where on the ice would you see it?</p>
            <div className="row">
              <LinkButton variant="ghost" href={href('atlas', { concept: c.id })}>In the Atlas</LinkButton>
              {rec.concept ? <span className="ins-daily-tick" aria-label="Done">✓</span> : <Button variant="ghost" onClick={() => mark('concept')}>Got it</Button>}
            </div>
          </> : null}
          </div>
        </article>
      </div>
    </section>
  );
}
