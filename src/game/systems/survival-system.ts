import {
  getSurvivalSpawnPlan,
  pickSurvivalChoices,
  pickSurvivalEnemyRole,
  SURVIVAL_BOSS_TIMES_MS,
  SURVIVAL_DURATION_MS,
  SURVIVAL_MAX_ALIVE,
  xpToNextLevel,
  type SurvivalUpgradeId,
} from '../../core/modes/vampire-survival';
import { countAlive, type BattleSystemContext, type BattleWorldState } from '../world-state';
import { finishBattle } from './mode-system';
import { spawnUnit } from './unit-system';

function randomEdgeSpawn(world: BattleWorldState): { x: number; y: number } {
  const pad = 48;
  const side = Math.floor(Math.random() * 4);
  if (side === 0) return { x: pad + Math.random() * (world.mapConfig.width - pad * 2), y: pad };
  if (side === 1) {
    return {
      x: pad + Math.random() * (world.mapConfig.width - pad * 2),
      y: world.mapConfig.height - pad,
    };
  }
  if (side === 2) return { x: pad, y: pad + Math.random() * (world.mapConfig.height - pad * 2) };
  return {
    x: world.mapConfig.width - pad,
    y: pad + Math.random() * (world.mapConfig.height - pad * 2),
  };
}

function grantXp(world: BattleWorldState, ctx: BattleSystemContext, amount: number): void {
  if (!world.survival) return;
  world.survival.xp += amount;
  while (world.survival.xp >= world.survival.xpToNext) {
    world.survival.xp -= world.survival.xpToNext;
    world.survival.level += 1;
    world.survival.xpToNext = xpToNextLevel(world.survival.level);
    world.survival.pendingChoices = pickSurvivalChoices(world.survival.stacks);
    world.waveBanner = `LEVEL ${world.survival.level}! 강화를 선택하세요`;
    world.waveBannerTimerMs = 1800;
    ctx.onAnnounce(world.waveBanner);
    ctx.emitHud();
    break;
  }
}

export function chooseSurvivalUpgrade(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  upgradeId: SurvivalUpgradeId,
): boolean {
  const survival = world.survival;
  if (!survival || !survival.pendingChoices) return false;
  const choice = survival.pendingChoices.find((item) => item.id === upgradeId);
  if (!choice) return false;

  survival.stacks[upgradeId] += 1;
  survival.pendingChoices = null;

  if (upgradeId === 'damage') {
    world.weaponController.setModifiers({
      damageMultiplier: 1 + survival.stacks.damage * 0.18,
    });
  } else if (upgradeId === 'firerate') {
    world.weaponController.setModifiers({
      fireIntervalMultiplier: Math.max(0.4, 1 - survival.stacks.firerate * 0.12),
    });
  } else if (upgradeId === 'speed') {
    survival.moveSpeedMult = 1 + survival.stacks.speed * 0.1;
  } else if (upgradeId === 'magnet') {
    survival.magnetRadius = 78 + survival.stacks.magnet * 28;
  } else if (upgradeId === 'vitality' && world.playerUnit) {
    world.playerUnit.maxHp += 20;
    world.playerUnit.hp = Math.min(world.playerUnit.maxHp, world.playerUnit.hp + 20);
  } else if (upgradeId === 'multishot') {
    survival.extraShots = survival.stacks.multishot;
  } else if (upgradeId === 'regen') {
    survival.regenPerSec = survival.stacks.regen * 1.4;
  }

  ctx.onAnnounce(`${choice.name} 적용`);
  grantXp(world, ctx, 0);
  ctx.emitHud();
  return true;
}

export function updateVampireSurvival(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  dtMs: number,
): void {
  const survival = world.survival;
  const player = world.playerUnit;
  if (!survival || !player?.alive || world.ended) return;
  if (survival.pendingChoices) return;

  survival.elapsedMs += dtMs;
  if (survival.regenPerSec > 0) {
    player.hp = Math.min(player.maxHp, player.hp + survival.regenPerSec * (dtMs / 1000));
  }

  for (let i = world.xpGems.length - 1; i >= 0; i -= 1) {
    const gem = world.xpGems[i]!;
    const dx = player.zone.x - gem.x;
    const dy = player.zone.y - gem.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= survival.magnetRadius && dist > 0.001) {
      const pull = Math.min(dist, 220 * (dtMs / 1000));
      gem.x += (dx / dist) * pull;
      gem.y += (dy / dist) * pull;
    }
    if (Math.hypot(player.zone.x - gem.x, player.zone.y - gem.y) <= 22) {
      world.xpGems.splice(i, 1);
      grantXp(world, ctx, gem.value);
      if (survival.pendingChoices) return;
    }
  }

  survival.spawnTimerMs -= dtMs;
  if (survival.spawnTimerMs <= 0) {
    const plan = getSurvivalSpawnPlan(survival.elapsedMs);
    survival.spawnTimerMs = plan.intervalMs;
    const alive = countAlive(world, 'enemy');
    const spawnCount = Math.min(plan.count, Math.max(0, SURVIVAL_MAX_ALIVE - alive));
    for (let i = 0; i < spawnCount; i += 1) {
      const pos = randomEdgeSpawn(world);
      spawnUnit(world, ctx, 'enemy', pickSurvivalEnemyRole(survival.elapsedMs), pos.x, pos.y, false);
    }
  }

  const bossAt = SURVIVAL_BOSS_TIMES_MS[survival.nextBossIndex];
  const bossAlive = world.units.some((unit) => unit.alive && unit.role === 'infected_boss');
  if (bossAt !== undefined && survival.elapsedMs >= bossAt && !bossAlive) {
    const pos = randomEdgeSpawn(world);
    spawnUnit(world, ctx, 'enemy', 'infected_boss', pos.x, pos.y, false);
    survival.nextBossIndex += 1;
    world.waveBanner = '감염 폭군 출현!';
    world.waveBannerTimerMs = 2400;
    ctx.onAnnounce('감염 폭군이 나타났습니다.');
    ctx.emitHud();
  }

  if (survival.elapsedMs >= SURVIVAL_DURATION_MS) {
    world.score += survival.level * 80 + world.kills * 4;
    finishBattle(world, ctx, true);
  }
}

export function findNearestEnemy(
  world: BattleWorldState,
  x: number,
  y: number,
): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const unit of world.units) {
    if (!unit.alive || unit.team !== 'enemy') continue;
    const dist = Math.hypot(unit.zone.x - x, unit.zone.y - y);
    if (dist < bestDist) {
      bestDist = dist;
      best = { x: unit.zone.x, y: unit.zone.y };
    }
  }
  return best;
}
