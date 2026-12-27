import type { CoverKind } from '../../domain/types';

export type { CoverKind };

export type CoverStats = {
  maxHp: number;
  destructible: boolean;
  blocksMovement: boolean;
  blocksBullets: boolean;
  blocksFlame: boolean;
  slowsMovement?: boolean;
  explosive: boolean;
  blastRadius: number;
  blastDamage: number;
  regenerates?: boolean;
  regenDelayMs?: number;
  regenPerSec?: number;
  empVulnerable?: boolean;
};

export const COVER_STATS: Record<CoverKind, CoverStats> = {
  sandbag: {
    maxHp: 140,
    destructible: true,
    blocksMovement: true,
    blocksBullets: true,
    blocksFlame: false,
    explosive: false,
    blastRadius: 0,
    blastDamage: 0,
  },
  crate: {
    maxHp: 80,
    destructible: true,
    blocksMovement: true,
    blocksBullets: true,
    blocksFlame: true,
    explosive: false,
    blastRadius: 0,
    blastDamage: 0,
  },
  barrel: {
    maxHp: 45,
    destructible: true,
    blocksMovement: true,
    blocksBullets: true,
    blocksFlame: true,
    explosive: true,
    blastRadius: 155,
    blastDamage: 120,
  },
  wall: {
    maxHp: Number.POSITIVE_INFINITY,
    destructible: false,
    blocksMovement: true,
    blocksBullets: true,
    blocksFlame: true,
    explosive: false,
    blastRadius: 0,
    blastDamage: 0,
  },
  energy_barrier: {
    maxHp: 130,
    destructible: true,
    blocksMovement: true,
    blocksBullets: true,
    blocksFlame: true,
    explosive: false,
    blastRadius: 0,
    blastDamage: 0,
    regenerates: true,
    regenDelayMs: 3500,
    regenPerSec: 26,
    empVulnerable: true,
  },
  wire: {
    maxHp: 55,
    destructible: true,
    blocksMovement: false,
    blocksBullets: false,
    blocksFlame: false,
    slowsMovement: true,
    explosive: false,
    blastRadius: 0,
    blastDamage: 0,
  },
  car: {
    maxHp: 110,
    destructible: true,
    blocksMovement: true,
    blocksBullets: true,
    blocksFlame: true,
    explosive: true,
    blastRadius: 165,
    blastDamage: 140,
  },
  water_block: {
    maxHp: Number.POSITIVE_INFINITY,
    destructible: false,
    blocksMovement: true,
    blocksBullets: false,
    blocksFlame: false,
    explosive: false,
    blastRadius: 0,
    blastDamage: 0,
  },
  hedgehog: {
    maxHp: Number.POSITIVE_INFINITY,
    destructible: false,
    blocksMovement: true,
    blocksBullets: true,
    blocksFlame: false,
    explosive: false,
    blastRadius: 0,
    blastDamage: 0,
  },
  wreck: {
    maxHp: Number.POSITIVE_INFINITY,
    destructible: false,
    blocksMovement: true,
    blocksBullets: true,
    blocksFlame: true,
    explosive: false,
    blastRadius: 0,
    blastDamage: 0,
  },
  reactor: {
    maxHp: Number.POSITIVE_INFINITY,
    destructible: false,
    blocksMovement: true,
    blocksBullets: true,
    blocksFlame: true,
    explosive: false,
    blastRadius: 0,
    blastDamage: 0,
  },
};

export type CoverPlacementInput = {
  kind: CoverKind;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type CoverEntity = {
  id: number;
  kind: CoverKind;
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  timeSinceDamagedMs: number;
  destroyed: boolean;
  exploded: boolean;
  stats: CoverStats;
};

export function createCoverEntity(
  id: number,
  placement: CoverPlacementInput,
  opts?: { indestructible?: boolean },
): CoverEntity {
  const baseStats = COVER_STATS[placement.kind];
  const stats: CoverStats = opts?.indestructible
    ? { ...baseStats, destructible: false, maxHp: Number.POSITIVE_INFINITY }
    : baseStats;
  return {
    id,
    kind: placement.kind,
    x: placement.x,
    y: placement.y,
    width: placement.width,
    height: placement.height,
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    timeSinceDamagedMs: 0,
    destroyed: false,
    exploded: false,
    stats,
  };
}

export type CoverDamageResult = {
  destroyed: boolean;
  triggeredExplosion: boolean;
  damageRatio: number;
  appliedDamage: number;
};

export function damageCover(
  cover: CoverEntity,
  rawDamage: number,
  multiplier = 1,
): CoverDamageResult {
  if (cover.destroyed || !cover.stats.destructible || rawDamage <= 0 || multiplier <= 0) {
    return {
      destroyed: false,
      triggeredExplosion: false,
      damageRatio: cover.stats.destructible ? Math.max(0, 1 - cover.hp / cover.maxHp) : 0,
      appliedDamage: 0,
    };
  }

  const appliedDamage = rawDamage * multiplier;
  cover.hp = Math.max(0, cover.hp - appliedDamage);
  cover.timeSinceDamagedMs = 0;
  const damageRatio = Math.min(1, 1 - cover.hp / cover.maxHp);

  if (cover.hp <= 0) {
    cover.destroyed = true;
    const triggeredExplosion = cover.stats.explosive && !cover.exploded;
    if (triggeredExplosion) cover.exploded = true;
    return {
      destroyed: true,
      triggeredExplosion,
      damageRatio: 1,
      appliedDamage,
    };
  }

  return {
    destroyed: false,
    triggeredExplosion: false,
    damageRatio,
    appliedDamage,
  };
}

export function stepCoverRegen(cover: CoverEntity, dtMs: number): boolean {
  if (cover.destroyed || !cover.stats.regenerates || cover.hp >= cover.maxHp || dtMs <= 0) {
    return false;
  }
  cover.timeSinceDamagedMs += dtMs;
  const delay = cover.stats.regenDelayMs ?? 3000;
  if (cover.timeSinceDamagedMs < delay) return false;
  const prevHp = cover.hp;
  const rate = cover.stats.regenPerSec ?? 20;
  cover.hp = Math.min(cover.maxHp, cover.hp + (rate * dtMs) / 1000);
  return cover.hp > prevHp;
}

export function applyEmpToCover(cover: CoverEntity): boolean {
  if (cover.destroyed || !cover.stats.empVulnerable) return false;
  cover.hp = 0;
  cover.destroyed = true;
  return true;
}
