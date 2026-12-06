import { describe, expect, it } from 'vitest';
import { CLIP_COLUMNS, clipsCsv, csvCell, exportBaseName, MARKER_COLUMNS, markersCsv, parseCsv, toCsv, TRACK_COLUMNS, tracksCsv } from './csv.ts';
import { addClip, addMarker, addPeriod, addSample, addTrack, createProject } from './project.ts';

function sample() {
  let p = createProject({ id: 'vp', title: 'U15 — Home vs. Away (Period 2)!', file: { name: 'g.mp4', size: 1, duration: 600 }, now: '2026-01-01T00:00:00.000Z' });
  p = { ...p, teams: { A: 'Blues', B: 'Reds' } };
  p = addPeriod(p, 300, 'p2');
  p = addMarker(p, { t: 83.46, category: 'entry-carried', team: 'A', player: '#9', outcome: 'controlled', pos: { x: 8.04, y: -3 }, note: 'wide lane, "soft" gap\nsecond line' }, 'm1');
  p = addMarker(p, { t: 4503.2, category: 'turnover', note: '' }, 'm2');
  p = addClip(p, { start: 80, end: 91.5, title: 'Entry, then cycle', tags: ['entry', 'cycle'], note: '' }, 'c1');
  p = addTrack(p, { player: '#9', team: 'A' }, 't1');
  p = addSample(p, 't1', { t: 1, x: 3, y: 4 });
  p = addSample(p, 't1', { t: 0, x: 0, y: 0 });
  p = addSample(p, 't1', { t: 3, x: 3, y: 10 });
  return p;
}

describe('csv cells', () => {
  it('quotes only when needed and doubles quotes', () => {
    expect(csvCell('plain')).toBe('plain');
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('two\nlines')).toBe('"two\nlines"');
    expect(csvCell(' padded')).toBe('" padded"');
    expect(csvCell(undefined)).toBe('');
    expect(csvCell(null)).toBe('');
    expect(csvCell(3.5)).toBe('3.5');
    expect(csvCell(Number.NaN)).toBe('');
  });
  it('round-trips through the reader', () => {
    const rows = [['a,b', 'x "y" z', 'line\r\nbreak', ''], ['1', '', ' ', 'é–“']];
    expect(parseCsv(toCsv(['c1', 'c2', 'c3', 'c4'], rows))).toEqual([['c1', 'c2', 'c3', 'c4'], ...rows]);
  });
});

describe('markers csv', () => {
  const rows = parseCsv(markersCsv(sample()));
  it('has the stable header', () => {
    expect(rows[0]).toEqual([...MARKER_COLUMNS]);
    expect(rows[0]).toEqual(['id', 't_seconds', 't_clock', 'period', 'category_id', 'category', 'outcome', 'team', 'team_name', 'player', 'x_norm_m', 'y_norm_m', 'note']);
  });
  it('gives every timestamp as seconds and as mm:ss.t', () => {
    expect(rows[1].slice(0, 4)).toEqual(['m1', '83.46', '01:23.4', '1']);
    expect(rows[2].slice(0, 4)).toEqual(['m2', '4503.20', '75:03.2', '2']);
  });
  it('writes labels, team names, positions and awkward notes intact', () => {
    expect(rows[1].slice(4)).toEqual(['entry-carried', 'Zone entry — carried', 'controlled', 'A', 'Blues', '#9', '8.0', '-3.0', 'wide lane, "soft" gap\nsecond line']);
    expect(rows[2].slice(4)).toEqual(['turnover', 'Turnover', '', '', '', '', '', '', '']);
  });
  it('has one row per marker and the same number of cells in each', () => {
    expect(rows.length).toBe(3);
    expect(rows.every((r) => r.length === MARKER_COLUMNS.length)).toBe(true);
  });
  it('is just a header for an empty project', () => {
    expect(markersCsv(createProject({ id: 'e' }))).toBe(MARKER_COLUMNS.join(',') + '\r\n');
  });
});

describe('clips csv', () => {
  it('writes start, end and duration', () => {
    const rows = parseCsv(clipsCsv(sample()));
    expect(rows[0]).toEqual([...CLIP_COLUMNS]);
    expect(rows[1]).toEqual(['c1', '80.00', '01:20.0', '91.50', '01:31.5', '11.50', 'Entry, then cycle', 'entry; cycle', '']);
  });
});

describe('tracks csv', () => {
  it('writes one row per sample in time order with estimate columns from the previous sample', () => {
    const rows = parseCsv(tracksCsv(sample()));
    expect(rows[0]).toEqual([...TRACK_COLUMNS]);
    expect(rows[0].filter((c) => c.includes('estimate')).length).toBe(2);
    expect(rows.slice(1)).toEqual([
      ['t1', '#9', 'A', '1', '0.00', '00:00.0', '0.0', '0.0', '', ''],
      ['t1', '#9', 'A', '2', '1.00', '00:01.0', '3.0', '4.0', '5.00', '5.00'],
      ['t1', '#9', 'A', '3', '3.00', '00:03.0', '3.0', '10.0', '6.00', '3.00'],
    ]);
  });
});

describe('export file names', () => {
  it('are safe for a file system', () => {
    expect(exportBaseName(sample())).toBe('u15-home-vs-away-period-2');
    expect(exportBaseName({ ...sample(), title: '???' })).toBe('video-analysis');
  });
});
