import { describe, expect, it } from 'vitest';
import { chunk, narrationScript, speakable, speakFormula } from './narration.ts';
import { LESSONS, task } from '../index.ts';
import { EVIDENCE_CLASS } from '../../ui/index.tsx';

const look = { taskPrompt: (id: string) => task(id)?.prompt, classWord: (k: string) => EVIDENCE_CLASS[k as keyof typeof EVIDENCE_CLASS]?.word ?? k };

describe('narration', () => {
  it('speaks units, symbols and concept links in words', () => {
    expect(speakable('At 8 m/s the [[lean-angle|lean]] is 45°, ± 2 ms.')).toBe('At 8 metres per second the lean is 45 degrees, plus or minus 2 milliseconds.');
    expect(speakable('a = 5 m/s²')).toBe('a = 5 metres per second squared');
  });
  it('reads a formula as words', () => {
    expect(speakFormula('tan θ = v² / (r·g)')).toBe('tan theta equals v squared over (r times g)');
  });
  it('splits long text into whole sentences under the limit', () => {
    const t = Array.from({ length: 12 }, (_, i) => `Sentence number ${i} has a few words in it.`).join(' ');
    const c = chunk(t, 100);
    expect(c.length).toBeGreaterThan(3);
    expect(c.every((x) => x.length <= 100)).toBe(true);
    expect(c.join(' ')).toBe(t);
    expect(chunk('g = 9.81 m. Then 1:41 into overtime.', 12)).toEqual(['g = 9.81 m.', 'Then 1:41 into overtime.']);
  });
  it('gives every lesson a script that pauses at each question and covers every speakable block', () => {
    for (const l of LESSONS) {
      const s = narrationScript(l.blocks, look);
      expect(s.length, l.id).toBeGreaterThan(0);
      const tasks = l.blocks.filter((b) => b.type === 'task').length;
      expect(s.filter((x) => l.blocks[x.block].type === 'task' && x.pauseAfter).length, l.id).toBe(tasks);
      for (const seg of s) for (const c of seg.chunks) expect(c, l.id).not.toMatch(/\[\[|\]\]/);
    }
  });
  it('names the evidence class before a claim', () => {
    const s = narrationScript([{ type: 'claim', cls: 'F', text: 'The NHL was founded in 1917.', rules: [] }], look);
    expect(s[0].chunks[0]).toMatch(/^Verified fact\. The NHL/);
  });
});
