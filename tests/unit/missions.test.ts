import { describe, expect, it } from 'vitest';
import { ALL_STAGES } from '../../src/core/campaign/progression';
import {
  evaluateMissionRule,
  evaluateStageMissions,
} from '../../src/core/missions/mission-evaluator';
import { createEmptyRunStats, getStageMissions } from '../../src/domain/missions';

describe('stage missions', () => {
  it('모든 40개 스테이지가 중복 없는 3개의 전술 임무를 보유한다', () => {
    expect(ALL_STAGES.length).toBe(40);
    for (const stage of ALL_STAGES) {
      const missions = getStageMissions(stage.id);
      expect(missions.length, stage.id).toBe(3);
      const ids = new Set(missions.map((m) => m.id));
      expect(ids.size, `${stage.id} unique ids`).toBe(3);
      for (const m of missions) {
        expect(m.label.length, `${stage.id}:${m.id}`).toBeGreaterThan(0);
      }
    }
  });

  it('패배 시에는 어떤 임무 조건도 달성 처리되지 않는다', () => {
    const stats = {
      ...createEmptyRunStats(),
      victory: false,
      alertCount: 0,
      meleeKills: 5,
      hpRemaining: 140,
      maxHp: 140,
    };
    const res = evaluateStageMissions('ww2-1', stats);
    expect(res.completedIds).toEqual([]);
  });

  it('유령/시간/체력/근접/역할 무피격/본부 내구도 규칙을 정확히 판정한다', () => {
    const winStats = {
      ...createEmptyRunStats(),
      victory: true,
      elapsedMs: 75_000,
      alertCount: 0,
      hpRemaining: 105,
      maxHp: 140,
      meleeKills: 2,
      ambushKills: 3,
      explosionKills: 1,
      barrelKills: 1,
      hqHpRatio: 0.78,
      score: 2500,
      kills: 12,
      hitsByRole: { rifleman: 1 },
    };

    expect(evaluateMissionRule({ kind: 'clear' }, winStats)).toBe(true);
    expect(evaluateMissionRule({ kind: 'ghost' }, winStats)).toBe(true);
    expect(evaluateMissionRule({ kind: 'max_alerts', max: 1 }, winStats)).toBe(true);
    expect(evaluateMissionRule({ kind: 'min_hp_ratio', ratio: 0.75 }, winStats)).toBe(true);
    expect(evaluateMissionRule({ kind: 'min_hp_ratio', ratio: 0.8 }, winStats)).toBe(false);
    expect(evaluateMissionRule({ kind: 'max_time_sec', sec: 90 }, winStats)).toBe(true);
    expect(evaluateMissionRule({ kind: 'max_time_sec', sec: 60 }, winStats)).toBe(false);
    expect(evaluateMissionRule({ kind: 'min_melee_kills', count: 2 }, winStats)).toBe(true);
    expect(evaluateMissionRule({ kind: 'min_ambush_kills', count: 3 }, winStats)).toBe(true);
    expect(evaluateMissionRule({ kind: 'min_explosion_kills', count: 2 }, winStats)).toBe(true);
    expect(
      evaluateMissionRule({ kind: 'zero_hits_from_role', role: 'katana_rusher' }, winStats),
    ).toBe(true);
    expect(evaluateMissionRule({ kind: 'zero_hits_from_role', role: 'rifleman' }, winStats)).toBe(
      false,
    );
    expect(evaluateMissionRule({ kind: 'min_hq_ratio', ratio: 0.7 }, winStats)).toBe(true);
    expect(evaluateMissionRule({ kind: 'min_score', score: 2200 }, winStats)).toBe(true);
    expect(evaluateMissionRule({ kind: 'min_kills', count: 12 }, winStats)).toBe(true);
  });
});
