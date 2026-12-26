export type SquadOrder = 'follow' | 'charge' | 'hold';
export type UnitRole = 'rifleman' | 'assault' | 'sniper' | 'heavy';

export type RoleStats = {
  maxHp: number;
  speed: number;
  preferredRange: number;
  fireIntervalMs: number;
  bulletSpeed: number;
  damage: number;
  spreadDeg: number;
  color: number;
  blastRadius?: number;
};

export const ROLE_STATS: Record<UnitRole, RoleStats> = {
  rifleman: {
    maxHp: 68,
    speed: 128,
    preferredRange: 300,
    fireIntervalMs: 820,
    bulletSpeed: 640,
    damage: 11,
    spreadDeg: 5,
    color: 0xc2b280,
  },
  assault: {
    maxHp: 82,
    speed: 150,
    preferredRange: 195,
    fireIntervalMs: 360,
    bulletSpeed: 600,
    damage: 7,
    spreadDeg: 10,
    color: 0xd99b52,
  },
  sniper: {
    maxHp: 56,
    speed: 118,
    preferredRange: 470,
    fireIntervalMs: 1650,
    bulletSpeed: 880,
    damage: 24,
    spreadDeg: 1.8,
    color: 0x8ea4a8,
  },
  heavy: {
    maxHp: 210,
    speed: 96,
    preferredRange: 350,
    fireIntervalMs: 2200,
    bulletSpeed: 340,
    damage: 34,
    spreadDeg: 4,
    color: 0xd95f43,
    blastRadius: 88,
  },
};

export type AIUnitView = {
  id: number;
  team: 'ally' | 'enemy';
  role: UnitRole;
  x: number;
  y: number;
  radius: number;
  facing: number;
  holdX: number;
  holdY: number;
};

export type AITargetView = {
  id: number;
  x: number;
  y: number;
};

export type AIContext = {
  player: { x: number; y: number };
  order: SquadOrder;
  enemies: readonly AITargetView[];
  allies: readonly AITargetView[];
  hasLineOfSight: (x1: number, y1: number, x2: number, y2: number) => boolean;
};

export type AIDecision = {
  moveX: number;
  moveY: number;
  aimAngle: number;
  shouldFire: boolean;
};

function normalize(x: number, y: number): { x: number; y: number } {
  const len = Math.hypot(x, y);
  if (len < 0.0001) return { x: 0, y: 0 };
  return { x: x / len, y: y / len };
}

export function computeUnitDecision(unit: AIUnitView, ctx: AIContext): AIDecision {
  const stats = ROLE_STATS[unit.role];
  const candidates = ctx.enemies;

  let bestTarget: AITargetView | null = null;
  let bestScore = Number.POSITIVE_INFINITY;
  let bestDist = Number.POSITIVE_INFINITY;
  let bestHasLos = false;

  for (const target of candidates) {
    const dist = Math.hypot(target.x - unit.x, target.y - unit.y);
    const los = ctx.hasLineOfSight(unit.x, unit.y, target.x, target.y);
    // Prefer visible targets strongly over obstructed targets.
    const score = los ? dist : dist + 420;
    if (score < bestScore) {
      bestScore = score;
      bestTarget = target;
      bestDist = dist;
      bestHasLos = los;
    }
  }

  // Soft separation from nearby teammates to avoid stacking.
  let sepX = 0;
  let sepY = 0;
  const minSep = Math.max(46, unit.radius * 3.1);
  for (const mate of ctx.allies) {
    if (mate.id === unit.id) continue;
    const dx = unit.x - mate.x;
    const dy = unit.y - mate.y;
    const d = Math.hypot(dx, dy);
    if (d > 0.01 && d < minSep) {
      const weight = (minSep - d) / minSep;
      sepX += (dx / d) * weight * 1.4;
      sepY += (dy / d) * weight * 1.4;
    }
  }

  let desireX = 0;
  let desireY = 0;
  let aimAngle = unit.facing;
  let shouldFire = false;

  if (bestTarget) {
    aimAngle = Math.atan2(bestTarget.y - unit.y, bestTarget.x - unit.x);
    const maxFireRange = stats.preferredRange + 220;
    shouldFire = bestHasLos && bestDist <= maxFireRange;
  }

  if (unit.team === 'ally') {
    if (ctx.order === 'follow') {
      const dx = ctx.player.x - unit.x;
      const dy = ctx.player.y - unit.y;
      const distToPlayer = Math.hypot(dx, dy);
      if (distToPlayer > 118) {
        desireX = dx / distToPlayer;
        desireY = dy / distToPlayer;
      } else if (bestTarget && !bestHasLos && distToPlayer > 72) {
        desireX = (bestTarget.x - unit.x) / bestDist;
        desireY = (bestTarget.y - unit.y) / bestDist;
      } else if (bestTarget && bestDist < stats.preferredRange * 0.45 && unit.role === 'sniper') {
        desireX = -(bestTarget.x - unit.x) / bestDist;
        desireY = -(bestTarget.y - unit.y) / bestDist;
      }
    } else if (ctx.order === 'hold') {
      const dx = unit.holdX - unit.x;
      const dy = unit.holdY - unit.y;
      const distToHold = Math.hypot(dx, dy);
      if (distToHold > 34) {
        desireX = dx / distToHold;
        desireY = dy / distToHold;
      }
    } else if (bestTarget) {
      // charge order: push aggressively toward nearest enemy
      const pushDist = Math.max(85, stats.preferredRange * 0.65);
      if (!bestHasLos || bestDist > pushDist) {
        desireX = (bestTarget.x - unit.x) / bestDist;
        desireY = (bestTarget.y - unit.y) / bestDist;
      }
    }
  } else if (bestTarget) {
    // Enemy tactical movement
    if (!bestHasLos || bestDist > stats.preferredRange * 1.1) {
      desireX = (bestTarget.x - unit.x) / bestDist;
      desireY = (bestTarget.y - unit.y) / bestDist;
    } else if (bestDist < stats.preferredRange * 0.55) {
      desireX = -(bestTarget.x - unit.x) / bestDist;
      desireY = -(bestTarget.y - unit.y) / bestDist;
    } else {
      // Strafe laterally while maintaining preferred engagement range.
      const sign = unit.id % 2 === 0 ? 1 : -1;
      desireX = (-(bestTarget.y - unit.y) / bestDist) * 0.55 * sign;
      desireY = ((bestTarget.x - unit.x) / bestDist) * 0.55 * sign;
    }
  }

  const combined = normalize(desireX + sepX, desireY + sepY);
  return {
    moveX: combined.x,
    moveY: combined.y,
    aimAngle,
    shouldFire,
  };
}
