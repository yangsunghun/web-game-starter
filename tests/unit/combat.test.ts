import { describe, expect, it } from 'vitest';
import { computeStealthDamage } from '../../src/core/ai/awareness';
import {
  computeExplosionFalloff,
  findChainTargets,
  segmentCircleHit,
  segmentIntersectsRect,
  steerHomingAngle,
  stepBurn,
} from '../../src/core/combat/damage';
import { MELEE_SPEC } from '../../src/domain/weapons';
import { resolveUnitSpriteKey } from '../../src/game/renderers/soldier-textures';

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

  it('총구 앞이 아니라 발사자 중심에서 스윕하면 겹친 초근접 적도 정확히 명중한다', () => {
    // Player at (100,100), muzzle at (136,100), first tick ends at (148,100)
    expect(segmentCircleHit(136, 100, 148, 100, 100, 100, 17).hit).toBe(false);
    expect(segmentCircleHit(136, 100, 148, 100, 108, 102, 17).hit).toBe(false);

    expect(segmentCircleHit(100, 100, 148, 100, 100, 100, 17).hit).toBe(true);
    expect(segmentCircleHit(100, 100, 148, 100, 108, 102, 17).hit).toBe(true);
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

describe('findChainTargets', () => {
  it('가장 가까운 미방문 적 순서대로 사거리 내 최대 횟수까지 연쇄한다', () => {
    const candidates = [
      { id: 1, x: 0, y: 0 },
      { id: 2, x: 100, y: 0 },
      { id: 3, x: 210, y: 0 },
      { id: 4, x: 500, y: 0 }, // out of range
    ];
    const chained = findChainTargets(1, 0, 0, candidates, 3, 150);
    expect(chained.map((t) => t.id)).toEqual([2, 3]);
  });
});

describe('steerHomingAngle', () => {
  it('최단 각도 방향으로 회전 폭 이내로 유도 조향한다', () => {
    const turned = steerHomingAngle(0, 0, 0, 0, 100, 0.25);
    expect(turned).toBeCloseTo(0.25);

    const wrapped = steerHomingAngle(-Math.PI + 0.1, 0, 0, -100, 10, 0.5);
    expect(wrapped).toBeLessThan(-Math.PI / 2);
  });
});

describe('melee rebalance and unarmed sprites', () => {
  it('F 키 근접 공격은 교전 중 고정 피해(45), 경계 시 61, 미경계 기습 시 90을 반환한다', () => {
    expect(MELEE_SPEC.damage).toBe(45);
    expect(computeStealthDamage(MELEE_SPEC.damage, 'alert')).toEqual({
      damage: 45,
      isAmbush: false,
    });
    expect(computeStealthDamage(MELEE_SPEC.damage, 'suspicious')).toEqual({
      damage: 61,
      isAmbush: false,
    });
    expect(computeStealthDamage(MELEE_SPEC.damage, 'unaware')).toEqual({
      damage: 90,
      isAmbush: true,
    });
  });

  it('아군 맨손 상태에서는 시대별 비무장 스프라이트 키를 반환한다', () => {
    expect(resolveUnitSpriteKey('ww2', 'ally', 'rifleman', true)).toBe('ally_ww2_unarmed');
    expect(resolveUnitSpriteKey('modern', 'ally', 'rifleman', true)).toBe('ally_modern_unarmed');
    expect(resolveUnitSpriteKey('future', 'ally', 'rifleman', true)).toBe('ally_future_unarmed');

    expect(resolveUnitSpriteKey('ww2', 'ally', 'rifleman', false)).toBe('ally_ww2');
    expect(resolveUnitSpriteKey('modern', 'ally', 'rifleman', false)).toBe('ally_modern');
    expect(resolveUnitSpriteKey('future', 'ally', 'rifleman', false)).toBe('ally_future');
  });

  it('감염체는 총을 든 병사 대신 좀비 스프라이트를 사용한다', () => {
    expect(resolveUnitSpriteKey('modern', 'enemy', 'infected', true, 0)).toBe('enemy_infected');
    expect(resolveUnitSpriteKey('modern', 'enemy', 'infected_runner', true, 1)).toBe(
      'enemy_infected_runner',
    );
    expect(resolveUnitSpriteKey('modern', 'enemy', 'infected_bloater', true, 2)).toBe(
      'enemy_infected_bloater',
    );
    expect(resolveUnitSpriteKey('modern', 'enemy', 'infected_boss', true, 3)).toBe(
      'enemy_infected_boss',
    );
  });
});
