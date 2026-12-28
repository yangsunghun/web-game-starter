import type { UnitActor } from '../types';
import {
  worldHasLineOfSight,
  type BattleSystemContext,
  type BattleWorldState,
} from '../world-state';

function angleDiff(a: number, b: number): number {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

export function updateTurrets(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  dtMs: number,
): void {
  for (const turret of world.turrets) {
    if (turret.flashMs > 0) turret.flashMs = Math.max(0, turret.flashMs - dtMs);
    turret.cooldownMs -= dtMs;

    let bestEnemy: UnitActor | null = null;
    let bestDist = turret.range;
    for (const unit of world.units) {
      if (!unit.alive || unit.team !== 'enemy') continue;
      const d = Math.hypot(unit.zone.x - turret.x, unit.zone.y - turret.y);
      if (
        d < bestDist &&
        worldHasLineOfSight(world, turret.x, turret.y, unit.zone.x, unit.zone.y)
      ) {
        bestDist = d;
        bestEnemy = unit;
      }
    }

    if (!bestEnemy) continue;
    turret.angle = Math.atan2(bestEnemy.zone.y - turret.y, bestEnemy.zone.x - turret.x);
    if (turret.cooldownMs <= 0) {
      turret.cooldownMs = 290;
      turret.flashMs = 55;
      const mx = turret.x + Math.cos(turret.angle) * 22;
      const my = turret.y + Math.sin(turret.angle) * 22;
      ctx.sound.playTurretFire();
      world.projectiles.push({
        team: 'ally',
        kind: 'bullet',
        x: mx,
        y: my,
        vx: Math.cos(turret.angle) * 500,
        vy: Math.sin(turret.angle) * 500,
        damage: turret.damage,
        radius: 3,
        color: 0x62f2ff,
        distanceTraveled: 0,
        maxRange: turret.range + 60,
        pierceLeft: 0,
        hitIds: new Set<number>(),
        coverDamageMultiplier: 0.7,
        ignoresCover: false,
        blastRadius: 0,
        burnDps: 0,
        burnDurationMs: 0,
        knockback: 28,
        trailTimerMs: 0,
        homingTurnRate: 0,
        overclocked: false,
      });
    }
  }

  // Update enemy turrets (WWII MG42 pillbox nests and Future security turrets)
  const player = world.playerUnit;
  for (const et of world.enemyTurrets) {
    if (!et.alive) continue;
    if (et.flashMs > 0) et.flashMs = Math.max(0, et.flashMs - dtMs);
    et.cooldownMs -= dtMs;

    if (et.kind === 'mg42_nest') {
      let target: UnitActor | null = null;
      let bestDist = et.range;
      for (const unit of world.units) {
        if (!unit.alive || unit.team !== 'ally') continue;
        const d = Math.hypot(unit.zone.x - et.x, unit.zone.y - et.y);
        if (d > bestDist) continue;
        const ang = Math.atan2(unit.zone.y - et.y, unit.zone.x - et.x);
        if (Math.abs(angleDiff(ang, et.baseAngle)) > et.sweepRad + 0.18) continue;
        if (!worldHasLineOfSight(world, et.x, et.y, unit.zone.x, unit.zone.y)) continue;
        bestDist = d;
        target = unit;
      }

      et.locked = Boolean(target);

      if (target) {
        et.angle = Math.atan2(target.zone.y - et.y, target.zone.x - et.x);
        if (et.cooldownMs <= 0) {
          const jitter = ((Math.random() - 0.5) * et.spreadDeg * Math.PI) / 180;
          const shotAngle = et.angle + jitter;
          const mx = et.x + Math.cos(shotAngle) * 24;
          const my = et.y + Math.sin(shotAngle) * 24;
          et.flashMs = 55;
          ctx.sound.playWeaponFire('mg42');
          world.projectiles.push({
            team: 'enemy',
            kind: 'bullet',
            x: mx,
            y: my,
            originX: et.x,
            originY: et.y,
            vx: Math.cos(shotAngle) * 560,
            vy: Math.sin(shotAngle) * 560,
            damage: et.damage,
            radius: 3.2,
            color: 0xffc95e,
            distanceTraveled: 0,
            maxRange: et.range + 60,
            pierceLeft: 0,
            hitIds: new Set<number>(),
            coverDamageMultiplier: 0.9,
            ignoresCover: false,
            blastRadius: 0,
            burnDps: 0,
            burnDurationMs: 0,
            knockback: 22,
            trailTimerMs: 0,
            homingTurnRate: 0,
            overclocked: false,
          });
          world.muzzleFlashes.push({
            x: mx,
            y: my,
            angle: shotAngle,
            lifeMs: 55,
            maxLifeMs: 55,
            color: 0xffdc7a,
            size: 13,
          });
          et.burstShotsLeft -= 1;
          if (et.burstShotsLeft > 0) {
            et.cooldownMs = et.fireIntervalMs * (0.92 + Math.random() * 0.16);
          } else {
            et.burstShotsLeft = et.burstCount;
            et.cooldownMs = et.burstCooldownMs;
          }
        }
      } else {
        et.burstShotsLeft = et.burstCount;
        et.angle += et.sweepDir * 0.48 * (dtMs / 1000);
        if (et.angle > et.baseAngle + et.sweepRad) {
          et.angle = et.baseAngle + et.sweepRad;
          et.sweepDir = -1;
        } else if (et.angle < et.baseAngle - et.sweepRad) {
          et.angle = et.baseAngle - et.sweepRad;
          et.sweepDir = 1;
        }
      }
      continue;
    }

    let target: UnitActor | null = null;
    if (player && player.alive) {
      const sees =
        Math.hypot(player.zone.x - et.x, player.zone.y - et.y) <= et.range &&
        worldHasLineOfSight(world, et.x, et.y, player.zone.x, player.zone.y);
      if (sees) target = player;
    }
    et.locked = Boolean(target);

    if (target) {
      et.angle = Math.atan2(target.zone.y - et.y, target.zone.x - et.x);
      if (et.cooldownMs <= 0) {
        et.cooldownMs = et.fireIntervalMs;
        et.flashMs = 60;
        const mx = et.x + Math.cos(et.angle) * 20;
        const my = et.y + Math.sin(et.angle) * 20;
        ctx.sound.playTurretFire();
        world.projectiles.push({
          team: 'enemy',
          kind: 'bullet',
          x: mx,
          y: my,
          vx: Math.cos(et.angle) * 460,
          vy: Math.sin(et.angle) * 460,
          damage: et.damage,
          radius: 3.5,
          color: 0xff5a4a,
          distanceTraveled: 0,
          maxRange: et.range + 60,
          pierceLeft: 0,
          hitIds: new Set<number>(),
          coverDamageMultiplier: 0.5,
          ignoresCover: false,
          blastRadius: 0,
          burnDps: 0,
          burnDurationMs: 0,
          knockback: 24,
          trailTimerMs: 0,
          homingTurnRate: 0,
          overclocked: false,
        });
      }
    } else {
      // Gentle radar sweep
      et.angle += et.sweepDir * 0.55 * (dtMs / 1000);
      if (et.angle > et.baseAngle + et.sweepRad) {
        et.angle = et.baseAngle + et.sweepRad;
        et.sweepDir = -1;
      } else if (et.angle < et.baseAngle - et.sweepRad) {
        et.angle = et.baseAngle - et.sweepRad;
        et.sweepDir = 1;
      }
    }
  }
}
