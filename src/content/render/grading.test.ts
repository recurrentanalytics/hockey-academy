import { describe, expect, it } from 'vitest';
import type { ChoiceTask, ShortTask } from '../schema.ts';
import { expectedAnswer, gradeAuto, gradeChoice, gradeShort, normaliseAnswer, parseNumber, wordCount } from './grading.ts';

const base = { id: 't', format: 'short-answer' as const, concepts: ['c'], level: 1 as const, prompt: '?', grading: 'auto' as const, explanation: 'because' };
const short = (p: Partial<ShortTask>): ShortTask => ({ ...base, kind: 'short', ...p });
const choice: ChoiceTask = { ...base, format: 'multiple-choice', kind: 'choice', choices: ['red', 'blue', 'green'], answer: 1 };

describe('normaliseAnswer', () => {
  it('ignores case, punctuation, hyphens, spacing and accents', () => {
    expect(normaliseAnswer('  The Blue-Line. ')).toBe('blue line');
    expect(normaliseAnswer('Face-off  spot!')).toBe('face off spot');
    expect(normaliseAnswer('Haché')).toBe('hache');
    expect(normaliseAnswer('goalkeeper’s restricted area')).toBe(normaliseAnswer("Goalkeepers restricted area"));
  });
  it('drops one leading article only', () => {
    expect(normaliseAnswer('the slot')).toBe('slot');
    expect(normaliseAnswer('A minor penalty')).toBe('minor penalty');
    expect(normaliseAnswer('the')).toBe('the');
  });
  it('treats British and American spellings and common synonyms as the same word', () => {
    expect(normaliseAnswer('center line')).toBe(normaliseAnswer('centre line'));
    expect(normaliseAnswer('Defenseman')).toBe(normaliseAnswer('defenceman'));
    expect(normaliseAnswer('faceoff')).toBe(normaliseAnswer('face-off'));
    expect(normaliseAnswer('goalie')).toBe(normaliseAnswer('goaltender'));
  });
  it('reads small number words as digits and keeps decimals', () => {
    expect(normaliseAnswer('Five')).toBe('5');
    expect(normaliseAnswer('60.96 m')).toBe('60.96 m');
    expect(normaliseAnswer('1-2-2')).toBe('1 2 2');
  });
});

describe('parseNumber', () => {
  it('finds the number in an answer with units or words', () => {
    expect(parseNumber('60.96 m')).toBe(60.96);
    expect(parseNumber('about 200 ft')).toBe(200);
    expect(parseNumber('1,5')).toBe(1.5);
    expect(parseNumber('1,000')).toBe(1000);
    expect(parseNumber('−3')).toBe(-3);
    expect(parseNumber('.5')).toBe(0.5);
    expect(parseNumber('nine')).toBe(9);
    expect(parseNumber('none')).toBeNull();
    expect(parseNumber('')).toBeNull();
  });
});

describe('gradeShort', () => {
  it('matches accepted answers after normalisation', () => {
    const t = short({ accept: ['blue line', 'the offensive blue line'] });
    expect(gradeShort(t, 'The Blue-Line').correct).toBe(true);
    expect(gradeShort(t, 'offensive blue line').correct).toBe(true);
    expect(gradeShort(t, 'red line').correct).toBe(false);
    expect(gradeShort(t, '   ').correct).toBe(false);
  });
  it('does not accept an answer that merely contains the right words', () => {
    const t = short({ accept: ['icing'] });
    expect(gradeShort(t, 'icing or offside').correct).toBe(false);
  });
  it('grades numbers within the tolerance, inclusive', () => {
    const t = short({ numeric: { value: 60.96, tolerance: 0.05, unit: 'm' } });
    expect(gradeShort(t, '60.96').correct).toBe(true);
    expect(gradeShort(t, '61,01 m').correct).toBe(true);
    expect(gradeShort(t, '60.9').correct).toBe(false);
    expect(gradeShort(t, 'sixty').correct).toBe(false);
    expect(gradeShort(short({ numeric: { value: 9, tolerance: 0 } }), 'nine').correct).toBe(true);
    expect(gradeShort(short({ numeric: { value: 0.3, tolerance: 0.1 } }), '0.4').correct).toBe(true);
  });
  it('accepts either a listed answer or the number when a task gives both', () => {
    const t = short({ accept: ['two hundred feet'], numeric: { value: 200, tolerance: 0, unit: 'ft' } });
    expect(gradeShort(t, '200 ft').correct).toBe(true);
    expect(gradeShort(t, 'Two hundred feet').correct).toBe(true);
    expect(gradeShort(t, '85').correct).toBe(false);
  });
  it('reports what was given and what was expected', () => {
    const g = gradeShort(short({ numeric: { value: 200, tolerance: 1, unit: 'ft' } }), ' 180 ');
    expect(g).toEqual({ correct: false, given: '180', expected: '200 ft (± 1)' });
    expect(expectedAnswer(short({ accept: ['blue line', 'x'] }))).toBe('blue line');
  });
});

describe('gradeChoice and gradeAuto', () => {
  it('grades by index; no answer is wrong', () => {
    expect(gradeChoice(choice, 1)).toEqual({ correct: true, given: 'blue', expected: 'blue' });
    expect(gradeChoice(choice, 0).correct).toBe(false);
    expect(gradeChoice(choice, null)).toEqual({ correct: false, given: '', expected: 'blue' });
  });
  it('dispatches on the task kind and never passes a wrong answer type', () => {
    expect(gradeAuto(choice, 1).correct).toBe(true);
    expect(gradeAuto(choice, 'blue').correct).toBe(false);
    expect(gradeAuto(choice, undefined).correct).toBe(false);
    expect(gradeAuto(short({ accept: ['blue'] }), 'Blue').correct).toBe(true);
    expect(gradeAuto(short({ accept: ['1'] }), 1).correct).toBe(false);
  });
});

describe('wordCount', () => {
  it('counts words, not punctuation', () => {
    expect(wordCount('')).toBe(0);
    expect(wordCount('  The 1-2-2 forecheck — a trap, really.  ')).toBe(6);
    expect(wordCount('time-to-intercept isn’t measured')).toBe(3);
  });
});

describe('multiple answers and evidence classification', () => {
  const base = { id: 't', format: 'multiple-choice' as const, concepts: ['x'], level: 1 as const, prompt: '', grading: 'auto' as const, kind: 'choice' as const, explanation: '' };
  it('marks a multiple-answer item right only for exactly the right set', () => {
    const t = { ...base, choices: ['a', 'b', 'c', 'd'], answer: 0, answers: [0, 2] };
    expect(gradeChoice(t, [0, 2]).correct).toBe(true);
    expect(gradeChoice(t, [2, 0]).correct).toBe(true);
    expect(gradeChoice(t, [0]).correct).toBe(false);
    expect(gradeChoice(t, [0, 1, 2]).correct).toBe(false);
    expect(gradeChoice(t, null).correct).toBe(false);
    expect(gradeChoice(t, [0, 2]).expected).toBe('a; c');
  });
  it('accepts a second defensible class', () => {
    const t = { ...base, format: 'evidence-classification' as const, choices: ['E · Scientific evidence', 'S · Statistical association', 'I · Interpretation'], answer: 1, alsoAccept: [0] };
    expect(gradeChoice(t, 1).correct).toBe(true);
    expect(gradeChoice(t, 0).correct).toBe(true);
    expect(gradeChoice(t, 2).correct).toBe(false);
  });
});
