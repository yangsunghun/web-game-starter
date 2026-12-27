import type { AppState } from '../app/store';
import {
  CAMPAIGNS,
  countMainCleared,
  countStageMissionStars,
  countTotalMissionStars,
  EVENT_STAGES,
  getMaxMissionStars,
  getNextPlayableStageId,
  getStageById,
  getStagesByTab,
  getUnlockedWeapons,
  isCampaignUnlocked,
  STAGES,
} from '../core/campaign/progression';
import { COVER_ART_URL, ERA_ART_URLS } from '../domain/art-assets';
import type { CampaignId, CampaignTabId } from '../domain/types';
import { WEAPONS } from '../domain/weapons';
import type { UiElements } from './dom';
import { getHudIconSvg } from './icons';

const THEATER_FLAVOR: Record<CampaignId, string> = {
  ww2: '유럽 참호전, 태평양 신사, 설원 요새 침투 작전',
  modern: '도심 시가전, 지하철 대테러, 해상 화물선 특수 작전',
  future: '오메가 보안망, 드론 공장, 궤도 첨탑 근미래 전장',
};

const THEATER_LOCK_HINT: Record<CampaignId, string> = {
  ww2: '',
  modern: '1-10 사령관 요새 클리어 시 개방',
  future: '2-10 도심 십자 교차로 클리어 시 개방',
};

export function renderTheaterView(
  ui: UiElements,
  state: AppState,
  listenerOptions: AddEventListenerOptions,
  callbacks: {
    onSelectTheater: (tab: CampaignTabId) => void;
  },
) {
  const clearedMain = countMainCleared(state.progress);
  const totalStars = countTotalMissionStars(state.progress);
  const maxStars = getMaxMissionStars();
  const unlockedWeapons = getUnlockedWeapons(state.progress);
  const nextStage = getStageById(getNextPlayableStageId(state.progress));

  ui.theaterSummary.textContent = `캠페인 ${clearedMain}/${STAGES.length} | 임무 ${totalStars}/${maxStars} | 무기고 ${unlockedWeapons.size}/${WEAPONS.length}`;
  ui.theaterGrid.innerHTML = '';

  for (const camp of CAMPAIGNS) {
    const unlocked = isCampaignUnlocked(camp.id, state.progress);
    const stages = getStagesByTab(camp.id);
    const cleared = stages.filter((s) => state.progress.clearedStages.includes(s.id)).length;
    const clearedAll = cleared === stages.length;
    const missionsDone = stages.reduce(
      (sum, s) => sum + countStageMissionStars(state.progress, s.id),
      0,
    );
    const missionsMax = stages.length * 3;
    const pct = Math.round((cleared / stages.length) * 100);
    const hasNextOp =
      unlocked && !clearedAll && !nextStage.isEvent && nextStage.campaignId === camp.id;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `theater-card${clearedAll ? ' cleared' : ''}${hasNextOp ? ' active-front' : ''}${unlocked ? '' : ' locked'}`;
    btn.dataset.theater = camp.id;
    btn.disabled = !unlocked;

    const statusHtml = !unlocked
      ? `<span class="theater-status lock">${getHudIconSvg('lock')}LOCKED</span>`
      : clearedAll
        ? `<span class="theater-status cleared">${getHudIconSvg('check')}CLEARED</span>`
        : hasNextOp
          ? '<span class="theater-status active">ACTIVE</span>'
          : '<span class="theater-status ready">READY</span>';

    const nextOpHtml = hasNextOp
      ? `<div class="theater-next-op"><span>다음 작전</span><strong>${nextStage.code} ${nextStage.title}</strong></div>`
      : '';

    const footerHtml = unlocked
      ? '<span class="theater-enter">전선 진입</span>'
      : `<span class="theater-lock-hint">${THEATER_LOCK_HINT[camp.id]}</span>`;

    btn.innerHTML = `
      <img class="theater-card-bg" src="${ERA_ART_URLS[camp.id]}" alt="" decoding="async" />
      <div class="theater-card-scrim" aria-hidden="true"></div>
      <div class="theater-card-body">
        <div class="theater-card-top">
          <span class="theater-year">${camp.roman} / ${camp.year}</span>
          ${statusHtml}
        </div>
        <div class="theater-card-mid">
          <h3 class="theater-card-title">${camp.title}</h3>
          <p class="theater-card-desc">${THEATER_FLAVOR[camp.id]}</p>
          ${nextOpHtml}
        </div>
        <div class="theater-card-foot">
          <div class="theater-stats">
            <span>${cleared} / ${stages.length} CLEARED</span>
            <span>임무 ${missionsDone}/${missionsMax}</span>
          </div>
          <div class="theater-progress-track" aria-hidden="true">
            <span style="width:${pct}%"></span>
          </div>
          <div class="theater-action-row">${footerHtml}</div>
        </div>
      </div>
    `;

    btn.addEventListener(
      'click',
      () => {
        if (!unlocked) return;
        callbacks.onSelectTheater(camp.id);
      },
      listenerOptions,
    );
    ui.theaterGrid.appendChild(btn);
  }

  // Always-unlocked Special Events card
  const eventCleared = EVENT_STAGES.filter((s) =>
    state.progress.clearedStages.includes(s.id),
  ).length;
  const eventClearedAll = eventCleared === EVENT_STAGES.length;
  const eventMissions = EVENT_STAGES.reduce(
    (sum, s) => sum + countStageMissionStars(state.progress, s.id),
    0,
  );
  const eventMissionsMax = EVENT_STAGES.length * 3;
  const eventPct = Math.round((eventCleared / EVENT_STAGES.length) * 100);

  const eventBtn = document.createElement('button');
  eventBtn.type = 'button';
  eventBtn.className = `theater-card event-theater${eventClearedAll ? ' cleared' : ''}`;
  eventBtn.dataset.theater = 'event';

  const eventStatusHtml = eventClearedAll
    ? `<span class="theater-status cleared">${getHudIconSvg('check')}CLEARED</span>`
    : '<span class="theater-status event">OPEN</span>';

  eventBtn.innerHTML = `
    <img class="theater-card-bg" src="${COVER_ART_URL}" alt="" decoding="async" />
    <div class="theater-card-scrim" aria-hidden="true"></div>
    <div class="theater-card-body">
      <div class="theater-card-top">
        <span class="theater-year">SPECIAL OPS</span>
        ${eventStatusHtml}
      </div>
      <div class="theater-card-mid">
        <h3 class="theater-card-title">EVENT OPS</h3>
        <p class="theater-card-desc">노르망디 상륙, 웨이브 방어, 시대별 특수 강습 (상시 개방)</p>
      </div>
      <div class="theater-card-foot">
        <div class="theater-stats">
          <span>${eventCleared} / ${EVENT_STAGES.length} CLEARED</span>
          <span>임무 ${eventMissions}/${eventMissionsMax}</span>
        </div>
        <div class="theater-progress-track" aria-hidden="true">
          <span style="width:${eventPct}%"></span>
        </div>
        <div class="theater-action-row"><span class="theater-enter">전선 진입</span></div>
      </div>
    </div>
  `;

  eventBtn.addEventListener('click', () => callbacks.onSelectTheater('event'), listenerOptions);
  ui.theaterGrid.appendChild(eventBtn);
}
