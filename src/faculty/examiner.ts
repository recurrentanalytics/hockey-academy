/**
 * The Examiner workflow.
 * Input: a task with its rubric, the student's response, and the sources and rules the task rests on.
 * Output: rubric scores with comments, filed in the evidence ledger.
 *
 * The Examiner is deliberately independent of the Professor: its prompt contains the rubric, the
 * examiner notes and the verified source records — never the lecture text.
 */
import type { OpenTask, Reference, RuleFact } from '../content/schema.ts';
import type { RubricScore } from '../learning/types.ts';
import type { GradeResult } from './adapter.ts';

export const EXAMINER_SYSTEM = [
  'You are the Examiner of The Hockey Academy, an institute for the academic study of ice hockey.',
  'You assess one written answer independently and strictly against the published rubric.',
  'Judge only what the answer demonstrates. Do not reward length, confidence or terminology without understanding.',
  'Use the examiner notes and the verified sources as your factual basis; if the answer contradicts them, say where.',
  'If the answer makes a factual claim you cannot check against the supplied material, say so rather than accepting it.',
  'Reply with JSON only, in exactly the requested shape.',
].join(' ');

export function examinerPrompt(task: OpenTask, response: string, sources: Reference[], rules: RuleFact[]): string {
  const rubric = task.rubric.map((r) => `- id "${r.id}" (max ${r.max}): ${r.criterion}\n    full marks: ${r.full}${r.partial ? `\n    part marks: ${r.partial}` : ''}`).join('\n');
  const src = sources.map((s) => `- [${s.id}] ${s.authors.join('; ')} (${s.year}). ${s.title}. ${s.venue}.${s.finding ? ` Finding as verified: ${s.finding}` : ''}`).join('\n') || '- none';
  const rul = rules.map((f) => `- [${f.id}] ${f.league} ${f.edition}${f.rule ? ` Rule ${f.rule}` : ''}: ${f.statement}`).join('\n') || '- none';
  return [
    EXAMINER_SYSTEM, '',
    `TASK (${task.format}, competency level ${task.level})`, task.prompt, '',
    'RUBRIC', rubric, '',
    'EXAMINER NOTES (not shown to the student before grading)', task.examinerNotes, '',
    'VERIFIED SOURCES', src, '',
    'RULES AND FACTS', rul, '',
    'STUDENT ANSWER', '"""', response.trim(), '"""', '',
    'Reply with JSON only:',
    '{"rubric":[{"id":"<criterion id>","points":<number>,"comment":"<one or two sentences>"}],"overall":"<two to four sentences: what was demonstrated, what is missing, what to do next>"}',
  ].join('\n');
}

/** Parse an Examiner reply (from an adapter or pasted by the student). Throws with a readable message if unusable. */
export function parseExaminerReply(task: OpenTask, reply: string): GradeResult {
  const start = reply.indexOf('{'), end = reply.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('No JSON object found in the reply.');
  let data: { rubric?: { id?: string; points?: unknown; comment?: unknown }[]; overall?: unknown };
  try { data = JSON.parse(reply.slice(start, end + 1)); } catch { throw new Error('The reply is not valid JSON.'); }
  if (!Array.isArray(data.rubric)) throw new Error('The reply has no "rubric" list.');
  const rubric: RubricScore[] = task.rubric.map((c) => {
    const got = data.rubric!.find((r) => r.id === c.id);
    if (!got || typeof got.points !== 'number' || !isFinite(got.points)) throw new Error(`The reply does not score criterion "${c.id}".`);
    return { criterion: c.criterion, max: c.max, points: Math.max(0, Math.min(c.max, got.points)), comment: typeof got.comment === 'string' ? got.comment : undefined };
  });
  return { rubric, overall: typeof data.overall === 'string' ? data.overall : '' };
}
