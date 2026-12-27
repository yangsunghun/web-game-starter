import {
  applySoundStimulus,
  computeStealthDamage,
  createAwarenessState,
  DEFAULT_AWARENESS_CONFIG,
  getRoleDetectRange,
  stepUnitAwareness,
  type AlertState,
} from '../../core/ai/awareness';
import {
  computeUnitDecision,
  ROLE_STATS,
  type AITargetView,
  type SquadOrder,
  type UnitRole,
} from '../../core/ai/squad-ai';
import { stepBurn } from '../../core/combat/damage';
import { getKillGold, purchaseUpgrade, type UpgradeId } from '../../core/modes/defense-economy';
import type { PointOwner } from '../../core/modes/mode-engine';
import type { UnitSpawn } from '../../domain/maps';
import { MELEE_SPEC, type WeaponId } from '../../domain/weapons';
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

export function resolveUnitWeapon(world: BattleWorldState, role: UnitRole): WeaponId {
  if (role === 'heavy') return 'bazooka';
  if (role === 'sniper') return world.startConfig.era === 'ww2' ? 'sniper' : 'dmr';
  if (role === 'assault') {
    return world.startConfig.era === 'future'
      ? 'plasma_rifle'
      : world.startConfig.era === 'modern'
        ? 'assault_rifle'
        : 'smg';
  }
  return world.startConfig.era === 'future'
    ? 'plasma_rifle'
    : world.startConfig.era === 'modern'
      ? 'assault_rifle'
      : 'rifle';
}

export function spawnUnit(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  team: 'ally' | 'enemy',
  role: UnitRole,
  x: number,
  y: number,
  isPlayer: boolean,
  opts?: { hvt?: boolean; facing?: number; patrol?: readonly { x: number; y: number }[] },
): UnitActor {
  const stats = ROLE_STATS[role];
  const radius = isPlayer ? 15 : role === 'heavy' ? 19 : 14;
  const baseMaxHp = isPlayer
    ? world.mapConfig.playerSpawn.hp
    : opts?.hvt
      ? Math.round(stats.maxHp * 0.85)
      : stats.maxHp;
  const maxHp = team === 'enemy' ? Math.round(baseMaxHp * world.difficulty.enemyHpMult) : baseMaxHp;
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
    weaponId: resolveUnitWeapon(world, role),
    hvt: Boolean(opts?.hvt),
    awareness: createAwarenessState(initialAlert, baseFacing, opts?.patrol ?? []),
    alive: true,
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
    });
  }
}

export function emitNoise(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  x: number,
  y: number,
  radius: number,
  color = 0xffd27a,
): void {
  if (radius <= 0) return;
  if (world.startConfig.mode === 'stealth' || world.startConfig.mode === 'assault') {
    world.noiseRings.push({
      x,
      y,
      maxRadius: Math.min(280, radius * 0.52),
      lifeMs: 360,
      maxLifeMs: 360,
      color,
    });
  }
  for (const unit of world.units) {
    if (!unit.alive || unit.team !== 'enemy') continue;
    const prev = unit.awareness.state;
    unit.awareness = applySoundStimulus(unit.awareness, unit.zone.x, unit.zone.y, x, y, radius);
    if (prev !== 'alert' && unit.awareness.state === 'alert') {
      world.alertCount += 1;
      ctx.sound.playAlert();
      unit.facing = Math.atan2(y - unit.zone.y, x - unit.zone.x);
      const reactionMs = Math.max(120, Math.round(250 / world.difficulty.enemyFireRateMult));
      unit.fireCooldownMs = Math.max(unit.fireCooldownMs, reactionMs);
    }
  }
}

export function triggerMelee(world: BattleWorldState, ctx: BattleSystemContext): void {
  ctx.sound.unlock();
  if (world.ended || world.meleeCooldownMs > 0 || !world.playerUnit || !world.playerUnit.alive) {
    return;
  }
  const player = world.playerUnit;
  world.meleeCooldownMs = MELEE_SPEC.cooldownMs;
  ctx.sound.playMelee();
  world.meleeSlashes.push({
    x: player.zone.x,
    y: player.zone.y,
    angle: player.facing,
    lifeMs: 170,
    maxLifeMs: 170,
  });
  emitNoise(world, ctx, player.zone.x, player.zone.y, MELEE_SPEC.noiseRadius, 0xd9e8c8);

  // Hit closest enemy in melee range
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
  if (best) {
    applyUnitDamage(
      world,
      ctx,
      best,
      MELEE_SPEC.damage,
      Math.cos(player.facing) * 140,
      Math.sin(player.facing) * 140,
      true,
    );
    spawnSparks(world, best.zone.x, best.zone.y, 0xffe49c, 10, 210);
    ctx.shakeCamera(90, 0.007);
  }
  ctx.emitHud();
}

export function setSquadOrder(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  order: SquadOrder,
): void {
  ctx.sound.unlock();
  if (world.squadOrder === order) return;
  world.squadOrder = order;
  if (order === 'hold') {
    for (const unit of world.units) {
      if (unit.alive && unit.team === 'ally' && !unit.isPlayer) {
        unit.holdX = unit.zone.x;
        unit.holdY = unit.zone.y;
      }
    }
  }
  const labels: Record<SquadOrder, string> = {
    follow: '분대 명령: 따라와',
    charge: '분대 명령: 돌격',
    hold: '분대 명령: 위치 사수',
  };
  ctx.onAnnounce(labels[order]);
  ctx.emitHud();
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
      const hq = world.mapConfig.hq ?? { x: 180, y: 480 };
      const role: UnitRole = Math.random() > 0.45 ? 'assault' : 'rifleman';
      const offsetY = (Math.random() - 0.5) * 200;
      spawnUnit(world, ctx, 'ally', role, hq.x + 110, clamp(hq.y + offsetY, 120, 840), false);
      ctx.onAnnounce('아군 증원 병력이 본부 앞에 배치되었습니다.');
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
          range: 440,
          damage: 14,
          flashMs: 0,
        });
        spawnSparks(world, pad.x, pad.y, 0x62f2ff, 12, 160);
      }
      ctx.onAnnounce(`자동 포탑 ${world.economy.turretsBuilt}호기가 가동되었습니다.`);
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
      ctx.onAnnounce('체력, 본부 내구도 및 투척 무기가 보급되었습니다.');
      break;
    }
  }

  ctx.emitHud();
  return true;
}

export function applyUnitDamage(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  unit: UnitActor,
  damage: number,
  kbX: number,
  kbY: number,
  fromPlayerOrAlly: boolean,
): void {
  if (!unit.alive || damage <= 0) return;

  let finalDamage = damage;
  let isAmbush = false;
  if (unit.team === 'enemy' && fromPlayerOrAlly) {
    const stealth = computeStealthDamage(damage, unit.awareness.state);
    finalDamage = stealth.damage;
    isAmbush = stealth.isAmbush;
    if (unit.awareness.state !== 'alert') {
      unit.awareness = {
        ...unit.awareness,
        state: 'alert',
        suspicion: 1,
        investigateX: world.playerUnit?.zone.x ?? unit.zone.x,
        investigateY: world.playerUnit?.zone.y ?? unit.zone.y,
        investigateTimerMs: 6500,
      };
    }
  }

  unit.hp -= finalDamage;
  unit.hitFlashMs = 95;
  if (isAmbush) {
    ctx.sound.playAmbush();
    spawnSparks(world, unit.zone.x, unit.zone.y, 0xffe885, 8, 220);
  }

  if (kbX !== 0 || kbY !== 0) {
    unit.zone.x = clamp(
      unit.zone.x + kbX * 0.045,
      unit.radius,
      world.mapConfig.width - unit.radius,
    );
    unit.zone.y = clamp(
      unit.zone.y + kbY * 0.045,
      unit.radius,
      world.mapConfig.height - unit.radius,
    );
  }

  if (fromPlayerOrAlly && unit.team === 'enemy') {
    ctx.sound.playHit(false);
  }

  if (unit.hp <= 0) {
    unit.hp = 0;
    unit.alive = false;
    ctx.removeUnitZone(unit.zone);
    spawnSparks(
      world,
      unit.zone.x,
      unit.zone.y,
      unit.team === 'enemy' ? 0xb3382c : 0x5c7c92,
      12,
      190,
    );
    ctx.addBloodDecal(unit.zone.x, unit.zone.y, unit.team === 'enemy' ? 0x5a1d19 : 0x26323a, 12);

    if (unit.team === 'enemy') {
      world.kills += 1;
      world.score += unit.hvt
        ? 500
        : unit.role === 'heavy'
          ? 300
          : unit.role === 'sniper'
            ? 160
            : 120;
      if (world.startConfig.mode === 'defense') {
        world.economy = {
          ...world.economy,
          gold: world.economy.gold + getKillGold(unit.role),
        };
      }
      ctx.emitHud();
    } else if (unit.isPlayer) {
      ctx.finishBattle(false);
    }
  }
}

export function updateUnits(world: BattleWorldState, ctx: BattleSystemContext, dtMs: number): void {
  const aliveAllies: AITargetView[] = [];
  const aliveEnemies: AITargetView[] = [];

  for (const unit of world.units) {
    if (!unit.alive) continue;
    const view = { id: unit.id, x: unit.zone.x, y: unit.zone.y };
    if (unit.team === 'ally') aliveAllies.push(view);
    else aliveEnemies.push(view);
  }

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
      if (!unit.isPlayer) unit.body.setVelocity(0, 0);
      continue;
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
    const wireSlow = isInBarbedWire(world, unit.zone.x, unit.zone.y) ? 0.52 : 1;
    const speedMult = unit.team === 'enemy' ? world.difficulty.enemySpeedMult : 1;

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
        if (visibleTarget) {
          unit.facing = Math.atan2(visibleTarget.y - unit.zone.y, visibleTarget.x - unit.zone.x);
        }
        const reactionMs = Math.max(120, Math.round(250 / world.difficulty.enemyFireRateMult));
        unit.fireCooldownMs = Math.max(unit.fireCooldownMs, reactionMs);
      }

      if (unit.awareness.state === 'suspicious') {
        const dx = unit.awareness.investigateX - unit.zone.x;
        const dy = unit.awareness.investigateY - unit.zone.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 28) {
          unit.facing = Math.atan2(dy, dx);
          unit.body.setVelocity(
            (dx / dist) * stats.speed * speedMult * 0.6 * wireSlow,
            (dy / dist) * stats.speed * speedMult * 0.6 * wireSlow,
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
            unit.facing = Math.atan2(dy, dx);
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
          unit.facing = Math.atan2(dy, dx);
          unit.body.setVelocity(
            (dx / dist) * stats.speed * speedMult * 0.85 * wireSlow,
            (dy / dist) * stats.speed * speedMult * 0.85 * wireSlow,
          );
        } else {
          unit.body.setVelocity(0, 0);
          unit.facing += Math.sin(timeNowMs * 0.005 + unit.id) * 0.04;
        }
        continue;
      }
    }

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
      },
      {
        player: { x: player.zone.x, y: player.zone.y },
        order: world.squadOrder,
        enemies: unit.team === 'ally' ? aliveEnemies : enemyTargets,
        allies: unit.team === 'ally' ? aliveAllies : aliveEnemies,
        hasLineOfSight: losFn,
      },
    );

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
        const dx = pt.x - unit.zone.x;
        const dy = pt.y - unit.zone.y;
        const d = Math.hypot(dx, dy);
        if (d > 38) {
          decision = { ...decision, moveX: dx / d, moveY: dy / d };
        }
      }
    }

    unit.facing = decision.aimAngle;
    unit.body.setVelocity(
      decision.moveX * stats.speed * speedMult * wireSlow,
      decision.moveY * stats.speed * speedMult * wireSlow,
    );

    unit.fireCooldownMs -= dtMs;
    if (decision.shouldFire && unit.fireCooldownMs <= 0) {
      unit.recoilOffset = 0.85;
      const fireRateMult = unit.team === 'enemy' ? world.difficulty.enemyFireRateMult : 1;
      const dmgMult = unit.team === 'enemy' ? world.difficulty.enemyDamageMult : 1;
      unit.fireCooldownMs = (stats.fireIntervalMs / fireRateMult) * (0.88 + Math.random() * 0.24);
      const jitter = ((Math.random() - 0.5) * stats.spreadDeg * Math.PI) / 180;
      const angle = unit.facing + jitter;
      const mx = unit.zone.x + Math.cos(angle) * (unit.radius + 14);
      const my = unit.zone.y + Math.sin(angle) * (unit.radius + 14);

      world.projectiles.push({
        team: unit.team,
        kind: unit.role === 'heavy' ? 'rocket' : 'bullet',
        x: mx,
        y: my,
        vx: Math.cos(angle) * stats.bulletSpeed,
        vy: Math.sin(angle) * stats.bulletSpeed,
        damage: Math.round(stats.damage * dmgMult),
        radius: unit.role === 'heavy' ? 6 : 3,
        color: unit.team === 'ally' ? 0xffe08a : unit.role === 'heavy' ? 0xff5a45 : 0xff9a8a,
        distanceTraveled: 0,
        maxRange: stats.preferredRange + 260,
        pierceLeft: 0,
        hitIds: new Set<number>(),
        coverDamageMultiplier: unit.role === 'heavy' ? 2.2 : 0.75,
        ignoresCover: false,
        blastRadius: stats.blastRadius ?? 0,
        burnDps: 0,
        burnDurationMs: 0,
        knockback: unit.role === 'heavy' ? 180 : 30,
        trailTimerMs: 0,
        homingTurnRate: 0,
        overclocked: false,
      });

      world.muzzleFlashes.push({
        x: mx,
        y: my,
        angle,
        lifeMs: 48,
        maxLifeMs: 48,
        color: unit.team === 'ally' ? 0xffdf91 : 0xff9e7d,
        size: unit.role === 'heavy' ? 13 : 8,
      });
    }
  }
}
