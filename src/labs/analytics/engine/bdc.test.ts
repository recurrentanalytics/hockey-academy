import { describe, expect, it } from 'vitest';
import { parseCsv } from './csv.ts';
import { bdcShots, detectBdc, entryOutcomes, readBdc } from './bdc.ts';

// Synthetic rows in the public layouts (made up for the test; no Stathletes data is stored in the repository).
const H21 = '"Date","Home Team","Away Team","Period","Clock","Home Team Skaters","Away Team Skaters","Home Team Goals","Away Team Goals","Team","Player","Event","X Coordinate","Y Coordinate","Detail 1","Detail 2","Detail 3","Detail 4","Player 2","X Coordinate 2","Y Coordinate 2"';
const r21 = (clock: string, team: string, event: string, x: number, y: number, d1 = '', d2 = '', hs = 5, as = 5, period = 1) =>
  `"2030-01-01","Home","Away","${period}","${clock}","${hs}","${as}","0","0","${team}","P","${event}","${x}","${y}","${d1}","${d2}",,,,,`;
const FILE21 = [H21,
  r21('19:50', 'Home', 'Zone Entry', 125, 40, 'Carried'),
  r21('19:45', 'Home', 'Shot', 180, 42.5, 'Wristshot', 'On Net'),
  r21('19:44', 'Home', 'Shot', 170, 30, 'Snapshot', 'Blocked'),
  r21('19:42', 'Away', 'Puck Recovery', 20, 40),
  r21('19:41', 'Home', 'Shot', 160, 20, 'Wristshot', 'Missed'),
  r21('19:40', 'Away', 'Dump In/Out', 30, 40),
  r21('19:30', 'Away', 'Zone Entry', 125, 40, 'Dumped'),
  r21('19:20', 'Away', 'Shot', 189, 42.5, 'Slapshot', 'Missed'),
  r21('18:00', 'Home', 'Zone Entry', 125, 40, 'Carried', '', 5, 4),
  r21('17:58', 'Home', 'Goal', 185, 42.5, 'Wristshot', 'On Net', 5, 4),
].join('\n');

const H22 = '"game_date","season_year","team_name","opp_team_name","venue","period","clock_seconds","situation_type","goals_for","goals_against","player_name","event","event_successful","x_coord","y_coord","event_type","player_name_2","x_coord_2","y_coord_2","event_detail_1","event_detail_2","event_detail_3"';
const FILE22 = [H22,
  '"1/1/2030","2030","A","B","home","1","1190","5 on 5","0","0","p","Zone Entry","t","125","40","Carried",,,,,,',
  '"1/1/2030","2030","A","B","home","1","1185","5 on 5","0","0","p","Shot","t","180","42","Snapshot",,,,"On Net","f","f"',
  '"1/1/2030","2030","B","A","away","1","1100","5 on 5","0","0","p","Zone Entry","f","125","40","Carried",,,,,,',
].join('\n');

describe('Big Data Cup reader', () => {
  it('recognises both layouts and nothing else', () => {
    expect(detectBdc(parseCsv(FILE21).header)).toBe('bdc-2021');
    expect(detectBdc(parseCsv(FILE22).header)).toBe('bdc-oly-2022');
    expect(detectBdc(['x', 'y', 'result'])).toBeNull();
    expect(readBdc(parseCsv('x,y\n1,2')).ok).toBe(false);
  });
  it('times events from the period clock and states strength from the eventing side', () => {
    const r = readBdc(parseCsv(FILE21));
    expect(r.events[0].t).toBe(10);
    const goal = r.events.find((e) => e.event === 'Goal')!;
    expect(goal.t).toBe(122);
    expect(goal.strength).toBe('5v4');
    const away = r.events.find((e) => e.team === 'Away' && e.event === 'Shot')!;
    expect(away.opp).toBe('Home');
    expect(away.home).toBe(false);
  });
  it('turns shots into centre-origin metres attacking +x, with results from the destination', () => {
    const s = bdcShots(readBdc(parseCsv(FILE21)));
    expect(s.events.map((e) => e.result)).toEqual(['saved', 'blocked', 'missed', 'missed', 'goal']);
    const first = s.events[0];
    expect(first.x).toBeCloseTo(80 * 0.3048, 2);
    expect(first.y).toBeCloseTo(0, 5);
    expect(s.teams.map((t) => t.name)).toEqual(['Away', 'Home']);
  });
  it('counts attempts after an entry until the puck leaves the zone, a face-off, the next entry or the time limit', () => {
    const r = readBdc(parseCsv(FILE21));
    const all = entryOutcomes(r, { strength: '', maxSeconds: 60 });
    const carried = all.rows.find((x) => x.type === 'Carried')!;
    expect(carried).toMatchObject({ entries: 2, attempts: 4, goals: 1 });
    expect(all.rows.find((x) => x.type === 'Dumped')).toMatchObject({ entries: 1, attempts: 1 });
    const even = entryOutcomes(r, { strength: '5v5', maxSeconds: 60 });
    expect(even.total).toMatchObject({ entries: 2, attempts: 4, goals: 0 });
    const short = entryOutcomes(r, { strength: '', maxSeconds: 3 });
    expect(short.rows.find((x) => x.type === 'Carried')!.attempts).toBe(1);
  });
  it('reads the 2022 layout: a successful shot is a goal, failed entries are not counted', () => {
    const r = readBdc(parseCsv(FILE22));
    expect(r.messages.some((m) => m.text.includes('event_successful'))).toBe(true);
    const s = bdcShots(r);
    expect(s.events[0].result).toBe('goal');
    expect(entryOutcomes(r, { strength: '5v5', maxSeconds: 60 }).total).toMatchObject({ entries: 1, attempts: 1, goals: 1 });
  });
});
