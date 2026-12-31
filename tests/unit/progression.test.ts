import { describe, expect, it } from 'vitest';
import {
  CAMPAIGN_STORAGE_KEY,
  countMainCleared,
  countStageMissionStars,
  countTotalMissionStars,
  createCampaignStorage,
  createEmptyProgress,
  EVENT_STAGES,
  getAllowedWeaponsForEra,
  getMaxMissionStars,
  getNextPlayableStageId,
  getThrowableUnlockStage,
  getUnlockedThrowables,
  getUnlockedWeapons,
  getWeaponUnlockStage,
  isCampaignUnlocked,
  isStageUnlocked,
  recordBattleOutcome,
  recordDialogueCompletion,
  recordStageClear,
  recordStageScore,
  STAGES,
  STARTER_THROWABLES,
  STARTER_WEAPONS,
} from '../../src/core/campaign/progression';
import { createEmptyRunStats } from '../../src/domain/missions';
import { getWeaponById, STEALTH_KITS, THROWABLES, WEAPONS } from '../../src/domain/weapons';

describe('campaign progression', () => {
  it('시작 무기 + 30개 메인 스테이지 보상으로 16종 무기와 3종 투척 무기를 중복 없이 모두 해금한다', () => {
    const weaponSeen = new Set<string>(STARTER_WEAPONS);
    for (const stage of STAGES) {
      for (const wid of stage.rewardWeapons) {
        expect(weaponSeen.has(wid), wid).toBe(false);
        weaponSeen.add(wid);
      }
    }
    expect(weaponSeen.size).toBe(WEAPONS.length);
    for (const w of WEAPONS) {
      expect(weaponSeen.has(w.id)).toBe(true);
    }

    const throwSeen = new Set<string>(STARTER_THROWABLES);
    for (const stage of STAGES) {
      for (const tid of stage.rewardThrowables) {
        expect(throwSeen.has(tid), tid).toBe(false);
        throwSeen.add(tid);
      }
    }
    expect(throwSeen.size).toBe(THROWABLES.length);
    for (const t of THROWABLES) {
      expect(throwSeen.has(t.id)).toBe(true);
    }

    expect(STARTER_WEAPONS).toEqual(['silenced_pistol', 'rifle']);
    expect(getWeaponUnlockStage('silenced_pistol')).toBeNull();
    expect(getWeaponUnlockStage('rifle')).toBeNull();
    expect(getWeaponUnlockStage('smg')?.code).toBe('1-1');
    expect(getWeaponUnlockStage('shotgun')?.code).toBe('1-2');
    expect(getWeaponUnlockStage('assault_rifle')?.code).toBe('1-10');
    expect(getWeaponUnlockStage('plasma_rifle')?.code).toBe('2-10');
    expect(getWeaponUnlockStage('railgun')?.code).toBe('3-8');
    expect(getThrowableUnlockStage('frag')).toBeNull();
    expect(getThrowableUnlockStage('flashbang')?.code).toBe('2-2');
    expect(getThrowableUnlockStage('emp')?.code).toBe('3-1');
  });

  it('모든 시대 고정 키트와 시대별 허용 무기는 해당 시대 무기만 포함한다', () => {
    for (const era of ['ww2', 'modern', 'future'] as const) {
      for (const wid of STEALTH_KITS[era].weapons) {
        expect(getWeaponById(wid).era, `${era} kit ${wid}`).toBe(era);
      }
      const allowed = getAllowedWeaponsForEra(createEmptyProgress(), era);
      expect(allowed.size).toBeGreaterThan(0);
      for (const wid of allowed) {
        expect(getWeaponById(wid).era, `${era} allowed ${wid}`).toBe(era);
      }
    }
  });

  it('메인 스테이지 대부분(28/30)은 단독 암살(stealth)이며 이벤트 스테이지 10종은 항상 개방된다', () => {
    const stealthCount = STAGES.filter((s) => s.mode === 'stealth').length;
    expect(stealthCount).toBe(28);
    expect(STAGES.length).toBe(30);

    const progress = createEmptyProgress();
    expect(EVENT_STAGES.map((s) => s.id)).toEqual([
      'ev-beach',
      'ev-defense',
      'ev-shrine',
      'ev-metro',
      'ev-convoy',
      'ev-omega',
      'ev-rhine',
      'ev-airfield',
      'ev-canyon',
      'ev-outbreak',
    ]);
    for (const ev of EVENT_STAGES) {
      expect(isStageUnlocked(ev.id, progress)).toBe(true);
    }

    const clearedEvent = recordStageClear(progress, 'ev-beach', 1200);
    expect(clearedEvent.newlyUnlockedWeapons).toEqual([]);
    expect(clearedEvent.newlyUnlockedThrowables).toEqual([]);
    expect(clearedEvent.nextStageId).toBeNull();
    expect(countMainCleared(clearedEvent.nextProgress)).toBe(0);
    expect(clearedEvent.nextProgress.stageBestScores['ev-beach']).toBe(1200);
  });

  it('스테이지 및 캠페인은 이전 스테이지 클리어 시 순차적으로 해금된다', () => {
    let progress = createEmptyProgress();
    expect(isStageUnlocked('ww2-1', progress)).toBe(true);
    expect(isStageUnlocked('ww2-2', progress)).toBe(false);
    expect(isCampaignUnlocked('ww2', progress)).toBe(true);
    expect(isCampaignUnlocked('modern', progress)).toBe(false);
    expect(isCampaignUnlocked('future', progress)).toBe(false);
    expect(getNextPlayableStageId(progress)).toBe('ww2-1');

    const c1 = recordStageClear(progress, 'ww2-1', 500);
    progress = c1.nextProgress;
    expect(c1.newlyUnlockedWeapons).toEqual(['smg']);
    expect(c1.nextStageId).toBe('ww2-2');
    expect(isStageUnlocked('ww2-2', progress)).toBe(true);
    expect(isCampaignUnlocked('modern', progress)).toBe(false);
    expect(getNextPlayableStageId(progress)).toBe('ww2-2');

    // Replaying ww2-1 is idempotent for unlocks
    const replay = recordStageClear(progress, 'ww2-1', 800);
    expect(replay.newlyUnlockedWeapons).toEqual([]);
    expect(replay.newlyUnlockedThrowables).toEqual([]);
    expect(replay.nextProgress.stageBestScores['ww2-1']).toBe(800);

    // Clearing ww2-2..ww2-10 unlocks Modern campaign & assault_rifle
    for (let i = 2; i <= 9; i += 1) {
      progress = recordStageClear(
        progress,
        `ww2-${i}` as (typeof STAGES)[number]['id'],
        600,
      ).nextProgress;
      expect(isCampaignUnlocked('modern', progress)).toBe(false);
    }
    const w10 = recordStageClear(progress, 'ww2-10', 900);
    progress = w10.nextProgress;
    expect(w10.newlyUnlockedWeapons).toEqual(['assault_rifle']);
    expect(isCampaignUnlocked('modern', progress)).toBe(true);
    expect(isCampaignUnlocked('future', progress)).toBe(false);

    // Clearing mod-2 unlocks flashbang; mod-10 unlocks plasma_rifle & Future campaign
    progress = recordStageClear(progress, 'mod-1', 700).nextProgress;
    const m2 = recordStageClear(progress, 'mod-2', 750);
    expect(m2.newlyUnlockedThrowables).toEqual(['flashbang']);
    expect(getUnlockedThrowables(m2.nextProgress).has('flashbang')).toBe(true);
    expect(getUnlockedWeapons(m2.nextProgress).has('assault_rifle')).toBe(true);
    progress = m2.nextProgress;
    for (let i = 3; i <= 9; i += 1) {
      progress = recordStageClear(
        progress,
        `mod-${i}` as (typeof STAGES)[number]['id'],
        700,
      ).nextProgress;
      expect(isCampaignUnlocked('future', progress)).toBe(false);
    }
    const m10 = recordStageClear(progress, 'mod-10', 950);
    expect(m10.newlyUnlockedWeapons).toEqual(['plasma_rifle']);
    expect(isCampaignUnlocked('future', m10.nextProgress)).toBe(true);
  });

  it('recordStageScore는 미클리어 상태에서도 최고 점수만 저장한다', () => {
    const base = createEmptyProgress();
    const updated = recordStageScore(base, 'ww2-1', 350);
    expect(updated.clearedStages).toEqual([]);
    expect(updated.stageBestScores['ww2-1']).toBe(350);
    const lower = recordStageScore(updated, 'ww2-1', 200);
    expect(lower.stageBestScores['ww2-1']).toBe(350);
  });

  it('createCampaignStorage는 저장/복구/초기화 및 차단 시 메모리 폴백을 제공한다', () => {
    const map = new Map<string, string>();
    const storage = createCampaignStorage(() => ({
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => void map.set(k, v),
      removeItem: (k) => void map.delete(k),
    }));

    expect(storage.read().clearedStages).toEqual([]);
    const cleared = recordStageClear(createEmptyProgress(), 'ww2-1', 420).nextProgress;
    storage.save(cleared);
    expect(map.has(CAMPAIGN_STORAGE_KEY)).toBe(true);
    expect(storage.read().clearedStages).toEqual(['ww2-1']);
    expect(storage.isPersistent()).toBe(true);

    storage.reset();
    expect(storage.read().clearedStages).toEqual([]);

    const blocked = createCampaignStorage(() => {
      throw new Error('blocked');
    });
    blocked.save(cleared);
    expect(blocked.isPersistent()).toBe(false);
    expect(blocked.read().clearedStages).toEqual(['ww2-1']);
  });

  it('v1 저장 데이터를 손실 없이 마이그레이션하고 임무/훈장/대화를 영속화한다', () => {
    const map = new Map<string, string>();
    map.set(
      CAMPAIGN_STORAGE_KEY,
      JSON.stringify({ clearedStages: ['ww2-1'], stageBestScores: { 'ww2-1': 900 } }),
    );
    const storage = createCampaignStorage(() => ({
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => void map.set(k, v),
      removeItem: (k) => void map.delete(k),
    }));

    const loaded = storage.read();
    expect(loaded.clearedStages).toEqual(['ww2-1']);
    expect(loaded.stageBestScores['ww2-1']).toBe(900);
    expect(loaded.unlockedAchievements).toEqual([]);
    expect(loaded.npcTrust.elena).toBe(0);

    const battle = recordBattleOutcome(loaded, 'ww2-1', {
      ...createEmptyRunStats(),
      victory: true,
      alertCount: 0,
      meleeKills: 2,
      score: 1400,
    });
    expect(countStageMissionStars(battle.nextProgress, 'ww2-1')).toBe(3);
    expect(countTotalMissionStars(battle.nextProgress)).toBe(3);
    expect(getMaxMissionStars()).toBe(120);
    expect(battle.newlyUnlockedAchievements).toContain('first_clear');
    expect(battle.newlyUnlockedAchievements).toContain('ghost_agent');

    const dlg = recordDialogueCompletion(battle.nextProgress, 'lounge-elena-1', { elena: 55 }, [
      'elena_survival_first',
    ]);
    expect(dlg.nextProgress.seenDialogues).toContain('lounge-elena-1');
    expect(dlg.nextProgress.npcTrust.elena).toBe(55);
    expect(dlg.newlyUnlockedAchievements).toContain('command_briefing');
    expect(dlg.newlyUnlockedAchievements).toContain('command_trust_max');

    storage.save(dlg.nextProgress);
    const reloaded = storage.read();
    expect(reloaded.stageMissions['ww2-1']?.length).toBe(3);
    expect(reloaded.unlockedAchievements).toContain('command_trust_max');
    expect(reloaded.dialogueFlags).toContain('elena_survival_first');
  });
});
