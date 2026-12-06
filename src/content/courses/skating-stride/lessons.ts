import type { Lesson } from '../../schema.ts';

const C = 'skating-stride';
const M77 = 'marino-1977-kinematics-skating-velocities';
const M79 = 'topic-skating-start-acceleration-marino-1979';
const M83 = 'topic-skating-acceleration-marino-1983';
const UPJ = 'upjohn-2008-3d-kinematics-forward-skating';
const REN = 'renaud-2017-skate-starts-high-low-calibre';
const SHELL = 'shell-2017-skating-start-propulsion';
const BUD = 'budarick-2020-skating-sprints-run-to-glide';
const BUCK = 'topic-skating-sprint-buckeridge-2015';
const LIG = 'lignell-2018-high-intensity-skating';
const EDGE = 'topic-skating-top-speed-nhl-edge';
const BRACKO = 'bracko-1998-skating-characteristics';
const DEK = 'dekoning-1992-ice-friction-speed-skating';

export const lessons: Lesson[] = [
  {
    id: `${C}.1-push-sideways`, courseId: C, mode: 'lecture', title: 'Why You Push Sideways', minutes: 30,
    summary: 'A runner pushes backwards against the ground; a skater cannot, because the ice barely resists a blade sliding along its length. What the blade does resist, and how a sideways push becomes forward motion.',
    concepts: ['push-off', 'ice-friction'],
    blocks: [
      { type: 'prose', text: 'Watch a skater from above and the legs do not swing backwards like a runner’s. They push out to the side, in a V. This lecture explains why that is not a matter of style but of physics, and it uses the skating model of the Biomechanics Lab, which you know from SSP 201.' },
      { type: 'heading', text: 'A surface chosen for not pushing back' },
      { type: 'claim', cls: 'E', sources: [DEK], text: 'Measured on special skates during real speed skating, the coefficient of [[ice-friction|ice friction]] was 0.0046 on the straights and 0.0059 in the curves (de Koning and colleagues, 1992): a blade sliding along its length is held back by well under one per cent of the weight on it.' },
      { type: 'claim', cls: 'M', text: 'That is what makes gliding possible, and it is also why a skater cannot push backwards: a blade pointed forwards would simply slide. Across its length the blade bites into the ice and does not slide. So the ice can push on a skater only at right angles to the blade.' },
      { type: 'heading', text: 'Turning the blade out' },
      { type: 'claim', cls: 'M', text: 'To be driven forwards, the skater turns the pushing blade outwards, at an angle α to the direction of travel, and drives it away from the body. The ice pushes back at right angles to the blade; part of that push points forwards, the rest sideways.' },
      { type: 'formula', cls: 'M', text: 'F_forward = F · sin α     F_sideways = F · cos α', where: 'F the push of the ice on the skate, at right angles to the blade; α the angle between blade and direction of travel. At α = 90° the whole push is forwards — that is the first step of a start; at small angles most of it is sideways.' },
      { type: 'task', taskId: `${C}.forward-share` },
      { type: 'claim', cls: 'M', text: '[[push-off|The push-off]] sets the angle. The skate travels forwards with the body at the glide speed and sideways at the speed the leg drives it out; the blade must point along the skate’s own path, so tan α = sideways leg speed ÷ glide speed. The faster the glide, the smaller the angle, and the smaller the forward share of the same push.' },
      { type: 'lab', lab: 'lab-biomechanics', params: { model: 'skate', part: 'push', vGlide: '2', vPush: '2' }, title: 'Push at two speeds', brief: 'Start at a glide speed of 2 m/s and raise it to 8 m/s with the leg speed fixed at 2 m/s. Watch the blade angle and the forward share fall — and the forward power level off at force × leg speed: the leg, not the glide, sets the ceiling.' },
      { type: 'claim', cls: 'I', text: 'The model leaves out a great deal: the edge angle of the blade, the friction of the gliding skate, air, the boot and the body’s rise and fall. It explains why the push goes to the side; it does not predict a skater’s speed.' },
      { type: 'task', taskId: `${C}.why-sideways` },
    ],
  },
  {
    id: `${C}.2-the-stride`, courseId: C, mode: 'lecture', title: 'The Stride', minutes: 35,
    summary: 'Push-off, glide and recovery; stride rate and stride length; one skate or two on the ice; what high-calibre players do differently — and how much of a game is spent gliding.',
    concepts: ['skating-stride', 'stride-rate-and-length', 'support-phases'],
    blocks: [
      { type: 'claim', cls: 'C', text: 'Coaches describe the [[skating-stride|stride]] in three phases: the push-off to the side, a glide on the other skate, and the recovery, in which the pushing leg is brought back under the body for the next stride. The left and right legs take turns.' },
      { type: 'heading', text: 'Faster: more strides or longer ones?' },
      { type: 'claim', cls: 'E', sources: [M77], text: 'Marino filmed ten skaters at a maximal and two submaximal speeds. [[stride-rate-and-length|Stride rate]] rose with speed; stride length showed no statistically significant change across the three speeds (1977).' },
      { type: 'task', taskId: `${C}.rate-or-length` },
      { type: 'claim', cls: 'E', sources: [M77], text: 'In the same study the time on one skate ([[support-phases|single support]]) and on both (double support) both shortened as speed rose, double support proportionately more.' },
      { type: 'task', taskId: `${C}.double-support` },
      { type: 'heading', text: 'What better skaters do' },
      { type: 'claim', cls: 'E', sources: [UPJ], text: 'Upjohn and colleagues tracked the legs of low- and high-calibre players skating on a treadmill at a self-selected speed. The movement patterns and stride rates were similar; the high-calibre players moved hip, knee and ankle through a greater range and at a greater rate, forwards-backwards and sideways, giving a longer stride and a wider push to the side (2008). The abstract gives neither angles nor group sizes.' },
      { type: 'claim', cls: 'I', sources: [M77, UPJ], text: 'The two findings do not contradict each other. Marino compared one skater at different speeds; Upjohn compared different skaters at the speed each chose. Within a skater speed came from rate; between skaters, calibre showed in length.' },
      { type: 'heading', text: 'Gliding' },
      { type: 'claim', cls: 'E', sources: [BRACKO], text: 'In a slow-motion analysis of twelve NHL forwards in games, the largest share of time, 39.0%, was spent on a two-foot glide — not striding at all (Bracko and colleagues, 1998).' },
      { type: 'task', taskId: `${C}.glide-share` },
    ],
  },
  {
    id: `${C}.3-the-start`, courseId: C, mode: 'lecture', title: 'The Start', minutes: 35,
    summary: 'The first strides from rest look more like running; what the classic film studies measured, what motion capture on the ice adds, a 30-metre sprint timed in three parts, and the differences between men and women.',
    concepts: ['skating-start', 'skating-speed', 'support-phases'],
    blocks: [
      { type: 'heading', text: 'The first second and a half' },
      { type: 'claim', cls: 'E', sources: [M79], text: 'Filming four skaters at 100 frames a second, Marino found the highest acceleration immediately after the first movement, lasting about 1.25 seconds, and positive acceleration through about the first 1.75 seconds of a front start (1979).' },
      { type: 'claim', cls: 'E', sources: [M83], text: 'In a larger study of 69 men, the first 6.0 metres of a front start took 1.95 s on average; the mean speed at the 6-metre mark was 5.75 m/s and the mean acceleration over the 6 metres 2.96 m/s². Fast starts went with a high stride rate, a marked forward lean at touchdown, short single-support periods and the recovering foot placed below the hip (Marino 1983).' },
      { type: 'task', taskId: `${C}.average-speed` },
      { type: 'claim', cls: 'E', sources: [REN], text: 'With ten cameras on the ice, Renaud and colleagues compared the first four steps of a “hybrid-V” start in seven high- and eight low-calibre men. The groups had similar leg strength, yet the high-calibre skaters went faster; they produced more vertical acceleration of the body’s centre of mass in each step, which the authors link to better horizontal traction, less double support and a higher stride rate (2017).' },
      { type: 'heading', text: 'Thirty metres in three parts' },
      { type: 'table', cls: 'E', caption: 'A 30 m maximum-effort forward sprint, 15 repetitions each, mean (SD) in seconds (Buckeridge and colleagues, 2015)', sources: [BUCK],
        head: ['', 'First 10 m', 'Last 10 m', 'Full 30 m'],
        rows: [
          ['High calibre (n = 9, varsity)', '1.93 (0.03)', '1.14 (0.02)', '4.42 (0.10)'],
          ['Low calibre (n = 9, recreational)', '2.26 (0.06)', '1.23 (0.02)', '4.95 (0.26)'],
        ] },
      { type: 'claim', cls: 'I', sources: [BUCK], text: 'Most of the high-calibre players’ advantage came early: 15% faster over the first ten metres, 7% over the last ten. The start, not top speed, separated the groups most.' },
      { type: 'formula', cls: 'M', text: 'v(t) = v_max · (1 − e^(−t/τ))', where: 'A two-parameter description of a sprint from rest: v_max the top speed, τ how quickly it is approached. It follows from a constant push against a resistance growing with speed; it is not derived from the stride. The laboratory of this course fits it to the table above.' },
      { type: 'heading', text: 'Men and women' },
      { type: 'claim', cls: 'E', sources: [BUD], text: 'Over 30 m from rest, high-calibre men reached a peak speed of 8.96 ± 0.44 m/s and women 8.02 ± 0.36 m/s; peak speed was strongly correlated with peak leg strength (R² = 0.81), and the men accelerated more in the first steps, after which stride-by-stride accelerations were similar (Budarick and colleagues, 2020).' },
      { type: 'claim', cls: 'E', sources: [SHELL], text: 'In the first seven steps, elite women skated with about 10° less hip abduction than elite men and about 10° more knee extension at ice contact (nine men, ten women; Shell and colleagues, 2017).' },
      { type: 'task', taskId: `${C}.strength-class` },
    ],
  },
  {
    id: `${C}.4-speed-in-the-game`, courseId: C, mode: 'lecture', title: 'Speed in the Game', minutes: 25,
    summary: 'How far players skate in an NHL game, how much of it hard, how speed falls by the third period, and the fastest bursts the league’s tracking has recorded — with what each number can be compared to.',
    concepts: ['skating-speed', 'time-on-ice', 'sample-and-population'],
    blocks: [
      { type: 'claim', cls: 'E', sources: [LIG], text: 'Tracked through one NHL game, 36 players covered 4,606 ± 219 m on average, 2,042 m of it at high intensity. Defencemen skated 29% more in total and were on the ice 47% longer; forwards did 54% more high-intensity skating per minute. Sprint speed was 5–8% higher in the first two periods than in the third and overtime (Lignell and colleagues, 2018).' },
      { type: 'claim', cls: 'F', sources: [EDGE], text: 'The NHL’s puck and player tracking reported a top burst of 24.82 mph (about 11.1 m/s, 40 km/h) by Miles Wood in the 2024-25 season, and in March 2026 a new maximum of 24.94 mph by Beck Malenstyn. These are league tracking figures, not peer-reviewed measurements.' },
      { type: 'claim', cls: 'I', sources: [EDGE, BUD], text: 'A game burst of 11 m/s and a sprint-test peak of 9 m/s are not two measurements of the same thing. One is the single fastest moment in thousands of shifts, often with a running start; the other is the mean of a sample sprinting 30 m from a standing start. Before comparing two numbers about [[skating-speed]], ask what was measured, on whom, and over what distance.' },
      { type: 'task', taskId: `${C}.speed-compare` },
    ],
  },
  {
    id: `${C}.5-seminar-legs-or-technique`, courseId: C, mode: 'seminar', title: 'Legs or Technique?', minutes: 30,
    summary: 'Is a fast skater made by strong legs or by good mechanics? The studies of this course point in different directions.',
    concepts: ['skating-stride', 'correlation-and-causation', 'sample-size'],
    blocks: [
      { type: 'positions', question: 'What makes a skater fast?',
        positions: [
          { label: 'Strength', cls: 'S', sources: [BUD], argument: 'Peak skating speed was strongly correlated with peak leg strength, R² = 0.81. The push is a force; more force, more speed.' },
          { label: 'Technique', cls: 'E', sources: [REN, UPJ], argument: 'High- and low-calibre skaters with similar leg strength started at different speeds; better players use a greater range of joint motion and a longer stride. Strength unused by the stride is wasted.' },
          { label: 'Neither study can tell', cls: 'I', sources: [BUD, REN, UPJ], argument: 'Each compares small groups at one moment. A correlation does not say which way the influence runs, and two groups of seven and eight can differ in much that was not measured. Only training one thing and measuring the change could separate them.' },
        ],
        prompt: 'Take a position in 200–300 words. For each study you cite, say what was measured, on how many people, and whether the result is a difference, an association or a cause.' },
      { type: 'task', taskId: `${C}.legs-or-technique` },
    ],
  },
  {
    id: `${C}.6-lab-fit-a-sprint`, courseId: C, mode: 'laboratory', title: 'Fit a Sprint', minutes: 60,
    summary: 'Find the top speed and time constant that best reproduce Buckeridge’s 30-metre times, and see where a two-parameter model fits and where it does not.',
    concepts: ['skating-start', 'skating-speed', 'measurement-vs-model'],
    blocks: [
      { type: 'prose', text: 'The high-calibre group of Buckeridge and colleagues ran 30 m in 4.42 s, the first 10 m in 1.93 s and the last 10 m in 1.14 s. Your task is to find a top speed v_max and time constant τ for which the acceleration model gives the same three times — and to say how close you can get.' },
      { type: 'lab', lab: 'lab-biomechanics', params: { model: 'skate', part: 'accel', vMax: '9', tau: '1.5' }, title: 'The acceleration model', brief: 'Change top speed and time constant. The model’s table gives times at the rink’s lines; you need 10, 20 and 30 m — use the formula or a spreadsheet, or read them off the curve. Try first v_max = 9, τ = 1.0, then search around it. Record your best pair and the error of each of the three times.' },
      { type: 'lab', lab: 'lab-biomechanics', params: { model: 'skate', part: 'accel', vMax: '8', tau: '1.5' }, title: 'The other group', brief: 'Repeat for the low-calibre group: 2.26 s, 1.23 s, 4.95 s. Which parameter differs more between the groups, and does that match the lecture’s reading that the start separated them?' },
      { type: 'task', taskId: `${C}.fit-report` },
    ],
  },
];
