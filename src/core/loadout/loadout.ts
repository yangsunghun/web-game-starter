import { WEAPONS, type WeaponId } from '../../data/weapons';

export const MAX_LOADOUT_SLOTS = 4;

export type LoadoutPreset = {
  id: string;
  name: string;
  description: string;
  weapons: readonly WeaponId[];
};

export const LOADOUT_PRESETS: readonly LoadoutPreset[] = [
  {
    id: 'balanced',
    name: '돌격 균형',
    description: '소총, SMG, 샷건, 바주카의 올라운더 조합',
    weapons: ['rifle', 'smg', 'shotgun', 'bazooka'],
  },
  {
    id: 'suppression',
    name: '화력 제압',
    description: 'MG42와 화염방사기로 전선을 밀어붙이는 조합',
    weapons: ['mg42', 'flamethrower', 'shotgun', 'bazooka'],
  },
  {
    id: 'precision',
    name: '정밀 / 실험',
    description: '저격총과 미래형 레일건을 활용한 관통 특화 조합',
    weapons: ['sniper', 'smg', 'flamethrower', 'railgun'],
  },
  {
    id: 'modern_ops',
    name: '현대전 전술',
    description: 'M4A1, DMR, 샷건, 곡사 유탄발사기 전술 조합',
    weapons: ['assault_rifle', 'dmr', 'shotgun', 'grenade_launcher'],
  },
  {
    id: 'future_tech',
    name: '근미래 특수',
    description: '플라즈마 과열, 체인 아크건, 유도 미사일, 레일건 조합',
    weapons: ['plasma_rifle', 'arc_cannon', 'smart_launcher', 'railgun'],
  },
];

export const DEFAULT_LOADOUT: readonly WeaponId[] = LOADOUT_PRESETS[0]!.weapons;

const VALID_IDS = new Set<WeaponId>(WEAPONS.map((w) => w.id));

export function validateLoadout(
  ids: readonly WeaponId[],
  allowedIds?: ReadonlySet<WeaponId>,
): WeaponId[] {
  const unique: WeaponId[] = [];
  for (const id of ids) {
    if (!VALID_IDS.has(id) || unique.includes(id)) continue;
    if (allowedIds && !allowedIds.has(id)) continue;
    unique.push(id);
    if (unique.length >= MAX_LOADOUT_SLOTS) break;
  }
  if (unique.length > 0) return unique;
  if (allowedIds && allowedIds.size > 0) {
    return Array.from(allowedIds).slice(0, MAX_LOADOUT_SLOTS);
  }
  return [...DEFAULT_LOADOUT];
}

export function toggleLoadoutWeapon(
  current: readonly WeaponId[],
  id: WeaponId,
  allowedIds?: ReadonlySet<WeaponId>,
): WeaponId[] {
  const next = validateLoadout(current, allowedIds);
  if (!VALID_IDS.has(id)) return next;
  if (allowedIds && !allowedIds.has(id)) return next;

  const existingIndex = next.indexOf(id);
  if (existingIndex >= 0) {
    if (next.length <= 1) return next;
    return next.filter((item) => item !== id);
  }

  if (next.length < MAX_LOADOUT_SLOTS) {
    return [...next, id];
  }

  return [...next.slice(0, MAX_LOADOUT_SLOTS - 1), id];
}
