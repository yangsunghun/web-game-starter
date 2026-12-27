import type { AppState } from '../app/store';
import {
  CAMPAIGNS,
  countStageMissionStars,
  EVENT_STAGES,
  getStagesByTab,
  isCampaignUnlocked,
  isStageUnlocked,
} from '../core/campaign/progression';
import { COVER_ART_URL, ERA_ART_URLS } from '../domain/art-assets';
import { DEFAULT_STAGE_DIFFICULTY, getMapForStage } from '../domain/maps';
import type { CampaignTabId, StageId } from '../domain/types';
import type { UiElements } from './dom';
import { getHudIconSvg, getModeIconSvg } from './icons';
import { renderRewardChips } from './reward-chips';

const formatScore = new Intl.NumberFormat('ko-KR');

export function renderCampaignView(
  ui: UiElements,
  state: AppState,
  listenerOptions: AddEventListenerOptions,
  callbacks: {
    onSelectTab: (tab: CampaignTabId) => void;
    onSelectStage: (stageId: StageId, tab: CampaignTabId) => void;
  },
) {
  ui.campaignTabs.innerHTML = '';
  for (const camp of CAMPAIGNS) {
    const unlocked = isCampaignUnlocked(camp.id, state.progress);
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = `campaign-tab${camp.id === state.selectedTab ? ' active' : ''}`;
    tab.dataset.campaignTab = camp.id;
    tab.setAttribute('aria-selected', String(camp.id === state.selectedTab));
    tab.innerHTML = `${unlocked ? '' : getHudIconSvg('lock')}<span>${camp.roman}. ${camp.title}</span>`;
    tab.addEventListener('click', () => callbacks.onSelectTab(camp.id), listenerOptions);
    ui.campaignTabs.appendChild(tab);
  }

  const eventTab = document.createElement('button');
  eventTab.type = 'button';
  eventTab.className = `campaign-tab event-tab${state.selectedTab === 'event' ? ' active' : ''}`;
  eventTab.dataset.campaignTab = 'event';
  eventTab.setAttribute('aria-selected', String(state.selectedTab === 'event'));
  eventTab.textContent = '★ EVENT';
  eventTab.addEventListener('click', () => callbacks.onSelectTab('event'), listenerOptions);
  ui.campaignTabs.appendChild(eventTab);

  const tabStages = getStagesByTab(state.selectedTab);
  const tabCleared = tabStages.filter((s) => state.progress.clearedStages.includes(s.id)).length;
  if (state.selectedTab === 'event') {
    ui.campaignBannerImg.src = COVER_ART_URL;
    ui.campaignBannerImg.alt = 'EVENT OPS';
    ui.campaignBannerYear.textContent = 'SPECIAL EVENT';
    ui.campaignClearLabel.textContent = `${tabCleared} / ${EVENT_STAGES.length} CLEARED`;
    ui.campaignBannerTitle.textContent = 'EVENT OPS';
    ui.campaignBannerSub.textContent = '시대별 상시 개방 이벤트 전장 (6)';
    ui.campaignClearFill.style.width = `${Math.round((tabCleared / EVENT_STAGES.length) * 100)}%`;
  } else {
    const activeCamp = CAMPAIGNS.find((c) => c.id === state.selectedTab) ?? CAMPAIGNS[0]!;
    ui.campaignBannerImg.src = ERA_ART_URLS[activeCamp.id];
    ui.campaignBannerImg.alt = activeCamp.title;
    ui.campaignBannerYear.textContent = `${activeCamp.roman} / ${activeCamp.year}`;
    ui.campaignClearLabel.textContent = `${tabCleared} / ${tabStages.length} CLEARED`;
    ui.campaignBannerTitle.textContent = activeCamp.title;
    ui.campaignBannerSub.textContent = activeCamp.subtitle;
    ui.campaignClearFill.style.width = `${Math.round((tabCleared / tabStages.length) * 100)}%`;
  }

  ui.stageGrid.innerHTML = '';
  for (const stage of tabStages) {
    const unlocked = isStageUnlocked(stage.id, state.progress);
    const cleared = state.progress.clearedStages.includes(stage.id);
    const bestScore = state.progress.stageBestScores[stage.id] ?? 0;
    const missionStarsCount = countStageMissionStars(state.progress, stage.id);
    const missionStarsText = `${'★'.repeat(missionStarsCount)}${'☆'.repeat(3 - missionStarsCount)}`;
    const diff =
      getMapForStage(stage.id, stage.mode, stage.era).difficulty ?? DEFAULT_STAGE_DIFFICULTY;
    const stars = `${'★'.repeat(diff.tier)}${'☆'.repeat(5 - diff.tier)}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `stage-card${stage.isEvent ? ' event-card' : ''}${cleared ? ' cleared' : ''}${unlocked ? '' : ' locked'}`;
    btn.dataset.stage = stage.id;
    btn.disabled = !unlocked;
    const statusHtml = cleared
      ? `<span class="stage-status cleared">${getHudIconSvg('check')}CLEARED</span>`
      : unlocked
        ? `<span class="stage-status ready">${stage.isEvent ? 'EVENT' : 'READY'}</span>`
        : `<span class="stage-status">${getHudIconSvg('lock')}LOCKED</span>`;

    btn.innerHTML = `
      <div class="stage-card-head">
        <span class="stage-code">${stage.isEvent ? stage.code : `STAGE ${stage.code}`}</span>
        ${statusHtml}
      </div>
      <div class="stage-mode-row">
        ${getModeIconSvg(stage.mode)}
        <div class="stage-title-block">
          <strong>${stage.title}</strong>
        </div>
      </div>
      <div class="stage-rewards"></div>
      <div class="stage-best">
        <span class="diff-badge tier-${diff.tier}">${stars} ${diff.label}</span>
        <span class="mission-stars${missionStarsCount === 0 ? ' zero' : ''}" title="임무 달성 ${missionStarsCount}/3">${missionStarsText}</span>
        <span>BEST <strong>${formatScore.format(bestScore)}</strong></span>
      </div>
    `;
    const rewardBox = btn.querySelector<HTMLElement>('.stage-rewards');
    if (rewardBox) {
      if (
        stage.isEvent &&
        stage.rewardWeapons.length === 0 &&
        stage.rewardThrowables.length === 0
      ) {
        rewardBox.innerHTML = '<span class="event-chip">SPECIAL EVENT (상시 개방)</span>';
      } else {
        renderRewardChips(rewardBox, stage.rewardWeapons, stage.rewardThrowables);
      }
    }
    btn.addEventListener(
      'click',
      () => {
        if (!unlocked) return;
        callbacks.onSelectStage(stage.id, stage.isEvent ? 'event' : stage.campaignId);
      },
      listenerOptions,
    );
    ui.stageGrid.appendChild(btn);
  }
}
