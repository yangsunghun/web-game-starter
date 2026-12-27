import { describe, expect, it } from 'vitest';
import {
  applyEmpToCover,
  createCoverEntity,
  damageCover,
  stepCoverRegen,
} from '../../src/core/cover/cover-system';

describe('cover-system', () => {
  it('파괴 가능한 엄폐물은 배율을 적용해 HP가 감소하고 0에서 파괴된다', () => {
    const crate = createCoverEntity(1, { kind: 'crate', x: 100, y: 100, width: 40, height: 40 });
    const first = damageCover(crate, 20, 2);
    expect(first.destroyed).toBe(false);
    expect(first.appliedDamage).toBe(40);
    expect(crate.hp).toBe(40);
    expect(first.damageRatio).toBeCloseTo(0.5);

    const second = damageCover(crate, 40, 1.5);
    expect(second.destroyed).toBe(true);
    expect(second.triggeredExplosion).toBe(false);
    expect(crate.destroyed).toBe(true);
  });

  it('파괴 불가능한 콘크리트 벽은 피해를 받지 않는다', () => {
    const wall = createCoverEntity(2, { kind: 'wall', x: 0, y: 0, width: 50, height: 100 });
    const res = damageCover(wall, 500, 3);
    expect(res.appliedDamage).toBe(0);
    expect(res.destroyed).toBe(false);
    expect(wall.destroyed).toBe(false);
  });

  it('폭발 드럼통은 파괴 시 폭발 이벤트를 정확히 한 번만 발생시킨다', () => {
    const barrel = createCoverEntity(3, { kind: 'barrel', x: 50, y: 50, width: 32, height: 32 });
    const destroyRes = damageCover(barrel, 60, 1);
    expect(destroyRes.destroyed).toBe(true);
    expect(destroyRes.triggeredExplosion).toBe(true);

    const afterRes = damageCover(barrel, 60, 1);
    expect(afterRes.triggeredExplosion).toBe(false);
    expect(afterRes.appliedDamage).toBe(0);
  });

  it('에너지 배리어는 대기 시간 후 재생되고 EMP에 즉시 파괴된다', () => {
    const barrier = createCoverEntity(4, {
      kind: 'energy_barrier',
      x: 200,
      y: 200,
      width: 30,
      height: 80,
    });
    damageCover(barrier, 60, 1);
    expect(barrier.hp).toBe(70);

    // Still inside regen delay
    expect(stepCoverRegen(barrier, 2000)).toBe(false);
    expect(barrier.hp).toBe(70);

    // After delay passes, starts regenerating
    expect(stepCoverRegen(barrier, 2000)).toBe(true);
    expect(barrier.hp).toBeGreaterThan(70);

    // EMP disables immediately
    expect(applyEmpToCover(barrier)).toBe(true);
    expect(barrier.destroyed).toBe(true);
    expect(applyEmpToCover(barrier)).toBe(false);
  });

  it('철조망(wire)은 통과 가능+감속, 주차 차량(car)은 파괴 시 폭발한다', () => {
    const wire = createCoverEntity(5, { kind: 'wire', x: 0, y: 0, width: 80, height: 40 });
    expect(wire.stats.blocksMovement).toBe(false);
    expect(wire.stats.blocksBullets).toBe(false);
    expect(wire.stats.slowsMovement).toBe(true);

    const car = createCoverEntity(6, { kind: 'car', x: 100, y: 100, width: 92, height: 46 });
    expect(car.stats.blocksMovement).toBe(true);
    const res = damageCover(car, 150, 1);
    expect(res.destroyed).toBe(true);
    expect(res.triggeredExplosion).toBe(true);
  });

  it('water_block은 이동만 차단하고 탄환을 통과시키며, 랜드마크 3종은 파괴 불가능하다', () => {
    const water = createCoverEntity(7, {
      kind: 'water_block',
      x: 100,
      y: 100,
      width: 200,
      height: 80,
    });
    expect(water.stats.blocksMovement).toBe(true);
    expect(water.stats.blocksBullets).toBe(false);
    expect(water.stats.destructible).toBe(false);
    expect(damageCover(water, 500, 1).destroyed).toBe(false);

    for (const kind of ['hedgehog', 'wreck', 'reactor'] as const) {
      const prop = createCoverEntity(8, { kind, x: 0, y: 0, width: 48, height: 48 });
      expect(prop.stats.blocksMovement).toBe(true);
      expect(prop.stats.blocksBullets).toBe(true);
      expect(prop.stats.destructible).toBe(false);
    }
  });

  it('indestructible 옵션이 지정된 모래주머니 바리케이드는 파괴되지 않는다', () => {
    const barricade = createCoverEntity(
      9,
      { kind: 'sandbag', x: 300, y: 200, width: 24, height: 92 },
      { indestructible: true },
    );
    expect(barricade.stats.destructible).toBe(false);
    expect(barricade.maxHp).toBe(Number.POSITIVE_INFINITY);
    const res = damageCover(barricade, 999, 3);
    expect(res.appliedDamage).toBe(0);
    expect(res.destroyed).toBe(false);
    expect(barricade.destroyed).toBe(false);
  });
});
