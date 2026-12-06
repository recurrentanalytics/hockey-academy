/**
 * Reader for Stathletes Big Data Cup event files that the student has downloaded.
 *
 * Nothing is bundled: the files stay on the student's computer and are read in the browser.
 * Layouts handled (header rows checked against the public files):
 *   'bdc-2021'      — Big-Data-Cup-2021 hackathon_nwhl.csv / hackathon_womens.csv and Big-Data-Cup-2024
 *                     BDC_2024_Womens_Data.csv: "Home Team", "Away Team", "Clock" (mm:ss remaining),
 *                     "Team", "Event", "X Coordinate" … "Detail 1…4".
 *   'bdc-oly-2022'  — pxp_womens_oly_2022_v2.csv: team_name / opp_team_name, clock_seconds, situation_type,
 *                     event_successful, event_type, event_detail_1…3.
 * Not handled: the 2025 and 2026 releases (camera-perspective coordinates from −100 to 100).
 *
 * Coordinates: x from 0 to 200 ft, y from 0 to 85 ft, "always from the perspective of the eventing team"
 * (2021 README), i.e. the eventing team attacks the goal at x = 200. We move the origin to centre ice and
 * convert to metres, so the result is already normalised the way the workbench stores shots.
 *
 * Readings that are the Academy's and not documented in the 2021 README are reported as messages:
 *   - in the 2022 layout a Shot with event_successful = "t" is read as a goal (the file has no Goal event);
 *   - a period's length is taken as 20 min for periods 1–3 and as the largest clock seen for later periods.
 */
import { feetToMetres } from '../../../rink/geometry.ts';
import { parseClock, parseFlag, parseNumber, type CsvTable, type ImportMessage, type ImportResult } from './csv.ts';
import type { ShotEvent, ShotResult, TeamInfo } from './types.ts';

export type BdcLayout = 'bdc-2021' | 'bdc-oly-2022';

export interface BdcEvent {
  game: string;
  period: number;
  /** seconds elapsed in the game */
  t: number;
  team: string;
  opp: string;
  home: boolean;
  event: string;
  /** feet, eventing team's perspective: 0 … 200 along, 0 … 85 across */
  x: number; y: number;
  x2: number; y2: number;
  /** shot type, entry type, pass type … (Detail 1, or event_type in 2022) */
  detail: string;
  /** shot destination (Detail 2, or event_detail_1 in 2022) */
  destination: string;
  /** null when the layout does not say */
  success: boolean | null;
  /** skaters of the eventing team v skaters of the opponent, e.g. "5v4"; "" if unknown */
  strength: string;
}

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function detectBdc(header: readonly string[]): BdcLayout | null {
  const h = new Set(header.map(squash));
  if (['hometeam', 'awayteam', 'team', 'event', 'xcoordinate', 'ycoordinate', 'detail1', 'detail2'].every((k) => h.has(k))) return 'bdc-2021';
  if (['teamname', 'oppteamname', 'event', 'eventsuccessful', 'xcoord', 'ycoord', 'clockseconds'].every((k) => h.has(k))) return 'bdc-oly-2022';
  return null;
}

export interface BdcRead { ok: boolean; layout: BdcLayout | null; events: BdcEvent[]; messages: ImportMessage[] }

export function readBdc(table: CsvTable): BdcRead {
  const layout = detectBdc(table.header);
  const messages: ImportMessage[] = table.warnings.map((text) => ({ level: 'warning' as const, text }));
  if (!layout) return { ok: false, layout, events: [], messages: [...messages, { level: 'error', text: 'This is not a Big Data Cup event file in a layout the Academy reads (2021/2024 or the 2022 Olympic file).' }] };
  const col = (name: string) => table.header.findIndex((c) => squash(c) === name);
  const get = (row: string[], name: string) => { const i = col(name); return i >= 0 ? (row[i] ?? '').trim() : ''; };
  const raw: (Omit<BdcEvent, 't'> & { clock: number })[] = [];
  let skipped = 0;
  for (const row of table.rows) {
    let e: (Omit<BdcEvent, 't'> & { clock: number }) | null = null;
    if (layout === 'bdc-2021') {
      const home = get(row, 'hometeam'), away = get(row, 'awayteam'), team = get(row, 'team');
      const date = get(row, 'gamedate') || get(row, 'date');
      const isHome = team === home;
      const hs = parseNumber(get(row, 'hometeamskaters')), as = parseNumber(get(row, 'awayteamskaters'));
      const ev = get(row, 'event');
      e = {
        game: `${date} ${home} v ${away}`, period: parseNumber(get(row, 'period')), clock: parseClock(get(row, 'clock')),
        team, opp: isHome ? away : home, home: isHome, event: ev,
        x: parseNumber(get(row, 'xcoordinate')), y: parseNumber(get(row, 'ycoordinate')),
        x2: parseNumber(get(row, 'xcoordinate2')), y2: parseNumber(get(row, 'ycoordinate2')),
        detail: get(row, 'detail1'), destination: get(row, 'detail2'),
        success: ev === 'Incomplete Play' ? false : ev === 'Play' ? true : null,
        strength: Number.isFinite(hs) && Number.isFinite(as) ? (isHome ? `${hs}v${as}` : `${as}v${hs}`) : '',
      };
    } else {
      const team = get(row, 'teamname'), opp = get(row, 'oppteamname'), isHome = get(row, 'venue').toLowerCase() === 'home';
      const home = isHome ? team : opp, away = isHome ? opp : team;
      const sit = /^(\d)\s*on\s*(\d)$/i.exec(get(row, 'situationtype'));
      e = {
        game: `${get(row, 'gamedate')} ${home} v ${away}`, period: parseNumber(get(row, 'period')), clock: parseNumber(get(row, 'clockseconds')),
        team, opp, home: isHome, event: get(row, 'event'),
        x: parseNumber(get(row, 'xcoord')), y: parseNumber(get(row, 'ycoord')),
        x2: parseNumber(get(row, 'xcoord2')), y2: parseNumber(get(row, 'ycoord2')),
        detail: get(row, 'eventtype'), destination: get(row, 'eventdetail1'),
        success: parseFlag(get(row, 'eventsuccessful')),
        strength: sit ? `${sit[1]}v${sit[2]}` : '',
      };
    }
    if (!e.team || !e.event || !Number.isFinite(e.period) || !Number.isFinite(e.clock)) { skipped++; continue; }
    raw.push(e);
  }
  // period lengths: 20 min for 1–3, the largest clock seen for later periods of each game
  const otLen = new Map<string, number>();
  for (const e of raw) if (e.period > 3) otLen.set(`${e.game}|${e.period}`, Math.max(otLen.get(`${e.game}|${e.period}`) ?? 0, e.clock));
  const events: BdcEvent[] = raw.map(({ clock, ...e }) => {
    const before = Math.min(e.period - 1, 3) * 1200 + [...Array(Math.max(0, e.period - 4))].reduce((s, _, k) => s + (otLen.get(`${e.game}|${k + 4}`) ?? 0), 0);
    const len = e.period <= 3 ? 1200 : otLen.get(`${e.game}|${e.period}`) ?? clock;
    return { ...e, t: before + (len - clock) };
  });
  const firstSeen = new Map<string, number>();
  events.forEach((e, i) => { if (!firstSeen.has(e.game)) firstSeen.set(e.game, i); });
  events.sort((a, b) => firstSeen.get(a.game)! - firstSeen.get(b.game)! || a.t - b.t); // stable: file order within a second
  if (skipped) messages.push({ level: 'warning', text: `${skipped} row(s) skipped: team, event, period or clock missing.` });
  if (layout === 'bdc-oly-2022') messages.push({ level: 'info', text: 'Olympic 2022 layout: the file has no Goal event, so a Shot marked event_successful = "t" is read as a goal. That reading is the Academy’s; check it against the scores you know.' });
  if (events.some((e) => e.period > 3)) messages.push({ level: 'info', text: 'Overtime periods are timed from the largest clock value seen in them, because the file does not state their length.' });
  messages.push({ level: 'info', text: `${events.length} events read; ${new Set(events.map((e) => e.game)).size} game(s); ${new Set(events.map((e) => e.team)).size} team(s). Data: Stathletes Big Data Cup — used under the Stathletes Public Data User Agreement (non-profit research).` });
  return { ok: events.length > 0, layout, events, messages };
}

/** Shots and goals → the workbench's shot events (rink metres, origin at centre ice, attacking +x). */
export function bdcShots(read: BdcRead): ImportResult {
  const messages: ImportMessage[] = [];
  const isGoal = (e: BdcEvent) => e.event === 'Goal' || (read.layout === 'bdc-oly-2022' && e.event === 'Shot' && e.success === true);
  const dest = (s: string): ShotResult | null => { const d = squash(s); return d === 'onnet' ? 'saved' : d === 'missed' ? 'missed' : d === 'blocked' ? 'blocked' : null; };
  const names = [...new Set(read.events.flatMap((e) => [e.team, e.opp]))].sort((a, b) => a.localeCompare(b));
  const codes = new Set<string>();
  const teams: TeamInfo[] = names.map((name, id) => {
    const base = (name.replace(/^.*-\s*/, '').replace(/[^A-Za-z0-9]/g, '').slice(0, 3) || 'T').toUpperCase();
    let code = base, n = 2; while (codes.has(code)) code = `${base}${n++}`; codes.add(code);
    return { id, code, name };
  });
  const tIdx = new Map(names.map((n, i) => [n, i]));
  const gIdx = new Map([...new Set(read.events.map((e) => e.game))].map((g, i) => [g, i + 1]));
  const k = feetToMetres(1);
  let unknown = 0;
  const events: ShotEvent[] = [];
  for (const e of read.events) {
    if (e.event !== 'Shot' && e.event !== 'Goal') continue;
    const result: ShotResult | null = isGoal(e) ? 'goal' : dest(e.destination);
    if (!result || !Number.isFinite(e.x) || !Number.isFinite(e.y)) { unknown++; continue; }
    events.push({
      game: gIdx.get(e.game)!, period: e.period, t: Math.round(e.t), team: tIdx.get(e.team)!, opp: tIdx.get(e.opp)!, home: e.home,
      x: Math.round((e.x - 100) * k * 100) / 100, y: Math.round((e.y - 42.5) * k * 100) / 100,
      type: e.detail ? e.detail.toLowerCase() : 'unknown', rebound: false, rush: false, result, strength: e.strength || 'unknown',
    });
  }
  events.sort((a, b) => a.game - b.game || a.t - b.t);
  const ownHalf = events.filter((e) => e.x < 0).length;
  if (ownHalf) messages.push({ level: 'warning', text: `${ownHalf} shot attempt(s) lie in the shooting team’s own half (x < 0 after conversion). They are kept as recorded; they may be long shots, clearances logged as shots, or coordinate errors. Distances to the attacked goal will be large.` });
  if (unknown) messages.push({ level: 'warning', text: `${unknown} shot row(s) skipped: no recognisable destination (On Net / Missed / Blocked) or no coordinates.` });
  messages.push({ level: 'info', text: 'Rebound and rush flags are not in the file and are set to “no”; an xG model fitted here cannot use them.' });
  messages.push({ level: 'info', text: `${events.length} shot attempts, ${events.filter((e) => e.result === 'goal').length} goals.` });
  return { ok: events.length > 0, events, teams, messages, rowsRead: read.events.length, rowsKept: events.length };
}

/* ---------- zone entries and what follows them ---------- */

export interface EntryRow { type: string; entries: number; attempts: number; goals: number; perEntry: number; goalsPerEntry: number }
export interface EntryOptions {
  /** only entries at this strength from the entering team's side, e.g. "5v5"; '' for all */
  strength: string;
  /** count no shot later than this many seconds after the entry */
  maxSeconds: number;
}

/**
 * The Academy's operational definition (not Stathletes', not Tulsky's, though close to Tulsky's "until the
 * puck leaves the zone"): after a Zone Entry by team T, count T's Shot and Goal events in the same game and
 * period until the first of —
 *   an event by T outside the attacking zone (x < 125 ft in T's coordinates),
 *   an event by the opponent outside its defending zone (x ≥ 75 ft in its coordinates), its Dump In/Out or
 *   Zone Entry (the puck is cleared),
 *   a face-off, T's next zone entry, or `maxSeconds`.
 * Opponent events inside its own zone (a recovered dump-in, a won battle) do not end the sequence, so a
 * forecheck after a dump-in is counted. Blue lines at 75 ft from the end boards are the file's 200 × 85 ft
 * frame; a larger international sheet is drawn into the same frame by the data provider.
 * In the 2022 layout only entries marked successful are counted.
 */
export function entryOutcomes(read: BdcRead, opt: EntryOptions): { rows: EntryRow[]; total: EntryRow } {
  const ev = read.events;
  const acc = new Map<string, { entries: number; attempts: number; goals: number }>();
  for (let i = 0; i < ev.length; i++) {
    const e = ev[i];
    if (e.event !== 'Zone Entry') continue;
    if (opt.strength && e.strength !== opt.strength) continue;
    if (read.layout === 'bdc-oly-2022' && e.success === false) continue;
    const type = e.detail || 'unknown';
    const a = acc.get(type) ?? { entries: 0, attempts: 0, goals: 0 };
    a.entries++;
    for (let j = i + 1; j < ev.length; j++) {
      const f = ev[j];
      if (f.game !== e.game || f.period !== e.period || f.t - e.t > opt.maxSeconds) break;
      if (f.event === 'Faceoff Win' || f.event === 'Zone Entry') break;
      if (f.team !== e.team) {
        if (f.event === 'Penalty Taken') continue;
        if (f.event === 'Dump In/Out' || (Number.isFinite(f.x) && f.x >= 75)) break;
        continue;
      }
      if (Number.isFinite(f.x) && f.x < 125) break;
      if (f.event === 'Shot' || f.event === 'Goal') {
        a.attempts++;
        if (f.event === 'Goal' || (read.layout === 'bdc-oly-2022' && f.success === true)) a.goals++;
      }
    }
    acc.set(type, a);
  }
  const row = (type: string, a: { entries: number; attempts: number; goals: number }): EntryRow =>
    ({ type, ...a, perEntry: a.entries ? a.attempts / a.entries : 0, goalsPerEntry: a.entries ? a.goals / a.entries : 0 });
  const rows = [...acc.entries()].map(([t, a]) => row(t, a)).sort((x, y) => y.entries - x.entries);
  const tot = rows.reduce((s, r) => ({ entries: s.entries + r.entries, attempts: s.attempts + r.attempts, goals: s.goals + r.goals }), { entries: 0, attempts: 0, goals: 0 });
  return { rows, total: row('all', tot) };
}
