/** The student's standing on the Home page: the current level of the learning path and the badges earned so far. */
import { useMemo } from 'react';
import { course as courseById } from '../../content/index.ts';
import { LEVELS } from '../../content/path.ts';
import { href } from '../../app/router.ts';
import { useCollection } from '../../records/store.ts';
import type { DayRecord } from '../../learning/daily.ts';
import type { Evidence } from '../../learning/types.ts';
import { courseStanding, type LessonProgress } from '../../learning/progress.ts';
import { badges, currentLevel, levelProgress, longestStreak, type Badge } from '../../learning/standing.ts';

const WRITTEN = new Set(['explanation', 'analysis', 'critique', 'research-paper']);

export function Standing({ ledger, progress }: { ledger: Evidence[]; progress: LessonProgress[] }) {
  const days = useCollection<DayRecord>('daily');
  const s = useMemo(() => {
    const examined = (id: string) => { const c = courseById(id); return !!c && c.status === 'open' && courseStanding(c, progress, ledger).state === 'examined'; };
    const isOpen = (id: string) => courseById(id)?.status === 'open';
    const level = currentLevel(LEVELS, isOpen, examined);
    const list = badges({
      lessonsCompleted: progress.filter((p) => p.completedAt).length,
      examsSat: new Set(ledger.filter((e) => e.examId).map((e) => e.examId!.split(':')[1])).size,
      labArtefacts: ledger.filter((e) => e.kind === 'lab-artefact').length,
      writtenWork: ledger.filter((e) => WRITTEN.has(e.kind)).length,
      longestStreak: longestStreak(days),
      levelsComplete: LEVELS.filter((l) => Object.values(l.courses).flat().every(examined)).map((l) => l.id),
    }, Object.fromEntries(LEVELS.map((l) => [l.id, l.title])));
    return { level, p: levelProgress(level, isOpen, examined), list };
  }, [ledger, progress, days]);
  const earned = s.list.filter((b) => b.earned).length;
  const nextBadge = s.list.find((b) => !b.earned);

  return (
    <section className="ins-sec full ins-standing" aria-labelledby="standing-h">
      <header><h2 id="standing-h">Your standing</h2><a href={href('curriculum')}>Learning path</a></header>
      <div className="ins-standing-body">
        <div className="ins-standing-level">
          <div className="label">Level {s.level.id} of {LEVELS.length}</div>
          <div className="ins-standing-title">{s.level.title}</div>
          <p className="small muted">{s.level.goal}</p>
          <div className="path-progress" role="img" aria-label={`${s.p.examined} of ${s.p.total} courses examined; ${s.p.open} open`}>
            <span className="path-track"><i className="o" style={{ width: `${(s.p.open / s.p.total) * 100}%` }} /><i className="e" style={{ width: `${(s.p.examined / s.p.total) * 100}%` }} /></span>
            <span className="small faint">{s.p.examined}/{s.p.total} examined</span>
          </div>
        </div>
        <div>
          <div className="label">Badges · {earned} of {s.list.length}</div>
          {earned ? <ul className="ins-badges">{s.list.filter((b) => b.earned).map((b) => <Chip key={b.id} b={b} />)}</ul> : null}
          {nextBadge ? <p className="small muted ins-badge-next"><span className="label">Next badge</span> {nextBadge.title}: {nextBadge.hint.replace(/\.$/, '').toLowerCase()}.</p> : null}
          <details className="ins-badges-all"><summary className="small">All {s.list.length} badges</summary>
            <ul className="ins-badges">{s.list.map((b) => <Chip key={b.id} b={b} />)}</ul>
          </details>
        </div>
      </div>
    </section>
  );
}

function Chip({ b }: { b: Badge }) {
  return (
    <li data-earned={b.earned || undefined} title={b.earned ? `${b.title} — earned` : b.hint}>
      <span className="ins-badge-mark" aria-hidden="true">{b.earned ? '★' : '☆'}</span>{b.title}<span className="sr-only">{b.earned ? ' — earned' : ` — not yet: ${b.hint}`}</span>
    </li>
  );
}
