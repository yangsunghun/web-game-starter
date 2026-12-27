import {
  computeExplosionFalloff,
  findChainTargets,
  segmentCircleHit,
  segmentIntersectsRect,
  steerHomingAngle,
} from '../../core/combat/damage';
import { applyEmpToCover, damageCover, type CoverEntity } from '../../core/cover/cover-system';
import { getWeaponNoiseRadius, type WeaponSpec } from '../../domain/weapons';
import type { CoverRecord, UnitActor } from '../types';
import { clamp, type BattleSystemContext, type BattleWorldState } from '../world-state';
import { pushLightningBolt, spawnSparks } from './fx-system';
import { applyUnitDamage, emitNoise } from './unit-system';

export function handlePlayerShot(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  player: UnitActor,
  weapon: WeaponSpec,
  anglesRad: number[],
  damageMultiplier: number,
  overclocked: boolean,
): void {
  const muzzleDist = player.radius + weapon.barrelLength * 0.72;
  const mx = player.zone.x + Math.cos(player.facing) * muzzleDist;
  const my = player.zone.y + Math.sin(player.facing) * muzzleDist;

  ctx.sound.playWeaponFire(weapon.id);
  emitNoise(
    world,
    ctx,
    player.zone.x,
    player.zone.y,
    getWeaponNoiseRadius(weapon),
    weapon.suppressed ? 0xcfe8c8 : 0xffb36b,
  );
  player.recoilOffset = 1;
  if (weapon.projectileKind === 'bullet' || weapon.projectileKind === 'pellet') {
    const ejectAngle = player.facing + Math.PI / 2 + (Math.random() - 0.5) * 0.45;
    const ejectSpeed = 65 + Math.random() * 55;
    world.shellCasings.push({
      x: player.zone.x + Math.cos(player.facing) * 8,
      y: player.zone.y + Math.sin(player.facing) * 8,
      vx: Math.cos(ejectAngle) * ejectSpeed,
      vy: Math.sin(ejectAngle) * ejectSpeed,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 16,
      lifeMs: 2600,
      maxLifeMs: 2600,
    });
    if (world.shellCasings.length > 45) world.shellCasings.shift();
  }
  ctx.shakeCamera(
    weapon.id === 'bazooka' || weapon.id === 'railgun' || weapon.id === 'sniper' ? 130 : 52,
    Math.min(0.012, weapon.recoilKick * 0.0011),
  );

  world.muzzleFlashes.push({
    x: mx,
    y: my,
    angle: player.facing,
    lifeMs: 65,
    maxLifeMs: 65,
    color: overclocked ? 0xffffff : weapon.color,
    size:
      weapon.id === 'shotgun' || weapon.id === 'bazooka' || weapon.id === 'railgun'
        ? 16
        : weapon.id === 'sniper'
          ? 14
          : 10,
  });

  if (weapon.projectileKind === 'rail') {
    fireRailgunBeam(
      world,
      ctx,
      mx,
      my,
      player.zone.x,
      player.zone.y,
      anglesRad[0] ?? player.facing,
      weapon,
      damageMultiplier,
    );
    ctx.emitHud();
    return;
  }

  if (weapon.projectileKind === 'arc') {
    fireArcCannon(
      world,
      ctx,
      mx,
      my,
      player.zone.x,
      player.zone.y,
      anglesRad[0] ?? player.facing,
      weapon,
      damageMultiplier,
    );
    ctx.emitHud();
    return;
  }

  const aimDist = Math.hypot(world.aimWorldX - mx, world.aimWorldY - my);

  for (const angle of anglesRad) {
    const speed = weapon.projectileSpeed;
    const radius =
      weapon.projectileKind === 'flame'
        ? 10
        : weapon.projectileKind === 'rocket' || weapon.projectileKind === 'arc_grenade'
          ? 7
          : weapon.projectileKind === 'homing'
            ? 5.5
            : weapon.projectileKind === 'pellet'
              ? 3
              : overclocked
                ? 5
                : 3.5;

    const maxRange =
      weapon.projectileKind === 'arc_grenade' ? clamp(aimDist, 140, weapon.range) : weapon.range;

    world.projectiles.push({
      team: 'ally',
      kind: weapon.projectileKind,
      x: mx,
      y: my,
      originX: player.zone.x,
      originY: player.zone.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      damage: Math.round(weapon.damage * damageMultiplier),
      radius,
      color: overclocked ? 0xffffff : weapon.color,
      distanceTraveled: 0,
      maxRange,
      pierceLeft: weapon.pierceCount,
      hitIds: new Set<number>(),
      coverDamageMultiplier: weapon.coverDamageMultiplier,
      ignoresCover: Boolean(weapon.ignoresCover),
      blastRadius: weapon.blastRadius ?? 0,
      burnDps: weapon.burnDps ?? 0,
      burnDurationMs: weapon.burnDurationMs ?? 0,
      knockback: weapon.knockback,
      trailTimerMs: 0,
      homingTurnRate: weapon.homingTurnRate ?? 0,
      overclocked,
    });
  }

  ctx.emitHud();
}

export function fireRailgunBeam(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  startX: number,
  startY: number,
  hitStartX: number,
  hitStartY: number,
  angle: number,
  weapon: WeaponSpec,
  damageMultiplier: number,
): void {
  const endX = startX + Math.cos(angle) * weapon.range;
  const endY = startY + Math.sin(angle) * weapon.range;
  const scaledDamage = Math.round(weapon.damage * damageMultiplier);

  world.beams.push({
    x1: startX,
    y1: startY,
    x2: endX,
    y2: endY,
    color: weapon.color,
    lifeMs: 280,
    maxLifeMs: 280,
    width: 6 + Math.min(1.4, damageMultiplier) * 5,
  });

  const hits: { unit: UnitActor; t: number }[] = [];
  for (const unit of world.units) {
    if (!unit.alive || unit.team !== 'enemy') continue;
    const result = segmentCircleHit(
      hitStartX,
      hitStartY,
      endX,
      endY,
      unit.zone.x,
      unit.zone.y,
      unit.radius + 5,
    );
    if (result.hit) hits.push({ unit, t: result.t });
  }
  hits.sort((a, b) => a.t - b.t);
  for (const { unit } of hits) {
    applyUnitDamage(
      world,
      ctx,
      unit,
      scaledDamage,
      Math.cos(angle) * weapon.knockback,
      Math.sin(angle) * weapon.knockback,
      true,
      { bypassShield: true },
    );
    spawnSparks(world, unit.zone.x, unit.zone.y, 0x62f2ff, 8, 220);
  }

  for (const record of world.coverRecords) {
    if (record.entity.destroyed) continue;
    if (segmentIntersectsRect(startX, startY, endX, endY, record.entity)) {
      applyCoverDamage(world, ctx, record, scaledDamage, weapon.coverDamageMultiplier);
      spawnSparks(world, record.entity.x, record.entity.y, 0x62f2ff, 5, 160);
    }
  }
}

export function fireArcCannon(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  startX: number,
  startY: number,
  hitStartX: number,
  hitStartY: number,
  angle: number,
  weapon: WeaponSpec,
  damageMultiplier: number,
): void {
  const endX = startX + Math.cos(angle) * weapon.range;
  const endY = startY + Math.sin(angle) * weapon.range;
  const scaledDamage = Math.round(weapon.damage * damageMultiplier);

  let firstHit: { unit: UnitActor; t: number } | null = null;
  for (const unit of world.units) {
    if (!unit.alive || unit.team !== 'enemy') continue;
    const res = segmentCircleHit(
      hitStartX,
      hitStartY,
      endX,
      endY,
      unit.zone.x,
      unit.zone.y,
      unit.radius + 14,
    );
    if (res.hit && (!firstHit || res.t < firstHit.t)) {
      firstHit = { unit, t: res.t };
    }
  }

  if (!firstHit) {
    pushLightningBolt(world, startX, startY, endX, endY, weapon.color);
    return;
  }

  const origin = firstHit.unit;
  pushLightningBolt(world, startX, startY, origin.zone.x, origin.zone.y, weapon.color);
  applyUnitDamage(
    world,
    ctx,
    origin,
    scaledDamage,
    Math.cos(angle) * weapon.knockback,
    Math.sin(angle) * weapon.knockback,
    true,
    { bypassShield: true },
  );
  spawnSparks(world, origin.zone.x, origin.zone.y, weapon.color, 7, 190);

  const candidates = world.units
    .filter((u) => u.alive && u.team === 'enemy')
    .map((u) => ({ id: u.id, x: u.zone.x, y: u.zone.y }));
  const chains = findChainTargets(
    origin.id,
    origin.zone.x,
    origin.zone.y,
    candidates,
    weapon.chainCount ?? 3,
    weapon.chainRange ?? 175,
  );

  let prevX = origin.zone.x;
  let prevY = origin.zone.y;
  for (const target of chains) {
    const unit = world.units.find((u) => u.id === target.id && u.alive);
    if (!unit) continue;
    pushLightningBolt(world, prevX, prevY, unit.zone.x, unit.zone.y, weapon.color);
    applyUnitDamage(world, ctx, unit, Math.round(scaledDamage * 0.78), 0, 0, true, {
      bypassShield: true,
    });
    spawnSparks(world, unit.zone.x, unit.zone.y, weapon.color, 6, 175);
    prevX = unit.zone.x;
    prevY = unit.zone.y;
  }
}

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
  const speedFactor = clamp(dist / 260, 0.45, 1.05);
  const speed = world.throwableSpec.throwSpeed * speedFactor;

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

export function updateProjectiles(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  dtMs: number,
  dtSec: number,
): void {
  const { width, height } = world.mapConfig;

  for (let i = world.projectiles.length - 1; i >= 0; i -= 1) {
    const p = world.projectiles[i]!;

    // Homing missile steering
    if (p.kind === 'homing' && p.homingTurnRate > 0) {
      let bestEnemy: UnitActor | null = null;
      let bestDist = 620;
      for (const u of world.units) {
        if (!u.alive || u.team === p.team) continue;
        const d = Math.hypot(u.zone.x - p.x, u.zone.y - p.y);
        if (d < bestDist) {
          bestDist = d;
          bestEnemy = u;
        }
      }
      if (bestEnemy) {
        const speed = Math.hypot(p.vx, p.vy);
        const curAngle = Math.atan2(p.vy, p.vx);
        const nextAngle = steerHomingAngle(
          curAngle,
          p.x,
          p.y,
          bestEnemy.zone.x,
          bestEnemy.zone.y,
          p.homingTurnRate * dtSec,
        );
        p.vx = Math.cos(nextAngle) * speed;
        p.vy = Math.sin(nextAngle) * speed;
      }
    }

    const prevX = p.originX ?? p.x;
    const prevY = p.originY ?? p.y;
    p.originX = undefined;
    p.originY = undefined;
    p.x += p.vx * dtSec;
    p.y += p.vy * dtSec;
    p.distanceTraveled += Math.hypot(p.vx * dtSec, p.vy * dtSec);

    if (p.kind === 'rocket' || p.kind === 'homing') {
      p.trailTimerMs -= dtMs;
      if (p.trailTimerMs <= 0) {
        p.trailTimerMs = 28;
        world.particles.push({
          x: p.x,
          y: p.y,
          vx: (Math.random() - 0.5) * 24,
          vy: (Math.random() - 0.5) * 24,
          size: p.kind === 'homing' ? 3.5 : 4 + Math.random() * 4,
          color: p.kind === 'homing' ? 0xff92f8 : Math.random() > 0.4 ? 0xb5b8a8 : 0xff9a44,
          lifeMs: 240,
          maxLifeMs: 240,
          drag: 2.2,
        });
      }
    }

    if (p.x < 0 || p.x > width || p.y < 0 || p.y > height || p.distanceTraveled >= p.maxRange) {
      if (p.blastRadius > 0) {
        triggerExplosion(
          world,
          ctx,
          p.x,
          p.y,
          p.blastRadius,
          p.damage,
          p.coverDamageMultiplier,
          p.knockback,
          p.team === 'ally',
        );
      }
      world.projectiles.splice(i, 1);
      continue;
    }

    if (p.team === 'enemy' && world.mapConfig.hq && world.hqHp > 0) {
      if (segmentIntersectsRect(prevX, prevY, p.x, p.y, world.mapConfig.hq)) {
        applyHqDamage(world, ctx, p.damage);
        if (p.blastRadius > 0) {
          triggerExplosion(
            world,
            ctx,
            p.x,
            p.y,
            p.blastRadius,
            p.damage,
            p.coverDamageMultiplier,
            p.knockback,
            false,
          );
        } else {
          spawnSparks(world, p.x, p.y, 0xffd262, 4, 130);
        }
        world.projectiles.splice(i, 1);
        continue;
      }
    }

    let consumed = false;
    for (const record of world.coverRecords) {
      const c = record.entity;
      if (c.destroyed) continue;
      // Arc grenades fly over low cover (sandbags/crates) and only stop on solid walls.
      if (p.kind === 'arc_grenade' && c.kind !== 'wall') continue;
      const blocks = p.kind === 'flame' ? c.stats.blocksFlame : c.stats.blocksBullets;
      if (!blocks) continue;

      if (segmentIntersectsRect(prevX, prevY, p.x, p.y, c)) {
        if (p.blastRadius > 0) {
          triggerExplosion(
            world,
            ctx,
            p.x,
            p.y,
            p.blastRadius,
            p.damage,
            p.coverDamageMultiplier,
            p.knockback,
            p.team === 'ally',
          );
          consumed = true;
          break;
        }
        if (!p.ignoresCover) {
          applyCoverDamage(world, ctx, record, p.damage, p.coverDamageMultiplier);
          ctx.sound.playHit(true);
          spawnSparks(
            world,
            p.x,
            p.y,
            c.kind === 'energy_barrier' ? 0x62f2ff : c.kind === 'crate' ? 0xb08452 : 0xd4c69c,
            3,
            120,
          );
          consumed = true;
          break;
        }
      }
    }

    if (consumed) {
      world.projectiles.splice(i, 1);
      continue;
    }

    const speed = Math.hypot(p.vx, p.vy) || 1;
    if (p.team === 'ally') {
      let hitTurret = false;
      for (const et of world.enemyTurrets) {
        if (!et.alive) continue;
        const thit = segmentCircleHit(prevX, prevY, p.x, p.y, et.x, et.y, 18 + p.radius);
        if (!thit.hit) continue;
        et.hp -= p.damage;
        et.flashMs = 80;
        spawnSparks(world, et.x, et.y, 0x62f2ff, 5, 160);
        ctx.sound.playHit(true);
        if (et.hp <= 0) {
          et.alive = false;
          world.kills += 1;
          world.score += 180;
          spawnSparks(world, et.x, et.y, 0xff9a33, 18, 250);
        }
        hitTurret = true;
        break;
      }
      if (hitTurret) {
        world.projectiles.splice(i, 1);
        continue;
      }
    }
    for (const unit of world.units) {
      if (!unit.alive || unit.team === p.team || p.hitIds.has(unit.id)) continue;
      const hit = segmentCircleHit(
        prevX,
        prevY,
        p.x,
        p.y,
        unit.zone.x,
        unit.zone.y,
        unit.radius + p.radius,
      );
      if (!hit.hit) continue;

      p.hitIds.add(unit.id);

      if (p.blastRadius > 0) {
        const hitX = prevX + (p.x - prevX) * hit.t;
        const hitY = prevY + (p.y - prevY) * hit.t;
        triggerExplosion(
          world,
          ctx,
          hitX,
          hitY,
          p.blastRadius,
          p.damage,
          p.coverDamageMultiplier,
          p.knockback,
          p.team === 'ally',
          'explosion',
        );
        consumed = true;
        break;
      }

      const nx = p.vx / speed;
      const ny = p.vy / speed;
      applyUnitDamage(
        world,
        ctx,
        unit,
        p.damage,
        nx * p.knockback,
        ny * p.knockback,
        p.team === 'ally',
        {
          sourceX: prevX,
          sourceY: prevY,
          bypassShield: p.kind === 'flame' || p.blastRadius > 0 || p.ignoresCover,
          attackerRole: p.sourceRole,
        },
      );
      if (p.burnDps > 0 && p.burnDurationMs > 0) {
        unit.burnDps = Math.max(unit.burnDps, p.burnDps);
        unit.burnRemainingMs = Math.max(unit.burnRemainingMs, p.burnDurationMs);
      }
      spawnSparks(
        world,
        unit.zone.x,
        unit.zone.y,
        p.overclocked ? 0x62f2ff : unit.team === 'enemy' ? 0xff9b7a : 0xffd67a,
        4,
        150,
      );

      if (p.pierceLeft > 0) {
        p.pierceLeft -= 1;
      } else {
        consumed = true;
        break;
      }
    }

    if (consumed) {
      world.projectiles.splice(i, 1);
    }
  }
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
      if (c.destroyed) continue;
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

  if (!fromPlayerOrAlly && world.mapConfig.hq && world.hqHp > 0) {
    const dist = Math.hypot(world.mapConfig.hq.x - x, world.mapConfig.hq.y - y);
    if (dist <= radius + 48) {
      applyHqDamage(world, ctx, computeExplosionFalloff(dist, radius + 48, maxDamage));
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
): void {
  if (world.ended || world.hqHp <= 0 || damage <= 0) return;
  world.hqHp = Math.max(0, world.hqHp - damage);
  world.hqHitFlashMs = 110;
  ctx.sound.playHit(true);
  if (world.hqHp <= 0) {
    if (world.hqZone) {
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
}
