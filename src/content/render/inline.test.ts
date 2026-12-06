import { describe, expect, it } from 'vitest';
import { linkedConcepts, parseInline, plainText } from './inline.ts';

describe('inline markup', () => {
  it('leaves plain text alone', () => {
    expect(parseInline('The puck is frozen before play.')).toEqual([{ t: 'text', v: 'The puck is frozen before play.' }]);
    expect(parseInline('')).toEqual([]);
  });

  it('parses bold, italic and code', () => {
    expect(parseInline('a **b** *c* `d`')).toEqual([
      { t: 'text', v: 'a ' }, { t: 'bold', c: [{ t: 'text', v: 'b' }] }, { t: 'text', v: ' ' },
      { t: 'italic', c: [{ t: 'text', v: 'c' }] }, { t: 'text', v: ' ' }, { t: 'code', v: 'd' },
    ]);
  });

  it('nests italic and concepts inside bold, and bold inside italic', () => {
    expect(parseInline('**the *leading* edge of the [[blue-line]]**')).toEqual([
      { t: 'bold', c: [{ t: 'text', v: 'the ' }, { t: 'italic', c: [{ t: 'text', v: 'leading' }] }, { t: 'text', v: ' edge of the ' }, { t: 'concept', id: 'blue-line', label: 'blue line' }] },
    ]);
    expect(parseInline('*an **important** point*')).toEqual([
      { t: 'italic', c: [{ t: 'text', v: 'an ' }, { t: 'bold', c: [{ t: 'text', v: 'important' }] }, { t: 'text', v: ' point' }] },
    ]);
  });

  it('parses concept links with and without a label', () => {
    expect(parseInline('See [[offside]] and [[icing|the icing rule]].')).toEqual([
      { t: 'text', v: 'See ' }, { t: 'concept', id: 'offside', label: 'offside' }, { t: 'text', v: ' and ' },
      { t: 'concept', id: 'icing', label: 'the icing rule' }, { t: 'text', v: '.' },
    ]);
    expect(parseInline('[[forecheck-1-2-2|1-2-2]]')).toEqual([{ t: 'concept', id: 'forecheck-1-2-2', label: '1-2-2' }]);
  });

  it('renders unknown concept ids as plain text', () => {
    const isConcept = (id: string) => id === 'offside';
    expect(parseInline('[[offside]] but [[no-such-thing|a phantom]] and [[ghost-id]]', { isConcept })).toEqual([
      { t: 'concept', id: 'offside', label: 'offside' }, { t: 'text', v: ' but a phantom and ghost id' },
    ]);
  });

  it('treats unpaired or spaced markers as ordinary characters', () => {
    expect(plainText('3 * 4 = 12 and 2 * 3 = 6')).toBe('3 * 4 = 12 and 2 * 3 = 6');
    expect(parseInline('a * b')).toEqual([{ t: 'text', v: 'a * b' }]);
    expect(parseInline('an open **bold')).toEqual([{ t: 'text', v: 'an open **bold' }]);
    expect(parseInline('a lone ` tick')).toEqual([{ t: 'text', v: 'a lone ` tick' }]);
    expect(parseInline('[[unclosed')).toEqual([{ t: 'text', v: '[[unclosed' }]);
    expect(parseInline('[[]]')).toEqual([{ t: 'text', v: '[[]]' }]);
  });

  it('keeps markup characters literal inside code', () => {
    expect(parseInline('`a * b ** [[c]]`')).toEqual([{ t: 'code', v: 'a * b ** [[c]]' }]);
    expect(parseInline('*x `a*b` y*')).toEqual([{ t: 'italic', c: [{ t: 'text', v: 'x ' }, { t: 'code', v: 'a*b' }, { t: 'text', v: ' y' }] }]);
  });

  it('strips markup for plain text and lists linked concepts once', () => {
    expect(plainText('**Icing** is *not* called; see [[icing|the rule]] and `81.1`.')).toBe('Icing is not called; see the rule and 81.1.');
    expect(linkedConcepts('[[a]] then **[[b|B]]** then [[a|again]]')).toEqual(['a', 'b']);
  });
});
