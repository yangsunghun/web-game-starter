import type { AlertState } from '../core/ai/awareness';
import {
  canPurchaseUpgrade,
  getUpgradeCost,
  type DefenseEconomyState,
} from '../core/modes/defense-economy';
import type { DominationState } from '../core/modes/mode-engine';
import type { WeaponController } from '../core/weapons/weapon-controller';
import type { BattlefieldConfig } from '../domain/maps';
import type { SquadOrder } from '../domain/types';
import type { ThrowableSpec } from '../domain/weapons';
import type { BattleHudState, BattleSlotHud, BattleStartConfig, UpgradeHud } from './types';

export type HudBuildInput = {
  startConfig: BattleStartConfig;
  mapConfig: BattlefieldConfig;
  throwableSpec: ThrowableSpec;
  weaponController: WeaponController;
  economy: DefenseEconomyState;
  dominationState: DominationState | null;
  playerHp: number;
  playerMaxHp: number;
  grenadesLeft: number;
  squadOrder: SquadOrder;
  waveIndex: number;
  enemiesRemaining: number;
  alliesAlive: number;
  kills: number;
  score: number;
  waveBanner: string;
  captureProgress: number;
  captureActive: boolean;
  captureContested: boolean;
  hqHp: number;
  hqMaxHp: number;
  hvtRemaining: number;
  hvtTotal: number;
  extractionActive: boolean;
  stealthAlert: AlertState;
  meleeReady: boolean;
  meleeInRange: boolean;
  meleeCooldownRatio: number;
  grenadeCooldownRatio: number;
  nearbyDropName: string | null;
  hasSquadAllies: boolean;
  survival: BattleHudState['survival'];
};

export function buildUpgradesHud(
  mode: BattleStartConfig['mode'],
  economy: DefenseEconomyState,
  alliesAlive: number,
): UpgradeHud[] {
  if (mode !== 'defense') return [];
  return [
    {
      id: 'reinforce',
      label: '분대 증원',
      cost: getUpgradeCost(economy, 'reinforce'),
      enabled: canPurchaseUpgrade(economy, 'reinforce', alliesAlive),
      detail: `${alliesAlive}/${economy.maxAllies}`,
    },
    {
      id: 'turret',
      label: '거치 기관총',
      cost: getUpgradeCost(economy, 'turret'),
      enabled: canPurchaseUpgrade(economy, 'turret', alliesAlive),
      detail: `${economy.turretsBuilt}/${economy.maxTurrets}`,
    },
    {
      id: 'firepower',
      label: '화력 강화',
      cost: getUpgradeCost(economy, 'firepower'),
      enabled: canPurchaseUpgrade(economy, 'firepower', alliesAlive),
      detail: `Lv.${economy.weaponLevel}/${economy.maxWeaponLevel}`,
    },
    {
      id: 'supply',
      label: '응급 보급',
      cost: getUpgradeCost(economy, 'supply'),
      enabled: canPurchaseUpgrade(economy, 'supply', alliesAlive),
      detail: 'HP+60 / 수리',
    },
  ];
}

export function buildHudState(input: HudBuildInput): BattleHudState {
  const activeIndex = input.weaponController.getActiveIndex();
  const reloadMult = input.weaponController.getModifiers().reloadSpeedMultiplier;
  const slots: BattleSlotHud[] = input.weaponController.getAllStates().map((s, idx) => {
    if (!s.weapon) {
      return {
        slot: idx + 1,
        id: null,
        empty: true,
        name: '맨손',
        shortName: '맨손',
        ammo: 0,
        magSize: 0,
        reserveAmmo: 0,
        maxReserveAmmo: 0,
        reloading: false,
        reloadRatio: 0,
        useHeat: false,
        heatRatio: 0,
        overheated: false,
        chargeRatio: 0,
        active: idx === activeIndex,
      };
    }
    const effectiveReloadMs =
      s.weapon.reloadMs > 0 ? Math.max(250, Math.round(s.weapon.reloadMs / reloadMult)) : 0;
    return {
      slot: idx + 1,
      id: s.weapon.id,
      empty: false,
      name: s.weapon.name,
      shortName: s.weapon.shortName,
      ammo: s.ammo,
      magSize: s.weapon.magSize,
      reserveAmmo: s.reserveAmmo,
      maxReserveAmmo: s.maxReserveAmmo,
      reloading: s.reloadingMs > 0,
      reloadRatio: effectiveReloadMs > 0 ? Math.max(0, 1 - s.reloadingMs / effectiveReloadMs) : 1,
      useHeat: Boolean(s.weapon.useHeat),
      heatRatio: s.weapon.useHeat ? s.heat / (s.weapon.maxHeat ?? 100) : 0,
      overheated: s.overheatedMs > 0,
      chargeRatio: s.weapon.chargeMs ? s.chargeMs / s.weapon.chargeMs : 0,
      active: idx === activeIndex,
    };
  });

  return {
    mode: input.startConfig.mode,
    era: input.startConfig.era,
    throwableId: input.startConfig.throwableId,
    throwableName: input.throwableSpec.name,
    hp: Math.round(input.playerHp),
    maxHp: input.playerMaxHp,
    activeWeaponIndex: activeIndex,
    activeWeapon: slots[activeIndex]!,
    slots,
    grenades: input.grenadesLeft,
    maxGrenades: input.throwableSpec.maxCount,
    squadOrder: input.squadOrder,
    wave: input.waveIndex + 1,
    totalWaves: input.mapConfig.waves.length,
    enemiesRemaining: input.enemiesRemaining,
    alliesAlive: input.alliesAlive,
    kills: input.kills,
    score: input.score,
    waveBanner: input.waveBanner,
    captureProgress: input.captureProgress,
    captureActive: input.captureActive,
    captureContested: input.captureContested,
    hqHp: Math.round(input.hqHp),
    hqMaxHp: input.hqMaxHp,
    gold: input.economy.gold,
    weaponLevel: input.economy.weaponLevel,
    turretsBuilt: input.economy.turretsBuilt,
    maxTurrets: input.economy.maxTurrets,
    upgrades: buildUpgradesHud(input.startConfig.mode, input.economy, input.alliesAlive),
    domination: input.dominationState
      ? {
          allyScore: Math.round(input.dominationState.allyScore),
          enemyScore: Math.round(input.dominationState.enemyScore),
          targetScore: input.dominationState.targetScore,
          points: input.dominationState.points.map((pt) => ({
            id: pt.id,
            label: pt.label,
            owner: pt.owner,
            contested: pt.contested,
          })),
        }
      : null,
    hvtRemaining: input.hvtRemaining,
    hvtTotal: input.hvtTotal,
    extractionActive: input.extractionActive,
    stealthAlert: input.stealthAlert,
    meleeReady: input.meleeReady,
    meleeInRange: input.meleeInRange,
    meleeCooldownRatio: input.meleeCooldownRatio,
    grenadeCooldownRatio: input.grenadeCooldownRatio,
    nearbyDropName: input.nearbyDropName,
    hasSquadAllies: input.hasSquadAllies,
    survival: input.survival,
  };
}
