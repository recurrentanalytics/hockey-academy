import type { Lesson } from '../../schema.ts';

const C = 'shooting-mechanics';

export const lessons: Lesson[] = [
  {
    id: `${C}.1-three-shots`, courseId: C, mode: 'lecture', title: 'Three Shots', minutes: 35,
    summary: 'The wrist shot, the snap shot and the slap shot as coaches describe them; the phases a laboratory found in the slap shot; and how fast pucks travel in laboratories, in skills contests and in games.',
    concepts: ['shot-types', 'shot-speed', 'blade-contact-time'],
    blocks: [
      { type: 'prose', text: 'Every shot solves the same problem: give a puck of 156 to 170 grams speed and direction, quickly, while someone tries to stop it. The three principal shots solve it differently, trading time for speed.' },
      { type: 'claim', cls: 'C', text: 'Coaches describe three principal [[shot-types|shots]]. In the wrist shot the puck starts against the blade and is swept and flicked forward without a backswing. In the snap shot a short backswing ends with the blade striking the ice just behind the puck and snapping it away. In the slap shot a full backswing brings the stick down onto the ice behind the puck, which bends the shaft before the blade meets the puck. The order is also the order of release time — fast to slow — and of puck speed — slow to fast.' },
      { type: 'claim', cls: 'E', sources: ['lomond-2007-blade-contact-slap-shot'], text: 'Lomond and colleagues filmed the lower shaft and blade of 8 elite and 7 recreational players at 1000 frames per second, with force plates and an accelerometer in the puck. Elite shooters changed the timing of the phases, the displacement and the orientation of the blade to shoot faster, and both groups showed a distinct phase the authors call the “rocker”.' },
      { type: 'claim', cls: 'E', sources: ['villasenor-2006-recoil-stick-slap-shot'], text: 'In Villaseñor and colleagues’ study of nine men, the four elite players kept the blade on the puck longer — 38 against 27 milliseconds — and shot faster, 120 against 80 km/h, while the puck’s acceleration was about the same. In this small sample the difference lay in how long the blade stayed on the puck, not in how hard it accelerated it.' },
      { type: 'task', taskId: `${C}.contact-time` },
      { type: 'heading', text: 'How fast?' },
      { type: 'table', caption: 'Slap-shot speeds in the Library, by how they were measured.', head: ['Where', 'Who', 'Speed', 'Measured by'], cls: 'E',
        sources: ['topic-puck-speed-pearsall-2001-isbs', 'villasenor-2006-recoil-stick-slap-shot', 'topic-puck-speed-nhl-all-star-hardest-shot', 'topic-puck-speed-nhl-edge-hardest-shot-2025'],
        rows: [
          ['Laboratory, stationary', '10 recreational men', '23.3 m/s (mean)', 'radar gun'],
          ['Laboratory, stationary', '10 varsity men', '30.0 m/s (mean)', 'radar gun'],
          ['Laboratory, stationary', '4 elite men', '120 km/h (mean)', 'video and accelerometer'],
          ['NHL skills contest 2012', 'Zdeno Chara', '108.8 mph (single shot)', 'contest reading, open net'],
          ['NHL game, 31 Dec 2024', 'Tage Thompson', '106.0 mph (single shot)', 'NHL EDGE puck tracking'],
        ] },
      { type: 'claim', cls: 'I', sources: ['topic-puck-speed-nhl-edge-hardest-shot-2025'], text: 'The rows answer different questions: a mean of a small sample shooting a stationary puck, a record in a contest without a goaltender, the single fastest shot in four seasons of tracked games. They come in three units — m/s, km/h and mph — and the first thing to do with any of them is to put them in one.' },
      { type: 'task', taskId: `${C}.mph` },
    ],
  },
  {
    id: `${C}.2-the-stick-as-a-spring`, courseId: C, mode: 'lecture', title: 'The Stick as a Spring', minutes: 35,
    summary: 'The spring model of the stick, what strain gauges measured along the shaft, and why stiffness affects the wrist shot and the slap shot differently — or does not.',
    concepts: ['stick-flex', 'shot-speed'],
    blocks: [
      { type: 'prose', text: 'In Biomechanics I the stick was a spring: loaded against the ice it bends by x, stores ½·k·x², and returns part of that to the puck. Here the model meets the measurements.' },
      { type: 'formula', cls: 'M', text: 'E = ½·k·x²      v = √(v_swing² + η·k·x²/m)', where: 'k stiffness of the shaft as a spring (N/m); x bend at the moment of release; η share of the stored energy reaching the puck; v_swing the speed a rigid stick would give; m puck mass. No stiffness or bend of a hockey stick is verified in the Library: the model gives proportions, not values.' },
      { type: 'claim', cls: 'M', text: 'With an assumed stiffness of 10,000 N/m and a bend of 5 cm the shaft stores 12.5 J. If half of it reaches a 160 g puck that a rigid stick would have sent at 25 m/s, the puck leaves at about 26.5 m/s: the stick adds a little speed, because the swing already gives the puck far more energy than the bend stores.' },
      { type: 'lab', lab: 'lab-biomechanics', params: { model: 'stick', swing: '25', k: '10000', x: '0.05', eta: '0.5' }, title: 'Bend and return', brief: 'Start from the defaults. Double the bend, then double the stiffness: which raises the stored energy more, and why? Then set η to 0 and to 1. Read the share of the puck’s energy that came from the stick. Model output (M), with assumed values.' },
      { type: 'task', taskId: `${C}.stored-energy` },
      { type: 'heading', text: 'What the shaft does' },
      { type: 'claim', cls: 'E', sources: ['hannon-2011-stick-dynamic-strain-profile'], text: 'Hannon and colleagues glued five pairs of strain gauges along the shaft and sampled them 10,000 times a second while 17 men shot. The shaft bent more in slap shots than in wrist shots, more for high-calibre players than for low, and more with the softer stick (flex 77) than the stiffer (flex 102).' },
      { type: 'claim', cls: 'E', sources: ['worobets-2006-shaft-stiffness-puck-speed', 'kays-2017-stick-stiffness-performance'], text: 'Does stiffness change puck speed? Worobets and colleagues (five elite men, eight sticks) found it did in wrist shots but not in slap shots, and that how the player loaded the stick mattered as much as its construction. Kays and colleagues (six amateurs, with a computer simulation) found that in slap shots speed fell as stiffness rose, and in wrist shots it rose.' },
      { type: 'claim', cls: 'E', sources: ['topic-puck-speed-pearsall-2001-isbs', 'wu-2003-slap-wrist-shots-stick-skill'], text: 'Two earlier studies compared stick types — medium, stiff and composite — and found that puck speed depended on the player’s skill and strength but not on the stick: 20 men in one, 20 men and 20 women in the other.' },
      { type: 'task', taskId: `${C}.skill-or-stick` },
    ],
  },
  {
    id: `${C}.3-the-body-behind-the-shot`, courseId: C, mode: 'lecture', title: 'The Body Behind the Shot', minutes: 30,
    summary: 'Trunk rotation and shot speed, the differences between men’s and women’s slap shots, height, strength, and what predicts accuracy.',
    concepts: ['shot-speed', 'correlation-and-causation', 'research-sex-balance'],
    blocks: [
      { type: 'claim', cls: 'S', sources: ['robbins-2021-trunk-rotation-wrist-shot-speed'], text: 'Ten elite and ten recreational players took wrist shots skating and standing, filmed by fourteen cameras on real ice. More peak trunk rotation away from the net went with faster puck and blade speeds in both conditions; the range of trunk rotation mattered only when skating.' },
      { type: 'task', taskId: `${C}.trunk-class` },
      { type: 'claim', cls: 'S', sources: ['topic-puck-speed-pearsall-2001-isbs'], text: 'In the slap shots of twenty men, puck speed correlated most with the player’s height (r = 0.67) — a lever is longer on a taller player, but height also comes with weight, strength and often skill.' },
      { type: 'claim', cls: 'E', sources: ['wilkie-2025-sex-differences-slap-shot'], text: 'Wearing 17 motion sensors, 25 collegiate men and 14 women took skating slap shots. Men had longer backswings and downswings and more trunk and lead-shoulder flexion; women more lead-shoulder abduction, elbow flexion and trail-wrist extension.' },
      { type: 'claim', cls: 'E', sources: ['michaud-paquette-2011-wrist-shot-accuracy'], text: 'For accuracy, Michaud-Paquette and colleagues filmed 24 players shooting ten wrist shots at each of four targets. Predictors of accuracy appeared in the legs, the trunk and the arms; the authors interpret them as a stable base of support, momentum cancellation, trunk orientation and control of the lead arm. The abstract gives no speeds or angles.' },
      { type: 'claim', cls: 'I', text: 'Notice the design of these studies: almost all are stationary or near-stationary shots by players chosen for skill, compared by group or by correlation. They show what goes with a fast or accurate shot. Whether training trunk rotation would make a shot faster is a different question, which none of them tested.' },
    ],
  },
  {
    id: `${C}.4-speed-time-accuracy`, courseId: C, mode: 'lecture', title: 'Speed, Time and Accuracy', minutes: 30,
    summary: 'The puck’s flight time and the goaltender’s reaction budget, why a quick release can beat a hard shot, the cost of an unfamiliar stick to accuracy, and a model of puck flight that was tested.',
    concepts: ['reaction-budget', 'shot-speed', 'shot-types'],
    blocks: [
      { type: 'formula', cls: 'M', text: 't_flight = d / v      budget = t_flight − τ', where: 'd distance to the goal; v puck speed (drag neglected over short distances); τ the goaltender’s reaction time. The reaction budget is the time left to move after reacting.' },
      { type: 'claim', cls: 'M', sources: ['woods-2015-simple-reaction-time'], text: 'A puck at 30 m/s covers 10 m in about 0.33 s. With the general-population simple reaction time in the Library, 231 ms, about 0.10 s would remain for movement. These are model numbers: goaltenders’ reaction times in games are not in the Library.' },
      { type: 'task', taskId: `${C}.flight-time` },
      { type: 'claim', cls: 'I', text: 'The formula also shows why coaches prize a quick release. The goaltender’s budget starts when they can see the shot coming, not when the puck leaves the stick; a wrist or snap shot that leaves without a backswing gives less warning than a faster slap shot that announces itself. The Library holds no measurement of this effect; it is reasoning from the model.' },
      { type: 'lab', lab: 'lab-biomechanics', params: { model: 'flight', speed: '30', distance: '10', angle: '0', height0: '0' }, title: 'Flight time', brief: 'Compare the flight time at 20, 30 and 40 m/s over 10 m. Then double the distance. Which helps a shooter more: ten more metres per second, or five metres closer? Model output (M).' },
      { type: 'claim', cls: 'E', sources: ['manning-2020-puck-flight-thesis'], text: 'A puck-flight model was tested against measured 3D trajectories of slap and wrist shots: over 6 and 10 m its predicted positions at the target were within 5 cm. The author suggests better aerodynamic coefficients and the Magnus side force would improve it.' },
      { type: 'claim', cls: 'E', sources: ['roczniok-2026-shaft-flex-snap-shot-accuracy'], text: 'Thirty junior men shot with their own flex and with shafts 15 units softer and 15 units stiffer, in a counterbalanced order. Wrist- and snap-shot speed and snap-shot accuracy were all best with their own stick; in the snap shot, the too-soft shaft cost more speed than the too-stiff one.' },
      { type: 'task', taskId: `${C}.game-or-lab` },
    ],
  },
  {
    id: `${C}.5-seminar-which-flex`, courseId: C, mode: 'seminar', title: 'Which Flex?', minutes: 30,
    summary: 'Six studies, three answers: does a softer stick make a faster shot?',
    concepts: ['stick-flex', 'sample-size', 'source-criticism'],
    blocks: [
      { type: 'prose', text: 'Every player chooses a flex, and every shop has advice. The Library holds six studies that changed the stick and measured the puck. They do not agree. Your task is not to pick the winner but to explain why they might differ.' },
      { type: 'positions', question: 'Does a softer stick make a faster shot?',
        positions: [
          { label: 'Yes, in the slap shot', cls: 'E', sources: ['kays-2017-stick-stiffness-performance', 'gilenstam-2009-stick-stiffness-puck-weight-women'], argument: 'Kays found slap-shot speed falling as stiffness rose; Gilenstam found a softer stick with a lighter puck gave women’s slap shots 4.1% more speed. A softer shaft bends more under a big load and gives more back.' },
          { label: 'Only in the wrist shot, if at all', cls: 'E', sources: ['worobets-2006-shaft-stiffness-puck-speed', 'topic-puck-speed-pearsall-2001-isbs', 'wu-2003-slap-wrist-shots-stick-skill'], argument: 'Worobets found an effect of stiffness on wrist shots but not slap shots; two studies comparing stick types found none at all — skill and strength decided. The stick matters less than the shooter.' },
          { label: 'The one you are used to', cls: 'E', sources: ['roczniok-2026-shaft-flex-snap-shot-accuracy', 'worobets-2006-shaft-stiffness-puck-speed'], argument: 'In the only crossover study with a habitual stick as reference, players were fastest and most accurate with their own flex. If how the player loads the stick matters as much as its construction, the best flex is the one the player has learned to load.' },
        ],
        prompt: 'Take a position in 200–300 words. Explain at least two reasons why the studies could disagree (shot type, sample, skill, stick range, puck, design) and name the study that would settle it.' },
      { type: 'task', taskId: `${C}.flex-critique` },
    ],
  },
  {
    id: `${C}.6-lab-a-shot`, courseId: C, mode: 'laboratory', title: 'A Shot, Modelled', minutes: 90,
    summary: 'Build one shot from stick to net in the Biomechanics Lab, compare it with the measured speeds, and decide what the model can and cannot say.',
    concepts: ['stick-flex', 'shot-speed', 'reaction-budget', 'measurement-vs-model'],
    blocks: [
      { type: 'prose', text: 'Choose a shot type and a shooter (recreational or skilled). Model the stick, then the flight, and compare the result with the speeds in the Library.' },
      { type: 'lab', lab: 'lab-biomechanics', params: { model: 'stick' }, title: 'The stick', brief: 'Find a combination of swing speed, stiffness, bend and η that gives the mean slap-shot speed of the skilled (30.0 m/s) and of the recreational players (23.3 m/s) in Pearsall’s study. Note which parameter you changed and why; all four are assumptions.' },
      { type: 'lab', lab: 'lab-biomechanics', params: { model: 'flight', speed: '30', distance: '10' }, title: 'The flight', brief: 'Send both pucks 10 m. Note the flight times and the reaction budget each leaves a goaltender with a reaction time of 231 ms.' },
      { type: 'task', taskId: `${C}.shot-report` },
    ],
  },
];
