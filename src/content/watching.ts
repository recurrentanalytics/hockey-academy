/** What to watch for in a real game, by level of the learning path. Instructions, not claims. Used by the Game Log and the team companion. */

export type Phase = 'before' | 'during' | 'after';
export interface Prompt { id: string; phase: Phase; text: string }

/** What to watch for, by level of the learning path. Instructions, not claims. */
export const PROMPTS: Record<number, Prompt[]> = {
  1: [
    { id: 'l1-teams', phase: 'before', text: 'Look up both teams and their league in the Almanac. Where do they play, and what do they play for?' },
    { id: 'l1-lineup', phase: 'before', text: 'At the opening face-off, name the position of each player on the ice.' },
    { id: 'l1-changes', phase: 'during', text: 'Watch the benches for one minute of play. How many line changes did you see, and did play stop for them?' },
    { id: 'l1-penalty', phase: 'during', text: 'Describe one penalty: what happened, what did the referee signal, how did the strength on the ice change, and when did it end?' },
    { id: 'l1-decided', phase: 'after', text: 'In three sentences: how was the game decided, and in which period?' },
    { id: 'l1-question', phase: 'after', text: 'What did you not understand? Write it as a question to take to the Lecture Hall.' },
  ],
  2: [
    { id: 'l2-skater', phase: 'during', text: 'Follow one skater for a whole shift: when does the player accelerate, glide, turn and stop?' },
    { id: 'l2-goalie', phase: 'during', text: 'Watch a goaltender: where does the goaltender stand when the puck is at the point, in the corner, behind the net?' },
    { id: 'l2-shot', phase: 'during', text: 'For one goal: where was the shot taken from, what kind of shot was it, and what did the goaltender see?' },
    { id: 'l2-context', phase: 'after', text: 'What in the history of these two teams or their league explains something you saw?' },
  ],
  3: [
    { id: 'l3-entries', phase: 'during', text: 'In one period, count each team’s zone entries carried and dumped (use the counters), and note which led to shots.' },
    { id: 'l3-forecheck', phase: 'during', text: 'Describe one team’s forecheck: how many players go in deep, and where do the others stand?' },
    { id: 'l3-pp', phase: 'during', text: 'On a power play: what formation does the attacking team set up, and how does the penalty kill answer?' },
    { id: 'l3-judge', phase: 'after', text: 'Which system worked better in this game, and how sure can one game make you?' },
  ],
  4: [
    { id: 'l4-question', phase: 'before', text: 'State one question you will try to answer with this game, and what observation would answer it.' },
    { id: 'l4-method', phase: 'during', text: 'Record your observations by your own method; say what you counted and when.' },
    { id: 'l4-answer', phase: 'after', text: 'What does the game say about your question, what would a second observer check, and what would more games change?' },
  ],
};
