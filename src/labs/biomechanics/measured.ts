/** Which verified measurements of the Research Library bear on a model. Pure; the references are passed in. */
import type { Reference } from '../../content/schema.ts';

export interface MeasuredGroup {
  ref: Reference;
  /** topics shared by the reference and the model */
  matched: string[];
  entries: NonNullable<Reference['measured']>;
}

/** References (never `not_found` ones) that share a topic with the model and report at least one measured value. */
export function measuredFor(topics: readonly string[], refs: readonly Reference[]): MeasuredGroup[] {
  const want = new Set(topics);
  const out: MeasuredGroup[] = [];
  for (const ref of refs) {
    if (ref.status === 'not_found') continue;
    const entries = (ref.measured ?? []).filter((m) => m && m.quantity && m.value);
    if (!entries.length) continue;
    const matched = (ref.topics ?? []).filter((t) => want.has(t));
    if (!matched.length) continue;
    out.push({ ref, matched, entries });
  }
  // most specific first: more shared topics, then older work first
  return out.sort((a, b) => b.matched.length - a.matched.length || (a.ref.year ?? 0) - (b.ref.year ?? 0));
}

/** Searches the Library ran that ended without a verifiable measurement (records kept with status `not_found`). */
export function documentedGaps(ids: readonly string[], refs: readonly Reference[]): string[] {
  return ids.filter((id) => refs.some((r) => r.id === id && r.status === 'not_found'));
}
