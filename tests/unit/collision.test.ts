import { describe, expect, it } from 'vitest';
import { isAngleInArc } from '../../src/systems/CollisionSystem';

describe('isAngleInArc', () => {
  it('returns true when the angle is inside the arc', () => {
    expect(isAngleInArc(0.2, 0, 1.0)).toBe(true);
    expect(isAngleInArc(-0.3, 0, 1.0)).toBe(true);
  });

  it('returns false when the angle is outside the arc', () => {
    expect(isAngleInArc(0.8, 0, 1.0)).toBe(false);
    expect(isAngleInArc(-0.8, 0, 1.0)).toBe(false);
  });

  it('returns true when the angle is exactly at the arc center', () => {
    expect(isAngleInArc(1.25, 1.25, 0.5)).toBe(true);
  });

  it('handles wrapping across the -PI/PI boundary', () => {
    const arcCenter = Math.PI - 0.1;
    const angle = -Math.PI + 0.1;

    expect(isAngleInArc(angle, arcCenter, 0.6)).toBe(true);
  });
});
