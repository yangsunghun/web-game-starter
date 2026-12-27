import { NPC_IDS, type NpcId } from '../../domain/dialogue';
import type { BattleRunStats } from '../../domain/missions';
import type {
  CampaignId,
  CampaignTabId,
  EraId,
  GameModeId,
  StageId,
  ThrowableId,
  WeaponId,
} from '../../domain/types';
import { ERA_FALLBACK_WEAPONS, getWeaponById, STEALTH_KITS } from '../../domain/weapons';
import {
  createEmptyLifetimeStats,
  evaluateAchievements,
  mergeLifetimeStats,
  type LifetimeStats,
} from '../achievements/achievement-engine';
import { evaluateStageMissions, type MissionEvaluationResult } from '../missions/mission-evaluator';

export type { CampaignId, CampaignTabId, StageId };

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
  stageMissions: Partial<Record<StageId, string[]>>;
  unlockedAchievements: string[];
  lifetimeStats: LifetimeStats;
  seenDialogues: string[];
  npcTrust: Record<NpcId, number>;
  dialogueFlags: string[];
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
    subtitle: '2차 세계대전 전선 (10)',
  },
  {
    id: 'modern',
    roman: 'II',
    year: '2024',
    title: 'MODERN OPS',
    subtitle: '현대 특수 작전 (10)',
  },
  {
    id: 'future',
    roman: 'III',
    year: '2089',
    title: 'FUTURE WAR',
    subtitle: '근미래 SF 전장 (10)',
  },
];

export const STAGES: readonly StageSpec[] = [
  // WWII (1-1..1-10)
  {
    id: 'ww2-1',
    campaignId: 'ww2',
    code: '1-1',
    title: '참호 벙커 잠입 암살',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['smg'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-2',
    campaignId: 'ww2',
    code: '1-2',
    title: '포병 진지 침투 암살',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['shotgun'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-3',
    campaignId: 'ww2',
    code: '1-3',
    title: '남방 대나무 신사 매복전',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ww2-4',
    campaignId: 'ww2',
    code: '1-4',
    title: '정글 감시탑 잠입',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['sniper'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-5',
    campaignId: 'ww2',
    code: '1-5',
    title: '야간 해안 포대 기습',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ww2-6',
    campaignId: 'ww2',
    code: '1-6',
    title: '설원 장갑열차 화물역',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['flamethrower'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-7',
    campaignId: 'ww2',
    code: '1-7',
    title: '설원 무선 기지 탈취',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ww2-8',
    campaignId: 'ww2',
    code: '1-8',
    title: '폐허 수도원 암살',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['mg42'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-9',
    campaignId: 'ww2',
    code: '1-9',
    title: '지하 탄약고 폭파 침투',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['bazooka'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-10',
    campaignId: 'ww2',
    code: '1-10',
    title: '사령관 요새 암살',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['assault_rifle'],
    rewardThrowables: [],
  },
  // MODERN (2-1..2-10)
  {
    id: 'mod-1',
    campaignId: 'modern',
    code: '2-1',
    title: '교량 검문소 암살',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'mod-2',
    campaignId: 'modern',
    code: '2-2',
    title: '은신처 고위표적 제거',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    fixedKit: STEALTH_KITS.modern,
    rewardWeapons: [],
    rewardThrowables: ['flashbang'],
  },
  {
    id: 'mod-3',
    campaignId: 'modern',
    code: '2-3',
    title: '지하철 환승역 야간 소탕',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: ['silenced_smg'],
    rewardThrowables: [],
  },
  {
    id: 'mod-4',
    campaignId: 'modern',
    code: '2-4',
    title: '지하 주차장 제압',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'mod-5',
    campaignId: 'modern',
    code: '2-5',
    title: '폭풍 속 컨테이너 화물선',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: ['dmr'],
    rewardThrowables: [],
  },
  {
    id: 'mod-6',
    campaignId: 'modern',
    code: '2-6',
    title: '해상 시추선 잠입',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'mod-7',
    campaignId: 'modern',
    code: '2-7',
    title: '고가도로 봉쇄선 돌파',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: ['grenade_launcher'],
    rewardThrowables: [],
  },
  {
    id: 'mod-8',
    campaignId: 'modern',
    code: '2-8',
    title: '대사관 구출 작전',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'mod-9',
    campaignId: 'modern',
    code: '2-9',
    title: '공군 기지 활주로 침투',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'mod-10',
    campaignId: 'modern',
    code: '2-10',
    title: '도심 십자 교차로',
    subtitle: '',
    mode: 'domination',
    era: 'modern',
    rewardWeapons: ['plasma_rifle'],
    rewardThrowables: [],
  },
  // FUTURE (3-1..3-10)
  {
    id: 'fut-1',
    campaignId: 'future',
    code: '3-1',
    title: '격벽 연구소 침투',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    fixedKit: STEALTH_KITS.future,
    rewardWeapons: [],
    rewardThrowables: ['emp'],
  },
  {
    id: 'fut-2',
    campaignId: 'future',
    code: '3-2',
    title: '냉각수 발전소 암살',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'fut-3',
    campaignId: 'future',
    code: '3-3',
    title: '궤도 엘리베이터 보안 돔',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: ['arc_cannon'],
    rewardThrowables: [],
  },
  {
    id: 'fut-4',
    campaignId: 'future',
    code: '3-4',
    title: '사이버 금고 해킹 침투',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'fut-5',
    campaignId: 'future',
    code: '3-5',
    title: '지하 자동화 드론 공장',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: ['smart_launcher'],
    rewardThrowables: [],
  },
  {
    id: 'fut-6',
    campaignId: 'future',
    code: '3-6',
    title: '핵융합 도관 침투',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'fut-7',
    campaignId: 'future',
    code: '3-7',
    title: '궤도 첨탑 저격전',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'fut-8',
    campaignId: 'future',
    code: '3-8',
    title: '메카 격납고 강습',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: ['railgun'],
    rewardThrowables: [],
  },
  {
    id: 'fut-9',
    campaignId: 'future',
    code: '3-9',
    title: '오메가 외곽 방어선',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'fut-10',
    campaignId: 'future',
    code: '3-10',
    title: '오메가 코어 전면전',
    subtitle: '',
    mode: 'domination',
    era: 'future',
    rewardWeapons: [],
    rewardThrowables: [],
  },
];

export const EVENT_STAGES: readonly StageSpec[] = [
  {
    id: 'ev-beach',
    campaignId: 'ww2',
    code: 'EV-1',
    title: '노르망디 해변 상륙',
    subtitle: '',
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
    subtitle: '',
    mode: 'defense',
    era: 'ww2',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ev-shrine',
    campaignId: 'ww2',
    code: 'EV-3',
    title: '붉은 신사 결사 항전',
    subtitle: '',
    mode: 'defense',
    era: 'ww2',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ev-metro',
    campaignId: 'modern',
    code: 'EV-4',
    title: '지하철 중앙역 방어전',
    subtitle: '',
    mode: 'defense',
    era: 'modern',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ev-convoy',
    campaignId: 'modern',
    code: 'EV-5',
    title: '컨테이너 부두 강습',
    subtitle: '',
    mode: 'assault',
    era: 'modern',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ev-omega',
    campaignId: 'future',
    code: 'EV-6',
    title: '오메가 보안 프로토콜 돌파',
    subtitle: '',
    mode: 'assault',
    era: 'future',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
];

export const ALL_STAGES: readonly StageSpec[] = [...STAGES, ...EVENT_STAGES];

const VALID_STAGE_IDS = new Set<StageId>(ALL_STAGES.map((s) => s.id));
const MAIN_STAGE_IDS = new Set<StageId>(STAGES.map((s) => s.id));

function createEmptyNpcTrust(): Record<NpcId, number> {
  return { elena: 0, marco: 0, kaito: 0, vera: 0, aria: 0 };
}

function cloneProgress(progress: CampaignProgress): CampaignProgress {
  const stageMissions: Partial<Record<StageId, string[]>> = {};
  for (const [k, v] of Object.entries(progress.stageMissions)) {
    if (Array.isArray(v)) stageMissions[k as StageId] = [...v];
  }
  return {
    clearedStages: [...progress.clearedStages],
    stageBestScores: { ...progress.stageBestScores },
    stageMissions,
    unlockedAchievements: [...progress.unlockedAchievements],
    lifetimeStats: { ...progress.lifetimeStats },
    seenDialogues: [...progress.seenDialogues],
    npcTrust: { ...progress.npcTrust },
    dialogueFlags: [...progress.dialogueFlags],
  };
}

export function createEmptyProgress(): CampaignProgress {
  return {
    clearedStages: [],
    stageBestScores: {},
    stageMissions: {},
    unlockedAchievements: [],
    lifetimeStats: createEmptyLifetimeStats(),
    seenDialogues: [],
    npcTrust: createEmptyNpcTrust(),
    dialogueFlags: [],
  };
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

export function getAllowedWeaponsForEra(progress: CampaignProgress, era: EraId): Set<WeaponId> {
  const unlocked = getUnlockedWeapons(progress);
  const eraUnlocked = new Set<WeaponId>();
  for (const wid of unlocked) {
    if (getWeaponById(wid).era === era) {
      eraUnlocked.add(wid);
    }
  }
  if (eraUnlocked.size === 0) {
    for (const wid of ERA_FALLBACK_WEAPONS[era]) {
      eraUnlocked.add(wid);
    }
  }
  return eraUnlocked;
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

export function countStageMissionStars(progress: CampaignProgress, stageId: StageId): number {
  return progress.stageMissions[stageId]?.length ?? 0;
}

export function countTotalMissionStars(progress: CampaignProgress): number {
  let total = 0;
  for (const stage of ALL_STAGES) {
    total += countStageMissionStars(progress, stage.id);
  }
  return total;
}

export function getMaxMissionStars(): number {
  return ALL_STAGES.length * 3;
}

const WW2_STAGE_IDS = STAGES.filter((s) => s.campaignId === 'ww2').map((s) => s.id);
const MODERN_STAGE_IDS = STAGES.filter((s) => s.campaignId === 'modern').map((s) => s.id);
const FUTURE_STAGE_IDS = STAGES.filter((s) => s.campaignId === 'future').map((s) => s.id);
const EVENT_STAGE_IDS = EVENT_STAGES.map((s) => s.id);

function appendNewAchievements(progress: CampaignProgress): {
  nextUnlockedAchievements: string[];
  newlyUnlockedAchievements: string[];
} {
  const qualified = evaluateAchievements({
    clearedStages: progress.clearedStages,
    stageMissions: progress.stageMissions,
    lifetimeStats: progress.lifetimeStats,
    seenDialogues: progress.seenDialogues,
    npcTrust: progress.npcTrust,
    unlockedWeaponCount: getUnlockedWeapons(progress).size,
    mainWw2Ids: WW2_STAGE_IDS,
    mainModernIds: MODERN_STAGE_IDS,
    mainFutureIds: FUTURE_STAGE_IDS,
    eventIds: EVENT_STAGE_IDS,
    totalStars: countTotalMissionStars(progress),
  });
  const currentSet = new Set(progress.unlockedAchievements);
  const newlyUnlockedAchievements: string[] = [];
  for (const id of qualified) {
    if (!currentSet.has(id)) {
      currentSet.add(id);
      newlyUnlockedAchievements.push(id);
    }
  }
  return {
    nextUnlockedAchievements: Array.from(currentSet),
    newlyUnlockedAchievements,
  };
}

export function recordStageScore(
  progress: CampaignProgress,
  stageId: StageId,
  score: number,
): CampaignProgress {
  const safeScore = Number.isSafeInteger(score) && score >= 0 ? score : 0;
  const prevBest = progress.stageBestScores[stageId] ?? 0;
  if (safeScore <= prevBest) return progress;
  const next = cloneProgress(progress);
  next.stageBestScores[stageId] = safeScore;
  return next;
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

  const nextProgress = cloneProgress(progress);
  if (!nextProgress.clearedStages.includes(stageId)) {
    nextProgress.clearedStages.push(stageId);
  }
  const safeScore = Number.isSafeInteger(score) && score >= 0 ? score : 0;
  const prevBest = nextProgress.stageBestScores[stageId] ?? 0;
  if (safeScore > prevBest) {
    nextProgress.stageBestScores[stageId] = safeScore;
  }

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

export function recordBattleOutcome(
  progress: CampaignProgress,
  stageId: StageId,
  stats: BattleRunStats,
): {
  nextProgress: CampaignProgress;
  newlyUnlockedWeapons: WeaponId[];
  newlyUnlockedThrowables: ThrowableId[];
  nextStageId: StageId | null;
  missionResults: MissionEvaluationResult[];
  newlyCompletedMissions: string[];
  newlyUnlockedAchievements: string[];
} {
  const stage = getStageById(stageId);
  let nextProgress: CampaignProgress;
  let newlyUnlockedWeapons: WeaponId[] = [];
  let newlyUnlockedThrowables: ThrowableId[] = [];
  let nextStageId: StageId | null = null;

  if (stats.victory) {
    const clearRes = recordStageClear(progress, stageId, stats.score);
    nextProgress = clearRes.nextProgress;
    newlyUnlockedWeapons = clearRes.newlyUnlockedWeapons;
    newlyUnlockedThrowables = clearRes.newlyUnlockedThrowables;
    nextStageId = clearRes.nextStageId;
  } else {
    nextProgress = cloneProgress(recordStageScore(progress, stageId, stats.score));
  }

  nextProgress.lifetimeStats = mergeLifetimeStats(nextProgress.lifetimeStats, stats, stage.mode);

  const evalMissions = evaluateStageMissions(stageId, stats);
  const prevMissionIds = new Set(nextProgress.stageMissions[stageId] ?? []);
  const newlyCompletedMissions: string[] = [];
  for (const id of evalMissions.completedIds) {
    if (!prevMissionIds.has(id)) {
      prevMissionIds.add(id);
      newlyCompletedMissions.push(id);
    }
  }
  if (prevMissionIds.size > 0) {
    nextProgress.stageMissions[stageId] = Array.from(prevMissionIds);
  }

  const achRes = appendNewAchievements(nextProgress);
  nextProgress.unlockedAchievements = achRes.nextUnlockedAchievements;

  return {
    nextProgress,
    newlyUnlockedWeapons,
    newlyUnlockedThrowables,
    nextStageId,
    missionResults: evalMissions.results,
    newlyCompletedMissions,
    newlyUnlockedAchievements: achRes.newlyUnlockedAchievements,
  };
}

export function recordDialogueCompletion(
  progress: CampaignProgress,
  sceneId: string,
  trustDeltas: Partial<Record<NpcId, number>>,
  flagsSet: readonly string[],
): {
  nextProgress: CampaignProgress;
  newlyUnlockedAchievements: string[];
  trustChanges: { npcId: NpcId; delta: number; newValue: number }[];
} {
  const nextProgress = cloneProgress(progress);
  if (!nextProgress.seenDialogues.includes(sceneId)) {
    nextProgress.seenDialogues.push(sceneId);
  }
  const trustChanges: { npcId: NpcId; delta: number; newValue: number }[] = [];
  for (const npcId of NPC_IDS) {
    const delta = trustDeltas[npcId];
    if (typeof delta === 'number' && Number.isFinite(delta) && delta !== 0) {
      const nextVal = Math.max(0, Math.round((nextProgress.npcTrust[npcId] ?? 0) + delta));
      nextProgress.npcTrust[npcId] = nextVal;
      trustChanges.push({ npcId, delta: Math.round(delta), newValue: nextVal });
    }
  }
  for (const flag of flagsSet) {
    if (flag && !nextProgress.dialogueFlags.includes(flag)) {
      nextProgress.dialogueFlags.push(flag);
    }
  }
  const achRes = appendNewAchievements(nextProgress);
  nextProgress.unlockedAchievements = achRes.nextUnlockedAchievements;
  return {
    nextProgress,
    newlyUnlockedAchievements: achRes.newlyUnlockedAchievements,
    trustChanges,
  };
}

type ProgressStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function toSafeNonNegInt(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
}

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
  const stageMissions: Partial<Record<StageId, string[]>> = {};
  if (obj.stageMissions && typeof obj.stageMissions === 'object') {
    for (const [k, v] of Object.entries(obj.stageMissions as Record<string, unknown>)) {
      if (!VALID_STAGE_IDS.has(k as StageId) || !Array.isArray(v)) continue;
      const validIds = Array.from(
        new Set(v.filter((id): id is string => typeof id === 'string' && id.length > 0)),
      );
      if (validIds.length > 0) stageMissions[k as StageId] = validIds;
    }
  }
  const unlockedAchievements = Array.isArray(obj.unlockedAchievements)
    ? Array.from(
        new Set(
          obj.unlockedAchievements.filter(
            (id): id is string => typeof id === 'string' && id.length > 0,
          ),
        ),
      )
    : [];
  const rawStats = (
    obj.lifetimeStats && typeof obj.lifetimeStats === 'object' ? obj.lifetimeStats : {}
  ) as Record<string, unknown>;
  const lifetimeStats: LifetimeStats = {
    totalKills: toSafeNonNegInt(rawStats.totalKills),
    meleeKills: toSafeNonNegInt(rawStats.meleeKills),
    ambushKills: toSafeNonNegInt(rawStats.ambushKills),
    explosionKills: toSafeNonNegInt(rawStats.explosionKills),
    barrelKills: toSafeNonNegInt(rawStats.barrelKills),
    throwableKills: toSafeNonNegInt(rawStats.throwableKills),
    empDisables: toSafeNonNegInt(rawStats.empDisables),
    ghostClears: toSafeNonNegInt(rawStats.ghostClears),
    flawlessClears: toSafeNonNegInt(rawStats.flawlessClears),
    shieldEnemyKills: toSafeNonNegInt(rawStats.shieldEnemyKills),
    katanaNoHitClears: toSafeNonNegInt(rawStats.katanaNoHitClears),
    defenseHighHqClears: toSafeNonNegInt(rawStats.defenseHighHqClears),
  };
  const seenDialogues = Array.isArray(obj.seenDialogues)
    ? Array.from(
        new Set(
          obj.seenDialogues.filter((id): id is string => typeof id === 'string' && id.length > 0),
        ),
      )
    : [];
  const rawTrust = (obj.npcTrust && typeof obj.npcTrust === 'object' ? obj.npcTrust : {}) as Record<
    string,
    unknown
  >;
  const npcTrust = createEmptyNpcTrust();
  for (const id of NPC_IDS) {
    npcTrust[id] = toSafeNonNegInt(rawTrust[id]);
  }
  const dialogueFlags = Array.isArray(obj.dialogueFlags)
    ? Array.from(
        new Set(
          obj.dialogueFlags.filter((id): id is string => typeof id === 'string' && id.length > 0),
        ),
      )
    : [];

  return {
    clearedStages,
    stageBestScores,
    stageMissions,
    unlockedAchievements,
    lifetimeStats,
    seenDialogues,
    npcTrust,
    dialogueFlags,
  };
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
    return cloneProgress(memory);
  }

  function save(progress: CampaignProgress): CampaignProgress {
    memory = sanitizeProgress(progress);
    try {
      getStorage().setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(memory));
      persistent = true;
    } catch {
      persistent = false;
    }
    return cloneProgress(memory);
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
