import { describe, expect, it } from 'vitest';
import {
  shouldDropSurvivalAmmo,
  SURVIVAL_AMMO_DROP_CHANCE,
} from '../../src/core/modes/survival-ammo';

describe('survival ammo drops', () => {
  it('감염체 처치 시 탄약 상자 드롭 확률을 판정한다', () => {
    expect(shouldDropSurvivalAmmo(() => SURVIVAL_AMMO_DROP_CHANCE - 0.01)).toBe(true);
    expect(shouldDropSurvivalAmmo(() => SURVIVAL_AMMO_DROP_CHANCE)).toBe(false);
  });
});
