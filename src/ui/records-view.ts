import type { AppState } from '../app/store';
import { countTotalMissionStars, getMaxMissionStars } from '../core/campaign/progression';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENTS,
  type AchievementCategory,
  type AchievementIcon,
} from '../domain/achievements';
import type { UiElements } from './dom';
import { getHudIconSvg } from './icons';

function getMedalIconGlyph(icon: AchievementIcon): string {
  switch (icon) {
    case 'star':
      return '★';
    case 'crown':
      return '♛';
    case 'ghost':
      return '◈';
    case 'blade':
      return '†';
    case 'shield':
      return '⛨';
    case 'blast':
      return '✹';
    case 'emp':
      return '⚡';
    case 'arsenal':
      return '▤';
    case 'comms':
      return '◉';
    default:
      return '◆';
  }
}

export function renderRecordsView(
  ui: UiElements,
  state: AppState,
  listenerOptions: AddEventListenerOptions,
  onSelectFilter: (category: 'all' | AchievementCategory) => void,
) {
  const totalStars = countTotalMissionStars(state.progress);
  const maxStars = getMaxMissionStars();
  const unlockedSet = new Set(state.progress.unlockedAchievements);
  const unlockedCount = unlockedSet.size;
  const totalAchievements = ACHIEVEMENTS.length;
  const ls = state.progress.lifetimeStats;

  ui.recordsSummary.innerHTML = `
    <div class="records-kpi">
      <span>임무 별점</span>
      <strong>${totalStars} / ${maxStars}</strong>
      <div class="records-bar"><span style="width:${Math.round((totalStars / Math.max(1, maxStars)) * 100)}%"></span></div>
    </div>
    <div class="records-kpi">
      <span>훈장 확보</span>
      <strong>${unlockedCount} / ${totalAchievements}</strong>
      <div class="records-bar gold"><span style="width:${Math.round((unlockedCount / totalAchievements) * 100)}%"></span></div>
    </div>
    <div class="records-dossier">
      <div class="dossier-stat"><span>누적 처치</span><strong>${ls.totalKills}</strong></div>
      <div class="dossier-stat"><span>근접 암살</span><strong>${ls.meleeKills}</strong></div>
      <div class="dossier-stat"><span>유령 완수</span><strong>${ls.ghostClears}</strong></div>
      <div class="dossier-stat"><span>폭발 처치</span><strong>${ls.explosionKills + ls.barrelKills}</strong></div>
      <div class="dossier-stat"><span>EMP 교란</span><strong>${ls.empDisables}</strong></div>
    </div>
  `;

  ui.recordsFilters.innerHTML = '';
  for (const cat of ACHIEVEMENT_CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-tab${state.recordsFilter === cat.id ? ' active' : ''}`;
    btn.dataset.recordsFilter = cat.id;
    btn.setAttribute('aria-selected', String(state.recordsFilter === cat.id));
    btn.textContent = cat.label;
    btn.addEventListener('click', () => onSelectFilter(cat.id), listenerOptions);
    ui.recordsFilters.appendChild(btn);
  }

  const visible =
    state.recordsFilter === 'all'
      ? ACHIEVEMENTS
      : ACHIEVEMENTS.filter((a) => a.category === state.recordsFilter);

  ui.recordsGrid.innerHTML = '';
  for (const ach of visible) {
    const unlocked = unlockedSet.has(ach.id);
    const hiddenLocked = Boolean(ach.hidden && !unlocked);
    const card = document.createElement('div');
    card.className = `medal-card${unlocked ? ' unlocked' : ' locked'}${hiddenLocked ? ' classified' : ''}`;
    card.dataset.achievement = ach.id;

    const statusBadge = unlocked
      ? `<span class="medal-status ok">${getHudIconSvg('check')}수여</span>`
      : `<span class="medal-status">${getHudIconSvg('lock')}미달성</span>`;

    const title = hiddenLocked ? '기밀 훈장' : ach.title;
    const desc = hiddenLocked ? '작전 수행 중 조건이 해제됩니다.' : ach.description;
    const catLabel =
      ACHIEVEMENT_CATEGORIES.find((c) => c.id === ach.category)?.label ?? ach.category;

    card.innerHTML = `
      <div class="medal-head">
        <span class="medal-cat">${catLabel}</span>
        ${statusBadge}
      </div>
      <div class="medal-body">
        <div class="medal-emblem" aria-hidden="true">${getMedalIconGlyph(ach.icon)}</div>
        <div class="medal-text">
          <strong>${title}</strong>
          <small>${desc}</small>
        </div>
      </div>
    `;
    ui.recordsGrid.appendChild(card);
  }
}
