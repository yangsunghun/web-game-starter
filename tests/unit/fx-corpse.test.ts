import { describe, expect, it } from 'vitest';
import { updateVisualEffects } from '../../src/game/systems/fx-system';
import { createWorldState } from '../../src/game/world-state';

describe('corpse collapse and blood pool effects', () => {
  it('시체는 지면 마찰로 감속 정지하고 혈흔 웅덩이가 확장되며 수명 만료 시 정리된다', () => {
    const world = createWorldState({
      stageId: 'ev-beach',
      mode: 'assault',
      era: 'ww2',
      weaponIds: ['rifle'],
      throwableId: 'frag',
    });

    world.corpses.push({
      id: 99,
      x: 300,
      y: 300,
      vx: 140,
      vy: 0,
      angle: 0,
      fallAngle: 0,
      spin: 2.0,
      displaySize: 50,
      spriteKey: 'enemy_ww2',
      era: 'ww2',
      team: 'enemy',
      role: 'rifleman',
      isRobot: false,
      charred: false,
      ageMs: 0,
      collapseMs: 280,
      maxLifeMs: 2000,
      bloodPoolRadius: 0,
      maxBloodPoolRadius: 24,
      bloodSeed: 1.2,
      smokeTimerMs: 100,
    });

    updateVisualEffects(world, 200, 0.2);
    const c = world.corpses[0]!;
    expect(c.x).toBeGreaterThan(300);
    expect(c.vx).toBeLessThan(140);
    expect(c.bloodPoolRadius).toBeGreaterThan(0);
    expect(c.bloodPoolRadius).toBeLessThan(24);

    updateVisualEffects(world, 900, 0.9);
    expect(c.bloodPoolRadius).toBeCloseTo(24);
    expect(c.vx).toBeCloseTo(0);

    updateVisualEffects(world, 1000, 1.0);
    expect(world.corpses).toHaveLength(0);
  });

  it('폭발/화염/로봇 시체는 초기 구간 동안 연기 또는 스파크 파티클을 방출한다', () => {
    const world = createWorldState({
      stageId: 'fut-1',
      mode: 'stealth',
      era: 'future',
      weaponIds: ['plasma_rifle'],
      throwableId: 'emp',
    });

    world.corpses.push({
      id: 100,
      x: 200,
      y: 200,
      vx: 0,
      vy: 0,
      angle: 0,
      fallAngle: 0,
      spin: 0,
      displaySize: 40,
      spriteKey: 'enemy_drone',
      era: 'future',
      team: 'enemy',
      role: 'drone',
      isRobot: true,
      charred: true,
      ageMs: 0,
      collapseMs: 280,
      maxLifeMs: 22000,
      bloodPoolRadius: 0,
      maxBloodPoolRadius: 16,
      bloodSeed: 0.5,
      smokeTimerMs: 50,
    });

    updateVisualEffects(world, 100, 0.1);
    expect(world.particles.length).toBeGreaterThan(0);
  });
});
