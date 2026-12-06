import { describe, expect, it } from 'vitest';
import { addClip, addMarker, createProject, newDecision, REPORT_KEYS, setReportSection, upsertDecision } from './project.ts';
import { clipReference, insertAt, markerReference, parseReferences, REPORT_SECTIONS, reportIsEmpty, reportMarkdown, reportWordCount, timeReference } from './report.ts';

function sample() {
  let p = createProject({ id: 'vp', title: 'Home v Away', file: { name: 'g.mp4', size: 2048, duration: 600 }, now: '2026-01-01T00:00:00.000Z' });
  p = { ...p, teams: { A: 'Blues', B: 'Reds' } };
  p = addMarker(p, { t: 83.4, category: 'entry-carried', team: 'A', player: '#9', outcome: 'controlled' }, 'm1');
  p = addMarker(p, { t: 200, category: 'turnover' }, 'm2');
  p = addClip(p, { start: 80, end: 91.5, title: 'Entry then cycle' }, 'c1');
  return p;
}

describe('report structure', () => {
  it('has the six sections, one per stored key, ending with limitations', () => {
    expect(REPORT_SECTIONS.map((s) => s.key)).toEqual([...REPORT_KEYS]);
    expect(REPORT_SECTIONS.map((s) => s.title)).toEqual(['Context', 'Observations', 'Patterns', 'Decision analysis', 'Conclusions', 'Limitations of the observation']);
  });
});

describe('references', () => {
  it('writes marker and clip references as literal timestamps', () => {
    const p = sample();
    expect(timeReference(83.4)).toBe('[01:23.4]');
    expect(timeReference(80, 91.5)).toBe('[01:20.0–01:31.5]');
    expect(markerReference(p.markers[0], p)).toBe('[01:23.4] Zone entry — carried (controlled) · Blues · #9');
    expect(markerReference(p.markers[1], p)).toBe('[03:20.0] Turnover');
    expect(clipReference(p.clips[0])).toBe('[01:20.0–01:31.5] “Entry then cycle”');
  });
  it('finds references in prose', () => {
    const pieces = parseReferences('At [01:23.4] the D pinches; see [01:20.0–01:31.5] and [3:05].');
    expect(pieces).toEqual([
      { type: 'text', text: 'At ' },
      { type: 'ref', text: '[01:23.4]', t: 83.4 },
      { type: 'text', text: ' the D pinches; see ' },
      { type: 'ref', text: '[01:20.0–01:31.5]', t: 80, end: 91.5 },
      { type: 'text', text: ' and ' },
      { type: 'ref', text: '[3:05]', t: 185 },
      { type: 'text', text: '.' },
    ]);
  });
  it('reads back exactly what it writes', () => {
    const p = sample();
    const text = `${markerReference(p.markers[0], p)}\n${clipReference(p.clips[0])}`;
    const refs = parseReferences(text).filter((x) => x.type === 'ref');
    expect(refs).toEqual([{ type: 'ref', text: '[01:23.4]', t: 83.4 }, { type: 'ref', text: '[01:20.0–01:31.5]', t: 80, end: 91.5 }]);
  });
  it('leaves other brackets and impossible times alone', () => {
    expect(parseReferences('[sic] and [1:75] and [link](url) and [12]')).toEqual([{ type: 'text', text: '[sic] and [1:75] and [link](url) and [12]' }]);
    expect(parseReferences('')).toEqual([]);
  });
  it('accepts a plain hyphen in a range and ignores a backwards range end', () => {
    expect(parseReferences('[00:10-00:20]')[0]).toMatchObject({ t: 10, end: 20 });
    expect(parseReferences('[00:20–00:10]')[0]).toEqual({ type: 'ref', text: '[00:20–00:10]', t: 20 });
  });
});

describe('inserting a reference', () => {
  it('adds spaces only where the prose needs them', () => {
    expect(insertAt('', 0, 0, '[00:10.0]')).toEqual({ text: '[00:10.0]', caret: 9 });
    expect(insertAt('See', 3, 3, '[00:10.0]')).toEqual({ text: 'See [00:10.0]', caret: 13 });
    expect(insertAt('See  here', 4, 4, '[00:10.0]').text).toBe('See [00:10.0] here');
    expect(insertAt('Seehere', 3, 3, 'X').text).toBe('See X here');
  });
  it('replaces a selection and tolerates a bad caret', () => {
    expect(insertAt('See THIS now', 4, 8, 'X').text).toBe('See X now');
    expect(insertAt('abc', 99, 120, 'X').text).toBe('abc X');
    expect(insertAt('abc', -5, -1, 'X').text).toBe('X abc');
  });
});

describe('markdown export', () => {
  it('writes every section, marking the unwritten ones', () => {
    let p = sample();
    expect(reportIsEmpty(p)).toBe(true);
    p = setReportSection(p, 'observations', 'At [01:23.4] the entry is carried wide.');
    expect(reportIsEmpty(p)).toBe(false);
    expect(reportWordCount(p)).toBe(7);
    const md = reportMarkdown(p, '2026-12-06');
    expect(md.startsWith('# Scouting report — Home v Away\n')).toBe(true);
    for (const s of REPORT_SECTIONS) expect(md).toContain(`## ${s.title}\n`);
    expect(md).toContain('At [01:23.4] the entry is carried wide.');
    expect(md.match(/_Not written yet\._/g)?.length).toBe(5);
    expect(md).toContain('- Footage: g.mp4 (2.0 KB, 10 min 0.0 s)');
    expect(md).toContain('- Teams: A = Blues; B = Reds');
    expect(md).toContain('- Exported: 2026-12-06');
    expect(md.endsWith('\n')).toBe(true);
    expect(md).not.toMatch(/\n{3,}/);
  });
  it('states the method honestly', () => {
    const md = reportMarkdown(sample(), '2026-12-06');
    expect(md).toMatch(/manual observation/i);
    expect(md).toMatch(/No automatic tracking or detection/);
  });
  it('appends the structured decision analyses under their section', () => {
    let p = sample();
    p = upsertDecision(p, {
      ...newDecision({ kind: 'clip', id: 'c1' }, 'd1'),
      situation: 'F1 carries wide\nagainst a flat D', options: ['drive the net', 'delay and hit the trailer'], decision: 'drove the net',
      outcome: 'shot from a bad angle', alternative: 'delay', principle: 'use the width the gap gives you',
    });
    p = upsertDecision(p, { ...newDecision({ kind: 'marker', id: 'm2' }, 'd2'), situation: 'blind pass' });
    const md = reportMarkdown(p, '2026-12-06');
    const section = md.slice(md.indexOf('## Decision analysis'), md.indexOf('## Conclusions'));
    expect(section).toContain('### [01:20.0–01:31.5] “Entry then cycle”');
    expect(section).toContain('- **Situation:** F1 carries wide against a flat D');
    expect(section).toContain('- **Options available:**\n  - drive the net\n  - delay and hit the trailer');
    expect(section).toContain('- **Better alternative:** delay');
    expect(section).toContain('- **Principle involved:** use the width the gap gives you');
    expect(section).toContain('### [03:20.0] Turnover');
    expect(section).not.toContain('- **Outcome:** \n');
  });
});
