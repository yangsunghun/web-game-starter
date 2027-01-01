import type { UnitRole } from '../ai/squad-ai';

export type UpgradeId = 'reinforce' | 'turret' | 'firepower' | 'supply';

export type DefenseEconomyState = {
  gold: number;
  weaponLevel: number;
  maxWeaponLevel: number;
  turretsBuilt: number;
  maxTurrets: number;
  maxAllies: number;
};

export const WAVE_CLEAR_BONUS_GOLD = 100;

const KILL_GOLD: Record<UnitRole, number> = {
  rifleman: 35,
  assault: 45,
  sniper: 60,
  heavy: 120,
  mg_gunner: 95,
  katana_rusher: 50,
  flamer: 85,
  grenadier: 75,
  riot_shield: 90,
  laser_sniper: 80,
  drone: 45,
  cyber_blade: 95,
  shield_heavy: 130,
  spider_bot: 35,
  infected: 28,
  infected_runner: 24,
  infected_bloater: 40,
  infected_boss: 120,
};

export function createDefenseEconomy(startGold = 120): DefenseEconomyState {
  return {
    gold: Math.max(0, Math.round(startGold)),
    weaponLevel: 0,
    maxWeaponLevel: 4,
    turretsBuilt: 0,
    maxTurrets: 3,
    maxAllies: 7,
  };
}

export function getKillGold(role: UnitRole): number {
  return KILL_GOLD[role];
}

export function getUpgradeCost(state: DefenseEconomyState, id: UpgradeId): number {
  switch (id) {
    case 'reinforce':
      return 90;
    case 'turret':
      return 130 + state.turretsBuilt * 40;
    case 'firepower':
      return 110 + state.weaponLevel * 60;
    case 'supply':
      return 75;
  }
}

export function canPurchaseUpgrade(
  state: DefenseEconomyState,
  id: UpgradeId,
  aliveAllies: number,
): boolean {
  const cost = getUpgradeCost(state, id);
  if (state.gold < cost) return false;

  switch (id) {
    case 'reinforce':
      return aliveAllies < state.maxAllies;
    case 'turret':
      return state.turretsBuilt < state.maxTurrets;
    case 'firepower':
      return state.weaponLevel < state.maxWeaponLevel;
    case 'supply':
      return true;
  }
}

export function purchaseUpgrade(
  state: DefenseEconomyState,
  id: UpgradeId,
  aliveAllies: number,
): { ok: boolean; next: DefenseEconomyState; cost: number } {
  const cost = getUpgradeCost(state, id);
  if (!canPurchaseUpgrade(state, id, aliveAllies)) {
    return { ok: false, next: state, cost };
  }

  const next: DefenseEconomyState = {
    ...state,
    gold: state.gold - cost,
  };

  if (id === 'turret') {
    next.turretsBuilt += 1;
  } else if (id === 'firepower') {
    next.weaponLevel += 1;
  }

  return { ok: true, next, cost };
}
