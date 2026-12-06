/**
 * JSON export and import of a whole project. Import trusts nothing: every field is checked and coerced, bad
 * entries are dropped and reported, and the result is rebuilt through the same operations the studio uses.
 */
import { defaultCategories, ENTRY_TYPES, parseList, SHAPES, TONES, type Category, type EntryType, type Shape, type Tone } from './categories.ts';
import {
  checkClipRange, cleanPos, createProject, emptyReport, parseTags, PROJECT_FORMAT, PROJECT_VERSION, REPORT_KEYS, sortPeriods,
  type Clip, type Decision, type FileRef, type Marker, type Period, type Track, type TrackSample, type VideoProject,
} from './project.ts';
import { roundTime, sanitiseFps } from './time.ts';

export function exportProject(project: VideoProject): string {
  return JSON.stringify(project, null, 2) + '\n';
}

export type ImportResult = { ok: true; project: VideoProject; warnings: string[] } | { ok: false; error: string };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, max = 20000): string => (typeof v === 'string' ? v.slice(0, max) : '');
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const team = (v: unknown) => (v === 'A' || v === 'B' ? v : undefined);

/** Read a project from JSON text. `newId` gives the imported project its own id so it never overwrites another. */
export function importProject(text: string, opts: { newId?: string; now?: string } = {}): ImportResult {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return { ok: false, error: 'This is not valid JSON.' }; }
  if (!isObj(raw) || raw.format !== PROJECT_FORMAT) return { ok: false, error: 'This file is not a Hockey Academy video-analysis project.' };
  if (raw.version !== PROJECT_VERSION) return { ok: false, error: `Unsupported project version (${String(raw.version)}); this studio reads version ${PROJECT_VERSION}.` };

  const warnings: string[] = [];
  const dropped = (what: string, n: number) => { if (n > 0) warnings.push(`${n} ${what}${n === 1 ? '' : 's'} could not be read and ${n === 1 ? 'was' : 'were'} left out.`); };
  const base = createProject({ id: opts.newId ?? (str(raw.id, 80) || undefined), title: str(raw.title, 200), now: opts.now });

  let file: FileRef | null = null;
  if (isObj(raw.file) && typeof raw.file.name === 'string' && num(raw.file.size) !== null) {
    file = { name: str(raw.file.name, 300), size: num(raw.file.size) as number, duration: num(raw.file.duration) ?? 0 };
    if (typeof raw.file.type === 'string' && raw.file.type) file.type = str(raw.file.type, 80);
  }

  const categories: Category[] = [];
  for (const c of arr(raw.categories)) {
    if (!isObj(c) || !str(c.id, 60) || !str(c.label, 80) || categories.some((x) => x.id === c.id)) continue;
    const cat: Category = {
      id: str(c.id, 60), label: str(c.label, 80), code: (str(c.code, 3).toUpperCase() || '?'),
      tone: (TONES as readonly string[]).includes(c.tone as string) ? (c.tone as Tone) : 'ink',
      shape: (SHAPES as readonly string[]).includes(c.shape as string) ? (c.shape as Shape) : 'circle',
      outcomes: parseList(arr(c.outcomes).filter((o) => typeof o === 'string').join('\n')),
    };
    if ((ENTRY_TYPES as readonly string[]).includes(c.entry as string)) cat.entry = c.entry as EntryType;
    categories.push(cat);
  }
  dropped('category', arr(raw.categories).length - categories.length);

  let periods: Period[] = [];
  for (const p of arr(raw.periods)) {
    if (!isObj(p) || num(p.from) === null || (p.attackA !== 1 && p.attackA !== -1)) continue;
    const from = roundTime(p.from as number);
    if (periods.some((x) => x.from === from)) continue;
    periods.push({ id: str(p.id, 60) || `p${periods.length + 1}`, from, attackA: p.attackA });
  }
  periods = sortPeriods(periods);
  if (periods.length === 0 || periods[0].from !== 0) periods = [{ id: 'p0', from: 0, attackA: 1 }, ...periods];

  const standard = raw.standard === 'IIHF' ? 'IIHF' : 'NHL';
  const markers: Marker[] = [];
  for (const m of arr(raw.markers)) {
    if (!isObj(m) || !str(m.id, 80) || num(m.t) === null || (m.t as number) < 0 || !str(m.category, 60) || markers.some((x) => x.id === m.id)) continue;
    const marker: Marker = { id: str(m.id, 80), t: roundTime(m.t as number), category: str(m.category, 60), note: str(m.note, 4000) };
    const tm = team(m.team);
    if (tm) marker.team = tm;
    if (str(m.player, 60).trim()) marker.player = str(m.player, 60).trim();
    if (str(m.outcome, 80).trim()) marker.outcome = str(m.outcome, 80).trim();
    if (isObj(m.pos) && num(m.pos.x) !== null && num(m.pos.y) !== null) marker.pos = cleanPos({ x: m.pos.x as number, y: m.pos.y as number }, standard);
    markers.push(marker);
  }
  dropped('marker', arr(raw.markers).length - markers.length);
  markers.sort((a, b) => a.t - b.t);

  const clips: Clip[] = [];
  for (const c of arr(raw.clips)) {
    if (!isObj(c) || !str(c.id, 80) || clips.some((x) => x.id === c.id) || checkClipRange(num(c.start), num(c.end)) !== null) continue;
    clips.push({
      id: str(c.id, 80), start: roundTime(c.start as number), end: roundTime(c.end as number), title: str(c.title, 200).trim() || 'Untitled clip',
      tags: parseTags(arr(c.tags).filter((t) => typeof t === 'string').join(',')), note: str(c.note, 4000),
    });
  }
  dropped('clip', arr(raw.clips).length - clips.length);
  clips.sort((a, b) => a.start - b.start || a.end - b.end);

  const decisions: Decision[] = [];
  for (const d of arr(raw.decisions)) {
    if (!isObj(d) || !str(d.id, 80) || !isObj(d.target) || (d.target.kind !== 'marker' && d.target.kind !== 'clip')) continue;
    const target = { kind: d.target.kind, id: str(d.target.id, 80) } as Decision['target'];
    const exists = target.kind === 'marker' ? markers.some((m) => m.id === target.id) : clips.some((c) => c.id === target.id);
    if (!exists || decisions.some((x) => x.id === d.id)) continue;
    decisions.push({
      id: str(d.id, 80), target, situation: str(d.situation), decision: str(d.decision), outcome: str(d.outcome), alternative: str(d.alternative), principle: str(d.principle),
      options: arr(d.options).filter((o): o is string => typeof o === 'string' && o.trim() !== '').map((o) => o.slice(0, 1000)),
    });
  }
  dropped('decision analysis', arr(raw.decisions).length - decisions.length);

  const tracks: Track[] = [];
  let badSamples = 0;
  for (const tr of arr(raw.tracks)) {
    if (!isObj(tr) || !str(tr.id, 80) || tracks.some((x) => x.id === tr.id)) continue;
    const samples: TrackSample[] = [];
    for (const s of arr(tr.samples)) {
      if (!isObj(s) || num(s.t) === null || (s.t as number) < 0 || num(s.x) === null || num(s.y) === null) { badSamples++; continue; }
      const p = cleanPos({ x: s.x as number, y: s.y as number }, standard);
      samples.push({ t: roundTime(s.t as number), x: p.x, y: p.y });
    }
    samples.sort((a, b) => a.t - b.t);
    const track: Track = { id: str(tr.id, 80), player: str(tr.player, 60).trim() || `Player ${tracks.length + 1}`, samples };
    const tm = team(tr.team);
    if (tm) track.team = tm;
    tracks.push(track);
  }
  dropped('track', arr(raw.tracks).length - tracks.length);
  dropped('track sample', badSamples);

  const report = emptyReport();
  if (isObj(raw.report)) for (const k of REPORT_KEYS) report[k] = str(raw.report[k], 100000);

  const teams = isObj(raw.teams) ? { A: str(raw.teams.A, 60).trim() || 'Team A', B: str(raw.teams.B, 60).trim() || 'Team B' } : base.teams;
  const project: VideoProject = {
    ...base,
    createdAt: typeof raw.createdAt === 'string' && !Number.isNaN(Date.parse(raw.createdAt)) ? raw.createdAt : base.createdAt,
    file, fps: sanitiseFps(raw.fps), standard, teams,
    categories: categories.length ? categories : defaultCategories(),
    periods, markers, clips, decisions, tracks, report,
  };
  if (categories.length === 0) warnings.push('The file had no usable categories; the default set was restored.');
  return { ok: true, project, warnings };
}
