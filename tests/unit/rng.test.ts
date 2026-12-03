import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/utils/rng';

describe('createRng', () => {
  it('produces the same sequence of 10 numbers for the same seed', () => {
    const rngA = createRng(12345);
    const rngB = createRng(12345);

    const seqA = Array.from({ length: 10 }, () => rngA());
    const seqB = Array.from({ length: 10 }, () => rngB());

    expect(seqA).toEqual(seqB);
    for (const value of seqA) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('produces different sequences for different seeds', () => {
    const rngA = createRng(12345);
    const rngB = createRng(67890);

    const seqA = Array.from({ length: 10 }, () => rngA());
    const seqB = Array.from({ length: 10 }, () => rngB());

    expect(seqA).not.toEqual(seqB);
    for (const value of [...seqA, ...seqB]) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
