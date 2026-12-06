/**
 * Summaries of the student's own markers: counts, shares and gaps. Descriptive only.
 *
 * A share computed from fewer than MIN_N observations is not reported as a rate (rate = null, lowN = true);
 * the count and n are always given so the reader can see how little there is.
 */
import { categoryOf, ENTRY_TYPES, type Category, type EntryType } from './categories.ts';
import type { Marker, Team, VideoProject } from './project.ts';

/** Below this many observations a percentage is suppressed. */
export const MIN_N = 10;
export const NO_OUTCOME = '(not recorded)';

export interface Share {
  key: string;
  count: number;
  n: number;
  /** count / n, or null when n < MIN_N */
  rate: number | null;
  lowN: boolean;
}

export function share(key: string, count: number, n: number): Share {
  const lowN = n < MIN_N;
  return { key, count, n, rate: lowN || n === 0 ? null : count / n, lowN };
}

/** Shares of each outcome among the given markers. Vocabulary first (in its order), then anything else used, then "not recorded". */
export function outcomeShares(markers: readonly Marker[], vocabulary: readonly string[]): Share[] {
  const counts = new Map<string, number>();
  for (const v of vocabulary) counts.set(v, 0);
  let none = 0;
  for (const m of markers) {
    if (m.outcome) counts.set(m.outcome, (counts.get(m.outcome) ?? 0) + 1); else none++;
  }
  const out = [...counts].map(([key, count]) => share(key, count, markers.length));
  if (none > 0) out.push(share(NO_OUTCOME, none, markers.length));
  return out;
}

export interface CategoryCount {
  category: Category;
  count: number;
  teamA: number;
  teamB: number;
  noTeam: number;
  withPosition: number;
  outcomes: Share[];
}

export interface Summary {
  total: number;
  teams: { A: number; B: number; none: number };
  /** every project category (zero counts included), then categories found only on markers */
  byCategory: CategoryCount[];
}

export function filterMarkers(markers: readonly Marker[], f: { category?: string; team?: Team | 'none'; text?: string }): Marker[] {
  const q = f.text?.trim().toLowerCase();
  return markers.filter((m) =>
    (!f.category || m.category === f.category) &&
    (!f.team || (f.team === 'none' ? !m.team : m.team === f.team)) &&
    (!q || `${m.note} ${m.player ?? ''} ${m.outcome ?? ''}`.toLowerCase().includes(q)));
}

export function summarise(project: VideoProject, team?: Team): Summary {
  const markers = team ? project.markers.filter((m) => m.team === team) : project.markers;
  const ids = [...project.categories.map((c) => c.id)];
  for (const m of markers) if (!ids.includes(m.category)) ids.push(m.category);
  const byCategory = ids.map((id): CategoryCount => {
    const category = categoryOf(project.categories, id);
    const own = markers.filter((m) => m.category === id);
    return {
      category,
      count: own.length,
      teamA: own.filter((m) => m.team === 'A').length,
      teamB: own.filter((m) => m.team === 'B').length,
      noTeam: own.filter((m) => !m.team).length,
      withPosition: own.filter((m) => m.pos).length,
      outcomes: outcomeShares(own, category.outcomes),
    };
  });
  return {
    total: markers.length,
    teams: { A: markers.filter((m) => m.team === 'A').length, B: markers.filter((m) => m.team === 'B').length, none: markers.filter((m) => !m.team).length },
    byCategory,
  };
}

export interface EntryRow {
  type: EntryType | 'all';
  label: string;
  n: number;
  lowN: boolean;
  /** this type's share of all entries */
  ofEntries: Share;
  outcomes: Share[];
}
export interface EntrySummary {
  /** the outcome columns, shared by every row */
  outcomeKeys: string[];
  rows: EntryRow[];
  total: EntryRow;
}

/** Zone entries by type (carried / dumped / passed) with outcome shares. Optionally for one team. */
export function entrySummary(project: VideoProject, team?: Team): EntrySummary {
  const entryCats = project.categories.filter((c) => c.entry);
  const typeOf = new Map(entryCats.map((c) => [c.id, c.entry as EntryType]));
  const entries = project.markers.filter((m) => typeOf.has(m.category) && (!team || m.team === team));
  const vocabulary: string[] = [];
  for (const c of entryCats) for (const o of c.outcomes) if (!vocabulary.includes(o)) vocabulary.push(o);
  for (const m of entries) if (m.outcome && !vocabulary.includes(m.outcome)) vocabulary.push(m.outcome);
  const anyUnrecorded = entries.some((m) => !m.outcome);
  const outcomeKeys = anyUnrecorded ? [...vocabulary, NO_OUTCOME] : vocabulary;
  const row = (type: EntryType | 'all', label: string, own: Marker[]): EntryRow => {
    const shares = outcomeShares(own, vocabulary);
    return {
      type, label, n: own.length, lowN: own.length < MIN_N,
      ofEntries: share(type, own.length, entries.length),
      outcomes: outcomeKeys.map((k) => shares.find((s) => s.key === k) ?? share(k, 0, own.length)),
    };
  };
  const rows = ENTRY_TYPES
    .filter((t) => entryCats.some((c) => c.entry === t))
    .map((t) => row(t, t[0].toUpperCase() + t.slice(1), entries.filter((m) => typeOf.get(m.category) === t)));
  return { outcomeKeys, rows, total: row('all', 'All entries', entries) };
}

export interface GapStats {
  /** number of events considered */
  events: number;
  /** number of gaps (events − 1) */
  n: number;
  mean: number | null;
  median: number | null;
  min: number | null;
  max: number | null;
  gaps: number[];
}

/** Seconds between consecutive events (video time, so stoppages and cuts in the footage are included). */
export function timeBetween(markers: readonly Marker[]): GapStats {
  const ts = markers.map((m) => m.t).sort((a, b) => a - b);
  const gaps: number[] = [];
  for (let i = 1; i < ts.length; i++) gaps.push(Math.round((ts[i] - ts[i - 1]) * 100) / 100);
  if (gaps.length === 0) return { events: ts.length, n: 0, mean: null, median: null, min: null, max: null, gaps };
  const sorted = [...gaps].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return {
    events: ts.length,
    n: gaps.length,
    mean: gaps.reduce((s, v) => s + v, 0) / gaps.length,
    median: sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2,
    min: sorted[0],
    max: sorted[sorted.length - 1],
    gaps,
  };
}
