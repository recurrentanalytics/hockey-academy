/**
 * The initial scenario library of the Tactical Rink Laboratory.
 *
 * Every scenario is an ILLUSTRATIVE TACTICAL MODEL: a coaching convention (evidence class C) drawn to scale
 * on the NHL sheet, in a few keyframes. Positions are the author's illustration of the convention, not
 * tracking data, and the texts are conventional coaching reasoning, not findings.
 *
 * Team A wears dark, team B white. Coordinates: metres from centre ice, the zone of interest is the right end.
 * A team attacking the right goal (+x) has its left side at −y (top of the drawing).
 */
import type { Pt, Side } from '../../../rink/geometry.ts';
import type { RinkView } from '../../../rink/Rink.tsx';
import type { Entity, Frame, Mark, Scenario } from './model.ts';

type XY = [number, number];
interface FrameSpec {
  title: string; note: string;
  /** seconds to reach this frame */
  dur?: number;
  /** entity id with the puck, or a loose-puck position */
  puck: string | XY;
  /** positions that change in this frame (others carry over) */
  at: Record<string, XY>;
  /** the puck is shot at the net on the way to the NEXT frame */
  shot?: boolean;
}
interface Spec {
  id: string; title: string; family: string; attackA: Side; view: RinkView;
  summary: string; principles: string[]; vulnerabilities: string[]; questions: string[];
  /** role lists; a role starting with G is a goaltender */
  A: string[]; B: string[];
  frames: FrameSpec[];
}

const GOAL: Pt = { x: 27.13, y: 0 };

function build(s: Spec): Scenario {
  const entities: Entity[] = [{ id: 'puck', kind: 'puck' }];
  for (const team of ['A', 'B'] as const) for (const role of s[team]) {
    entities.push({ id: `${team}.${role}`, kind: 'player', team, role: role.replace(/^G$/, 'G'), goalie: role === 'G' });
  }
  const frames: Frame[] = [];
  let pos: Record<string, Pt> = {};
  s.frames.forEach((f, i) => {
    pos = { ...pos };
    for (const [id, [x, y]] of Object.entries(f.at)) pos[id] = { x, y };
    const carrier = typeof f.puck === 'string' ? f.puck : null;
    pos.puck = typeof f.puck === 'string' ? { ...(pos[f.puck] ?? { x: 0, y: 0 }) } : { x: f.puck[0], y: f.puck[1] };
    for (const e of entities) if (!pos[e.id]) throw new Error(`${s.id}: no position for ${e.id} in frame ${i + 1}`);
    frames.push({ id: `${s.id}-f${i + 1}`, duration: f.dur ?? 2.2, pos, carrier, marks: [], title: f.title, note: f.note });
  });
  // marks show what happens next: who skates where, where the puck goes
  frames.forEach((f, i) => {
    const next = frames[i + 1]; if (!next) return;
    const marks: Mark[] = [];
    let n = 0;
    for (const e of entities) {
      if (e.kind !== 'player') continue;
      const a = f.pos[e.id], b = next.pos[e.id];
      if (Math.hypot(b.x - a.x, b.y - a.y) > 1.6) marks.push({ id: `${f.id}-m${n++}`, kind: f.carrier === e.id && next.carrier === e.id ? 'carry' : 'skate', from: a, to: b });
    }
    const spec = s.frames[i];
    if (spec.shot) marks.push({ id: `${f.id}-m${n++}`, kind: 'shot', from: f.pos.puck, to: GOAL });
    else if (f.carrier !== next.carrier || (!f.carrier && Math.hypot(next.pos.puck.x - f.pos.puck.x, next.pos.puck.y - f.pos.puck.y) > 1)) {
      marks.push({ id: `${f.id}-m${n++}`, kind: 'pass', from: f.pos.puck, to: next.pos.puck });
    }
    f.marks = marks;
  });
  return {
    id: s.id, kind: 'scenario', title: s.title, family: s.family, standard: 'NHL', view: s.view, attackA: s.attackA,
    summary: s.summary, principles: s.principles, vulnerabilities: s.vulnerabilities, questions: s.questions,
    entities, frames, notes: '', origin: 'library',
  };
}

const FIVE = ['F1', 'F2', 'F3', 'D1', 'D2'];
/** a team breaking out of the right end (attacking −x): its left side is +y */
const BREAKOUT_UNIT = ['LD', 'RD', 'C', 'LW', 'RW', 'G'];
const breakoutStart: Record<string, XY> = {
  'B.LD': [28.4, 6.5], 'B.RD': [26.4, -3.6], 'B.C': [23.6, 2.6], 'B.LW': [20.5, 11.6], 'B.RW': [19.6, -11.2], 'B.G': [26.3, 0.4],
};

const SPECS: Spec[] = [
  {
    id: 'forecheck-1-2-2', title: '1-2-2 forecheck', family: 'Forecheck', attackA: 1, view: 'right',
    summary: 'One forechecker steers the puck carrier; two forwards wait a layer higher to take away the walls and the middle; both defencemen hold the blue line. The structure concedes the first pass and contests the second.',
    principles: [
      'F1 does not chase the puck: F1 takes away half the ice and makes the first pass predictable.',
      'F2 and F3 form the second layer. The strong-side forward attacks the wall pass; the other fills the middle.',
      'Two defencemen stay above every opponent, so a failed forecheck becomes a controlled retreat, not an odd-man rush.',
    ],
    vulnerabilities: [
      'Little pressure on the puck carrier: a patient defenceman has time to pick the best outlet.',
      'A quick pass to the weak side (behind the net or through the middle) arrives before the second layer can shift.',
      'If the strong-side defenceman pinches and loses the wall battle, the far side is open behind him.',
    ],
    questions: [
      'Turn on the lane overlay in frame 2. Which outlet does this alignment leave with the largest margin, and is that the outlet F1 is steering towards?',
      'Move F3 two metres towards the weak side. What do you gain and what does it open?',
      'When should the strong-side defenceman pinch? State your rule in terms of who is above the puck.',
    ],
    A: FIVE, B: BREAKOUT_UNIT,
    frames: [
      { title: 'Retrieval', note: 'B’s left defenceman collects a dump-in in the corner. A arrives in three layers: one, two, two.', puck: 'B.LD',
        at: { ...breakoutStart, 'A.F1': [23, 6.8], 'A.F2': [16.5, 7.5], 'A.F3': [16.5, -5.5], 'A.D1': [9.2, -6.5], 'A.D2': [9.2, 6.5] } },
      { title: 'F1 steers', note: 'F1 comes inside-out, taking away the pass behind the net. The carrier is invited up the strong-side wall, where F2 is waiting.', puck: 'B.LD',
        at: { 'A.F1': [27.1, 3.9], 'A.F2': [19.4, 10.0], 'A.F3': [17.6, 0.2], 'A.D2': [11.6, 9.8], 'A.D1': [9.5, -1.5], 'B.C': [22.6, 6.4], 'B.RD': [27.7, -3.6], 'B.RW': [17.2, -9.0] } },
      { title: 'The wall', note: 'The wall pass arrives. F2 engages the winger, the strong-side defenceman seals the boards, F3 takes the centre underneath.', puck: 'B.LW',
        at: { 'A.F2': [20.2, 10.4], 'A.D2': [14.6, 11.3], 'A.F3': [21, 5.2], 'A.F1': [24.2, 3.2], 'A.D1': [8.6, 2], 'B.C': [22, 7.6], 'B.RW': [13, -6] } },
    ],
  },
  {
    id: 'forecheck-2-1-2', title: '2-1-2 forecheck', family: 'Forecheck', attackA: 1, view: 'right',
    summary: 'Two forwards attack deep — one on the puck, one on the nearest escape — a third reads from the high slot, and the defencemen are ready to pinch on both walls. It buys pressure at the price of depth.',
    principles: [
      'F1 pressures the puck; F2 takes away the nearest escape (the partner or the far side behind the net).',
      'F3 stays high in the middle: support if the puck is won, first man back if it is not.',
      'Both defencemen hold the walls at the blue line, so every rim is contested.',
    ],
    vulnerabilities: [
      'Two forwards are below the puck the moment a pass beats them: a quick middle pass leaves three attackers against F3 and two defencemen.',
      'A pinch that fails leaves one defenceman against a rush.',
      'It is expensive: F1 and F2 skate at full effort on every retrieval.',
    ],
    questions: [
      'Compare the lane margins in frame 2 with the same frame of the 1-2-2. Which outlets did the second forechecker close, and which did he open?',
      'Where must F3 stand so that the middle pass is at least "tight"? What does that position concede?',
      'Which structure would you choose when leading by a goal late in a game, and why?',
    ],
    A: FIVE, B: BREAKOUT_UNIT,
    frames: [
      { title: 'Retrieval', note: 'Same retrieval. This time two forecheckers go deep.', puck: 'B.LD',
        at: { ...breakoutStart, 'A.F1': [22.6, 7.2], 'A.F2': [22, -3], 'A.F3': [15, 0], 'A.D1': [9.2, -7], 'A.D2': [9.2, 7] } },
      { title: 'Two deep', note: 'F1 on the puck, F2 on the partner behind the net. F3 reads; the defencemen creep down the walls.', puck: 'B.LD',
        at: { 'A.F1': [26.9, 7.2], 'A.F2': [27.4, -2.2], 'A.F3': [18.5, 1], 'A.D2': [12.4, 10.9], 'A.D1': [10.6, -10.4], 'B.RD': [27.9, -4.2], 'B.C': [23.4, 1.6] } },
      { title: 'The middle', note: 'The centre presents in the middle and the pass beats both deep forecheckers. F3 is alone; the defencemen must retreat.', puck: 'B.C',
        at: { 'A.F3': [21.4, 1.3], 'A.D2': [9, 8], 'A.D1': [9, -8], 'B.LW': [15.5, 10.4], 'B.RW': [15.2, -10.2], 'A.F1': [25.6, 5.2], 'A.F2': [25.8, -1.6] } },
    ],
  },
  {
    id: 'nz-trap-1-3-1', title: '1-3-1 neutral-zone trap', family: 'Neutral zone', attackA: 1, view: 'full',
    summary: 'No pressure in the offensive zone. One forward steers the breakout to a side; three players wait across the neutral zone and close on the wall; one defenceman stays behind as a safety.',
    principles: [
      'Give up the zone, defend the red line: the carrier is steered to the boards where the line of three can outnumber him.',
      'The middle of the ice is closed first; the wall is offered as bait.',
      'The last defenceman stays goal-side of everyone.',
    ],
    vulnerabilities: [
      'A fast pass against the grain to the weak side, before the line of three has shifted.',
      'A dump-in behind the line with speed arriving: the single deep defenceman must win a race.',
      'It cedes territory and the initiative; a trailing team cannot use it.',
    ],
    questions: [
      'In frame 2, use the control overlay. Where exactly is the "trap", in terms of who reaches the wall first?',
      'Find a position for B’s weak-side winger that gives the carrier an open lane in frame 2.',
      'What does the red line (icing) have to do with the trap’s effectiveness? Cite the rule.',
    ],
    A: FIVE, B: ['LD', 'RD', 'C', 'LW', 'RW', 'G'],
    frames: [
      { title: 'Set', note: 'B has the puck in its own end with time. A is set: one, three across, one.', puck: 'B.RD',
        at: { 'B.RD': [22, -3], 'B.LD': [22, 5], 'B.C': [15, 2], 'B.LW': [9, 11], 'B.RW': [9, -11], 'B.G': [26.3, 0],
          'A.F1': [10.5, 2], 'A.F2': [2, -9], 'A.D1': [1, 0], 'A.F3': [2, 9], 'A.D2': [-6, 0] } },
      { title: 'Steer', note: 'F1 angles the carrier to one side. The line of three slides with him; the wall-side forward steps up.', puck: 'B.RD',
        at: { 'B.RD': [14, -7], 'A.F1': [13.2, -2.6], 'A.F2': [5.2, -10.4], 'A.D1': [3, -4], 'A.F3': [1, 4], 'A.D2': [-5.5, -2], 'B.C': [8, -2], 'B.RW': [3.5, -11.4], 'B.LW': [4, 10], 'B.LD': [17, 4] } },
      { title: 'Close', note: 'At the red line the carrier meets the wall-side forward, with F1 arriving from behind and the middle taken. Dump it or lose it.', puck: 'B.RD',
        at: { 'B.RD': [6.4, -9.6], 'A.F2': [5, -10.6], 'A.F1': [8.6, -6.6], 'A.D1': [2.4, -6.4], 'A.F3': [0.5, 0.5], 'B.C': [1.5, -3.5], 'B.RW': [-2.5, -11.2] } },
    ],
  },
  {
    id: 'breakout-up', title: 'Breakout: up', family: 'Breakout', attackA: 1, view: 'right',
    summary: 'The simplest exit: defenceman to the strong-side winger on the wall, who bumps the puck to the centre skating underneath with speed.',
    principles: [
      'The winger is a wall, not a carrier: receive, protect, move it to the player with speed.',
      'The centre supports low and close, arriving below the puck and leaving above it.',
      'The weak-side winger leaves early through the middle to stretch the defence.',
    ],
    vulnerabilities: [
      'A forechecker or pinching defenceman on the winger before the puck arrives.',
      'A centre who is too far away turns a bump pass into a battle.',
    ],
    questions: [
      'Add a pinching defenceman on the wall winger in frame 2. What must the centre change for the bump pass to stay open?',
      'Which forecheck structure in the library is built to defeat exactly this breakout?',
    ],
    A: FIVE, B: BREAKOUT_UNIT,
    frames: [
      { title: 'Retrieval', note: 'Light pressure. The winger is on the wall, the centre low.', puck: 'B.LD',
        at: { ...breakoutStart, 'B.RW': [19, -9], 'A.F1': [24.5, 8.2], 'A.F2': [17, 3], 'A.F3': [14, -6], 'A.D1': [8.8, -7], 'A.D2': [8.8, 7] } },
      { title: 'Up', note: 'Pass up the wall. The centre curls underneath with speed; the far winger cuts to the middle.', puck: 'B.LW', dur: 1.6,
        at: { 'B.C': [20.6, 6.6], 'B.RW': [13, -3], 'A.F1': [26.6, 7.4], 'A.F2': [18.6, 7.4] } },
      { title: 'Bump', note: 'One touch to the centre, who leaves the zone with the puck and two wingers ahead of the play.', puck: 'B.C', dur: 1.8,
        at: { 'B.C': [15.4, 5.6], 'B.LW': [16.4, 10.6], 'B.RW': [8.2, -2], 'B.LD': [25, 5.4], 'B.RD': [23.6, -3], 'A.F2': [17.8, 9.6] } },
    ],
  },
  {
    id: 'breakout-wheel', title: 'Breakout: wheel', family: 'Breakout', attackA: 1, view: 'right',
    summary: 'The defenceman keeps the puck, skates behind his own net and "wheels" up the far side, using the net as a screen against the forechecker.',
    principles: [
      'The net is a pick: a chasing forechecker must go around it or change sides.',
      'The partner or centre slows the chaser legally by holding position in front.',
      'The far-side winger gives the carrier an outlet up the wall.',
    ],
    vulnerabilities: [
      'A second forechecker waiting on the far side of the net.',
      'A carrier without the speed to separate.',
    ],
    questions: [
      'Place a second forechecker where the wheel is dead before it starts. What has that forechecker given up elsewhere?',
      'Why does the wheel suit a 1-2-2 better than a 2-1-2? Check with the lane overlay.',
    ],
    A: FIVE, B: BREAKOUT_UNIT,
    frames: [
      { title: 'Retrieval', note: 'One forechecker, coming hard on the puck side.', puck: 'B.LD',
        at: { ...breakoutStart, 'A.F1': [25, 8.6], 'A.F2': [17, 6], 'A.F3': [16, -5], 'A.D1': [9, -7], 'A.D2': [9, 7] } },
      { title: 'Behind the net', note: 'The defenceman goes behind the net. The chaser follows; the partner holds his ground at the post.', puck: 'B.LD', dur: 1.8,
        at: { 'B.LD': [28.9, -2.6], 'A.F1': [28.4, 3.4], 'B.RD': [25.9, 2.2], 'B.C': [23, -3.4], 'B.RW': [17.5, -11.4], 'B.LW': [16.5, 9] } },
      { title: 'Wheel', note: 'Up the far side with speed, winger ahead on the wall, centre in the middle.', puck: 'B.LD',
        at: { 'B.LD': [21.6, -8], 'A.F1': [26.4, -3.6], 'B.RW': [12, -11.2], 'B.C': [16, -1.5], 'B.LW': [11, 6], 'A.F3': [15, -7.6] } },
    ],
  },
  {
    id: 'breakout-reverse', title: 'Breakout: reverse', family: 'Breakout', attackA: 1, view: 'right',
    summary: 'The defenceman draws the forechecker behind the net, then leaves the puck back the way he came for a teammate going the other way.',
    principles: [
      'Use the forechecker’s momentum against him: he cannot stop and return as fast as the puck can.',
      'The receiver must call it and arrive with his feet moving.',
    ],
    vulnerabilities: [
      'A forechecker who stops on the near post instead of following.',
      'A second forechecker reading the reverse.',
    ],
    questions: [
      'How much time does the reverse buy? Compare "pressure on the carrier" before and after it.',
      'What must F2 do in a 2-1-2 to kill the reverse, and what does that leave open?',
    ],
    A: FIVE, B: BREAKOUT_UNIT,
    frames: [
      { title: 'Retrieval', note: 'The forechecker is close and committed to the chase.', puck: 'B.LD',
        at: { ...breakoutStart, 'A.F1': [26, 8.4], 'A.F2': [18, 4], 'A.F3': [16, -6], 'A.D1': [9, -7], 'A.D2': [9, 7] } },
      { title: 'Draw', note: 'The defenceman carries behind the net and takes the chaser with him.', puck: 'B.LD', dur: 1.6,
        at: { 'B.LD': [29, -1], 'A.F1': [28.7, 2.6], 'B.RD': [28.2, 6.4], 'B.C': [24, 5] } },
      { title: 'Reverse', note: 'The puck goes back off the boards to the partner, who has the strong-side wall and the centre in front of him.', puck: 'B.RD', dur: 1.4,
        at: { 'A.F1': [28.9, -0.4], 'B.RD': [28.3, 5.6], 'B.C': [22.6, 6.6], 'B.LD': [28.6, -3.4], 'A.F2': [20.5, 6.4] } },
    ],
  },
  {
    id: 'dzone-coverage', title: 'Defensive-zone coverage', family: 'Defensive zone', attackA: -1, view: 'right',
    summary: 'Zone coverage with pressure on the puck: one defender on the carrier, a second in support, a third at the net, and two wingers guarding the slot and the points.',
    principles: [
      'Protect the middle first: the defender at the net never leaves it.',
      'Pressure, support, and three in the "house" between the dots.',
      'Wingers defend from the inside out: the lane to the slot before the man at the point.',
    ],
    vulnerabilities: [
      'Low-to-high passes followed by a quick change of side: the wingers have the longest distances to cover.',
      'A third attacker arriving late in the high slot.',
    ],
    questions: [
      'In frame 1, how much of the slot does A control? Move the weak-side winger to the point and look again.',
      'Which pass does this coverage invite, and why is that pass the least dangerous?',
    ],
    A: ['C', 'W1', 'W2', 'D1', 'D2', 'G'], B: ['F1', 'F2', 'F3', 'D1', 'D2'],
    frames: [
      { title: 'Puck in the corner', note: 'B has the puck in the corner. A: pressure, support, net; wingers inside.', puck: 'B.F1',
        at: { 'B.F1': [28, 9.5], 'B.F2': [27.8, 3.2], 'B.F3': [23.5, -1], 'B.D1': [9.5, 8], 'B.D2': [9.5, -5],
          'A.D1': [27, 8.2], 'A.C': [25.5, 5.2], 'A.D2': [25.6, -0.3], 'A.W1': [16, 8], 'A.W2': [17, -1.5], 'A.G': [26.4, 0.9] } },
      { title: 'Low to high', note: 'The puck goes up the wall to the point. The strong-side winger goes out in the shooting lane; everyone else holds the house.', puck: 'B.D1', dur: 1.6,
        at: { 'A.W1': [11.6, 8], 'A.C': [22.6, 3.2], 'A.W2': [15, -3], 'A.D1': [25.6, 6.6], 'B.F1': [26.5, 10.4], 'B.F2': [25.4, 4.2] } },
      { title: 'Change of side', note: 'Point to point. The weak-side winger now goes out; the other collapses to the slot. These are the longest skates in the zone.', puck: 'B.D2', dur: 1.5,
        at: { 'A.W2': [11.6, -4.6], 'A.W1': [16, 4], 'A.D2': [25.4, -1.6], 'A.C': [22.6, 0.8], 'A.G': [26.4, -0.7], 'B.F3': [24.2, -2.8] } },
    ],
  },
  {
    id: 'pp-1-3-1', title: '1-3-1 power play', family: 'Power play', attackA: 1, view: 'right-zone',
    summary: 'One player at the top, three across the middle (two flanks and a "bumper" in the slot), one at the net. Every puck carrier has three passing options and the seam across the slot is the prize.',
    principles: [
      'Triangles everywhere: each carrier has at least two short options and one through the box.',
      'The flanks are shooters on their off side; the bumper makes the penalty killers choose.',
      'The net-front player screens, tips and retrieves.',
    ],
    vulnerabilities: [
      'Only one player high: a lost puck at the top is a breakaway the other way.',
      'A diamond penalty kill mirrors its shape and sits in the seams.',
    ],
    questions: [
      'In frame 2, which pass has the larger margin: the seam to the far flank or the bump to the slot? Which killer decides that?',
      'Switch the penalty killers to a diamond (see the diamond scenario). What happens to the seam?',
    ],
    A: ['QB', 'LF', 'RF', 'BP', 'NF'], B: ['F1', 'F2', 'D1', 'D2', 'G'],
    frames: [
      { title: 'Set', note: 'Five against four. The killers are in a box.', puck: 'A.QB',
        at: { 'A.QB': [10.2, 0], 'A.LF': [18.5, -10.4], 'A.RF': [18.5, 10.4], 'A.BP': [20.5, 0], 'A.NF': [24.5, 1.5],
          'B.F1': [16.6, -4.2], 'B.F2': [16.6, 4.2], 'B.D1': [23.4, -3.4], 'B.D2': [23.4, 3.4], 'B.G': [26.3, 0] } },
      { title: 'To the flank', note: 'The box shifts towards the puck. Watch the far-side forward: he must choose between the bumper and the seam.', puck: 'A.RF', dur: 1.4,
        at: { 'B.F2': [18.4, 7.2], 'B.F1': [18, -1.2], 'B.D2': [23.4, 5.4], 'B.D1': [24.6, -1], 'B.G': [26.3, 1.1] } },
      { title: 'The seam', note: 'Across the slot to the far flank, who is already loading a one-timer. The goaltender has to cross the crease.', puck: 'A.LF', dur: 1.2, shot: true,
        at: { 'A.LF': [19.6, -8.6], 'B.F1': [19, -4], 'B.D1': [24.2, -2.6], 'B.G': [26.3, 0.4] } },
      { title: 'Shot', note: 'The shot arrives before the box and the goaltender have finished moving.', puck: [26.9, -0.6], dur: 0.8,
        at: { 'B.G': [26.3, -0.9] } },
    ],
  },
  {
    id: 'pp-2-1-2', title: '2-1-2 power play', family: 'Power play', attackA: 1, view: 'right-zone',
    summary: 'Two at the points, one in the slot, two low at the goal line: the spread formation. It attacks the box from below and from the middle rather than across the seam.',
    principles: [
      'Low plays: goal-line passes force the defencemen to turn their backs to the slot.',
      'The slot player is always one pass away from both low players.',
      'Two points give a safe reset and protect against the counter-attack.',
    ],
    vulnerabilities: [
      'The points are far from the net: their shots are long.',
      'A tight box can ignore the low players and front the slot.',
    ],
    questions: [
      'Compare the open ice in the slot (control overlay) with the 1-3-1. Which formation puts more attackers where the killers are not?',
      'Why is this formation safer against a short-handed rush?',
    ],
    A: ['LP', 'RP', 'SL', 'LL', 'RL'], B: ['F1', 'F2', 'D1', 'D2', 'G'],
    frames: [
      { title: 'Set', note: 'Two high, one in the slot, two low.', puck: 'A.RP',
        at: { 'A.LP': [9.8, -6], 'A.RP': [9.8, 6], 'A.SL': [20, 0], 'A.LL': [25.8, -6.6], 'A.RL': [25.8, 6.6],
          'B.F1': [16.4, -4], 'B.F2': [15.8, 4.6], 'B.D1': [23.6, -3.2], 'B.D2': [23.6, 3.2], 'B.G': [26.3, 0.5] } },
      { title: 'Down low', note: 'Point to the low player at the goal line. The near defenceman must turn to face him.', puck: 'A.RL', dur: 1.5,
        at: { 'A.RL': [26.6, 7.6], 'B.D2': [25, 5.2], 'B.F2': [18, 5.6], 'B.D1': [24.6, -1.2], 'B.F1': [18.6, -2], 'B.G': [26.5, 1.2] } },
      { title: 'To the slot', note: 'Goal line to slot, behind the defenceman who has turned. One-timer from the middle.', puck: 'A.SL', dur: 1.1, shot: true,
        at: { 'A.SL': [21, 0.6], 'B.F1': [19.6, -0.4], 'B.G': [26.3, 0.6] } },
      { title: 'Shot', note: 'A shot from the slot against a goaltender who was on his post.', puck: [26.9, 0.5], dur: 0.7, at: {} },
    ],
  },
  {
    id: 'pk-box', title: 'Penalty kill: box', family: 'Penalty kill', attackA: 1, view: 'right-zone',
    summary: 'Four killers in a square: two forwards high, two defencemen low. The box gives up the outside and keeps four sticks between the puck and the slot.',
    principles: [
      'Shape before pressure: the box moves as one and stays compact.',
      'Sticks in the passing lanes, bodies in the shooting lanes.',
      'Pressure only on a trigger: a bobbled puck, a back turned, a pass to the wall.',
    ],
    vulnerabilities: [
      'A player in the middle of the box (the bumper of a 1-3-1) belongs to nobody.',
      'Quick low-to-high-to-far-side movement stretches it.',
    ],
    questions: [
      'How much of the slot does the box control against an umbrella? Use the control overlay.',
      'Put an attacker in the middle of the box. Which killer can reach him first, and what does that open?',
    ],
    A: ['P1', 'P2', 'P3', 'L1', 'L2'], B: ['F1', 'F2', 'D1', 'D2', 'G'],
    frames: [
      { title: 'Umbrella', note: 'The power play has three high and two low. The box is set.', puck: 'A.P1',
        at: { 'A.P1': [9.8, 0], 'A.P2': [14, -9.4], 'A.P3': [14, 9.4], 'A.L1': [24.6, -5], 'A.L2': [24.6, 5],
          'B.F1': [16.4, -4.4], 'B.F2': [16.4, 4.4], 'B.D1': [23, -3.4], 'B.D2': [23, 3.4], 'B.G': [26.3, 0] } },
      { title: 'To the flank', note: 'The whole box slides. The near forward takes the shooting lane; the far forward drops into the slot.', puck: 'A.P3', dur: 1.4,
        at: { 'B.F2': [15.6, 7], 'B.F1': [17.6, -1], 'B.D2': [23.4, 4.6], 'B.D1': [23.8, -1.6], 'B.G': [26.3, 0.9] } },
      { title: 'Down low', note: 'Flank to the low player. The near defenceman confronts him; the box turns but keeps its four corners.', puck: 'A.L2', dur: 1.3,
        at: { 'B.D2': [24.2, 3.9], 'B.F2': [19.4, 6], 'B.D1': [24.8, -0.6], 'B.F1': [19.6, -1.2], 'B.G': [26.4, 1.2] } },
    ],
  },
  {
    id: 'pk-diamond', title: 'Penalty kill: diamond', family: 'Penalty kill', attackA: 1, view: 'right-zone',
    summary: 'One killer high, two on the flanks, one at the net: the box turned forty-five degrees. It mirrors the 1-3-1 and puts sticks in its seams.',
    principles: [
      'Match the shape: one killer for the top, one for each flank lane, one for the net.',
      'The flank killers stand in the seam, not on the man.',
      'The low killer plays the net-front player and the back door.',
    ],
    vulnerabilities: [
      'One killer low against two attackers when the puck goes below the goal line.',
      'The bumper can still receive between the three high killers if they spread.',
    ],
    questions: [
      'Compare the seam pass (flank to flank) here and against the box, using the lane overlay.',
      'Which power-play formation would you choose against a diamond, and what does your choice attack?',
    ],
    A: ['QB', 'LF', 'RF', 'BP', 'NF'], B: ['F1', 'F2', 'F3', 'D1', 'G'],
    frames: [
      { title: 'Set', note: 'A 1-3-1 against a diamond.', puck: 'A.QB',
        at: { 'A.QB': [10.2, 0], 'A.LF': [18.5, -10.4], 'A.RF': [18.5, 10.4], 'A.BP': [20.5, 0], 'A.NF': [24.6, -0.9],
          'B.F1': [14.4, 0], 'B.F2': [19.6, -5.8], 'B.F3': [19.6, 5.8], 'B.D1': [24.2, 0], 'B.G': [26.3, 0] } },
      { title: 'To the flank', note: 'The diamond rotates: the near flank killer goes out in the shooting lane, the top killer drops onto the bumper, the far killer sits in the seam.', puck: 'A.RF', dur: 1.4,
        at: { 'B.F3': [19.2, 8], 'B.F1': [18.4, 1.6], 'B.F2': [21, -3.4], 'B.D1': [24.6, 1.4], 'B.G': [26.3, 1.1] } },
      { title: 'Back to the top', note: 'With the seam closed the puck goes back up. The diamond resets.', puck: 'A.QB', dur: 1.3,
        at: { 'B.F1': [14.6, 0.6], 'B.F3': [19.6, 6], 'B.F2': [19.6, -5.6], 'B.D1': [24.2, 0.2], 'B.G': [26.3, 0] } },
    ],
  },
  {
    id: 'ozone-cycle', title: 'Offensive-zone cycle', family: 'Offensive zone', attackA: 1, view: 'right',
    summary: 'Three forwards rotate along the wall and through the corner, passing the puck back into the space the carrier has just left, until a defender follows the wrong player.',
    principles: [
      'The puck goes where the carrier came from; the carrier goes to the net or the slot.',
      'Three forwards, three heights: corner, half-wall, high slot.',
      'The cycle is a question asked of the defenders again and again: switch or follow?',
    ],
    vulnerabilities: [
      'Coverage that switches cleanly and keeps the cycle on the outside.',
      'A turnover with three forwards low: nobody is back.',
    ],
    questions: [
      'In frame 2, which defender is closest to making a mistake? What would the mistake look like?',
      'Where does the third forward have to be for the cycle to threaten the slot rather than just keep the puck?',
    ],
    A: FIVE, B: ['C', 'W1', 'W2', 'D1', 'D2', 'G'],
    frames: [
      { title: 'Corner', note: 'A has the puck low. B is in zone coverage.', puck: 'A.F1',
        at: { 'A.F1': [28, 9.5], 'A.F2': [20.5, 11.6], 'A.F3': [17, 2], 'A.D1': [9.5, -6], 'A.D2': [9.5, 7.5],
          'B.D1': [27, 8], 'B.C': [24.5, 5], 'B.D2': [25.6, 0], 'B.W1': [15.5, 8], 'B.W2': [16, -1], 'B.G': [26.4, 0.9] } },
      { title: 'Cycle', note: 'F1 carries up the wall and leaves the puck behind him; F2 has rolled down into the corner to collect it.', puck: 'A.F2',
        at: { 'A.F1': [22, 11.6], 'A.F2': [27.6, 10], 'A.F3': [20.5, 4], 'B.D1': [24, 10.4], 'B.C': [26.4, 7.6], 'B.W1': [17, 8.6] } },
      { title: 'Low to high', note: 'With two defenders pulled to the wall the puck goes to the point; F1 goes to the net as a screen.', puck: 'A.D2', dur: 1.6,
        at: { 'A.F1': [25, 2.4], 'A.F3': [21.4, -1.5], 'A.D2': [9.6, 6], 'B.W1': [13, 7.4], 'B.D1': [26, 5.6], 'B.C': [24, 4.4] } },
    ],
  },
  {
    id: 'rush-2on1', title: 'Odd-man rush: 2-on-1', family: 'Rush', attackA: 1, view: 'right',
    summary: 'Two attackers against one defenceman and the goaltender. By convention the defenceman takes away the pass and leaves the shooter to the goaltender.',
    principles: [
      'Attackers: stay wide enough that one defender cannot play both; decide before the hash marks.',
      'Defender: stay in the middle, take away the pass, do not commit until the shooter has no pass left.',
      'A backchecker changes everything: he takes the second attacker and frees the defenceman to play the puck.',
    ],
    vulnerabilities: [
      'Attackers too close together: one stick covers both.',
      'A pass made too late, from below the dots, is a pass through skates and sticks.',
    ],
    questions: [
      'In frame 3, what is the margin of the cross-ice pass? Move the defenceman half a metre towards the carrier and read it again.',
      'How far behind may the backchecker be and still take away the pass? Find the distance by experiment.',
    ],
    A: ['F1', 'F2', 'F3'], B: ['D', 'BC', 'G'],
    frames: [
      { title: 'Neutral zone', note: 'Two attackers with speed, one defenceman backing up. A backchecker and a trailer follow.', puck: 'A.F1',
        at: { 'A.F1': [6, -5], 'A.F2': [6, 5], 'A.F3': [-1, 0.5], 'B.D': [13, 0], 'B.BC': [1.5, 3], 'B.G': [26.2, -0.3] } },
      { title: 'Entry', note: 'Across the line onside. The defenceman stays in the middle and gives up the wall.', puck: 'A.F1', dur: 1.5,
        at: { 'A.F1': [15, -4.6], 'A.F2': [15.5, 4.6], 'A.F3': [7, 0.4], 'B.D': [20.4, -0.5], 'B.BC': [8.6, 4], 'B.G': [26, -0.5] } },
      { title: 'Decision', note: 'At the top of the circles the carrier must choose. Read the pass margin: this is the moment the convention is about.', puck: 'A.F1', dur: 1.2,
        at: { 'A.F1': [21, -3.6], 'A.F2': [22, 3.8], 'A.F3': [14, 0.2], 'B.D': [23.2, -0.4], 'B.BC': [15.2, 4.6], 'B.G': [26, -0.7] } },
    ],
  },
  {
    id: 'rush-3on2', title: 'Odd-man rush: 3-on-2', family: 'Rush', attackA: 1, view: 'right',
    summary: 'Three attackers against two defencemen: puck wide, one attacker drives the middle to push the defence back, the third arrives late in the high slot.',
    principles: [
      'Width, depth and a middle drive: the three attackers form a triangle, never a line.',
      'The middle driver takes a defenceman to the net and opens the ice behind him.',
      'The trailer is the open player if the defencemen sink.',
    ],
    vulnerabilities: [
      'Three attackers in a line across the ice: no depth, one pass at a time.',
      'A backchecker who takes the trailer makes it three against three.',
    ],
    questions: [
      'In frame 3, which attacker is open and why? Read both lanes.',
      'Hold the middle driver back at the blue line instead. What changes for the two defencemen?',
    ],
    A: ['F1', 'F2', 'F3'], B: ['D1', 'D2', 'BC', 'G'],
    frames: [
      { title: 'Neutral zone', note: 'Three across with the puck in the middle; two defencemen backing up.', puck: 'A.F1',
        at: { 'A.F1': [4, 0], 'A.F2': [5, -8.6], 'A.F3': [5, 8.6], 'B.D1': [12, -3.6], 'B.D2': [12, 3.6], 'B.BC': [-4, 2], 'B.G': [26.2, 0] } },
      { title: 'Wide', note: 'The puck goes wide before the line; the middle player drives.', puck: 'A.F2', dur: 1.4,
        at: { 'A.F2': [11.6, -9], 'A.F1': [13, -0.4], 'A.F3': [10, 7.4], 'B.D1': [17.6, -5], 'B.D2': [18.4, 2], 'B.BC': [3.6, 2.2] } },
      { title: 'Triangle', note: 'Carrier wide, driver at the net, trailer in the high slot.', puck: 'A.F2', dur: 1.5,
        at: { 'A.F2': [20, -8.6], 'A.F1': [24.6, -0.5], 'A.F3': [16.6, 2.6], 'B.D1': [21.6, -5.2], 'B.D2': [24.6, 1.2], 'B.BC': [11, 2.6], 'B.G': [26.1, -0.8] } },
    ],
  },
  {
    id: 'entry-carry', title: 'Zone entry: carried in', family: 'Zone entry', attackA: 1, view: 'full',
    summary: 'A controlled entry: the puck crosses the blue line on a stick, wide, with a middle drive to push the defence back and a delay to let support arrive.',
    principles: [
      'The puck must precede every attacking player across the line (offside).',
      'Enter wide, drive the middle, arrive in layers.',
      'After the line: delay or attack, but keep the puck.',
    ],
    vulnerabilities: [
      'A defenceman who stands up at the line with support behind him.',
      'A turnover at the line with the whole unit moving forward.',
    ],
    questions: [
      'In frame 2, which defender can reach the carrier first, and when? (Pressure on the carrier.)',
      'Compare the control of the offensive zone at the end of this entry and of the dump-in.',
    ],
    A: ['C', 'LW', 'RW', 'D1', 'D2'], B: ['F1', 'F2', 'F3', 'D1', 'D2', 'G'],
    frames: [
      { title: 'Approach', note: 'The centre carries through the neutral zone; the defence is set near its line.', puck: 'A.C',
        at: { 'A.C': [-2, -2], 'A.LW': [1, -10], 'A.RW': [1, 9], 'A.D1': [-10, -5], 'A.D2': [-10, 5],
          'B.F1': [0.5, 2], 'B.F2': [5.5, -8], 'B.F3': [5.5, 8.5], 'B.D1': [10, -4.5], 'B.D2': [10, 4.5], 'B.G': [26.2, 0] } },
      { title: 'Wide and in', note: 'Pass to the wing, who crosses the line with the puck. The centre drives the middle and takes a defenceman with him.', puck: 'A.LW', dur: 1.5,
        at: { 'A.LW': [10.6, -10.6], 'A.C': [8.6, -3], 'A.RW': [8.4, 8.6], 'B.D1': [14.4, -7.4], 'B.D2': [14.6, 1.4], 'B.F2': [8, -8.4], 'B.F1': [4, 0], 'A.D1': [-3, -5], 'A.D2': [-3, 5] } },
      { title: 'Delay', note: 'The carrier curls and waits; the unit arrives in layers.', puck: 'A.LW', dur: 1.8,
        at: { 'A.LW': [16.6, -9.6], 'A.C': [22, -1], 'A.RW': [19, 6], 'A.D1': [9.8, -3], 'A.D2': [8.6, 6], 'B.D1': [18.4, -7.2], 'B.D2': [23, 0.4], 'B.F2': [13.4, -7], 'B.F1': [12, 0.6], 'B.F3': [14, 6.8] } },
    ],
  },
  {
    id: 'entry-dump', title: 'Zone entry: dumped in', family: 'Zone entry', attackA: 1, view: 'full',
    summary: 'An uncontrolled entry: the puck is shot into the far corner from outside the line and the attackers race the defence for it.',
    principles: [
      'Dump to where a teammate with speed will arrive first, not to where the goaltender can play it.',
      'The first forechecker’s route decides the retrieval; the dump is the first pass of the forecheck.',
      'It gives up possession to gain territory and to change lines.',
    ],
    vulnerabilities: [
      'A retrieval by the defence with time: the puck simply comes back.',
      'A goaltender who stops the rim behind the net (within the rules of the restricted area).',
    ],
    questions: [
      'Who reaches the puck first in frame 2? Use the control overlay at the puck’s resting place.',
      'What would the attackers need (speed, starting positions) for this dump to be recovered? Change one thing and test it.',
    ],
    A: ['C', 'LW', 'RW', 'D1', 'D2'], B: ['F1', 'F2', 'F3', 'D1', 'D2', 'G'],
    frames: [
      { title: 'Approach', note: 'The same approach. This time the defence stands up at its line and there is no lane.', puck: 'A.C',
        at: { 'A.C': [-2, -2], 'A.LW': [1, -10], 'A.RW': [1, 9], 'A.D1': [-10, -5], 'A.D2': [-10, 5],
          'B.F1': [0.5, 0], 'B.F2': [6.5, -9], 'B.F3': [6.5, 9], 'B.D1': [8.6, -4], 'B.D2': [8.6, 4], 'B.G': [26.2, 0] } },
      { title: 'Dump', note: 'Cross-corner dump from the red line (so it is not icing). The far winger is already skating.', puck: [28.2, 9.4], dur: 1.6,
        at: { 'A.C': [3, -1.5], 'A.RW': [15, 10.2], 'A.LW': [9, -9], 'B.D2': [20, 8], 'B.D1': [17, -2], 'B.F3': [10, 9.4] } },
      { title: 'Race', note: 'The defenceman arrives first and must make a play with a forechecker on his back: the forecheck has begun.', puck: 'B.D2', dur: 1.5,
        at: { 'B.D2': [27.4, 8.6], 'A.RW': [25.4, 9.6], 'A.C': [19.5, 3], 'A.LW': [17, -6], 'B.D1': [25.6, -2], 'B.F1': [16, 2], 'B.F3': [20, 11], 'A.D1': [8.8, -6], 'A.D2': [8.8, 6] } },
    ],
  },
  {
    id: 'transition-backcheck', title: 'Defensive transition: backcheck', family: 'Transition', attackA: 1, view: 'full',
    summary: 'The puck is lost in the offensive zone. The high forward becomes the first backchecker through the middle; the defencemen manage the gap; everyone returns on the inside.',
    principles: [
      'The third forward stays high precisely for this moment.',
      'Backcheck through the middle and pick up the most dangerous player without the puck.',
      'Defencemen keep the gap small enough to deny the line, large enough not to be beaten wide.',
    ],
    vulnerabilities: [
      'All three forwards caught below the puck.',
      'A backchecker who chases the puck carrier and leaves the middle lane open.',
    ],
    questions: [
      'In frame 2, which B player is the most dangerous and who can reach him first?',
      'Move A’s high forward down to the goal line in frame 1 and replay: how many attackers against how many defenders reach the far blue line?',
    ],
    A: FIVE, B: ['LD', 'C', 'LW', 'RW', 'G'],
    frames: [
      { title: 'Turnover', note: 'B wins the puck low. A has one forward deep, one in the slot, one high.', puck: 'B.LD',
        at: { 'A.F1': [27, 8], 'A.F2': [22, -2], 'A.F3': [15, 3], 'A.D1': [9.5, -6], 'A.D2': [9.5, 6],
          'B.LD': [25, 9.4], 'B.LW': [17, 11.4], 'B.C': [19, 2], 'B.RW': [14, -8], 'B.G': [26.3, 0.6] } },
      { title: 'Counter', note: 'One pass and B is leaving the zone with speed. A’s high forward turns and goes through the middle.', puck: 'B.LW', dur: 1.8,
        at: { 'B.LW': [10, 10.6], 'B.C': [9, 1], 'B.RW': [6, -8], 'A.D2': [2, 7], 'A.D1': [0.5, -3.6], 'A.F3': [8, 2.6], 'A.F2': [15, -2], 'A.F1': [22, 7] } },
      { title: 'Neutral zone', note: 'Three attackers, two defencemen, and a backchecker on the middle man: the rush is even.', puck: 'B.LW', dur: 1.8,
        at: { 'B.LW': [-3, 10], 'B.C': [-5, 1], 'B.RW': [-4, -8], 'A.D2': [-9, 7.4], 'A.D1': [-10, -2.4], 'A.F3': [-4, 2.2], 'A.F2': [2, -5], 'A.F1': [9, 5] } },
    ],
  },
  // Rules in motion: the law of Rule 83 (offside) and Rule 81 (icing) acted out. The positions are an illustration;
  // what the officials decide is the rule text as the Rules & the Rink course cites it.
  {
    id: 'rule-offside', title: 'Offside: waiting at the line', family: 'Rules', attackA: 1, view: 'right',
    summary: 'An on-side entry acted out: the wing reaches the blue line before the puck and holds it, the puck crosses on the centre’s stick, and only then does the wing step in (Rule 83.1).',
    principles: [
      'The skates decide: a player is off-side when both skates are completely over the leading edge before the puck has completely crossed it.',
      'A skate touching the line, or not yet through the plane of its leading edge, keeps a player on-side.',
      'The puck goes in first; the attackers follow.',
    ],
    vulnerabilities: [
      'A wing who arrives with speed and cannot stop at the line.',
      'Waiting at the line gives the defence time to set up.',
    ],
    questions: [
      'In frame 2, move the wing one metre further in and replay: what does the linesperson decide when the puck crosses?',
      'Why does the whole width of the paint work for the attack here?',
    ],
    A: ['C', 'LW', 'RW'], B: ['LD', 'RD', 'G'],
    frames: [
      { title: 'Approach', note: 'The centre carries the puck through the neutral zone; both wings are ahead of him.', puck: 'A.C',
        at: { 'A.C': [-1, -1], 'A.LW': [2, -10], 'A.RW': [1, 9], 'B.LD': [11, 5], 'B.RD': [11, -5], 'B.G': [26.2, 0] } },
      { title: 'Wait at the line', note: 'The wing reaches the blue line before the puck and stops on it. While a skate touches the line, or has not broken the plane of its leading edge, he is on-side (Rule 83.1).', puck: 'A.C', dur: 1.6,
        at: { 'A.C': [5.2, -1.6], 'A.LW': [7.75, -10.4], 'A.RW': [4.6, 8.4], 'B.LD': [12.4, 4.2], 'B.RD': [12.2, -6] } },
      { title: 'The puck crosses', note: 'The puck completely crosses the leading edge on the centre’s stick. The carrier may be first over the line; the wing is still on it. Everyone is on-side.', puck: 'A.C', dur: 1,
        at: { 'A.C': [8.8, -1.4], 'A.RW': [6.6, 8], 'B.LD': [13.6, 3.6], 'B.RD': [13.4, -6.4] } },
      { title: 'Now follow', note: 'With the puck in the zone the attackers may follow it: a pass to the wing, who steps in on-side.', puck: 'A.LW', dur: 1.4,
        at: { 'A.LW': [12.6, -9.6], 'A.C': [12, -1], 'A.RW': [12, 7.4], 'B.LD': [16.4, 2.6], 'B.RD': [16, -6.2] } },
    ],
  },
  {
    id: 'rule-offside-delayed', title: 'Offside: delayed, then tag up', family: 'Rules', attackA: 1, view: 'right',
    summary: 'A delayed off-side acted out: the puck is shot in while a wing is already in the zone, the defending team can play it, the linesperson’s arm goes up, and the attackers clear the zone together to wipe the call out (Rule 83.3).',
    principles: [
      'An attacker ahead of the puck does not stop play at once if the defending team can bring the puck out.',
      'The call is waved off when all attackers clear the zone at the same instant; touching the line with a skate counts.',
      'Entering is judged by the plane of the line, clearing by skate contact.',
    ],
    vulnerabilities: [
      'While the arm is up, the attackers lose time getting back to the line.',
      'One attacker who stays in the zone keeps the off-side alive for everyone.',
    ],
    questions: [
      'In frame 3, leave the wing one metre inside the zone and replay: is the off-side waved off?',
      'What ends a delayed off-side apart from the attackers clearing the zone?',
    ],
    A: ['C', 'LW', 'RW'], B: ['LD', 'RD', 'G'],
    frames: [
      { title: 'Too early', note: 'The wing is already over the line, both skates past its leading edge, when the centre shoots the puck in.', puck: 'A.C',
        at: { 'A.C': [4, -1.5], 'A.LW': [10, -9.6], 'A.RW': [3, 8.6], 'B.LD': [13, 4.5], 'B.RD': [14, -5.2], 'B.G': [26.2, 0] } },
      { title: 'Arm up', note: 'The puck is in and the wing preceded it, but the defending team can play the puck: the linesperson raises an arm and play goes on — a delayed off-side (Rule 83.3).', puck: [26, -9], dur: 1.4,
        at: { 'A.C': [6.4, -1.6], 'A.LW': [11, -9.2], 'A.RW': [5.4, 8], 'B.RD': [21, -7.4], 'B.LD': [19, 2.5] } },
      { title: 'Tag up', note: 'All three attackers are out of the zone at the same instant, the wing with a skate on the line. The linesperson waves the off-side off; they may come back in.', puck: [26, -9], dur: 1.4,
        at: { 'A.LW': [7.8, -9.8], 'A.C': [6.2, -2.2], 'A.RW': [5.6, 7.4], 'B.RD': [24.8, -7.8], 'B.LD': [21.6, 1] } },
      { title: 'Re-enter', note: 'Now the chase is legal: the attackers go in after the puck the defending team has picked up.', puck: 'B.RD', dur: 1.6,
        at: { 'A.LW': [16, -9.2], 'A.C': [13, -2], 'A.RW': [14, 6.4], 'B.RD': [25.6, -7.4], 'B.LD': [23.4, 3] } },
    ],
  },
  {
    id: 'rule-icing', title: 'Icing: the race to the dots', family: 'Rules', attackA: 1, view: 'full',
    summary: 'An icing acted out at even strength (only the players in the race are drawn): the puck is shot from behind the centre red line beyond the opposing goal line, and the race is judged when the first skate reaches the end-zone face-off dots (Rule 81).',
    principles: [
      'Icing needs a shot from the team’s own half, beyond the opposing goal line, at equal or superior strength.',
      'The race is judged no later than when the first player reaches the end-zone face-off dots: who would touch the puck first decides.',
      'A race too close to call is icing.',
    ],
    vulnerabilities: [
      'A team that ices the puck may not change its players before the face-off (Rule 81).',
      'The other team chooses the end-zone dot for that face-off.',
    ],
    questions: [
      'Move the dark forward ahead of the white defenceman in frame 3: what happens now?',
      'Move the shooter in frame 1 across the centre red line and replay: is it still icing?',
    ],
    A: ['D1', 'F1'], B: ['F1', 'D1', 'G'],
    frames: [
      { title: 'From his own half', note: 'Under pressure, the dark defenceman shoots the puck down the ice from his own half, behind the centre red line.', puck: 'A.D1',
        at: { 'A.D1': [-12, 3], 'A.F1': [-2, -7], 'B.F1': [-9.6, 1.4], 'B.D1': [2.5, -3.5], 'B.G': [26.2, 0] } },
      { title: 'The race', note: 'The puck will cross the goal line. A dark forward and a white defenceman race for it.', puck: [15, -4], dur: 1.3,
        at: { 'A.D1': [-10.6, 3], 'A.F1': [8, -7.4], 'B.F1': [-8, 1.2], 'B.D1': [12, -5.2], 'B.G': [26, 0.2] } },
      { title: 'Judged at the dots', note: 'The puck is beyond the goal line. The white defenceman’s skate reaches the end-zone face-off dots first and he would touch the puck first: icing, play stops (Rule 81). Had the dark forward been ahead, play would go on.', puck: [28.6, -5], dur: 1.2,
        at: { 'A.D1': [-7, 2.6], 'A.F1': [18.4, -7.6], 'B.F1': [-4.6, 0.6], 'B.D1': [21.1, -5.4], 'B.G': [26, -0.6] } },
    ],
  },
];

export const LIBRARY: Scenario[] = SPECS.map(build);
export const LIBRARY_IDS = LIBRARY.map((s) => s.id);
export const libraryScenario = (id: string) => LIBRARY.find((s) => s.id === id);
export const FAMILIES = [...new Set(LIBRARY.map((s) => s.family))];
