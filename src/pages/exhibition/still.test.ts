import { describe, it, expect } from 'vitest';
import { STILL, stillLayout } from './still.ts';

describe('still layout (3840 × 2160)', () => {
  it('is UHD', () => { expect(STILL).toEqual({ width: 3840, height: 2160 }); });
  it.each([[61 / 26], [1.2], [0.6]])('keeps a plate of aspect %f inside the frame and above the label', (aspect) => {
    const { plate, label } = stillLayout(aspect);
    expect(plate.w / plate.h).toBeCloseTo(aspect, 6);
    expect(plate.x).toBeGreaterThanOrEqual(0); expect(plate.x + plate.w).toBeLessThanOrEqual(STILL.width);
    expect(plate.y).toBeGreaterThanOrEqual(0); expect(plate.y + plate.h).toBeLessThanOrEqual(label.y);
    expect(label.y + label.h).toBeLessThanOrEqual(STILL.height);
    expect(plate.x + plate.w / 2).toBeCloseTo(STILL.width / 2, 6);
  });
});
