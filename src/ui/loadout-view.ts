import type { AppState } from '../app/store';
import {
  getAllowedWeaponsForEra,
  getStageById,
  getThrowableUnlockStage,
  getUnlockedThrowables,
  getUnlockedWeapons,
  getWeaponUnlockStage,
} from '../core/campaign/progression';
import { MAX_LOADOUT_SLOTS, toggleLoadoutWeapon } from '../core/loadout/loadout';
import { GAME_MODES } from '../core/modes/mode-engine';
import { ERA_ART_URLS } from '../domain/art-assets';
import { getBriefingForStage } from '../domain/dialogue';
import { ERA_THEMES } from '../domain/eras';
import { getStageMissions } from '../domain/missions';
import type { EraId, ThrowableId, WeaponId } from '../domain/types';
import { getWeaponById, THROWABLES, WEAPONS } from '../domain/weapons';
import type { UiElements } from './dom';
import { getHudIconSvg, getThrowableIconSvg, getWeaponStatBars } from './icons';
import { getWeaponArtImg, renderRewardChips } from './reward-chips';

const ERA_BADGES: Record<EraId, string> = {
  ww2: 'WWII',
  modern: '현대',
  future: 'SF',
};

export function renderLoadoutView(
  ui: UiElements,
  state: AppState,
  listenerOptions: AddEventListenerOptions,
  callbacks: {
    onSelectThrowable: (id: ThrowableId) => void;
    onToggleWeapon: (id: WeaponId, nextLoadout: WeaponId[]) => void;
  },
) {
  const unlockedWeapons = getUnlockedWeapons(state.progress);
  const unlockedThrowables = getUnlockedThrowables(state.progress);
  const currentStage = getStageById(state.selectedStageId);
  const isArmoryOnly = state.briefingView === 'armory';

  ui.loadoutBack.textContent = isArmoryOnly ? 'TITLE' : 'STAGES';
  ui.loadoutDossier.hidden = isArmoryOnly;
  ui.armoryHeader.hidden = !isArmoryOnly;
  ui.startBattle.hidden = isArmoryOnly;
  ui.armoryToCampaign.hidden = !isArmoryOnly;
  ui.loadoutBriefingBtn.hidden = isArmoryOnly;
  ui.loadoutSlotsBar.hidden = isArmoryOnly;
  ui.armoryHeaderSub.textContent = `해금 ${unlockedWeapons.size} / ${WEAPONS.length}, 투척 ${unlockedThrowables.size} / ${THROWABLES.length} (스테이지 클리어로 추가 해금)`;

  const modeMeta = GAME_MODES.find((m) => m.id === currentStage.mode) ?? GAME_MODES[0]!;
  const eraTheme = ERA_THEMES[currentStage.era];
  ui.dossierThumb.src = ERA_ART_URLS[currentStage.era];
  ui.dossierCode.textContent = currentStage.isEvent
    ? currentStage.code
    : `STAGE ${currentStage.code}`;
  ui.dossierMode.textContent = modeMeta.subtitle;
  ui.dossierEra.textContent = eraTheme.badge;
  ui.dossierEra.classList.toggle('future', currentStage.era === 'future');
  ui.dossierTitle.textContent = currentStage.title;
  if (
    currentStage.isEvent &&
    currentStage.rewardWeapons.length === 0 &&
    currentStage.rewardThrowables.length === 0
  ) {
    ui.dossierRewards.innerHTML = '<span class="event-chip">SPECIAL EVENT</span>';
  } else {
    renderRewardChips(ui.dossierRewards, currentStage.rewardWeapons, currentStage.rewardThrowables);
  }

  const stageMissions = getStageMissions(currentStage.id);
  const completedMissions = new Set(state.progress.stageMissions[currentStage.id] ?? []);
  ui.dossierMissions.innerHTML = stageMissions
    .map((mission) => {
      const done = completedMissions.has(mission.id);
      return `<span class="mission-chip${done ? ' done' : ''}">${done ? '✓' : '○'} ${mission.label}</span>`;
    })
    .join('');

  const briefingScene = getBriefingForStage(currentStage.id);
  const hasUnreadBriefing = Boolean(
    briefingScene && !state.progress.seenDialogues.includes(briefingScene.id),
  );
  ui.loadoutBriefingBtn.classList.toggle('has-unread', hasUnreadBriefing);

  ui.loadoutPreview.innerHTML = '';
  const fixedKit = currentStage.fixedKit;
  if (fixedKit) {
    ui.loadoutSlotLabel.textContent = 'SPEC-OPS FIXED KIT';
    const badge = document.createElement('span');
    badge.className = 'kit-badge';
    badge.textContent = 'SPEC-OPS KIT';
    ui.loadoutPreview.appendChild(badge);
    fixedKit.weapons.forEach((id, idx) => {
      const weapon = getWeaponById(id);
      const chip = document.createElement('div');
      chip.className = 'preview-slot';
      chip.innerHTML = `<span class="num">${idx + 1}</span>${getWeaponArtImg(id)}<strong>${weapon.shortName}</strong>`;
      ui.loadoutPreview.appendChild(chip);
    });
  } else {
    ui.loadoutSlotLabel.textContent = `EQUIPPED SLOTS (${state.selectedLoadout.length}/${MAX_LOADOUT_SLOTS})`;
    state.selectedLoadout.forEach((id, idx) => {
      const weapon = getWeaponById(id);
      const chip = document.createElement('div');
      chip.className = 'preview-slot';
      chip.innerHTML = `<span class="num">${idx + 1}</span>${getWeaponArtImg(id)}<strong>${weapon.shortName}</strong>`;
      ui.loadoutPreview.appendChild(chip);
    });
  }

  ui.throwableGrid.innerHTML = '';
  for (const item of THROWABLES) {
    const unlocked = unlockedThrowables.has(item.id);
    const active = fixedKit ? fixedKit.throwable === item.id : item.id === state.selectedThrowable;
    const reqStage = getThrowableUnlockStage(item.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `throw-card${active ? ' active' : ''}${item.emp ? ' future' : ''}${unlocked ? '' : ' locked'}`;
    btn.dataset.throwable = item.id;
    btn.disabled = !unlocked || Boolean(fixedKit);
    btn.title = unlocked
      ? item.description
      : `잠김 (STAGE ${reqStage?.code ?? '?'} 클리어 시 해금)`;
    btn.setAttribute('aria-pressed', String(active));
    btn.innerHTML = `${getThrowableIconSvg(item.id)}<strong>${item.shortName}</strong>${
      unlocked
        ? ''
        : `<span class="lock-mini">${getHudIconSvg('lock')}${reqStage?.code ?? '?'}</span>`
    }`;
    btn.addEventListener(
      'click',
      () => {
        if (!unlocked || fixedKit) return;
        callbacks.onSelectThrowable(item.id);
      },
      listenerOptions,
    );
    ui.throwableGrid.appendChild(btn);
  }

  const filterBar = ui.filterTabs[0]?.parentElement;
  if (filterBar) filterBar.hidden = !isArmoryOnly;

  for (const tab of ui.filterTabs) {
    const isActive = tab.dataset.armoryFilter === state.armoryFilter;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  }

  const stageEra = currentStage.era;
  const visibleWeapons = isArmoryOnly
    ? state.armoryFilter === 'all'
      ? WEAPONS
      : WEAPONS.filter((w) => w.era === state.armoryFilter)
    : WEAPONS.filter((w) => w.era === stageEra);
  const allowedForStage = getAllowedWeaponsForEra(state.progress, stageEra);
  const eraUnlockedCount = isArmoryOnly
    ? unlockedWeapons.size
    : visibleWeapons.filter((w) => unlockedWeapons.has(w.id)).length;

  ui.armoryCount.textContent = isArmoryOnly
    ? `해금 ${eraUnlockedCount} / ${WEAPONS.length}`
    : `${ERA_BADGES[stageEra]} 전용 ${eraUnlockedCount} / ${visibleWeapons.length}`;
  ui.armoryGrid.innerHTML = '';
  for (const weapon of visibleWeapons) {
    const unlocked = unlockedWeapons.has(weapon.id);
    const selectable = !isArmoryOnly && !fixedKit && allowedForStage.has(weapon.id);
    const slotIdx = !isArmoryOnly && !fixedKit ? state.selectedLoadout.indexOf(weapon.id) : -1;
    const selected = slotIdx >= 0;
    const isNew = state.recentlyUnlocked.has(weapon.id);
    const isFuture = weapon.era === 'future';
    const bars = getWeaponStatBars(weapon);
    const reqStage = getWeaponUnlockStage(weapon.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `armory-card${selected ? ' selected' : ''}${isFuture ? ' future' : ''}${unlocked ? '' : ' locked'}${isNew ? ' newly-unlocked' : ''}`;
    btn.dataset.armoryWeapon = weapon.id;
    btn.disabled = !unlocked || isArmoryOnly || Boolean(fixedKit) || !selectable;
    btn.title = unlocked
      ? `${weapon.name}: ${weapon.description}`
      : `잠김 (STAGE ${reqStage?.code ?? '?'} 클리어 시 해금)`;
    btn.setAttribute('aria-pressed', String(selected));
    const rightBadge = !unlocked
      ? `<span class="lock-badge">${getHudIconSvg('lock')}CLEAR ${reqStage?.code ?? '?'}</span>`
      : selected
        ? `<span class="slot-badge">${slotIdx + 1}</span>`
        : isNew
          ? '<span class="new-badge">NEW</span>'
          : '';
    btn.innerHTML = `
      <div class="armory-head">
        <span class="era-tag${isFuture ? ' future' : ''}">${ERA_BADGES[weapon.era]} / ${weapon.category}</span>
        ${rightBadge}
      </div>
      <div class="armory-icon">${getWeaponArtImg(weapon.id)}</div>
      <strong>${weapon.name}</strong>
      <div class="stat-bars" aria-hidden="true">
        <div class="stat-bar-row"><span>P</span><div class="stat-bar-track"><div class="stat-bar-fill power" style="width:${bars.power}%"></div></div></div>
        <div class="stat-bar-row"><span>R</span><div class="stat-bar-track"><div class="stat-bar-fill rate" style="width:${bars.rate}%"></div></div></div>
        <div class="stat-bar-row"><span>D</span><div class="stat-bar-track"><div class="stat-bar-fill range" style="width:${bars.range}%"></div></div></div>
      </div>
    `;
    btn.addEventListener(
      'click',
      () => {
        if (!unlocked || isArmoryOnly || fixedKit || !selectable) return;
        const nextLoadout = toggleLoadoutWeapon(
          state.selectedLoadout,
          weapon.id,
          allowedForStage,
          stageEra,
        );
        callbacks.onToggleWeapon(weapon.id, nextLoadout);
      },
      listenerOptions,
    );
    ui.armoryGrid.appendChild(btn);
  }
}
