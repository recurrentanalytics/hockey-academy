/**
 * The Companion's data: schedule, results and standings from ESPN's public site API.
 * The API is unofficial and undocumented; only the endpoints that allow cross-origin reads are used.
 * Nothing is sent anywhere; the last answer of each request is kept on the device for offline reading.
 */

export type CompanionLeague = 'nhl' | 'pwhl';
export const COMPANION_LEAGUES: { id: CompanionLeague; label: string }[] = [
  { id: 'nhl', label: 'NHL' },
  { id: 'pwhl', label: 'PWHL' },
];

export interface Side { id: string; abbr: string; name: string; score: number | null; winner: boolean }
export interface Game {
  id: string; date: string /* ISO instant */; state: 'pre' | 'in' | 'post'; detail: string;
  home: Side; away: Side; venue: string; broadcasts: string[];
}
export interface StandingRow {
  teamId: string; name: string; abbr: string; group: string;
  gp: number; w: number; l: number; otl: number; pts: number; gf: number; ga: number; streak: string;
}

type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const x = typeof v === 'object' ? (v as J).value ?? (v as J).displayValue : v;
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
};

function side(c: J): Side {
  return { id: String(c.team?.id ?? ''), abbr: c.team?.abbreviation ?? '', name: c.team?.displayName ?? c.team?.name ?? '', score: num(c.score), winner: c.winner === true };
}

/** Games from a scoreboard or a team schedule (`events[]`). Scores are strings in one, objects in the other. */
export function parseGames(json: J): Game[] {
  return ((json?.events ?? []) as J[]).flatMap((e) => {
    const c = e.competitions?.[0]; if (!c) return [];
    const home = (c.competitors ?? []).find((x: J) => x.homeAway === 'home'), away = (c.competitors ?? []).find((x: J) => x.homeAway === 'away');
    if (!home || !away) return [];
    const t = (c.status ?? e.status)?.type ?? {};
    const state = t.state === 'in' || t.state === 'post' ? t.state : 'pre';
    const g: Game = {
      id: String(e.id), date: e.date ?? c.date, state, detail: t.shortDetail ?? t.detail ?? '',
      home: side(home), away: side(away), venue: c.venue?.fullName ?? '',
      broadcasts: ((c.broadcasts ?? []) as J[]).flatMap((b) => b.names ?? (b.media?.shortName ? [b.media.shortName] : [])),
    };
    if (state === 'pre') { g.home.score = null; g.away.score = null; }
    return [g];
  }).sort((a, b) => a.date.localeCompare(b.date));
}

/** Standings rows from `children[].standings.entries[]`; NHL and PWHL name their overtime-loss column differently. */
export function parseStandings(json: J): StandingRow[] {
  const groups: J[] = json?.children?.length ? json.children : json?.standings ? [json] : [];
  return groups.flatMap((g) => ((g.standings?.entries ?? []) as J[]).map((en) => {
    const s = new Map<string, unknown>(((en.stats ?? []) as J[]).map((x) => [x.name, x.value ?? x.displayValue]));
    const n = (...k: string[]) => { for (const x of k) { const v = num(s.get(x)); if (v !== null) return v; } return 0; };
    const st = ((en.stats ?? []) as J[]).find((x) => x.name === 'streak');
    return {
      teamId: String(en.team?.id ?? ''), name: en.team?.displayName ?? '', abbr: en.team?.abbreviation ?? '', group: g.name ?? '',
      gp: n('gamesPlayed'), w: n('wins'), l: n('losses'), otl: n('otLosses', 'OTLosses', 'overtimeLosses'), pts: n('points'),
      gf: n('pointsFor'), ga: n('pointsAgainst'), streak: st?.displayValue ?? '',
    };
  }).sort((a, b) => b.pts - a.pts || a.gp - b.gp));
}

/** The team's last results and next games, relative to `now`. */
export function splitSchedule(games: readonly Game[], now: Date, last = 5, next = 3): { results: Game[]; upcoming: Game[]; live: Game[] } {
  const t = now.toISOString();
  return {
    results: games.filter((g) => g.state === 'post').slice(-last).reverse(),
    live: games.filter((g) => g.state === 'in'),
    upcoming: games.filter((g) => g.state === 'pre' && g.date >= t.slice(0, 10)).slice(0, next),
  };
}

/** From the team's point of view: W, L or OTL (lost after regulation), or null when not final. */
export function outcome(g: Game, teamId: string): 'W' | 'L' | 'OTL' | null {
  if (g.state !== 'post' || g.home.score === null || g.away.score === null) return null;
  const us = g.home.id === teamId ? g.home : g.away, them = g.home.id === teamId ? g.away : g.home;
  if ((us.score ?? 0) > (them.score ?? 0)) return 'W';
  return /OT|SO/.test(g.detail) ? 'OTL' : 'L';
}

const BASE = 'https://site.api.espn.com/apis';
export const urls = {
  scoreboard: (l: CompanionLeague, day?: string) => `${BASE}/site/v2/sports/hockey/${l}/scoreboard${day ? `?dates=${day.replace(/-/g, '')}` : ''}`,
  schedule: (l: CompanionLeague, team: string) => `${BASE}/site/v2/sports/hockey/${l}/teams/${encodeURIComponent(team)}/schedule`,
  standings: (l: CompanionLeague) => `${BASE}/v2/sports/hockey/${l}/standings`,
};

export interface Fetched<T> { data: T; at: string; cached: boolean }
const KEY = (u: string) => `academy:espn:${u}`;

/** Fetch JSON; on failure fall back to the last answer kept on the device, or throw. */
export async function fetchCached<T>(url: string, parse: (j: J) => T, fetcher: typeof fetch = fetch, store: Pick<Storage, 'getItem' | 'setItem'> | undefined = globalThis.localStorage): Promise<Fetched<T>> {
  try {
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 12_000);
    const r = await fetcher(url, { signal: ctl.signal }).finally(() => clearTimeout(timer));
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = await r.json(); const at = new Date().toISOString();
    try { store?.setItem(KEY(url), JSON.stringify({ at, j })); } catch { /* quota */ }
    return { data: parse(j), at, cached: false };
  } catch (e) {
    const raw = store?.getItem(KEY(url));
    if (raw) { const { at, j } = JSON.parse(raw); return { data: parse(j), at, cached: true }; }
    throw e;
  }
}
