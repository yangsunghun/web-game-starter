import type { NpcId } from '../../domain/dialogue';
import type { BattleRunStats } from '../../domain/missions';
import type { GameModeId, StageId } from '../../domain/types';

export type LifetimeStats = {
  totalKills: number;
  meleeKills: number;
  ambushKills: number;
  explosionKills: number;
  barrelKills: number;
  throwableKills: number;
  empDisables: number;
  ghostClears: number;
  flawlessClears: number;
  shieldEnemyKills: number;
  katanaNoHitClears: number;
  defenseHighHqClears: number;
};

export type AchievementEvalContext = {
  clearedStages: readonly StageId[];
  stageMissions: Partial<Record<StageId, string[]>>;
  lifetimeStats: LifetimeStats;
  seenDialogues: readonly string[];
  npcTrust: Record<NpcId, number>;
  unlockedWeaponCount: number;
  mainWw2Ids: readonly StageId[];
  mainModernIds: readonly StageId[];
  mainFutureIds: readonly StageId[];
  eventIds: readonly StageId[];
  totalStars: number;
};

export function createEmptyLifetimeStats(): LifetimeStats {
  return {
    totalKills: 0,
    meleeKills: 0,
    ambushKills: 0,
    explosionKills: 0,
    barrelKills: 0,
    throwableKills: 0,
    empDisables: 0,
    ghostClears: 0,
    flawlessClears: 0,
    shieldEnemyKills: 0,
    katanaNoHitClears: 0,
    defenseHighHqClears: 0,
  };
}

export function mergeLifetimeStats(
  prev: LifetimeStats,
  run: BattleRunStats,
  stageMode: GameModeId,
): LifetimeStats {
  const shieldKills = (run.killsByRole.riot_shield ?? 0) + (run.killsByRole.shield_heavy ?? 0);
  const katanaKilled = (run.killsByRole.katana_rusher ?? 0) > 0;
  const katanaZeroHits = (run.hitsByRole.katana_rusher ?? 0) === 0;
  return {
    totalKills: prev.totalKills + Math.max(0, run.kills),
    meleeKills: prev.meleeKills + Math.max(0, run.meleeKills),
    ambushKills: prev.ambushKills + Math.max(0, run.ambushKills),
    explosionKills: prev.explosionKills + Math.max(0, run.explosionKills),
    barrelKills: prev.barrelKills + Math.max(0, run.barrelKills),
    throwableKills: prev.throwableKills + Math.max(0, run.throwableKills),
    empDisables: prev.empDisables + Math.max(0, run.empDisables),
    ghostClears:
      prev.ghostClears + (run.victory && stageMode === 'stealth' && run.alertCount === 0 ? 1 : 0),
    flawlessClears: prev.flawlessClears + (run.victory && run.damageTaken === 0 ? 1 : 0),
    shieldEnemyKills: prev.shieldEnemyKills + Math.max(0, shieldKills),
    katanaNoHitClears:
      prev.katanaNoHitClears + (run.victory && katanaKilled && katanaZeroHits ? 1 : 0),
    defenseHighHqClears:
      prev.defenseHighHqClears +
      (run.victory && stageMode === 'defense' && run.hqHpRatio >= 0.8 ? 1 : 0),
  };
}

export function evaluateAchievements(ctx: AchievementEvalContext): string[] {
  const cleared = new Set<StageId>(ctx.clearedStages);
  const unlocked: string[] = [];
  const ls = ctx.lifetimeStats;

  if (cleared.size >= 1) unlocked.push('first_clear');
  if (ctx.mainWw2Ids.length > 0 && ctx.mainWw2Ids.every((id) => cleared.has(id))) {
    unlocked.push('ww2_front_clear');
  }
  if (ctx.mainModernIds.length > 0 && ctx.mainModernIds.every((id) => cleared.has(id))) {
    unlocked.push('modern_ops_clear');
  }
  if (ctx.mainFutureIds.length > 0 && ctx.mainFutureIds.every((id) => cleared.has(id))) {
    unlocked.push('future_war_clear');
  }
  if (ctx.totalStars >= 30) unlocked.push('star_collector_30');
  if (ctx.totalStars >= 75) unlocked.push('star_collector_75');

  if (ls.ghostClears >= 1) unlocked.push('ghost_agent');
  if (ls.meleeKills >= 15) unlocked.push('silent_blade');
  if (ls.katanaNoHitClears >= 1) unlocked.push('katana_counter');
  if (ls.shieldEnemyKills >= 10) unlocked.push('shield_breaker');
  if (ls.explosionKills + ls.barrelKills >= 20) unlocked.push('blast_specialist');
  if (ls.empDisables >= 5) unlocked.push('emp_disruptor');
  if (ls.flawlessClears >= 1) unlocked.push('flawless_op');

  if (ctx.unlockedWeaponCount >= 8) unlocked.push('arsenal_half');
  if (ctx.unlockedWeaponCount >= 16) unlocked.push('arsenal_complete');

  if (cleared.has('ev-beach')) unlocked.push('event_normandy');
  if (ls.defenseHighHqClears >= 1) unlocked.push('event_fortress');
  if (ctx.eventIds.length > 0 && ctx.eventIds.every((id) => cleared.has(id))) {
    unlocked.push('event_all_clear');
  }

  if (ctx.seenDialogues.length >= 1) unlocked.push('command_briefing');
  const maxTrust = Math.max(...Object.values(ctx.npcTrust));
  if (maxTrust >= 50) unlocked.push('command_trust_max');

  return unlocked;
}
