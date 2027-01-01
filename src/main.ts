import { createAppStore, type BriefingView, type PlayState } from './app/store';
import { SoundEngine } from './audio/sfx';
import {
  getAllowedWeaponsForEra,
  getNextPlayableStageId,
  getStageById,
  getStagesByTab,
  getUnlockedThrowables,
  getUnlockedWeapons,
  isStageUnlocked,
  recordBattleOutcome,
  recordDialogueCompletion,
} from './core/campaign/progression';
import { getAchievementById } from './domain/achievements';
import { getBriefingForStage, getDebriefForStage, NPC_PROFILES } from './domain/dialogue';
import { getWeaponById } from './domain/weapons';
import { DirectionInput } from './core/direction-input';
import {
  loadGameSettings,
  saveGameSettings,
  type GameSettings,
} from './core/settings/game-settings';
import { MAX_LOADOUT_SLOTS, validateLoadout } from './core/loadout/loadout';
import { COVER_ART_URL } from './domain/art-assets';
import type { EraId, SquadOrder } from './domain/types';
import type { BattleHost } from './game/game-host';
import type { BattleStartConfig } from './game/types';
import { renderCampaignView } from './ui/campaign-view';
import { createDialogueController } from './ui/dialogue-view';
import { queryUiElements } from './ui/dom';
import { createHudView } from './ui/hud-view';
import { getHudIconSvg, getOrderIconSvg, type HudIconKind } from './ui/icons';
import { renderLoadoutView } from './ui/loadout-view';
import { renderLoungeView } from './ui/lounge-view';
import { renderRecordsView } from './ui/records-view';
import { readSettingsForm, renderSettingsView } from './ui/settings-view';
import { renderTheaterView } from './ui/theater-view';
import { renderTitleView } from './ui/title-view';
import { showToast } from './ui/toast';

const ui = queryUiElements();
const store = createAppStore();
const { state, storage, syncSelectionToUnlocks } = store;

const input = new DirectionInput([]);
const sound = new SoundEngine();
let settings = loadGameSettings();
let settingsPausedBattle = false;
const formatScore = new Intl.NumberFormat('ko-KR');
const listeners = new AbortController();
const listenerOptions = { signal: listeners.signal };

let resetArmed = false;
let resetTimer: number | undefined;
let host: BattleHost | undefined;
let hostPromise: Promise<typeof import('./game/game-host')> | null = null;
let launchToken = 0;
let pendingDeployAfterBriefing = false;

const hudView = createHudView(
  ui,
  listenerOptions,
  (id) => {
    if (state.playState !== 'playing' || !host) return;
    host.buyUpgrade(id);
  },
  (id) => {
    if (state.playState !== 'playing' || !host) return;
    host.chooseSurvivalUpgrade(id);
  },
);

const dialogueController = createDialogueController(
  ui,
  listenerOptions,
  (payload) => {
    const res = recordDialogueCompletion(
      state.progress,
      payload.sceneId,
      payload.trustDeltas,
      payload.flagsSet,
    );
    state.progress = storage.save(res.nextProgress);
    for (const ch of res.trustChanges) {
      const profile = NPC_PROFILES[ch.npcId];
      showToast(ui.toastStack, {
        eyebrow: 'TRUST UPDATE',
        title: `${profile.name} ${profile.rank}`,
        detail: `신뢰도 ${ch.delta > 0 ? `+${ch.delta}` : ch.delta} (현재 ${ch.newValue})`,
        variant: 'trust',
      });
    }
    notifyAchievements(res.newlyUnlockedAchievements);
    if (pendingDeployAfterBriefing) {
      pendingDeployAfterBriefing = false;
      void ensureGameAndStart();
      return;
    }
    if (state.playState === 'briefing') {
      renderBriefing();
    }
  },
  (speaker) => {
    sound.unlock();
    sound.playBriefingType(speaker);
  },
  () => settings,
);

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

function persistSettings(next: GameSettings) {
  settings = saveGameSettings(next);
  sound.applySettings(settings);
  syncAudioButtons();
  if (!ui.settingsOverlay.hidden) renderSettingsView(ui, settings);
}

function openSettings() {
  renderSettingsView(ui, settings);
  ui.settingsOverlay.hidden = false;
  if (state.playState === 'playing' && host) {
    host.pause();
    settingsPausedBattle = true;
    setState('paused');
  }
}

function closeSettings() {
  if (ui.settingsOverlay.hidden) return;
  ui.settingsOverlay.hidden = true;
  if (settingsPausedBattle && state.playState === 'paused' && host) {
    settingsPausedBattle = false;
    host.resume();
    setState('playing');
  }
  settingsPausedBattle = false;
}

function syncAudioButtons() {
  const sfxMuted = sound.isSfxMuted();
  ui.mute.setAttribute('aria-pressed', String(sfxMuted));
  ui.muteIcon.innerHTML = getHudIconSvg(sfxMuted ? 'sound_off' : 'sound_on');
  ui.muteLabel.textContent = sfxMuted ? 'MUTE' : 'SFX';

  const bgmMuted = sound.isBgmMuted();
  ui.bgmToggle.setAttribute('aria-pressed', String(bgmMuted));
  ui.bgmIcon.innerHTML = getHudIconSvg(bgmMuted ? 'sound_off' : 'sound_on');
  ui.bgmLabel.textContent = bgmMuted ? 'OFF' : 'BGM';
}

function initStaticIcons() {
  ui.coverArtImg.src = COVER_ART_URL;
  ui.theaterBackdropImg.src = COVER_ART_URL;
  syncAudioButtons();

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

function notifyAchievements(ids: readonly string[]) {
  for (const id of ids) {
    const spec = getAchievementById(id);
    if (!spec) continue;
    showToast(ui.toastStack, {
      eyebrow: 'COMMENDATION',
      title: spec.title,
      detail: spec.description,
      variant: 'medal',
    });
  }
}

function renderBriefing() {
  syncSelectionToUnlocks();
  const currentStage = getStageById(state.selectedStageId);
  const view = state.briefingView;

  ui.briefing.dataset.briefingView = view;
  ui.viewTitle.hidden = view !== 'title';
  ui.viewTheater.hidden = view !== 'theater';
  ui.viewCampaign.hidden = view !== 'campaign';
  ui.viewLoadout.hidden = view !== 'loadout' && view !== 'armory';
  ui.viewRecords.hidden = view !== 'records';
  ui.viewLounge.hidden = view !== 'lounge';

  const activeEra: EraId =
    view === 'loadout'
      ? currentStage.era
      : view === 'campaign' && state.selectedTab !== 'event'
        ? state.selectedTab
        : 'ww2';
  ui.shell.dataset.era = activeEra;

  if (view === 'title') {
    renderTitleView(ui, state);
  } else if (view === 'theater') {
    renderTheaterView(ui, state, listenerOptions, {
      onSelectTheater: (tab) => {
        state.selectedTab = tab;
        const tabStages = getStagesByTab(tab);
        const nextId = getNextPlayableStageId(state.progress);
        if (tab !== 'event' && tabStages.some((s) => s.id === nextId)) {
          state.selectedStageId = nextId;
        } else {
          const firstUnlocked = tabStages.find((s) => isStageUnlocked(s.id, state.progress));
          if (firstUnlocked) state.selectedStageId = firstUnlocked.id;
        }
        setBriefingView('campaign');
      },
    });
  } else if (view === 'campaign') {
    renderCampaignView(ui, state, listenerOptions, {
      onSelectTab: (tab) => {
        state.selectedTab = tab;
        const tabStages = getStagesByTab(tab);
        if (!tabStages.some((s) => s.id === state.selectedStageId)) {
          const firstUnlocked = tabStages.find((s) => isStageUnlocked(s.id, state.progress));
          if (firstUnlocked) state.selectedStageId = firstUnlocked.id;
        }
        renderBriefing();
      },
      onPreviewStage: (stageId, tab) => {
        state.selectedStageId = stageId;
        state.selectedTab = tab;
        renderBriefing();
      },
    });
  } else if (view === 'records') {
    renderRecordsView(ui, state, listenerOptions, (category) => {
      state.recordsFilter = category;
      renderBriefing();
    });
  } else if (view === 'lounge') {
    renderLoungeView(ui, state, listenerOptions, {
      onSelectNpc: (npcId) => {
        state.selectedNpcId = npcId;
        renderBriefing();
      },
      onPlayScene: (scene) => {
        pendingDeployAfterBriefing = false;
        dialogueController.open(scene, state.progress);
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
        const stageEra = getStageById(state.selectedStageId).era;
        state.selectedLoadoutByEra[stageEra] = nextLoadout;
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
  sound.setLobbyBgmActive(next === 'briefing');
  hudView.applyPlayState(next, state.pendingNextStageId, detail);
}

async function ensureGameAndStart(): Promise<void> {
  syncSelectionToUnlocks();
  const stage = getStageById(state.selectedStageId);
  const allowedForStage = getAllowedWeaponsForEra(state.progress, stage.era);
  const unlockedThrowables = getUnlockedThrowables(state.progress);
  const fixedKit = stage.fixedKit;
  const config: BattleStartConfig = {
    stageId: stage.id,
    mode: stage.mode,
    era: stage.era,
    weaponIds: fixedKit
      ? fixedKit.weapons
      : validateLoadout(state.selectedLoadout, allowedForStage, stage.era),
    throwableId: fixedKit
      ? fixedKit.throwable
      : unlockedThrowables.has(state.selectedThrowable)
        ? state.selectedThrowable
        : 'frag',
  };

  const token = ++launchToken;
  state.pendingNextStageId = null;
  setState('loading');
  ui.announcement.textContent = '';

  try {
    if (!host) {
      hostPromise ??= import('./game/game-host');
      const { createBattleHost } = await hostPromise;
      if (token !== launchToken || state.playState === 'briefing') return;

      host = createBattleHost({
        parentId: 'game',
        isHidden: () => ui.workspace.hidden,
        input,
        sound,
        getSettings: () => settings,
        initialConfig: config,
        onCountdown: (hud) => {
          if (state.playState === 'briefing') {
            host?.pause();
            return;
          }
          setState('countdown');
          host?.syncScale();
          hudView.renderHud(state, hud, getStorageText());
        },
        onReady: (hud) => {
          if (state.playState === 'briefing') {
            host?.pause();
            return;
          }
          setState('playing');
          host?.syncScale();
          hudView.renderHud(state, hud, getStorageText());
          if (document.hidden) togglePause();
        },
        onHudUpdate: (hud) => {
          if (state.playState === 'briefing') {
            host?.pause();
            return;
          }
          hudView.renderHud(state, hud, getStorageText());
        },
        onAnnounce: (text) => {
          ui.announcement.textContent = text;
        },
        onVictory: (hud, stats) => {
          if (state.playState === 'briefing') {
            host?.pause();
            return;
          }
          const result = recordBattleOutcome(state.progress, state.selectedStageId, stats);
          state.progress = storage.save(result.nextProgress);
          state.pendingNextStageId = result.nextStageId;

          if (result.newlyUnlockedWeapons.length > 0) {
            for (const wid of result.newlyUnlockedWeapons) {
              state.recentlyUnlocked.add(wid);
              const wEra = getWeaponById(wid).era;
              const eraList = state.selectedLoadoutByEra[wEra];
              if (eraList.length < MAX_LOADOUT_SLOTS && !eraList.includes(wid)) {
                state.selectedLoadoutByEra[wEra] = [...eraList, wid];
              }
            }
          }
          hudView.renderUnlockBanner(result.newlyUnlockedWeapons, result.newlyUnlockedThrowables);
          hudView.renderVictoryMissions(
            result.missionResults,
            Boolean(getDebriefForStage(state.selectedStageId)),
          );
          hudView.renderHud(state, hud, getStorageText());
          notifyAchievements(result.newlyUnlockedAchievements);
          setState(
            'victory',
            `STAGE ${stage.code} | KILL ${hud.kills} | SCORE ${formatScore.format(hud.score)}`,
          );
        },
        onDefeat: (hud, stats) => {
          if (state.playState === 'briefing') {
            host?.pause();
            return;
          }
          const result = recordBattleOutcome(state.progress, state.selectedStageId, stats);
          state.progress = storage.save(result.nextProgress);
          state.pendingNextStageId = null;
          hudView.renderHud(state, hud, getStorageText());
          notifyAchievements(result.newlyUnlockedAchievements);
          setState(
            'defeat',
            `STAGE ${stage.code} | KILL ${hud.kills} | SCORE ${formatScore.format(hud.score)}`,
          );
        },
      });
    } else {
      host.startBattle(config);
    }
  } catch (error) {
    hostPromise = null;
    if (token !== launchToken) return;
    setState('error', error instanceof Error ? error.message : String(error));
  }
}

function openBriefing(view: BriefingView = 'campaign') {
  launchToken += 1;
  pendingDeployAfterBriefing = false;
  if (host?.isActive()) {
    host.pause();
  }
  const current = getStageById(state.selectedStageId);
  state.selectedTab = current.isEvent ? 'event' : current.campaignId;
  setBriefingView(view);
  setState('briefing');
}

function togglePause() {
  if (!host) return;
  if (state.playState === 'playing') {
    host.pause();
    setState('paused');
  } else if (state.playState === 'paused') {
    host.resume();
    setState('playing');
  }
}

function restart() {
  if (state.playState === 'briefing' || state.playState === 'loading') return;
  if (state.playState === 'error') {
    window.location.reload();
    return;
  }
  void ensureGameAndStart();
}

// Navigation wiring
ui.menuCampaign.addEventListener('click', () => setBriefingView('theater'), listenerOptions);
ui.theaterBack.addEventListener('click', () => setBriefingView('title'), listenerOptions);
ui.theaterArmoryBtn.addEventListener('click', () => setBriefingView('armory'), listenerOptions);
ui.theaterRecordsBtn.addEventListener('click', () => setBriefingView('records'), listenerOptions);
ui.theaterLoungeBtn.addEventListener('click', () => setBriefingView('lounge'), listenerOptions);

ui.menuArmory.addEventListener('click', () => setBriefingView('armory'), listenerOptions);
ui.menuRecords.addEventListener('click', () => setBriefingView('records'), listenerOptions);
ui.menuLounge.addEventListener('click', () => setBriefingView('lounge'), listenerOptions);
ui.menuSettings.addEventListener('click', openSettings, listenerOptions);
ui.openSettings.addEventListener('click', openSettings, listenerOptions);
ui.settingsClose.addEventListener('click', closeSettings, listenerOptions);
ui.settingsOverlay.addEventListener(
  'click',
  (event) => {
    if (event.target === ui.settingsOverlay) closeSettings();
  },
  listenerOptions,
);

const settingsInputs = [
  ui.settingsMasterVolume,
  ui.settingsSfxVolume,
  ui.settingsBgmVolume,
  ui.settingsSfxMuted,
  ui.settingsBgmMuted,
  ui.settingsScreenShake,
  ui.settingsShowMinimap,
  ui.settingsDialogueAuto,
  ...ui.settingsDialogueSpeed,
];
for (const inputEl of settingsInputs) {
  inputEl.addEventListener(
    'input',
    () => {
      persistSettings(readSettingsForm(ui, settings));
      if (!sound.isSfxMuted()) sound.unlock();
    },
    listenerOptions,
  );
}
ui.campaignBack.addEventListener('click', () => setBriefingView('theater'), listenerOptions);
ui.campaignArmoryBtn.addEventListener('click', () => setBriefingView('armory'), listenerOptions);
ui.campaignRecordsBtn.addEventListener('click', () => setBriefingView('records'), listenerOptions);
ui.campaignLoungeBtn.addEventListener('click', () => setBriefingView('lounge'), listenerOptions);
ui.recordsBack.addEventListener('click', () => setBriefingView('title'), listenerOptions);
ui.recordsToCampaign.addEventListener('click', () => setBriefingView('theater'), listenerOptions);
ui.loungeBack.addEventListener('click', () => setBriefingView('title'), listenerOptions);
ui.loungeToCampaign.addEventListener('click', () => setBriefingView('theater'), listenerOptions);
ui.loadoutBriefingBtn.addEventListener(
  'click',
  () => {
    const scene = getBriefingForStage(state.selectedStageId);
    if (scene) {
      pendingDeployAfterBriefing = false;
      dialogueController.open(scene, state.progress);
    }
  },
  listenerOptions,
);
ui.messageDebrief.addEventListener(
  'click',
  () => {
    const scene = getDebriefForStage(state.selectedStageId);
    if (scene) {
      pendingDeployAfterBriefing = false;
      dialogueController.open(scene, state.progress);
    }
  },
  listenerOptions,
);
ui.armoryToCampaign.addEventListener('click', () => setBriefingView('theater'), listenerOptions);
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
    state.selectedNpcId = 'elena';
    state.recordsFilter = 'all';
    state.selectedThrowable = 'frag';
    state.selectedLoadoutByEra.ww2 = validateLoadout(
      ['silenced_pistol', 'rifle'],
      getUnlockedWeapons(state.progress),
      'ww2',
    );
    state.selectedLoadoutByEra.modern = validateLoadout(
      ['assault_rifle'],
      getAllowedWeaponsForEra(state.progress, 'modern'),
      'modern',
    );
    state.selectedLoadoutByEra.future = validateLoadout(
      ['plasma_rifle'],
      getAllowedWeaponsForEra(state.progress, 'future'),
      'future',
    );
    state.selectedLoadout = state.selectedLoadoutByEra.ww2;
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

function startSelectedStageWithBriefing() {
  const briefing = getBriefingForStage(state.selectedStageId);
  if (briefing) {
    pendingDeployAfterBriefing = true;
    dialogueController.open(briefing, state.progress, { skipLabel: '즉시 출격' });
    return;
  }
  void ensureGameAndStart();
}

ui.campaignLoadoutBtn.addEventListener('click', () => setBriefingView('loadout'), listenerOptions);
ui.campaignStartBtn.addEventListener('click', startSelectedStageWithBriefing, listenerOptions);
ui.startBattle.addEventListener('click', startSelectedStageWithBriefing, listenerOptions);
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

ui.bgmToggle.addEventListener(
  'click',
  () => {
    persistSettings({ ...settings, bgmMuted: !sound.isBgmMuted() });
  },
  listenerOptions,
);

ui.mute.addEventListener(
  'click',
  () => {
    persistSettings({ ...settings, sfxMuted: !sound.isSfxMuted() });
  },
  listenerOptions,
);

ui.dropWeaponBtn.addEventListener(
  'click',
  () => {
    if (state.playState === 'playing' && host) host.dropActiveWeapon();
  },
  listenerOptions,
);

ui.meleeBtn.addEventListener(
  'click',
  () => {
    if (state.playState === 'playing' && host) host.triggerMelee();
  },
  listenerOptions,
);

ui.grenadeBtn.addEventListener(
  'click',
  () => {
    if (state.playState === 'playing' && host) host.throwGrenade();
  },
  listenerOptions,
);

for (const button of ui.weaponButtons) {
  button.addEventListener(
    'click',
    () => {
      if (state.playState !== 'playing' || !host) return;
      host.selectWeapon(Number(button.dataset.weaponSlot));
    },
    listenerOptions,
  );
}

for (const button of ui.orderButtons) {
  button.addEventListener(
    'click',
    () => {
      if (state.playState !== 'playing' || !host) return;
      host.setSquadOrder(button.dataset.order as SquadOrder);
    },
    listenerOptions,
  );
}

window.addEventListener(
  'keydown',
  (event) => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    if (!ui.settingsOverlay.hidden) {
      if (event.code === 'Escape') {
        event.preventDefault();
        closeSettings();
      }
      return;
    }
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
    ) {
      return;
    }
    if (dialogueController.handleKeyDown(event)) return;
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

const unlockOnInteraction = () => {
  if (!sound.isMuted()) {
    sound.unlock();
  }
};
window.addEventListener('pointerdown', unlockOnInteraction, listenerOptions);
window.addEventListener('keydown', unlockOnInteraction, listenerOptions);

document.addEventListener(
  'visibilitychange',
  () => {
    sound.setPageHidden(document.hidden);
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
    host?.destroy();
    sound.destroy();
  });
}

initStaticIcons();
hudView.initUpgradeButtons();
renderBriefing();
setState('briefing');
