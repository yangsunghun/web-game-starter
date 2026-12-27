import {
  createCampaignStorage,
  getAllowedWeaponsForEra,
  getNextPlayableStageId,
  getStageById,
  getUnlockedThrowables,
  type CampaignProgress,
  type CampaignTabId,
  type StageId,
} from '../core/campaign/progression';
import { validateLoadout } from '../core/loadout/loadout';
import type { AchievementCategory } from '../domain/achievements';
import type { NpcId } from '../domain/dialogue';
import type { EraId, ThrowableId, WeaponId } from '../domain/types';

export type PlayState =
  'briefing' | 'loading' | 'countdown' | 'playing' | 'paused' | 'victory' | 'defeat' | 'error';

export type BriefingView =
  'title' | 'theater' | 'campaign' | 'loadout' | 'armory' | 'records' | 'lounge';

export type AppState = {
  progress: CampaignProgress;
  playState: PlayState;
  briefingView: BriefingView;
  selectedTab: CampaignTabId;
  selectedStageId: StageId;
  selectedThrowable: ThrowableId;
  selectedLoadoutByEra: Record<EraId, WeaponId[]>;
  selectedLoadout: WeaponId[];
  armoryFilter: 'all' | EraId;
  recordsFilter: 'all' | AchievementCategory;
  selectedNpcId: NpcId;
  recentlyUnlocked: Set<WeaponId>;
  pendingNextStageId: StageId | null;
};

export function createAppStore() {
  const storage = createCampaignStorage();
  const initialProgress = storage.read();
  const initialStageId = getNextPlayableStageId(initialProgress);
  const initialEra = getStageById(initialStageId).era;

  const selectedLoadoutByEra: Record<EraId, WeaponId[]> = {
    ww2: validateLoadout(
      ['silenced_pistol', 'rifle'],
      getAllowedWeaponsForEra(initialProgress, 'ww2'),
      'ww2',
    ),
    modern: validateLoadout(
      ['assault_rifle'],
      getAllowedWeaponsForEra(initialProgress, 'modern'),
      'modern',
    ),
    future: validateLoadout(
      ['plasma_rifle'],
      getAllowedWeaponsForEra(initialProgress, 'future'),
      'future',
    ),
  };

  const state: AppState = {
    progress: initialProgress,
    playState: 'briefing',
    briefingView: 'title',
    selectedTab: 'ww2',
    selectedStageId: initialStageId,
    selectedThrowable: 'frag',
    selectedLoadoutByEra,
    selectedLoadout: selectedLoadoutByEra[initialEra],
    armoryFilter: 'all',
    recordsFilter: 'all',
    selectedNpcId: 'elena',
    recentlyUnlocked: new Set<WeaponId>(),
    pendingNextStageId: null,
  };

  function syncSelectionToUnlocks() {
    const stage = getStageById(state.selectedStageId);
    const era = stage.era;
    for (const e of ['ww2', 'modern', 'future'] as const) {
      const allowed = getAllowedWeaponsForEra(state.progress, e);
      state.selectedLoadoutByEra[e] = validateLoadout(state.selectedLoadoutByEra[e], allowed, e);
    }
    state.selectedLoadout = state.selectedLoadoutByEra[era];
    const unlockedThrowables = getUnlockedThrowables(state.progress);
    if (!unlockedThrowables.has(state.selectedThrowable)) {
      state.selectedThrowable = 'frag';
    }
  }

  return {
    state,
    storage,
    syncSelectionToUnlocks,
  };
}
