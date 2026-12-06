import { describe, expect, it } from 'vitest';
import { exportProject, importProject } from './io.ts';
import { addClip, addMarker, addPeriod, addSample, addTrack, createProject, newDecision, setReportSection, upsertDecision } from './project.ts';

function full() {
  let p = createProject({ id: 'vp-1', title: 'Home v Away', file: { name: 'g.mp4', size: 2048, duration: 600 }, now: '2026-01-01T00:00:00.000Z', standard: 'IIHF', fps: 25 });
  p = { ...p, teams: { A: 'Blues', B: 'Reds' } };
  p = addPeriod(p, 300, 'p2');
  p = addMarker(p, { t: 83.4, category: 'entry-carried', team: 'A', player: '#9', outcome: 'controlled', pos: { x: 8, y: -3 }, note: 'n' }, 'm1');
  p = addMarker(p, { t: 200, category: 'turnover' }, 'm2');
  p = addClip(p, { start: 80, end: 91.5, title: 'Entry', tags: ['entry'] }, 'c1');
  p = upsertDecision(p, { ...newDecision({ kind: 'clip', id: 'c1' }, 'd1'), situation: 's', options: ['a', 'b'] });
  p = addTrack(p, { player: '#9', team: 'A' }, 't1');
  p = addSample(p, 't1', { t: 0, x: 0, y: 0 });
  p = addSample(p, 't1', { t: 1, x: 3, y: 4 });
  p = setReportSection(p, 'context', 'League game.');
  return p;
}

describe('json export and import', () => {
  it('round-trips a whole project unchanged', () => {
    const p = full();
    const r = importProject(exportProject(p), { now: p.updatedAt });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.project).toEqual(p);
      expect(r.warnings).toEqual([]);
    }
  });
  it('exports annotations and a description of the file — no video data', () => {
    const json = exportProject(full());
    const raw = JSON.parse(json);
    expect(Object.keys(raw).sort()).toEqual(['categories', 'clips', 'createdAt', 'decisions', 'file', 'format', 'fps', 'id', 'markers', 'periods', 'report', 'standard', 'teams', 'title', 'tracks', 'updatedAt', 'version']);
    expect(raw.file).toEqual({ name: 'g.mp4', size: 2048, duration: 600 });
    expect(json).not.toMatch(/blob:|data:video|base64/);
    expect(json.length).toBeLessThan(8000);
  });
  it('can give the imported project its own id', () => {
    const r = importProject(exportProject(full()), { newId: 'vp-copy' });
    expect(r.ok && r.project.id).toBe('vp-copy');
  });
  it('rejects what is not a project', () => {
    expect(importProject('not json')).toEqual({ ok: false, error: 'This is not valid JSON.' });
    expect(importProject('[]').ok).toBe(false);
    expect(importProject('{"format":"something-else"}').ok).toBe(false);
    const future = importProject(JSON.stringify({ ...full(), version: 2 }));
    expect(future.ok).toBe(false);
    if (!future.ok) expect(future.error).toMatch(/version/);
  });
  it('drops broken entries, says so, and keeps the rest', () => {
    const raw = JSON.parse(exportProject(full()));
    raw.markers.push({ id: 'bad1', t: 'soon', category: 'other' }, { id: 'bad2', t: -4, category: 'other' }, { id: 'm1', t: 1, category: 'other' }, null);
    raw.clips.push({ id: 'c-bad', start: 50, end: 50, title: 'zero length', tags: [], note: '' }, { id: 'c-bad2', start: 9, end: 3 });
    raw.decisions.push({ id: 'd-orphan', target: { kind: 'marker', id: 'gone' }, situation: '', options: [] });
    raw.tracks[0].samples.push({ t: 2, x: 'left', y: 0 });
    const r = importProject(JSON.stringify(raw));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.project.markers.map((m) => m.id)).toEqual(['m1', 'm2']);
    expect(r.project.clips.map((c) => c.id)).toEqual(['c1']);
    expect(r.project.decisions.map((d) => d.id)).toEqual(['d1']);
    expect(r.project.tracks[0].samples.length).toBe(2);
    expect(r.warnings).toEqual([
      '4 markers could not be read and were left out.',
      '2 clips could not be read and were left out.',
      '1 decision analysis could not be read and was left out.',
      '1 track sample could not be read and was left out.',
    ]);
  });
  it('repairs structure it can repair', () => {
    const raw = JSON.parse(exportProject(full()));
    raw.categories = 'none';
    raw.periods = [{ id: 'late', from: 300, attackA: -1 }];
    raw.fps = 'fast';
    raw.teams = { A: '', B: 7 };
    raw.report = { context: 'kept', other: 'ignored' };
    raw.markers[0].pos = { x: 9999, y: 0 };
    raw.markers[0].team = 'C';
    raw.file = { name: 'x.mp4' };
    const r = importProject(JSON.stringify(raw));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.project.categories.length).toBeGreaterThanOrEqual(12);
    expect(r.project.periods).toEqual([{ id: 'p0', from: 0, attackA: 1 }, { id: 'late', from: 300, attackA: -1 }]);
    expect(r.project.fps).toBe(30);
    expect(r.project.teams).toEqual({ A: 'Team A', B: 'Team B' });
    expect(r.project.report.context).toBe('kept');
    expect(Object.keys(r.project.report).length).toBe(6);
    expect(r.project.markers[0].pos!.x).toBeLessThanOrEqual(30.1);
    expect(r.project.markers[0].team).toBeUndefined();
    expect(r.project.file).toBeNull();
    expect(r.warnings.some((w) => /default set/.test(w))).toBe(true);
  });
});
