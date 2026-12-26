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
});
