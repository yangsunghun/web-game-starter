export const SURVIVAL_AMMO_DROP_CHANCE = 0.64;
export const SURVIVAL_AMMO_PACK_RATIO = 0.26;
export const MAX_AMMO_DROPS = 28;
export const AMMO_PICKUP_RADIUS = 28;

export function shouldDropSurvivalAmmo(rng: () => number = Math.random): boolean {
  return rng() < SURVIVAL_AMMO_DROP_CHANCE;
}
