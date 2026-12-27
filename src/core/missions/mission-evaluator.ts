import {
  getStageMissions,
  type BattleRunStats,
  type MissionRule,
  type StageMissionSpec,
} from '../../domain/missions';
import type { StageId } from '../../domain/types';

export type MissionEvaluationResult = {
  spec: StageMissionSpec;
  passed: boolean;
};

export function evaluateMissionRule(rule: MissionRule, stats: BattleRunStats): boolean {
  if (!stats.victory) return false;
  switch (rule.kind) {
    case 'clear':
      return true;
    case 'ghost':
      return stats.alertCount === 0;
    case 'max_alerts':
      return stats.alertCount <= rule.max;
    case 'min_hp_ratio': {
      const ratio = stats.maxHp > 0 ? stats.hpRemaining / stats.maxHp : 0;
      return ratio >= rule.ratio;
    }
    case 'max_time_sec':
      return stats.elapsedMs <= rule.sec * 1000;
    case 'min_melee_kills':
      return stats.meleeKills >= rule.count;
    case 'min_ambush_kills':
      return stats.ambushKills >= rule.count;
    case 'min_explosion_kills':
      return stats.explosionKills + stats.barrelKills >= rule.count;
    case 'zero_hits_from_role':
      return (stats.hitsByRole[rule.role] ?? 0) === 0;
    case 'min_hq_ratio':
      return stats.hqHpRatio >= rule.ratio;
    case 'min_score':
      return stats.score >= rule.score;
    case 'min_kills':
      return stats.kills >= rule.count;
  }
}

export function evaluateStageMissions(
  stageId: StageId,
  stats: BattleRunStats,
): {
  completedIds: string[];
  results: MissionEvaluationResult[];
} {
  const specs = getStageMissions(stageId);
  const results = specs.map((spec) => ({
    spec,
    passed: evaluateMissionRule(spec.rule, stats),
  }));
  return {
    completedIds: results.filter((r) => r.passed).map((r) => r.spec.id),
    results,
  };
}
