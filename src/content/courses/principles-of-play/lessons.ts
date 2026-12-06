import type { Lesson } from '../../schema.ts';

const TULSKY = 'tulsky-2013-zone-entries';

export const lessons: Lesson[] = [
  /* ------------------------------------------------------------------ lecture */
  {
    id: 'principles-of-play.1-space-time-support-numbers',
    courseId: 'principles-of-play',
    mode: 'lecture',
    title: 'Who Can Reach Which Ice First',
    minutes: 90,
    summary:
      'Time and space as the game’s currency; time-to-intercept derived from first principles; space control and passing-lane margins as the Academy’s model; pressure, support and numbers read through that model; the off-side rule as the constraint on every entry.',
    concepts: [
      'space', 'time-and-space', 'time-to-intercept', 'space-control', 'pressure', 'gap-control', 'angling',
      'passing-lane', 'support', 'triangulation', 'width-and-depth', 'numerical-advantage', 'overload', 'odd-man-rush',
    ],
    blocks: [
      { type: 'heading', text: 'The currency of the game' },
      { type: 'prose', text: 'A puck carrier can skate, pass or shoot only for as long as no opponent can take the option away. What bounds his options is not how much ice is empty but how soon an opposing stick can arrive. Coaches compress this into the phrase [[time-and-space|time and space]]. The two words name one quantity seen from two sides: [[space]] is ice you can reach before an opponent can; time is how long you have before the nearest opponent reaches you. This course takes that sentence literally and builds a model of it.' },
      { type: 'claim', cls: 'C', sources: ['johnston-2018-hockey-plays-and-strategies'], text: 'Tactical systems are coaching conventions: widely taught and described in coaching books, with almost no published experiments comparing them. A standard coaching text, Johnston and Walter’s *Hockey Plays and Strategies* (2nd ed.), organises the game by phase and zone — its chapters treat breakouts, neutral-zone play, zone entries, forechecking, backchecking and zone coverage. The Academy has read its table of contents only and attributes no diagram or claim to it.' },
      { type: 'prose', text: 'The Academy therefore teaches tactics three ways and keeps them apart. As **convention**: what coaches teach and the reasons they give. As **geometry**: what follows from distances, speeds and numbers, computed by a model whose every assumption is visible. As **open question**: what nobody has shown, with the test it would need. The geometry is never a measurement of real play (see [[measurement-vs-model]]).' },

      { type: 'heading', text: 'Time-to-intercept from first principles' },
      { type: 'prose', text: 'A skater is at a position with some velocity. When can he first put his stick on a given point of the ice? The Academy’s [[time-to-intercept]] answers with four ingredients, exactly as the Tactical Rink Laboratory computes it. (1) **Reaction time τ**: for τ seconds he continues as he was, drifting with his current velocity. (2) **Reach r**: the stick, not the body, must arrive, so the distance to skate is the distance to the point less r; if that is zero or less, he is there at time τ. (3) **Acceleration a up to a top speed v**: starting from the speed u he already has *along the line to the point*, he accelerates at a until he reaches v and then holds it. Reaching top speed takes (v − u)/a seconds and covers u·t + ½·a·t² metres; a shorter distance D takes (−u + √(u² + 2aD))/a seconds. (4) **Moving away**: if u is negative he must first brake, which costs |u|/a seconds and carries him u²/2a metres further off, and then start from rest.' },
      { type: 'claim', cls: 'M', text: 'The laboratory’s default skater has τ = 0.3 s, a = 4 m/s², v = 8 m/s and r = 1.2 m. These are neutral assumptions, not measurements; each can be changed. A standing skater 10 m from a point must skate 8.8 m: 2 s and 8 m to reach top speed, 0.1 s for the rest, plus the reaction time — 2.4 s.' },
      { type: 'table', cls: 'M', caption: 'Time-to-intercept of the default skater (model arithmetic)', head: ['State of the skater', 'Distance to the point', 'Time'], rows: [
        ['standing', '5 m', '1.68 s'],
        ['standing', '10 m', '2.40 s'],
        ['standing', '15 m', '3.03 s'],
        ['skating towards the point at 6 m/s', '10 m', '1.24 s'],
        ['skating directly away at 6 m/s', '10 m', '4.69 s'],
      ] },
      { type: 'prose', text: 'The last two rows carry the first lesson of the course. The same ten metres cost 1.24 s or 4.69 s depending on which way the skater is already going. Velocity matters more than position: a player who has committed his momentum is, for a moment, far from everything behind him. Much of tactics is the manipulation of opponents’ velocities, not of their positions.' },
      { type: 'task', taskId: 'principles-of-play.tti-standing-skater' },
      { type: 'task', taskId: 'principles-of-play.velocity-matters' },
      { type: 'claim', cls: 'E', sources: ['topic-skating-acceleration-marino-1983'], text: 'For scale: filmed front-style skating starts of 69 male skaters took a mean 1.95 s for the first 6.0 m, with a mean velocity of 5.75 m/s at the 6.0 m mark and a mean average acceleration of 2.96 m/s² (skill level not stated in the abstract).' },
      { type: 'claim', cls: 'F', sources: ['topic-skating-top-speed-nhl-edge'], text: 'At the other extreme, the top in-game skating speed in NHL player tracking from 2021-22 to April 2025 was reported by the league as 24.82 mph (about 11.1 m/s) — a single burst, league tracking data, not a peer-reviewed measurement.' },
      { type: 'claim', cls: 'M', text: 'What the model ignores: skill; body orientation (a skater facing the wrong way, or skating backwards, is treated like any other); handedness; deception; fatigue; the cost of turning (the velocity component across the line to the target is simply discarded, which flatters players skating across the play); obstacles such as the net and other bodies; and the fact that the puck moves — arrival is computed to fixed points. Its default skater is brisker from a standing start than the mean of the sample above and slower than the fastest NHL bursts. Its outputs are comparisons under stated assumptions, never predictions of a real play.' },
      { type: 'task', taskId: 'principles-of-play.model-ignores' },

      { type: 'heading', text: 'From one skater to the sheet: space control' },
      { type: 'prose', text: 'Compute, for any point of the ice, the earliest arrival of each team. The team that arrives first owns the point. To avoid hard borders the laboratory turns the margin into a share with a logistic curve of width 0.45 s: equal arrival gives 50 %, arriving 0.45 s earlier 73 %, 0.9 s earlier 88 %. Averaged over a zone on a grid of 1.5 m cells, this is the [[space-control|control share]] the overlay reports.' },
      { type: 'claim', cls: 'F', sources: ['taki-2000-dominant-region'], text: 'The idea has a published origin. Taki and Hasegawa (2000) defined a player’s “dominant region” as the region he can reach earlier than anyone else — a Voronoi region with the distance function replaced by a time function — built it into a motion-analysis system and tried it on real soccer scenes.' },
      { type: 'claim', cls: 'I', sources: ['fernandez-2018-wide-open-spaces', 'spearman-2018-beyond-expected-goals', 'topic-space-control-ritchie-2022', 'topic-space-control-inayatali-2024'], text: 'Later conference papers carry the idea to tracking data in soccer (Fernández and Bornn 2018; Spearman 2018) and in ice hockey (Ritchie, Harell and Shreeves 2022; Inayatali and Chan 2024). The Academy has verified these works bibliographically only — their titles and venues, not their contents — and reports no method or result from them. Its own model is a deliberately simple member of the family.' },
      { type: 'figure', figure: { kind: 'scenario', scenarioId: 'entry-carry', frame: 0, overlay: 'control' }, cls: 'M', caption: 'Space control before a zone entry (library scenario “Zone entry: carried in”; dark attacks to the right). The map shows who reaches which ice first under the default assumptions — a model, drawn on a coaching illustration.' },

      { type: 'heading', text: 'Taking time and space away' },
      { type: 'claim', cls: 'C', text: '[[pressure|Pressure]] is the defender’s side of the same coin. Coaches teach two tools. [[gap-control|Gap control]]: a defender retreating before a carrier keeps the distance between them small, to deny him time and to confront him near the blue line, at the stated risk of being beaten wide. [[angling|Angling]]: approach on a line that takes away one side — usually the middle — so that the carrier’s remaining choices lie towards the boards; steer, do not chase.' },
      { type: 'claim', cls: 'M', text: 'In the model, pressure on the carrier is the time-to-intercept of the nearest opponent to the puck. Halving a gap does not halve it (5 m: 1.68 s; 10 m: 2.40 s), because reaction and acceleration are fixed costs. Angling appears as a choice of which ice the carrier keeps: a defender arriving from the inside has short arrival times to the middle and long ones along the wall, so the carrier’s region is a strip that the boards cut off. And a defender who charges head-on has, by the velocity rows of the table, the longest time to anything beside or behind him.' },

      { type: 'heading', text: 'A pass is a race: lanes and support' },
      { type: 'prose', text: 'A [[passing-lane]] is open if the puck is past every point of it before an opposing stick can get there. The laboratory’s lane model lets the pass leave after a release delay at speed s and lose speed at a constant rate d, so that it reaches distance x after (s − √(s² − 2dx))/d seconds. Every half metre along the lane it compares that time with each opponent’s time-to-intercept. The smallest difference is the lane’s **margin**: positive, the puck is past before anyone arrives; negative, the pass is interceptable, and the model names by whom and where. Margins below zero are labelled *closed*, from zero to 0.25 s *tight*, above that *open*.' },
      { type: 'claim', cls: 'M', text: 'Defaults: release 0.25 s, s = 18 m/s, d = 1.2 m/s². All three are assumptions; the Academy’s library holds no verified measurement of puck-on-ice friction. A 12 m pass then takes 0.93 s including the release.' },
      { type: 'table', cls: 'M', caption: 'Margin of a 12 m pass against one standing defender (model arithmetic, default parameters)', head: ['Defender stands', 'Off the lane by', 'Margin', 'Verdict'], rows: [
        ['level with the midpoint', '1.0 m', '−0.32 s', 'closed'],
        ['level with the midpoint', '1.5 m', '+0.10 s', 'tight'],
        ['level with the midpoint', '2.0 m', '+0.34 s', 'open'],
        ['level with the midpoint', '3.0 m', '+0.64 s', 'open'],
        ['2 m from the passer', '3.0 m', '+0.87 s', 'open'],
        ['level with the receiver', '3.0 m', '+0.32 s', 'open'],
      ] },
      { type: 'prose', text: 'Two readings. A standing defender closes a lane only by standing practically in it: about a stick and a half. And the same offset closes more the farther down the lane he stands, because the puck needs time to get there and he uses that time. What the model cannot show is the other effect of pressure near the passer — a hurried, softer or later pass — because release and speed are fixed numbers in it.' },
      { type: 'task', taskId: 'principles-of-play.lane-verdict' },
      { type: 'claim', cls: 'C', text: '[[support|Support]] is the work of players without the puck: be reachable — close enough for a quick pass, at an angle away from the nearest stick. [[triangulation|Triangulation]] arranges three attackers as a triangle, not a line, so the carrier has two lanes at different angles. [[width-and-depth|Width and depth]] spread a team across the sheet and stagger it along its length.' },
      { type: 'claim', cls: 'M', rules: ['nhl.rink.width', 'iihf.rink.width', 'diff.rinkSize'], text: 'The geometry behind the conventions: two lanes that diverge by 60° are as far apart as their distance from the passer, so 5 m out a defender who closes one stands 5 m from the other — far outside the 1.5 m of the table. Receivers in a line share one lane and one defender covers both. Width is set by the rulebook: the NHL sheet is 85 ft (25.9 m) wide, the IIHF sheet anywhere from 26 m to 30 m; the same alignment drawn on a wider sheet gives defenders longer arrival times to the walls. Whether that changes play is an empirical question the model cannot answer.' },
      { type: 'claim', cls: 'E', sources: ['topic-space-control-radke-2023'], text: 'Passing lanes have been measured on real data, with other definitions than the Academy’s: Radke and colleagues computed passing metrics from puck and player tracking of 1,221 NHL games of 2021-22 and report that forwards tend to complete fewer passes with smaller passing lanes, that defencemen pass to forwards significantly more than to their partners, and that the new metrics do not correlate well with assists.' },

      { type: 'heading', text: 'Numbers: the overload and the odd-man rush' },
      { type: 'claim', cls: 'C', text: 'At equal strength a [[numerical-advantage]] can only be local and temporary. An [[overload]] brings more attackers than defenders into one region and leaves another empty. An [[odd-man-rush]] is the same thing in [[transition]]: 2-on-1, 3-on-2. By convention the lone defenceman on a 2-on-1 stays between the attackers and takes away the pass, leaving the shooter to the goaltender; the attackers stay wide and decide early.' },
      { type: 'prose', text: 'Why is a 2-on-1 a geometry problem? The defender has one body and two quantities to affect: the carrier’s time and the margin of the cross-ice lane. Both are functions of where he stands, and improving one worsens the other. Put the two attackers level, 10 m apart, and a standing defender some distance goal-side of the line between them.' },
      { type: 'table', cls: 'M', caption: 'One standing defender against two attackers 10 m apart (model arithmetic, default parameters)', head: ['Defender goal-side of the passing line by', 'Lateral position', 'Margin of the cross-ice pass', 'His time to the carrier'], rows: [
        ['1 m', 'midway', '−0.26 s (closed)', '1.70 s'],
        ['1 m', '3 m towards the carrier', '−0.09 s (closed)', '1.02 s'],
        ['2 m', 'midway', '+0.40 s (open)', '1.75 s'],
        ['2 m', '3 m towards the carrier', '+0.57 s (open)', '1.20 s'],
        ['4 m', 'midway', '+0.92 s (open)', '1.91 s'],
      ] },
      { type: 'prose', text: 'The lane closes steeply inside the last two metres and hardly at all beyond; the carrier’s time changes slowly. So the pass can be denied only by a defender who is almost on the passing line at the moment of the pass — which is what “take away the pass” demands — and every metre of early retreat gives the pass back. A [[backcheck|backchecker]] who can reach the far part of the lane restores the numbers. The table is static; real defenders retreat at speed, backwards, and the model charges nothing for that.' },
      { type: 'figure', figure: { kind: 'scenario', scenarioId: 'rush-2on1', frame: 2, overlay: 'lanes' }, cls: 'M', caption: 'The library’s 2-on-1 at the keyframe “Decision”, with the lane overlay: dark attacks (carrier F1, F2 wide, F3 trailing), white defends with one defenceman and a backchecker.' },
      { type: 'task', taskId: 'principles-of-play.rush-figure' },

      { type: 'heading', text: 'The rule that shapes every entry' },
      { type: 'claim', cls: 'R', rules: ['nhl.offside.definition', 'iihf.offside.definition'], text: 'Attacking players may not precede the puck into the attacking zone. Skates decide: a player is off-side when both skates are completely over the leading edge of the blue line before the puck has completely crossed it. The NHL and IIHF texts agree on this; see [[offside]].' },
      { type: 'figure', figure: { kind: 'rink', diagram: 'offside' }, caption: 'An entry: onside and off-side positions at the blue line.' },
      { type: 'claim', cls: 'M', rules: ['nhl.offside.definition', 'iihf.offside.definition'], text: 'What follows geometrically: at the moment of entry no attacker without the puck may be deeper than the puck. The attack can have width at the line but depth only behind it, and attackers without the puck must time their crossing — the line takes velocity from them and, in time-to-intercept terms, hands time to the defenders. This is why gap control aims at the blue line, and why there are two answers to a defended line: carry the puck across ([[controlled-entry]]) or shoot it in first and chase it ([[dump-and-chase]]).' },
      { type: 'task', taskId: 'principles-of-play.offside-skates' },
      { type: 'task', taskId: 'principles-of-play.explain-tti' },
      { type: 'task', taskId: 'principles-of-play.read-2on1' },
    ],
  },

  /* ------------------------------------------------------------------ seminar */
  {
    id: 'principles-of-play.2-contested-questions',
    courseId: 'principles-of-play',
    mode: 'seminar',
    title: 'Three Contested Questions',
    minutes: 60,
    summary: 'Possession as cause or symptom; carrying the puck in or dumping it in; whether a geometric model can say anything about real hockey. Each position carries its evidence class.',
    concepts: ['time-and-space', 'space-control', 'passing-lane', 'controlled-entry', 'dump-and-chase', 'selection-bias'],
    blocks: [
      { type: 'prose', text: 'Each question below is argued in hockey as if it were settled. For each position, note its evidence class before you weigh it: a convention and a statistical association are different kinds of thing, and neither is an experiment.' },
      { type: 'positions', question: 'Is possession a cause of winning or a symptom of it?', positions: [
        { label: 'Cause', cls: 'C', argument: 'A team cannot shoot without the puck, and the opponent cannot shoot while it is kept. Coaches therefore teach [[possession]] as the means of creating chances and of defending. This is a reasoned convention, not a measured effect.' },
        { label: 'Predictor, as measured', cls: 'S', sources: ['macdonald-2012-expected-goals'], argument: 'At team level, 5-on-5, shot-based counts in one half of a season predicted goal rates in the other half about as well as goals themselves: on the 2010-11 validation season the mean squared errors were 0.081 for goals, 0.084 for shots, 0.077 for Fenwick and 0.078 for Corsi, and 0.053 for a ridge model combining goals, shots, hits and face-offs (Macdonald 2012). That is prediction; it is silent on cause.' },
        { label: 'Symptom', cls: 'I', sources: ['topic-score-effects-mccurdy-2014', 'topic-score-effects-mccurdy-2020'], argument: 'If a leading team protects its lead by giving the puck away safely, shot share falls *because* of the score, and the association between possession and winning mixes cause and effect. Analysts call this [[score-effects]]; the library lists work on it (McCurdy 2014, 2020) that the Academy has verified bibliographically only and does not report. Taught here as an interpretation in need of its test: shot shares by score state within the same teams.' },
      ], prompt: 'Which observation would separate “possession causes winning” from “winning positions cause possession patterns”?' },

      { type: 'table', cls: 'S', sources: [TULSKY], caption: 'Tulsky et al. (2013), Table 1: shots and goals per 5-on-5 zone entry, puck carried in vs dumped in. NHL 2011-12, 330 hand-tracked games; each table entry rests on at least 3,000 entries; shots include those that miss the net.', head: ['Data set', 'Shots: carried', 'Shots: dumped', 'Goals: carried', 'Goals: dumped'], rows: [
        ['PHI for', '0.55', '0.24', '0.039', '0.017'],
        ['PHI against', '0.58', '0.25', '0.037', '0.012'],
        ['MIN for', '0.58', '0.26', '0.031', '0.010'],
        ['MIN against', '0.60', '0.28', '0.027', '0.015'],
        ['WSH for', '0.56', '0.25', '0.035', '0.014'],
        ['WSH against', '0.54', '0.22', '0.037', '0.013'],
        ['BUF for', '0.53', '0.24', '0.032', '0.018'],
        ['BUF against', '0.59', '0.26', '0.038', '0.010'],
        ['Rest of league', '0.62', '0.28', '0.035', '0.015'],
      ] },
      { type: 'positions', question: 'Carry it in or dump it in?', positions: [
        { label: 'Carry: every data set says so', cls: 'S', sources: [TULSKY], argument: 'In all nine data sets entries with possession produced more than twice as many shots and goals per entry as dump-ins: 0.53–0.62 against 0.22–0.28 shots, 0.027–0.039 against 0.010–0.018 goals. Observers agreed on a given entry more than 85 % of the time. The authors conclude that shot differential is driven almost entirely by neutral-zone play.' },
        { label: 'The comparison is not an experiment', cls: 'I', argument: 'Entries are not randomly assigned. Players carry when they have speed, space or numbers and dump when the line is defended or a change is due, so the table compares situations as much as choices ([[selection-bias]]). What a team would gain by carrying in the situations where it now dumps — or lose, in turnovers at the line — the table cannot say.' },
        { label: 'The dump-in is a different tool', cls: 'C', argument: 'Coaches teach the dump-in to put the puck behind a set defence, to change lines and to avoid losing the puck at the blue line with the whole unit moving forward. Its claimed value lies partly in what it avoids, which shots per entry do not count.' },
      ], prompt: 'What data would you need to estimate the effect of the choice itself?' },
      { type: 'task', taskId: 'principles-of-play.tulsky-table' },

      { type: 'positions', question: 'Can a geometric model say anything about real hockey?', positions: [
        { label: 'Yes: it states the constraints', cls: 'M', sources: ['taki-2000-dominant-region'], argument: 'Whatever skill adds, nobody intercepts a pass he cannot reach. Arrival times bound what is possible, and the model’s use is comparative: move one player, see what changes and why. The underlying idea — regions reachable first — has been published since Taki and Hasegawa (2000).' },
        { label: 'No: what decides plays is what it omits', cls: 'I', argument: 'Skill, deception, orientation, handedness and fatigue are absent; pass speed is one fixed number; targets do not move. A margin of ±0.2 s can be flipped by a defensible change of parameters. Until it is compared with tracking data its outputs are illustrations of an argument, not evidence.' },
        { label: 'It could, after validation', cls: 'H', sources: ['topic-space-control-radke-2023'], argument: 'Hypothesis: lane margins computed from tracking data predict pass completion better than pass length alone. Passing metrics have been computed from NHL tracking (Radke et al. 2023, 1,221 games), so the test is feasible in principle; it has not been run on this model.' },
      ] },
      { type: 'task', taskId: 'principles-of-play.carry-or-dump' },
      { type: 'task', taskId: 'principles-of-play.model-validation' },
    ],
  },

  /* --------------------------------------------------------------- laboratory */
  {
    id: 'principles-of-play.3-laboratory',
    courseId: 'principles-of-play',
    mode: 'laboratory',
    title: 'Laboratory: Move One Defender',
    minutes: 90,
    summary: 'Three one-variable experiments in the Tactical Rink Laboratory: a defender’s gap on a 2-on-1, one defender’s position against a cycle, and a 3-on-2 of your own.',
    concepts: ['time-to-intercept', 'space-control', 'passing-lane', 'gap-control', 'odd-man-rush', 'overload'],
    blocks: [
      { type: 'prose', text: 'Method for all three experiments: change one thing at a time, record the reading before and after, and write down the parameters you used. In the library scenarios team A wears dark and team B white. Everything you record is output of the Academy’s model on a coaching illustration — report it as such.' },
      { type: 'lab', lab: 'lab-tactics', params: { scenario: 'rush-2on1', overlay: 'lanes' }, title: 'Experiment 1 — one defender, two threats',
        brief: 'Go to the keyframe “Decision”. Dark attacks: A.F1 has the puck, A.F2 is the wide option, A.F3 trails; white has one defenceman (B.D) and a backchecker (B.BC). Record the margin and verdict of the lane F1→F2, who the interceptor is, and the pressure on the carrier. Then move B.D in steps of half a metre, first towards the carrier, then towards the passing lane, recording both readings at each step. Finally restore B.D and move only B.BC towards the lane until the verdict changes. At what gap does the lane close, and what did each closing cost?' },
      { type: 'lab', lab: 'lab-tactics', params: { scenario: 'ozone-cycle', overlay: 'control' }, title: 'Experiment 2 — one defender against an overload',
        brief: 'At the keyframe “Corner” dark (A) has the puck low with three forwards on the strong side; white (B) defends in zone coverage. Record dark’s control share of the end zone. Move one white defender only — try B.W1 from the wall to the slot, then B.D2 from the net to the corner — and record the share and where on the map the colour changed. Which single move takes the most ice from the attackers, and which ice does it give up?' },
      { type: 'lab', lab: 'lab-tactics', params: { scenario: 'rush-3on2', overlay: 'lanes' }, title: 'Experiment 3 — build a 3-on-2',
        brief: 'Starting from the library 3-on-2 (or a blank scenario), set three attackers as a triangle and two defenders against them, without a backchecker. Search for the alignment of the two defenders that leaves the fewest open lanes from the carrier, and note the pressure on the carrier in that alignment. Then let the attackers answer with one move. Save the result as your own scenario with coaching notes.' },
      { type: 'claim', cls: 'M', text: 'A caution for the write-up: the alignment that minimises open lanes under the default parameters need not do so under others. Report at least one result again with a changed parameter (pass speed or reaction time) before you call it robust.' },
      { type: 'task', taskId: 'principles-of-play.lab-3on2' },
    ],
  },
];
