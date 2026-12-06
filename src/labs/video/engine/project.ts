/**
 * The video-analysis project: the only thing the studio ever saves.
 *
 * A project describes a video file (name, size, duration — never the video itself) and holds the student's
 * manual annotations of it. Every operation here is pure: it takes a project and returns a new one.
 *
 * POSITION CONVENTION. Positions are rink metres (origin at centre ice, +x along the length, +y towards the
 * bottom of the diagram). They are stored NORMALISED: in the stored frame Team A always attacks towards +x
 * (the right-hand goal) and Team B towards −x. The student clicks a diagram drawn "as seen" for the current
 * period; if Team A attacks to the left in that period the click is rotated by 180° before it is stored.
 */
import { clampToRink, getRink } from '../../../rink/geometry.ts';
import type { Standard } from '../../../rink/rulebook.ts';
import { defaultCategories, type Category } from './categories.ts';
import { DEFAULT_FPS, roundTime, sanitiseFps } from './time.ts';

export const PROJECT_FORMAT = 'hockey-academy-video-project';
export const PROJECT_VERSION = 1;

export type Team = 'A' | 'B';
export type Direction = 1 | -1;
export interface Pos { x: number; y: number }

export interface Marker {
  id: string;
  /** seconds from the start of the file */
  t: number;
  category: string;
  team?: Team;
  player?: string;
  /** rink metres, normalised frame (Team A attacks +x) */
  pos?: Pos;
  outcome?: string;
  note: string;
}

export interface Clip { id: string; start: number; end: number; title: string; tags: string[]; note: string }

export interface DecisionTarget { kind: 'marker' | 'clip'; id: string }
export interface Decision {
  id: string;
  target: DecisionTarget;
  situation: string;
  options: string[];
  decision: string;
  outcome: string;
  alternative: string;
  principle: string;
}

export interface TrackSample { t: number; x: number; y: number }
export interface Track { id: string; player: string; team?: Team; samples: TrackSample[] }

/** From `from` until the next period starts, Team A attacks towards `attackA` on the as-seen diagram (+1 = right). */
export interface Period { id: string; from: number; attackA: Direction }

export interface FileRef { name: string; size: number; duration: number; type?: string }

export const REPORT_KEYS = ['context', 'observations', 'patterns', 'decisions', 'conclusions', 'limitations'] as const;
export type ReportKey = (typeof REPORT_KEYS)[number];
export type Report = Record<ReportKey, string>;

export interface VideoProject {
  id: string;
  format: typeof PROJECT_FORMAT;
  version: typeof PROJECT_VERSION;
  title: string;
  createdAt: string;
  updatedAt: string;
  /** what the file looked like when the project was made; used to recognise it when it is re-selected */
  file: FileRef | null;
  /** assumed frame rate for frame stepping */
  fps: number;
  standard: Standard;
  teams: { A: string; B: string };
  categories: Category[];
  periods: Period[];
  markers: Marker[];
  clips: Clip[];
  decisions: Decision[];
  tracks: Track[];
  report: Report;
}

let counter = 0;
/** A short unique id. Operations accept an explicit id so tests stay deterministic. */
export function makeId(prefix: string): string {
  counter = (counter + 1) % 1296;
  return `${prefix}-${Date.now().toString(36)}${counter.toString(36).padStart(2, '0')}${Math.random().toString(36).slice(2, 6)}`;
}

export function emptyReport(): Report {
  return { context: '', observations: '', patterns: '', decisions: '', conclusions: '', limitations: '' };
}

export function createProject(init: { id?: string; title?: string; file?: FileRef | null; standard?: Standard; fps?: number; now?: string } = {}): VideoProject {
  const now = init.now ?? new Date().toISOString();
  const file = init.file ?? null;
  return {
    id: init.id ?? makeId('vp'),
    format: PROJECT_FORMAT,
    version: PROJECT_VERSION,
    title: init.title?.trim() || (file ? file.name.replace(/\.[^.]+$/, '') : 'Untitled analysis'),
    createdAt: now,
    updatedAt: now,
    file,
    fps: sanitiseFps(init.fps ?? DEFAULT_FPS),
    standard: init.standard ?? 'NHL',
    teams: { A: 'Team A', B: 'Team B' },
    categories: defaultCategories(),
    periods: [{ id: 'p1', from: 0, attackA: 1 }],
    markers: [],
    clips: [],
    decisions: [],
    tracks: [],
    report: emptyReport(),
  };
}

/* ---------- the file ---------- */

export interface FileCandidate { name: string; size: number; duration?: number }
export interface FileDifference { field: 'name' | 'size' | 'duration'; expected: string; actual: string }
export interface FileMatch {
  /** same: all recorded properties agree · renamed: only the name differs · different: size or duration differ · unrecorded: nothing to compare */
  status: 'same' | 'renamed' | 'different' | 'unrecorded';
  differences: FileDifference[];
}
/** Durations read from the same file can differ slightly between browsers. */
export const DURATION_TOLERANCE = 0.25;

export function formatBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}

/** Compare a re-selected file with the one the project was made from. Only name, size and duration are known. */
export function matchFile(ref: FileRef | null, c: FileCandidate): FileMatch {
  if (!ref) return { status: 'unrecorded', differences: [] };
  const differences: FileDifference[] = [];
  if (ref.name !== c.name) differences.push({ field: 'name', expected: ref.name, actual: c.name });
  if (ref.size !== c.size) differences.push({ field: 'size', expected: `${ref.size} bytes`, actual: `${c.size} bytes` });
  const known = c.duration !== undefined && Number.isFinite(c.duration) && Number.isFinite(ref.duration) && ref.duration > 0;
  if (known && Math.abs(ref.duration - (c.duration as number)) > DURATION_TOLERANCE) {
    differences.push({ field: 'duration', expected: `${ref.duration.toFixed(2)} s`, actual: `${(c.duration as number).toFixed(2)} s` });
  }
  if (differences.length === 0) return { status: 'same', differences };
  if (differences.every((d) => d.field === 'name')) return { status: 'renamed', differences };
  return { status: 'different', differences };
}

/* ---------- positions and periods ---------- */

/** As-seen diagram position → stored (normalised) position. A 180° turn when Team A attacks left. */
export function toStored(p: Pos, attackA: Direction): Pos {
  return attackA === 1 ? { x: p.x, y: p.y } : { x: -p.x || 0, y: -p.y || 0 };
}
/** Stored position → as-seen diagram position. The same turn, since it is its own inverse. */
export const toScreen = toStored;

/** Positions come from taps on a small diagram: keep them on the ice and to the decimetre. */
export function cleanPos(p: Pos, standard: Standard): Pos {
  const c = clampToRink(getRink(standard), { x: Number.isFinite(p.x) ? p.x : 0, y: Number.isFinite(p.y) ? p.y : 0 });
  return { x: Math.round(c.x * 10) / 10 || 0, y: Math.round(c.y * 10) / 10 || 0 };
}

export function sortPeriods(periods: readonly Period[]): Period[] {
  return [...periods].sort((a, b) => a.from - b.from);
}
function periodIn(periods: readonly Period[], t: number): Period {
  let cur = periods[0];
  for (const p of periods) if (p.from <= t + 1e-9) cur = p;
  return cur;
}
/** The period a time falls in (periods are sorted and the first starts at 0). */
export function periodAt(project: VideoProject, t: number): Period {
  return periodIn(project.periods, t);
}
export function periodIndexAt(project: VideoProject, t: number): number {
  return project.periods.indexOf(periodAt(project, t));
}
export function directionAt(project: VideoProject, t: number): Direction {
  return periodAt(project, t).attackA;
}

/**
 * Replace the period list while keeping every position where the student clicked it on the as-seen diagram:
 * each stored position is turned back to the screen with the old direction at its time, then stored again with
 * the new one. So correcting a direction afterwards corrects the stored data instead of leaving it mirrored.
 */
export function reframe(project: VideoProject, periods: readonly Period[]): VideoProject {
  const next = sortPeriods(periods);
  if (next.length === 0 || next[0].from !== 0) throw new RangeError('The first period must start at 0.');
  const flip = (t: number) => periodIn(project.periods, t).attackA !== periodIn(next, t).attackA;
  return {
    ...project,
    periods: next,
    markers: project.markers.map((m) => (m.pos && flip(m.t) ? { ...m, pos: toStored(m.pos, -1) } : m)),
    tracks: project.tracks.map((tr) => ({ ...tr, samples: tr.samples.map((s) => (flip(s.t) ? { ...s, ...toStored(s, -1) } : s)) })),
  };
}

/** Start a new period at `from`; teams change ends, so its direction is the opposite of the period it splits. */
export function addPeriod(project: VideoProject, from: number, id = makeId('p')): VideoProject {
  const at = roundTime(from);
  if (at <= 0 || project.periods.some((p) => Math.abs(p.from - at) < 0.005)) return project;
  const before = periodAt(project, at);
  return reframe(project, [...project.periods, { id, from: at, attackA: before.attackA === 1 ? -1 : 1 }]);
}
export function removePeriod(project: VideoProject, id: string): VideoProject {
  const p = project.periods.find((x) => x.id === id);
  if (!p || p.from === 0) return project;
  return reframe(project, project.periods.filter((x) => x.id !== id));
}
export function setPeriodDirection(project: VideoProject, id: string, attackA: Direction): VideoProject {
  if (!project.periods.some((p) => p.id === id && p.attackA !== attackA)) return project;
  return reframe(project, project.periods.map((p) => (p.id === id ? { ...p, attackA } : p)));
}

/* ---------- markers ---------- */

export type MarkerInput = Omit<Marker, 'id' | 'note'> & { note?: string };

function cleanMarker(m: Marker, standard: Standard): Marker {
  const out: Marker = { id: m.id, t: roundTime(m.t), category: m.category, note: (m.note ?? '').trim() === '' ? '' : m.note };
  if (m.team === 'A' || m.team === 'B') out.team = m.team;
  if (m.player && m.player.trim()) out.player = m.player.slice(0, 60); // not trimmed: the form edits it live
  if (m.pos) out.pos = cleanPos(m.pos, standard);
  if (m.outcome && m.outcome.trim()) out.outcome = m.outcome.trim();
  if (out.player) out.player = out.player.replace(/^\s+/, '');
  return out;
}
function sortMarkers(markers: Marker[]): Marker[] {
  return [...markers].sort((a, b) => a.t - b.t);
}

export function addMarker(project: VideoProject, input: MarkerInput, id = makeId('m')): VideoProject {
  const marker = cleanMarker({ note: '', ...input, id }, project.standard);
  return { ...project, markers: sortMarkers([...project.markers, marker]) };
}
/** Patch a marker. A key present with the value `undefined` clears that optional field. */
export function updateMarker(project: VideoProject, id: string, patch: Partial<Omit<Marker, 'id'>>): VideoProject {
  if (!project.markers.some((m) => m.id === id)) return project;
  return { ...project, markers: sortMarkers(project.markers.map((m) => (m.id === id ? cleanMarker({ ...m, ...patch, id }, project.standard) : m))) };
}
/** Remove a marker and any decision analysis attached to it. */
export function removeMarker(project: VideoProject, id: string): VideoProject {
  return {
    ...project,
    markers: project.markers.filter((m) => m.id !== id),
    decisions: project.decisions.filter((d) => !(d.target.kind === 'marker' && d.target.id === id)),
  };
}

/* ---------- clips ---------- */

/** Why a clip range is not acceptable, or null if it is. A clip must end after it starts. */
export function checkClipRange(start: number | null, end: number | null, duration?: number): string | null {
  if (start === null || !Number.isFinite(start)) return 'Set an in point first.';
  if (end === null || !Number.isFinite(end)) return 'Set an out point first.';
  if (start < 0) return 'A clip cannot start before 0.';
  if (roundTime(end) <= roundTime(start)) return 'A clip must end after it starts.';
  if (duration !== undefined && Number.isFinite(duration) && duration > 0 && roundTime(end) > roundTime(duration) + 0.05) return 'The out point lies beyond the end of the video.';
  return null;
}

/** "pp, breakout; pp" → ['pp', 'breakout'] */
export function parseTags(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of text.split(/[,;]/)) {
    const v = part.trim().replace(/\s+/g, ' ').replace(/^#/, '');
    if (v && !seen.has(v.toLowerCase())) { seen.add(v.toLowerCase()); out.push(v); }
  }
  return out;
}
export function allTags(project: VideoProject): string[] {
  return parseTags(project.clips.flatMap((c) => c.tags).join(',')).sort((a, b) => a.localeCompare(b));
}

function sortClips(clips: Clip[]): Clip[] {
  return [...clips].sort((a, b) => a.start - b.start || a.end - b.end);
}
function cleanClip(c: Clip): Clip {
  const clip: Clip = { id: c.id, start: roundTime(c.start), end: roundTime(c.end), title: c.title.trim() || 'Untitled clip', tags: parseTags(c.tags.join(',')), note: c.note ?? '' };
  const problem = checkClipRange(clip.start, clip.end);
  if (problem) throw new RangeError(problem);
  return clip;
}

/** Add a clip. Throws a RangeError unless end > start — check with `checkClipRange` first. */
export function addClip(project: VideoProject, input: { start: number; end: number; title?: string; tags?: string[]; note?: string }, id = makeId('c')): VideoProject {
  const clip = cleanClip({ id, start: input.start, end: input.end, title: input.title ?? `Clip ${project.clips.length + 1}`, tags: input.tags ?? [], note: input.note ?? '' });
  return { ...project, clips: sortClips([...project.clips, clip]) };
}
/** Patch a clip; the same end > start rule applies (RangeError otherwise). */
export function updateClip(project: VideoProject, id: string, patch: Partial<Omit<Clip, 'id'>>): VideoProject {
  if (!project.clips.some((c) => c.id === id)) return project;
  return { ...project, clips: sortClips(project.clips.map((c) => (c.id === id ? cleanClip({ ...c, ...patch, id }) : c))) };
}
export function removeClip(project: VideoProject, id: string): VideoProject {
  return {
    ...project,
    clips: project.clips.filter((c) => c.id !== id),
    decisions: project.decisions.filter((d) => !(d.target.kind === 'clip' && d.target.id === id)),
  };
}

/* ---------- decision analyses ---------- */

export function newDecision(target: DecisionTarget, id = makeId('d')): Decision {
  return { id, target, situation: '', options: [], decision: '', outcome: '', alternative: '', principle: '' };
}
export function targetExists(project: VideoProject, target: DecisionTarget): boolean {
  return target.kind === 'marker' ? project.markers.some((m) => m.id === target.id) : project.clips.some((c) => c.id === target.id);
}
/** Where on the video the analysed marker or clip sits. */
export function targetTime(project: VideoProject, target: DecisionTarget): { t: number; end?: number } | null {
  if (target.kind === 'marker') {
    const m = project.markers.find((x) => x.id === target.id);
    return m ? { t: m.t } : null;
  }
  const c = project.clips.find((x) => x.id === target.id);
  return c ? { t: c.start, end: c.end } : null;
}
/** Add or replace a decision analysis. It must be attached to an existing marker or clip. */
export function upsertDecision(project: VideoProject, d: Decision): VideoProject {
  if (!targetExists(project, d.target)) throw new RangeError('A decision analysis must be attached to an existing marker or clip.');
  const clean: Decision = { ...d, options: d.options.map((o) => o.trim()).filter(Boolean) };
  const exists = project.decisions.some((x) => x.id === d.id);
  const decisions = exists ? project.decisions.map((x) => (x.id === d.id ? clean : x)) : [...project.decisions, clean];
  const at = (x: Decision) => targetTime(project, x.target)?.t ?? 0;
  return { ...project, decisions: [...decisions].sort((a, b) => at(a) - at(b)) };
}
export function removeDecision(project: VideoProject, id: string): VideoProject {
  return { ...project, decisions: project.decisions.filter((d) => d.id !== id) };
}
export function decisionsFor(project: VideoProject, target: DecisionTarget): Decision[] {
  return project.decisions.filter((d) => d.target.kind === target.kind && d.target.id === target.id);
}

/* ---------- manual tracks ---------- */

export function addTrack(project: VideoProject, input: { player: string; team?: Team }, id = makeId('tr')): VideoProject {
  const track: Track = { id, player: input.player.trim() || `Player ${project.tracks.length + 1}`, samples: [] };
  if (input.team) track.team = input.team;
  return { ...project, tracks: [...project.tracks, track] };
}
export function updateTrack(project: VideoProject, id: string, patch: { player?: string; team?: Team | undefined }): VideoProject {
  return {
    ...project,
    tracks: project.tracks.map((tr) => {
      if (tr.id !== id) return tr;
      const next: Track = { ...tr, ...patch, player: patch.player !== undefined ? patch.player : tr.player };
      if (!next.team) delete next.team;
      return next;
    }),
  };
}
export function removeTrack(project: VideoProject, id: string): VideoProject {
  return { ...project, tracks: project.tracks.filter((tr) => tr.id !== id) };
}
/** Two samples closer in time than this are the same instant: the newer click replaces the older. */
export const SAMPLE_EPSILON = 0.005;
/** Place a sample (stored frame). Samples stay ordered by time; a second click at the same time replaces the first. */
export function addSample(project: VideoProject, trackId: string, sample: TrackSample): VideoProject {
  const pos = cleanPos(sample, project.standard);
  const s: TrackSample = { t: roundTime(sample.t), x: pos.x, y: pos.y };
  return {
    ...project,
    tracks: project.tracks.map((tr) => (tr.id !== trackId ? tr : {
      ...tr,
      samples: [...tr.samples.filter((x) => Math.abs(x.t - s.t) >= SAMPLE_EPSILON), s].sort((a, b) => a.t - b.t),
    })),
  };
}
export function removeSample(project: VideoProject, trackId: string, t: number): VideoProject {
  return {
    ...project,
    tracks: project.tracks.map((tr) => (tr.id !== trackId ? tr : { ...tr, samples: tr.samples.filter((x) => Math.abs(x.t - t) >= SAMPLE_EPSILON) })),
  };
}

/* ---------- small project edits ---------- */

export function setReportSection(project: VideoProject, key: ReportKey, text: string): VideoProject {
  return { ...project, report: { ...project.report, [key]: text } };
}
export function touch(project: VideoProject, now = new Date().toISOString()): VideoProject {
  return { ...project, updatedAt: now };
}
/** Players already named in markers and tracks, for suggestions. */
export function knownPlayers(project: VideoProject): string[] {
  const set = new Set<string>();
  for (const m of project.markers) if (m.player) set.add(m.player);
  for (const tr of project.tracks) if (tr.player) set.add(tr.player);
  return [...set].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}
