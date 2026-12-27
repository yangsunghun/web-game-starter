import {
  createCampaignStorage,
  getNextPlayableStageId,
  getUnlockedThrowables,
  getUnlockedWeapons,
  STARTER_WEAPONS,
  type CampaignProgress,
  type CampaignTabId,
  type StageId,
} from '../core/campaign/progression';
import { validateLoadout } from '../core/loadout/loadout';
import type { EraId, ThrowableId, WeaponId } from '../domain/types';

export type PlayState =
  'briefing' | 'loading' | 'countdown' | 'playing' | 'paused' | 'victory' | 'defeat' | 'error';

export type BriefingView = 'title' | 'campaign' | 'loadout' | 'armory';

export type AppState = {
  progress: CampaignProgress;
  playState: PlayState;
  briefingView: BriefingView;
  selectedTab: CampaignTabId;
  selectedStageId: StageId;
  selectedThrowable: ThrowableId;
  selectedLoadout: WeaponId[];
  armoryFilter: 'all' | EraId;
  recentlyUnlocked: Set<WeaponId>;
  pendingNextStageId: StageId | null;
};

export function createAppStore() {
  const storage = createCampaignStorage();
  const initialProgress = storage.read();
  const state: AppState = {
    progress: initialProgress,
    playState: 'briefing',
    briefingView: 'title',
    selectedTab: 'ww2',
    selectedStageId: getNextPlayableStageId(initialProgress),
    selectedThrowable: 'frag',
    selectedLoadout: validateLoadout(STARTER_WEAPONS, getUnlockedWeapons(initialProgress)),
    armoryFilter: 'all',
    recentlyUnlocked: new Set<WeaponId>(),
    pendingNextStageId: null,
  };

  function syncSelectionToUnlocks() {
    const unlockedWeapons = getUnlockedWeapons(state.progress);
    const unlockedThrowables = getUnlockedThrowables(state.progress);
    state.selectedLoadout = validateLoadout(state.selectedLoadout, unlockedWeapons);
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
