import {
  createAwarenessState,
  DEFAULT_AWARENESS_CONFIG,
  getRoleDetectRange,
  stepUnitAwareness,
  type AlertState,
} from '../../core/ai/awareness';
import {
  ENEMY_FIRE_FACING_TOLERANCE_RAD,
  isFacingToward,
  rotateToward,
  turnRateForRole,
} from '../../core/ai/facing';
import {
  buildNavGrid,
  findNextWaypoint,
  hasWalkableLine,
  snapWorldToWalkable,
  type NavGrid,
  type NavObstacleRect,
} from '../../core/ai/pathfinding';
import {
  computeUnitDecision,
  ROLE_STATS,
  type AITargetView,
  type UnitRole,
} from '../../core/ai/squad-ai';
import { stepBurn, stepPersonalShield } from '../../core/combat/damage';
import { purchaseUpgrade, type UpgradeId } from '../../core/modes/defense-economy';
import type { PointOwner } from '../../core/modes/mode-engine';
import type { UnitSpawn } from '../../domain/maps';
import type { WeaponId } from '../../domain/weapons';
import type { UnitActor } from '../types';
import {
  clamp,
  countAlive,
  isInBarbedWire,
  lerp,
  worldHasLineOfSight,
  type BattleSystemContext,
  type BattleWorldState,
} from '../world-state';
import { spawnSparks } from './fx-system';
import { applyHqDamage } from './throwable-system';
import { applyUnitDamage } from './unit-combat-system';

export function getBarricadeBreachSpec(role: UnitRole): { damage: number; intervalMs: number } {
  if (role === 'heavy' || role === 'shield_heavy') return { damage: 30, intervalMs: 1250 };
  if (role === 'infected_boss') return { damage: 28, intervalMs: 820 };
  if (role === 'infected_bloater') return { damage: 20, intervalMs: 900 };
  if (
    role === 'katana_rusher' ||
    role === 'cyber_blade' ||
    role === 'infected' ||
    role === 'infected_runner'
  ) {
    return { damage: 16, intervalMs: 740 };
  }
  if (role === 'riot_shield') return { damage: 18, intervalMs: 1050 };
  if (role === 'assault') return { damage: 14, intervalMs: 880 };
  if (role === 'sniper' || role === 'laser_sniper') return { damage: 10, intervalMs: 1100 };
  if (role === 'drone' || role === 'spider_bot') return { damage: 45, intervalMs: 600 };
  return { damage: 13, intervalMs: 960 };
}

function turnEnemyFacing(unit: UnitActor, targetAngle: number, dtMs: number): void {
  unit.facing = rotateToward(
    unit.facing,
    targetAngle,
    turnRateForRole(ROLE_STATS[unit.role].flying) * (Math.max(0, dtMs) / 1000),
  );
}

function enemyCanAttackTarget(unit: UnitActor, target: { x: number; y: number } | null): boolean {
  if (unit.team !== 'enemy' || !target) return true;
  return isFacingToward(
    unit.facing,
    Math.atan2(target.y - unit.zone.y, target.x - unit.zone.x),
    ENEMY_FIRE_FACING_TOLERANCE_RAD,
  );
}

export function resolveUnitWeapon(
  world: BattleWorldState,
  team: 'ally' | 'enemy',
  role: UnitRole,
): WeaponId {
  const era = world.startConfig.era;
  if (role === 'mg_gunner') return 'mg42';
  if (role === 'grenadier') return 'grenade_launcher';
  if (role === 'laser_sniper') return 'dmr';
  if (role === 'shield_heavy') return 'plasma_rifle';
  if (role === 'riot_shield') return 'silenced_pistol';

  if (team === 'enemy') {
    if (era === 'ww2') {
      if (role === 'heavy') return 'panzerschreck';
      if (role === 'flamer') return 'flammenwerfer';
      if (role === 'sniper') return 'kar98k_sniper';
      if (role === 'assault') return 'mp40';
      return 'kar98k';
    }
    if (era === 'modern') {
      if (role === 'heavy') return 'rpg7';
      if (role === 'flamer') return 'flamethrower';
      if (role === 'sniper') return 'dmr';
      return 'ak74m';
    }
    if (role === 'heavy') return 'smart_launcher';
    if (role === 'flamer') return 'flamethrower';
    if (role === 'sniper') return 'dmr';
    return 'plasma_rifle';
  }

  if (role === 'heavy') {
    return era === 'future' ? 'smart_launcher' : era === 'modern' ? 'grenade_launcher' : 'bazooka';
  }
  if (role === 'flamer') return 'flamethrower';
  if (role === 'sniper') return era === 'ww2' ? 'sniper' : 'dmr';
  if (role === 'assault') {
    return era === 'future' ? 'plasma_rifle' : era === 'modern' ? 'assault_rifle' : 'smg';
  }
  return era === 'future' ? 'plasma_rifle' : era === 'modern' ? 'assault_rifle' : 'rifle';
}

export type AllyCombatTuning = {
  hpMult: number;
  damageMult: number;
  fireIntervalMult: number;
  extraSpreadDeg: number;
};

export function getAllyCombatTuning(
  team: 'ally' | 'enemy',
  isPlayer: boolean,
  theater: string,
): AllyCombatTuning {
  if (team === 'ally' && !isPlayer && theater === 'beach') {
    return {
      hpMult: 0.45,
      damageMult: 0.18,
      fireIntervalMult: 1.35,
      extraSpreadDeg: 5,
    };
  }
  return {
    hpMult: 1,
    damageMult: 1,
    fireIntervalMult: 1,
    extraSpreadDeg: 0,
  };
}

export function spawnUnit(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  team: 'ally' | 'enemy',
  role: UnitRole,
  x: number,
  y: number,
  isPlayer: boolean,
  opts?: {
    hvt?: boolean;
    facing?: number;
    patrol?: readonly { x: number; y: number }[];
    holdPosition?: boolean;
  },
): UnitActor {
  const stats = ROLE_STATS[role];
  const radius = isPlayer
    ? 15
    : role === 'infected_boss'
      ? 24
      : role === 'heavy' || role === 'shield_heavy' || role === 'infected_bloater'
        ? 19
        : role === 'spider_bot' || role === 'drone'
          ? 12
          : role === 'riot_shield' || role === 'mg_gunner'
            ? 16
            : 14;
  const baseMaxHp = isPlayer
    ? world.mapConfig.playerSpawn.hp
    : opts?.hvt
      ? Math.round(stats.maxHp * 0.85)
      : stats.maxHp;
  const tuning = getAllyCombatTuning(team, isPlayer, world.mapConfig.theater);
  const maxHp =
    team === 'enemy'
      ? Math.round(baseMaxHp * world.difficulty.enemyHpMult)
      : Math.max(15, Math.round(baseMaxHp * tuning.hpMult));
  const maxShieldHp =
    team === 'enemy' && stats.personalShieldMax
      ? Math.round(stats.personalShieldMax * world.difficulty.enemyHpMult)
      : (stats.personalShieldMax ?? 0);
  const { zone, body } = ctx.createUnitZone(x, y, radius);

  const initialAlert: AlertState =
    team === 'enemy' &&
    (world.startConfig.mode === 'stealth' || world.startConfig.mode === 'assault')
      ? 'unaware'
      : 'alert';
  const baseFacing = opts?.facing ?? (team === 'ally' ? 0 : Math.PI);

  const actor: UnitActor = {
    id: world.nextId++,
    team,
    role,
    isPlayer,
    zone,
    body,
    radius,
    hp: maxHp,
    maxHp,
    facing: baseFacing,
    holdX: x,
    holdY: y,
    fireCooldownMs: isPlayer ? 0 : 400 + Math.random() * 500,
    hitFlashMs: 0,
    burnRemainingMs: 0,
    burnDps: 0,
    burnEmberTimerMs: 0,
    stunRemainingMs: 0,
    walkPhase: Math.random() * Math.PI * 2,
    walkIntensity: 0,
    recoilOffset: 0,
    weaponId: resolveUnitWeapon(world, team, role),
    hvt: Boolean(opts?.hvt),
    awareness: createAwarenessState(initialAlert, baseFacing, opts?.patrol ?? []),
    alive: true,
    shieldHp: maxShieldHp,
    maxShieldHp,
    shieldRegenDelayMs: 0,
    dashCooldownMs: stats.dashCooldownMs ? 600 + Math.random() * 600 : 0,
    dashRemainingMs: 0,
    telegraphMs: 0,
    telegraphTargetX: x,
    telegraphTargetY: y,
    cloaked: Boolean(stats.cloaked),
    burstShotsLeft: stats.burstCount ?? 0,
    navGoalX: x,
    navGoalY: y,
    navWaypointX: x,
    navWaypointY: y,
    navRefreshMs: 0,
    holdPosition: Boolean(opts?.holdPosition),
  };
  world.units.push(actor);
  return actor;
}

export function spawnWave(world: BattleWorldState, ctx: BattleSystemContext, index: number): void {
  const spawns: readonly UnitSpawn[] | undefined = world.mapConfig.waves[index];
  if (!spawns) return;
  for (const spawn of spawns) {
    if (spawn.hvt) world.hvtTotal += 1;
    spawnUnit(world, ctx, 'enemy', spawn.role, spawn.x, spawn.y, false, {
      hvt: spawn.hvt,
      facing: spawn.facing,
      patrol: spawn.patrol,
      holdPosition: spawn.holdPosition,
    });
  }
}

export function buyUpgrade(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  id: UpgradeId,
): boolean {
  ctx.sound.unlock();
  if (world.ended || world.startConfig.mode !== 'defense') return false;
  const aliveAllies = countAlive(world, 'ally');
  const result = purchaseUpgrade(world.economy, id, aliveAllies);
  if (!result.ok) return false;

  world.economy = result.next;
  ctx.sound.playPurchase();

  switch (id) {
    case 'reinforce': {
      const hq = world.mapConfig.hq ?? { x: 256, y: 387, width: 32, height: 754 };
      const role: UnitRole = Math.random() > 0.45 ? 'assault' : 'rifleman';
      const offsetY = (Math.random() - 0.5) * 640;
      const spawnX = Math.max(58, hq.x - hq.width / 2 - 76);
      spawnUnit(
        world,
        ctx,
        'ally',
        role,
        spawnX,
        clamp(hq.y + offsetY, 70, world.mapConfig.height - 70),
        false,
      );
      ctx.onAnnounce('아군 증원 병력이 바리게이트 방어선에 합류했습니다.');
      break;
    }
    case 'turret': {
      const pads = world.mapConfig.turretPads ?? [];
      const pad = pads[world.economy.turretsBuilt - 1];
      if (pad) {
        world.turrets.push({
          id: world.nextId++,
          x: pad.x,
          y: pad.y,
          angle: 0,
          cooldownMs: 220,
          range: 640,
          damage: 9,
          flashMs: 0,
          burstShotsLeft: 6,
          recoilOffset: 0,
        });
        spawnSparks(
          world,
          pad.x,
          pad.y,
          world.startConfig.era === 'future' ? 0x62f2ff : 0xffc86b,
          12,
          160,
        );
      }
      ctx.onAnnounce(`거치 기관총 ${world.economy.turretsBuilt}호기가 배치되었습니다.`);
      break;
    }
    case 'firepower': {
      const lvl = world.economy.weaponLevel;
      world.weaponController.setModifiers({
        damageMultiplier: 1 + 0.18 * lvl,
        reloadSpeedMultiplier: 1 + 0.14 * lvl,
      });
      ctx.onAnnounce(`화력 강화 Lv.${lvl} 적용!`);
      break;
    }
    case 'supply': {
      if (world.playerUnit && world.playerUnit.alive) {
        world.playerUnit.hp = Math.min(world.playerUnit.maxHp, world.playerUnit.hp + 60);
      }
      if (world.hqMaxHp > 0) {
        world.hqHp = Math.min(world.hqMaxHp, world.hqHp + 120);
      }
      world.grenadesLeft = Math.min(world.throwableSpec.maxCount, world.grenadesLeft + 2);
      world.weaponController.resupplyAll(0.6);
      ctx.onAnnounce('체력, 바리게이트 수리, 탄약 및 투척 무기가 보급되었습니다.');
      break;
    }
  }

  ctx.emitHud();
  return true;
}

function ensureNavGrid(world: BattleWorldState): NavGrid {
  if (world.navGrid && !world.navGridDirty) return world.navGrid;
  const obstacles: NavObstacleRect[] = [];
  for (const record of world.coverRecords) {
    const c = record.entity;
    if (c.destroyed) continue;
    if (c.stats.blocksMovement) {
      obstacles.push({ x: c.x, y: c.y, width: c.width, height: c.height, kind: 'solid' });
    } else if (c.kind === 'wire') {
      obstacles.push({ x: c.x, y: c.y, width: c.width, height: c.height, kind: 'wire' });
    }
  }
  if (world.mapConfig.hq && world.hqHp > 0) {
    const hq = world.mapConfig.hq;
    obstacles.push({ x: hq.x, y: hq.y, width: hq.width, height: hq.height, kind: 'solid' });
  }
  world.navGrid = buildNavGrid(world.mapConfig.width, world.mapConfig.height, obstacles);
  world.navGridDirty = false;
  return world.navGrid;
}

function resolveUnitSteerTarget(
  world: BattleWorldState,
  unit: UnitActor,
  goalX: number,
  goalY: number,
): { x: number; y: number } {
  if (ROLE_STATS[unit.role].flying) return { x: goalX, y: goalY };
  const grid = ensureNavGrid(world);
  if (hasWalkableLine(grid, unit.zone.x, unit.zone.y, goalX, goalY)) {
    unit.navGoalX = goalX;
    unit.navGoalY = goalY;
    unit.navWaypointX = goalX;
    unit.navWaypointY = goalY;
    unit.navRefreshMs = 0;
    return { x: goalX, y: goalY };
  }
  const goalMoved = Math.hypot(goalX - unit.navGoalX, goalY - unit.navGoalY);
  const wpDist = Math.hypot(unit.navWaypointX - unit.zone.x, unit.navWaypointY - unit.zone.y);
  if (unit.navRefreshMs > 0 && goalMoved < 48 && wpDist > 24) {
    return { x: unit.navWaypointX, y: unit.navWaypointY };
  }
  const nextWp = findNextWaypoint(grid, unit.zone.x, unit.zone.y, goalX, goalY);
  unit.navGoalX = goalX;
  unit.navGoalY = goalY;
  unit.navRefreshMs = 240 + (unit.id % 5) * 35;
  if (nextWp) {
    unit.navWaypointX = nextWp.x;
    unit.navWaypointY = nextWp.y;
    return nextWp;
  }
  return { x: goalX, y: goalY };
}

function applyObstacleSlide(
  world: BattleWorldState,
  unit: UnitActor,
  moveX: number,
  moveY: number,
): { moveX: number; moveY: number } {
  const len = Math.hypot(moveX, moveY);
  if (ROLE_STATS[unit.role].flying || len <= 0.15) return { moveX, moveY };
  let mx = moveX;
  let my = moveY;
  const pad = unit.radius + 7;
  const ux = unit.zone.x;
  const uy = unit.zone.y;

  for (const record of world.coverRecords) {
    const c = record.entity;
    if (c.destroyed || !c.stats.blocksMovement) continue;
    const hw = c.width / 2;
    const hh = c.height / 2;
    const closestX = clamp(ux, c.x - hw, c.x + hw);
    const closestY = clamp(uy, c.y - hh, c.y + hh);
    const dx = ux - closestX;
    const dy = uy - closestY;
    const dist = Math.hypot(dx, dy);
    if (dist > pad) continue;

    let nx: number;
    let ny: number;
    if (dist > 0.01) {
      nx = dx / dist;
      ny = dy / dist;
    } else {
      const relX = (ux - c.x) / Math.max(1, hw);
      const relY = (uy - c.y) / Math.max(1, hh);
      if (Math.abs(relX) > Math.abs(relY)) {
        nx = relX >= 0 ? 1 : -1;
        ny = 0;
      } else {
        nx = 0;
        ny = relY >= 0 ? 1 : -1;
      }
    }

    const into = -(mx * nx + my * ny);
    if (into <= 0.05) continue;

    // Remove inward normal component and bias tangent deterministically so units slide around hedgehogs without jitter
    const tx = -ny;
    const ty = nx;
    const tProj = mx * tx + my * ty;
    let tDir: number;
    if (Math.abs(tProj) < 0.35) {
      const offsetProj = (ux - c.x) * tx + (uy - c.y) * ty;
      tDir = Math.abs(offsetProj) > 6 ? (offsetProj > 0 ? 1 : -1) : unit.id % 2 === 0 ? 1 : -1;
    } else {
      tDir = tProj > 0 ? 1 : -1;
    }
    const slideSpeed = Math.max(0.75, Math.min(1, len));
    mx = tx * tDir * slideSpeed + nx * 0.08;
    my = ty * tDir * slideSpeed + ny * 0.08;
  }

  return { moveX: mx, moveY: my };
}

function computeFormationSlot(
  world: BattleWorldState,
  player: UnitActor,
  slotIdx: number,
  totalSlots: number,
): { x: number; y: number } {
  const row = Math.floor(slotIdx / 4);
  const col = slotIdx % 4;
  const rowCount = Math.min(4, Math.max(1, totalSlots - row * 4));
  const arcSpread = rowCount === 1 ? 0 : Math.min(1.9, (rowCount - 1) * 0.62);
  const frac = rowCount === 1 ? 0 : col / (rowCount - 1) - 0.5;
  const rearAngle = player.facing + Math.PI;
  const angle = rearAngle + frac * arcSpread;
  const radius = 84 + row * 48;
  const rawX = clamp(player.zone.x + Math.cos(angle) * radius, 34, world.mapConfig.width - 34);
  const rawY = clamp(player.zone.y + Math.sin(angle) * radius, 34, world.mapConfig.height - 34);
  return snapWorldToWalkable(ensureNavGrid(world), rawX, rawY);
}

export function updateUnits(world: BattleWorldState, ctx: BattleSystemContext, dtMs: number): void {
  const aliveAllies: AITargetView[] = [];
  const aliveEnemies: AITargetView[] = [];
  const alertEnemyIds = new Set<number>();
  const nonPlayerAllyIds: number[] = [];

  for (const unit of world.units) {
    if (!unit.alive) continue;
    const view = { id: unit.id, x: unit.zone.x, y: unit.zone.y };
    if (unit.team === 'ally') {
      aliveAllies.push(view);
      if (!unit.isPlayer) nonPlayerAllyIds.push(unit.id);
    } else {
      aliveEnemies.push(view);
      if (unit.awareness.state === 'alert') alertEnemyIds.add(unit.id);
    }
  }
  nonPlayerAllyIds.sort((a, b) => a - b);
  const allySlotMap = new Map<number, number>();
  nonPlayerAllyIds.forEach((id, idx) => allySlotMap.set(id, idx));
  const alertEnemies = aliveEnemies.filter((e) => alertEnemyIds.has(e.id));

  const enemyTargets: AITargetView[] = [...aliveAllies];
  if (world.mapConfig.hq && world.hqHp > 0) {
    enemyTargets.push({ id: -999, x: world.mapConfig.hq.x, y: world.mapConfig.hq.y });
  }

  const player = world.playerUnit;
  const losFn = (x1: number, y1: number, x2: number, y2: number) =>
    worldHasLineOfSight(world, x1, y1, x2, y2);
  const timeNowMs = ctx.getTimeNowMs();

  for (const unit of world.units) {
    if (!unit.alive) continue;

    if (unit.hitFlashMs > 0) unit.hitFlashMs = Math.max(0, unit.hitFlashMs - dtMs);
    if (unit.recoilOffset > 0) {
      unit.recoilOffset = Math.max(0, unit.recoilOffset - dtMs / 145);
    }
    const speedMag = Math.hypot(unit.body.velocity.x, unit.body.velocity.y);
    const targetIntensity = speedMag > 14 ? 1 : 0;
    unit.walkIntensity = lerp(unit.walkIntensity, targetIntensity, Math.min(1, dtMs * 0.012));
    if (speedMag > 14) {
      unit.walkPhase += (speedMag * dtMs * 0.088) / 1000;
    }

    if (unit.stunRemainingMs > 0) {
      unit.stunRemainingMs = Math.max(0, unit.stunRemainingMs - dtMs);
      unit.telegraphMs = 0;
      if (!unit.isPlayer) unit.body.setVelocity(0, 0);
      continue;
    }

    if (unit.maxShieldHp > 0) {
      const statsForShield = ROLE_STATS[unit.role];
      const nextShield = stepPersonalShield(
        unit.shieldHp,
        unit.maxShieldHp,
        unit.shieldRegenDelayMs,
        statsForShield.personalShieldRegenPerSec ?? 24,
        dtMs,
      );
      unit.shieldHp = nextShield.shieldHp;
      unit.shieldRegenDelayMs = nextShield.regenDelayMs;
    }

    if (unit.burnRemainingMs > 0) {
      const tick = stepBurn(unit.burnRemainingMs, unit.burnDps, dtMs);
      unit.burnRemainingMs = tick.remainingMs;
      if (tick.damage > 0) {
        applyUnitDamage(world, ctx, unit, tick.damage, 0, 0, unit.team === 'enemy');
      }
      unit.burnEmberTimerMs -= dtMs;
      if (unit.burnEmberTimerMs <= 0 && unit.alive) {
        unit.burnEmberTimerMs = 85;
        world.particles.push({
          x: unit.zone.x + (Math.random() - 0.5) * 14,
          y: unit.zone.y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 35,
          vy: -25 - Math.random() * 35,
          size: 3 + Math.random() * 3,
          color: Math.random() > 0.4 ? 0xff7b29 : 0xffd24d,
          lifeMs: 280,
          maxLifeMs: 280,
          drag: 1.5,
        });
      }
      if (!unit.alive) continue;
    }

    if (unit.isPlayer || !player) continue;

    const stats = ROLE_STATS[unit.role];
    const wireSlow = !stats.flying && isInBarbedWire(world, unit.zone.x, unit.zone.y) ? 0.52 : 1;
    const speedMult = unit.team === 'enemy' ? world.difficulty.enemySpeedMult : 1;
    if (unit.navRefreshMs > 0) unit.navRefreshMs = Math.max(0, unit.navRefreshMs - dtMs);
    if (unit.dashCooldownMs > 0) unit.dashCooldownMs = Math.max(0, unit.dashCooldownMs - dtMs);
    if (unit.dashRemainingMs > 0) unit.dashRemainingMs = Math.max(0, unit.dashRemainingMs - dtMs);

    // Enemy awareness & patrol/investigate loop (stealth & assault modes)
    if (
      unit.team === 'enemy' &&
      (world.startConfig.mode === 'stealth' || world.startConfig.mode === 'assault')
    ) {
      const detectRange = Math.round(
        getRoleDetectRange(stats.preferredRange) * world.difficulty.enemyDetectMult,
      );
      const memoryDurationMs = Math.round(
        DEFAULT_AWARENESS_CONFIG.memoryDurationMs * world.difficulty.enemyDetectMult,
      );
      const investigateDurationMs = Math.round(
        DEFAULT_AWARENESS_CONFIG.investigateDurationMs * world.difficulty.enemyDetectMult,
      );
      let visibleTarget: AITargetView | null = null;
      let visibleDist = Number.POSITIVE_INFINITY;
      for (const t of enemyTargets) {
        const d = Math.hypot(t.x - unit.zone.x, t.y - unit.zone.y);
        if (d < visibleDist && losFn(unit.zone.x, unit.zone.y, t.x, t.y)) {
          visibleDist = d;
          visibleTarget = t;
        }
      }

      const prevState = unit.awareness.state;
      const nextAwareness = stepUnitAwareness(
        unit.awareness,
        unit.zone.x,
        unit.zone.y,
        visibleTarget,
        Boolean(visibleTarget),
        dtMs,
        { detectRange, memoryDurationMs, investigateDurationMs },
      );
      unit.awareness = nextAwareness;
      if (prevState !== 'alert' && nextAwareness.state === 'alert') {
        world.alertCount += 1;
        ctx.sound.playAlert();
        const reactionMs = Math.max(120, Math.round(250 / world.difficulty.enemyFireRateMult));
        unit.fireCooldownMs = Math.max(unit.fireCooldownMs, reactionMs);
      }

      if (unit.awareness.state === 'suspicious') {
        const dx = unit.awareness.investigateX - unit.zone.x;
        const dy = unit.awareness.investigateY - unit.zone.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 28) {
          const wp = resolveUnitSteerTarget(
            world,
            unit,
            unit.awareness.investigateX,
            unit.awareness.investigateY,
          );
          const wx = wp.x - unit.zone.x;
          const wy = wp.y - unit.zone.y;
          const wDist = Math.hypot(wx, wy) || 1;
          turnEnemyFacing(unit, Math.atan2(wy, wx), dtMs);
          unit.body.setVelocity(
            (wx / wDist) * stats.speed * speedMult * 0.6 * wireSlow,
            (wy / wDist) * stats.speed * speedMult * 0.6 * wireSlow,
          );
        } else {
          unit.body.setVelocity(0, 0);
          unit.facing += Math.sin(timeNowMs * 0.004 + unit.id) * 0.03;
        }
        continue;
      }

      if (unit.awareness.state === 'unaware') {
        const pts = unit.awareness.patrolPoints;
        if (pts.length > 0) {
          const targetPt = pts[unit.awareness.patrolIndex % pts.length]!;
          const dx = targetPt.x - unit.zone.x;
          const dy = targetPt.y - unit.zone.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 18) {
            unit.body.setVelocity(0, 0);
            unit.awareness.patrolWaitMs += dtMs;
            if (unit.awareness.patrolWaitMs >= 1600) {
              unit.awareness.patrolWaitMs = 0;
              unit.awareness.patrolIndex = (unit.awareness.patrolIndex + 1) % pts.length;
            }
          } else {
            turnEnemyFacing(unit, Math.atan2(dy, dx), dtMs);
            unit.body.setVelocity(
              (dx / dist) * stats.speed * speedMult * 0.45 * wireSlow,
              (dy / dist) * stats.speed * speedMult * 0.45 * wireSlow,
            );
          }
        } else {
          unit.body.setVelocity(0, 0);
        }
        continue;
      }

      const hasActiveVisual = Boolean(visibleTarget && visibleDist <= detectRange);
      if (world.startConfig.mode === 'stealth' && !hasActiveVisual) {
        const dx = unit.awareness.investigateX - unit.zone.x;
        const dy = unit.awareness.investigateY - unit.zone.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 28) {
          const wp = resolveUnitSteerTarget(
            world,
            unit,
            unit.awareness.investigateX,
            unit.awareness.investigateY,
          );
          const wx = wp.x - unit.zone.x;
          const wy = wp.y - unit.zone.y;
          const wDist = Math.hypot(wx, wy) || 1;
          turnEnemyFacing(unit, Math.atan2(wy, wx), dtMs);
          unit.body.setVelocity(
            (wx / wDist) * stats.speed * speedMult * 0.85 * wireSlow,
            (wy / wDist) * stats.speed * speedMult * 0.85 * wireSlow,
          );
        } else {
          unit.body.setVelocity(0, 0);
          unit.facing += Math.sin(timeNowMs * 0.005 + unit.id) * 0.04;
        }
        continue;
      }
    }

    const allyEnemies =
      unit.team === 'ally' && world.startConfig.mode === 'stealth' && world.squadOrder !== 'charge'
        ? alertEnemies
        : aliveEnemies;

    const formationTarget =
      unit.team === 'ally' && world.squadOrder === 'follow'
        ? computeFormationSlot(
            world,
            player,
            allySlotMap.get(unit.id) ?? 0,
            Math.max(1, nonPlayerAllyIds.length),
          )
        : undefined;

    let decision = computeUnitDecision(
      {
        id: unit.id,
        team: unit.team,
        role: unit.role,
        x: unit.zone.x,
        y: unit.zone.y,
        radius: unit.radius,
        facing: unit.facing,
        holdX: unit.holdX,
        holdY: unit.holdY,
        holdPosition: unit.holdPosition,
      },
      {
        player: { x: player.zone.x, y: player.zone.y },
        order: world.squadOrder,
        enemies: unit.team === 'ally' ? allyEnemies : enemyTargets,
        allies: unit.team === 'ally' ? aliveAllies : aliveEnemies,
        hasLineOfSight: losFn,
        formationTarget,
        resolveSteerTarget: (_fx, _fy, tx, ty) => resolveUnitSteerTarget(world, unit, tx, ty),
      },
    );

    // Defense barricade: allies hold behind the western wall; enemies rush & melee-breach it
    if (world.startConfig.mode === 'defense' && world.mapConfig.hq && world.hqHp > 0) {
      const hq = world.mapConfig.hq;
      const westEdge = hq.x - hq.width / 2;
      const breachFaceX = hq.x + hq.width / 2;
      if (unit.team === 'ally') {
        if (unit.zone.x >= westEdge - unit.radius - 8 && decision.moveX > 0) {
          decision = { ...decision, moveX: 0 };
        }
      } else {
        const breachY = clamp(
          unit.zone.x < world.mapConfig.width * 0.52 ? unit.zone.y : unit.holdY,
          hq.y - hq.height / 2 + 28,
          hq.y + hq.height / 2 - 28,
        );
        const inBreachRange =
          unit.zone.x - breachFaceX <= unit.radius + 22 &&
          unit.zone.y >= hq.y - hq.height / 2 - 8 &&
          unit.zone.y <= hq.y + hq.height / 2 + 8;
        if (inBreachRange) {
          turnEnemyFacing(unit, Math.PI, dtMs);
          unit.telegraphMs = 0;
          unit.body.setVelocity(0, 0);
          const breach = getBarricadeBreachSpec(unit.role);
          if (stats.kamikaze && stats.explodesOnDeath) {
            const exp = stats.explodesOnDeath;
            unit.hp = 0;
            unit.alive = false;
            ctx.removeUnitZone(unit.zone);
            applyHqDamage(world, ctx, breach.damage, breachFaceX, unit.zone.y);
            ctx.triggerExplosion(unit.zone.x, unit.zone.y, exp.radius, exp.damage, 1.4, 200, false);
            continue;
          }
          unit.fireCooldownMs -= dtMs;
          if (unit.fireCooldownMs <= 0) {
            const fireRateMult = Math.max(0.5, world.difficulty.enemyFireRateMult);
            const dmgMult = world.difficulty.enemyDamageMult;
            unit.fireCooldownMs = breach.intervalMs / fireRateMult;
            unit.recoilOffset = 1;
            ctx.sound.playMelee();
            world.meleeSlashes.push({
              x: unit.zone.x,
              y: unit.zone.y,
              angle: Math.PI,
              lifeMs: 180,
              maxLifeMs: 180,
              color: 0xffa64d,
            });
            spawnSparks(world, breachFaceX + 4, unit.zone.y, 0xd4b483, 7, 155);
            applyHqDamage(
              world,
              ctx,
              Math.max(1, Math.round(breach.damage * dmgMult)),
              breachFaceX,
              unit.zone.y,
            );
          }
          continue;
        }
        // Rush steadily toward the barricade even for ranged roles (never stall at preferredRange)
        const wp = resolveUnitSteerTarget(world, unit, breachFaceX + unit.radius + 4, breachY);
        const wx = wp.x - unit.zone.x;
        const wy = wp.y - unit.zone.y;
        const wd = Math.hypot(wx, wy) || 1;
        let sx = 0;
        let sy = 0;
        for (const other of aliveEnemies) {
          if (other.id === unit.id) continue;
          const ox = unit.zone.x - other.x;
          const oy = unit.zone.y - other.y;
          const od = Math.hypot(ox, oy);
          if (od > 0.1 && od < 38) {
            const push = (1 - od / 38) * 0.45;
            sx += (ox / od) * push;
            sy += (oy / od) * push;
          }
        }
        const mx = wx / wd + sx;
        const my = wy / wd + sy;
        const ml = Math.hypot(mx, my) || 1;
        decision = {
          ...decision,
          moveX: mx / ml,
          moveY: my / ml,
        };
      }
    }

    // In Domination mode, steer idle/non-holding units toward uncaptured points.
    if (world.dominationState && (unit.team === 'enemy' || world.squadOrder === 'charge')) {
      const targetOwner: PointOwner = unit.team === 'ally' ? 'ally' : 'enemy';
      const pt = world.dominationState.points
        .filter((p) => p.owner !== targetOwner)
        .sort(
          (a, b) =>
            Math.hypot(a.x - unit.zone.x, a.y - unit.zone.y) -
            Math.hypot(b.x - unit.zone.x, b.y - unit.zone.y),
        )[0];
      if (pt && !decision.shouldFire) {
        const d = Math.hypot(pt.x - unit.zone.x, pt.y - unit.zone.y);
        if (d > 38) {
          const wp = resolveUnitSteerTarget(world, unit, pt.x, pt.y);
          const wx = wp.x - unit.zone.x;
          const wy = wp.y - unit.zone.y;
          const wd = Math.hypot(wx, wy) || 1;
          decision = { ...decision, moveX: wx / wd, moveY: wy / wd };
        }
      }
    }

    // In Assault mode after enemies are cleared, charge allies push toward the capture zone.
    if (
      unit.team === 'ally' &&
      world.captureActive &&
      world.mapConfig.captureZone &&
      world.squadOrder === 'charge' &&
      !decision.shouldFire
    ) {
      const cz = world.mapConfig.captureZone;
      const d = Math.hypot(cz.x - unit.zone.x, cz.y - unit.zone.y);
      if (d > 48) {
        const wp = resolveUnitSteerTarget(world, unit, cz.x, cz.y);
        const wx = wp.x - unit.zone.x;
        const wy = wp.y - unit.zone.y;
        const wd = Math.hypot(wx, wy) || 1;
        decision = { ...decision, moveX: wx / wd, moveY: wy / wd };
      }
    }

    if (unit.team === 'enemy') turnEnemyFacing(unit, decision.aimAngle, dtMs);
    else unit.facing = decision.aimAngle;
    const targetList = unit.team === 'ally' ? aliveEnemies : enemyTargets;
    let closestTarget: AITargetView | null = null;
    let closestTargetDist = Number.POSITIVE_INFINITY;
    for (const t of targetList) {
      const d = Math.hypot(t.x - unit.zone.x, t.y - unit.zone.y);
      if (d < closestTargetDist) {
        closestTargetDist = d;
        closestTarget = t;
      }
    }

    if (stats.cloaked) {
      if (unit.awareness.state === 'unaware') {
        unit.cloaked = true;
      } else if (closestTargetDist < 175 || unit.dashRemainingMs > 0) {
        unit.cloaked = false;
      }
    }

    // Laser sniper telegraph lock-on sequence
    if (unit.telegraphMs > 0) {
      unit.telegraphMs = Math.max(0, unit.telegraphMs - dtMs);
      unit.body.setVelocity(0, 0);
      if (closestTarget) {
        const telegraphAim = Math.atan2(
          closestTarget.y - unit.zone.y,
          closestTarget.x - unit.zone.x,
        );
        if (unit.team === 'enemy') turnEnemyFacing(unit, telegraphAim, dtMs);
        else unit.facing = telegraphAim;
        unit.telegraphTargetX = closestTarget.x;
        unit.telegraphTargetY = closestTarget.y;
      }
      if (unit.telegraphMs <= 0 && !enemyCanAttackTarget(unit, closestTarget)) {
        unit.telegraphMs = 1;
      }
      if (unit.telegraphMs <= 0 && enemyCanAttackTarget(unit, closestTarget)) {
        const fireRateMult = unit.team === 'enemy' ? world.difficulty.enemyFireRateMult : 1;
        const dmgMult = unit.team === 'enemy' ? world.difficulty.enemyDamageMult : 1;
        unit.fireCooldownMs = (stats.fireIntervalMs / fireRateMult) * (0.9 + Math.random() * 0.2);
        const mx = unit.zone.x + Math.cos(unit.facing) * (unit.radius + 16);
        const my = unit.zone.y + Math.sin(unit.facing) * (unit.radius + 16);
        unit.recoilOffset = 1;
        world.projectiles.push({
          team: unit.team,
          kind: 'bullet',
          x: mx,
          y: my,
          originX: unit.zone.x,
          originY: unit.zone.y,
          vx: Math.cos(unit.facing) * stats.bulletSpeed,
          vy: Math.sin(unit.facing) * stats.bulletSpeed,
          damage: Math.round(stats.damage * dmgMult),
          radius: 3.5,
          color: 0xff3b3b,
          distanceTraveled: 0,
          maxRange: stats.preferredRange + 280,
          pierceLeft: 0,
          hitIds: new Set<number>(),
          coverDamageMultiplier: 0.9,
          ignoresCover: false,
          blastRadius: 0,
          burnDps: 0,
          burnDurationMs: 0,
          knockback: 55,
          trailTimerMs: 0,
          homingTurnRate: 0,
          overclocked: false,
          sourceRole: unit.role,
        });
        world.muzzleFlashes.push({
          x: mx,
          y: my,
          angle: unit.facing,
          lifeMs: 65,
          maxLifeMs: 65,
          color: 0xff5a4a,
          size: 12,
        });
      }
      continue;
    }

    // Kamikaze drone / spider_bot detonation on proximity
    if (stats.kamikaze && stats.explodesOnDeath && closestTarget) {
      if (closestTargetDist <= unit.radius + 26) {
        const exp = stats.explodesOnDeath;
        unit.hp = 0;
        unit.alive = false;
        ctx.removeUnitZone(unit.zone);
        ctx.triggerExplosion(unit.zone.x, unit.zone.y, exp.radius, exp.damage, 1.4, 200, false);
        continue;
      }
    }

    // Dash burst for melee rushers (katana_rusher, cyber_blade)
    if (
      stats.dashCooldownMs &&
      stats.dashDurationMs &&
      stats.dashSpeedMult &&
      unit.dashCooldownMs <= 0 &&
      closestTarget &&
      closestTargetDist >= 55 &&
      closestTargetDist <= 290
    ) {
      unit.dashRemainingMs = stats.dashDurationMs;
      unit.dashCooldownMs = stats.dashCooldownMs;
      if (unit.role === 'katana_rusher') ctx.sound.playWarCry();
      else ctx.sound.playMelee();
      if (stats.melee && closestTarget && closestTargetDist <= unit.radius + 14) {
        unit.dashRemainingMs = 0;
      }
    }

    const slid = applyObstacleSlide(world, unit, decision.moveX, decision.moveY);
    const dashMult = unit.dashRemainingMs > 0 ? (stats.dashSpeedMult ?? 1) : 1;
    const maxSpeed = stats.speed * speedMult * wireSlow * dashMult;
    const targetVx = slid.moveX * maxSpeed;
    const targetVy = slid.moveY * maxSpeed;
    const smooth = Math.min(1, dtMs * 0.018);
    let nextVx = lerp(unit.body.velocity.x, targetVx, smooth);
    let nextVy = lerp(unit.body.velocity.y, targetVy, smooth);
    if (Math.hypot(nextVx, nextVy) < 6 && Math.hypot(targetVx, targetVy) < 1) {
      nextVx = 0;
      nextVy = 0;
    }
    unit.body.setVelocity(nextVx, nextVy);

    unit.fireCooldownMs -= dtMs;
    if (stats.melee) {
      if (closestTarget && unit.fireCooldownMs <= 0) {
        const targetUnit =
          closestTarget.id === -999
            ? undefined
            : world.units.find((u) => u.id === closestTarget.id && u.alive);
        const targetRadius = targetUnit?.radius ?? 24;
        if (
          closestTargetDist <= (stats.meleeRange ?? 34) + targetRadius &&
          enemyCanAttackTarget(unit, closestTarget)
        ) {
          const fireRateMult = unit.team === 'enemy' ? world.difficulty.enemyFireRateMult : 1;
          const dmgMult = unit.team === 'enemy' ? world.difficulty.enemyDamageMult : 1;
          unit.fireCooldownMs = stats.fireIntervalMs / fireRateMult;
          unit.recoilOffset = 1;
          ctx.sound.playMelee();
          world.meleeSlashes.push({
            x: unit.zone.x,
            y: unit.zone.y,
            angle: unit.facing,
            lifeMs: 180,
            maxLifeMs: 180,
            color: unit.role === 'cyber_blade' ? 0xe066ff : 0xff6b57,
          });
          if (targetUnit) {
            applyUnitDamage(
              world,
              ctx,
              targetUnit,
              Math.round(stats.damage * dmgMult),
              Math.cos(unit.facing) * 110,
              Math.sin(unit.facing) * 110,
              false,
              { bypassShield: true, attackerRole: unit.role },
            );
            spawnSparks(
              world,
              targetUnit.zone.x,
              targetUnit.zone.y,
              unit.role === 'cyber_blade' ? 0xe066ff : 0xff6b57,
              6,
              170,
            );
          }
        }
      }
      continue;
    }

    if (
      decision.shouldFire &&
      unit.fireCooldownMs <= 0 &&
      enemyCanAttackTarget(unit, closestTarget)
    ) {
      if (stats.telegraphMs) {
        unit.telegraphMs = stats.telegraphMs;
        unit.telegraphTargetX = closestTarget?.x ?? unit.zone.x + Math.cos(unit.facing) * 260;
        unit.telegraphTargetY = closestTarget?.y ?? unit.zone.y + Math.sin(unit.facing) * 260;
        ctx.sound.playLaserLock();
        continue;
      }
      unit.recoilOffset = 0.85;
      const tuning = getAllyCombatTuning(unit.team, unit.isPlayer, world.mapConfig.theater);
      const fireRateMult =
        unit.team === 'enemy' ? world.difficulty.enemyFireRateMult : 1 / tuning.fireIntervalMult;
      const dmgMult = unit.team === 'enemy' ? world.difficulty.enemyDamageMult : tuning.damageMult;
      if (stats.burstCount && stats.burstCooldownMs) {
        unit.burstShotsLeft -= 1;
        if (unit.burstShotsLeft > 0) {
          unit.fireCooldownMs =
            (stats.fireIntervalMs / fireRateMult) * (0.92 + Math.random() * 0.16);
        } else {
          unit.burstShotsLeft = stats.burstCount;
          unit.fireCooldownMs =
            (stats.burstCooldownMs / fireRateMult) * (0.9 + Math.random() * 0.2);
        }
      } else {
        unit.fireCooldownMs = (stats.fireIntervalMs / fireRateMult) * (0.88 + Math.random() * 0.24);
      }
      if (unit.role === 'mg_gunner') {
        ctx.sound.playWeaponFire('mg42');
      }
      const jitter =
        ((Math.random() - 0.5) * (stats.spreadDeg + tuning.extraSpreadDeg) * Math.PI) / 180;
      const angle = unit.facing + jitter;
      const mx = unit.zone.x + Math.cos(angle) * (unit.radius + 14);
      const my = unit.zone.y + Math.sin(angle) * (unit.radius + 14);
      const projKind = stats.projectileKind ?? (unit.role === 'heavy' ? 'rocket' : 'bullet');
      const maxRange =
        projKind === 'arc_grenade'
          ? clamp(closestTargetDist, 120, 420)
          : projKind === 'flame'
            ? 190
            : stats.preferredRange + 260;

      world.projectiles.push({
        team: unit.team,
        kind: projKind,
        x: mx,
        y: my,
        originX: unit.zone.x,
        originY: unit.zone.y,
        vx: Math.cos(angle) * stats.bulletSpeed,
        vy: Math.sin(angle) * stats.bulletSpeed,
        damage: Math.max(1, Math.round(stats.damage * dmgMult)),
        radius:
          projKind === 'flame' ? 9 : unit.role === 'heavy' || projKind === 'arc_grenade' ? 6 : 3,
        color:
          unit.team === 'ally'
            ? 0xffe08a
            : projKind === 'flame'
              ? 0xff7b29
              : projKind === 'arc_grenade'
                ? 0xffaa44
                : unit.role === 'heavy'
                  ? 0xff5a45
                  : unit.role === 'shield_heavy'
                    ? 0x62f2ff
                    : unit.role === 'mg_gunner'
                      ? 0xffcf6b
                      : 0xff9a8a,
        distanceTraveled: 0,
        maxRange,
        pierceLeft: 0,
        hitIds: new Set<number>(),
        coverDamageMultiplier:
          unit.role === 'heavy' || projKind === 'arc_grenade'
            ? 2.0
            : unit.role === 'mg_gunner'
              ? 1.1
              : 0.75,
        ignoresCover: projKind === 'flame',
        blastRadius: stats.blastRadius ?? 0,
        burnDps: stats.burnDps ?? 0,
        burnDurationMs: stats.burnDurationMs ?? 0,
        knockback: unit.role === 'heavy' ? 180 : 30,
        trailTimerMs: 0,
        homingTurnRate: 0,
        overclocked: false,
        sourceRole: unit.role,
      });

      world.muzzleFlashes.push({
        x: mx,
        y: my,
        angle,
        lifeMs: 48,
        maxLifeMs: 48,
        color:
          unit.team === 'ally'
            ? 0xffdf91
            : projKind === 'flame'
              ? 0xff9a33
              : unit.role === 'mg_gunner'
                ? 0xffd978
                : 0xff9e7d,
        size: unit.role === 'heavy' ? 13 : unit.role === 'mg_gunner' ? 11 : 8,
      });
    }
  }
}
