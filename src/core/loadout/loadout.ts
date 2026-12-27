import type { WeaponId } from '../../domain/types';
import { WEAPONS } from '../../domain/weapons';

export const MAX_LOADOUT_SLOTS = 4;

export const DEFAULT_LOADOUT: readonly WeaponId[] = ['rifle', 'smg', 'shotgun', 'bazooka'];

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
