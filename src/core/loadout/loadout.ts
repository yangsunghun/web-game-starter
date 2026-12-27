import type { EraId, WeaponId } from '../../domain/types';
import { ERA_FALLBACK_WEAPONS, getWeaponById, WEAPONS } from '../../domain/weapons';

export const MAX_LOADOUT_SLOTS = 4;

export const DEFAULT_LOADOUT: readonly WeaponId[] = ['rifle', 'smg', 'shotgun', 'bazooka'];

const VALID_IDS = new Set<WeaponId>(WEAPONS.map((w) => w.id));

function isWeaponAllowed(id: WeaponId, allowedIds?: ReadonlySet<WeaponId>, era?: EraId): boolean {
  if (!VALID_IDS.has(id)) return false;
  if (era && getWeaponById(id).era !== era) return false;
  if (allowedIds && !allowedIds.has(id)) return false;
  return true;
}

export function validateLoadout(
  ids: readonly WeaponId[],
  allowedIds?: ReadonlySet<WeaponId>,
  era?: EraId,
): WeaponId[] {
  const unique: WeaponId[] = [];
  for (const id of ids) {
    if (!isWeaponAllowed(id, allowedIds, era) || unique.includes(id)) continue;
    unique.push(id);
    if (unique.length >= MAX_LOADOUT_SLOTS) break;
  }
  if (unique.length > 0) return unique;

  if (allowedIds && allowedIds.size > 0) {
    const fallbackAllowed = Array.from(allowedIds).filter(
      (id) => !era || (VALID_IDS.has(id) && getWeaponById(id).era === era),
    );
    if (fallbackAllowed.length > 0) {
      return fallbackAllowed.slice(0, MAX_LOADOUT_SLOTS);
    }
  }

  if (era) {
    return [...ERA_FALLBACK_WEAPONS[era]];
  }
  return [...DEFAULT_LOADOUT];
}

export function toggleLoadoutWeapon(
  current: readonly WeaponId[],
  id: WeaponId,
  allowedIds?: ReadonlySet<WeaponId>,
  era?: EraId,
): WeaponId[] {
  const next = validateLoadout(current, allowedIds, era);
  if (!isWeaponAllowed(id, allowedIds, era)) return next;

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
