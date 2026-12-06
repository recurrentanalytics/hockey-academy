/**
 * The reaction budget — a model of TIME, not of perception.
 *
 * A puck released at distance d with constant speed v arrives after  t_flight = d / v.
 * A defender of the goal who only begins to respond at the instant of release needs
 *   t_budget = t_reaction + t_move,    t_move = √(2·s / a)
 * to displace a limb or the body laterally by s, moving from rest at constant acceleration a.
 */

export interface ReactionInput {
  /** distance from release to the goal line, m */
  distance: number;
  /** puck speed, taken constant over the flight, m/s */
  speed: number;
  /** visual reaction time: release → first movement, s */
  reactionTime: number;
  /** lateral distance that has to be covered, m */
  lateral: number;
  /** acceleration of the moving limb or body, constant from rest, m/s² */
  accel: number;
}

export interface ReactionResult {
  flightTime: number;
  moveTime: number;
  /** reaction time + movement time, s */
  budget: number;
  /** flightTime − budget; negative: the save cannot be completed by reacting to the release */
  margin: number;
  /** distance inside which a shot at this speed arrives before the budget is spent: v·(t_reaction + t_move), m */
  thresholdDistance: number;
  /** lateral distance that can be covered in the time left after reacting: ½·a·(t_flight − t_reaction)², m */
  reachable: number;
  /** highest puck speed that still leaves a non-negative margin from this distance, m/s */
  maxSpeed: number;
  /** the movement must begin this long after release (negative: before release), s */
  latestStart: number;
}

export function moveTime(lateral: number, accel: number): number {
  return lateral <= 0 ? 0 : accel > 0 ? Math.sqrt((2 * lateral) / accel) : Infinity;
}

export function reactionBudget(inp: ReactionInput): ReactionResult {
  const flightTime = inp.speed > 0 ? inp.distance / inp.speed : Infinity;
  const tm = moveTime(inp.lateral, inp.accel);
  const budget = inp.reactionTime + tm;
  const left = Math.max(0, flightTime - inp.reactionTime);
  return {
    flightTime, moveTime: tm, budget,
    margin: flightTime - budget,
    thresholdDistance: inp.speed * budget,
    reachable: 0.5 * inp.accel * left * left,
    maxSpeed: budget > 0 ? inp.distance / budget : Infinity,
    latestStart: flightTime - tm,
  };
}
