import { describe, expect, it } from 'vitest';
import { assignBarLanes, assignLanes, fraction, timelineWindow } from './timeline.ts';

describe('timeline window', () => {
  it('shows the whole video when not zoomed', () => {
    expect(timelineWindow(40, 600, 0)).toEqual({ start: 0, end: 600 });
    expect(timelineWindow(40, 600, 900)).toEqual({ start: 0, end: 600 });
  });
  it('pages through the video when zoomed', () => {
    expect(timelineWindow(40, 600, 120)).toEqual({ start: 0, end: 120 });
    expect(timelineWindow(120, 600, 120)).toEqual({ start: 120, end: 240 });
    expect(timelineWindow(599, 600, 120)).toEqual({ start: 480, end: 600 });
    expect(timelineWindow(600, 600, 120)).toEqual({ start: 480, end: 600 });
  });
  it('survives an unknown duration', () => {
    expect(timelineWindow(5, Number.NaN, 30)).toEqual({ start: 0, end: 1 });
    expect(timelineWindow(5, Infinity, 30)).toEqual({ start: 0, end: 1 });
  });
  it('places a time inside the window', () => {
    expect(fraction(150, { start: 120, end: 240 })).toBe(0.25);
  });
});

describe('tick lanes', () => {
  it('keeps well-spaced ticks on the first lane', () => {
    expect(assignLanes([0, 10, 20], 5)).toEqual([0, 0, 0]);
  });
  it('moves ticks that would overlap to other lanes', () => {
    expect(assignLanes([0, 1, 2, 10], 5)).toEqual([0, 1, 2, 0]);
  });
  it('returns lanes in the order the times were given', () => {
    expect(assignLanes([10, 0, 1], 5)).toEqual([0, 0, 1]);
  });
  it('reuses the lane that has been free longest when all are busy', () => {
    expect(assignLanes([0, 1, 2, 3], 5, 3)).toEqual([0, 1, 2, 0]);
  });
});

describe('clip bar lanes', () => {
  it('puts clips that do not overlap on one lane', () => {
    expect(assignBarLanes([{ start: 0, end: 5 }, { start: 5, end: 9 }, { start: 20, end: 30 }])).toEqual([0, 0, 0]);
  });
  it('separates overlapping clips', () => {
    expect(assignBarLanes([{ start: 0, end: 10 }, { start: 4, end: 12 }, { start: 11, end: 15 }])).toEqual([0, 1, 0]);
  });
  it('answers in input order and copes with more overlaps than lanes', () => {
    expect(assignBarLanes([{ start: 4, end: 12 }, { start: 0, end: 10 }, { start: 5, end: 6 }], 2)).toEqual([1, 0, 0]);
  });
});
