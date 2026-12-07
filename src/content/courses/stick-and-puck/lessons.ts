import type { Lesson } from '../../schema.ts';

const C = 'stick-and-puck';

export const lessons: Lesson[] = [
  {
    id: `${C}.1-the-puck`, courseId: C, mode: 'lecture', title: 'The Puck', minutes: 25,
    summary: 'A disc of vulcanised rubber in two systems of measure, kept frozen by rule — and what is and is not known about how it slides and bounces.',
    concepts: ['puck', 'coefficient-of-restitution'],
    blocks: [
      { type: 'claim', cls: 'R', rules: ['nhl.puck.diameter', 'nhl.puck.thickness', 'nhl.puck.weight', 'iihf.puck.diameter', 'iihf.puck.thickness', 'iihf.puck.weight'], text: 'The [[puck]]: 3 in across, 1 in thick, between 5.5 and 6 oz (NHL); 7.6 cm, 2.5 cm, between 156 and 170 g (IIHF).' },
      { type: 'task', taskId: `${C}.puck-grams` },
      { type: 'claim', cls: 'R', rules: ['nhl.equip.puckFrozen'], text: 'The home team must provide pucks “kept in a frozen condition” (NHL Rule 13.2).' },
      { type: 'claim', cls: 'E', sources: ['bigford-2009-puck-and-stick-characterization'], text: 'In a laboratory impact test, a puck’s brand, its temperature and the speed of the impact all changed how hard it struck and how much it rebounded — its [[coefficient-of-restitution|coefficient of restitution]] (Bigford and Smith 2009; more in SKB 220).' },
      { type: 'claim', cls: 'E', sources: ['voyenli-1985-motion-of-puck'], text: 'Physicists have noticed that a disc sliding on a smooth surface under friction has some “easily observed but surprising properties” (Voyenli and Eriksen 1985). Only the abstract was read; what the properties are, the Academy cannot yet say.' },
      { type: 'claim', cls: 'I', text: 'The Library holds no measured coefficient of friction for a puck on ice. The pass model of this course therefore borrows the friction of a speed-skate blade as a stand-in, and says so.' },
    ],
  },
  {
    id: `${C}.2-stickhandling`, courseId: C, mode: 'lecture', title: 'Stickhandling', minutes: 35,
    summary: 'What motion capture found in 27 players, what happens to skating when puck and attention are added, how puck control grows with age, and a test that orders puck skills by difficulty.',
    concepts: ['stickhandling', 'dual-task', 'guttman-scale', 'sample-size'],
    blocks: [
      { type: 'claim', cls: 'E', sources: ['lawrie-2014-stickhandling-kinematics-stick-inertia'], text: '[[stickhandling|Stickhandling]] in the laboratory: 27 male players took a puck through a figure-eight around two obstacles while cameras tracked puck and stick. Instead of the two techniques expected, four patterns of puck movement appeared. Varsity players finished 18% faster than recreational players, with no more errors, higher stick and puck speeds — and the puck about 5 cm further forward (Lawrie 2014, a master’s thesis).' },
      { type: 'claim', cls: 'I', sources: ['lawrie-2014-stickhandling-kinematics-stick-inertia'], text: 'A puck further forward is further from the feet and the body, which may give the stick more room to move it — or expose it to an opponent’s stick. The study measured where the puck was; whether that protects it is a question for a study with opponents.' },
      { type: 'task', taskId: `${C}.four-patterns` },
      { type: 'claim', cls: 'E', sources: ['fait-2011-task-complexity-stickhandling-youth'], text: '[[dual-task|Two tasks at once]]: eight boys aged 10–12 skated with tasks added one at a time — stickhandling, a visual interference task, obstacles. Skating speed and obstacle clearance both fell as the task grew more complex (Fait and colleagues 2011, a pilot).' },
      { type: 'heading', text: 'Growing up with the puck' },
      { type: 'claim', cls: 'E', sources: ['macnab-1979-longitudinal-puck-control-boys'], text: 'Fifteen competitive boys were tested every year from the age of 8 to 12, playing about 66 games a season with practices that stressed skating and individual puck handling. Their skating and puck-control results followed learning curves at “extremely high levels of achievement” (MacNab 1979).' },
      { type: 'table', caption: 'Puck-control standards for Czech players: items passed on a 17-item scale ordered by difficulty (Chmelíř and Perič 2024).', head: ['Age group', 'Standard'], cls: 'E',
        sources: ['chmelir-2024-puck-control-standards-age-6-15'],
        rows: [['Under 7', '0 items'], ['Under 9', '2'], ['Under 11', '4'], ['Under 13', '6'], ['Under 15', '9']] },
      { type: 'claim', cls: 'M', sources: ['chmelir-2024-puck-control-standards-age-6-15', 'chmelir-2025-puck-control-assessment-tool'], text: 'The test is a [[guttman-scale|Guttman scale]]: its items are ordered so that passing one implies passing the easier ones, and the score is a count. The authors built it to replace expert judgement, which they note can be biased.' },
      { type: 'task', taskId: `${C}.u13-items` },
    ],
  },
  {
    id: `${C}.3-passing-and-receiving`, courseId: C, mode: 'lecture', title: 'Passing and Receiving', minutes: 35,
    summary: 'No study of the biomechanics of a pass was found. What there is: sensors that recognise a pass, tracking metrics from two games, the first study of the one-timer — and a model of the pass in time.',
    concepts: ['time-to-intercept', 'passing-lane', 'one-timer', 'measurement-vs-model'],
    blocks: [
      { type: 'prose', text: 'Every game has hundreds of passes. The Library searched for a study that measured how a pass is made or received — the stick, the hands, the cushioning of the puck — and found none. This lecture is built from what exists around that gap.' },
      { type: 'claim', cls: 'M', text: 'A model of the pass in time: a puck sent 15 m at 10 m/s arrives after about 1.5 s. Friction barely changes that over such a distance — with a speed-skate blade’s friction as a stand-in, the puck loses about 1% of its speed. What decides whether the pass arrives is whether an opponent can reach the line of the puck within those 1.5 seconds: the [[time-to-intercept|time to intercept]] of the Tactical Lab.' },
      { type: 'task', taskId: `${C}.pass-time` },
      { type: 'claim', cls: 'E', sources: ['tremblay-2026-classify-passing-shooting-imu'], text: 'Sensors know a pass when they feel one: a neural network classified seven stick actions — wrist shot, slap shot, backhand, one-timer, pass, other, rest — from the accelerations of 43 elite players with an average F1 score of 95.0% using 17 sensors and 93.5% using only two on the hands (Tremblay and colleagues 2026).' },
      { type: 'task', taskId: `${C}.sensor-class` },
      { type: 'claim', cls: 'E', sources: ['radke-2021-passing-pressure'], text: 'Tracking data of the NHL allow passing lanes, passing effectiveness and pressure to be computed. The first paper to do so had two games — games five and six of the 2020 Stanley Cup Final — and its authors stress how little that allows them to say about individual players (Radke and colleagues 2021).' },
      { type: 'heading', text: 'The one-timer' },
      { type: 'claim', cls: 'E', sources: ['swaren-2019-one-timer-slap-shot-motion-capture'], text: 'A [[one-timer]] receives and shoots in one movement. Two professional players each took ten one-timers and ten slap shots under 20 cameras: puck speed 38.0 against 36.4 m/s (p = 0.053), contact between blade and puck 0.015 against 0.020 s. The authors knew of no earlier study (Swarén and colleagues 2019).' },
      { type: 'task', taskId: `${C}.contact-difference` },
      { type: 'claim', cls: 'C', sources: ['iihf-2002-cdp-level1-offensive-tactics'], text: 'The IIHF’s coaching manual names four principles of offensive play: pressure, puck control, support and transition. A pass serves puck control and support — a coaching convention, not a measured finding.' },
    ],
  },
  {
    id: `${C}.4-fitting-the-stick`, courseId: C, mode: 'lecture', title: 'Fitting the Stick', minutes: 30,
    summary: 'What the rulebooks fix about a stick, what sensors in the gloves can tell about which stick suits a player, what the stick’s mass does to handling, and training with a heavy puck.',
    concepts: ['stick-flex', 'handedness', 'stickhandling'],
    blocks: [
      { type: 'claim', cls: 'R', rules: ['nhl.stick.maxLength', 'iihf.stick.maxLength', 'nhl.stick.bladeCurve', 'iihf.stick.bladeCurve'], text: 'A skater’s stick at most 63 in long (NHL) or 1.63 m (IIHF), its blade curve at most ¾ in or 1.9 cm. Everything else — flex, kick point, lie, blade pattern, the player’s [[handedness|hand]] — is chosen.' },
      { type: 'task', taskId: `${C}.stick-rules` },
      { type: 'claim', cls: 'E', sources: ['leger-2022-imu-stick-fitting'], text: 'Ten experienced players took 80 shots with four sticks differing in stiffness, blade pattern or kick point, with sensors in their gloves. Classifiers using hand movement alone sorted players by the stick that suited them with 90–98% accuracy for slap shots and 93–97% for wrist shots (Léger and colleagues 2022).' },
      { type: 'claim', cls: 'E', sources: ['lawrie-2014-stickhandling-kinematics-stick-inertia'], text: 'Changing a stick’s mass and how that mass was distributed had a negligible effect on the gross movement of the stick in stickhandling (Lawrie 2014).' },
      { type: 'claim', cls: 'I', text: 'The Library found no study that changed a stick’s lie, length or blade curve and measured the effect on stickhandling or passing. Advice on how long a stick should be is coaching convention until someone does.' },
      { type: 'heading', text: 'The heavy puck' },
      { type: 'claim', cls: 'E', sources: ['novak-2022-heavy-puck-training'], text: 'Sixteen boys of about 13.6 years trained six weeks with a light puck (60 g) and six with a heavy one (260 g). Training with varied loads raised shot speed, accuracy and bottom-hand grip strength; the heavy puck raised puck speed more than the light one, while gains in accuracy were similar (Novak and colleagues 2022).' },
      { type: 'task', taskId: `${C}.heavy-puck` },
      { type: 'task', taskId: `${C}.explain-receivable` },
    ],
  },
  {
    id: `${C}.5-seminar-measuring-hands`, courseId: C, mode: 'seminar', title: 'Can “Good Hands” Be Measured?', minutes: 30,
    summary: 'Coaches speak of good hands. Three positions on whether a test, a sensor or a trained eye should decide who has them.',
    concepts: ['guttman-scale', 'stickhandling', 'operational-definition', 'inter-observer-reliability'],
    blocks: [
      { type: 'positions', question: 'How should a player’s puck skills be assessed?',
        positions: [
          { label: 'By a standard test', cls: 'I', sources: ['chmelir-2024-puck-control-standards-age-6-15', 'chmelir-2025-puck-control-assessment-tool'], argument: 'A scale of seventeen items ordered by difficulty, with standards by age, replaces judgement that can be biased with a count anyone can repeat. A coach then knows what a 12-year-old should manage.' },
          { label: 'By sensors in play', cls: 'I', sources: ['tremblay-2026-classify-passing-shooting-imu', 'leger-2022-imu-stick-fitting'], argument: 'Gloves with two sensors recognise a pass or a shot with about 94% accuracy. Measured in games, not on a test course, a player’s real habits can be counted without anyone watching.' },
          { label: 'Neither yet', cls: 'H', sources: ['lawrie-2014-stickhandling-kinematics-stick-inertia', 'fait-2011-task-complexity-stickhandling-youth'], argument: 'Skilled players stickhandle in at least four different ways, and every added task — an obstacle, something to watch — changes performance. A test without opponents measures something; whether it is the skill that matters in a game has not been shown.' },
        ],
        prompt: 'Take a position in 200–300 words. Define “good hands” operationally and say how you would check that your measure predicts play.' },
      { type: 'task', taskId: `${C}.measure-critique` },
    ],
  },
  {
    id: `${C}.6-lab-a-pass`, courseId: C, mode: 'laboratory', title: 'A Pass, Modelled — and a Test, Designed', minutes: 75,
    summary: 'Model passes of different speeds in the Biomechanics Lab, set their times against an opponent’s reach in the Tactical Lab, and design the puck-skill test you would use.',
    concepts: ['time-to-intercept', 'measurement-vs-model', 'guttman-scale'],
    blocks: [
      { type: 'lab', lab: 'lab-biomechanics', params: { model: 'slide', v0: '10', mu: '0.0071', distance: '15', drag: '0' }, title: 'Pass speeds', brief: 'A puck sent 15 m. Try 6, 10 and 14 m/s and note the arrival time and speed of each. The friction value is a speed-skate blade’s, a stand-in for the puck’s unmeasured one.' },
      { type: 'lab', lab: 'lab-tactics', params: { scenario: 'breakout-up', overlay: 'lanes' }, title: 'Against an opponent', brief: 'In a breakout, read the time to intercept of the pass lanes. Which of your pass speeds would arrive before the nearest opponent?' },
      { type: 'task', taskId: `${C}.test-design` },
    ],
  },
];
