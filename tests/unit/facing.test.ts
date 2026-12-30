import { describe, expect, it } from 'vitest';
import {
  isFacingToward,
  normalizeAngle,
  rotateToward,
  shortestAngleDelta,
} from '../../src/core/ai/facing';

describe('facing turn', () => {
  it('최단 각도로 목표를 향해 제한된 양만 회전한다', () => {
    expect(shortestAngleDelta(0, Math.PI / 2)).toBeCloseTo(Math.PI / 2);
    expect(shortestAngleDelta(0, -Math.PI / 2)).toBeCloseTo(-Math.PI / 2);
    expect(Math.abs(shortestAngleDelta(Math.PI - 0.1, -Math.PI + 0.1))).toBeCloseTo(0.2);

    const stepped = rotateToward(0, Math.PI, 0.4);
    expect(stepped).toBeCloseTo(0.4);
    expect(rotateToward(0, 0.2, 0.4)).toBeCloseTo(0.2);
  });

  it('한 프레임에 목표 각도로 순간 이동하지 않는다', () => {
    const next = rotateToward(0, Math.PI, 5.8 * (16 / 1000));
    expect(Math.abs(shortestAngleDelta(0, next))).toBeLessThan(0.1);
    expect(isFacingToward(next, Math.PI, 0.26)).toBe(false);
  });

  it('각도 정규화 후에도 같은 방향을 유지한다', () => {
    expect(normalizeAngle(Math.PI * 3)).toBeCloseTo(Math.PI);
    expect(isFacingToward(0.1, -0.1, 0.26)).toBe(true);
  });
});
