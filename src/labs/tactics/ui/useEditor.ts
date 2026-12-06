/** Editing and playback state for one scenario: keyframe, time, tool, selection, undo. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { frameTimes, sample, totalDuration, type Sample, type Scenario } from '../engine/model.ts';
import type { Tool } from './Board.tsx';

export interface Editor {
  scenario: Scenario;
  /** keyframe shown when not playing or scrubbing */
  frame: number;
  /** time while playing or scrubbing; null when resting on a keyframe */
  t: number | null;
  /** the current moment in seconds, whichever mode */
  now: number;
  sample: Sample | null;
  playing: boolean;
  speed: number;
  loop: boolean;
  tool: Tool;
  selected: string | null;
  dirty: boolean;
  canUndo: boolean;
  canRedo: boolean;
  duration: number;
  load(s: Scenario): void;
  begin(): void;
  change(s: Scenario): void;
  /** begin + change: one undoable step */
  commit(s: Scenario): void;
  markSaved(s?: Scenario): void;
  undo(): void;
  redo(): void;
  setFrame(i: number): void;
  stepFrame(d: number): void;
  seek(t: number): void;
  play(): void;
  pause(): void;
  setSpeed(v: number): void;
  setLoop(v: boolean): void;
  setTool(t: Tool): void;
  select(id: string | null): void;
}

export function useEditor(initial: Scenario): Editor {
  const [scenario, setScenario] = useState(initial);
  const [frame, setFrameRaw] = useState(0);
  const [t, setT] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(false);
  const [tool, setTool] = useState<Tool>('move');
  const [selected, select] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const past = useRef<Scenario[]>([]);
  const future = useRef<Scenario[]>([]);
  const [, bump] = useState(0);
  const cur = useRef(scenario); cur.current = scenario;

  const duration = useMemo(() => totalDuration(scenario), [scenario]);
  const times = useMemo(() => frameTimes(scenario), [scenario]);

  const load = useCallback((s: Scenario) => {
    past.current = []; future.current = [];
    setScenario(s); setFrameRaw(0); setT(null); setPlaying(false); select(null); setDirty(false); setTool('move');
  }, []);
  const begin = useCallback(() => {
    past.current.push(cur.current); if (past.current.length > 80) past.current.shift();
    future.current = []; bump((n) => n + 1);
  }, []);
  const change = useCallback((s: Scenario) => { setScenario(s); setDirty(true); }, []);
  const commit = useCallback((s: Scenario) => { begin(); change(s); }, [begin, change]);
  const markSaved = useCallback((s?: Scenario) => { if (s) setScenario(s); setDirty(false); }, []);
  const undo = useCallback(() => {
    const prev = past.current.pop(); if (!prev) return;
    future.current.push(cur.current); setScenario(prev); setDirty(true);
    setFrameRaw((i) => Math.min(i, prev.frames.length - 1)); bump((n) => n + 1);
  }, []);
  const redo = useCallback(() => {
    const next = future.current.pop(); if (!next) return;
    past.current.push(cur.current); setScenario(next); setDirty(true);
    setFrameRaw((i) => Math.min(i, next.frames.length - 1)); bump((n) => n + 1);
  }, []);

  const setFrame = useCallback((i: number) => {
    setPlaying(false); setT(null);
    setFrameRaw(Math.max(0, i)); // clamped to the scenario at render: the scenario may have just grown
  }, []);
  const stepFrame = useCallback((d: number) => {
    setPlaying(false);
    const n = cur.current.frames.length, tNow = tRef.current;
    if (tNow === null) setFrameRaw(Math.max(0, Math.min(frameRef.current + d, n - 1)));
    else {
      // from between two keyframes: back goes to the one behind, forward to the one ahead
      const ts = frameTimes(cur.current);
      let k = 0; while (k < ts.length - 1 && ts[k + 1] <= tNow + 1e-6) k++;
      setFrameRaw(d < 0 ? k : Math.min(k + 1, n - 1));
    }
    setT(null);
  }, []);
  const seek = useCallback((v: number) => {
    setPlaying(false);
    const ts = frameTimes(cur.current);
    const hit = ts.findIndex((x) => Math.abs(x - v) < 0.02);
    if (hit >= 0) { setT(null); setFrameRaw(hit); } else setT(v);
  }, []);
  const play = useCallback(() => {
    if (cur.current.frames.length < 2) return;
    const ts = frameTimes(cur.current), end = ts.at(-1) ?? 0;
    const from = tRef.current ?? ts[Math.min(frameRef.current, ts.length - 1)] ?? 0;
    setT(from >= end - 0.01 ? 0 : from);
    setPlaying(true);
  }, []);
  const pause = useCallback(() => setPlaying(false), []);
  const frameRef = useRef(frame); frameRef.current = frame;
  const tRef = useRef(t); tRef.current = t;

  // the clock
  useEffect(() => {
    if (!playing) return;
    let raf = 0, last = performance.now();
    const tick = (nowMs: number) => {
      const dt = Math.min(0.1, (nowMs - last) / 1000); last = nowMs;
      const end = totalDuration(cur.current);
      const next = (tRef.current ?? 0) + dt * speed;
      if (next >= end && !loop) { setPlaying(false); setFrameRaw(cur.current.frames.length - 1); setT(null); return; }
      const v = next >= end ? 0 : next;
      tRef.current = v; setT(v);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, loop]);

  const smp = useMemo(() => (t === null ? null : sample(scenario, t)), [scenario, t]);
  const fi = Math.min(frame, scenario.frames.length - 1);
  const now = t ?? times[fi] ?? 0;

  return {
    scenario, frame: fi, t, now, sample: smp, playing, speed, loop, tool, selected, dirty,
    canUndo: past.current.length > 0, canRedo: future.current.length > 0, duration,
    load, begin, change, commit, markSaved, undo, redo, setFrame, stepFrame, seek, play, pause, setSpeed, setLoop, setTool, select,
  };
}
