/**
 * Time on a video: formatting, parsing and frame stepping.
 *
 * Times are seconds from the start of the file, kept to the centisecond. The clock format is `mm:ss.t`
 * (tenths, truncated like a running timecode); minutes keep counting past 59 so the format never changes shape.
 *
 * Frame stepping uses an ASSUMED frame rate: browsers do not reliably expose the frame rate of a file, so the
 * student sets it (default 30). A wrong value makes a "frame" step skip or repeat pictures; it never moves a
 * stored timestamp, because annotations store seconds, not frame numbers.
 */

export const DEFAULT_FPS = 30;
export const MIN_FPS = 1;
export const MAX_FPS = 240;
export const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2] as const;

export const FPS_NOTE =
  'Browsers do not reliably report the frame rate of a video file, so frame steps use the rate you set here (default 30). ' +
  'If it differs from the real rate of the footage, a step may skip or repeat a picture. Timestamps are stored in seconds and are unaffected.';

/** Seconds rounded to the centisecond, never negative. Non-finite input becomes 0. */
export function roundTime(t: number): number {
  if (!Number.isFinite(t) || t <= 0) return 0;
  return Math.round(t * 100) / 100;
}

/** Clamp into [0, duration]. An unknown or non-finite duration leaves only the lower bound. */
export function clampTime(t: number, duration?: number): number {
  const lo = Number.isFinite(t) ? Math.max(0, t) : 0;
  return duration !== undefined && Number.isFinite(duration) && duration > 0 ? Math.min(lo, duration) : lo;
}

/** `mm:ss.t` — e.g. 83.46 → "01:23.4", 4503.2 → "75:03.2". */
export function formatTime(t: number): string {
  const tenths = Math.floor(roundTime(t) * 10 + 1e-6);
  const m = Math.floor(tenths / 600);
  const s = Math.floor((tenths % 600) / 10);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths % 10}`;
}

/** Seconds with two decimals, for CSV and tables: 83.4 → "83.40". */
export function formatSeconds(t: number): string {
  return roundTime(t).toFixed(2);
}

/** A length of time in words-free form: 4.2 → "4.2 s", 83.4 → "1 min 23.4 s". */
export function formatDuration(seconds: number): string {
  const v = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  if (v < 60) return `${v.toFixed(1)} s`;
  const m = Math.floor(v / 60);
  return `${m} min ${(v - m * 60).toFixed(1)} s`;
}

/**
 * Read a time typed by the student. Accepts `mm:ss`, `mm:ss.t`, `h:mm:ss(.t)`, plain seconds (`83.4`, `83,4`, `83.4s`).
 * Returns null for anything else — never guesses.
 */
export function parseTime(text: string): number | null {
  const raw = text.trim().toLowerCase().replace(/s$/, '').trim().replace(',', '.');
  if (raw === '') return null;
  const num = /^\d+(\.\d+)?$/;
  const parts = raw.split(':');
  if (parts.length === 1) return num.test(raw) ? roundTime(Number(raw)) : null;
  if (parts.length > 3) return null;
  const last = parts[parts.length - 1];
  if (!num.test(last)) return null;
  const head = parts.slice(0, -1);
  if (!head.every((p) => /^\d+$/.test(p))) return null;
  const sec = Number(last);
  if (sec >= 60) return null;
  if (head.length === 1) return roundTime(Number(head[0]) * 60 + sec);
  const min = Number(head[1]);
  if (min >= 60) return null;
  return roundTime(Number(head[0]) * 3600 + min * 60 + sec);
}

/** A usable frame rate from whatever was typed; falls back to the default. */
export function sanitiseFps(v: unknown): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n) || n <= 0) return DEFAULT_FPS;
  return Math.min(MAX_FPS, Math.max(MIN_FPS, Math.round(n * 1000) / 1000));
}

export function frameDuration(fps: number): number {
  return 1 / sanitiseFps(fps);
}

/** Index of the frame showing at time t, at the assumed rate (frame 0 starts at 0 s). */
export function frameIndex(t: number, fps: number): number {
  return Math.max(0, Math.floor(clampTime(t) * sanitiseFps(fps) + 1e-6));
}

/** Start time of a frame at the assumed rate. */
export function frameTime(index: number, fps: number): number {
  return Math.max(0, index) / sanitiseFps(fps);
}

/**
 * The time to seek to for a step of `frames` (negative = back) from t.
 * Steps land on frame starts of the assumed grid, so repeated steps do not drift.
 */
export function stepFrames(t: number, frames: number, fps: number, duration?: number): number {
  const f = sanitiseFps(fps);
  const at = clampTime(t) * f;
  const nearest = Math.round(at);
  // On (or within a hair of) a frame start: move a whole number of frames. Otherwise a back-step goes to the
  // start of the current frame first, a forward step to the start of the next.
  const onGrid = Math.abs(at - nearest) < 1e-3;
  const base = onGrid ? nearest : frames < 0 ? Math.ceil(at) : Math.floor(at);
  const target = Math.max(0, base + Math.trunc(frames)) / f;
  return clampTime(Math.round(target * 1e6) / 1e6, duration);
}

/** Move by a number of seconds, clamped to the file. */
export function nudge(t: number, seconds: number, duration?: number): number {
  return clampTime(clampTime(t) + seconds, duration);
}

/** The next slower / faster entry of the speed ladder. */
export function nextSpeed(rate: number, dir: 1 | -1): number {
  let i = 0;
  for (let k = 0; k < SPEEDS.length; k++) if (Math.abs(SPEEDS[k] - rate) < Math.abs(SPEEDS[i] - rate)) i = k;
  return SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, i + dir))];
}

/** In/out points for cutting a clip. */
export interface InOut { in: number | null; out: number | null }
export const EMPTY_IN_OUT: InOut = { in: null, out: null };

/** Set the in point. An out point that is no longer after it is dropped (and reported). */
export function setInPoint(io: InOut, t: number): { io: InOut; message: string | null } {
  const at = roundTime(t);
  if (io.out !== null && io.out <= at) return { io: { in: at, out: null }, message: 'In point set; the earlier out point was cleared because it was not after it.' };
  return { io: { ...io, in: at }, message: null };
}

/** Set the out point. Refused when it is not after the in point. */
export function setOutPoint(io: InOut, t: number): { io: InOut; message: string | null } {
  const at = roundTime(t);
  if (io.in !== null && at <= io.in) return { io, message: 'The out point must be after the in point.' };
  return { io: { ...io, out: at }, message: null };
}
