import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOADOUT,
  MAX_LOADOUT_SLOTS,
  toggleLoadoutWeapon,
  validateLoadout,
} from '../../src/core/loadout/loadout';

describe('loadout', () => {
  it('기본 로드아웃은 중복 없이 유효한 4개 슬롯으로 구성된다', () => {
    expect(DEFAULT_LOADOUT).toHaveLength(MAX_LOADOUT_SLOTS);
    expect(validateLoadout(DEFAULT_LOADOUT)).toEqual(DEFAULT_LOADOUT);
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

  it('시대 제한(era)을 지정하면 다른 시대 무기를 차단하고 해당 시대 기본 무기로 폴백한다', () => {
    const ww2Allowed = new Set(['silenced_pistol', 'rifle', 'smg', 'assault_rifle'] as const);
    expect(validateLoadout(['assault_rifle', 'plasma_rifle', 'rifle'], ww2Allowed, 'ww2')).toEqual([
      'rifle',
    ]);
    expect(
      validateLoadout(['assault_rifle', 'railgun'], new Set(['assault_rifle'] as const), 'modern'),
    ).toEqual(['assault_rifle']);
    expect(validateLoadout(['rifle', 'smg'], undefined, 'future')).toEqual(['plasma_rifle']);

    const toggledCrossEra = toggleLoadoutWeapon(
      ['silenced_pistol', 'rifle'],
      'plasma_rifle',
      undefined,
      'ww2',
    );
    expect(toggledCrossEra).toEqual(['silenced_pistol', 'rifle']);
  });
});
