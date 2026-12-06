/** The Research Library is generated from `research/verified/*.json`. Nothing else may be cited. */
import type { Reference, RuleFact } from './schema.ts';

const files = import.meta.glob('../../research/verified/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;

const refs: Reference[] = [];
const facts: RuleFact[] = [];
for (const [path, data] of Object.entries(files)) {
  if (!Array.isArray(data)) continue;
  const name = path.split('/').pop()!;
  if (name.startsWith('refs_')) refs.push(...(data as Reference[]));
  else if (name.startsWith('rules_')) facts.push(...(data as RuleFact[]));
}

export const REFERENCES: Reference[] = refs.sort((a, b) => (a.authors?.[0] ?? '').localeCompare(b.authors?.[0] ?? '') || (a.year ?? 0) - (b.year ?? 0));
export const RULE_FACTS: RuleFact[] = facts;
const refById = new Map(REFERENCES.map((r) => [r.id, r]));
const factById = new Map(RULE_FACTS.map((f) => [f.id, f]));

export const reference = (id: string) => refById.get(id);
export const ruleFact = (id: string) => factById.get(id);
/** A work may be cited only if it was verified (possibly with a corrected citation). */
export const citable = (id: string) => { const r = refById.get(id); return !!r && r.status !== 'not_found'; };
export const factUsable = (id: string) => factById.get(id)?.status === 'verified';

export function shortCite(r: Reference): string {
  const fam = (a: string) => a.split(',')[0].trim();
  const a = r.authors ?? [];
  const who = a.length === 0 ? r.title : a.length === 1 ? fam(a[0]) : a.length === 2 ? `${fam(a[0])} & ${fam(a[1])}` : `${fam(a[0])} et al.`;
  return `${who} ${r.year ?? 'n.d.'}`;
}
export function fullCite(r: Reference): string {
  const a = (r.authors ?? []).join('; ');
  const vol = [r.volume, r.issue ? `(${r.issue})` : ''].filter(Boolean).join('');
  return [a ? `${a} (${r.year ?? 'n.d.'}).` : `(${r.year ?? 'n.d.'}).`, `${r.title}.`, [r.venue, vol, r.pages].filter(Boolean).join(', ') + '.']
    .filter((s) => s !== '.').join(' ');
}
export function ruleCite(f: RuleFact): string {
  if (f.kind === 'history') return 'Documented history';
  return `${f.league} ${f.edition}${f.rule ? `, Rule ${f.rule}` : ''}`;
}
