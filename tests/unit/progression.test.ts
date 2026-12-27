import { describe, expect, it } from 'vitest';
import {
  CAMPAIGN_STORAGE_KEY,
  countMainCleared,
  createCampaignStorage,
  createEmptyProgress,
  EVENT_STAGES,
  getNextPlayableStageId,
  getThrowableUnlockStage,
  getUnlockedThrowables,
  getUnlockedWeapons,
  getWeaponUnlockStage,
  isCampaignUnlocked,
  isStageUnlocked,
  recordStageClear,
  recordStageScore,
  STAGES,
  STARTER_THROWABLES,
  STARTER_WEAPONS,
} from '../../src/core/campaign/progression';
import { THROWABLES, WEAPONS } from '../../src/domain/weapons';

describe('campaign progression', () => {
  it('시작 무기 + 15개 메인 스테이지 보상으로 16종 무기와 3종 투척 무기를 중복 없이 모두 해금한다', () => {
    const weaponSeen = new Set<string>(STARTER_WEAPONS);
    for (const stage of STAGES) {
      for (const wid of stage.rewardWeapons) {
        expect(weaponSeen.has(wid)).toBe(false);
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
        expect(throwSeen.has(tid)).toBe(false);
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
    expect(getWeaponUnlockStage('railgun')?.code).toBe('3-5');
    expect(getThrowableUnlockStage('frag')).toBeNull();
    expect(getThrowableUnlockStage('flashbang')?.code).toBe('2-2');
    expect(getThrowableUnlockStage('emp')?.code).toBe('3-1');
  });

  it('메인 스테이지 대부분(13/15)은 단독 암살(stealth)이며 이벤트 스테이지 4종은 항상 개방된다', () => {
    const stealthCount = STAGES.filter((s) => s.mode === 'stealth').length;
    expect(stealthCount).toBe(13);

    const progress = createEmptyProgress();
    expect(EVENT_STAGES.map((s) => s.id)).toEqual([
      'ev-beach',
      'ev-defense',
      'ev-shrine',
      'ev-omega',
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

    // Clearing ww2-2..ww2-5 unlocks Modern campaign
    for (const id of ['ww2-2', 'ww2-3', 'ww2-4'] as const) {
      progress = recordStageClear(progress, id, 600).nextProgress;
      expect(isCampaignUnlocked('modern', progress)).toBe(false);
    }
    progress = recordStageClear(progress, 'ww2-5', 900).nextProgress;
    expect(isCampaignUnlocked('modern', progress)).toBe(true);
    expect(isCampaignUnlocked('future', progress)).toBe(false);

    // Clearing mod-1 unlocks assault_rifle; mod-2 unlocks flashbang
    const m1 = recordStageClear(progress, 'mod-1', 700);
    expect(m1.newlyUnlockedWeapons).toEqual(['assault_rifle']);
    const m2 = recordStageClear(m1.nextProgress, 'mod-2', 750);
    expect(m2.newlyUnlockedThrowables).toEqual(['flashbang']);
    expect(getUnlockedThrowables(m2.nextProgress).has('flashbang')).toBe(true);
    expect(getUnlockedWeapons(m2.nextProgress).has('assault_rifle')).toBe(true);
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
});
