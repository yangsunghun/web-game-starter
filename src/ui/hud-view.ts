import type { AppState, PlayState } from '../app/store';
import { getStageById } from '../core/campaign/progression';
import type { MissionEvaluationResult } from '../core/missions/mission-evaluator';
import type { UpgradeId } from '../core/modes/defense-economy';
import { formatSurvivalClock, type SurvivalUpgradeId } from '../core/modes/vampire-survival';
import { GAME_MODES } from '../core/modes/mode-engine';
import { ERA_THEMES } from '../domain/eras';
import type { SquadOrder, ThrowableId, WeaponId } from '../domain/types';
import { getThrowableById, getWeaponById } from '../domain/weapons';
import type { BattleHudState } from '../game/types';
import type { UiElements } from './dom';
import { getThrowableIconSvg } from './icons';
import { getWeaponArtImg } from './reward-chips';

const ORDER_LABELS: Record<SquadOrder, string> = {
  follow: '따라와',
  charge: '돌격',
  hold: '위치 사수',
};

const formatScore = new Intl.NumberFormat('ko-KR');

export function createHudView(
  ui: UiElements,
  listenerOptions: AddEventListenerOptions,
  onBuyUpgrade: (id: UpgradeId) => void,
  onChooseSurvivalUpgrade: (id: SurvivalUpgradeId) => void,
) {
  const upgradeButtonMap = new Map<UpgradeId, HTMLButtonElement>();
  let lastDomPointsKey = '';

  function initUpgradeButtons() {
    const specs: { id: UpgradeId; label: string }[] = [
      { id: 'reinforce', label: '분대 증원' },
      { id: 'turret', label: '거치 기관총' },
      { id: 'firepower', label: '화력 강화' },
      { id: 'supply', label: '응급 보급' },
    ];
    ui.upgradeGrid.innerHTML = '';
    for (const spec of specs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upgrade-btn';
      btn.dataset.upgrade = spec.id;
      btn.innerHTML = `<strong>${spec.label}</strong><span>-</span><small>-</small>`;
      btn.addEventListener('click', () => onBuyUpgrade(spec.id), listenerOptions);
      ui.upgradeGrid.appendChild(btn);
      upgradeButtonMap.set(spec.id, btn);
    }
    ui.survivalLevelupChoices.addEventListener(
      'click',
      (event) => {
        const button = (event.target as HTMLElement).closest<HTMLButtonElement>(
          '[data-survival-upgrade]',
        );
        if (!button?.dataset.survivalUpgrade) return;
        onChooseSurvivalUpgrade(button.dataset.survivalUpgrade as SurvivalUpgradeId);
      },
      listenerOptions,
    );
  }

  function renderUpgradeButtons(playState: PlayState, hud: BattleHudState) {
    for (const up of hud.upgrades) {
      const btn = upgradeButtonMap.get(up.id);
      if (!btn) continue;
      btn.disabled = playState !== 'playing' || !up.enabled;
      const labelEl = btn.querySelector('strong');
      const costEl = btn.querySelector('span');
      const detailEl = btn.querySelector('small');
      if (labelEl) labelEl.textContent = up.label;
      if (costEl) costEl.textContent = `${up.cost}G`;
      if (detailEl) detailEl.textContent = up.detail;
    }
  }

  function renderHud(state: AppState, hud: BattleHudState, storageText: string) {
    const stage = getStageById(state.selectedStageId);
    const modeMeta = GAME_MODES.find((m) => m.id === hud.mode) ?? GAME_MODES[0]!;
    const eraTheme = ERA_THEMES[hud.era];
    ui.shell.dataset.era = hud.era;
    ui.modeBadge.textContent = `${stage.code} ${modeMeta.subtitle}`;
    ui.eraBadge.textContent = eraTheme.badge;
    ui.eraBadge.classList.toggle('future', hud.era === 'future');
    ui.modeLabel.textContent = modeMeta.name;

    ui.orderGroup.hidden =
      hud.mode === 'survival' || (hud.mode === 'stealth' && !hud.hasSquadAllies);
    if (hud.mode === 'stealth') {
      ui.defenseShop.hidden = true;
      ui.dominationBar.hidden = true;
      ui.stealthStatus.hidden = false;
      const alertLabel =
        hud.stealthAlert === 'alert'
          ? 'ALERT'
          : hud.stealthAlert === 'suspicious'
            ? 'CAUTION'
            : 'GHOST';
      ui.stealthStatus.textContent = alertLabel;
      ui.stealthStatus.classList.toggle('suspicious', hud.stealthAlert === 'suspicious');
      ui.stealthStatus.classList.toggle('alert', hud.stealthAlert === 'alert');
      ui.objectiveStatus.textContent = hud.extractionActive
        ? 'EXFIL 탈출 이동'
        : `HVT ${hud.hvtRemaining}/${hud.hvtTotal}`;
    } else if (hud.mode === 'defense') {
      ui.stealthStatus.hidden = true;
      ui.objectiveStatus.textContent = `바리게이트 ${hud.hqHp}/${hud.hqMaxHp} | WAVE ${hud.wave}/${hud.totalWaves}`;
      ui.defenseShop.hidden = false;
      ui.dominationBar.hidden = true;
      ui.gold.textContent = formatScore.format(hud.gold);
      ui.hqHp.textContent = `${hud.hqHp} / ${hud.hqMaxHp}`;
      renderUpgradeButtons(state.playState, hud);
    } else if (hud.mode === 'domination' && hud.domination) {
      ui.stealthStatus.hidden = true;
      ui.defenseShop.hidden = true;
      ui.dominationBar.hidden = false;
      ui.objectiveStatus.textContent = `TARGET ${hud.domination.targetScore}`;
      const d = hud.domination;
      ui.dominationBar.dataset.target = String(d.targetScore);
      ui.domAllyScore.textContent = String(d.allyScore);
      ui.domEnemyScore.textContent = String(d.enemyScore);
      ui.domAllyFill.style.width = `${Math.min(100, (d.allyScore / d.targetScore) * 100)}%`;
      ui.domEnemyFill.style.width = `${Math.min(100, (d.enemyScore / d.targetScore) * 100)}%`;
      const domKey = d.points
        .map((pt) => `${pt.label}:${pt.contested ? 'contested' : pt.owner}`)
        .join('|');
      if (domKey !== lastDomPointsKey) {
        lastDomPointsKey = domKey;
        ui.domPoints.innerHTML = d.points
          .map(
            (pt) =>
              `<span class="dom-point ${pt.contested ? 'contested' : pt.owner}">${pt.label}</span>`,
          )
          .join('');
      }
    } else {
      ui.stealthStatus.hidden = true;
      ui.defenseShop.hidden = true;
      ui.dominationBar.hidden = true;
      if (hud.captureActive) {
        const pct = Math.round(hud.captureProgress * 100);
        ui.objectiveStatus.textContent = hud.captureContested
          ? `CONTESTED ${pct}%`
          : `CAPTURE ${pct}%`;
      } else if (hud.mode === 'survival' && hud.survival) {
        ui.objectiveStatus.textContent = `SURVIVE ${formatSurvivalClock(hud.survival.remainingMs)}`;
      } else {
        ui.objectiveStatus.textContent = `WAVE ${hud.wave}/${hud.totalWaves} CAPTURE`;
      }
    }

    const hpRatio = hud.maxHp > 0 ? Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100)) : 0;
    ui.hp.textContent = `${hud.hp} / ${hud.maxHp}`;
    ui.hpBar.style.width = `${hpRatio}%`;
    ui.hpBar.classList.toggle('low', hpRatio <= 32);

    const active = hud.activeWeapon;
    ui.weaponName.textContent = active.name;
    if (active.empty || !active.id) {
      if (ui.weaponIcon.dataset.weaponId !== '') {
        ui.weaponIcon.dataset.weaponId = '';
        ui.weaponIcon.innerHTML = '<span class="empty-hand-badge">맨손</span>';
      }
      ui.ammo.textContent = hud.nearbyDropName ? `줍기: ${hud.nearbyDropName}` : '맨손';
      ui.ammo.classList.remove('heat', 'overheated');
    } else {
      if (ui.weaponIcon.dataset.weaponId !== active.id) {
        ui.weaponIcon.dataset.weaponId = active.id;
        ui.weaponIcon.innerHTML = getWeaponArtImg(active.id);
      }
      if (active.useHeat) {
        const pct = Math.round(active.heatRatio * 100);
        ui.ammo.textContent =
          active.ammo <= 0
            ? '배터리 소진'
            : active.overheated
              ? `과열 ${pct}%`
              : `${active.ammo} | 열기 ${pct}%`;
        ui.ammo.classList.add('heat');
        ui.ammo.classList.toggle('overheated', active.overheated || active.ammo <= 0);
      } else {
        ui.ammo.textContent = active.reloading
          ? '재장전 중...'
          : active.ammo === 0 && active.reserveAmmo === 0
            ? '탄약 없음'
            : `${active.ammo} / ${active.reserveAmmo}`;
        ui.ammo.classList.remove('heat', 'overheated');
      }
    }

    for (const button of ui.weaponButtons) {
      const index = Number(button.dataset.weaponSlot);
      const slot = hud.slots[index];
      if (!slot) {
        button.hidden = true;
        continue;
      }
      button.hidden = false;
      button.classList.toggle('active', slot.active);
      button.classList.toggle('empty', slot.empty);
      button.classList.toggle('overheated', slot.overheated);
      button.classList.toggle('future', slot.useHeat);
      button.setAttribute('aria-pressed', String(slot.active));
      const nameEl = button.querySelector('.slot-name');
      if (nameEl) nameEl.textContent = slot.shortName;
      const iconEl = button.querySelector<HTMLElement>('.slot-icon');
      if (iconEl) {
        const nextId = slot.id ?? '';
        if (iconEl.dataset.weaponId !== nextId) {
          iconEl.dataset.weaponId = nextId;
          iconEl.innerHTML = slot.id ? getWeaponArtImg(slot.id) : '';
        }
      }
      const fill = button.querySelector<HTMLElement>('.slot-meter-fill');
      if (fill) {
        const ratio = slot.empty
          ? 0
          : slot.useHeat
            ? Math.min(1, slot.heatRatio)
            : slot.reloading
              ? slot.reloadRatio
              : slot.magSize > 0
                ? slot.ammo / slot.magSize
                : 0;
        fill.style.width = `${Math.round(ratio * 100)}%`;
      }
    }

    if (ui.throwableIcon.dataset.throwableId !== hud.throwableId) {
      ui.throwableIcon.dataset.throwableId = hud.throwableId;
      ui.throwableIcon.innerHTML = getThrowableIconSvg(hud.throwableId);
    }
    ui.throwableLabel.textContent = hud.throwableName;
    ui.grenadeCount.textContent = String(hud.grenades);
    ui.dropWeaponBtn.disabled = state.playState !== 'playing' || active.empty;
    ui.grenadeBtn.disabled = state.playState !== 'playing' || hud.grenades <= 0;
    const grenadeCd = Math.max(0, Math.min(1, hud.grenadeCooldownRatio));
    ui.grenadeBtn.style.setProperty('--cd-ratio', grenadeCd.toFixed(3));
    ui.grenadeBtn.classList.toggle('on-cooldown', grenadeCd > 0.01);

    ui.meleeBtn.disabled = state.playState !== 'playing' || !hud.meleeReady;
    const meleeCd = Math.max(0, Math.min(1, hud.meleeCooldownRatio));
    ui.meleeBtn.style.setProperty('--cd-ratio', meleeCd.toFixed(3));
    ui.meleeBtn.classList.toggle('on-cooldown', meleeCd > 0.01);
    ui.meleeBtn.classList.toggle(
      'ready-hit',
      state.playState === 'playing' && hud.meleeInRange && hud.meleeReady,
    );

    ui.squadOrder.textContent = ORDER_LABELS[hud.squadOrder];
    for (const button of ui.orderButtons) {
      const isActive = button.dataset.order === hud.squadOrder;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    }

    ui.wave.textContent =
      hud.mode === 'domination'
        ? 'LIVE'
        : hud.mode === 'stealth'
          ? `HVT ${hud.hvtRemaining}`
          : hud.mode === 'survival' && hud.survival
            ? formatSurvivalClock(hud.survival.remainingMs)
            : `${hud.wave}/${hud.totalWaves}`;

    if (hud.mode === 'survival' && hud.survival) {
      ui.survivalXp.hidden = false;
      ui.survivalLevel.textContent = `LV ${hud.survival.level}`;
      const xpRatio =
        hud.survival.xpToNext > 0 ? Math.max(0, Math.min(1, hud.survival.xp / hud.survival.xpToNext)) : 0;
      ui.survivalXpBar.style.width = `${Math.round(xpRatio * 100)}%`;
      const choices = hud.survival.choices;
      ui.survivalLevelup.hidden = !choices;
      if (choices) {
        const key = choices.map((choice) => `${choice.id}:${choice.nextStacks}`).join('|');
        if (ui.survivalLevelupChoices.dataset.key !== key) {
          ui.survivalLevelupChoices.dataset.key = key;
          ui.survivalLevelupChoices.innerHTML = choices
            .map(
              (choice) =>
                `<button type="button" class="survival-choice" data-survival-upgrade="${choice.id}"><strong>${choice.name} ${choice.nextStacks}</strong><span>${choice.detail}</span></button>`,
            )
            .join('');
        }
      }
    } else {
      ui.survivalXp.hidden = true;
      ui.survivalLevelup.hidden = true;
    }
    ui.enemiesLeft.textContent = String(hud.enemiesRemaining);
    ui.alliesAlive.textContent = String(hud.alliesAlive);
    ui.kills.textContent = String(hud.kills);
    ui.score.textContent = formatScore.format(hud.score);
    ui.best.textContent = formatScore.format(
      state.progress.stageBestScores[state.selectedStageId] ?? 0,
    );
    ui.storageStatus.textContent = storageText;
    ui.briefingStorageStatus.textContent = storageText;
  }

  function renderUnlockBanner(weapons: readonly WeaponId[], throwables: readonly ThrowableId[]) {
    if (weapons.length === 0 && throwables.length === 0) {
      ui.messageUnlocks.hidden = true;
      ui.messageUnlocks.innerHTML = '';
      return;
    }
    const chips: string[] = [];
    for (const wid of weapons) {
      const w = getWeaponById(wid);
      chips.push(`<span class="unlock-chip">${getWeaponArtImg(wid)}${w.name}</span>`);
    }
    for (const tid of throwables) {
      const t = getThrowableById(tid);
      chips.push(`<span class="unlock-chip">${getThrowableIconSvg(tid)}${t.name}</span>`);
    }
    ui.messageUnlocks.innerHTML = `
      <div class="unlock-strip-title">NEW UNLOCK!</div>
      <div class="unlock-strip-items">${chips.join('')}</div>
    `;
    ui.messageUnlocks.hidden = false;
  }

  function renderVictoryMissions(results: readonly MissionEvaluationResult[], hasDebrief: boolean) {
    if (results.length === 0) {
      ui.messageMissions.hidden = true;
      ui.messageMissions.innerHTML = '';
    } else {
      ui.messageMissions.innerHTML = results
        .map(
          (r) =>
            `<div class="message-mission-row${r.passed ? ' pass' : ''}"><span>${r.passed ? '★' : '☆'} ${r.spec.label}</span><span class="mission-badge">${r.passed ? 'PASS' : 'MISS'}</span></div>`,
        )
        .join('');
      ui.messageMissions.hidden = false;
    }
    ui.messageDebrief.hidden = !hasDebrief;
  }

  function applyPlayState(next: PlayState, pendingNextStageId: string | null, detail = '') {
    ui.shell.dataset.state = next;
    ui.viewport.dataset.state = next;

    const isBriefing = next === 'briefing';
    const isCountdown = next === 'countdown';
    const playing = next === 'playing';
    const paused = next === 'paused';
    const ended = next === 'victory' || next === 'defeat';

    ui.briefing.hidden = !isBriefing;
    ui.workspace.hidden = isBriefing;
    ui.openBriefing.hidden = isBriefing;
    ui.pause.hidden = isBriefing;
    ui.restart.hidden = isBriefing;

    ui.pause.disabled = !playing && !paused;
    ui.pause.textContent = paused ? '계속' : '일시정지';
    ui.restart.disabled = isBriefing || next === 'loading';
    ui.grenadeBtn.disabled = !playing;
    ui.message.hidden = playing || isBriefing || isCountdown;
    ui.messageAction.hidden = !paused && !ended;
    ui.messageBriefing.hidden = !paused && !ended;
    ui.messageNext.hidden = !(next === 'victory' && pendingNextStageId !== null);
    if (next !== 'victory') {
      ui.messageUnlocks.hidden = true;
      ui.messageMissions.hidden = true;
      ui.messageDebrief.hidden = true;
    }

    const titles: Record<PlayState, string> = {
      briefing: '',
      loading: 'LOADING',
      countdown: '',
      playing: '',
      paused: 'PAUSED',
      victory: 'STAGE CLEAR',
      defeat: 'MISSION FAILED',
      error: 'ERROR',
    };
    ui.messageTitle.textContent = titles[next];
    ui.messageDetail.textContent = detail;
    ui.messageAction.textContent = paused ? '계속' : '재출격';
    ui.messageAction.className =
      next === 'victory' && pendingNextStageId !== null ? 'btn secondary' : 'btn primary';

    if (next === 'victory' && pendingNextStageId !== null) {
      ui.messageNext.focus({ preventScroll: true });
    } else if (ended) {
      ui.messageAction.focus({ preventScroll: true });
    }
  }

  return {
    initUpgradeButtons,
    renderHud,
    renderUnlockBanner,
    renderVictoryMissions,
    applyPlayState,
  };
}
