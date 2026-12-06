/**
 * Spaced repetition scheduler (an SM-2 variant with four grades).
 * Pure functions on a small state object, so schedules are reproducible and testable.
 */
export type Grade = 0 | 1 | 2 | 3; // again · hard · good · easy
export const GRADE_LABEL: Record<Grade, string> = { 0: 'Again', 1: 'Hard', 2: 'Good', 3: 'Easy' };

export interface ReviewState {
  id: string;        // card id
  reps: number;      // consecutive successful reviews
  lapses: number;
  ease: number;      // multiplier, 1.3 … 3.0
  interval: number;  // days until the next review
  due: string;       // ISO date (yyyy-mm-dd)
  last: string | null;
}

const DAY = 86_400_000;
/** No card is ever scheduled further out than ten years. */
export const MAX_INTERVAL = 3650;
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (day: string, n: number) => isoDay(new Date(Date.parse(day + 'T00:00:00Z') + n * DAY));

export function newCard(id: string, today: string): ReviewState {
  return { id, reps: 0, lapses: 0, ease: 2.5, interval: 0, due: today, last: null };
}

export function review(s: ReviewState, grade: Grade, today: string): ReviewState {
  let { reps, lapses, ease, interval } = s;
  if (grade === 0) {
    reps = 0; lapses += 1; ease = Math.max(1.3, ease - 0.2); interval = 0; // comes back today
  } else {
    ease = Math.min(3.0, Math.max(1.3, ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0)));
    if (reps === 0) interval = grade === 3 ? 3 : 1;
    else if (reps === 1) interval = grade === 1 ? 2 : grade === 3 ? 6 : 4;
    else interval = Math.max(interval + 1, Math.round(interval * (grade === 1 ? 1.2 : ease) * (grade === 3 ? 1.3 : 1)));
    interval = Math.min(interval, MAX_INTERVAL);
    reps += 1;
  }
  return { id: s.id, reps, lapses, ease, interval, due: addDays(today, interval), last: today };
}

export const isDue = (s: ReviewState, today: string) => s.due <= today;

/** Cards to study today: due cards first (oldest due first), then up to `newLimit` unseen cards. */
export function buildQueue(allCardIds: readonly string[], states: readonly ReviewState[], today: string, newLimit = 10): string[] {
  const byId = new Map(states.map((s) => [s.id, s]));
  const due = states.filter((s) => allCardIds.includes(s.id) && isDue(s, today)).sort((a, b) => a.due.localeCompare(b.due)).map((s) => s.id);
  const fresh = allCardIds.filter((id) => !byId.has(id)).slice(0, newLimit);
  return [...due, ...fresh];
}

/** Count of cards due on each of the next `days` days (index 0 = today, including overdue). */
export function forecast(states: readonly ReviewState[], today: string, days = 14): number[] {
  const out = new Array<number>(days).fill(0);
  for (const s of states) {
    const d = Math.max(0, Math.round((Date.parse(s.due) - Date.parse(today)) / DAY));
    if (d < days) out[d]++;
  }
  return out;
}
