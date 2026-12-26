import { describe, expect, it } from 'vitest';
import {
  computeExplosionFalloff,
  segmentCircleHit,
  segmentIntersectsRect,
  stepBurn,
} from '../../src/core/combat/damage';

describe('computeExplosionFalloff', () => {
  it('중심에서는 최대 피해, 반경 끝에서는 25%, 범위 밖에서는 0을 반환한다', () => {
    expect(computeExplosionFalloff(0, 100, 120)).toBe(120);
    expect(computeExplosionFalloff(50, 100, 120)).toBe(75);
    expect(computeExplosionFalloff(100, 100, 120)).toBe(30);
    expect(computeExplosionFalloff(101, 100, 120)).toBe(0);
  });

  it('잘못된 반경이나 피해량은 0을 반환한다', () => {
    expect(computeExplosionFalloff(10, 0, 100)).toBe(0);
    expect(computeExplosionFalloff(10, 100, 0)).toBe(0);
  });
});

describe('stepBurn', () => {
  it('지속 시간 범위 내에서만 화상 피해를 계산하고 타이머를 줄인다', () => {
    const first = stepBurn(1000, 20, 250);
    expect(first.damage).toBeCloseTo(5);
    expect(first.remainingMs).toBe(750);

    const end = stepBurn(200, 20, 500);
    expect(end.damage).toBeCloseTo(4);
    expect(end.remainingMs).toBe(0);
  });
});

describe('segmentCircleHit', () => {
  it('선분이 원을 관통하면 정규화된 충돌 위치 t를 반환한다', () => {
    const hit = segmentCircleHit(0, 0, 100, 0, 50, 0, 10);
    expect(hit.hit).toBe(true);
    expect(hit.t).toBeCloseTo(0.4);
  });

  it('빗나간 선분은 false를 반환한다', () => {
    expect(segmentCircleHit(0, 0, 100, 0, 50, 30, 10).hit).toBe(false);
  });

  it('시작점이 원 내부여도 hit=true, t=0을 반환한다', () => {
    const inside = segmentCircleHit(50, 0, 100, 0, 50, 0, 10);
    expect(inside).toEqual({ hit: true, t: 0 });
  });
});

describe('segmentIntersectsRect', () => {
  const rect = { x: 100, y: 100, width: 40, height: 60 };

  it('중심 기준 사각형을 관통하면 true를 반환한다', () => {
    expect(segmentIntersectsRect(0, 100, 200, 100, rect)).toBe(true);
    expect(segmentIntersectsRect(100, 0, 100, 200, rect)).toBe(true);
  });

  it('사각형을 비켜가면 false를 반환한다', () => {
    expect(segmentIntersectsRect(0, 50, 200, 50, rect)).toBe(false);
    expect(segmentIntersectsRect(150, 0, 150, 200, rect)).toBe(false);
  });
});
