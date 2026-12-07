/**
 * The daily training: about ten minutes, the same three steps every day — recall the cards that are due,
 * watch one play, read one concept. The play and the concept are chosen from the date, so a day keeps its
 * choice however often the page is opened. Pure; the page keeps one record per day in the `daily` collection.
 */
export interface DayRecord {
  /** the day, YYYY-MM-DD */
  id: string;
  recall?: boolean;
  play?: boolean;
  concept?: boolean;
}

export type Step = 'recall' | 'play' | 'concept';
export const STEPS: Step[] = ['recall', 'play', 'concept'];
export const STEP_MINUTES: Record<Step, number> = { recall: 5, play: 2, concept: 3 };

/** A small, stable hash of a string (FNV-1a), so the choice of the day does not depend on the device. */
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

/** The item of the day from a list; the salt keeps two lists from moving in step. */
export function ofTheDay<T>(items: readonly T[], day: string, salt: string): T | undefined {
  return items.length ? items[hash(`${salt}:${day}`) % items.length] : undefined;
}

/**
 * Concepts to draw the concept of the day from: those of the lessons already read, so the training repeats what
 * was met, not what is still ahead; before the first lesson, those of the first course.
 */
export function conceptPool(lessonsRead: readonly { concepts: readonly string[] }[], firstCourse: readonly string[], known: (id: string) => boolean): string[] {
  const read = [...new Set(lessonsRead.flatMap((l) => l.concepts))].filter(known);
  return read.length ? read.sort() : [...new Set(firstCourse)].filter(known).sort();
}

export const isComplete = (d: DayRecord | undefined): boolean => !!d && STEPS.every((s) => d[s]);

/** Days in a row with the training complete, counting back from today — or from yesterday while today is still open. */
export function streak(days: readonly DayRecord[], today: string): number {
  const done = new Set(days.filter(isComplete).map((d) => d.id));
  const back = (day: string) => new Date(Date.parse(day + 'T00:00:00Z') - 86_400_000).toISOString().slice(0, 10);
  let d = done.has(today) ? today : back(today), n = 0;
  while (done.has(d)) { n++; d = back(d); }
  return n;
}
