import { describe, expect, it } from 'vitest';
import {
  createEmptyLifetimeStats,
  evaluateAchievements,
  mergeLifetimeStats,
} from '../../src/core/achievements/achievement-engine';
import { ACHIEVEMENTS, getAchievementById } from '../../src/domain/achievements';
import { createEmptyRunStats } from '../../src/domain/missions';

describe('achievements engine', () => {
  it('20종의 중복 없는 군사 훈장이 정의되어 있다', () => {
    expect(ACHIEVEMENTS.length).toBe(20);
    const ids = new Set(ACHIEVEMENTS.map((a) => a.id));
    expect(ids.size).toBe(20);
    expect(getAchievementById('command_trust_max')?.hidden).toBe(true);
  });

  it('누적 전투 통계를 병합해 전술 훈장을 해금한다', () => {
    let stats = createEmptyLifetimeStats();
    stats = mergeLifetimeStats(
      stats,
      {
        ...createEmptyRunStats(),
        victory: true,
        alertCount: 0,
        damageTaken: 0,
        kills: 6,
        meleeKills: 15,
        explosionKills: 12,
        barrelKills: 8,
        empDisables: 5,
        killsByRole: { riot_shield: 6, shield_heavy: 4, katana_rusher: 2 },
        hitsByRole: {},
      },
      'stealth',
    );
    stats = mergeLifetimeStats(
      stats,
      {
        ...createEmptyRunStats(),
        victory: true,
        hqHpRatio: 0.85,
      },
      'defense',
    );

    const unlocked = evaluateAchievements({
      clearedStages: ['ww2-1', 'ev-beach'],
      stageMissions: {},
      lifetimeStats: stats,
      seenDialogues: ['brief-ww2-1'],
      npcTrust: { elena: 50, marco: 0, kaito: 0, vera: 0, aria: 0 },
      unlockedWeaponCount: 8,
      mainWw2Ids: ['ww2-1'],
      mainModernIds: ['mod-1'],
      mainFutureIds: ['fut-1'],
      eventIds: ['ev-beach'],
      totalStars: 32,
    });

    for (const id of [
      'first_clear',
      'ww2_front_clear',
      'star_collector_30',
      'ghost_agent',
      'silent_blade',
      'katana_counter',
      'shield_breaker',
      'blast_specialist',
      'emp_disruptor',
      'flawless_op',
      'arsenal_half',
      'event_normandy',
      'event_fortress',
      'event_all_clear',
      'command_briefing',
      'command_trust_max',
    ]) {
      expect(unlocked, id).toContain(id);
    }
    expect(unlocked).not.toContain('arsenal_complete');
    expect(unlocked).not.toContain('modern_ops_clear');
  });
});
