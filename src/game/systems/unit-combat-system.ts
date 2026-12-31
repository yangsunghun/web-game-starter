import { applySoundStimulus, computeStealthDamage } from '../../core/ai/awareness';
import { ROLE_STATS, type SquadOrder, type UnitRole } from '../../core/ai/squad-ai';
import { applyPersonalShieldDamage, isBlockedByFrontalShield } from '../../core/combat/damage';
import { getKillGold } from '../../core/modes/defense-economy';
import {
  MAX_AMMO_DROPS,
  shouldDropSurvivalAmmo,
} from '../../core/modes/survival-ammo';
import { getWeaponById, MELEE_SPEC } from '../../domain/weapons';
import { getUnitDisplaySize, resolveUnitSpriteKey } from '../renderers/soldier-textures';
import type { UnitActor } from '../types';
import {
  clamp,
  findClosestMeleeTarget,
  type BattleSystemContext,
  type BattleWorldState,
} from '../world-state';
import { spawnFloatingText, spawnSparks } from './fx-system';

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

  const best = findClosestMeleeTarget(world);
  if (best) {
    applyUnitDamage(
      world,
      ctx,
      best,
      MELEE_SPEC.damage,
      Math.cos(player.facing) * 140,
      Math.sin(player.facing) * 140,
      true,
      { bypassShield: true, damageSource: 'melee' },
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

export function applyUnitDamage(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  unit: UnitActor,
  damage: number,
  kbX: number,
  kbY: number,
  fromPlayerOrAlly: boolean,
  opts?: {
    sourceX?: number;
    sourceY?: number;
    bypassShield?: boolean;
    isEmp?: boolean;
    attackerRole?: UnitRole;
    damageSource?: 'weapon' | 'melee' | 'explosion' | 'barrel' | 'throwable';
  },
): void {
  if (!unit.alive || damage <= 0) return;

  unit.cloaked = false;
  const stats = ROLE_STATS[unit.role];

  if (
    stats.frontalShieldArcRad &&
    opts?.sourceX !== undefined &&
    opts?.sourceY !== undefined &&
    isBlockedByFrontalShield(
      opts.sourceX,
      opts.sourceY,
      unit.zone.x,
      unit.zone.y,
      unit.facing,
      stats.frontalShieldArcRad,
      Boolean(opts.bypassShield),
    )
  ) {
    ctx.sound.playShieldRicochet();
    spawnFloatingText(world, unit.zone.x, unit.zone.y - unit.radius - 6, '도탄', '#cfe4ff', 0.9);
    spawnSparks(
      world,
      unit.zone.x + Math.cos(unit.facing) * 14,
      unit.zone.y + Math.sin(unit.facing) * 14,
      0xcfe4ff,
      6,
      180,
    );
    return;
  }

  let finalDamage = damage;
  let isAmbush = false;
  let shieldAbsorbed = 0;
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

  if (unit.maxShieldHp > 0 && (unit.shieldHp > 0 || opts?.isEmp)) {
    const shieldRes = applyPersonalShieldDamage(unit.shieldHp, finalDamage, Boolean(opts?.isEmp));
    unit.shieldHp = shieldRes.nextShieldHp;
    shieldAbsorbed = shieldRes.shieldAbsorbed;
    unit.shieldRegenDelayMs = opts?.isEmp ? 5500 : (stats.personalShieldRegenDelayMs ?? 3200);
    if (shieldRes.shieldAbsorbed > 0) {
      spawnSparks(world, unit.zone.x, unit.zone.y, 0x62f2ff, 6, 170);
    }
    finalDamage = shieldRes.overflowDamage;
  }

  unit.hp -= finalDamage;
  unit.hitFlashMs = 95;
  if (fromPlayerOrAlly && unit.team === 'enemy') {
    const totalDealt = Math.round(finalDamage + shieldAbsorbed);
    if (totalDealt > 0) {
      if (isAmbush) {
        spawnFloatingText(
          world,
          unit.zone.x,
          unit.zone.y - unit.radius - 10,
          `기습 -${totalDealt}`,
          '#ffe484',
          1.15,
        );
      } else if (finalDamage <= 0 && shieldAbsorbed > 0) {
        spawnFloatingText(
          world,
          unit.zone.x,
          unit.zone.y - unit.radius - 8,
          `-${Math.round(shieldAbsorbed)}`,
          '#7aefff',
          0.95,
        );
      } else {
        spawnFloatingText(
          world,
          unit.zone.x,
          unit.zone.y - unit.radius - 8,
          `-${Math.round(finalDamage)}`,
          '#fff4d6',
          1.0,
        );
      }
    }
  }
  if (unit.isPlayer && finalDamage > 0) {
    world.runStats.damageTaken += finalDamage;
    if (opts?.attackerRole) {
      world.runStats.hitsByRole[opts.attackerRole] =
        (world.runStats.hitsByRole[opts.attackerRole] ?? 0) + 1;
    }
  }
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
  } else if (unit.team === 'ally' && finalDamage > 0) {
    ctx.sound.playAllyHit(unit.isPlayer);
    if (unit.isPlayer) {
      ctx.shakeCamera(65, 0.004);
    }
  }

  if (unit.hp <= 0) {
    unit.hp = 0;
    unit.alive = false;
    ctx.removeUnitZone(unit.zone);

    const isRobot = unit.role === 'drone' || unit.role === 'spider_bot';
    const isBlastDeath =
      opts?.damageSource === 'explosion' ||
      opts?.damageSource === 'barrel' ||
      opts?.damageSource === 'throwable';
    const charred = isRobot || unit.burnRemainingMs > 0 || isBlastDeath;
    const kbMag = Math.hypot(kbX, kbY);
    const impactAngle = kbMag > 1 ? Math.atan2(kbY, kbX) : unit.facing + Math.PI;

    if (isRobot) {
      spawnSparks(world, unit.zone.x, unit.zone.y, 0xff9a33, 12, 210);
      spawnSparks(world, unit.zone.x, unit.zone.y, 0x62f2ff, 8, 190);
      ctx.addScorchDecal(unit.zone.x, unit.zone.y, 20);
    } else {
      // Directional blood spray along hit vector + minor gear debris
      const sprayCount = 14 + Math.floor(Math.random() * 5);
      for (let i = 0; i < sprayCount; i += 1) {
        const a = impactAngle + (Math.random() - 0.5) * 1.15;
        const speed = 75 + Math.random() * (isBlastDeath ? 190 : 135);
        const life = 240 + Math.random() * 240;
        const roll = Math.random();
        world.particles.push({
          x: unit.zone.x + Math.cos(a) * 4,
          y: unit.zone.y + Math.sin(a) * 4,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          size: 2.2 + Math.random() * 3.4,
          color: roll < 0.4 ? 0x8f1d18 : roll < 0.78 ? 0x5c110e : 0xb82921,
          lifeMs: life,
          maxLifeMs: life,
          drag: 4.2,
        });
      }
      for (let i = 0; i < 3; i += 1) {
        const a = impactAngle + (Math.random() - 0.5) * 1.8;
        const speed = 60 + Math.random() * 90;
        world.particles.push({
          x: unit.zone.x,
          y: unit.zone.y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          size: 2.6 + Math.random() * 1.8,
          color: 0x3b3830,
          lifeMs: 360 + Math.random() * 160,
          maxLifeMs: 520,
          drag: 3.4,
        });
      }
      ctx.addBloodDecal(
        unit.zone.x + Math.cos(impactAngle) * 5,
        unit.zone.y + Math.sin(impactAngle) * 5,
        0x5a1310,
        13,
      );
    }

    // Push tumbling corpse that collapses into a sprawled fallen-soldier pose
    if (world.corpses.length >= 28) world.corpses.shift();
    const slideSpeed = isBlastDeath ? 140 + Math.random() * 80 : 75 + Math.random() * 80;
    const isUnarmedPlayer = unit.isPlayer && world.weaponController.isActiveSlotEmpty();
    world.corpses.push({
      id: world.nextId++,
      x: unit.zone.x,
      y: unit.zone.y,
      vx: Math.cos(impactAngle) * slideSpeed,
      vy: Math.sin(impactAngle) * slideSpeed,
      angle: unit.facing + (Math.random() - 0.5) * 0.4,
      fallAngle: impactAngle + (Math.random() - 0.5) * 0.35,
      spin: (Math.random() > 0.5 ? 1 : -1) * (1.2 + Math.random() * 1.4),
      displaySize: getUnitDisplaySize(unit.role, unit.isPlayer),
      spriteKey: resolveUnitSpriteKey(
        world.startConfig.era,
        unit.team,
        unit.role,
        isUnarmedPlayer,
        unit.id,
      ),
      era: world.startConfig.era,
      team: unit.team,
      role: unit.role,
      isRobot,
      charred,
      ageMs: 0,
      collapseMs: 340,
      maxLifeMs: 22000,
      bloodPoolRadius: 0,
      maxBloodPoolRadius: isRobot ? 16 : 19 + Math.random() * 9,
      bloodSeed: Math.random() * Math.PI * 2,
      smokeTimerMs: 120,
    });

    ctx.sound.playUnitDeath(isRobot, unit.team === 'ally');

    if (stats.explodesOnDeath) {
      const exp = stats.explodesOnDeath;
      ctx.delayCall(40, () => {
        ctx.triggerExplosion(
          unit.zone.x,
          unit.zone.y,
          exp.radius,
          exp.damage,
          1.8,
          220,
          unit.role === 'flamer',
        );
      });
    }

    if (unit.team === 'enemy') {
      world.kills += 1;
      const canDropWeapon =
        unit.role !== 'drone' &&
        unit.role !== 'spider_bot' &&
        unit.role !== 'katana_rusher' &&
        unit.role !== 'cyber_blade' &&
        unit.role !== 'infected';
      if (canDropWeapon) {
        const spec = getWeaponById(unit.weaponId);
        if (world.droppedWeapons.length >= 36) world.droppedWeapons.shift();
        const dropAmmo = spec.useHeat
          ? Math.max(4, Math.round(spec.magSize * 0.45))
          : Math.max(1, Math.round(spec.magSize * (0.55 + Math.random() * 0.45)));
        const dropReserve = spec.useHeat
          ? 0
          : Math.max(spec.magSize, Math.round(spec.reserveAmmo * 0.5));
        world.droppedWeapons.push({
          id: world.nextId++,
          weaponId: unit.weaponId,
          x: unit.zone.x,
          y: unit.zone.y,
          angle: Math.random() * Math.PI * 2,
          ammo: dropAmmo,
          reserveAmmo: dropReserve,
          pickupLockMs: 0,
        });
      } else if (unit.role === 'infected' && shouldDropSurvivalAmmo()) {
        if (world.ammoDrops.length >= MAX_AMMO_DROPS) world.ammoDrops.shift();
        world.ammoDrops.push({
          id: world.nextId++,
          x: unit.zone.x,
          y: unit.zone.y,
          pickupLockMs: 420,
        });
      }
      world.runStats.killsByRole[unit.role] = (world.runStats.killsByRole[unit.role] ?? 0) + 1;
      if (opts?.damageSource === 'melee') world.runStats.meleeKills += 1;
      if (isAmbush) world.runStats.ambushKills += 1;
      if (opts?.damageSource === 'explosion') world.runStats.explosionKills += 1;
      if (opts?.damageSource === 'barrel') world.runStats.barrelKills += 1;
      if (opts?.damageSource === 'throwable') world.runStats.throwableKills += 1;
      if (opts?.isEmp && (unit.role === 'drone' || unit.role === 'spider_bot')) {
        world.runStats.empDisables += 1;
      }
      world.score += unit.hvt
        ? 500
        : unit.role === 'heavy' || unit.role === 'shield_heavy'
          ? 300
          : unit.role === 'riot_shield' || unit.role === 'cyber_blade' || unit.role === 'flamer'
            ? 200
            : unit.role === 'sniper' || unit.role === 'laser_sniper' || unit.role === 'grenadier'
              ? 170
              : unit.role === 'katana_rusher'
                ? 150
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
