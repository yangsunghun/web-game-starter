import { computeExplosionFalloff, segmentIntersectsRect } from '../../core/combat/damage';
import { applyEmpToCover, damageCover, type CoverEntity } from '../../core/cover/cover-system';
import type { CoverRecord, UnitActor } from '../types';
import { clamp, type BattleSystemContext, type BattleWorldState } from '../world-state';
import { spawnFloatingText, spawnSparks } from './fx-system';
import { applyUnitDamage, emitNoise } from './unit-combat-system';

export function tryThrowGrenade(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  player: UnitActor,
): void {
  if (world.grenadesLeft <= 0 || world.grenadeCooldownMs > 0) return;
  world.grenadesLeft -= 1;
  world.grenadeCooldownMs = world.throwableSpec.cooldownMs;

  const dx = world.aimWorldX - player.zone.x;
  const dy = world.aimWorldY - player.zone.y;
  const dist = Math.hypot(dx, dy);
  const angle = dist > 4 ? Math.atan2(dy, dx) : player.facing;
  const targetDist = clamp(dist, 75, 460);
  const fuseSec = Math.max(0.25, world.throwableSpec.fuseMs / 1000);
  const drag = Math.max(0.1, world.throwableSpec.drag);
  const travelFactor = Math.max(0.25, (1 - Math.exp(-drag * fuseSec)) / drag);
  const speed = clamp(targetDist / travelFactor, 150, world.throwableSpec.throwSpeed * 1.25);

  world.grenades.push({
    x: player.zone.x + Math.cos(angle) * 20,
    y: player.zone.y + Math.sin(angle) * 20,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    fuseMs: world.throwableSpec.fuseMs,
    maxFuseMs: world.throwableSpec.fuseMs,
    radius: 6,
  });

  ctx.sound.playReload();
  ctx.emitHud();
}

export function updateGrenades(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  dtMs: number,
  dtSec: number,
): void {
  const { width, height } = world.mapConfig;

  for (let i = world.grenades.length - 1; i >= 0; i -= 1) {
    const g = world.grenades[i]!;
    const prevX = g.x;
    const prevY = g.y;
    const dragFactor = Math.max(0, 1 - world.throwableSpec.drag * dtSec);
    g.vx *= dragFactor;
    g.vy *= dragFactor;
    g.x += g.vx * dtSec;
    g.y += g.vy * dtSec;
    g.fuseMs -= dtMs;

    if (g.x < g.radius) {
      g.x = g.radius;
      g.vx = Math.abs(g.vx) * 0.55;
      ctx.sound.playGrenadeBounce();
    } else if (g.x > width - g.radius) {
      g.x = width - g.radius;
      g.vx = -Math.abs(g.vx) * 0.55;
      ctx.sound.playGrenadeBounce();
    }
    if (g.y < g.radius) {
      g.y = g.radius;
      g.vy = Math.abs(g.vy) * 0.55;
      ctx.sound.playGrenadeBounce();
    } else if (g.y > height - g.radius) {
      g.y = height - g.radius;
      g.vy = -Math.abs(g.vy) * 0.55;
      ctx.sound.playGrenadeBounce();
    }

    for (const record of world.coverRecords) {
      const c = record.entity;
      if (c.destroyed || c.kind !== 'wall') continue;
      if (segmentIntersectsRect(prevX, prevY, g.x, g.y, c)) {
        const dx = Math.abs(prevX - c.x) / (c.width / 2);
        const dy = Math.abs(prevY - c.y) / (c.height / 2);
        if (dx > dy) g.vx *= -0.5;
        else g.vy *= -0.5;
        g.x = prevX;
        g.y = prevY;
        ctx.sound.playGrenadeBounce();
        break;
      }
    }

    if (g.fuseMs <= 0) {
      detonateThrowable(world, ctx, g.x, g.y);
      world.grenades.splice(i, 1);
    }
  }
}

export function detonateThrowable(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  x: number,
  y: number,
): void {
  const spec = world.throwableSpec;
  if (spec.emp) {
    ctx.sound.playEmp();
    ctx.shakeCamera(150, 0.009);
    world.explosions.push({
      x,
      y,
      radius: spec.blastRadius,
      lifeMs: 420,
      maxLifeMs: 420,
      color: 0x62f2ff,
      ringOnly: true,
    });
    spawnSparks(world, x, y, 0x62f2ff, 22, 270);

    for (const record of world.coverRecords) {
      const dist = Math.hypot(record.entity.x - x, record.entity.y - y);
      if (dist <= spec.blastRadius && applyEmpToCover(record.entity)) {
        removeCoverBody(world, ctx, record);
        spawnSparks(world, record.entity.x, record.entity.y, 0x92f7ff, 12, 200);
      }
    }
    for (const et of world.enemyTurrets) {
      if (!et.alive) continue;
      if (Math.hypot(et.x - x, et.y - y) <= spec.blastRadius) {
        et.alive = false;
        et.hp = 0;
        world.runStats.empDisables += 1;
        spawnSparks(world, et.x, et.y, 0x62f2ff, 16, 230);
      }
    }
    for (const unit of world.units) {
      if (!unit.alive || unit.team !== 'enemy') continue;
      const dist = Math.hypot(unit.zone.x - x, unit.zone.y - y);
      if (dist <= spec.blastRadius) {
        unit.cloaked = false;
        unit.stunRemainingMs = Math.max(unit.stunRemainingMs, spec.stunMs);
        const empDmg =
          unit.role === 'drone' || unit.role === 'spider_bot'
            ? Math.max(spec.maxDamage, unit.maxHp)
            : spec.maxDamage;
        applyUnitDamage(world, ctx, unit, empDmg, 0, 0, true, {
          bypassShield: true,
          isEmp: true,
        });
      }
    }
    return;
  }

  if (spec.stunMs > 0) {
    ctx.sound.playFlashbang();
    ctx.shakeCamera(110, 0.007);
    world.explosions.push({
      x,
      y,
      radius: spec.blastRadius,
      lifeMs: 380,
      maxLifeMs: 380,
      color: 0xfff8c8,
      ringOnly: true,
    });
    spawnSparks(world, x, y, 0xffffff, 18, 250);
    for (const unit of world.units) {
      if (!unit.alive || unit.team !== 'enemy') continue;
      const dist = Math.hypot(unit.zone.x - x, unit.zone.y - y);
      if (dist <= spec.blastRadius) {
        unit.cloaked = false;
        unit.stunRemainingMs = Math.max(unit.stunRemainingMs, spec.stunMs);
        const empDmg =
          unit.role === 'drone' || unit.role === 'spider_bot'
            ? Math.max(spec.maxDamage, unit.maxHp)
            : spec.maxDamage;
        applyUnitDamage(world, ctx, unit, empDmg, 0, 0, true, {
          bypassShield: true,
          isEmp: true,
        });
      }
    }
    return;
  }

  triggerExplosion(
    world,
    ctx,
    x,
    y,
    spec.blastRadius,
    spec.maxDamage,
    spec.coverDamageMultiplier,
    spec.knockback,
    true,
    'throwable',
  );
}

export function triggerExplosion(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  x: number,
  y: number,
  radius: number,
  maxDamage: number,
  coverMultiplier: number,
  knockback: number,
  fromPlayerOrAlly: boolean,
  damageSource: 'explosion' | 'barrel' | 'throwable' = 'explosion',
): void {
  ctx.sound.playExplosion(radius / 120);
  emitNoise(world, ctx, x, y, 720, 0xff8a30);
  ctx.shakeCamera(180, Math.min(0.018, (radius / 120) * 0.011));
  ctx.addScorchDecal(x, y, radius);

  world.explosions.push({
    x,
    y,
    radius,
    lifeMs: 360,
    maxLifeMs: 360,
    color: world.startConfig.era === 'future' ? 0x62f2ff : 0xff8a30,
  });
  spawnSparks(world, x, y, 0xffc14d, 18, 280);
  spawnSparks(world, x, y, 0x3b352e, 10, 190);

  for (const unit of world.units) {
    if (!unit.alive) continue;
    // Barricade shields defenders on its western side from eastern enemy explosions
    if (
      !fromPlayerOrAlly &&
      world.startConfig.mode === 'defense' &&
      world.mapConfig.hq &&
      x >= world.mapConfig.hq.x - world.mapConfig.hq.width / 2 &&
      unit.team === 'ally' &&
      unit.zone.x < world.mapConfig.hq.x - world.mapConfig.hq.width / 2
    ) {
      continue;
    }
    const dist = Math.hypot(unit.zone.x - x, unit.zone.y - y);
    if (dist > radius) continue;
    let dmg = computeExplosionFalloff(dist, radius, maxDamage);
    if (fromPlayerOrAlly && unit.team === 'ally') {
      dmg = Math.round(dmg * (unit.isPlayer ? 0.22 : 0.15));
    }
    const nx = dist > 0.1 ? (unit.zone.x - x) / dist : 1;
    const ny = dist > 0.1 ? (unit.zone.y - y) / dist : 0;
    const falloff = 1 - 0.6 * (dist / radius);
    applyUnitDamage(
      world,
      ctx,
      unit,
      dmg,
      nx * knockback * falloff,
      ny * knockback * falloff,
      fromPlayerOrAlly,
      { bypassShield: true, damageSource },
    );
  }

  if (
    !fromPlayerOrAlly &&
    world.startConfig.mode !== 'defense' &&
    world.mapConfig.hq &&
    world.hqHp > 0
  ) {
    const dist = Math.hypot(world.mapConfig.hq.x - x, world.mapConfig.hq.y - y);
    if (dist <= radius + 48) {
      applyHqDamage(world, ctx, computeExplosionFalloff(dist, radius + 48, maxDamage));
    }
  }

  for (const et of world.enemyTurrets) {
    if (!et.alive) continue;
    const dist = Math.hypot(et.x - x, et.y - y);
    if (dist > radius + 20) continue;
    const dmg = Math.round(computeExplosionFalloff(dist, radius + 20, maxDamage) * 1.35);
    if (dmg <= 0) continue;
    et.hp -= dmg;
    et.flashMs = 110;
    if (et.hp <= 0) {
      et.alive = false;
      et.hp = 0;
      world.kills += 1;
      world.score += 220;
      world.runStats.kills += 1;
      world.runStats.explosionKills += 1;
      spawnSparks(world, et.x, et.y, 0xff9a33, 24, 280);
    }
  }

  const pendingBarrels: CoverEntity[] = [];
  for (const record of world.coverRecords) {
    if (record.entity.destroyed) continue;
    const dist = Math.hypot(record.entity.x - x, record.entity.y - y);
    if (dist > radius + Math.max(record.entity.width, record.entity.height) * 0.4) continue;
    const dmg = computeExplosionFalloff(dist, radius + 24, maxDamage);
    if (dmg > 0) {
      const result = damageCover(record.entity, dmg, coverMultiplier);
      if (result.appliedDamage > 0) world.coverDirty = true;
      if (result.destroyed) {
        removeCoverBody(world, ctx, record);
        spawnSparks(world, record.entity.x, record.entity.y, 0x8f7349, 10, 180);
        if (result.triggeredExplosion) {
          pendingBarrels.push(record.entity);
        }
      }
    }
  }

  for (const barrel of pendingBarrels) {
    ctx.delayCall(90, () => {
      if (world.ended) return;
      triggerExplosion(
        world,
        ctx,
        barrel.x,
        barrel.y,
        barrel.stats.blastRadius,
        barrel.stats.blastDamage,
        2.6,
        260,
        true,
        'barrel',
      );
    });
  }
}

export function applyHqDamage(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  damage: number,
  hitX?: number,
  hitY?: number,
): void {
  if (world.ended || world.hqHp <= 0 || damage <= 0) return;
  const applied = Math.round(damage);
  world.hqHp = Math.max(0, world.hqHp - applied);
  world.hqHitFlashMs = 110;
  ctx.sound.playHit(true);
  ctx.shakeCamera(60, 0.0035);
  const hq = world.mapConfig.hq;
  const fx = hitX ?? hq?.x ?? 228;
  const fy = hitY ?? hq?.y ?? 290;
  spawnFloatingText(world, fx - 10, fy - 12, `-${applied}`, '#ff9b52', 1.05);
  if (world.hqHp <= 0) {
    if (hq) {
      for (let by = hq.y - hq.height / 2 + 40; by < hq.y + hq.height / 2; by += 84) {
        spawnSparks(world, hq.x, by, 0xd4b483, 12, 230);
        spawnSparks(world, hq.x, by, 0xff9a33, 8, 210);
      }
    } else if (world.hqZone) {
      spawnSparks(world, world.hqZone.x, world.hqZone.y, 0xff9a33, 24, 280);
    }
    ctx.finishBattle(false);
  }
}

export function applyCoverDamage(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  record: CoverRecord,
  rawDamage: number,
  multiplier: number,
): void {
  const result = damageCover(record.entity, rawDamage, multiplier);
  if (result.appliedDamage > 0) world.coverDirty = true;
  if (!result.destroyed) return;

  removeCoverBody(world, ctx, record);
  spawnSparks(world, record.entity.x, record.entity.y, 0x9a7a4f, 10, 175);
  if (result.triggeredExplosion) {
    triggerExplosion(
      world,
      ctx,
      record.entity.x,
      record.entity.y,
      record.entity.stats.blastRadius,
      record.entity.stats.blastDamage,
      2.6,
      260,
      true,
      'barrel',
    );
  }
}

export function removeCoverBody(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  record: CoverRecord,
): void {
  ctx.removeCoverZone(record.zone);
  world.coverDirty = true;
  world.navGridDirty = true;
}
