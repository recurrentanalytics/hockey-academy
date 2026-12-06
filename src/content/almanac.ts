/**
 * The Almanac: leagues and competitions of the hockey world, generated from `research/verified/almanac_*.json`.
 * Every fact carries the verbatim quote and the page it was read on (research/PROTOCOL.md, "Almanac record").
 * Facts that age (team lists, team counts) carry the season they were read for.
 */

export type SourceKind = 'official' | 'federation' | 'news' | 'encyclopedia' | 'other';
export type Region = 'north-america' | 'europe' | 'asia' | 'oceania' | 'africa' | 'latin-america' | 'international';
export type LeagueKind = 'professional' | 'semi-professional' | 'amateur' | 'junior' | 'college' | 'club-competition' | 'national-team-tournament';

export interface Sourced<T = string> { value: T; quote: string; url: string }
export interface TeamList { count: number | null; season: string; names: string[]; quote: string; url: string }

export interface League {
  id: string;
  status: 'verified' | 'partial' | 'not_found';
  name: string;
  abbr: string;
  countries: string[];
  region: Region;
  sex: 'men' | 'women' | 'mixed';
  kind: LeagueKind;
  tier: number | null;
  active: boolean;
  founded: Sourced | null;
  ended: Sourced | null;
  championship: Sourced | null;
  teams: TeamList | null;
  governingBody: Sourced | null;
  summary: string;
  sources: { url: string; kind: SourceKind }[];
  notes: string;
}

export const REGION_LABEL: Record<Region, string> = {
  'north-america': 'North America', europe: 'Europe', asia: 'Asia', oceania: 'Oceania', africa: 'Africa',
  'latin-america': 'Latin America', international: 'International',
};
export const KIND_LABEL: Record<LeagueKind, string> = {
  professional: 'Professional', 'semi-professional': 'Semi-professional', amateur: 'Amateur', junior: 'Junior',
  college: 'College and university', 'club-competition': 'Club competition', 'national-team-tournament': 'National-team tournament',
};
export const SOURCE_LABEL: Record<SourceKind, string> = {
  official: 'official site', federation: 'federation', news: 'news', encyclopedia: 'encyclopedia', other: 'other',
};

const files = import.meta.glob('../../research/verified/almanac_*.json', { eager: true, import: 'default' }) as Record<string, unknown>;
const all: League[] = Object.values(files).flatMap((d) => (Array.isArray(d) ? (d as League[]) : []));

/** Leagues that may be shown: everything except records whose existence could not be confirmed. */
export const LEAGUES: League[] = all.filter((l) => l.status !== 'not_found').sort((a, b) => a.name.localeCompare(b.name));
export const LEAGUES_NOT_FOUND: League[] = all.filter((l) => l.status === 'not_found');
const byId = new Map(all.map((l) => [l.id, l]));
export const league = (id: string) => byId.get(id);

/** First year as a number, if the founded value starts with one. */
export const foundedYear = (l: League) => { const m = /\d{4}/.exec(l.founded?.value ?? ''); return m ? Number(m[0]) : null; };

/** Problems in almanac records; the content test requires none. */
export function validateAlmanac(list: League[]): string[] {
  const errs: string[] = [];
  const ids = new Set<string>();
  const fact = (l: League, k: string, f: Sourced | null) => {
    if (f === null) return;
    if (!f.value || !f.url) errs.push(`${l.id}.${k}: value and url are required`);
    if (!f.quote) errs.push(`${l.id}.${k}: a verbatim quote is required`);
  };
  for (const l of list) {
    if (!/^[a-z0-9-]+$/.test(l.id)) errs.push(`${l.id}: id must be kebab-case`);
    if (ids.has(l.id)) errs.push(`${l.id}: duplicate id`); ids.add(l.id);
    if (!l.name) errs.push(`${l.id}: name missing`);
    if (!(l.region in REGION_LABEL)) errs.push(`${l.id}: unknown region ${l.region}`);
    if (!(l.kind in KIND_LABEL)) errs.push(`${l.id}: unknown kind ${l.kind}`);
    if (!['men', 'women', 'mixed'].includes(l.sex)) errs.push(`${l.id}: unknown sex ${l.sex}`);
    if (l.status === 'not_found') continue;
    if (!l.sources?.length) errs.push(`${l.id}: no sources`);
    for (const s of l.sources ?? []) if (!(s.kind in SOURCE_LABEL)) errs.push(`${l.id}: unknown source kind ${s.kind}`);
    fact(l, 'founded', l.founded); fact(l, 'ended', l.ended); fact(l, 'championship', l.championship); fact(l, 'governingBody', l.governingBody);
    if (l.teams) {
      if (!l.teams.url) errs.push(`${l.id}.teams: url required`);
      if (!l.teams.season) errs.push(`${l.id}.teams: the season the list was read for is required`);
      if (l.teams.count !== null && l.teams.names.length > l.teams.count) errs.push(`${l.id}.teams: count ${l.teams.count} but ${l.teams.names.length} names`);
    }
    if (!l.active && !l.ended) errs.push(`${l.id}: inactive but no end recorded`);
    if (l.active && l.ended) errs.push(`${l.id}: active but has an end`);
    if (l.status === 'verified' && (!l.founded || !l.championship)) errs.push(`${l.id}: "verified" needs founded and championship; use "partial"`);
  }
  return errs;
}
export const ALMANAC_ALL = all;
