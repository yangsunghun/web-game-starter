import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOADOUT,
  LOADOUT_PRESETS,
  MAX_LOADOUT_SLOTS,
  toggleLoadoutWeapon,
  validateLoadout,
} from '../../src/core/loadout/loadout';

describe('loadout', () => {
  it('모든 프리셋은 중복 없이 유효한 4개 슬롯으로 구성된다', () => {
    for (const preset of LOADOUT_PRESETS) {
      expect(preset.weapons).toHaveLength(MAX_LOADOUT_SLOTS);
      expect(validateLoadout(preset.weapons)).toEqual(preset.weapons);
    }
  });

  it('validateLoadout은 중복을 제거하고 빈 배열은 기본 로드아웃으로 복구한다', () => {
    expect(validateLoadout(['rifle', 'rifle', 'smg'])).toEqual(['rifle', 'smg']);
    expect(validateLoadout([])).toEqual(DEFAULT_LOADOUT);
  });

  it('toggleLoadoutWeapon은 추가/제거/교체 및 최소 1개 유지 규칙을 따른다', () => {
    const removed = toggleLoadoutWeapon(['rifle', 'smg', 'shotgun', 'bazooka'], 'smg');
    expect(removed).toEqual(['rifle', 'shotgun', 'bazooka']);

    const added = toggleLoadoutWeapon(removed, 'mg42');
    expect(added).toEqual(['rifle', 'shotgun', 'bazooka', 'mg42']);

    const replaced = toggleLoadoutWeapon(added, 'railgun');
    expect(replaced).toEqual(['rifle', 'shotgun', 'bazooka', 'railgun']);

    const kept = toggleLoadoutWeapon(['rifle'], 'rifle');
    expect(kept).toEqual(['rifle']);
  });

  it('allowedIds가 주어지면 잠긴 무기는 필터링되고 장착이 차단된다', () => {
    const allowed = new Set(['rifle', 'smg'] as const);
    expect(validateLoadout(['rifle', 'railgun', 'bazooka'], allowed)).toEqual(['rifle']);
    expect(validateLoadout(['railgun'], allowed)).toEqual(['rifle', 'smg']);
    expect(toggleLoadoutWeapon(['rifle', 'smg'], 'railgun', allowed)).toEqual(['rifle', 'smg']);
  });
});
