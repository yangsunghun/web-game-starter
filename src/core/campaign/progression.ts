import { STEALTH_KITS, type EraId, type ThrowableId, type WeaponId } from '../../data/weapons';
import type { GameModeId } from '../modes/mode-engine';

export type CampaignId = EraId;
export type CampaignTabId = CampaignId | 'event';
export type StageId =
  | 'ww2-1'
  | 'ww2-2'
  | 'ww2-3'
  | 'mod-1'
  | 'mod-2'
  | 'mod-3'
  | 'fut-1'
  | 'fut-2'
  | 'fut-3'
  | 'ev-beach'
  | 'ev-defense';

export type CampaignSpec = {
  id: CampaignId;
  roman: string;
  year: string;
  title: string;
  subtitle: string;
};

export type StageSpec = {
  id: StageId;
  campaignId: CampaignId;
  code: string;
  title: string;
  subtitle: string;
  mode: GameModeId;
  era: EraId;
  isEvent?: boolean;
  fixedKit?: { weapons: readonly WeaponId[]; throwable: ThrowableId };
  rewardWeapons: readonly WeaponId[];
  rewardThrowables: readonly ThrowableId[];
};

export type CampaignProgress = {
  clearedStages: StageId[];
  stageBestScores: Partial<Record<StageId, number>>;
};

export const CAMPAIGN_STORAGE_KEY = 'web-game:endless-war:campaign:v1';

export const STARTER_WEAPONS: readonly WeaponId[] = ['silenced_pistol', 'rifle'];
export const STARTER_THROWABLES: readonly ThrowableId[] = ['frag'];

export const CAMPAIGNS: readonly CampaignSpec[] = [
  {
    id: 'ww2',
    roman: 'I',
    year: '1944',
    title: 'WWII FRONT',
    subtitle: '참호 벙커 · 포병 진지 · 사령관 요새',
  },
  {
    id: 'modern',
    roman: 'II',
    year: '2024',
    title: 'MODERN OPS',
    subtitle: '교량 암살 · 은신처 · 도심 교차로',
  },
  {
    id: 'future',
    roman: 'III',
    year: '2089',
    title: 'FUTURE WAR',
    subtitle: '격벽 연구소 · 냉각수 발전소 · 코어',
  },
];

export const STAGES: readonly StageSpec[] = [
  {
    id: 'ww2-1',
    campaignId: 'ww2',
    code: '1-1',
    title: '참호 벙커 잠입 암살',
    subtitle: '남서 참호 돌파 · 고정 화면 · HVT 2명',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['smg', 'shotgun'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-2',
    campaignId: 'ww2',
    code: '1-2',
    title: '포병 진지 침투 암살',
    subtitle: '수직 포병 진지 · HVT 2명 제거',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['sniper', 'flamethrower'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-3',
    campaignId: 'ww2',
    code: '1-3',
    title: '사령관 요새 암살',
    subtitle: '북문 돌파 성채 · HVT 3명 제거',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['mg42', 'bazooka'],
    rewardThrowables: [],
  },
  {
    id: 'mod-1',
    campaignId: 'modern',
    code: '2-1',
    title: '교량 검문소 암살',
    subtitle: '비대칭 운하 교량 · HVT 2명 제거',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: ['assault_rifle'],
    rewardThrowables: ['flashbang'],
  },
  {
    id: 'mod-2',
    campaignId: 'modern',
    code: '2-2',
    title: '은신처 고위표적 제거',
    subtitle: '단독 시가 침투 · HVT 3명 · 고정 키트',
    mode: 'stealth',
    era: 'modern',
    fixedKit: STEALTH_KITS.modern,
    rewardWeapons: ['silenced_smg', 'dmr'],
    rewardThrowables: [],
  },
  {
    id: 'mod-3',
    campaignId: 'modern',
    code: '2-3',
    title: '도심 십자 교차로',
    subtitle: '고정 화면 4거리 3거점 쟁탈',
    mode: 'domination',
    era: 'modern',
    rewardWeapons: ['grenade_launcher'],
    rewardThrowables: [],
  },
  {
    id: 'fut-1',
    campaignId: 'future',
    code: '3-1',
    title: '격벽 연구소 침투',
    subtitle: '우→좌 격벽 연구소 · 고정 키트',
    mode: 'stealth',
    era: 'future',
    fixedKit: STEALTH_KITS.future,
    rewardWeapons: ['plasma_rifle'],
    rewardThrowables: ['emp'],
  },
  {
    id: 'fut-2',
    campaignId: 'future',
    code: '3-2',
    title: '냉각수 발전소 암살',
    subtitle: '나선 냉각수 발전소 · HVT 3명 · 터렛 3기',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: ['arc_cannon', 'smart_launcher'],
    rewardThrowables: [],
  },
  {
    id: 'fut-3',
    campaignId: 'future',
    code: '3-3',
    title: '오메가 코어 전면전',
    subtitle: '근미래 3거점 최종 쟁탈전',
    mode: 'domination',
    era: 'future',
    rewardWeapons: ['railgun'],
    rewardThrowables: [],
  },
];

export const EVENT_STAGES: readonly StageSpec[] = [
  {
    id: 'ev-beach',
    campaignId: 'ww2',
    code: 'EV-1',
    title: '노르망디 해변 상륙',
    subtitle: '이벤트 · 남→북 해변 상륙 돌파',
    mode: 'assault',
    era: 'ww2',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ev-defense',
    campaignId: 'ww2',
    code: 'EV-2',
    title: '전초기지 사방 방어',
    subtitle: '이벤트 · 고정 화면 중앙 HQ 5웨이브 사수',
    mode: 'defense',
    era: 'ww2',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
];

export const ALL_STAGES: readonly StageSpec[] = [...STAGES, ...EVENT_STAGES];

const VALID_STAGE_IDS = new Set<StageId>(ALL_STAGES.map((s) => s.id));
const MAIN_STAGE_IDS = new Set<StageId>(STAGES.map((s) => s.id));

export function createEmptyProgress(): CampaignProgress {
  return { clearedStages: [], stageBestScores: {} };
}

export function getStageById(id: StageId): StageSpec {
  const found = ALL_STAGES.find((s) => s.id === id);
  if (!found) throw new Error(`알 수 없는 스테이지 ID: ${id}`);
  return found;
}

export function getStagesByCampaign(campaignId: CampaignId): StageSpec[] {
  return STAGES.filter((s) => s.campaignId === campaignId);
}

export function getStagesByTab(tabId: CampaignTabId): StageSpec[] {
  if (tabId === 'event') return [...EVENT_STAGES];
  return getStagesByCampaign(tabId);
}

export function countMainCleared(progress: CampaignProgress): number {
  let count = 0;
  for (const id of progress.clearedStages) {
    if (MAIN_STAGE_IDS.has(id)) count += 1;
  }
  return count;
}

export function isStageUnlocked(stageId: StageId, progress: CampaignProgress): boolean {
  const stage = ALL_STAGES.find((s) => s.id === stageId);
  if (!stage) return false;
  if (stage.isEvent) return true;
  const idx = STAGES.findIndex((s) => s.id === stageId);
  if (idx < 0) return false;
  if (idx === 0) return true;
  const prev = STAGES[idx - 1]!;
  return progress.clearedStages.includes(prev.id);
}

export function isCampaignUnlocked(campaignId: CampaignId, progress: CampaignProgress): boolean {
  const first = STAGES.find((s) => s.campaignId === campaignId);
  return first ? isStageUnlocked(first.id, progress) : false;
}

export function getUnlockedWeapons(progress: CampaignProgress): Set<WeaponId> {
  const unlocked = new Set<WeaponId>(STARTER_WEAPONS);
  for (const stage of STAGES) {
    if (!progress.clearedStages.includes(stage.id)) continue;
    for (const wid of stage.rewardWeapons) unlocked.add(wid);
  }
  return unlocked;
}

export function getUnlockedThrowables(progress: CampaignProgress): Set<ThrowableId> {
  const unlocked = new Set<ThrowableId>(STARTER_THROWABLES);
  for (const stage of STAGES) {
    if (!progress.clearedStages.includes(stage.id)) continue;
    for (const tid of stage.rewardThrowables) unlocked.add(tid);
  }
  return unlocked;
}

export function getWeaponUnlockStage(weaponId: WeaponId): StageSpec | null {
  if (STARTER_WEAPONS.includes(weaponId)) return null;
  return STAGES.find((s) => s.rewardWeapons.includes(weaponId)) ?? null;
}

export function getThrowableUnlockStage(throwableId: ThrowableId): StageSpec | null {
  if (STARTER_THROWABLES.includes(throwableId)) return null;
  return STAGES.find((s) => s.rewardThrowables.includes(throwableId)) ?? null;
}

export function getNextPlayableStageId(progress: CampaignProgress): StageId {
  for (const stage of STAGES) {
    if (!progress.clearedStages.includes(stage.id) && isStageUnlocked(stage.id, progress)) {
      return stage.id;
    }
  }
  return STAGES[STAGES.length - 1]!.id;
}

export function recordStageScore(
  progress: CampaignProgress,
  stageId: StageId,
  score: number,
): CampaignProgress {
  const safeScore = Number.isSafeInteger(score) && score >= 0 ? score : 0;
  const prevBest = progress.stageBestScores[stageId] ?? 0;
  if (safeScore <= prevBest) return progress;
  return {
    clearedStages: [...progress.clearedStages],
    stageBestScores: { ...progress.stageBestScores, [stageId]: safeScore },
  };
}

export function recordStageClear(
  progress: CampaignProgress,
  stageId: StageId,
  score: number,
): {
  nextProgress: CampaignProgress;
  newlyUnlockedWeapons: WeaponId[];
  newlyUnlockedThrowables: ThrowableId[];
  nextStageId: StageId | null;
} {
  const stage = getStageById(stageId);
  const prevWeapons = getUnlockedWeapons(progress);
  const prevThrowables = getUnlockedThrowables(progress);

  const alreadyCleared = progress.clearedStages.includes(stageId);
  const clearedStages = alreadyCleared
    ? [...progress.clearedStages]
    : [...progress.clearedStages, stageId];

  const safeScore = Number.isSafeInteger(score) && score >= 0 ? score : 0;
  const prevBest = progress.stageBestScores[stageId] ?? 0;
  const stageBestScores =
    safeScore > prevBest
      ? { ...progress.stageBestScores, [stageId]: safeScore }
      : { ...progress.stageBestScores };

  const nextProgress: CampaignProgress = { clearedStages, stageBestScores };
  if (stage.isEvent) {
    return {
      nextProgress,
      newlyUnlockedWeapons: [],
      newlyUnlockedThrowables: [],
      nextStageId: null,
    };
  }

  const nextWeapons = getUnlockedWeapons(nextProgress);
  const nextThrowables = getUnlockedThrowables(nextProgress);

  const newlyUnlockedWeapons: WeaponId[] = [];
  for (const w of nextWeapons) {
    if (!prevWeapons.has(w)) newlyUnlockedWeapons.push(w);
  }
  const newlyUnlockedThrowables: ThrowableId[] = [];
  for (const t of nextThrowables) {
    if (!prevThrowables.has(t)) newlyUnlockedThrowables.push(t);
  }

  const idx = STAGES.findIndex((s) => s.id === stageId);
  const nextStageId = idx >= 0 && idx + 1 < STAGES.length ? STAGES[idx + 1]!.id : null;

  return { nextProgress, newlyUnlockedWeapons, newlyUnlockedThrowables, nextStageId };
}

type ProgressStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function sanitizeProgress(raw: unknown): CampaignProgress {
  if (!raw || typeof raw !== 'object') return createEmptyProgress();
  const obj = raw as Record<string, unknown>;
  const clearedStages: StageId[] = [];
  if (Array.isArray(obj.clearedStages)) {
    for (const item of obj.clearedStages) {
      if (
        typeof item === 'string' &&
        VALID_STAGE_IDS.has(item as StageId) &&
        !clearedStages.includes(item as StageId)
      ) {
        clearedStages.push(item as StageId);
      }
    }
  }
  const stageBestScores: Partial<Record<StageId, number>> = {};
  if (obj.stageBestScores && typeof obj.stageBestScores === 'object') {
    for (const [k, v] of Object.entries(obj.stageBestScores as Record<string, unknown>)) {
      if (!VALID_STAGE_IDS.has(k as StageId)) continue;
      if (typeof v === 'number' && Number.isSafeInteger(v) && v >= 0) {
        stageBestScores[k as StageId] = v;
      }
    }
  }
  return { clearedStages, stageBestScores };
}

export function createCampaignStorage(
  getStorage: () => ProgressStorage = () => window.localStorage,
) {
  let memory: CampaignProgress = createEmptyProgress();
  let persistent = true;

  function read(): CampaignProgress {
    try {
      const raw = getStorage().getItem(CAMPAIGN_STORAGE_KEY);
      if (raw) {
        memory = sanitizeProgress(JSON.parse(raw));
      } else {
        memory = createEmptyProgress();
      }
      persistent = true;
    } catch {
      persistent = false;
    }
    return {
      clearedStages: [...memory.clearedStages],
      stageBestScores: { ...memory.stageBestScores },
    };
  }

  function save(progress: CampaignProgress): CampaignProgress {
    memory = sanitizeProgress(progress);
    try {
      getStorage().setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(memory));
      persistent = true;
    } catch {
      persistent = false;
    }
    return {
      clearedStages: [...memory.clearedStages],
      stageBestScores: { ...memory.stageBestScores },
    };
  }

  function reset(): CampaignProgress {
    memory = createEmptyProgress();
    try {
      getStorage().removeItem(CAMPAIGN_STORAGE_KEY);
      persistent = true;
    } catch {
      persistent = false;
    }
    return createEmptyProgress();
  }

  return {
    read,
    save,
    reset,
    isPersistent: () => persistent,
  };
}
