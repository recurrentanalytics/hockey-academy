/**
 * Manual tracking: a named player and the places the student clicked on the rink diagram while stepping
 * through the video.
 *
 * Everything derived here is an ESTIMATE FROM MANUAL CLICKS ON A DIAGRAM, not a measurement: the student
 * judges by eye where a player seen in perspective stands on a top-down drawing, and the path between two
 * clicks is taken as a straight line (which under-counts curved skating). Nothing is detected automatically.
 */
import type { Track, TrackSample } from './project.ts';

export const TRACK_ESTIMATE_NOTE =
  'Estimates from manual clicks on a rink diagram — error-prone, not measurements. Each position is judged by eye from a camera picture; ' +
  'the path between two clicks is assumed straight, which under-counts curved skating.';

export interface TrackSegment {
  from: TrackSample;
  to: TrackSample;
  /** seconds between the two samples */
  dt: number;
  /** straight-line metres between the two clicks */
  distance: number;
  /** metres per second between the samples; null when the samples share a timestamp */
  speed: number | null;
}

export interface TrackStats {
  samples: number;
  /** seconds from the first to the last sample */
  duration: number;
  /** sum of the straight segments, metres */
  pathLength: number;
  /** pathLength / duration, m/s; null with fewer than two samples or no elapsed time */
  averageSpeed: number | null;
  /** the fastest single segment, m/s */
  peakSegmentSpeed: number | null;
  segments: TrackSegment[];
  /**
   * Worst-case error of the path length if every click may be off by `clickError` metres:
   * each end of a segment can move by that much, so each segment by up to twice that.
   */
  pathLengthBound: number;
}

export function orderedSamples(track: Track): TrackSample[] {
  return [...track.samples].sort((a, b) => a.t - b.t);
}

export function trackSegments(track: Track): TrackSegment[] {
  const s = orderedSamples(track);
  const out: TrackSegment[] = [];
  for (let i = 1; i < s.length; i++) {
    const dt = s[i].t - s[i - 1].t;
    const distance = Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y);
    out.push({ from: s[i - 1], to: s[i], dt, distance, speed: dt > 0 ? distance / dt : null });
  }
  return out;
}

/** Path length and average speed BETWEEN SAMPLES. `clickError` (metres, an assumption the student sets) sizes the bound. */
export function trackStats(track: Track, clickError = 0): TrackStats {
  const segments = trackSegments(track);
  const s = orderedSamples(track);
  const duration = s.length >= 2 ? s[s.length - 1].t - s[0].t : 0;
  const pathLength = segments.reduce((sum, g) => sum + g.distance, 0);
  const speeds = segments.map((g) => g.speed).filter((v): v is number => v !== null);
  return {
    samples: s.length,
    duration,
    pathLength,
    averageSpeed: segments.length > 0 && duration > 0 ? pathLength / duration : null,
    peakSegmentSpeed: speeds.length ? Math.max(...speeds) : null,
    segments,
    pathLengthBound: 2 * Math.max(0, clickError) * segments.length,
  };
}

export const msToKmh = (v: number) => v * 3.6;
