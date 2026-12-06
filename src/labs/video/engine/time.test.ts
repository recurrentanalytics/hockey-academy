import { describe, expect, it } from 'vitest';
import {
  clampTime, DEFAULT_FPS, EMPTY_IN_OUT, formatDuration, formatSeconds, formatTime, frameIndex, frameTime, nextSpeed, nudge, parseTime,
  roundTime, sanitiseFps, setInPoint, setOutPoint, stepFrames,
} from './time.ts';

describe('formatting', () => {
  it('writes mm:ss.t with truncated tenths', () => {
    expect(formatTime(0)).toBe('00:00.0');
    expect(formatTime(83.46)).toBe('01:23.4');
    expect(formatTime(83.4)).toBe('01:23.4');
    expect(formatTime(59.99)).toBe('00:59.9');
    expect(formatTime(60)).toBe('01:00.0');
  });
  it('keeps counting minutes past the hour so the shape never changes', () => {
    expect(formatTime(4503.2)).toBe('75:03.2');
    expect(formatTime(6000)).toBe('100:00.0');
  });
  it('is not thrown by floating-point tenths', () => {
    for (let i = 0; i < 3000; i++) expect(formatTime(i / 10)).toBe(`${String(Math.floor(i / 600)).padStart(2, '0')}:${String(Math.floor((i % 600) / 10)).padStart(2, '0')}.${i % 10}`);
  });
  it('treats rubbish as zero', () => {
    expect(formatTime(Number.NaN)).toBe('00:00.0');
    expect(formatTime(-4)).toBe('00:00.0');
    expect(formatSeconds(83.4)).toBe('83.40');
    expect(formatSeconds(Infinity)).toBe('0.00');
  });
  it('formats lengths of time', () => {
    expect(formatDuration(4.24)).toBe('4.2 s');
    expect(formatDuration(83.4)).toBe('1 min 23.4 s');
  });
});

describe('parseTime', () => {
  it('reads the clock formats', () => {
    expect(parseTime('01:23.4')).toBe(83.4);
    expect(parseTime('1:23')).toBe(83);
    expect(parseTime('75:03.2')).toBe(4503.2);
    expect(parseTime('1:15:03.2')).toBe(4503.2);
  });
  it('reads plain seconds', () => {
    expect(parseTime('83.4')).toBe(83.4);
    expect(parseTime('83,4')).toBe(83.4);
    expect(parseTime(' 83.4 s ')).toBe(83.4);
    expect(parseTime('0')).toBe(0);
  });
  it('refuses what it cannot read instead of guessing', () => {
    for (const bad of ['', 'abc', '1:75', '1:2:3:4', '-5', '1:-2', '1:60:00', ':30', '1::30', '12:3x']) expect(parseTime(bad)).toBeNull();
  });
  it('round-trips with formatTime', () => {
    for (const t of [0, 0.1, 9.9, 59.9, 60, 83.4, 599.9, 3599.9, 4503.2]) expect(parseTime(formatTime(t))).toBe(t);
  });
});

describe('frames at an assumed rate', () => {
  it('sanitises the frame rate', () => {
    expect(sanitiseFps(25)).toBe(25);
    expect(sanitiseFps('59.94')).toBe(59.94);
    expect(sanitiseFps(0)).toBe(DEFAULT_FPS);
    expect(sanitiseFps('x')).toBe(DEFAULT_FPS);
    expect(sanitiseFps(undefined)).toBe(DEFAULT_FPS);
    expect(sanitiseFps(100000)).toBe(240);
  });
  it('maps time to frames and back', () => {
    expect(frameIndex(1, 30)).toBe(30);
    expect(frameIndex(1.02, 30)).toBe(30);
    expect(frameIndex(0.1, 30)).toBe(3);
    expect(frameTime(30, 30)).toBe(1);
  });
  it('steps whole frames from a frame start', () => {
    expect(stepFrames(1, 1, 30)).toBeCloseTo(31 / 30, 6);
    expect(stepFrames(1, -1, 30)).toBeCloseTo(29 / 30, 6);
    expect(stepFrames(1, 5, 25)).toBeCloseTo(1.2, 6);
  });
  it('snaps to the grid when stepping from between frames', () => {
    expect(stepFrames(1.01, 1, 30)).toBeCloseTo(31 / 30, 6);   // start of the next frame
    expect(stepFrames(1.01, -1, 30)).toBeCloseTo(1, 6);        // start of the current frame
  });
  it('does not drift over many steps and comes back', () => {
    let t = 0;
    for (let i = 0; i < 900; i++) t = stepFrames(t, 1, 30);
    expect(t).toBeCloseTo(30, 5);
    for (let i = 0; i < 900; i++) t = stepFrames(t, -1, 30);
    expect(t).toBe(0);
  });
  it('stays inside the file', () => {
    expect(stepFrames(0, -1, 30, 10)).toBe(0);
    expect(stepFrames(9.99, 1, 30, 10)).toBe(10);
    expect(nudge(2, -5, 10)).toBe(0);
    expect(nudge(8, 5, 10)).toBe(10);
    expect(nudge(8, 5)).toBe(13);
    expect(clampTime(Number.NaN, 10)).toBe(0);
    expect(clampTime(5, Infinity)).toBe(5);
  });
  it('walks the speed ladder', () => {
    expect(nextSpeed(1, 1)).toBe(1.25);
    expect(nextSpeed(1, -1)).toBe(0.75);
    expect(nextSpeed(2, 1)).toBe(2);
    expect(nextSpeed(0.25, -1)).toBe(0.25);
  });
});

describe('in and out points', () => {
  it('sets in then out', () => {
    const a = setInPoint(EMPTY_IN_OUT, 3.456);
    expect(a.io).toEqual({ in: 3.46, out: null });
    const b = setOutPoint(a.io, 7);
    expect(b.io).toEqual({ in: 3.46, out: 7 });
    expect(b.message).toBeNull();
  });
  it('refuses an out point that is not after the in point', () => {
    const a = setInPoint(EMPTY_IN_OUT, 5).io;
    const b = setOutPoint(a, 5);
    expect(b.io).toEqual(a);
    expect(b.message).toMatch(/after the in point/);
    expect(setOutPoint(a, 2).io.out).toBeNull();
  });
  it('clears a stale out point when the in point moves past it', () => {
    const r = setInPoint({ in: 1, out: 4 }, 6);
    expect(r.io).toEqual({ in: 6, out: null });
    expect(r.message).not.toBeNull();
    expect(setInPoint({ in: 1, out: 4 }, 2).io).toEqual({ in: 2, out: 4 });
  });
  it('rounds to the centisecond', () => {
    expect(roundTime(1.23456)).toBe(1.23);
  });
});
