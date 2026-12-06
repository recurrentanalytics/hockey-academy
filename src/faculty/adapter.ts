/**
 * The AI Faculty sits behind one adapter. The Academy ships with the null adapter: every workflow
 * still works, written work is self-assessed against the published rubric (and recorded as such),
 * or graded through the copy-and-paste transport in `examiner.ts`.
 * Which backend to connect is a founder decision; nothing here calls a network.
 */
import type { RubricScore } from '../learning/types.ts';

export interface GradeResult { rubric: RubricScore[]; overall: string }
export interface FacultyAdapter {
  id: 'null' | 'anthropic-api' | 'claude-code';
  label: string;
  /** true when the adapter can grade and converse without the student carrying text by hand */
  live: boolean;
  /** Send a complete prompt, receive the model's reply. Undefined for the null adapter. */
  complete?: (prompt: string, opts?: { system?: string; maxTokens?: number }) => Promise<string>;
}

const NULL_ADAPTER: FacultyAdapter = { id: 'null', label: 'No AI backend connected', live: false };
let current: FacultyAdapter = NULL_ADAPTER;
export function faculty(): FacultyAdapter { return current; }
export function setFaculty(a: FacultyAdapter) { current = a; }
