import { describe, it, expect } from 'vitest';
import { CLASS_CHOICES, classChoice } from './classes.ts';
import { EVIDENCE_CLASS } from '../ui/index.tsx';

describe('evidence-classification choices', () => {
  it('match the classes of the interface kit, in order', () => {
    expect(CLASS_CHOICES).toEqual(Object.entries(EVIDENCE_CLASS).map(([c, v]) => `${c} · ${v.word}`));
    expect(CLASS_CHOICES[classChoice('K')]).toBe('K · Causal explanation');
  });
});
