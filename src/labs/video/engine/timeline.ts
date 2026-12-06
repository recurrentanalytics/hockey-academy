/** Timeline geometry: which stretch of the video is shown, and how ticks avoid sitting on top of each other. */

export interface TimeWindow { start: number; end: number }

/**
 * The visible window for a zoom span. Windows are pages (0–span, span–2·span, …) so the timeline holds still
 * while the playhead crosses it instead of scrolling every frame. `span` ≤ 0 or ≥ duration shows everything.
 */
export function timelineWindow(t: number, duration: number, span: number): TimeWindow {
  const d = Number.isFinite(duration) && duration > 0 ? duration : 0;
  if (d === 0) return { start: 0, end: 1 };
  if (!(span > 0) || span >= d) return { start: 0, end: d };
  const page = Math.min(Math.floor(Math.max(0, t) / span), Math.ceil(d / span) - 1);
  return { start: page * span, end: page * span + span };
}

/** Position of a time inside a window as a fraction 0–1 (may fall outside when not visible). */
export function fraction(t: number, w: TimeWindow): number {
  return (t - w.start) / (w.end - w.start);
}

/**
 * Give each tick a lane so that ticks closer than `minGap` (same unit as the times) do not overlap.
 * Greedy, in time order; when every lane is busy the tick goes to the lane that has been free longest.
 */
export function assignLanes(times: readonly number[], minGap: number, lanes = 3): number[] {
  const last: number[] = Array.from({ length: Math.max(1, lanes) }, () => -Infinity);
  const order = times.map((t, i) => ({ t, i })).sort((a, b) => a.t - b.t);
  const out: number[] = new Array(times.length).fill(0);
  for (const { t, i } of order) {
    let lane = last.findIndex((v) => t - v >= minGap);
    if (lane < 0) lane = last.indexOf(Math.min(...last));
    last[lane] = t;
    out[i] = lane;
  }
  return out;
}

/**
 * Lanes for bars (clips): a bar takes the first lane whose previous bar has ended (plus `gap`).
 * When all lanes are busy it shares the lane that frees up first.
 */
export function assignBarLanes(bars: readonly { start: number; end: number }[], lanes = 2, gap = 0): number[] {
  const ends: number[] = Array.from({ length: Math.max(1, lanes) }, () => -Infinity);
  const order = bars.map((b, i) => ({ b, i })).sort((x, y) => x.b.start - y.b.start || x.b.end - y.b.end);
  const out: number[] = new Array(bars.length).fill(0);
  for (const { b, i } of order) {
    let lane = ends.findIndex((e) => b.start >= e + gap);
    if (lane < 0) lane = ends.indexOf(Math.min(...ends));
    ends[lane] = Math.max(ends[lane], b.end);
    out[i] = lane;
  }
  return out;
}
