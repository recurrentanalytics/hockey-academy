import { describe, it, expect } from 'vitest';
import { parseHash, href } from './router.ts';

describe('hash routes', () => {
  it('parses names and parameters', () => {
    expect(parseHash('')).toEqual({ name: 'academy', params: {} });
    expect(parseHash('#lab-tactics')).toEqual({ name: 'lab-tactics', params: {} });
    expect(parseHash('#lecture?lesson=rules-01&block=3')).toEqual({ name: 'lecture', params: { lesson: 'rules-01', block: '3' } });
  });
  it('builds links and round-trips', () => {
    expect(href('curriculum')).toBe('#curriculum');
    const h = href('atlas', { concept: 'offside', empty: undefined });
    expect(h).toBe('#atlas?concept=offside');
    expect(parseHash(h).params.concept).toBe('offside');
  });
});
