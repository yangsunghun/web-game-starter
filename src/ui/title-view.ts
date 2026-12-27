import type { AppState } from '../app/store';
import {
  CAMPAIGNS,
  countMainCleared,
  getNextPlayableStageId,
  getStageById,
  getStagesByCampaign,
  getUnlockedWeapons,
  isCampaignUnlocked,
  STAGES,
} from '../core/campaign/progression';
import { ERA_ART_URLS } from '../domain/art-assets';
import { ACHIEVEMENTS } from '../domain/achievements';
import { DIALOGUE_SCENES } from '../domain/dialogue';
import type { CampaignTabId, EraId } from '../domain/types';
import { WEAPONS } from '../domain/weapons';
import type { UiElements } from './dom';
import { getHudIconSvg } from './icons';

const ERA_KOREAN_TITLES: Record<EraId, string> = {
  ww2: '2차 대전',
  modern: '현대전',
  future: '근미래전',
};

export function renderTitleView(
  ui: UiElements,
  state: AppState,
  listenerOptions: AddEventListenerOptions,
  onSelectCampaign: (tab: CampaignTabId) => void,
) {
  const unlockedWeapons = getUnlockedWeapons(state.progress);
  const clearedTotal = countMainCleared(state.progress);
  const nextStage = getStageById(getNextPlayableStageId(state.progress));

  ui.titleProgressStamp.textContent = `CAMPAIGN ${clearedTotal}/${STAGES.length} | ARSENAL ${unlockedWeapons.size}/${WEAPONS.length}`;
  ui.menuDeployLabel.textContent = clearedTotal > 0 ? '이어하기' : '출격하기';
  ui.menuDeploySub.textContent = `${nextStage.code} ${nextStage.title}`;
  ui.menuArmorySub.textContent = `${unlockedWeapons.size} / ${WEAPONS.length} 해금`;
  ui.menuRecordsSub.textContent = `${state.progress.unlockedAchievements.length} / ${ACHIEVEMENTS.length} 훈장`;
  ui.menuLoungeSub.textContent = `${state.progress.seenDialogues.length} / ${DIALOGUE_SCENES.length} 열람`;

  ui.titleCampaigns.innerHTML = '';
  for (const camp of CAMPAIGNS) {
    const campStages = getStagesByCampaign(camp.id);
    const clearedCount = campStages.filter((s) =>
      state.progress.clearedStages.includes(s.id),
    ).length;
    const unlocked = isCampaignUnlocked(camp.id, state.progress);
    const isComplete = clearedCount === campStages.length;
    const pct = Math.round((clearedCount / campStages.length) * 100);
    const stateHtml = !unlocked
      ? `<span class="title-camp-state locked">${getHudIconSvg('lock')}<span>잠김</span></span>`
      : isComplete
        ? `<span class="title-camp-state cleared">완료 ${clearedCount}/${campStages.length}</span>`
        : `<span class="title-camp-state open">입장 ${clearedCount}/${campStages.length}</span>`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `title-camp-card${unlocked ? '' : ' locked'}`;
    btn.dataset.campaignCard = camp.id;
    btn.innerHTML = `
      <div class="title-camp-thumb">
        <img src="${ERA_ART_URLS[camp.id]}" alt="${camp.title}" />
      </div>
      <div class="title-camp-info">
        <div class="title-camp-title-row">
          <strong>${ERA_KOREAN_TITLES[camp.id]}</strong>
          <span class="camp-year">${camp.year}</span>
        </div>
        <small>${camp.subtitle}</small>
        <div class="camp-bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
      </div>
      ${stateHtml}
    `;
    btn.addEventListener('click', () => onSelectCampaign(camp.id), listenerOptions);
    ui.titleCampaigns.appendChild(btn);
  }
}
