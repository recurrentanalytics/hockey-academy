/**
 * A thin controller around one <video> element: play, seek, step, rate, and an optional range to play
 * (a clip, looping or not). It holds no footage — only a reference to the element the browser plays a local
 * object URL in. The comparison view uses two of these on the same URL, each stepping independently.
 */
import { useSyncExternalStore } from 'react';
import { clampTime, nextSpeed, nudge, stepFrames } from '../engine/time.ts';

export interface PlayRange { start: number; end: number; loop: boolean; label?: string }

export interface PlayerState {
  /** metadata is loaded and the duration is known */
  ready: boolean;
  time: number;
  duration: number;
  playing: boolean;
  rate: number;
  error: string | null;
  range: PlayRange | null;
  /** intrinsic picture size, for the aspect ratio */
  width: number;
  height: number;
}

const INITIAL: PlayerState = { ready: false, time: 0, duration: 0, playing: false, rate: 1, error: null, range: null, width: 0, height: 0 };

export class PlayerController {
  el: HTMLVideoElement | null = null;
  state: PlayerState = INITIAL;
  /** assumed frame rate for stepping (set from the project) */
  fps = 30;
  private listeners = new Set<() => void>();
  private raf = 0;
  private probing = false;
  private detach: (() => void) | null = null;
  private onRangeEnd: (() => void) | null = null;

  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  private set(patch: Partial<PlayerState>) {
    let changed = false;
    for (const k of Object.keys(patch) as (keyof PlayerState)[]) if (this.state[k] !== patch[k]) { changed = true; break; }
    if (!changed) return;
    this.state = { ...this.state, ...patch };
    for (const fn of this.listeners) fn();
  }

  /** React ref callback for the <video>. */
  attach = (el: HTMLVideoElement | null) => {
    if (el === this.el) return;
    this.detach?.();
    this.detach = null;
    this.el = el;
    cancelAnimationFrame(this.raf);
    if (!el) { this.set({ ...INITIAL }); return; }
    const on = (type: string, fn: () => void) => { el.addEventListener(type, fn); return () => el.removeEventListener(type, fn); };
    const offs = [
      on('loadedmetadata', this.onMeta), on('durationchange', this.onMeta), on('emptied', () => { this.probing = false; this.set({ ...INITIAL }); }),
      on('play', () => { this.set({ playing: true }); this.tick(); }),
      on('pause', () => { this.set({ playing: false }); this.sync(); }),
      on('ended', () => {
        const r = this.state.range;
        if (r?.loop) { el.currentTime = r.start; this.play(); return; } // a looping clip that runs to the very end of the file
        this.set({ playing: false });
        this.sync();
      }),
      on('seeked', this.onSeeked), on('timeupdate', this.sync),
      on('ratechange', () => this.set({ rate: el.playbackRate })),
      on('error', () => this.set({ error: describeError(el), ready: false, playing: false })),
    ];
    this.detach = () => { for (const off of offs) off(); };
    if (el.readyState >= 1) this.onMeta();
  };

  private onMeta = () => {
    const el = this.el;
    if (!el) return;
    if (!Number.isFinite(el.duration)) {
      // Some recordings (e.g. browser-made WebM) carry no duration. Seeking far past the end makes the
      // browser find the real one; the picture then returns to the start.
      if (!this.probing && el.readyState >= 1) { this.probing = true; try { el.currentTime = 1e7; } catch { this.probing = false; } }
      return;
    }
    const wasProbing = this.probing;
    if (wasProbing) { this.probing = false; try { el.currentTime = 0; } catch { /* ignore */ } }
    this.set({ ready: true, duration: el.duration, width: el.videoWidth, height: el.videoHeight, error: null, rate: el.playbackRate, time: wasProbing ? 0 : el.currentTime });
  };
  private onSeeked = () => {
    const el = this.el;
    if (el && this.probing && Number.isFinite(el.duration)) this.onMeta();
    this.sync();
  };
  private sync = () => {
    const el = this.el;
    if (!el || this.probing || !this.state.ready) return;
    this.set({ time: el.currentTime });
  };
  private tick = () => {
    cancelAnimationFrame(this.raf);
    const el = this.el;
    if (!el || el.paused) return;
    const r = this.state.range;
    if (r && el.currentTime >= r.end - 0.005) {
      if (r.loop) el.currentTime = r.start;
      else {
        el.pause();
        el.currentTime = r.end;
        const done = this.onRangeEnd;
        this.onRangeEnd = null;
        this.set({ range: null });
        done?.();
        return;
      }
    }
    this.sync();
    this.raf = requestAnimationFrame(this.tick);
  };

  getTime(): number { return this.el && this.state.ready ? this.el.currentTime : this.state.time; }

  seek(t: number) {
    const el = this.el;
    if (!el || !this.state.ready) return;
    const to = clampTime(t, this.state.duration);
    // leaving the range being played ends it
    const r = this.state.range;
    if (r && (to < r.start - 0.01 || to > r.end + 0.01)) { this.onRangeEnd = null; this.set({ range: null }); }
    el.currentTime = to;
    this.set({ time: to });
  }
  play() { void this.el?.play().catch(() => { /* interrupted by a pause or a new source */ }); }
  pause() { this.el?.pause(); }
  toggle() { if (this.el) { if (this.el.paused) this.play(); else this.pause(); } }
  /** Step by frames at the assumed rate; always pauses first. */
  step(frames: number) {
    if (!this.el) return;
    this.pause();
    this.seek(stepFrames(this.getTime(), frames, this.fps, this.state.duration));
  }
  nudge(seconds: number) { this.seek(nudge(this.getTime(), seconds, this.state.duration)); }
  setRate(rate: number) { if (this.el) { this.el.playbackRate = rate; this.set({ rate }); } }
  faster(dir: 1 | -1) { this.setRate(nextSpeed(this.state.rate, dir)); }

  /** Play a stretch from its start; stop at its end, or loop. `onEnd` runs once when a non-looping range finishes. */
  playRange(range: PlayRange, onEnd?: () => void) {
    if (!this.el || !this.state.ready) return;
    this.onRangeEnd = onEnd ?? null;
    this.set({ range });
    this.el.currentTime = clampTime(range.start, this.state.duration);
    this.set({ time: this.el.currentTime });
    this.play();
  }
  setLoop(loop: boolean) { if (this.state.range) this.set({ range: { ...this.state.range, loop } }); }
  clearRange() { this.onRangeEnd = null; this.set({ range: null }); }
}

function describeError(el: HTMLVideoElement): string {
  const code = el.error?.code;
  if (code === 4) return 'This browser cannot play this file format. Try an MP4 (H.264) or WebM copy of the footage.';
  if (code === 3) return 'The file could not be decoded; it may be damaged.';
  if (code === 2) return 'The file could not be read. It may have been moved or deleted since it was selected.';
  return 'The video could not be loaded.';
}

/** Subscribe to one facet of the player. The selector must return a primitive or a stable reference. */
export function usePlayer<T>(player: PlayerController, select: (s: PlayerState) => T): T {
  return useSyncExternalStore(player.subscribe, () => select(player.state));
}
