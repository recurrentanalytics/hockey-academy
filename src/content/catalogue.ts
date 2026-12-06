/**
 * The announced curriculum: every course the Academy intends to teach beyond the open Foundation Term.
 *
 * A catalogue entry is a statement of subject matter, not of fact: descriptions name what a course
 * studies and contain no figures, findings or citations. Nothing here can be studied yet
 * (`status: 'in-preparation'`, no lessons, no examination) and no page may present it as available.
 *
 * Codes: department prefix + three digits, the first digit being the phase.
 * The open courses (HST 101, HST 110, GIA 101, HAD 101, TAC 301, TAC 302) are
 * defined in `src/content/courses/` and appear here only as prerequisites.
 */
import type { Course, DepartmentId } from './schema.ts';

interface Entry {
  id: string; code: string; title: string; department: DepartmentId; phase: number;
  description: string; outcomes: string[]; prerequisites: string[];
  /** department subjects (exact strings from DEPARTMENTS) this course is responsible for */
  subjects: string[];
  crossLinks?: string[];
}

const ENTRIES: Entry[] = [
  /* ───────── Phase 1 · Foundations ───────── */
  {
    id: 'your-first-game', code: 'GIA 100', title: 'Your First Game', department: 'intelligence', phase: 1,
    description: 'The starting point for a student who has never followed a hockey game: who is on the ice and why players change so often, how a game is divided into periods and stoppages, what the officials signal, and what the broadcast graphics and the game sheet record. It prepares the first complete game the student watches.',
    outcomes: [
      'Follow a complete game and say at any stoppage why play stopped and how it restarts.',
      'Name the positions on the ice and recognise a line change.',
      'Read a game sheet: goals, assists, penalties, shots and time on ice.',
    ],
    prerequisites: [], subjects: ['Game reading'],
  },
  {
    id: 'hockey-world-today', code: 'HST 105', title: 'The Hockey World Today', department: 'studies', phase: 1,
    description: 'How the game is organised now: the professional, junior, college and women’s leagues of North America and Europe, the international competitions, how a season is built from a regular season and playoffs, what the trophies are, and how clubs and franchises differ. The Almanac is its reference.',
    outcomes: [
      'Place a league in its country’s pyramid and say how a team enters or leaves it.',
      'Describe how a season is decided in a franchise league and in a league with promotion and relegation.',
      'Name the principal trophies and international competitions and say who contests them.',
    ],
    prerequisites: [], subjects: ['NHL and European league structures', 'Organizations'],
  },
  {
    id: 'history-of-the-game', code: 'HST 120', title: 'A History of the Game', department: 'studies', phase: 1,
    description: 'The development of ice hockey from its nineteenth-century codification to the modern professional and international game. The course follows the rule changes, institutions and competitions through which the sport took its present form, and asks how such a history is documented.',
    outcomes: [
      'Place the principal stages in the development of the game in order and say what changed at each.',
      'Explain how selected rule changes altered the way the game is played.',
      'Distinguish a documented historical fact from a founding legend, and say what evidence separates them.',
    ],
    prerequisites: ['rules-and-rink'], subjects: ['History and evolution'],
  },
  {
    id: 'watching-the-game', code: 'GIA 110', title: 'Watching the Game: A Method of Observation', department: 'intelligence', phase: 1,
    description: 'A disciplined way of watching hockey for a student who does not play it: what to look at away from the puck, how to segment a game into situations, and how to write down what was seen. The course separates observation from interpretation before any tactical vocabulary is introduced.',
    outcomes: [
      'Segment a passage of play into situations by zone, possession and manpower.',
      'Record an observation in terms that another observer could check.',
      'Separate what was observed from what was inferred in a written account of a shift.',
    ],
    prerequisites: ['positions-and-structure'], subjects: ['Game reading'],
  },

  /* ───────── Phase 2 · The Science of Skating and Skills ───────── */
  {
    id: 'biomechanics-of-movement', code: 'SSP 201', title: 'Biomechanics I: Ice, Puck and Blade', department: 'science', phase: 2,
    description: 'The mechanics of a game played on a surface that resists almost nothing: ice friction, puck flight, the lean of a turn, the stick as a spring, and impulse in a collision. Each result is derived from first principles and set beside the measurements the Library holds.',
    outcomes: [
      'Explain why pressure melting cannot account for skating on hockey ice, and set out the explanations that replaced it.',
      'Compute the drag length, time of flight and drop of a shot, and the lean angle of a steady turn.',
      'Apply the impulse–momentum relation to a collision and report what laboratory studies of checks measured.',
    ],
    prerequisites: ['hockey-knowledge'], subjects: ['Biomechanics'],
  },
  {
    id: 'skating-stride', code: 'SKB 201', title: 'Skating Mechanics I: Stride, Glide and Acceleration', department: 'skills', phase: 2,
    description: 'How a skater generates speed: the push-off, the glide, the recovery, and the particular mechanics of the start. The course treats the stride as a physical problem of producing force against a surface chosen for its low friction.',
    outcomes: [
      'Explain why a skater must push to the side to travel forwards.',
      'Describe the phases of the forward stride and what each contributes.',
      'Compare the mechanics of the first strides of a start with those of skating at speed.',
      'Name the principal joint actions and muscle groups of the stride, and say what a kinematic or kinetic study of skating measured, on whom, and what it can show.',
    ],
    prerequisites: ['rules-and-rink', 'biomechanics-of-movement'],
    subjects: ['Skating mechanics', 'Acceleration and deceleration', 'Movement efficiency'],
    crossLinks: ['biomechanics-of-movement'],
  },
  {
    id: 'skating-edges', code: 'SKB 202', title: 'Skating Mechanics II: Edges, Turns, Transitions and Stops', department: 'skills', phase: 2,
    description: 'The blade as a tool with two edges: how a skater leans, turns, pivots between forwards and backwards skating, and stops. The course relates balance and body position to the forces a turn requires.',
    outcomes: [
      'Explain how lean, speed and turning radius are related in a turn on an edge.',
      'Describe the mechanics of a stop and of a pivot from forwards to backwards skating.',
      'Analyse a body position for its balance and its readiness to move in each direction.',
    ],
    prerequisites: ['skating-stride'],
    subjects: ['Edge control', 'Turning and transitions', 'Balance and body positioning', 'Acceleration and deceleration'],
  },
  {
    id: 'stick-and-puck', code: 'SKB 210', title: 'The Stick and the Puck: Handling, Passing and Receiving', department: 'skills', phase: 2,
    description: 'The stick as a lever and a spring, and the puck as an object that slides, rolls and rebounds. The course studies how a player controls, moves, passes and receives the puck, and what the stick contributes to each.',
    outcomes: [
      'Describe the stick as a mechanical system: lever, flex and blade.',
      'Explain what makes a pass receivable, in terms of speed, placement and timing.',
      'Analyse a puckhandling movement for how it protects or exposes the puck.',
    ],
    prerequisites: ['hockey-knowledge'], subjects: ['Puckhandling', 'Stick mechanics', 'Passing and receiving'],
  },
  {
    id: 'shooting-mechanics', code: 'SKB 211', title: 'Shooting Mechanics', department: 'skills', phase: 2,
    description: 'The wrist shot, the snap shot and the slap shot as three solutions to the same problem: transferring energy to the puck quickly and accurately. The course studies the sequence of body, stick and puck in each, and the flight of the puck afterwards.',
    outcomes: [
      'Describe the sequence of events in each of the principal shot types.',
      'Explain the role of stick flex in storing and returning energy.',
      'Relate release time, puck speed and accuracy as competing demands on a shot.',
      'Report what a published study of shooting measured without overstating it.',
    ],
    prerequisites: ['stick-and-puck'], subjects: ['Shooting mechanics', 'Stick mechanics'],
  },
  {
    id: 'equipment-and-materials', code: 'SKB 220', title: 'Equipment and Material Science', department: 'skills', phase: 2,
    description: 'The materials of the game: ice, steel, composite shafts, rubber and protective foams. The course studies how the properties of each material shape what players can do and what the rules permit.',
    outcomes: [
      'Relate ice temperature and preparation to blade friction, building on the explanations of slipperiness in SSP 201.',
      'Relate the construction of a stick or a skate blade to its mechanical behaviour.',
      'Identify which properties of equipment the rulebooks regulate, and which they leave open.',
    ],
    prerequisites: ['rules-and-rink', 'biomechanics-of-movement'], subjects: ['Equipment and material science'],
  },
  {
    id: 'goaltending-geometry', code: 'SKB 230', title: 'Goaltending I: The Geometry of the Save', department: 'skills', phase: 2,
    description: 'Goaltending as a problem of angles: the shooter, the goal and the body between them. The course studies depth, angle and coverage as geometric quantities before any technique is named.',
    outcomes: [
      'Construct the shooting triangle for a puck position and read the open net from it.',
      'Explain the trade between depth and lateral reach.',
      'Compare the geometry of the same position on the NHL and IIHF sheets.',
    ],
    prerequisites: ['rules-and-rink', 'positions-and-structure'], subjects: ['Goaltending mechanics'],
  },

  /* ───────── Phase 3 · Tactical Foundations ───────── */
  {
    id: 'goaltending-movement', code: 'SKB 330', title: 'Goaltending II: Movement and Recovery', department: 'skills', phase: 3,
    description: 'How a goaltender moves between positions: shuffles, pushes, slides and the recovery to the feet. The course studies each movement for the time it takes and the coverage it gives up on the way.',
    outcomes: [
      'Describe the principal goaltending movements and when each is used.',
      'Compare two ways of reaching the same position by time taken and net exposed.',
      'Analyse a recovery sequence after a save for what it leaves uncovered.',
    ],
    prerequisites: ['goaltending-geometry', 'skating-edges'], subjects: ['Goaltending mechanics'],
  },
  {
    id: 'backchecking', code: 'TAC 303', title: 'Backchecking and Defensive Transition', department: 'tactics', phase: 3,
    description: 'What a team does in the seconds after it loses the puck: the routes forwards take back through the neutral zone, the reading of numbers, and the hand-over between forwards and defencemen. The course treats the backcheck as the continuation of the forecheck by other means.',
    outcomes: [
      'Describe the responsibilities of each backchecking forward by position in the rush.',
      'Explain how backpressure changes the options of the puck carrier and of the defending defencemen.',
      'Analyse a rush against for the point at which the numbers were decided.',
    ],
    prerequisites: ['forechecking'], subjects: ['Backchecking'],
  },
  {
    id: 'breakouts-and-regroups', code: 'TAC 304', title: 'Breakouts and Regroups', department: 'tactics', phase: 3,
    description: 'How a team leaves its own zone with the puck and how it re-forms in the neutral zone when the first attempt is refused. The course studies the standard breakout patterns as answers to particular forechecks.',
    outcomes: [
      'Describe the standard breakout options and the read that selects each.',
      'Match a breakout to the forecheck it is meant to beat, and say why.',
      'Explain the purpose of a regroup and the positions it requires.',
      'Analyse a failed breakout for the decision or the execution that failed.',
    ],
    prerequisites: ['principles-of-play', 'forechecking'], subjects: ['Breakouts and regroups'],
  },
  {
    id: 'neutral-zone-systems', code: 'TAC 305', title: 'Neutral-Zone Systems', department: 'tactics', phase: 3,
    description: 'The middle of the ice as contested ground: how teams arrange themselves between the blue lines to deny speed, steer the puck and force a decision at the line. The course compares the principal neutral-zone structures and what each concedes.',
    outcomes: [
      'Describe the principal neutral-zone structures and the space each protects.',
      'Explain how a neutral-zone structure steers the attack towards a chosen area.',
      'State what each structure gives up, and how an opponent may take it.',
    ],
    prerequisites: ['principles-of-play'], subjects: ['Neutral-zone systems'],
  },
  {
    id: 'defensive-zone-coverage', code: 'TAC 306', title: 'Defensive-Zone Coverage', department: 'tactics', phase: 3,
    description: 'How five skaters defend their own end: zone, man-to-man and hybrid coverage, and the priorities that order them. The course studies the responsibilities of each position and the switches that coverage demands when the puck moves.',
    outcomes: [
      'Describe zone, man-to-man and hybrid coverage and the assignment of each player.',
      'Explain the order of priorities in defending the area in front of the goal.',
      'Analyse a coverage breakdown for the switch that was missed.',
    ],
    prerequisites: ['principles-of-play'], subjects: ['Defensive-zone coverage'],
  },
  {
    id: 'offensive-zone-systems', code: 'TAC 307', title: 'Offensive-Zone Systems', department: 'tactics', phase: 3,
    description: 'How a team keeps and uses the puck in the attacking end: the cycle, play from the points, play below the goal line and the occupation of the net front. The course relates each pattern to the coverage it is designed to disturb.',
    outcomes: [
      'Describe the principal offensive-zone patterns and the roles within them.',
      'Explain how movement of the puck and of players displaces a defensive structure.',
      'Compare an attack built low in the zone with one built from the points.',
    ],
    prerequisites: ['principles-of-play'], subjects: ['Offensive-zone systems'],
    crossLinks: ['defensive-zone-coverage'],
  },
  {
    id: 'support-and-space', code: 'GIA 301', title: 'Support, Off-Puck Movement and the Management of Space', department: 'intelligence', phase: 3,
    description: 'What the four skaters without the puck are doing, and why it decides most of what the puck carrier can do. The course studies support positions, off-puck routes and the creation and denial of time and space.',
    outcomes: [
      'Identify the support options available to a puck carrier in a given frame.',
      'Explain how an off-puck movement creates space for another player.',
      'Evaluate a player’s positioning by the options it opened and closed.',
      'Use the Academy’s space-control model and state what it assumes.',
    ],
    prerequisites: ['principles-of-play', 'watching-the-game'],
    subjects: ['Support play', 'Off-puck movement', 'Spatial awareness', 'Time and space management'],
  },

  /* ───────── Phase 4 · Advanced Tactics and Game Intelligence ───────── */
  {
    id: 'goaltending-reading-release', code: 'SKB 430', title: 'Goaltending III: Reading the Release', department: 'skills', phase: 4,
    description: 'The goaltender as a reader of information: what can be known about a shot before the puck leaves the blade, and what must be decided before it arrives. The course joins the geometry and movement of the earlier goaltending courses to perception and anticipation.',
    outcomes: [
      'Describe the cues available to a goaltender before and at the release.',
      'Explain the trade between waiting for information and committing to a movement.',
      'Assess what the published research on goaltenders’ gaze did and did not establish.',
    ],
    prerequisites: ['goaltending-movement', 'shooting-mechanics'], subjects: ['Goaltending mechanics'],
    crossLinks: ['perception-and-anticipation'],
  },
  {
    id: 'power-play', code: 'TAC 401', title: 'The Power Play', department: 'tactics', phase: 4,
    description: 'Attacking with a numerical advantage: formations, the entry that precedes them, and the movement of puck and players that turns an extra skater into an open shot. The course compares the principal formations by the passing options and shooting positions each creates.',
    outcomes: [
      'Describe the principal power-play formations and the role of each position.',
      'Explain how a formation forces a penalty-killing structure to choose what to concede.',
      'Analyse a power play for where its advantage was created or lost.',
    ],
    prerequisites: ['offensive-zone-systems'], subjects: ['Power play'],
    crossLinks: ['penalty-killing'],
  },
  {
    id: 'penalty-killing', code: 'TAC 402', title: 'Penalty Killing', department: 'tactics', phase: 4,
    description: 'Defending a man short: pressure up the ice, the stand at the blue line, and the box, diamond and wedge structures in the zone. The course studies what each structure protects and the triggers on which a penalty kill attacks the puck.',
    outcomes: [
      'Describe the principal penalty-killing structures and what each protects.',
      'Explain the triggers on which a penalty kill changes from containing to pressuring.',
      'Match a penalty-killing structure to the power-play formation it faces, with reasons.',
    ],
    prerequisites: ['defensive-zone-coverage', 'forechecking'], subjects: ['Penalty killing'],
    crossLinks: ['power-play'],
  },
  {
    id: 'zone-entries-and-exits', code: 'TAC 403', title: 'Zone Entries and Exits', department: 'tactics', phase: 4,
    description: 'The two blue lines as the decisive thresholds of the game: how the puck is taken out of the defensive zone and into the offensive zone, with possession or without it. The course studies the options at each line and the conditions under which each is chosen.',
    outcomes: [
      'Classify entries and exits by whether possession is kept.',
      'Explain the conditions that favour carrying, passing or dumping the puck at the line.',
      'Analyse an entry for the decision taken and the alternatives that existed.',
      'State what the published entry studies claim, and how far their data reach.',
    ],
    prerequisites: ['breakouts-and-regroups', 'neutral-zone-systems'], subjects: ['Zone entries and exits'],
    crossLinks: ['entry-and-exit-data'],
  },
  {
    id: 'transition-game', code: 'TAC 404', title: 'The Transition Game', department: 'tactics', phase: 4,
    description: 'The moments in which possession changes and neither team is yet organized. The course studies counter-attack and counter-pressure as deliberate tactics, and the rush as the meeting of one team’s transition with the other’s.',
    outcomes: [
      'Describe the phases of a change of possession for the team that wins the puck and the team that loses it.',
      'Explain why the time available for a decision is shortest in transition.',
      'Analyse an odd-man rush from the turnover that produced it.',
    ],
    prerequisites: ['backchecking', 'breakouts-and-regroups'], subjects: ['Transition game'],
  },
  {
    id: 'tactical-adaptation', code: 'TAC 410', title: 'Tactical Adaptation and In-Game Adjustments', department: 'tactics', phase: 4,
    description: 'How a system is changed to meet an opponent, a score or a clock: line matching, adjustments between periods, and play with the goaltender removed. The course asks what information a bench actually has during a game and what can responsibly be concluded from it.',
    outcomes: [
      'Describe the adjustments available to a coach during a game and what each requires.',
      'Explain how score and time remaining change the value of risk.',
      'Propose an adjustment to a described problem and state how its effect could be recognized.',
    ],
    prerequisites: ['power-play', 'penalty-killing', 'zone-entries-and-exits'],
    subjects: ['Tactical adaptation', 'In-game adjustments'],
  },
  {
    id: 'perception-and-anticipation', code: 'GIA 401', title: 'Scanning, Perception and Anticipation', department: 'intelligence', phase: 4,
    description: 'How players gather information: where they look, when, and what they can predict from what they have seen. The course introduces the research methods used to study perception in sport and the limits of applying them to hockey.',
    outcomes: [
      'Describe scanning as a behaviour that can be observed and counted.',
      'Explain how anticipation rests on recognizing patterns that recur.',
      'Assess a study of perception for what its task and its sample allow it to claim.',
    ],
    prerequisites: ['support-and-space'], subjects: ['Scanning and perception', 'Anticipation'],
  },
  {
    id: 'decision-making', code: 'GIA 402', title: 'Decision-Making under Pressure', department: 'intelligence', phase: 4,
    description: 'The decision as the unit of analysis: the options a player had, the time available, and the choice made. The course studies how pressure of time and of opponents narrows options, and how a decision can be judged apart from its outcome.',
    outcomes: [
      'Reconstruct the options available to a player at the moment of a decision.',
      'Judge a decision by the information available at the time, not by its result.',
      'Explain how pressure changes which options exist and for how long.',
    ],
    prerequisites: ['perception-and-anticipation'], subjects: ['Decision-making under pressure'],
  },
  {
    id: 'roles-and-communication', code: 'GIA 403', title: 'Player Roles and Tactical Communication', department: 'intelligence', phase: 4,
    description: 'Roles as agreements about who does what, and communication as the means by which those agreements survive contact with a game. The course studies how roles are assigned within lines and pairings and how players signal intentions on the ice.',
    outcomes: [
      'Describe the roles within a line and a defensive pairing beyond the names of the positions.',
      'Explain what must be communicated for a switch or an exchange of roles to succeed.',
      'Analyse a breakdown as a failure of role, of communication or of execution.',
    ],
    prerequisites: ['positions-and-structure', 'support-and-space'], subjects: ['Player roles', 'Tactical communication'],
  },
  {
    id: 'video-and-error-analysis', code: 'GIA 410', title: 'Video-Based Analysis and the Study of Error', department: 'intelligence', phase: 4,
    description: 'Video as the primary source of the tactical analyst: how to code a game, how to build a case from clips, and how to keep the analysis honest. The course treats errors as evidence about decisions and structures rather than as verdicts on players.',
    outcomes: [
      'Design a coding scheme for a tactical question and apply it consistently.',
      'Build an argument from a set of clips and state what the clips cannot show.',
      'Trace a goal against back through the chain of events to its first cause.',
      'Explain how the choice of clips can bias an analysis.',
    ],
    prerequisites: ['watching-the-game', 'support-and-space'],
    subjects: ['Video-based analysis', 'Error analysis', 'Game reading'],
  },

  /* ───────── Phase 5 · Sports Science and Performance ───────── */
  {
    id: 'exercise-physiology', code: 'SSP 501', title: 'Exercise Physiology and Energy Systems', department: 'science', phase: 5,
    description: 'The body at work in an intermittent game: how energy is supplied for a shift, how it is restored on the bench, and how the demands of a game are measured. The course reads the physiological literature on ice hockey with attention to who was measured and how.',
    outcomes: [
      'Describe the energy systems and the conditions under which each predominates.',
      'Explain why the structure of shifts and rests shapes the physiological demand of the game.',
      'Report a physiological finding with its population, sample and method.',
    ],
    prerequisites: ['hockey-knowledge', 'biomechanics-of-movement'], subjects: ['Exercise physiology', 'Energy systems'],
  },
  {
    id: 'intermittent-performance', code: 'SSP 502', title: 'Repeated High-Intensity Efforts and Aerobic Conditioning', department: 'science', phase: 5,
    description: 'The capacity to repeat hard efforts and the aerobic base that supports recovery between them. The course studies how these capacities are tested on and off the ice and what the tests are evidence of.',
    outcomes: [
      'Explain the proposed relation between aerobic fitness and recovery between efforts.',
      'Describe the common tests of repeated-effort ability and what each measures.',
      'Assess whether a test result can be transferred to performance in games.',
    ],
    prerequisites: ['exercise-physiology'], subjects: ['Repeated high-intensity efforts', 'Aerobic conditioning'],
  },
  {
    id: 'neuromuscular-performance', code: 'SSP 503', title: 'Neuromuscular Performance: Strength, Power, Speed and Agility', department: 'science', phase: 5,
    description: 'How muscle produces force and how quickly: strength, power, and their expression as speed and change of direction on skates. The course examines the relation between off-ice measures and on-ice performance as an empirical question.',
    outcomes: [
      'Distinguish strength, power, speed and agility as measurable qualities.',
      'Explain how force and its rate of development limit acceleration.',
      'Evaluate the evidence that an off-ice test predicts an on-ice quality.',
    ],
    prerequisites: ['biomechanics-of-movement', 'exercise-physiology'],
    subjects: ['Neuromuscular performance', 'Strength and power', 'Speed and agility'],
  },
  {
    id: 'recovery-and-periodization', code: 'SSP 504', title: 'Recovery and Periodization', department: 'science', phase: 5,
    description: 'Training as the management of load and recovery over a season. The course studies fatigue, adaptation and the planning models built on them, and asks how much of periodization theory is supported by evidence.',
    outcomes: [
      'Describe the relation between load, fatigue and adaptation as the planning models state it.',
      'Compare the principal models of periodization and their assumptions.',
      'Separate what is established about recovery from what is convention.',
    ],
    prerequisites: ['intermittent-performance', 'neuromuscular-performance'], subjects: ['Recovery', 'Periodization'],
  },
  {
    id: 'motor-learning', code: 'SSP 510', title: 'Motor Learning', department: 'science', phase: 5,
    description: 'How skills are acquired, retained and transferred: practice structure, feedback, and the difference between performing in practice and having learned. The course introduces the experimental designs on which the field rests.',
    outcomes: [
      'Distinguish performance during practice from learning shown in retention and transfer.',
      'Summarize what the field reports on the structure of practice and on feedback, with its sources.',
      'Judge how far a laboratory finding can be applied to the teaching of a hockey skill.',
    ],
    prerequisites: ['hockey-knowledge'], subjects: ['Motor learning'],
  },
  {
    id: 'sports-psychology', code: 'SSP 511', title: 'Sports Psychology', department: 'science', phase: 5,
    description: 'Attention, arousal, motivation and confidence as they bear on performance, and the group processes of a team. The course keeps apart what psychological research has measured from what locker-room tradition asserts.',
    outcomes: [
      'Describe the principal constructs of sports psychology and how each is measured.',
      'Explain the proposed relations between arousal, attention and performance.',
      'Identify a claim of folk psychology in hockey and state what would test it.',
    ],
    prerequisites: ['hockey-knowledge'], subjects: ['Sports psychology'],
  },
  {
    id: 'injury-science', code: 'SSP 520', title: 'Injury: Mechanisms and Prevention', department: 'science', phase: 5,
    description: 'How injuries occur in ice hockey and what is known about preventing them: the mechanics of collision and overload, the epidemiology of injury, and the evaluation of rules and equipment as interventions. The course is a study of evidence, not medical advice.',
    outcomes: [
      'Describe the principal mechanisms of injury in the game.',
      'Read an injury-surveillance study: its definition of injury, exposure and rate.',
      'Evaluate the evidence for a preventive measure, whether a rule, a piece of equipment or a training programme.',
    ],
    prerequisites: ['biomechanics-of-movement', 'equipment-and-materials'],
    subjects: ['Injury mechanisms', 'Injury prevention'],
  },

  /* ───────── Phase 6 · Hockey Analytics ───────── */
  {
    id: 'hockey-data', code: 'HAD 601', title: 'Hockey Data: Events, Shifts and Structures', department: 'analytics', phase: 6,
    description: 'What hockey data are before anything is computed from them: play-by-play events, shift charts, coordinates, and the people and machines that record them. The course studies the structure of each source and the kinds of error each can carry.',
    outcomes: [
      'Describe the structure of play-by-play, shift and tracking data.',
      'Join events to the players on the ice and state the assumptions of the join.',
      'Identify the recording biases a data source may contain and how they would show.',
    ],
    prerequisites: ['first-statistics'], subjects: ['Data structures'],
  },
  {
    id: 'shot-metrics', code: 'HAD 602', title: 'Corsi, Fenwick and the Possession Proxies', department: 'analytics', phase: 6,
    description: 'Shot attempts as a measure of territorial play: how the counts are defined, why they were adopted, and what they stand in for. The course reproduces the arguments about repeatability and prediction on which shot-based measures rest, at the level of the team.',
    outcomes: [
      'Compute shot-attempt measures from event data and state each definition exactly.',
      'Explain why a frequent event may predict better than a rare one.',
      'Adjust a shot share for score and explain the reason for the adjustment.',
      'State what a possession proxy does not measure.',
    ],
    prerequisites: ['first-statistics', 'hockey-data'],
    subjects: ['Corsi and Fenwick', 'Possession proxies', 'Team performance'],
  },
  {
    id: 'expected-goals', code: 'HAD 603', title: 'Expected Goals and Shot Quality', department: 'analytics', phase: 6,
    description: 'The step from counting shots to weighting them: location, shot type and context as predictors of a goal. The course builds an expected-goals model from its components and examines what such a model leaves out.',
    outcomes: [
      'Explain what an expected-goals value is a probability of, and given what.',
      'Build a simple shot-quality model and inspect its inputs.',
      'Evaluate a model by calibration and discrimination rather than by plausibility.',
      'Describe the information about a shot that a given data source does not contain.',
    ],
    prerequisites: ['shot-metrics'], subjects: ['Expected goals', 'Shot quality and location'],
  },
  {
    id: 'entry-and-exit-data', code: 'HAD 604', title: 'Zone Entries and Exits as Data', department: 'analytics', phase: 6,
    description: 'Entries and exits as events that must be defined before they can be counted, and that analysts have often tracked by hand. The course studies how such events are defined, collected and analysed, and the reliability problems of manually tracked data.',
    outcomes: [
      'Define an entry or exit event precisely enough for two trackers to agree.',
      'Explain how a difference between entry types could arise from who attempts them.',
      'Assess the sample and the reliability behind a published entry finding.',
    ],
    prerequisites: ['hockey-data', 'zone-entries-and-exits'], subjects: ['Zone entries and exits'],
    crossLinks: ['zone-entries-and-exits'],
  },
  {
    id: 'statistical-modelling', code: 'HAD 610', title: 'Statistical Modelling, Uncertainty and Validation', department: 'analytics', phase: 6,
    description: 'Regression, regularization and simulation as tools for separating signal from noise in a low-scoring game. The course gives equal weight to fitting a model and to finding out whether it should be believed.',
    outcomes: [
      'Fit and interpret a regression on hockey data, with its uncertainty.',
      'Explain overfitting and the purpose of regularization and of held-out data.',
      'Use simulation with a known truth to test whether a method can recover it.',
      'Report a result with an honest statement of what it does not show.',
    ],
    prerequisites: ['hockey-data'], subjects: ['Statistical modelling', 'Uncertainty and model validation'],
  },
  {
    id: 'player-evaluation', code: 'HAD 611', title: 'Player Evaluation and Line Combinations', department: 'analytics', phase: 6,
    description: 'The problem of crediting individuals in a game played by five at a time: on-ice measures, adjusted plus-minus and the confounding of teammates, opponents and usage. The course extends the same reasoning to the evaluation of lines and pairings.',
    outcomes: [
      'Explain why on-ice results cannot be read directly as individual ability.',
      'Describe how a regression-based rating attempts to separate a player from the context of play.',
      'Evaluate a line combination with attention to sample size and to shared ice time.',
    ],
    prerequisites: ['statistical-modelling', 'shot-metrics'], subjects: ['Player evaluation', 'Line combinations'],
  },
  {
    id: 'tracking-and-spatial-analytics', code: 'HAD 620', title: 'Player Tracking and Spatial Analytics', department: 'analytics', phase: 6,
    description: 'Position data for every player and the puck, and the models built on them: space control, passing lanes and pressure. The course compares the published spatial models with the Academy’s own geometric constructions and states the assumptions of each.',
    outcomes: [
      'Describe what tracking data record and at what resolution.',
      'Explain a space-control model and the assumptions about movement inside it.',
      'Distinguish a model’s output from a measurement when presenting a spatial result.',
    ],
    prerequisites: ['statistical-modelling', 'principles-of-play'], subjects: ['Spatial analytics', 'Player tracking'],
    crossLinks: ['support-and-space'],
  },

  /* ───────── Phase 7 · Coaching, Scouting and Advanced Hockey Studies ───────── */
  {
    id: 'coaching-methodology', code: 'CPD 701', title: 'Coaching Methodology and Tactical Instruction', department: 'coaching', phase: 7,
    description: 'Coaching as teaching: how a principle, a skill or a system is explained, demonstrated, practised and corrected. The course studies methods of instruction against what motor-learning research supports.',
    outcomes: [
      'Compare methods of instruction by what they ask of the learner.',
      'Plan the teaching of a tactical principle from first explanation to play in games.',
      'Identify where a coaching convention agrees with, or departs from, the research on learning.',
    ],
    prerequisites: ['motor-learning', 'principles-of-play'], subjects: ['Coaching methodology', 'Tactical instruction'],
  },
  {
    id: 'practice-design', code: 'CPD 702', title: 'Training Design and Practice Planning', department: 'coaching', phase: 7,
    description: 'The practice as a designed object: aims, drills, progressions, work-to-rest structure and the use of the ice. The course studies how a single session and a sequence of sessions are built to serve a stated purpose.',
    outcomes: [
      'Design a drill that isolates a stated skill or decision and document it.',
      'Plan a practice whose parts progress towards one aim.',
      'Justify the design of a session by the learning it is meant to produce.',
    ],
    prerequisites: ['coaching-methodology'], subjects: ['Training design', 'Practice planning'],
  },
  {
    id: 'player-development', code: 'CPD 703', title: 'Skill Development, Pathways and Age-Specific Development', department: 'coaching', phase: 7,
    description: 'How players are formed over years: stages of development, the models that federations publish, and the routes from youth hockey to the adult game. The course examines long-term development models as proposals and asks what evidence stands behind them.',
    outcomes: [
      'Describe the stages of a long-term development model and what each prescribes.',
      'Compare development pathways in different hockey systems.',
      'Assess the evidence for and against early specialization.',
    ],
    prerequisites: ['motor-learning'], subjects: ['Skill development', 'Development pathways', 'Age-specific development'],
  },
  {
    id: 'talent-and-scouting', code: 'CPD 710', title: 'Talent Identification and Scouting', department: 'coaching', phase: 7,
    description: 'The prediction of future ability from present performance: what scouts observe, what data add, and the biases to which both are subject. The course studies the relative age effect and the draft as cases in the evaluation of prediction.',
    outcomes: [
      'Describe what a scouting report records and how its judgements could be checked.',
      'Explain how relative age and physical maturity can be mistaken for talent.',
      'Evaluate a method of projection by how its past predictions fared.',
    ],
    prerequisites: ['player-development', 'player-evaluation'], subjects: ['Talent identification', 'Scouting'],
  },
  {
    id: 'leadership-and-preparation', code: 'CPD 720', title: 'Team Leadership, Coaching Psychology and Game Preparation', department: 'coaching', phase: 7,
    description: 'The coach as leader of a group and as planner of a game: roles on a staff, the management of a room, the pre-scout and the game plan. The course treats claims about leadership with the same demand for evidence as claims about tactics.',
    outcomes: [
      'Describe the work of preparing a team for a particular opponent.',
      'Explain the principal accounts of leadership and group cohesion in sport and how each is studied.',
      'Write a game plan that states its assumptions and how they would be revised during play.',
    ],
    prerequisites: ['sports-psychology', 'tactical-adaptation'],
    subjects: ['Team leadership', 'Coaching psychology', 'Game preparation'],
  },
  {
    id: 'leagues-and-economics', code: 'HST 701', title: 'League Structures, Organizations and the Economics of Hockey', department: 'studies', phase: 7,
    description: 'How the game is organized and paid for: closed leagues and promotion systems, federations and clubs, drafts, salary rules and player movement. The course compares the North American and European models as institutional designs.',
    outcomes: [
      'Describe the structure of the NHL and of the principal European leagues.',
      'Explain the purposes that drafts, salary rules and transfer agreements are meant to serve.',
      'Compare a closed league with a promotion-and-relegation system by the incentives each creates.',
    ],
    prerequisites: ['history-of-the-game'],
    subjects: ['NHL and European league structures', 'Sport economics', 'Organizations'],
  },
  {
    id: 'international-hockey', code: 'HST 702', title: 'International Hockey: Competitions, Cultures and Traditions', department: 'studies', phase: 7,
    description: 'The game between nations: the Olympic tournament, the world championships and the meetings of differing schools of play. The course compares national traditions of playing and teaching the game and asks how far the stereotypes about them survive examination.',
    outcomes: [
      'Describe the principal international competitions and the bodies that run them.',
      'Compare the rules of international and NHL play and their tactical consequences.',
      'Examine a claim about a national style of play for the evidence behind it.',
    ],
    prerequisites: ['history-of-the-game'],
    subjects: ['International hockey cultures', 'International competitions', 'Comparative traditions', 'Organizations'],
  },
  {
    id: 'womens-hockey', code: 'HST 710', title: 'Women’s Hockey', department: 'studies', phase: 7,
    description: 'The history, institutions and present structure of the women’s game, from its early organized play to Olympic competition and professional leagues. The course studies the rules particular to women’s competition and the research conducted on women players.',
    outcomes: [
      'Outline the development of women’s hockey and its principal competitions.',
      'Identify where the rules of women’s competition differ and discuss the reasons given.',
      'Assess how much of the scientific literature on hockey was conducted on women, and what follows.',
    ],
    prerequisites: ['history-of-the-game'], subjects: ['Women’s hockey'],
  },
  {
    id: 'para-ice-hockey', code: 'HST 711', title: 'Para Ice Hockey', department: 'studies', phase: 7,
    description: 'The game played on sledges: its origins, its rules and equipment, its classification system and its place in the Paralympic movement. The course studies how the principles of play carry over when the means of movement change.',
    outcomes: [
      'Describe the equipment and the principal rules of para ice hockey.',
      'Explain how propulsion on a sledge changes skating, shooting and space.',
      'Outline the governance of the sport and its Paralympic history.',
    ],
    prerequisites: ['rules-and-rink', 'history-of-the-game'], subjects: ['Para ice hockey'],
  },
  {
    id: 'equipment-evolution', code: 'HST 720', title: 'The Evolution of Equipment', department: 'studies', phase: 7,
    description: 'How skates, sticks, goaltending equipment, protection and the ice itself have changed, and how the game changed with them. The course reads equipment history as an exchange between technology, safety and the rulebook.',
    outcomes: [
      'Trace the development of one piece of equipment and its effect on play.',
      'Explain how a change in equipment prompted a change in the rules, or the reverse.',
      'Evaluate a claim that an innovation changed the game, and say what would support it.',
    ],
    prerequisites: ['history-of-the-game', 'equipment-and-materials'], subjects: ['Equipment evolution'],
    crossLinks: ['equipment-and-materials'],
  },
  {
    id: 'ethics-and-society', code: 'HST 730', title: 'Ethics and Societal Questions', department: 'studies', phase: 7,
    description: 'The questions the game poses beyond the boards: violence and its regulation, head injury and duty of care, access and inclusion, and the conduct of institutions. The course teaches how to set out an ethical argument and how to separate its factual premises from its values.',
    outcomes: [
      'Set out an ethical question in hockey as an argument with stated premises.',
      'Separate the empirical claims in a debate from the normative ones.',
      'Compare how different rulebooks and leagues have answered the same question.',
    ],
    prerequisites: ['history-of-the-game', 'hockey-knowledge'], subjects: ['Ethics and societal questions'],
  },

  /* ───────── Phase 8 · Independent Hockey Research ───────── */
  {
    id: 'research-literature-review', code: 'HST 801', title: 'Research I: The Literature Review', department: 'studies', phase: 8,
    description: 'Finding, reading and organizing what is already known about a question. The course teaches the search, the critical reading of a study and the writing of a review that says where the evidence is strong, weak or absent.',
    outcomes: [
      'Search for and verify the literature on a defined question.',
      'Summarize a study by its question, method, sample and finding.',
      'Write a review that identifies what is established, what is contested and what is unknown.',
    ],
    prerequisites: ['hockey-knowledge'], subjects: [],
  },
  {
    id: 'research-design', code: 'HST 802', title: 'Research II: Research Design', department: 'studies', phase: 8,
    description: 'Turning a topic into a question that data can answer. The course studies the choice of comparison, sample and measure, the threats to validity, and the writing of a research plan before any data are examined.',
    outcomes: [
      'Formulate a research question that names its comparison and its measure.',
      'Choose a design suited to the question and state its threats to validity.',
      'Write a research plan that fixes the method before the analysis.',
    ],
    prerequisites: ['research-literature-review', 'statistical-modelling'], subjects: [],
  },
  {
    id: 'research-analysis', code: 'HAD 801', title: 'Research III: Analysis', department: 'analytics', phase: 8,
    description: 'Carrying out the plan: preparing the data, running the analysis, checking it and presenting the result. The course insists on a reproducible record of every step and on reporting uncertainty with the result.',
    outcomes: [
      'Carry out a planned analysis and document it so that it can be repeated.',
      'Test the robustness of a result to reasonable changes in method.',
      'Present a finding with its uncertainty and its limitations.',
    ],
    prerequisites: ['research-design', 'statistical-modelling'], subjects: [],
    crossLinks: ['research-design'],
  },
  {
    id: 'final-project', code: 'HST 890', title: 'Research IV: Final Project and Defence', department: 'studies', phase: 8,
    description: 'An original investigation of the student’s own choosing, written as a paper and defended before the Faculty. The project draws together the review, the design and the analysis of the preceding research courses.',
    outcomes: [
      'Write a research paper that states a question, a method, a result and its limits.',
      'Defend the paper’s reasoning against informed objection.',
      'Identify the next question that the project opens.',
    ],
    prerequisites: ['research-analysis'], subjects: [],
  },
];

export const CATALOGUE: Course[] = ENTRIES.map(({ subjects: _subjects, ...e }) => ({
  ...e, status: 'in-preparation' as const, lessons: [], examTaskIds: [],
}));

/** Subjects of the department lists for which the open Foundation Term courses are responsible. */
const FOUNDATION_SUBJECTS: Record<string, string[]> = {
  'rules-and-rink': ['Rules and officiating'],
  'hockey-knowledge': [],
  'positions-and-structure': ['Player roles'],
  'first-statistics': ['Descriptive statistics'],
  'principles-of-play': ['Offensive and defensive principles'],
  forechecking: ['Forechecking systems'],
};

/**
 * Course id → the department subjects it is responsible for (exact strings from DEPARTMENTS).
 * Maintained by hand with the catalogue; the Dean's coverage audit and the catalogue test read it.
 */
export const COURSE_SUBJECTS: Record<string, string[]> = {
  ...FOUNDATION_SUBJECTS,
  ...Object.fromEntries(ENTRIES.map((e) => [e.id, e.subjects])),
};

/** The open Foundation Term courses, which the catalogue names as prerequisites but does not define. */
export const FOUNDATION_COURSE_IDS: string[] = Object.keys(FOUNDATION_SUBJECTS);
