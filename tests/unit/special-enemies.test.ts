import { describe, expect, it } from 'vitest';
import { computeUnitDecision, ROLE_STATS } from '../../src/core/ai/squad-ai';
import {
  applyPersonalShieldDamage,
  isBlockedByFrontalShield,
  stepPersonalShield,
} from '../../src/core/combat/damage';
import { getKillGold } from '../../src/core/modes/defense-economy';
import type { UnitRole } from '../../src/domain/types';

const ALL_ROLES: readonly UnitRole[] = [
  'rifleman',
  'assault',
  'sniper',
  'heavy',
  'mg_gunner',
  'katana_rusher',
  'flamer',
  'grenadier',
  'riot_shield',
  'laser_sniper',
  'drone',
  'cyber_blade',
  'shield_heavy',
  'spider_bot',
];

describe('special enemy archetypes', () => {
  it('전면 방패는 정면 공격만 차단하고 측면, 후면, 우회 판정은 통과시킨다', () => {
    const arc = (Math.PI * 2) / 3; // 120 deg
    // Enemy at (100, 100) facing east (0 rad)
    expect(isBlockedByFrontalShield(200, 100, 100, 100, 0, arc)).toBe(true);
    expect(isBlockedByFrontalShield(180, 130, 100, 100, 0, arc)).toBe(true);
    // Flank (south) and rear (west)
    expect(isBlockedByFrontalShield(100, 200, 100, 100, 0, arc)).toBe(false);
    expect(isBlockedByFrontalShield(0, 100, 100, 100, 0, arc)).toBe(false);
    // Bypass (flame, blast, melee)
    expect(isBlockedByFrontalShield(200, 100, 100, 100, 0, arc, true)).toBe(false);
  });

  it('개인 에너지 실드는 일반 피해 흡수, 초과 피해 통과, EMP 즉시 해제, 지연 재생을 수행한다', () => {
    const hit1 = applyPersonalShieldDamage(95, 40, false);
    expect(hit1).toEqual({ nextShieldHp: 55, overflowDamage: 0, shieldAbsorbed: 40 });

    const hit2 = applyPersonalShieldDamage(55, 80, false);
    expect(hit2).toEqual({ nextShieldHp: 0, overflowDamage: 25, shieldAbsorbed: 55 });

    const emp = applyPersonalShieldDamage(90, 30, true);
    expect(emp).toEqual({ nextShieldHp: 0, overflowDamage: 30, shieldAbsorbed: 90 });

    const waiting = stepPersonalShield(20, 95, 1000, 24, 600);
    expect(waiting).toEqual({ shieldHp: 20, regenDelayMs: 400 });

    const regen = stepPersonalShield(20, 95, 0, 24, 1000);
    expect(regen).toEqual({ shieldHp: 44, regenDelayMs: 0 });
  });

  it('근접 돌격 및 자폭 병과는 후퇴하지 않고 목표를 향해 전진하며 사거리 내에서 공격 신호를 켠다', () => {
    for (const role of ['katana_rusher', 'cyber_blade', 'drone', 'spider_bot'] as const) {
      const far = computeUnitDecision(
        {
          id: 1,
          team: 'enemy',
          role,
          x: 300,
          y: 100,
          radius: 14,
          facing: Math.PI,
          holdX: 300,
          holdY: 100,
        },
        {
          player: { x: 100, y: 100 },
          order: 'follow',
          enemies: [{ id: 99, x: 100, y: 100 }],
          allies: [],
          hasLineOfSight: () => true,
        },
      );
      expect(far.moveX, `${role} advances west`).toBeLessThan(-0.5);
      expect(far.shouldFire, `${role} waits when far`).toBe(false);

      const close = computeUnitDecision(
        {
          id: 1,
          team: 'enemy',
          role,
          x: 132,
          y: 100,
          radius: 14,
          facing: Math.PI,
          holdX: 132,
          holdY: 100,
        },
        {
          player: { x: 100, y: 100 },
          order: 'follow',
          enemies: [{ id: 99, x: 100, y: 100 }],
          allies: [],
          hasLineOfSight: () => true,
        },
      );
      expect(close.moveX, `${role} still advances close`).toBeLessThan(0);
      expect(close.shouldFire, `${role} attacks close`).toBe(true);
    }

    const shield = computeUnitDecision(
      {
        id: 2,
        team: 'enemy',
        role: 'riot_shield',
        x: 160,
        y: 100,
        radius: 16,
        facing: Math.PI,
        holdX: 160,
        holdY: 100,
      },
      {
        player: { x: 100, y: 100 },
        order: 'follow',
        enemies: [{ id: 99, x: 100, y: 100 }],
        allies: [],
        hasLineOfSight: () => true,
      },
    );
    expect(shield.moveX).toBeGreaterThanOrEqual(0);
    expect(ROLE_STATS.katana_rusher.melee).toBe(true);
    expect(ROLE_STATS.cyber_blade.cloaked).toBe(true);
    expect(ROLE_STATS.drone.flying).toBe(true);
    expect(ROLE_STATS.flamer.explodesOnDeath).toBeDefined();
  });

  it('근접 적은 목표와 겹치거나 초근접하면 더 파고들지 않고 멈추거나 살짝 물러나며 공격을 유지한다', () => {
    for (const role of ['katana_rusher', 'cyber_blade'] as const) {
      const contact = computeUnitDecision(
        {
          id: 1,
          team: 'enemy',
          role,
          x: 124,
          y: 100,
          radius: 14,
          facing: Math.PI,
          holdX: 124,
          holdY: 100,
        },
        {
          player: { x: 100, y: 100 },
          order: 'follow',
          enemies: [{ id: 99, x: 100, y: 100 }],
          allies: [],
          hasLineOfSight: () => true,
        },
      );
      expect(contact.moveX, `${role} stops at contact`).toBeCloseTo(0);
      expect(contact.shouldFire, `${role} attacks at contact`).toBe(true);

      const overlapping = computeUnitDecision(
        {
          id: 1,
          team: 'enemy',
          role,
          x: 110,
          y: 100,
          radius: 14,
          facing: Math.PI,
          holdX: 110,
          holdY: 100,
        },
        {
          player: { x: 100, y: 100 },
          order: 'follow',
          enemies: [{ id: 99, x: 100, y: 100 }],
          allies: [],
          hasLineOfSight: () => true,
        },
      );
      expect(overlapping.moveX, `${role} separates when overlapping`).toBeGreaterThan(0);
      expect(overlapping.shouldFire, `${role} still attacks while overlapping`).toBe(true);
    }
  });

  it('MG42 기관총수는 점사 휴지 스펙과 진지 고수 AI를 가진다', () => {
    expect(ROLE_STATS.mg_gunner.burstCount).toBe(8);
    expect(ROLE_STATS.mg_gunner.burstCooldownMs).toBe(1150);
    expect(ROLE_STATS.mg_gunner.holdFortress).toBe(true);

    const holding = computeUnitDecision(
      {
        id: 10,
        team: 'enemy',
        role: 'mg_gunner',
        x: 445,
        y: 535,
        radius: 16,
        facing: Math.PI / 2,
        holdX: 445,
        holdY: 535,
      },
      {
        player: { x: 445, y: 800 },
        order: 'follow',
        enemies: [{ id: 99, x: 445, y: 800 }],
        allies: [],
        hasLineOfSight: () => true,
      },
    );
    expect(holding.moveX).toBeCloseTo(0);
    expect(holding.moveY).toBeCloseTo(0);
    expect(holding.shouldFire).toBe(true);

    const returning = computeUnitDecision(
      {
        id: 10,
        team: 'enemy',
        role: 'mg_gunner',
        x: 520,
        y: 535,
        radius: 16,
        facing: Math.PI / 2,
        holdX: 445,
        holdY: 535,
      },
      {
        player: { x: 520, y: 800 },
        order: 'follow',
        enemies: [{ id: 99, x: 520, y: 800 }],
        allies: [],
        hasLineOfSight: () => true,
      },
    );
    expect(returning.moveX).toBeLessThan(-0.9);
    expect(returning.shouldFire).toBe(true);
  });

  it('모든 14종 병과는 유효한 처치 골드를 가진다', () => {
    for (const role of ALL_ROLES) {
      expect(getKillGold(role), role).toBeGreaterThan(0);
    }
  });
});
