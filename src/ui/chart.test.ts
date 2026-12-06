import { describe, it, expect } from 'vitest';
import { linear, ticks, extent, linePath } from './chart.tsx';

describe('chart primitives', () => {
  it('maps and inverts linearly', () => {
    const s = linear([0, 10], [100, 200]);
    expect(s(5)).toBe(150);
    expect(s.invert(175)).toBe(7.5);
  });
  it('produces round ticks inside the domain', () => {
    expect(ticks(0, 1, 5)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
    expect(ticks(0, 100, 4)).toEqual([0, 25, 50, 75, 100]);
    expect(ticks(3, 3)).toEqual([3]);
  });
  it('finds extents and builds paths', () => {
    expect(extent([3, -1, 4])).toEqual([-1, 4]);
    expect(extent([])).toEqual([0, 1]);
    expect(linePath([{ x: 0, y: 0 }, { x: 1, y: 2 }])).toBe('M0.00,0.00 L1.00,2.00');
  });
});
