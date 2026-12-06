/**
 * Automatic grading of recall items. Pure functions: what counts as "the same answer" is decided here
 * and nowhere else, so the Lecture Hall, daily recall and examinations all grade alike.
 */
import type { ChoiceTask, ShortTask, Task } from '../schema.ts';

/** Spellings that differ between hockey's two written traditions; both are accepted. */
const SPELLING: Record<string, string> = {
  center: 'centre', centers: 'centres', centered: 'centred',
  defense: 'defence', defenses: 'defences', defenseman: 'defenceman', defensemen: 'defencemen',
  offense: 'offence', offenses: 'offences',
  goalie: 'goaltender', goalies: 'goaltenders', goalkeeper: 'goaltender', goalkeepers: 'goaltenders', netminder: 'goaltender',
  faceoff: 'face off', faceoffs: 'face offs', offsides: 'offside', meter: 'metre', meters: 'metres',
  powerplay: 'power play', shorthanded: 'short handed',
};
const NUMBER_WORDS: Record<string, string> = {
  zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12',
};

/**
 * Normal form of a short answer: case, accents, punctuation, hyphens, spacing, a leading article,
 * British/American spelling and small number words do not distinguish answers.
 */
export function normaliseAnswer(raw: string): string {
  const words = raw
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/(\d)[.,](?=\d)/g, '$1\u0000')       // keep decimal points inside numbers
    .replace(/[^a-z0-9\u0000%]+/g, ' ')
    .replace(/\u0000/g, '.')
    .trim().split(/\s+/).filter(Boolean)
    .map((w) => NUMBER_WORDS[w] ?? SPELLING[w] ?? w);
  if (words.length > 1 && (words[0] === 'the' || words[0] === 'a' || words[0] === 'an')) words.shift();
  return words.join(' ');
}

/** The first number in an answer ("60.96 m", "about 1,5", "200 ft", "1,000", "−3", "two"), or null. */
export function parseNumber(raw: string): number | null {
  const s = raw.replace(/[\u2212\u2013]/g, '-').replace(/\s/g, ' ');
  const thousands = /-?\d{1,3}(?:[, ]\d{3})+(?:\.\d+)?(?!\d)/;
  const m = s.match(new RegExp(`${thousands.source}|-?\\d+(?:[.,]\\d+)?|-?\\.\\d+`));
  if (!m) {
    const word = normaliseAnswer(raw).split(' ').find((w) => /^\d+$/.test(w));
    return word ? Number(word) : null;
  }
  const t = new RegExp(`^(?:${thousands.source})$`).test(m[0]) ? m[0].replace(/[, ]/g, '') : m[0].replace(',', '.');
  const v = Number(t);
  return isFinite(v) ? v : null;
}

export interface AutoGrade {
  correct: boolean;
  /** the answer as the student gave it, for the record */
  given: string;
  /** the answer the task expects, in words */
  expected: string;
}

export function expectedAnswer(t: ChoiceTask | ShortTask): string {
  if (t.kind === 'choice') return t.answers ? t.answers.map((i) => t.choices[i]).join('; ') : t.choices[t.answer] ?? '';
  if (t.numeric) {
    const { value, tolerance, unit } = t.numeric;
    return `${value}${unit ? ` ${unit}` : ''}${tolerance > 0 ? ` (± ${tolerance})` : ''}`;
  }
  return t.accept?.[0] ?? '';
}

export function gradeChoice(t: ChoiceTask, given: number | number[] | null): AutoGrade {
  if (t.answers) {
    // multiple answers: all of the right ones and none of the others
    const set = new Set(Array.isArray(given) ? given : given === null ? [] : [given]);
    const ok = set.size === t.answers.length && t.answers.every((i) => set.has(i));
    return { correct: ok, given: [...set].sort((a, b) => a - b).map((i) => t.choices[i]).join('; '), expected: expectedAnswer(t) };
  }
  const index = Array.isArray(given) ? (given.length === 1 ? given[0] : null) : given;
  const ok = index !== null && (index === t.answer || !!t.alsoAccept?.includes(index));
  return { correct: ok, given: index === null ? '' : (t.choices[index] ?? ''), expected: expectedAnswer(t) };
}

export function gradeShort(t: ShortTask, input: string): AutoGrade {
  const given = input.trim();
  const expected = expectedAnswer(t);
  if (!given) return { correct: false, given, expected };
  const norm = normaliseAnswer(given);
  if (t.accept?.some((a) => normaliseAnswer(a) === norm)) return { correct: true, given, expected };
  if (t.numeric) {
    const v = parseNumber(given);
    if (v !== null && Math.abs(v - t.numeric.value) <= Math.abs(t.numeric.tolerance) + 1e-9) return { correct: true, given, expected };
  }
  return { correct: false, given, expected };
}

/** Grade any automatically graded task from a stored answer (a choice index or the typed text). */
export function gradeAuto(t: Task, answer: number | number[] | string | null | undefined): AutoGrade {
  if (t.kind === 'choice') return gradeChoice(t, typeof answer === 'number' || Array.isArray(answer) ? answer : null);
  if (t.kind === 'short') return gradeShort(t, typeof answer === 'string' ? answer : '');
  return { correct: false, given: '', expected: '' };
}

export const isAuto = (t: Task): t is ChoiceTask | ShortTask => t.grading === 'auto';

/** Words in a written answer. */
export function wordCount(text: string): number {
  const m = text.trim().match(/[\p{L}\p{N}][\p{L}\p{N}'’.\-–/]*/gu);
  return m ? m.length : 0;
}
