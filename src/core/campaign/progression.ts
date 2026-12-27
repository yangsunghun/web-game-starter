import { NPC_IDS, type NpcId } from '../../domain/dialogue';
import type { BattleRunStats } from '../../domain/missions';
import {
  ALL_STAGES,
  CAMPAIGNS,
  EVENT_STAGES,
  getStageById,
  getStagesByCampaign,
  getStagesByTab,
  STAGES,
  STARTER_THROWABLES,
  STARTER_WEAPONS,
  type CampaignSpec,
  type StageSpec,
} from '../../domain/stages';
import type {
  CampaignId,
  CampaignTabId,
  EraId,
  StageId,
  ThrowableId,
  WeaponId,
} from '../../domain/types';
import { ERA_FALLBACK_WEAPONS, getWeaponById } from '../../domain/weapons';
import {
  createEmptyLifetimeStats,
  evaluateAchievements,
  mergeLifetimeStats,
  type LifetimeStats,
} from '../achievements/achievement-engine';
import { evaluateStageMissions, type MissionEvaluationResult } from '../missions/mission-evaluator';

export {
  ALL_STAGES,
  CAMPAIGNS,
  EVENT_STAGES,
  getStageById,
  getStagesByCampaign,
  getStagesByTab,
  STAGES,
  STARTER_THROWABLES,
  STARTER_WEAPONS,
};
export type { CampaignId, CampaignSpec, CampaignTabId, StageId, StageSpec };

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
