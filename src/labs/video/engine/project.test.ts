import { describe, expect, it } from 'vitest';
import { getRink, insideRink } from '../../../rink/geometry.ts';
import {
  addClip, addMarker, addPeriod, addSample, addTrack, allTags, checkClipRange, cleanPos, createProject, decisionsFor, directionAt, formatBytes,
  knownPlayers, makeId, matchFile, newDecision, parseTags, periodAt, removeClip, removeDecision, removeMarker, removePeriod, removeSample, removeTrack,
  setPeriodDirection, setReportSection, targetTime, toScreen, toStored, updateClip, updateMarker, updateTrack, upsertDecision,
  type VideoProject,
} from './project.ts';

const FILE = { name: 'game.mp4', size: 123456, duration: 600 };
const blank = (): VideoProject => createProject({ id: 'vp-test', file: FILE, now: '2026-01-01T00:00:00.000Z' });

describe('createProject', () => {
  it('starts empty with the default vocabulary and one period', () => {
    const p = blank();
    expect(p.title).toBe('game');
    expect(p.format).toBe('hockey-academy-video-project');
    expect(p.fps).toBe(30);
    expect(p.markers).toEqual([]);
    expect(p.clips).toEqual([]);
    expect(p.periods).toEqual([{ id: 'p1', from: 0, attackA: 1 }]);
    expect(p.categories.length).toBeGreaterThanOrEqual(12);
  });
  it('stores a description of the file and nothing of its content', () => {
    expect(Object.keys(blank().file!).sort()).toEqual(['duration', 'name', 'size']);
  });
  it('makes distinct ids', () => {
    expect(new Set(Array.from({ length: 500 }, () => makeId('m'))).size).toBe(500);
  });
});

describe('recognising the file again', () => {
  it('accepts the same file', () => {
    expect(matchFile(FILE, { name: 'game.mp4', size: 123456, duration: 600.1 }).status).toBe('same');
    expect(matchFile(FILE, { name: 'game.mp4', size: 123456 }).status).toBe('same'); // duration not known yet
  });
  it('notices a renamed copy', () => {
    const m = matchFile(FILE, { name: 'game (1).mp4', size: 123456, duration: 600 });
    expect(m.status).toBe('renamed');
    expect(m.differences.map((d) => d.field)).toEqual(['name']);
  });
  it('warns when size or duration differ', () => {
    expect(matchFile(FILE, { name: 'game.mp4', size: 999, duration: 600 }).status).toBe('different');
    const m = matchFile(FILE, { name: 'other.mp4', size: 123456, duration: 590 });
    expect(m.status).toBe('different');
    expect(m.differences.map((d) => d.field)).toEqual(['name', 'duration']);
    expect(m.differences[1]).toEqual({ field: 'duration', expected: '600.00 s', actual: '590.00 s' });
  });
  it('has nothing to compare when no file was recorded', () => {
    expect(matchFile(null, { name: 'a', size: 1 }).status).toBe('unrecorded');
  });
  it('formats sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(5 * 1024 ** 2)).toBe('5.0 MB');
    expect(formatBytes(3 * 1024 ** 3)).toBe('3.00 GB');
  });
});

describe('markers', () => {
  it('keeps markers sorted by time whatever the order of entry', () => {
    let p = blank();
    p = addMarker(p, { t: 30, category: 'turnover' }, 'b');
    p = addMarker(p, { t: 10, category: 'face-off' }, 'a');
    p = addMarker(p, { t: 20.004, category: 'shot-attempt' }, 'c');
    expect(p.markers.map((m) => m.id)).toEqual(['a', 'c', 'b']);
    expect(p.markers[1].t).toBe(20);
    expect(p.markers[0].note).toBe('');
  });
  it('does not mutate the project it was given', () => {
    const p = blank();
    const q = addMarker(p, { t: 1, category: 'other' }, 'x');
    expect(p.markers).toEqual([]);
    expect(q).not.toBe(p);
  });
  it('stores only the fields that were given', () => {
    const p = addMarker(blank(), { t: 5, category: 'other', player: '  ', outcome: '' }, 'x');
    expect(p.markers[0]).toEqual({ id: 'x', t: 5, category: 'other', note: '' });
  });
  it('updates, re-sorts and clears optional fields', () => {
    let p = addMarker(blank(), { t: 5, category: 'entry-carried', team: 'A', player: '#9', outcome: 'controlled', pos: { x: 8, y: 2 } }, 'x');
    p = addMarker(p, { t: 9, category: 'other' }, 'y');
    p = updateMarker(p, 'x', { t: 12, team: undefined, outcome: undefined, pos: undefined, note: 'late' });
    expect(p.markers.map((m) => m.id)).toEqual(['y', 'x']);
    expect(p.markers[1]).toEqual({ id: 'x', t: 12, category: 'entry-carried', player: '#9', note: 'late' });
    expect(updateMarker(p, 'missing', { t: 1 })).toBe(p);
  });
  it('keeps positions on the ice, to the decimetre', () => {
    const p = addMarker(blank(), { t: 1, category: 'other', pos: { x: 500, y: 3.14159 } }, 'x');
    const pos = p.markers[0].pos!;
    expect(insideRink(getRink('NHL'), pos, -0.06)).toBe(true);
    expect(pos.y).toBe(3.1);
    expect(cleanPos({ x: Number.NaN, y: 1.26 }, 'NHL')).toEqual({ x: 0, y: 1.3 });
  });
  it('removes a marker together with its decision analyses', () => {
    let p = addMarker(blank(), { t: 5, category: 'other' }, 'x');
    p = upsertDecision(p, newDecision({ kind: 'marker', id: 'x' }, 'd1'));
    p = removeMarker(p, 'x');
    expect(p.markers).toEqual([]);
    expect(p.decisions).toEqual([]);
  });
  it('lists the players named so far', () => {
    let p = addMarker(blank(), { t: 1, category: 'other', player: '#19' }, 'a');
    p = addMarker(p, { t: 2, category: 'other', player: '#9' }, 'b');
    p = addTrack(p, { player: '#9' }, 't1');
    expect(knownPlayers(p)).toEqual(['#9', '#19']);
  });
});

describe('clips', () => {
  it('explains why a range is not acceptable', () => {
    expect(checkClipRange(null, 5)).toMatch(/in point/);
    expect(checkClipRange(1, null)).toMatch(/out point/);
    expect(checkClipRange(5, 5)).toMatch(/end after/);
    expect(checkClipRange(5, 4)).toMatch(/end after/);
    expect(checkClipRange(5.001, 5.004)).toMatch(/end after/); // equal once rounded
    expect(checkClipRange(-1, 4)).toMatch(/before 0/);
    expect(checkClipRange(1, 700, 600)).toMatch(/beyond the end/);
    expect(checkClipRange(1, 600.02, 600)).toBeNull();
    expect(checkClipRange(1, 4)).toBeNull();
  });
  it('never stores a clip that does not end after it starts', () => {
    const p = blank();
    expect(() => addClip(p, { start: 5, end: 5 })).toThrow(RangeError);
    expect(() => addClip(p, { start: 5, end: 2 })).toThrow(RangeError);
    const q = addClip(p, { start: 2, end: 5 }, 'c1');
    expect(() => updateClip(q, 'c1', { end: 1 })).toThrow(RangeError);
    expect(() => updateClip(q, 'c1', { start: 5 })).toThrow(RangeError);
    expect(q.clips[0]).toEqual({ id: 'c1', start: 2, end: 5, title: 'Clip 1', tags: [], note: '' });
  });
  it('keeps clips sorted by start, then end', () => {
    let p = blank();
    p = addClip(p, { start: 20, end: 30 }, 'c');
    p = addClip(p, { start: 5, end: 12 }, 'b');
    p = addClip(p, { start: 5, end: 8 }, 'a');
    expect(p.clips.map((c) => c.id)).toEqual(['a', 'b', 'c']);
    p = updateClip(p, 'c', { start: 1, end: 2 });
    expect(p.clips.map((c) => c.id)).toEqual(['c', 'a', 'b']);
  });
  it('allows clips to overlap each other', () => {
    let p = addClip(blank(), { start: 5, end: 12 }, 'a');
    p = addClip(p, { start: 8, end: 20 }, 'b');
    expect(p.clips.length).toBe(2);
  });
  it('cleans tags', () => {
    expect(parseTags('PP, breakout; pp ;; #forecheck ')).toEqual(['PP', 'breakout', 'forecheck']);
    let p = addClip(blank(), { start: 1, end: 2, tags: ['pp', 'PP', ' b '] }, 'a');
    p = addClip(p, { start: 3, end: 4, tags: ['a'] }, 'b');
    expect(p.clips[0].tags).toEqual(['pp', 'b']);
    expect(allTags(p)).toEqual(['a', 'b', 'pp']);
  });
  it('removes a clip together with its decision analyses', () => {
    let p = addClip(blank(), { start: 1, end: 2 }, 'a');
    p = upsertDecision(p, newDecision({ kind: 'clip', id: 'a' }, 'd1'));
    expect(removeClip(p, 'a').decisions).toEqual([]);
  });
});

describe('decision analyses', () => {
  it('must be attached to something that exists', () => {
    expect(() => upsertDecision(blank(), newDecision({ kind: 'marker', id: 'nope' }))).toThrow(RangeError);
  });
  it('are added, replaced and ordered by where their target sits on the video', () => {
    let p = addMarker(blank(), { t: 50, category: 'turnover' }, 'm1');
    p = addClip(p, { start: 10, end: 20 }, 'c1');
    p = upsertDecision(p, { ...newDecision({ kind: 'marker', id: 'm1' }, 'd1'), situation: '2-on-1', options: [' pass ', '', 'shoot'] });
    p = upsertDecision(p, newDecision({ kind: 'clip', id: 'c1' }, 'd2'));
    expect(p.decisions.map((d) => d.id)).toEqual(['d2', 'd1']);
    expect(p.decisions[1].options).toEqual(['pass', 'shoot']);
    p = upsertDecision(p, { ...p.decisions[1], decision: 'shot' });
    expect(p.decisions.length).toBe(2);
    expect(decisionsFor(p, { kind: 'marker', id: 'm1' })[0].decision).toBe('shot');
    expect(targetTime(p, { kind: 'clip', id: 'c1' })).toEqual({ t: 10, end: 20 });
    expect(targetTime(p, { kind: 'marker', id: 'm1' })).toEqual({ t: 50 });
    expect(targetTime(p, { kind: 'marker', id: 'gone' })).toBeNull();
    expect(removeDecision(p, 'd1').decisions.map((d) => d.id)).toEqual(['d2']);
  });
});

describe('manual tracks', () => {
  it('keeps samples ordered by time however they are clicked', () => {
    let p = addTrack(blank(), { player: '#9', team: 'A' }, 't1');
    p = addSample(p, 't1', { t: 2, x: 5, y: 0 });
    p = addSample(p, 't1', { t: 1, x: 0, y: 0 });
    p = addSample(p, 't1', { t: 3, x: 5.04, y: 4.06 });
    expect(p.tracks[0].samples).toEqual([{ t: 1, x: 0, y: 0 }, { t: 2, x: 5, y: 0 }, { t: 3, x: 5, y: 4.1 }]);
  });
  it('replaces a sample clicked again at the same instant', () => {
    let p = addTrack(blank(), { player: '#9' }, 't1');
    p = addSample(p, 't1', { t: 2, x: 5, y: 0 });
    p = addSample(p, 't1', { t: 2.001, x: 6, y: 1 });
    expect(p.tracks[0].samples).toEqual([{ t: 2, x: 6, y: 1 }]);
    expect(removeSample(p, 't1', 2).tracks[0].samples).toEqual([]);
  });
  it('renames, re-teams and removes tracks', () => {
    let p = addTrack(blank(), { player: '', team: 'B' }, 't1');
    expect(p.tracks[0].player).toBe('Player 1');
    p = updateTrack(p, 't1', { player: '#4', team: undefined });
    expect(p.tracks[0]).toEqual({ id: 't1', player: '#4', samples: [] });
    expect(removeTrack(p, 't1').tracks).toEqual([]);
  });
});

describe('periods and the normalised frame', () => {
  it('stores a click unchanged when Team A attacks right, turned by 180° when it attacks left', () => {
    expect(toStored({ x: 20, y: -5 }, 1)).toEqual({ x: 20, y: -5 });
    expect(toStored({ x: 20, y: -5 }, -1)).toEqual({ x: -20, y: 5 });
    expect(toScreen(toStored({ x: 20, y: -5 }, -1), -1)).toEqual({ x: 20, y: -5 });
    expect(Object.is(toStored({ x: 0, y: 0 }, -1).x, 0)).toBe(true); // no negative zero in the records
  });
  it('finds the period a time falls in', () => {
    let p = addPeriod(blank(), 200, 'p2');
    p = addPeriod(p, 400, 'p3');
    expect(p.periods.map((x) => [x.id, x.from, x.attackA])).toEqual([['p1', 0, 1], ['p2', 200, -1], ['p3', 400, 1]]);
    expect(periodAt(p, 0).id).toBe('p1');
    expect(periodAt(p, 199.99).id).toBe('p1');
    expect(periodAt(p, 200).id).toBe('p2');
    expect(directionAt(p, 450)).toBe(1);
  });
  it('ignores a period at 0 or on an existing boundary', () => {
    const p = addPeriod(blank(), 200, 'p2');
    expect(addPeriod(p, 0)).toBe(p);
    expect(addPeriod(p, 200)).toBe(p);
  });
  it('keeps as-seen positions when a direction is corrected afterwards', () => {
    // The student clicked (20, −5) on screen while the period was (wrongly) set to "A attacks right".
    let p = addMarker(blank(), { t: 50, category: 'shot-attempt', pos: toStored({ x: 20, y: -5 }, 1) }, 'm');
    p = addTrack(p, { player: '#9' }, 't');
    p = addSample(p, 't', { t: 60, ...toStored({ x: 10, y: 3 }, 1) });
    const fixed = setPeriodDirection(p, 'p1', -1);
    expect(fixed.markers[0].pos).toEqual({ x: -20, y: 5 });
    expect(fixed.tracks[0].samples[0]).toEqual({ t: 60, x: -10, y: -3 });
    // what the student sees on the as-seen diagram has not moved
    expect(toScreen(fixed.markers[0].pos!, directionAt(fixed, 50))).toEqual({ x: 20, y: -5 });
    expect(setPeriodDirection(fixed, 'p1', -1)).toBe(fixed);
    expect(setPeriodDirection(fixed, 'p1', 1).markers[0].pos).toEqual({ x: 20, y: -5 });
  });
  it('re-normalises only what lies in the period that changed', () => {
    let p = addMarker(blank(), { t: 50, category: 'other', pos: { x: 20, y: -5 } }, 'early');
    p = addMarker(p, { t: 250, category: 'other', pos: { x: 20, y: -5 } }, 'late');
    p = addPeriod(p, 200, 'p2'); // the second period is played the other way
    expect(p.markers.find((m) => m.id === 'early')!.pos).toEqual({ x: 20, y: -5 });
    expect(p.markers.find((m) => m.id === 'late')!.pos).toEqual({ x: -20, y: 5 });
    const back = removePeriod(p, 'p2');
    expect(back.markers.find((m) => m.id === 'late')!.pos).toEqual({ x: 20, y: -5 });
    expect(removePeriod(back, 'p1')).toBe(back); // the first period stays
  });
});

describe('report sections', () => {
  it('sets one section and leaves the others', () => {
    const p = setReportSection(blank(), 'patterns', 'Three of four entries were carried.');
    expect(p.report.patterns).toBe('Three of four entries were carried.');
    expect(p.report.context).toBe('');
  });
});
