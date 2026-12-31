import type { AppState } from '../app/store';
import {
  CAMPAIGNS,
  countStageMissionStars,
  EVENT_STAGES,
  getStagesByTab,
  isCampaignUnlocked,
  isStageUnlocked,
} from '../core/campaign/progression';
import { GAME_MODES } from '../core/modes/mode-engine';
import { COVER_ART_URL, ERA_ART_URLS } from '../domain/art-assets';
import { ERA_THEMES } from '../domain/eras';
import { DEFAULT_STAGE_DIFFICULTY, getMapForStage } from '../domain/maps';
import { getStageMissions } from '../domain/missions';
import type { CampaignTabId, StageId } from '../domain/types';
import type { UiElements } from './dom';
import { getHudIconSvg, getModeIconSvg } from './icons';
import { buildStageTacticalSummary, renderMapPreview } from './map-preview';
import { renderRewardChips } from './reward-chips';

const formatScore = new Intl.NumberFormat('ko-KR');

const DIFFICULTY_TEXT: Record<number, string> = {
  1: 'LV.1 입문',
  2: 'LV.2 전술',
  3: 'LV.3 베테랑',
  4: 'LV.4 정예',
  5: 'LV.5 극한',
};

function renderMissionPips(done: number): string {
  const pips = [0, 1, 2].map((idx) => `<i class="pip${idx < done ? ' on' : ''}"></i>`).join('');
  return `<span class="mission-pips${done === 0 ? ' zero' : ''}" title="임무 달성 ${done}/3">${pips}<b>${done}/3</b></span>`;
}

export function renderCampaignView(
  ui: UiElements,
  state: AppState,
  listenerOptions: AddEventListenerOptions,
  callbacks: {
    onSelectTab: (tab: CampaignTabId) => void;
    onPreviewStage: (stageId: StageId, tab: CampaignTabId) => void;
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
    ui.campaignBannerSub.textContent = `시대별 상시 개방 이벤트 전장 (${EVENT_STAGES.length})`;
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

  let activeStage = tabStages.find((s) => s.id === state.selectedStageId);
  if (!activeStage) {
    activeStage = tabStages.find((s) => isStageUnlocked(s.id, state.progress)) ?? tabStages[0]!;
    if (isStageUnlocked(activeStage.id, state.progress)) {
      state.selectedStageId = activeStage.id;
    }
  }

  ui.stageGrid.innerHTML = '';
  for (const stage of tabStages) {
    const unlocked = isStageUnlocked(stage.id, state.progress);
    const cleared = state.progress.clearedStages.includes(stage.id);
    const isSelected = stage.id === activeStage.id;
    const bestScore = state.progress.stageBestScores[stage.id] ?? 0;
    const missionStarsCount = countStageMissionStars(state.progress, stage.id);
    const diff =
      getMapForStage(stage.id, stage.mode, stage.era).difficulty ?? DEFAULT_STAGE_DIFFICULTY;
    const diffLabel = DIFFICULTY_TEXT[diff.tier] ?? `LV.${diff.tier}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `stage-card${stage.isEvent ? ' event-card' : ''}${cleared ? ' cleared' : ''}${isSelected ? ' selected' : ''}${unlocked ? '' : ' locked'}`;
    btn.dataset.stage = stage.id;
    btn.disabled = !unlocked;
    btn.setAttribute('aria-current', isSelected ? 'true' : 'false');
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
      <div class="stage-best">
        <span class="diff-badge tier-${diff.tier}">${diffLabel}</span>
        ${renderMissionPips(missionStarsCount)}
        <span>BEST <strong>${formatScore.format(bestScore)}</strong></span>
      </div>
    `;
    btn.addEventListener(
      'click',
      () => {
        if (!unlocked) return;
        callbacks.onPreviewStage(stage.id, stage.isEvent ? 'event' : stage.campaignId);
      },
      listenerOptions,
    );
    ui.stageGrid.appendChild(btn);
  }

  // Right-side obsidian dark map preview & tactical briefing panel
  const activeUnlocked = isStageUnlocked(activeStage.id, state.progress);
  const activeMap = getMapForStage(activeStage.id, activeStage.mode, activeStage.era);
  const activeModeMeta = GAME_MODES.find((m) => m.id === activeStage.mode) ?? GAME_MODES[0]!;
  const activeEraTheme = ERA_THEMES[activeStage.era];
  const activeDiff = activeMap.difficulty ?? DEFAULT_STAGE_DIFFICULTY;
  const activeBest = state.progress.stageBestScores[activeStage.id] ?? 0;

  ui.stageDetailPanel.dataset.stagePreview = activeStage.id;
  ui.previewCode.textContent = activeStage.isEvent ? activeStage.code : `STAGE ${activeStage.code}`;
  ui.previewMode.textContent = activeModeMeta.subtitle;
  ui.previewEra.textContent = activeEraTheme.badge;
  ui.previewEra.classList.toggle('future', activeStage.era === 'future');
  ui.previewDiff.className = `diff-badge tier-${activeDiff.tier}`;
  ui.previewDiff.textContent = DIFFICULTY_TEXT[activeDiff.tier] ?? `LV.${activeDiff.tier}`;
  ui.previewBest.innerHTML = `BEST <strong>${formatScore.format(activeBest)}</strong>`;
  ui.previewTitle.textContent = activeStage.title;
  renderMapPreview(ui.previewMapBox, activeMap, activeStage.era);
  ui.previewDesc.textContent = buildStageTacticalSummary(activeStage, activeMap);

  const stageMissions = getStageMissions(activeStage.id);
  const doneIds = new Set(state.progress.stageMissions[activeStage.id] ?? []);
  ui.previewMissions.innerHTML = stageMissions
    .map((mission) => {
      const done = doneIds.has(mission.id);
      return `<span class="mission-chip${done ? ' done' : ''}">${done ? '✓' : '○'} ${mission.label}</span>`;
    })
    .join('');

  if (
    activeStage.isEvent &&
    activeStage.rewardWeapons.length === 0 &&
    activeStage.rewardThrowables.length === 0
  ) {
    ui.previewRewards.innerHTML = '<span class="event-chip">SPECIAL EVENT (상시 개방)</span>';
  } else {
    renderRewardChips(ui.previewRewards, activeStage.rewardWeapons, activeStage.rewardThrowables);
  }

  ui.campaignLoadoutBtn.disabled = !activeUnlocked;
  ui.campaignStartBtn.disabled = !activeUnlocked;
  ui.campaignStartBtn.textContent = activeUnlocked ? '작전 시작' : '잠김';
}
