/**
 * CSV in and out, and the importer that turns a table of shots into the workbench's events.
 *
 * parseCsv   RFC-4180 style: quoted fields, doubled quotes, delimiters and line breaks inside quotes; also
 *            tolerates a byte-order mark, CR/LF/CRLF line ends, ragged rows, blank lines, and guesses the
 *            delimiter (comma, semicolon, tab) when not told.
 * toCsv      quotes only what needs quoting, so that parseCsv(toCsv(t)) returns t.
 * importShots   maps user-chosen columns to event fields, converts units, validates, and reports every
 *            problem as a message instead of failing silently or inventing values.
 */
import { angleOffCentre, distanceToGoal, feetToMetres, getRink } from '../../../rink/geometry.ts';
import type { Standard } from '../../../rink/rulebook.ts';
import type { ShotEvent, ShotResult, TeamInfo } from './types.ts';

/* ---------- parsing ---------- */

export interface CsvTable { header: string[]; rows: string[][]; delimiter: string; warnings: string[] }
export type Delimiter = ',' | ';' | '\t';

/** Guess the delimiter from the first non-empty line: the candidate that occurs most often outside quotes. */
export function detectDelimiter(text: string): Delimiter {
  const line = text.replace(/^﻿/, '').split(/\r\n|\n|\r/).find((l) => l.trim().length > 0) ?? '';
  const count: Record<Delimiter, number> = { ',': 0, ';': 0, '\t': 0 };
  let quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    else if (!quoted && (ch === ',' || ch === ';' || ch === '\t')) count[ch]++;
  }
  return (Object.entries(count) as [Delimiter, number][]).sort((a, b) => b[1] - a[1])[0][1] > 0
    ? (Object.entries(count) as [Delimiter, number][]).sort((a, b) => b[1] - a[1])[0][0] : ',';
}

export function parseCsv(input: string, options: { delimiter?: Delimiter | 'auto'; header?: boolean } = {}): CsvTable {
  const text = input.replace(/^﻿/, '');
  const delimiter = !options.delimiter || options.delimiter === 'auto' ? detectDelimiter(text) : options.delimiter;
  const warnings: string[] = [];
  const records: string[][] = [];
  let field = '', record: string[] = [], quoted = false, wasQuoted = false, i = 0;
  const endField = () => { record.push(wasQuoted ? field : field.trim()); field = ''; wasQuoted = false; };
  const endRecord = () => { endField(); if (record.length > 1 || record[0] !== '') records.push(record); record = []; };
  while (i < text.length) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i += 2; continue; } quoted = false; i++; continue; }
      field += ch; i++; continue;
    }
    if (ch === '"' && field.trim() === '') { quoted = true; wasQuoted = true; field = ''; i++; continue; }
    if (ch === delimiter) { endField(); i++; continue; }
    if (ch === '\r') { endRecord(); i += text[i + 1] === '\n' ? 2 : 1; continue; }
    if (ch === '\n') { endRecord(); i++; continue; }
    field += ch; i++;
  }
  if (quoted) warnings.push('A quoted field was never closed; the rest of the file was read as one field.');
  if (field !== '' || record.length > 0 || wasQuoted) endRecord();

  if (records.length === 0) return { header: [], rows: [], delimiter, warnings: [...warnings, 'The file is empty.'] };
  let header: string[];
  let rows: string[][];
  if (options.header === false) { header = records[0].map((_, k) => `column ${k + 1}`); rows = records; }
  else { header = records[0]; rows = records.slice(1); }

  // unique, non-empty header names
  const seen = new Map<string, number>();
  header = header.map((h, k) => {
    let name = h === '' ? `column ${k + 1}` : h;
    const c = seen.get(name) ?? 0;
    seen.set(name, c + 1);
    if (c > 0) { warnings.push(`Duplicate column name "${name}" renamed to "${name} (${c + 1})".`); name = `${name} (${c + 1})`; }
    return name;
  });
  const short: number[] = [], long: number[] = [];
  rows = rows.map((r, k) => {
    if (r.length < header.length) { short.push(k + 2); return [...r, ...new Array<string>(header.length - r.length).fill('')]; }
    if (r.length > header.length) { long.push(k + 2); return r.slice(0, header.length); }
    return r;
  });
  const lines = (list: number[]) => `${list.slice(0, 5).join(', ')}${list.length > 5 ? ' …' : ''}`;
  if (short.length) warnings.push(`${short.length} row(s) had fewer fields than the header and were padded with blanks (lines ${lines(short)}).`);
  if (long.length) warnings.push(`${long.length} row(s) had more fields than the header; the extra fields were dropped (lines ${lines(long)}).`);
  return { header, rows, delimiter, warnings };
}

/* ---------- serialising ---------- */

export type Cell = string | number | boolean | null | undefined;

export function csvCell(v: Cell, delimiter: string = ','): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
  if (typeof v === 'boolean') return v ? '1' : '0';
  const needsQuotes = v.includes('"') || v.includes(delimiter) || v.includes('\n') || v.includes('\r') || v !== v.trim();
  return needsQuotes ? `"${v.replace(/"/g, '""')}"` : v;
}
export function toCsv(header: readonly string[], rows: readonly (readonly Cell[])[], delimiter: Delimiter = ','): string {
  const out = [header.map((h) => csvCell(h, delimiter)).join(delimiter)];
  for (const r of rows) out.push(r.map((v) => csvCell(v, delimiter)).join(delimiter));
  return out.join('\n') + '\n';
}

/* ---------- reading values ---------- */

/** A number from text. Accepts a decimal comma ("12,5") and surrounding blanks; NaN for anything else. */
export function parseNumber(s: string): number {
  const t = s.trim();
  if (t === '') return NaN;
  const normal = /^[-+]?\d+,\d+$/.test(t) ? t.replace(',', '.') : t;
  return /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(normal) ? Number(normal) : NaN;
}
const TRUE = new Set(['1', 'true', 't', 'yes', 'y', 'x']), FALSE = new Set(['0', 'false', 'f', 'no', 'n', '']);
export function parseFlag(s: string): boolean | null {
  const t = s.trim().toLowerCase();
  return TRUE.has(t) ? true : FALSE.has(t) ? false : null;
}
/** Seconds from "754", "754.5" or "12:34" (minutes:seconds). NaN otherwise. */
export function parseClock(s: string): number {
  const m = /^(\d+):(\d{1,2}(?:\.\d+)?)$/.exec(s.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : parseNumber(s);
}
/** A result word in any of the usual spellings → the workbench's four results; null if not recognised. */
export function parseResult(s: string): ShotResult | null {
  const t = s.trim().toLowerCase().replace(/[\s_]+/g, '-');
  if (['goal', 'g', 'goals'].includes(t)) return 'goal';
  if (['saved', 'save', 'shot', 'sog', 'shot-on-goal', 'on-goal', 's'].includes(t)) return 'saved';
  if (['missed', 'miss', 'missed-shot', 'wide', 'm'].includes(t)) return 'missed';
  if (['blocked', 'block', 'blocked-shot', 'b'].includes(t)) return 'blocked';
  return null;
}

/* ---------- the shot importer ---------- */

export const SHOT_FIELDS = ['x', 'y', 'result', 'goal', 'team', 'opponent', 'game', 'period', 'time', 'type', 'rebound', 'rush', 'home', 'strength'] as const;
export type ShotField = (typeof SHOT_FIELDS)[number];
export type ShotMapping = Partial<Record<ShotField, string>>;

export const FIELD_HELP: Record<ShotField, { label: string; required: boolean; help: string }> = {
  x: { label: 'x', required: true, help: 'along the rink, origin at centre ice' },
  y: { label: 'y', required: true, help: 'across the rink, origin at centre ice' },
  result: { label: 'Result', required: false, help: 'goal / saved / missed / blocked (many spellings accepted)' },
  goal: { label: 'Goal flag', required: false, help: '1/0, true/false, yes/no — use when there is no result column' },
  team: { label: 'Shooting team', required: false, help: 'name or code' },
  opponent: { label: 'Defending team', required: false, help: 'name or code' },
  game: { label: 'Game id', required: false, help: 'any identifier; needed for a train/test split by game' },
  period: { label: 'Period', required: false, help: 'integer' },
  time: { label: 'Time', required: false, help: 'seconds, or mm:ss' },
  type: { label: 'Shot type', required: false, help: 'any labels' },
  rebound: { label: 'Rebound flag', required: false, help: '1/0, true/false' },
  rush: { label: 'Rush flag', required: false, help: '1/0, true/false' },
  home: { label: 'Home flag', required: false, help: '1/0, true/false' },
  strength: { label: 'Strength', required: false, help: 'e.g. 5v5' },
};

const SYNONYMS: Record<ShotField, string[]> = {
  x: ['x', 'xm', 'xcoord', 'xcoordinate', 'coordsx', 'xc', 'xft', 'arenaadjustedxcord', 'xcord'],
  y: ['y', 'ym', 'ycoord', 'ycoordinate', 'coordsy', 'yc', 'yft', 'arenaadjustedycord', 'ycord'],
  result: ['result', 'event', 'eventtype', 'outcome', 'shotresult', 'type_event'],
  goal: ['goal', 'isgoal', 'goals', 'scored'],
  team: ['team', 'shootingteam', 'teamcode', 'eventteam', 'teamfor', 'shooterteam'],
  opponent: ['opponent', 'opp', 'defendingteam', 'teamagainst', 'against'],
  game: ['game', 'gameid', 'gamepk', 'match', 'matchid'],
  period: ['period', 'per'],
  time: ['time', 'times', 'seconds', 'gameseconds', 'timeseconds', 'clock', 'timeingame'],
  type: ['type', 'shottype', 'secondarytype'],
  rebound: ['rebound', 'isrebound', 'shotrebound'],
  rush: ['rush', 'isrush', 'shotrush'],
  home: ['home', 'ishome', 'ishometeam'],
  strength: ['strength', 'situation', 'manpower', 'strengthstate'],
};
const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** A first guess at which column is which, from the column names. The user confirms or corrects it. */
export function suggestMapping(header: readonly string[]): ShotMapping {
  const out: ShotMapping = {};
  const used = new Set<string>();
  for (const field of SHOT_FIELDS) {
    for (const syn of SYNONYMS[field]) {
      const hit = header.find((h) => !used.has(h) && squash(h) === syn);
      if (hit) { out[field] = hit; used.add(hit); break; }
    }
  }
  return out;
}

export interface ImportOptions {
  /** unit of the x and y columns */
  units: 'm' | 'ft';
  standard: Standard;
  /** reflect shots recorded at x < 0 through centre ice, so that every shooter attacks the +x goal */
  mirror: boolean;
}
export interface ImportMessage { level: 'error' | 'warning' | 'info'; text: string }
export interface ImportResult {
  ok: boolean;
  events: ShotEvent[];
  teams: TeamInfo[];
  messages: ImportMessage[];
  rowsRead: number;
  rowsKept: number;
}

const PSEUDO_GAME_ROWS = 100;

export function importShots(table: CsvTable, mapping: ShotMapping, options: ImportOptions): ImportResult {
  const messages: ImportMessage[] = table.warnings.map((text) => ({ level: 'warning' as const, text }));
  const fail = (text: string): ImportResult => ({ ok: false, events: [], teams: [], messages: [...messages, { level: 'error', text }], rowsRead: table.rows.length, rowsKept: 0 });
  const col = (f: ShotField) => (mapping[f] ? table.header.indexOf(mapping[f]!) : -1);
  for (const f of SHOT_FIELDS) if (mapping[f] && col(f) < 0) return fail(`The column "${mapping[f]}" chosen for ${FIELD_HELP[f].label} is not in the file.`);
  const cx = col('x'), cy = col('y'), cres = col('result'), cgoal = col('goal');
  if (cx < 0 || cy < 0) return fail('Choose the columns that hold the x and y coordinates.');
  if (cres < 0 && cgoal < 0) return fail('Choose either a result column or a goal-flag column: without one of them no shot can be scored.');
  if (table.rows.length === 0) return fail('The file has a header but no rows.');

  const g = getRink(options.standard);
  const k = options.units === 'ft' ? feetToMetres(1) : 1;
  const lines = (list: number[]) => `line${list.length > 1 ? 's' : ''} ${list.slice(0, 5).join(', ')}${list.length > 5 ? ' …' : ''}`;
  const cteam = col('team'), copp = col('opponent'), cgame = col('game'), cper = col('period'), ctime = col('time');
  const ctype = col('type'), creb = col('rebound'), crush = col('rush'), chome = col('home'), cstr = col('strength');

  const teamIndex = new Map<string, number>();
  const teamOf = (name: string) => { let i = teamIndex.get(name); if (i === undefined) { i = teamIndex.size; teamIndex.set(name, i); } return i; };
  const gameIndex = new Map<string, number>();
  const badXY: number[] = [], badResult: number[] = [], badFlag: number[] = [], outside: number[] = [], sameTeam: number[] = [];
  let mirrored = 0;
  interface Draft extends ShotEvent { line: number; oppKnown: boolean }
  const drafts: Draft[] = [];

  table.rows.forEach((row, r) => {
    const line = r + 2; // 1-based, after the header line
    const x0 = parseNumber(row[cx]), y0 = parseNumber(row[cy]);
    if (!Number.isFinite(x0) || !Number.isFinite(y0)) { badXY.push(line); return; }
    let result: ShotResult | null = cres >= 0 ? parseResult(row[cres]) : null;
    if (cgoal >= 0) {
      const flag = parseFlag(row[cgoal]);
      if (flag === true) result = 'goal';
      else if (flag === false && result === null && cres < 0) result = 'saved';
      else if (flag === null && cres < 0) { badFlag.push(line); return; }
    }
    if (result === null) { badResult.push(line); return; }
    let x = x0 * k, y = y0 * k;
    if (options.mirror && x < 0) { x = -x; y = -y; mirrored++; }
    if (Math.abs(x) > g.halfLength + 0.5 || Math.abs(y) > g.halfWidth + 0.5) outside.push(line);
    const team = teamOf(cteam >= 0 && row[cteam] !== '' ? row[cteam] : 'All shots');
    const oppKnown = copp >= 0 && row[copp] !== '';
    const opp = oppKnown ? teamOf(row[copp]) : -1;
    if (oppKnown && opp === team) { sameTeam.push(line); return; }
    const gameKey = cgame >= 0 ? row[cgame] : `rows ${Math.floor(drafts.length / PSEUDO_GAME_ROWS) + 1}`;
    let game = gameIndex.get(gameKey);
    if (game === undefined) { const asNumber = cgame >= 0 ? parseNumber(gameKey) : NaN; game = Number.isInteger(asNumber) && asNumber > 0 && ![...gameIndex.values()].includes(asNumber) ? asNumber : -(gameIndex.size + 1); gameIndex.set(gameKey, game); }
    const t = ctime >= 0 ? parseClock(row[ctime]) : NaN;
    const period = cper >= 0 ? parseNumber(row[cper]) : NaN;
    drafts.push({
      line, oppKnown, game, period: Number.isFinite(period) ? period : Number.isFinite(t) ? Math.min(3, Math.floor(t / 1200) + 1) : 1,
      t: Number.isFinite(t) ? t : 0, team, opp, home: chome >= 0 ? parseFlag(row[chome]) === true : false,
      x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100,
      type: ctype >= 0 && row[ctype] !== '' ? row[ctype].toLowerCase() : 'unknown',
      rebound: creb >= 0 ? parseFlag(row[creb]) === true : false, rush: crush >= 0 ? parseFlag(row[crush]) === true : false,
      result, strength: cstr >= 0 && row[cstr] !== '' ? row[cstr] : 'unknown',
    });
  });

  // game ids that were not positive integers get fresh ids after the largest real one
  const maxReal = Math.max(0, ...[...gameIndex.values()].filter((v) => v > 0));
  const remap = new Map<number, number>();
  for (const v of gameIndex.values()) if (v < 0) remap.set(v, maxReal - v);
  for (const d of drafts) if (d.game < 0) d.game = remap.get(d.game)!;

  // opponents: taken from the file, else inferred when a game has exactly two teams, else a pooled pseudo-team
  let inferred = 0, pooled = 0;
  if (drafts.some((d) => !d.oppKnown)) {
    const teamsInGame = new Map<number, Set<number>>();
    for (const d of drafts) { if (!teamsInGame.has(d.game)) teamsInGame.set(d.game, new Set()); teamsInGame.get(d.game)!.add(d.team); if (d.oppKnown) teamsInGame.get(d.game)!.add(d.opp); }
    let pool = -1;
    for (const d of drafts) {
      if (d.oppKnown) continue;
      const set = teamsInGame.get(d.game)!;
      if (cgame >= 0 && set.size === 2) { d.opp = [...set].find((t) => t !== d.team)!; inferred++; }
      else { if (pool < 0) pool = teamOf('Opponents (not recorded)'); d.opp = pool; pooled++; }
    }
  }

  if (badXY.length) messages.push({ level: 'warning', text: `${badXY.length} row(s) skipped: x or y is not a number (${lines(badXY)}).` });
  if (badResult.length) messages.push({ level: 'warning', text: `${badResult.length} row(s) skipped: the result was not recognised as goal, saved, missed or blocked (${lines(badResult)}).` });
  if (badFlag.length) messages.push({ level: 'warning', text: `${badFlag.length} row(s) skipped: the goal flag is neither true nor false (${lines(badFlag)}).` });
  if (sameTeam.length) messages.push({ level: 'warning', text: `${sameTeam.length} row(s) skipped: shooting and defending team are the same (${lines(sameTeam)}).` });
  if (drafts.length === 0) return fail('No usable rows: every row was skipped. Check the column mapping.');

  if (outside.length) {
    const share = outside.length / drafts.length;
    const hint = options.units === 'm' && share > 0.2 ? ' Many coordinates are larger than a rink measured in metres — the file is probably in feet.'
      : options.units === 'ft' && share > 0.2 ? ' Check that the origin of the coordinates is centre ice.' : '';
    messages.push({ level: 'warning', text: `${outside.length} shot(s) lie outside the ${options.standard} rink (${g.halfLength.toFixed(1)} × ${g.halfWidth.toFixed(1)} m half-dimensions) after conversion (${lines(outside)}).${hint}` });
  }
  if (cres < 0) messages.push({ level: 'warning', text: 'Only a goal flag was given: every non-goal is treated as a saved shot on goal, so Corsi, Fenwick and shots on goal are all the same count in this dataset.' });
  if (cgame < 0) messages.push({ level: 'warning', text: `No game column: rows were grouped into blocks of ${PSEUDO_GAME_ROWS} to make a train/test split possible. Standings and "games played" are not meaningful.` });
  if (cteam < 0) messages.push({ level: 'warning', text: 'No team column: all shots are attributed to one team, so team statistics are not meaningful.' });
  if (inferred) messages.push({ level: 'info', text: `The defending team was inferred for ${inferred} shot(s) from the two teams appearing in each game.` });
  if (pooled) messages.push({ level: 'warning', text: `The defending team is unknown for ${pooled} shot(s); they are booked against a pooled "Opponents (not recorded)" entry, so shares (CF%, GF% …) are not meaningful.` });
  if (mirrored) messages.push({ level: 'info', text: `${mirrored} shot(s) recorded at x < 0 were reflected through centre ice so that every shooter attacks the +x goal.` });
  const behind = drafts.filter((d) => d.x > g.goalLineX).length;
  if (behind) messages.push({ level: 'info', text: `${behind} shot(s) were taken from behind the goal line (angle above 90°).` });
  if (options.units === 'ft') messages.push({ level: 'info', text: 'Coordinates converted from feet to metres (1 ft = 0.3048 m).' });
  messages.push({ level: 'info', text: `${drafts.length} of ${table.rows.length} rows imported; ${drafts.filter((d) => d.result === 'goal').length} goals; ${teamIndex.size} team(s); ${new Set(drafts.map((d) => d.game)).size} game(s).` });

  // team list in alphabetical order with stable codes
  const names = [...teamIndex.keys()];
  const order = names.map((_, i) => i).sort((a, b) => names[a].localeCompare(names[b]));
  const newIndex = new Map(order.map((old, i) => [old, i]));
  const codes = new Set<string>();
  const teams: TeamInfo[] = order.map((old, id) => {
    const base = (names[old].replace(/[^A-Za-z0-9]/g, '').slice(0, 3) || 'T').toUpperCase();
    let code = base, n = 2;
    while (codes.has(code)) code = `${base}${n++}`;
    codes.add(code);
    return { id, code, name: names[old] };
  });
  const events: ShotEvent[] = drafts
    .map(({ line: _line, oppKnown: _k, ...e }) => ({ ...e, team: newIndex.get(e.team)!, opp: newIndex.get(e.opp)! }))
    .sort((a, b) => a.game - b.game || a.t - b.t);
  return { ok: true, events, teams, messages, rowsRead: table.rows.length, rowsKept: events.length };
}

/* ---------- exporting events ---------- */

export const EVENT_COLUMNS = ['game', 'period', 'time_s', 'team', 'opponent', 'home', 'x_m', 'y_m', 'distance_m', 'angle_deg', 'type', 'rebound', 'rush', 'result', 'strength'] as const;
export const TRUTH_COLUMNS = ['p_true', 'hidden_pass'] as const;

/** One row per event; distance and angle are derived from x, y so the student can check them by hand. */
export function eventRow(e: ShotEvent, teams: readonly TeamInfo[], standard: Standard, withTruth = false): Cell[] {
  const g = getRink(standard);
  const row: Cell[] = [
    e.game, e.period, e.t, teams[e.team]?.code ?? String(e.team), teams[e.opp]?.code ?? String(e.opp), e.home, e.x, e.y,
    Math.round(distanceToGoal(g, e, 1) * 100) / 100, Math.round(angleOffCentre(g, e, 1) * 10) / 10,
    e.type, e.rebound, e.rush, e.result, e.strength,
  ];
  if (withTruth) row.push(e.pTrue !== undefined ? Math.round(e.pTrue * 1e5) / 1e5 : '', e.xpass === undefined ? '' : e.xpass);
  return row;
}
export function eventsToCsv(events: readonly ShotEvent[], teams: readonly TeamInfo[], standard: Standard, withTruth = false): string {
  const header = withTruth ? [...EVENT_COLUMNS, ...TRUTH_COLUMNS] : [...EVENT_COLUMNS];
  return toCsv(header, events.map((e) => eventRow(e, teams, standard, withTruth)));
}
