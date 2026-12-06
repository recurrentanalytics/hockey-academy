/**
 * The evidence classes offered as answers in an evidence-classification task, in the Academy's order,
 * with the words of EVIDENCE_CLASS in src/ui (a test keeps the two in step).
 * `classChoice('M')` gives the index of a class among `CLASS_CHOICES`.
 */
import type { EvidenceClass } from '../ui/index.tsx';

const WORDS: [EvidenceClass, string][] = [
  ['R', 'Regulation'], ['F', 'Verified fact'], ['E', 'Scientific evidence'], ['C', 'Coaching convention'],
  ['S', 'Statistical association'], ['K', 'Causal explanation'], ['I', 'Interpretation'], ['H', 'Hypothesis'], ['M', 'Model'],
];

export const CLASS_CHOICES: string[] = WORDS.map(([c, w]) => `${c} · ${w}`);
export const classChoice = (c: EvidenceClass): number => WORDS.findIndex(([k]) => k === c);
