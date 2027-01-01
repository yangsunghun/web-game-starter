import type { SquadOrder, UnitRole } from '../../domain/types';

export type { SquadOrder, UnitRole };

export type RoleStats = {
  maxHp: number;
  speed: number;
  preferredRange: number;
  fireIntervalMs: number;
  bulletSpeed: number;
  damage: number;
  spreadDeg: number;
  color: number;
  burstCount?: number;
  burstCooldownMs?: number;
  holdFortress?: boolean;
  blastRadius?: number;
  melee?: boolean;
  meleeRange?: number;
  zigzagAmp?: number;
  dashCooldownMs?: number;
  dashDurationMs?: number;
  dashSpeedMult?: number;
  cloaked?: boolean;
  kamikaze?: boolean;
  flying?: boolean;
  frontalShieldArcRad?: number;
  personalShieldMax?: number;
  personalShieldRegenDelayMs?: number;
  personalShieldRegenPerSec?: number;
  telegraphMs?: number;
  explodesOnDeath?: { radius: number; damage: number };
  projectileKind?: 'bullet' | 'flame' | 'rocket' | 'arc_grenade';
  burnDps?: number;
  burnDurationMs?: number;
};

export const ROLE_STATS: Record<UnitRole, RoleStats> = {
  rifleman: {
    maxHp: 68,
    speed: 94,
    preferredRange: 300,
    fireIntervalMs: 820,
    bulletSpeed: 430,
    damage: 11,
    spreadDeg: 5,
    color: 0xc2b280,
  },
  assault: {
    maxHp: 82,
    speed: 108,
    preferredRange: 195,
    fireIntervalMs: 360,
    bulletSpeed: 405,
    damage: 7,
    spreadDeg: 10,
    color: 0xd99b52,
  },
  sniper: {
    maxHp: 56,
    speed: 86,
    preferredRange: 470,
    fireIntervalMs: 1650,
    bulletSpeed: 590,
    damage: 24,
    spreadDeg: 1.8,
    color: 0x8ea4a8,
  },
  heavy: {
    maxHp: 210,
    speed: 72,
    preferredRange: 350,
    fireIntervalMs: 2200,
    bulletSpeed: 245,
    damage: 34,
    spreadDeg: 4,
    color: 0xd95f43,
    blastRadius: 88,
  },
  mg_gunner: {
    maxHp: 115,
    speed: 62,
    preferredRange: 460,
    fireIntervalMs: 90,
    burstCount: 10,
    burstCooldownMs: 950,
    holdFortress: true,
    bulletSpeed: 540,
    damage: 6,
    spreadDeg: 7.0,
    color: 0xffc857,
  },
  katana_rusher: {
    maxHp: 66,
    speed: 146,
    preferredRange: 34,
    fireIntervalMs: 680,
    bulletSpeed: 0,
    damage: 28,
    spreadDeg: 0,
    color: 0xe65245,
    melee: true,
    meleeRange: 34,
    zigzagAmp: 0.42,
    dashCooldownMs: 2600,
    dashDurationMs: 520,
    dashSpeedMult: 1.55,
  },
  flamer: {
    maxHp: 135,
    speed: 82,
    preferredRange: 135,
    fireIntervalMs: 115,
    bulletSpeed: 290,
    damage: 7,
    spreadDeg: 11,
    color: 0xff7b29,
    projectileKind: 'flame',
    burnDps: 15,
    burnDurationMs: 2400,
    explodesOnDeath: { radius: 92, damage: 52 },
  },
  grenadier: {
    maxHp: 90,
    speed: 88,
    preferredRange: 340,
    fireIntervalMs: 2500,
    bulletSpeed: 265,
    damage: 30,
    spreadDeg: 5,
    color: 0xd98a3c,
    blastRadius: 74,
    projectileKind: 'arc_grenade',
  },
  riot_shield: {
    maxHp: 120,
    speed: 74,
    preferredRange: 115,
    fireIntervalMs: 680,
    bulletSpeed: 410,
    damage: 10,
    spreadDeg: 6,
    color: 0x5c7c99,
    frontalShieldArcRad: (Math.PI * 2) / 3,
  },
  laser_sniper: {
    maxHp: 62,
    speed: 82,
    preferredRange: 510,
    fireIntervalMs: 2300,
    bulletSpeed: 760,
    damage: 34,
    spreadDeg: 0.8,
    color: 0xff3b3b,
    telegraphMs: 900,
  },
  drone: {
    maxHp: 44,
    speed: 156,
    preferredRange: 36,
    fireIntervalMs: 900,
    bulletSpeed: 0,
    damage: 42,
    spreadDeg: 0,
    color: 0xff5a4a,
    kamikaze: true,
    flying: true,
    explodesOnDeath: { radius: 80, damage: 42 },
  },
  cyber_blade: {
    maxHp: 92,
    speed: 158,
    preferredRange: 38,
    fireIntervalMs: 620,
    bulletSpeed: 0,
    damage: 34,
    spreadDeg: 0,
    color: 0xd94dff,
    melee: true,
    meleeRange: 38,
    cloaked: true,
    zigzagAmp: 0.3,
    dashCooldownMs: 2200,
    dashDurationMs: 420,
    dashSpeedMult: 1.8,
  },
  shield_heavy: {
    maxHp: 175,
    speed: 76,
    preferredRange: 310,
    fireIntervalMs: 320,
    bulletSpeed: 490,
    damage: 11,
    spreadDeg: 6,
    color: 0x62f2ff,
    personalShieldMax: 95,
    personalShieldRegenDelayMs: 3200,
    personalShieldRegenPerSec: 24,
  },
  spider_bot: {
    maxHp: 34,
    speed: 162,
    preferredRange: 32,
    fireIntervalMs: 800,
    bulletSpeed: 0,
    damage: 34,
    spreadDeg: 0,
    color: 0xff9233,
    kamikaze: true,
    zigzagAmp: 0.25,
    explodesOnDeath: { radius: 68, damage: 34 },
  },
  infected: {
    maxHp: 46,
    speed: 138,
    preferredRange: 28,
    fireIntervalMs: 740,
    bulletSpeed: 0,
    damage: 18,
    spreadDeg: 0,
    color: 0x7dba4a,
    melee: true,
    meleeRange: 30,
    zigzagAmp: 0.55,
  },
  infected_runner: {
    maxHp: 28,
    speed: 188,
    preferredRange: 26,
    fireIntervalMs: 620,
    bulletSpeed: 0,
    damage: 14,
    spreadDeg: 0,
    color: 0x9ad15a,
    melee: true,
    meleeRange: 28,
    zigzagAmp: 0.7,
  },
  infected_bloater: {
    maxHp: 128,
    speed: 74,
    preferredRange: 32,
    fireIntervalMs: 900,
    bulletSpeed: 0,
    damage: 22,
    spreadDeg: 0,
    color: 0x6a8f4a,
    melee: true,
    meleeRange: 34,
    zigzagAmp: 0.2,
    explodesOnDeath: { radius: 78, damage: 28 },
  },
  infected_boss: {
    maxHp: 460,
    speed: 82,
    preferredRange: 40,
    fireIntervalMs: 820,
    bulletSpeed: 0,
    damage: 30,
    spreadDeg: 0,
    color: 0xb84a3a,
    melee: true,
    meleeRange: 42,
    zigzagAmp: 0.12,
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
  holdPosition?: boolean;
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
  formationTarget?: { x: number; y: number };
  resolveSteerTarget?: (
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
  ) => { x: number; y: number };
};

export type AIDecision = {
  moveX: number;
  moveY: number;
  aimAngle: number;
  shouldFire: boolean;
};

function clampSteering(x: number, y: number, deadzone = 0.12): { x: number; y: number } {
  const len = Math.hypot(x, y);
  if (len < deadzone) return { x: 0, y: 0 };
  if (len > 1) return { x: x / len, y: y / len };
  return { x, y };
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
      if (weight >= 0.14) {
        sepX += (dx / d) * weight * 1.4;
        sepY += (dy / d) * weight * 1.4;
      }
    }
  }

  const steerPoint = (toX: number, toY: number): { x: number; y: number } =>
    ctx.resolveSteerTarget ? ctx.resolveSteerTarget(unit.x, unit.y, toX, toY) : { x: toX, y: toY };

  let desireX = 0;
  let desireY = 0;
  let aimAngle = unit.facing;
  let shouldFire = false;

  if (bestTarget) {
    aimAngle = Math.atan2(bestTarget.y - unit.y, bestTarget.x - unit.x);
    if (stats.melee || stats.kamikaze) {
      shouldFire = bestHasLos && bestDist <= (stats.meleeRange ?? 36) + 20;
    } else if (stats.projectileKind === 'arc_grenade') {
      shouldFire = bestDist >= 110 && bestDist <= stats.preferredRange + 160;
    } else {
      const maxFireRange =
        unit.role === 'mg_gunner' ? 540 : Math.min(stats.preferredRange + 120, 520);
      shouldFire = bestHasLos && bestDist <= maxFireRange;
    }
  }

  if (unit.team === 'ally') {
    if (ctx.order === 'follow') {
      const pdx = unit.x - ctx.player.x;
      const pdy = unit.y - ctx.player.y;
      const distToPlayer = Math.hypot(pdx, pdy);

      if (ctx.formationTarget) {
        const fx = ctx.formationTarget.x - unit.x;
        const fy = ctx.formationTarget.y - unit.y;
        const distToForm = Math.hypot(fx, fy);
        if (distToForm > 22) {
          const wp = steerPoint(ctx.formationTarget.x, ctx.formationTarget.y);
          const wx = wp.x - unit.x;
          const wy = wp.y - unit.y;
          const wDist = Math.hypot(wx, wy);
          if (wDist > 0.01) {
            const ramp = distToForm >= 76 ? 1 : (distToForm - 22) / 54;
            desireX = (wx / wDist) * ramp;
            desireY = (wy / wDist) * ramp;
          }
        }
        // Keep a comfortable buffer around the player so squads never stack onto the leader.
        if (distToPlayer > 0.01 && distToPlayer < 46) {
          const push = ((46 - distToPlayer) / 46) * 1.1;
          sepX += (pdx / distToPlayer) * push;
          sepY += (pdy / distToPlayer) * push;
        }
      } else if (distToPlayer > 88) {
        const wp = steerPoint(ctx.player.x, ctx.player.y);
        const wx = wp.x - unit.x;
        const wy = wp.y - unit.y;
        const wDist = Math.hypot(wx, wy);
        if (wDist > 0.01) {
          const ramp = distToPlayer >= 118 ? 1 : (distToPlayer - 88) / 30;
          desireX = (wx / wDist) * ramp;
          desireY = (wy / wDist) * ramp;
        }
      } else if (bestTarget && !bestHasLos && distToPlayer > 72) {
        const wp = steerPoint(bestTarget.x, bestTarget.y);
        const wx = wp.x - unit.x;
        const wy = wp.y - unit.y;
        const wDist = Math.hypot(wx, wy);
        if (wDist > 0.01) {
          desireX = wx / wDist;
          desireY = wy / wDist;
        }
      } else if (bestTarget && bestDist < stats.preferredRange * 0.45 && unit.role === 'sniper') {
        desireX = -(bestTarget.x - unit.x) / bestDist;
        desireY = -(bestTarget.y - unit.y) / bestDist;
      }
    } else if (ctx.order === 'hold') {
      const dx = unit.holdX - unit.x;
      const dy = unit.holdY - unit.y;
      const distToHold = Math.hypot(dx, dy);
      if (distToHold > 34) {
        const wp = steerPoint(unit.holdX, unit.holdY);
        const wx = wp.x - unit.x;
        const wy = wp.y - unit.y;
        const wDist = Math.hypot(wx, wy);
        if (wDist > 0.01) {
          const ramp = distToHold >= 72 ? 1 : (distToHold - 34) / 38;
          desireX = (wx / wDist) * ramp;
          desireY = (wy / wDist) * ramp;
        }
      }
    } else if (bestTarget) {
      // charge order: push aggressively toward nearest enemy using navigation waypoints
      const pushDist = Math.max(85, stats.preferredRange * 0.65);
      if (!bestHasLos || bestDist > pushDist) {
        const wp = steerPoint(bestTarget.x, bestTarget.y);
        const wx = wp.x - unit.x;
        const wy = wp.y - unit.y;
        const wDist = Math.hypot(wx, wy);
        if (wDist > 0.01) {
          desireX = wx / wDist;
          desireY = wy / wDist;
        }
      }
    }
  } else if (bestTarget) {
    // Enemy tactical movement
    if (stats.melee) {
      const wp = steerPoint(bestTarget.x, bestTarget.y);
      const isDirect = Math.hypot(wp.x - bestTarget.x, wp.y - bestTarget.y) < 12;
      const wx = wp.x - unit.x;
      const wy = wp.y - unit.y;
      const wDist = Math.hypot(wx, wy);
      const nx = wDist > 0.01 ? wx / wDist : Math.cos(unit.facing);
      const ny = wDist > 0.01 ? wy / wDist : Math.sin(unit.facing);
      const stopDist = Math.max(24, unit.radius + 14);
      if (isDirect && bestDist <= stopDist) {
        if (bestDist < stopDist * 0.78) {
          desireX = -nx * 0.65;
          desireY = -ny * 0.65;
        } else {
          desireX = 0;
          desireY = 0;
        }
      } else {
        const amp = isDirect && bestDist > 65 ? (stats.zigzagAmp ?? 0) : 0;
        const wave =
          amp > 0
            ? Math.sin((unit.x + unit.y) * 0.02 + unit.id) * (unit.id % 2 === 0 ? 1 : -1) * amp
            : 0;
        desireX = nx - ny * wave;
        desireY = ny + nx * wave;
      }
    } else if (stats.kamikaze) {
      const wp = steerPoint(bestTarget.x, bestTarget.y);
      const isDirect = Math.hypot(wp.x - bestTarget.x, wp.y - bestTarget.y) < 12;
      const wx = wp.x - unit.x;
      const wy = wp.y - unit.y;
      const wDist = Math.hypot(wx, wy);
      const nx = wDist > 0.01 ? wx / wDist : Math.cos(unit.facing);
      const ny = wDist > 0.01 ? wy / wDist : Math.sin(unit.facing);
      const amp = isDirect && bestDist > 65 ? (stats.zigzagAmp ?? 0) : 0;
      const wave =
        amp > 0
          ? Math.sin((unit.x + unit.y) * 0.02 + unit.id) * (unit.id % 2 === 0 ? 1 : -1) * amp
          : 0;
      desireX = nx - ny * wave;
      desireY = ny + nx * wave;
    } else if (stats.frontalShieldArcRad) {
      // Riot shield units advance steadily while keeping shield oriented forward.
      if (!bestHasLos || bestDist > stats.preferredRange) {
        const wp = steerPoint(bestTarget.x, bestTarget.y);
        const wx = wp.x - unit.x;
        const wy = wp.y - unit.y;
        const wDist = Math.hypot(wx, wy);
        if (wDist > 0.01) {
          desireX = wx / wDist;
          desireY = wy / wDist;
        }
      }
    } else if (stats.holdFortress || unit.holdPosition) {
      const dx = unit.holdX - unit.x;
      const dy = unit.holdY - unit.y;
      const distToHold = Math.hypot(dx, dy);
      if (distToHold > 28) {
        const wp = steerPoint(unit.holdX, unit.holdY);
        const wx = wp.x - unit.x;
        const wy = wp.y - unit.y;
        const wDist = Math.hypot(wx, wy);
        if (wDist > 0.01) {
          desireX = wx / wDist;
          desireY = wy / wDist;
        }
      } else {
        desireX = 0;
        desireY = 0;
      }
    } else if (!bestHasLos || bestDist > stats.preferredRange * 1.1) {
      const wp = steerPoint(bestTarget.x, bestTarget.y);
      const wx = wp.x - unit.x;
      const wy = wp.y - unit.y;
      const wDist = Math.hypot(wx, wy);
      if (wDist > 0.01) {
        desireX = wx / wDist;
        desireY = wy / wDist;
      }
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

  const combined = clampSteering(desireX + sepX, desireY + sepY);
  return {
    moveX: combined.x,
    moveY: combined.y,
    aimAngle,
    shouldFire,
  };
}
