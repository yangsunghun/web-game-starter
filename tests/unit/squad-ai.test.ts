import { describe, expect, it } from 'vitest';
import { computeUnitDecision } from '../../src/core/ai/squad-ai';

const baseUnit = {
  id: 1,
  team: 'ally' as const,
  role: 'rifleman' as const,
  x: 100,
  y: 100,
  radius: 14,
  facing: 0,
  holdX: 100,
  holdY: 100,
};

describe('squad-ai', () => {
  it('follow 명령 시 멀리 있는 플레이어를 향해 이동한다', () => {
    const decision = computeUnitDecision(baseUnit, {
      player: { x: 400, y: 100 },
      order: 'follow',
      enemies: [],
      allies: [baseUnit],
      hasLineOfSight: () => true,
    });
    expect(decision.moveX).toBeGreaterThan(0.9);
    expect(decision.shouldFire).toBe(false);
  });

  it('charge 명령 시 가까운 적에게 돌격하고 시야가 트이면 사격한다', () => {
    const decision = computeUnitDecision(baseUnit, {
      player: { x: 100, y: 100 },
      order: 'charge',
      enemies: [{ id: 10, x: 450, y: 100 }],
      allies: [baseUnit],
      hasLineOfSight: () => true,
    });
    expect(decision.moveX).toBeGreaterThan(0.9);
    expect(decision.shouldFire).toBe(true);
    expect(decision.aimAngle).toBeCloseTo(0);
  });

  it('hold 명령 시 고정 위치에서 대기하며 적을 조준 사격한다', () => {
    const decision = computeUnitDecision(baseUnit, {
      player: { x: 500, y: 500 },
      order: 'hold',
      enemies: [{ id: 10, x: 350, y: 100 }],
      allies: [baseUnit],
      hasLineOfSight: () => true,
    });
    expect(Math.hypot(decision.moveX, decision.moveY)).toBeCloseTo(0);
    expect(decision.shouldFire).toBe(true);
  });

  it('아군과 너무 가까우면 분리 벡터가 적용된다', () => {
    const decision = computeUnitDecision(baseUnit, {
      player: { x: 100, y: 100 },
      order: 'hold',
      enemies: [],
      allies: [baseUnit, { id: 2, x: 112, y: 100 }],
      hasLineOfSight: () => true,
    });
    expect(decision.moveX).toBeLessThan(-0.9);
  });

  it('시야가 가려진 적보다 시야가 확보된 적을 우선 선택한다', () => {
    const decision = computeUnitDecision(baseUnit, {
      player: { x: 100, y: 100 },
      order: 'hold',
      enemies: [
        { id: 10, x: 200, y: 100 }, // close but blocked
        { id: 11, x: 100, y: 350 }, // further but clear LOS
      ],
      allies: [baseUnit],
      hasLineOfSight: (_x1, _y1, x2, _y2) => x2 === 100,
    });
    expect(decision.aimAngle).toBeCloseTo(Math.PI / 2);
    expect(decision.shouldFire).toBe(true);
  });

  it('경미하게 인접한 아군에게는 과도한 정규화 이동이 발생하지 않아 떨림이 억제된다', () => {
    const decision = computeUnitDecision(baseUnit, {
      player: { x: 100, y: 100 },
      order: 'hold',
      enemies: [],
      allies: [baseUnit, { id: 2, x: 142, y: 100 }],
      hasLineOfSight: () => true,
    });
    expect(Math.hypot(decision.moveX, decision.moveY)).toBeCloseTo(0);
  });

  it('formationTarget 근처에서는 비례 감속하고 목표 반경 안에서 정지한다', () => {
    const near = computeUnitDecision(baseUnit, {
      player: { x: 20, y: 100 },
      formationTarget: { x: 149, y: 100 },
      order: 'follow',
      enemies: [],
      allies: [baseUnit],
      hasLineOfSight: () => true,
    });
    expect(near.moveX).toBeGreaterThan(0);
    expect(near.moveX).toBeLessThan(0.8);

    const arrived = computeUnitDecision(baseUnit, {
      player: { x: 20, y: 100 },
      formationTarget: { x: 110, y: 100 },
      order: 'follow',
      enemies: [],
      allies: [baseUnit],
      hasLineOfSight: () => true,
    });
    expect(Math.hypot(arrived.moveX, arrived.moveY)).toBeCloseTo(0);
  });

  it('resolveSteerTarget이 주어지면 발도병은 직선 대신 다리 경유지 방향으로 이동한다', () => {
    const decision = computeUnitDecision(
      {
        id: 7,
        team: 'enemy',
        role: 'katana_rusher',
        x: 920,
        y: 290,
        radius: 14,
        facing: Math.PI,
        holdX: 920,
        holdY: 290,
      },
      {
        player: { x: 220, y: 290 },
        order: 'follow',
        enemies: [{ id: 1, x: 220, y: 290 }],
        allies: [],
        hasLineOfSight: () => false,
        resolveSteerTarget: () => ({ x: 640, y: 145 }),
      },
    );
    expect(decision.moveY).toBeLessThan(-0.3);
  });

  it('holdPosition이 켜진 일반 적군은 플레이어를 쫓아가지 않고 제자리에서 사격한다', () => {
    for (const role of ['rifleman', 'sniper'] as const) {
      const decision = computeUnitDecision(
        {
          id: 12,
          team: 'enemy',
          role,
          x: 400,
          y: 300,
          radius: 14,
          facing: Math.PI / 2,
          holdX: 400,
          holdY: 300,
          holdPosition: true,
        },
        {
          player: { x: 400, y: 720 },
          order: 'follow',
          enemies: [{ id: 1, x: 400, y: 720 }],
          allies: [],
          hasLineOfSight: () => true,
        },
      );
      expect(Math.hypot(decision.moveX, decision.moveY), role).toBeCloseTo(0);
      expect(decision.shouldFire, role).toBe(true);
    }
  });
});
