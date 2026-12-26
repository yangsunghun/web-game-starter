import { describe, expect, it } from 'vitest';
import {
  canPurchaseUpgrade,
  createDefenseEconomy,
  getKillGold,
  getUpgradeCost,
  purchaseUpgrade,
} from '../../src/core/modes/defense-economy';

describe('defense-economy', () => {
  it('적 병과별 처치 골드를 반환한다', () => {
    expect(getKillGold('heavy')).toBeGreaterThan(getKillGold('sniper'));
    expect(getKillGold('sniper')).toBeGreaterThan(getKillGold('assault'));
    expect(getKillGold('assault')).toBeGreaterThan(getKillGold('rifleman'));
  });

  it('골드가 부족하면 구매를 거절하고, 충분하면 차감 및 레벨/포탑 수를 증가시킨다', () => {
    const start = createDefenseEconomy(50);
    expect(canPurchaseUpgrade(start, 'reinforce', 4)).toBe(false);
    expect(purchaseUpgrade(start, 'reinforce', 4).ok).toBe(false);

    const rich = createDefenseEconomy(1000);
    const turretCost1 = getUpgradeCost(rich, 'turret');
    const boughtTurret = purchaseUpgrade(rich, 'turret', 4);
    expect(boughtTurret.ok).toBe(true);
    expect(boughtTurret.next.turretsBuilt).toBe(1);
    expect(boughtTurret.next.gold).toBe(1000 - turretCost1);
    expect(getUpgradeCost(boughtTurret.next, 'turret')).toBeGreaterThan(turretCost1);

    const boughtFp = purchaseUpgrade(boughtTurret.next, 'firepower', 4);
    expect(boughtFp.ok).toBe(true);
    expect(boughtFp.next.weaponLevel).toBe(1);
  });

  it('최대 포탑/아군/강화 한도에 도달하면 추가 구매가 불가능하다', () => {
    const full = {
      ...createDefenseEconomy(5000),
      turretsBuilt: 3,
      weaponLevel: 4,
    };
    expect(canPurchaseUpgrade(full, 'turret', 4)).toBe(false);
    expect(canPurchaseUpgrade(full, 'firepower', 4)).toBe(false);
    expect(canPurchaseUpgrade(full, 'reinforce', 7)).toBe(false);
    expect(canPurchaseUpgrade(full, 'supply', 7)).toBe(true);
  });
});
