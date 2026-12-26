export type CoverKind = 'sandbag' | 'crate' | 'barrel' | 'wall';

export type CoverStats = {
  maxHp: number;
  destructible: boolean;
  blocksMovement: boolean;
  blocksBullets: boolean;
  blocksFlame: boolean;
  explosive: boolean;
  blastRadius: number;
  blastDamage: number;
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
  destroyed: boolean;
  exploded: boolean;
  stats: CoverStats;
};

export function createCoverEntity(id: number, placement: CoverPlacementInput): CoverEntity {
  const stats = COVER_STATS[placement.kind];
  return {
    id,
    kind: placement.kind,
    x: placement.x,
    y: placement.y,
    width: placement.width,
    height: placement.height,
    hp: stats.maxHp,
    maxHp: stats.maxHp,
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
