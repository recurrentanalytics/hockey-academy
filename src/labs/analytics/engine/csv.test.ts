import { describe, expect, it } from 'vitest';
import { csvCell, detectDelimiter, eventsToCsv, importShots, parseClock, parseCsv, parseFlag, parseNumber, parseResult, suggestMapping, toCsv, type ImportOptions } from './csv.ts';
import { simulateSeason } from './simulate.ts';

const OPT: ImportOptions = { units: 'm', standard: 'NHL', mirror: true };

describe('parseCsv', () => {
  it('plain table', () => {
    const t = parseCsv('a,b,c\n1,2,3\n4,5,6\n');
    expect(t.header).toEqual(['a', 'b', 'c']);
    expect(t.rows).toEqual([['1', '2', '3'], ['4', '5', '6']]);
    expect(t.warnings).toEqual([]);
  });
  it('quotes, doubled quotes, delimiters and line breaks inside quotes', () => {
    const t = parseCsv('name,note\n"Maple, HC","said ""hello"""\n"two\nlines",x\n');
    expect(t.rows).toEqual([['Maple, HC', 'said "hello"'], ['two\nlines', 'x']]);
  });
  it('BOM, CRLF, lone CR, blank lines, no trailing newline, surrounding blanks', () => {
    expect(parseCsv('﻿a,b\r\n1,2\r\n\r\n3,4').rows).toEqual([['1', '2'], ['3', '4']]);
    expect(parseCsv('a,b\r1,2\r3,4\r').rows).toEqual([['1', '2'], ['3', '4']]);
    expect(parseCsv('a , b\n 1 ,2 \n').header).toEqual(['a', 'b']);
    expect(parseCsv('a,b\n" kept ",2\n').rows[0][0]).toBe(' kept ');
  });
  it('semicolon and tab delimiters are detected; an explicit delimiter is respected', () => {
    expect(detectDelimiter('a;b;c\n1;2;3')).toBe(';');
    expect(detectDelimiter('a\tb\n1\t2')).toBe('\t');
    expect(detectDelimiter('"a;b",c\n')).toBe(',');
    expect(detectDelimiter('single')).toBe(',');
    expect(parseCsv('x;y\n1,5;2,5\n').rows).toEqual([['1,5', '2,5']]);
    expect(parseCsv('a;b\n1;2\n', { delimiter: ',' }).header).toEqual(['a;b']);
  });
  it('ragged rows, duplicate and empty header names are repaired and reported', () => {
    const t = parseCsv('a,a,,d\n1,2\n1,2,3,4,5\n');
    expect(t.header).toEqual(['a', 'a (2)', 'column 3', 'd']);
    expect(t.rows).toEqual([['1', '2', '', ''], ['1', '2', '3', '4']]);
    expect(t.warnings.join(' ')).toMatch(/fewer fields/);
    expect(t.warnings.join(' ')).toMatch(/more fields/);
    expect(t.warnings.join(' ')).toMatch(/Duplicate column/);
  });
  it('empty input and unterminated quote', () => {
    expect(parseCsv('').warnings).toContain('The file is empty.');
    expect(parseCsv('a,b\n"open,2\n3,4').warnings.join(' ')).toMatch(/never closed/);
  });
  it('header: false', () => {
    const t = parseCsv('1,2\n3,4', { header: false });
    expect(t.header).toEqual(['column 1', 'column 2']);
    expect(t.rows).toHaveLength(2);
  });
});

describe('toCsv', () => {
  it('quotes only what needs it and round-trips', () => {
    expect(csvCell('plain')).toBe('plain');
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "x"')).toBe('"say ""x"""');
    expect(csvCell(true)).toBe('1');
    expect(csvCell(null)).toBe('');
    expect(csvCell(NaN)).toBe('');
    expect(csvCell(1.5)).toBe('1.5');
    const rows = [['Maple, HC', 'line\nbreak', ' padded ', 'q"q'], ['1', '2', '3', '']];
    const back = parseCsv(toCsv(['a', 'b', 'c', 'd'], rows));
    expect(back.rows).toEqual(rows);
    expect(parseCsv(toCsv(['a', 'b'], [['x;y', 'z']], ';')).rows).toEqual([['x;y', 'z']]);
  });
});

describe('value readers', () => {
  it('numbers', () => {
    expect(parseNumber('12.5')).toBe(12.5);
    expect(parseNumber(' -3 ')).toBe(-3);
    expect(parseNumber('12,5')).toBe(12.5);
    expect(parseNumber('1e2')).toBe(100);
    expect(parseNumber('')).toBeNaN();
    expect(parseNumber('abc')).toBeNaN();
    expect(parseNumber('1,234,567')).toBeNaN();
    expect(parseNumber('0x10')).toBeNaN();
  });
  it('flags, clocks, results', () => {
    expect(parseFlag('TRUE')).toBe(true); expect(parseFlag('0')).toBe(false); expect(parseFlag('')).toBe(false); expect(parseFlag('maybe')).toBeNull();
    expect(parseClock('12:34')).toBe(754); expect(parseClock('754.5')).toBe(754.5); expect(parseClock('x')).toBeNaN();
    expect(parseResult('GOAL')).toBe('goal'); expect(parseResult('Shot on Goal')).toBe('saved'); expect(parseResult('MISSED_SHOT')).toBe('missed');
    expect(parseResult('blocked-shot')).toBe('blocked'); expect(parseResult('faceoff')).toBeNull();
  });
});

describe('column mapping', () => {
  it('suggests fields from common header spellings', () => {
    const m = suggestMapping(['Game_ID', 'Period', 'xCoord', 'yCoord', 'Event', 'Team', 'Shot Type', 'isRebound', 'other']);
    expect(m).toMatchObject({ game: 'Game_ID', period: 'Period', x: 'xCoord', y: 'yCoord', result: 'Event', team: 'Team', type: 'Shot Type', rebound: 'isRebound' });
    expect(m.goal).toBeUndefined();
    expect(suggestMapping(['a', 'b'])).toEqual({});
  });
});

describe('importShots', () => {
  it('round trip: an exported simulated season imports back as the same events', () => {
    const s = simulateSeason({ teams: 6, gamesPerTeam: 10 }, 12);
    const csv = eventsToCsv(s.events, s.teams, 'NHL');
    const table = parseCsv(csv);
    expect(table.rows).toHaveLength(s.events.length);
    const mapping = suggestMapping(table.header);
    expect(mapping).toMatchObject({ x: 'x_m', y: 'y_m', result: 'result', team: 'team', opponent: 'opponent', game: 'game', time: 'time_s', type: 'type' });
    const r = importShots(table, mapping, OPT);
    expect(r.ok).toBe(true);
    expect(r.rowsKept).toBe(s.events.length);
    expect(r.teams.map((t) => t.name)).toEqual(s.teams.map((t) => t.code).sort());
    const code = (list: typeof r.teams, i: number) => list[i].name;
    for (const i of [0, 17, 500, s.events.length - 1]) {
      const a = s.events[i], b = r.events[i];
      expect(b).toMatchObject({ game: a.game, period: a.period, t: a.t, x: a.x, y: a.y, type: a.type, rebound: a.rebound, rush: a.rush, result: a.result, home: a.home, strength: '5v5' });
      expect(code(r.teams, b.team)).toBe(s.teams[a.team].code);
      expect(code(r.teams, b.opp)).toBe(s.teams[a.opp].code);
      expect(b.pTrue).toBeUndefined();
    }
    expect(r.messages.filter((m) => m.level !== 'info')).toEqual([]);
  });
  it('truth columns are exported only on request', () => {
    const s = simulateSeason({ teams: 4, gamesPerTeam: 2 }, 3);
    expect(parseCsv(eventsToCsv(s.events, s.teams, 'NHL')).header).not.toContain('p_true');
    const t = parseCsv(eventsToCsv(s.events, s.teams, 'NHL', true));
    expect(t.header.slice(-2)).toEqual(['p_true', 'hidden_pass']);
    expect(parseNumber(t.rows[0][t.header.indexOf('p_true')])).toBeCloseTo(s.events[0].pTrue!, 4);
  });
  it('feet are converted, negative-x shots mirrored, and the opponent inferred from the game', () => {
    const table = parseCsv('game,team,x,y,event\n7,AAA,60,10,GOAL\n7,BBB,-60,-10,SHOT\n7,AAA,89,0,MISSED_SHOT\n');
    const r = importShots(table, suggestMapping(table.header), { units: 'ft', standard: 'NHL', mirror: true });
    expect(r.ok).toBe(true);
    expect(r.events[0].x).toBeCloseTo(18.29, 2);
    expect(r.events[0].y).toBeCloseTo(3.05, 2);
    expect(r.events[1].x).toBeCloseTo(18.29, 2);
    expect(r.events[1].y).toBeCloseTo(3.05, 2);
    expect(r.events.map((e) => e.result)).toEqual(['goal', 'saved', 'missed']);
    expect(r.teams.map((t) => t.code)).toEqual(['AAA', 'BBB']);
    expect(r.events[0].opp).toBe(1); expect(r.events[1].opp).toBe(0);
    expect(r.events[0].game).toBe(7);
    const text = r.messages.map((m) => m.text).join('\n');
    expect(text).toMatch(/inferred for 3 shot/);
    expect(text).toMatch(/1 shot\(s\) recorded at x < 0 were reflected/);
    expect(text).toMatch(/feet to metres/);
    expect(text).toMatch(/behind the goal line/);
    const noMirror = importShots(table, suggestMapping(table.header), { units: 'ft', standard: 'NHL', mirror: false });
    expect(noMirror.events[1].x).toBeLessThan(0);
  });
  it('a file in feet read as metres is flagged', () => {
    const table = parseCsv('x,y,goal\n60,30,1\n75,-20,0\n40,5,0\n');
    const r = importShots(table, suggestMapping(table.header), OPT);
    expect(r.ok).toBe(true);
    expect(r.messages.find((m) => m.level === 'warning' && /probably in feet/.test(m.text))).toBeTruthy();
  });
  it('goal-flag-only files, missing team and game columns are accepted with warnings', () => {
    const rows = Array.from({ length: 250 }, (_, i) => `${10 + (i % 15)},${(i % 9) - 4},${i % 11 === 0 ? 1 : 0}`).join('\n');
    const table = parseCsv(`x,y,goal\n${rows}\n`);
    const r = importShots(table, suggestMapping(table.header), OPT);
    expect(r.ok).toBe(true);
    expect(r.rowsKept).toBe(250);
    expect(new Set(r.events.map((e) => e.game)).size).toBe(3);
    expect(r.events.filter((e) => e.result === 'goal')).toHaveLength(23);
    expect(r.events.every((e) => e.result === 'goal' || e.result === 'saved')).toBe(true);
    expect(r.teams.map((t) => t.name)).toEqual(['All shots', 'Opponents (not recorded)']);
    const text = r.messages.filter((m) => m.level === 'warning').map((m) => m.text).join('\n');
    expect(text).toMatch(/Only a goal flag/); expect(text).toMatch(/No game column/); expect(text).toMatch(/No team column/); expect(text).toMatch(/defending team is unknown/);
  });
  it('bad rows are skipped and counted, with line numbers', () => {
    const table = parseCsv('x,y,result,team,opponent\nabc,1,goal,A,B\n10,2,faceoff,A,B\n10,2,goal,A,A\n12,3,save,A,B\n');
    const r = importShots(table, suggestMapping(table.header), OPT);
    expect(r.ok).toBe(true);
    expect(r.rowsRead).toBe(4); expect(r.rowsKept).toBe(1);
    const text = r.messages.map((m) => m.text).join('\n');
    expect(text).toMatch(/x or y is not a number \(line 2\)/);
    expect(text).toMatch(/result was not recognised.*\(line 3\)/);
    expect(text).toMatch(/shooting and defending team are the same \(line 4\)/);
  });
  it('errors: missing required mapping, unknown column, nothing usable, empty file', () => {
    const table = parseCsv('a,b,c\n1,2,goal\n');
    expect(importShots(table, {}, OPT).messages.at(-1)).toMatchObject({ level: 'error' });
    expect(importShots(table, { x: 'a', y: 'b' }, OPT).messages.at(-1)!.text).toMatch(/result column or a goal-flag/);
    expect(importShots(table, { x: 'a', y: 'zzz', result: 'c' }, OPT).messages.at(-1)!.text).toMatch(/not in the file/);
    expect(importShots(parseCsv('a,b,c\nx,y,goal\n'), { x: 'a', y: 'b', result: 'c' }, OPT).ok).toBe(false);
    expect(importShots(parseCsv('a,b,c\n'), { x: 'a', y: 'b', result: 'c' }, OPT).messages.at(-1)!.text).toMatch(/no rows/);
    expect(importShots(table, { x: 'a', y: 'b', result: 'c' }, OPT).ok).toBe(true);
  });
  it('non-numeric game ids and duplicate team codes are handled', () => {
    const table = parseCsv('game,team,opponent,x,y,result\nfinal,Maple North,Maple South,10,0,goal\n2024-A,Maple South,Maple North,12,1,save\n');
    const r = importShots(table, suggestMapping(table.header), OPT);
    expect(r.teams.map((t) => t.code)).toEqual(['MAP', 'MAP2']);
    expect(new Set(r.events.map((e) => e.game)).size).toBe(2);
    expect(r.events.every((e) => e.game > 0)).toBe(true);
  });
});
