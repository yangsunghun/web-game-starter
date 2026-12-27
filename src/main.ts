import Phaser from 'phaser';
import { createAppStore, type BriefingView, type PlayState } from './app/store';
import { SoundEngine } from './audio/sfx';
import {
  getNextPlayableStageId,
  getStageById,
  getUnlockedThrowables,
  getUnlockedWeapons,
  recordStageClear,
  recordStageScore,
  STARTER_WEAPONS,
} from './core/campaign/progression';
import { DirectionInput } from './core/direction-input';
import { MAX_LOADOUT_SLOTS, validateLoadout } from './core/loadout/loadout';
import { COVER_ART_URL } from './domain/art-assets';
import type { EraId, SquadOrder } from './domain/types';
import { BattleScene } from './scenes/battle-scene';
import { renderCampaignView } from './ui/campaign-view';
import { queryUiElements } from './ui/dom';
import { createHudView } from './ui/hud-view';
import { getHudIconSvg, getOrderIconSvg, type HudIconKind } from './ui/icons';
import { renderLoadoutView } from './ui/loadout-view';
import { renderTitleView } from './ui/title-view';

const ui = queryUiElements();
const store = createAppStore();
const { state, storage, syncSelectionToUnlocks } = store;

const input = new DirectionInput([]);
const sound = new SoundEngine();
const formatScore = new Intl.NumberFormat('ko-KR');
const listeners = new AbortController();
const listenerOptions = { signal: listeners.signal };

let resetArmed = false;
let resetTimer: number | undefined;
let scene: BattleScene | undefined;
let game: Phaser.Game | undefined;

const hudView = createHudView(ui, listenerOptions, (id) => {
  if (state.playState !== 'playing' || !scene) return;
  scene.buyUpgrade(id);
});

function getStorageText(): string {
  return storage.isPersistent()
    ? '진행도와 무기 해금: 브라우저 로컬 저장'
    : '저장 공간을 사용할 수 없어 이번 접속 동안만 진행도를 유지합니다.';
}

function updateStorageMessage() {
  const text = getStorageText();
  ui.storageStatus.textContent = text;
  ui.briefingStorageStatus.textContent = text;
}

function initStaticIcons() {
  ui.coverArtImg.src = COVER_ART_URL;
  ui.muteIcon.innerHTML = getHudIconSvg('sound_on');

  document.querySelectorAll<HTMLElement>('[data-hud-icon]').forEach((el) => {
    const kind = el.dataset.hudIcon as HudIconKind;
    if (kind) el.innerHTML = getHudIconSvg(kind);
  });
  document.querySelectorAll<HTMLElement>('[data-order-icon]').forEach((el) => {
    const order = el.dataset.orderIcon as SquadOrder;
    if (order) el.innerHTML = getOrderIconSvg(order);
  });
}

function setBriefingView(view: BriefingView) {
  state.briefingView = view;
  if (view !== 'campaign' && resetArmed) {
    resetArmed = false;
    window.clearTimeout(resetTimer);
    ui.resetProgress.classList.remove('armed');
    ui.resetProgress.textContent = '진행 초기화';
  }
  renderBriefing();
}

function renderBriefing() {
  syncSelectionToUnlocks();
  const currentStage = getStageById(state.selectedStageId);
  const view = state.briefingView;

  ui.briefing.dataset.briefingView = view;
  ui.viewTitle.hidden = view !== 'title';
  ui.viewCampaign.hidden = view !== 'campaign';
  ui.viewLoadout.hidden = view !== 'loadout' && view !== 'armory';

  const activeEra: EraId =
    view === 'loadout'
      ? currentStage.era
      : view === 'campaign' && state.selectedTab !== 'event'
        ? state.selectedTab
        : 'ww2';
  ui.shell.dataset.era = activeEra;

  if (view === 'title') {
    renderTitleView(ui, state, listenerOptions, (tab) => {
      state.selectedTab = tab;
      setBriefingView('campaign');
    });
  } else if (view === 'campaign') {
    renderCampaignView(ui, state, listenerOptions, {
      onSelectTab: (tab) => {
        state.selectedTab = tab;
        renderBriefing();
      },
      onSelectStage: (stageId, tab) => {
        state.selectedStageId = stageId;
        state.selectedTab = tab;
        setBriefingView('loadout');
      },
    });
  } else {
    renderLoadoutView(ui, state, listenerOptions, {
      onSelectThrowable: (id) => {
        state.selectedThrowable = id;
        renderBriefing();
      },
      onToggleWeapon: (id, nextLoadout) => {
        state.recentlyUnlocked.delete(id);
        state.selectedLoadout = nextLoadout;
        renderBriefing();
      },
    });
  }

  updateStorageMessage();
}

function setState(next: PlayState, detail = '') {
  state.playState = next;
  input.setEnabled(next === 'playing');
  hudView.applyPlayState(next, state.pendingNextStageId, detail);
}

function syncGameScale() {
  if (!game || ui.workspace.hidden) return;
  game.scale.getParentBounds();
  game.scale.refresh();
}

function ensureGameAndStart() {
  syncSelectionToUnlocks();
  const stage = getStageById(state.selectedStageId);
  const unlockedWeapons = getUnlockedWeapons(state.progress);
  const unlockedThrowables = getUnlockedThrowables(state.progress);
  const fixedKit = stage.fixedKit;
  const config = {
    stageId: stage.id,
    mode: stage.mode,
    era: stage.era,
    weaponIds: fixedKit
      ? fixedKit.weapons
      : validateLoadout(state.selectedLoadout, unlockedWeapons),
    throwableId: fixedKit
      ? fixedKit.throwable
      : unlockedThrowables.has(state.selectedThrowable)
        ? state.selectedThrowable
        : 'frag',
  };

  state.pendingNextStageId = null;
  setState('loading');
  ui.announcement.textContent = '';

  try {
    if (!game || !scene) {
      scene = new BattleScene({
        input,
        sound,
        initialConfig: config,
        onCountdown: (hud) => {
          if (state.playState === 'briefing') {
            scene?.scene.pause();
            return;
          }
          setState('countdown');
          syncGameScale();
          hudView.renderHud(state, hud, getStorageText());
        },
        onReady: (hud) => {
          if (state.playState === 'briefing') {
            scene?.scene.pause();
            return;
          }
          setState('playing');
          syncGameScale();
          hudView.renderHud(state, hud, getStorageText());
          if (document.hidden) togglePause();
        },
        onHudUpdate: (hud) => {
          if (state.playState === 'briefing') {
            scene?.scene.pause();
            return;
          }
          hudView.renderHud(state, hud, getStorageText());
        },
        onAnnounce: (text) => {
          ui.announcement.textContent = text;
        },
        onVictory: (hud) => {
          if (state.playState === 'briefing') {
            scene?.scene.pause();
            return;
          }
          const result = recordStageClear(state.progress, state.selectedStageId, hud.score);
          state.progress = storage.save(result.nextProgress);
          state.pendingNextStageId = result.nextStageId;

          if (result.newlyUnlockedWeapons.length > 0) {
            for (const wid of result.newlyUnlockedWeapons) {
              state.recentlyUnlocked.add(wid);
              if (
                state.selectedLoadout.length < MAX_LOADOUT_SLOTS &&
                !state.selectedLoadout.includes(wid)
              ) {
                state.selectedLoadout = [...state.selectedLoadout, wid];
              }
            }
          }
          hudView.renderUnlockBanner(result.newlyUnlockedWeapons, result.newlyUnlockedThrowables);
          hudView.renderHud(state, hud, getStorageText());
          setState(
            'victory',
            `STAGE ${stage.code} | KILL ${hud.kills} | SCORE ${formatScore.format(hud.score)}`,
          );
        },
        onDefeat: (hud) => {
          if (state.playState === 'briefing') {
            scene?.scene.pause();
            return;
          }
          state.progress = storage.save(
            recordStageScore(state.progress, state.selectedStageId, hud.score),
          );
          state.pendingNextStageId = null;
          hudView.renderHud(state, hud, getStorageText());
          setState(
            'defeat',
            `STAGE ${stage.code} | KILL ${hud.kills} | SCORE ${formatScore.format(hud.score)}`,
          );
        },
      });

      game = new Phaser.Game({
        type: Phaser.AUTO,
        backgroundColor: '#121610',
        scale: {
          parent: 'game',
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
          width: 960,
          height: 580,
        },
        physics: {
          default: 'arcade',
          arcade: { fixedStep: true, fps: 60, debug: false },
        },
        scene: [scene],
      });
    } else {
      syncGameScale();
      scene.startBattle(config);
      window.requestAnimationFrame(syncGameScale);
    }
  } catch (error) {
    setState('error', error instanceof Error ? error.message : String(error));
  }
}

function openBriefing(view: BriefingView = 'campaign') {
  if (scene && scene.scene.isActive()) {
    scene.scene.pause();
  }
  const current = getStageById(state.selectedStageId);
  state.selectedTab = current.isEvent ? 'event' : current.campaignId;
  setBriefingView(view);
  setState('briefing');
}

function togglePause() {
  if (!scene) return;
  if (state.playState === 'playing') {
    scene.scene.pause();
    setState('paused');
  } else if (state.playState === 'paused') {
    scene.scene.resume();
    setState('playing');
  }
}

function restart() {
  if (state.playState === 'briefing' || state.playState === 'loading') return;
  if (state.playState === 'error') {
    window.location.reload();
    return;
  }
  ensureGameAndStart();
}

// Navigation wiring
ui.menuCampaign.addEventListener(
  'click',
  () => {
    state.selectedTab = getStageById(getNextPlayableStageId(state.progress)).campaignId;
    setBriefingView('campaign');
  },
  listenerOptions,
);

ui.menuDeploy.addEventListener(
  'click',
  () => {
    const nextId = getNextPlayableStageId(state.progress);
    state.selectedStageId = nextId;
    state.selectedTab = getStageById(nextId).campaignId;
    setBriefingView('loadout');
  },
  listenerOptions,
);

ui.menuArmory.addEventListener('click', () => setBriefingView('armory'), listenerOptions);
ui.menuEvents.addEventListener(
  'click',
  () => {
    state.selectedTab = 'event';
    setBriefingView('campaign');
  },
  listenerOptions,
);
ui.campaignBack.addEventListener('click', () => setBriefingView('title'), listenerOptions);
ui.campaignArmoryBtn.addEventListener('click', () => setBriefingView('armory'), listenerOptions);
ui.armoryToCampaign.addEventListener('click', () => setBriefingView('campaign'), listenerOptions);
ui.loadoutBack.addEventListener(
  'click',
  () => setBriefingView(state.briefingView === 'armory' ? 'title' : 'campaign'),
  listenerOptions,
);

ui.resetProgress.addEventListener(
  'click',
  () => {
    if (!resetArmed) {
      resetArmed = true;
      ui.resetProgress.classList.add('armed');
      ui.resetProgress.textContent = '다시 눌러 초기화';
      resetTimer = window.setTimeout(() => {
        resetArmed = false;
        ui.resetProgress.classList.remove('armed');
        ui.resetProgress.textContent = '진행 초기화';
      }, 3000);
      return;
    }
    window.clearTimeout(resetTimer);
    resetArmed = false;
    ui.resetProgress.classList.remove('armed');
    ui.resetProgress.textContent = '진행 초기화';
    state.progress = storage.reset();
    state.recentlyUnlocked.clear();
    state.selectedTab = 'ww2';
    state.selectedStageId = 'ww2-1';
    state.selectedThrowable = 'frag';
    state.selectedLoadout = validateLoadout(STARTER_WEAPONS, getUnlockedWeapons(state.progress));
    renderBriefing();
  },
  listenerOptions,
);

ui.messageNext.addEventListener(
  'click',
  () => {
    if (!state.pendingNextStageId) return;
    state.selectedStageId = state.pendingNextStageId;
    state.selectedTab = getStageById(state.pendingNextStageId).campaignId;
    state.pendingNextStageId = null;
    openBriefing('loadout');
  },
  listenerOptions,
);

for (const tab of ui.filterTabs) {
  tab.addEventListener(
    'click',
    () => {
      state.armoryFilter = (tab.dataset.armoryFilter as 'all' | EraId) ?? 'all';
      renderBriefing();
    },
    listenerOptions,
  );
}

ui.startBattle.addEventListener('click', ensureGameAndStart, listenerOptions);
ui.openBriefing.addEventListener('click', () => openBriefing('campaign'), listenerOptions);
ui.messageBriefing.addEventListener('click', () => openBriefing('campaign'), listenerOptions);
ui.pause.addEventListener('click', togglePause, listenerOptions);
ui.restart.addEventListener('click', restart, listenerOptions);
ui.messageAction.addEventListener(
  'click',
  () => {
    if (state.playState === 'paused') togglePause();
    else if (state.playState === 'victory' || state.playState === 'defeat') restart();
  },
  listenerOptions,
);

ui.mute.addEventListener(
  'click',
  () => {
    const nextMuted = !sound.isMuted();
    sound.setMuted(nextMuted);
    ui.mute.setAttribute('aria-pressed', String(nextMuted));
    ui.muteIcon.innerHTML = getHudIconSvg(nextMuted ? 'sound_off' : 'sound_on');
    ui.muteLabel.textContent = nextMuted ? 'MUTE' : 'SFX';
  },
  listenerOptions,
);

ui.meleeBtn.addEventListener(
  'click',
  () => {
    if (state.playState === 'playing' && scene) scene.triggerMelee();
  },
  listenerOptions,
);

ui.grenadeBtn.addEventListener(
  'click',
  () => {
    if (state.playState === 'playing' && scene) scene.throwGrenade();
  },
  listenerOptions,
);

for (const button of ui.weaponButtons) {
  button.addEventListener(
    'click',
    () => {
      if (state.playState !== 'playing' || !scene) return;
      scene.selectWeapon(Number(button.dataset.weaponSlot));
    },
    listenerOptions,
  );
}

for (const button of ui.orderButtons) {
  button.addEventListener(
    'click',
    () => {
      if (state.playState !== 'playing' || !scene) return;
      scene.setSquadOrder(button.dataset.order as SquadOrder);
    },
    listenerOptions,
  );
}

window.addEventListener(
  'keydown',
  (event) => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
    ) {
      return;
    }
    if (
      (state.playState === 'playing' || state.playState === 'paused') &&
      (event.code === 'KeyP' || event.code === 'Escape')
    ) {
      event.preventDefault();
      togglePause();
    }
  },
  listenerOptions,
);

document.addEventListener(
  'visibilitychange',
  () => {
    if (document.hidden && state.playState === 'playing') togglePause();
  },
  listenerOptions,
);

window.addEventListener(
  'blur',
  () => {
    if (state.playState === 'playing') togglePause();
  },
  listenerOptions,
);

window.addEventListener(
  'storage',
  () => {
    state.progress = storage.read();
    syncSelectionToUnlocks();
    renderBriefing();
    ui.best.textContent = formatScore.format(
      state.progress.stageBestScores[state.selectedStageId] ?? 0,
    );
  },
  listenerOptions,
);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    listeners.abort();
    input.destroy();
    game?.destroy(true);
  });
}

initStaticIcons();
hudView.initUpgradeButtons();
renderBriefing();
setState('briefing');
