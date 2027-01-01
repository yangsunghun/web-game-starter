import type Phaser from 'phaser';
import type { SoundEngine } from '../audio/sfx';
import type { AlertState } from '../core/ai/awareness';
import type { NavGrid } from '../core/ai/pathfinding';
import { hasLineOfSight as checkLineOfSight } from '../core/combat/los';
import { validateLoadout } from '../core/loadout/loadout';
import { createDefenseEconomy, type DefenseEconomyState } from '../core/modes/defense-economy';
import { createDominationState, type DominationState } from '../core/modes/mode-engine';
import {
  createEmptyUpgradeStacks,
  SURVIVAL_BASE_MAGNET,
  SURVIVAL_DURATION_MS,
  xpToNextLevel,
} from '../core/modes/vampire-survival';
import { WeaponController } from '../core/weapons/weapon-controller';
import { ERA_THEMES, type EraTheme } from '../domain/eras';
import {
  getMapForStage,
  type BattlefieldConfig,
  type StageDifficulty,
  DEFAULT_STAGE_DIFFICULTY,
} from '../domain/maps';
import { createEmptyRunStats, type BattleRunStats } from '../domain/missions';
import type { SquadOrder } from '../domain/types';
import {
  getThrowableById,
  getWeaponById,
  MELEE_SPEC,
  type ThrowableSpec,
  type WeaponSpec,
} from '../domain/weapons';
import type {
  BattleStartConfig,
  BeamEffect,
  CorpseActor,
  CoverRecord,
  AmmoDrop,
  DroppedWeapon,
  XpGem,
  EnemyTurretActor,
  ExplosionEffect,
  FloatingText,
  Grenade,
  LightningBolt,
  MeleeSlash,
  MuzzleFlash,
  NoiseRing,
  Particle,
  Projectile,
  ShellCasing,
  TurretActor,
  UnitActor,
} from './types';

export type BattleWorldState = {
  startConfig: BattleStartConfig;
  theme: EraTheme;
  throwableSpec: ThrowableSpec;
  mapConfig: BattlefieldConfig;
  difficulty: StageDifficulty;
  weaponController: WeaponController;
  activeWeapons: WeaponSpec[];
  economy: DefenseEconomyState;
  dominationState: DominationState | null;

  coverRecords: CoverRecord[];
  units: UnitActor[];
  corpses: CorpseActor[];
  droppedWeapons: DroppedWeapon[];
  ammoDrops: AmmoDrop[];
  xpGems: XpGem[];
  survival: {
    elapsedMs: number;
    durationMs: number;
    level: number;
    xp: number;
    xpToNext: number;
    spawnTimerMs: number;
    magnetRadius: number;
    regenPerSec: number;
    extraShots: number;
    moveSpeedMult: number;
    stacks: import('../core/modes/vampire-survival').SurvivalUpgradeStacks;
    pendingChoices: import('../core/modes/vampire-survival').SurvivalChoice[] | null;
    nextBossIndex: number;
  } | null;
  turrets: TurretActor[];
  enemyTurrets: EnemyTurretActor[];
  playerUnit?: UnitActor;
  projectiles: Projectile[];
  grenades: Grenade[];
  beams: BeamEffect[];
  lightningBolts: LightningBolt[];
  explosions: ExplosionEffect[];
  particles: Particle[];
  muzzleFlashes: MuzzleFlash[];
  shellCasings: ShellCasing[];
  noiseRings: NoiseRing[];
  meleeSlashes: MeleeSlash[];
  floatingTexts: FloatingText[];
  meleeCooldownMs: number;
  hvtTotal: number;
  alertCount: number;
  runStats: BattleRunStats;
  hqZone?: Phaser.GameObjects.Zone;

  coverDirty: boolean;
  navGrid: NavGrid | null;
  navGridDirty: boolean;
  nextId: number;
  ended: boolean;
  countdownRemainingMs: number;
  lastCountdownInt: number;
  goBannerTimerMs: number;
  spawnFocusTimerMs: number;
  minimapCorner: 'tr' | 'br' | 'bl' | 'hidden';
  squadOrder: SquadOrder;
  grenadesLeft: number;
  grenadeCooldownMs: number;
  waveIndex: number;
  kills: number;
  score: number;
  waveBanner: string;
  waveBannerTimerMs: number;
  waveTransitionTimerMs: number;
  allyReinforceTimerMs: number;
  enemyReinforceTimerMs: number;
  hudEmitTimerMs: number;

  captureProgress: number;
  captureActive: boolean;
  captureContested: boolean;
  extractionActive: boolean;
  hqHp: number;
  hqMaxHp: number;
  hqHitFlashMs: number;

  fireHeld: boolean;
  fireJustPressed: boolean;
  fireJustReleased: boolean;
  grenadeRequested: boolean;
  hasPointerMoved: boolean;
  pointerScreenX: number;
  pointerScreenY: number;
  aimWorldX: number;
  aimWorldY: number;
  camTargetX: number;
  camTargetY: number;
};

export type BattleSystemContext = {
  sound: SoundEngine;
  onAnnounce: (text: string) => void;
  onVictory: () => void;
  onDefeat: () => void;
  emitHud: () => void;
  finishBattle: (victory: boolean) => void;
  triggerExplosion: (
    x: number,
    y: number,
    radius: number,
    maxDamage: number,
    coverMultiplier: number,
    knockback: number,
    fromPlayerOrAlly: boolean,
    damageSource?: 'explosion' | 'barrel' | 'throwable',
  ) => void;
  shakeCamera: (durationMs: number, intensity: number) => void;
  addScorchDecal: (x: number, y: number, radius: number) => void;
  addBloodDecal: (x: number, y: number, color: number, radius: number) => void;
  createUnitZone: (
    x: number,
    y: number,
    radius: number,
  ) => { zone: Phaser.GameObjects.Zone; body: Phaser.Physics.Arcade.Body };
  removeUnitZone: (zone: Phaser.GameObjects.Zone) => void;
  removeCoverZone: (zone: Phaser.GameObjects.Zone) => void;
  delayCall: (delayMs: number, callback: () => void) => void;
  getTimeNowMs: () => number;
};

export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function createWorldState(config: BattleStartConfig): BattleWorldState {
  const theme = ERA_THEMES[config.era];
  const throwableSpec = getThrowableById(config.throwableId);
  const mapConfig = getMapForStage(config.stageId, config.mode, config.era);
  const difficulty = mapConfig.difficulty ?? DEFAULT_STAGE_DIFFICULTY;
  const validatedIds = validateLoadout(config.weaponIds);
  const activeWeapons = validatedIds.map(getWeaponById);
  const weaponController = new WeaponController(activeWeapons);
  const economy = createDefenseEconomy(120);
  const dominationState = mapConfig.dominationPoints
    ? createDominationState(mapConfig.dominationPoints, 300)
    : null;

  const waveBanner =
    mapConfig.objectiveHint ??
    (config.mode === 'stealth'
      ? 'SPEC-OPS: 엄폐물로 사선을 차단하고 HVT를 제거하세요'
      : config.mode === 'defense'
        ? `WAVE 1 / ${mapConfig.waves.length}: 본부 방어 시작`
        : config.mode === 'domination'
          ? 'A, B, C 거점을 점령해 300점을 선취하세요'
          : config.mode === 'survival'
            ? '5분 동안 자동 사격으로 감염 무리를 막고 살아남으세요'
            : 'WAVE 1: 동쪽 방어선 돌파');

  const { width, height, playerSpawn } = mapConfig;
  const camTargetX = mapConfig.fixedCamera ? width / 2 : playerSpawn.x;
  const camTargetY = mapConfig.fixedCamera ? height / 2 : playerSpawn.y;

  return {
    startConfig: config,
    theme,
    throwableSpec,
    mapConfig,
    difficulty,
    weaponController,
    activeWeapons,
    economy,
    dominationState,

    coverRecords: [],
    units: [],
    corpses: [],
    droppedWeapons: [],
    ammoDrops: [],
    xpGems: [],
    survival:
      config.mode === 'survival'
        ? {
            elapsedMs: 0,
            durationMs: SURVIVAL_DURATION_MS,
            level: 1,
            xp: 0,
            xpToNext: xpToNextLevel(1),
            spawnTimerMs: 900,
            magnetRadius: SURVIVAL_BASE_MAGNET,
            regenPerSec: 0,
            extraShots: 0,
            moveSpeedMult: 1,
            stacks: createEmptyUpgradeStacks(),
            pendingChoices: null,
            nextBossIndex: 0,
          }
        : null,
    turrets: [],
    enemyTurrets: [],
    playerUnit: undefined,
    projectiles: [],
    grenades: [],
    beams: [],
    lightningBolts: [],
    explosions: [],
    particles: [],
    muzzleFlashes: [],
    shellCasings: [],
    noiseRings: [],
    meleeSlashes: [],
    floatingTexts: [],
    meleeCooldownMs: 0,
    hvtTotal: 0,
    alertCount: 0,
    runStats: createEmptyRunStats(),
    hqZone: undefined,

    coverDirty: true,
    navGrid: null,
    navGridDirty: true,
    nextId: 1,
    ended: false,
    countdownRemainingMs: 1350,
    lastCountdownInt: 3,
    goBannerTimerMs: 0,
    spawnFocusTimerMs: 1800,
    minimapCorner: 'tr',
    squadOrder: mapConfig.theater === 'beach' ? 'charge' : 'follow',
    grenadesLeft: throwableSpec.startCount,
    grenadeCooldownMs: 0,
    waveIndex: 0,
    kills: 0,
    score: 0,
    waveBanner,
    waveBannerTimerMs: 2800,
    waveTransitionTimerMs: 0,
    allyReinforceTimerMs: 7000,
    enemyReinforceTimerMs: 6500,
    hudEmitTimerMs: 0,

    captureProgress: 0,
    captureActive: false,
    captureContested: false,
    extractionActive: false,
    hqHp: mapConfig.hq?.maxHp ?? 0,
    hqMaxHp: mapConfig.hq?.maxHp ?? 0,
    hqHitFlashMs: 0,

    fireHeld: false,
    fireJustPressed: false,
    fireJustReleased: false,
    grenadeRequested: false,
    hasPointerMoved: false,
    pointerScreenX: 0,
    pointerScreenY: 0,
    aimWorldX: Math.min(width - 40, playerSpawn.x + 180),
    aimWorldY: playerSpawn.y,
    camTargetX,
    camTargetY,
  };
}

export function countAlive(world: BattleWorldState, team: 'ally' | 'enemy'): number {
  let total = 0;
  for (const unit of world.units) {
    if (unit.alive && unit.team === team) total += 1;
  }
  return total;
}

export function countAliveHvts(world: BattleWorldState): number {
  let total = 0;
  for (const unit of world.units) {
    if (unit.alive && unit.team === 'enemy' && unit.hvt) total += 1;
  }
  return total;
}

export function getHighestAlertState(world: BattleWorldState): AlertState {
  let highest: AlertState = 'unaware';
  for (const unit of world.units) {
    if (!unit.alive || unit.team !== 'enemy') continue;
    if (unit.awareness.state === 'alert') return 'alert';
    if (unit.awareness.state === 'suspicious') highest = 'suspicious';
  }
  return highest;
}

export function worldHasLineOfSight(
  world: BattleWorldState,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): boolean {
  return checkLineOfSight(
    world.coverRecords.map((r) => ({
      x: r.entity.x,
      y: r.entity.y,
      width: r.entity.width,
      height: r.entity.height,
      blocksBullets: r.entity.stats.blocksBullets,
      destroyed: r.entity.destroyed,
    })),
    x1,
    y1,
    x2,
    y2,
  );
}

export function isInBarbedWire(world: BattleWorldState, x: number, y: number): boolean {
  for (const record of world.coverRecords) {
    const c = record.entity;
    if (c.destroyed || !c.stats.slowsMovement) continue;
    if (
      x >= c.x - c.width / 2 &&
      x <= c.x + c.width / 2 &&
      y >= c.y - c.height / 2 &&
      y <= c.y + c.height / 2
    ) {
      return true;
    }
  }
  return false;
}

export function findClosestMeleeTarget(world: BattleWorldState): UnitActor | null {
  const player = world.playerUnit;
  if (!player || !player.alive) return null;
  let best: UnitActor | null = null;
  let bestDist: number = MELEE_SPEC.range;
  for (const unit of world.units) {
    if (!unit.alive || unit.team !== 'enemy') continue;
    const d = Math.hypot(unit.zone.x - player.zone.x, unit.zone.y - player.zone.y);
    if (d <= bestDist + unit.radius) {
      bestDist = d;
      best = unit;
    }
  }
  return best;
}
