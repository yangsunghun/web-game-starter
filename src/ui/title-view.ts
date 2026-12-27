import type { AppState } from '../app/store';
import {
  countMainCleared,
  getNextPlayableStageId,
  getStageById,
  getUnlockedWeapons,
  STAGES,
} from '../core/campaign/progression';
import { ACHIEVEMENTS } from '../domain/achievements';
import { DIALOGUE_SCENES } from '../domain/dialogue';
import { WEAPONS } from '../domain/weapons';
import type { UiElements } from './dom';

export function renderTitleView(ui: UiElements, state: AppState) {
  const unlockedWeapons = getUnlockedWeapons(state.progress);
  const clearedTotal = countMainCleared(state.progress);
  const nextStage = getStageById(getNextPlayableStageId(state.progress));

  ui.titleProgressStamp.textContent = `CAMPAIGN ${clearedTotal}/${STAGES.length} | ARSENAL ${unlockedWeapons.size}/${WEAPONS.length}`;
  ui.menuDeployLabel.textContent = clearedTotal > 0 ? '이어하기' : '출격하기';
  ui.menuDeploySub.textContent = `${nextStage.code} ${nextStage.title}`;
  ui.menuArmorySub.textContent = `${unlockedWeapons.size} / ${WEAPONS.length}`;
  ui.menuRecordsSub.textContent = `${state.progress.unlockedAchievements.length} / ${ACHIEVEMENTS.length}`;
  ui.menuLoungeSub.textContent = `${state.progress.seenDialogues.length} / ${DIALOGUE_SCENES.length}`;
}
