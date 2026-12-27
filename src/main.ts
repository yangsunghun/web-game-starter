import Phaser from 'phaser';
import { SoundEngine } from './audio/sfx';
import type { SquadOrder } from './core/ai/squad-ai';
import {
  CAMPAIGNS,
  countMainCleared,
  createCampaignStorage,
  EVENT_STAGES,
  getNextPlayableStageId,
  getStageById,
  getStagesByCampaign,
  getStagesByTab,
  getThrowableUnlockStage,
  getUnlockedThrowables,
  getUnlockedWeapons,
  getWeaponUnlockStage,
  isCampaignUnlocked,
  isStageUnlocked,
  recordStageClear,
  recordStageScore,
  STAGES,
  STARTER_WEAPONS,
  type CampaignProgress,
  type CampaignTabId,
  type StageId,
} from './core/campaign/progression';
import { DirectionInput } from './core/direction-input';
import { MAX_LOADOUT_SLOTS, toggleLoadoutWeapon, validateLoadout } from './core/loadout/loadout';
import type { UpgradeId } from './core/modes/defense-economy';
import { GAME_MODES } from './core/modes/mode-engine';
import { COVER_ART_URL, ERA_ART_URLS, WEAPON_ART_URLS } from './domain/art-assets';
import { ERA_THEMES } from './domain/eras';
import { DEFAULT_STAGE_DIFFICULTY, getMapForStage } from './domain/maps';
import {
  getThrowableById,
  getWeaponById,
  THROWABLES,
  WEAPONS,
  type EraId,
  type ThrowableId,
  type WeaponId,
} from './domain/weapons';
import { BattleScene, type BattleHudState } from './scenes/battle-scene';
import {
  getHudIconSvg,
  getModeIconSvg,
  getOrderIconSvg,
  getThrowableIconSvg,
  getWeaponStatBars,
  type HudIconKind,
} from './ui/icons';

type PlayState =
  'briefing' | 'loading' | 'countdown' | 'playing' | 'paused' | 'victory' | 'defeat' | 'error';
type BriefingView = 'title' | 'campaign' | 'loadout' | 'armory';

function getElement<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`HTML 요소를 찾을 수 없습니다: ${id}`);
  return el as T;
}

const ui = {
  shell: getElement('shell'),
  briefing: getElement('briefing'),
  viewTitle: getElement('view-title'),
  viewCampaign: getElement('view-campaign'),
  viewLoadout: getElement('view-loadout'),
  coverArtImg: getElement<HTMLImageElement>('cover-art-img'),
  titleProgressStamp: getElement('title-progress-stamp'),
  menuCampaign: getElement<HTMLButtonElement>('menu-campaign'),
  menuDeploy: getElement<HTMLButtonElement>('menu-deploy'),
  menuDeployLabel: getElement('menu-deploy-label'),
  menuDeploySub: getElement('menu-deploy-sub'),
  menuArmory: getElement<HTMLButtonElement>('menu-armory'),
  menuArmorySub: getElement('menu-armory-sub'),
  menuEvents: getElement<HTMLButtonElement>('menu-events'),
  titleCampaigns: getElement('title-campaigns'),
  campaignBack: getElement<HTMLButtonElement>('campaign-back'),
  campaignTabs: getElement('campaign-tabs'),
  campaignArmoryBtn: getElement<HTMLButtonElement>('campaign-armory-btn'),
  resetProgress: getElement<HTMLButtonElement>('reset-progress'),
  campaignBannerImg: getElement<HTMLImageElement>('campaign-banner-img'),
  campaignBannerYear: getElement('campaign-banner-year'),
  campaignClearLabel: getElement('campaign-clear-label'),
  campaignBannerTitle: getElement('campaign-banner-title'),
  campaignBannerSub: getElement('campaign-banner-sub'),
  campaignClearFill: getElement('campaign-clear-fill'),
  stageGrid: getElement('stage-grid'),
  loadoutBack: getElement<HTMLButtonElement>('loadout-back'),
  loadoutDossier: getElement('loadout-dossier'),
  dossierThumb: getElement<HTMLImageElement>('dossier-thumb'),
  dossierCode: getElement('dossier-code'),
  dossierMode: getElement('dossier-mode'),
  dossierEra: getElement('dossier-era'),
  dossierTitle: getElement('dossier-title'),
  dossierRewards: getElement('dossier-rewards'),
  armoryHeader: getElement('armory-header'),
  armoryHeaderSub: getElement('armory-header-sub'),
  armoryToCampaign: getElement<HTMLButtonElement>('armory-to-campaign'),
  loadoutSlotsBar: getElement('loadout-slots-bar'),
  loadoutSlotLabel: getElement('loadout-slot-label'),
  loadoutPreview: getElement('briefing-loadout-preview'),
  throwableGrid: getElement('throwable-grid'),
  armoryCount: getElement('armory-count'),
  armoryGrid: getElement('armory-grid'),
  briefingStorageStatus: getElement('briefing-storage-status'),
  startBattle: getElement<HTMLButtonElement>('start-battle'),
  openBriefing: getElement<HTMLButtonElement>('open-briefing'),
  workspace: getElement('workspace'),
  modeBadge: getElement('mode-badge'),
  eraBadge: getElement('era-badge'),
  stealthStatus: getElement('stealth-status'),
  objectiveStatus: getElement('objective-status'),
  dominationBar: getElement('domination-bar'),
  domAllyScore: getElement('dom-ally-score'),
  domEnemyScore: getElement('dom-enemy-score'),
  domAllyFill: getElement('dom-ally-fill'),
  domEnemyFill: getElement('dom-enemy-fill'),
  domPoints: getElement('dom-points'),
  viewport: getElement('viewport'),
  message: getElement('message'),
  messageTitle: getElement('message-title'),
  messageDetail: getElement('message-detail'),
  messageUnlocks: getElement('message-unlocks'),
  messageNext: getElement<HTMLButtonElement>('message-next'),
  messageAction: getElement<HTMLButtonElement>('message-action'),
  messageBriefing: getElement<HTMLButtonElement>('message-briefing'),
  mute: getElement<HTMLButtonElement>('mute'),
  muteIcon: getElement('mute-icon'),
  muteLabel: getElement('mute-label'),
  pause: getElement<HTMLButtonElement>('pause'),
  restart: getElement<HTMLButtonElement>('restart'),
  meleeBtn: getElement<HTMLButtonElement>('melee-btn'),
  grenadeBtn: getElement<HTMLButtonElement>('grenade-btn'),
  throwableIcon: getElement('throwable-icon'),
  throwableLabel: getElement('throwable-label'),
  grenadeCount: getElement('grenade-count'),
  orderGroup: getElement('order-group'),
  defenseShop: getElement('defense-shop'),
  gold: getElement('gold'),
  hqHp: getElement('hq-hp'),
  upgradeGrid: getElement('upgrade-grid'),
  hp: getElement('hp'),
  hpBar: getElement('hp-bar'),
  weaponName: getElement('weapon-name'),
  weaponIcon: getElement('weapon-icon'),
  ammo: getElement('ammo'),
  modeLabel: getElement('mode-label'),
  wave: getElement('wave'),
  enemiesLeft: getElement('enemies-left'),
  alliesAlive: getElement('allies-alive'),
  kills: getElement('kills'),
  squadOrder: getElement('squad-order'),
  score: getElement('score'),
  best: getElement('best'),
  storageStatus: getElement('storage-status'),
  announcement: getElement('announcement'),
};

const weaponButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-weapon-slot]'),
);
const orderButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-order]'));
const filterTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-armory-filter]'));

const input = new DirectionInput([]);
const sound = new SoundEngine();
const campaignStorage = createCampaignStorage();
const formatScore = new Intl.NumberFormat('ko-KR');
const listeners = new AbortController();
const listenerOptions = { signal: listeners.signal };

const ORDER_LABELS: Record<SquadOrder, string> = {
  follow: '따라와',
  charge: '돌격',
  hold: '위치 사수',
};

const ERA_BADGES: Record<EraId, string> = {
  ww2: 'WWII',
  modern: '현대',
  future: 'SF',
};

let progress: CampaignProgress = campaignStorage.read();
let state: PlayState = 'briefing';
let briefingView: BriefingView = 'title';
let selectedTab: CampaignTabId = 'ww2';
let selectedStageId: StageId = getNextPlayableStageId(progress);
let selectedThrowable: ThrowableId = 'frag';
let selectedLoadout: WeaponId[] = validateLoadout(STARTER_WEAPONS, getUnlockedWeapons(progress));
let armoryFilter: 'all' | EraId = 'all';
let recentlyUnlocked = new Set<WeaponId>();
let pendingNextStageId: StageId | null = null;
let resetArmed = false;
let resetTimer: number | undefined;
let scene: BattleScene | undefined;
let game: Phaser.Game | undefined;

const upgradeButtonMap = new Map<UpgradeId, HTMLButtonElement>();

function syncSelectionToUnlocks() {
  const unlockedWeapons = getUnlockedWeapons(progress);
  const unlockedThrowables = getUnlockedThrowables(progress);
  selectedLoadout = validateLoadout(selectedLoadout, unlockedWeapons);
  if (!unlockedThrowables.has(selectedThrowable)) {
    selectedThrowable = 'frag';
  }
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

function updateStorageMessage() {
  const text = campaignStorage.isPersistent()
    ? '진행도와 무기 해금: 브라우저 로컬 저장'
    : '저장 공간을 사용할 수 없어 이번 접속 동안만 진행도를 유지합니다.';
  ui.storageStatus.textContent = text;
  ui.briefingStorageStatus.textContent = text;
}

function initUpgradeButtons() {
  const specs: { id: UpgradeId; label: string }[] = [
    { id: 'reinforce', label: '분대 증원' },
    { id: 'turret', label: '자동 포탑' },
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
    btn.addEventListener(
      'click',
      () => {
        if (state !== 'playing' || !scene) return;
        scene.buyUpgrade(spec.id);
      },
      listenerOptions,
    );
    ui.upgradeGrid.appendChild(btn);
    upgradeButtonMap.set(spec.id, btn);
  }
}

function renderUpgradeButtons(hud: BattleHudState) {
  for (const up of hud.upgrades) {
    const btn = upgradeButtonMap.get(up.id);
    if (!btn) continue;
    btn.disabled = state !== 'playing' || !up.enabled;
    const labelEl = btn.querySelector('strong');
    const costEl = btn.querySelector('span');
    const detailEl = btn.querySelector('small');
    if (labelEl) labelEl.textContent = up.label;
    if (costEl) costEl.textContent = `${up.cost}G`;
    if (detailEl) detailEl.textContent = up.detail;
  }
}

function setBriefingView(view: BriefingView) {
  briefingView = view;
  if (view !== 'campaign' && resetArmed) {
    resetArmed = false;
    window.clearTimeout(resetTimer);
    ui.resetProgress.classList.remove('armed');
    ui.resetProgress.textContent = '진행 초기화';
  }
  renderBriefing();
}

function getWeaponArtImg(id: WeaponId): string {
  return `<img class="weapon-art" src="${WEAPON_ART_URLS[id]}" alt="" />`;
}

function renderRewardChips(
  container: HTMLElement,
  rewardWeapons: readonly WeaponId[],
  rewardThrowables: readonly ThrowableId[],
) {
  container.innerHTML = '';
  for (const wid of rewardWeapons) {
    const w = getWeaponById(wid);
    const chip = document.createElement('span');
    chip.className = 'reward-chip';
    chip.innerHTML = `${getWeaponArtImg(wid)}<span>${w.shortName}</span>`;
    container.appendChild(chip);
  }
  for (const tid of rewardThrowables) {
    const t = getThrowableById(tid);
    const chip = document.createElement('span');
    chip.className = 'reward-chip';
    chip.innerHTML = `${getThrowableIconSvg(tid)}<span>${t.shortName}</span>`;
    container.appendChild(chip);
  }
}

const ERA_KOREAN_TITLES: Record<EraId, string> = {
  ww2: '2차 대전',
  modern: '현대전',
  future: '근미래전',
};

function renderBriefing() {
  syncSelectionToUnlocks();
  const unlockedWeapons = getUnlockedWeapons(progress);
  const unlockedThrowables = getUnlockedThrowables(progress);
  const clearedTotal = countMainCleared(progress);
  const nextStage = getStageById(getNextPlayableStageId(progress));
  const currentStage = getStageById(selectedStageId);

  ui.briefing.dataset.briefingView = briefingView;
  ui.viewTitle.hidden = briefingView !== 'title';
  ui.viewCampaign.hidden = briefingView !== 'campaign';
  ui.viewLoadout.hidden = briefingView !== 'loadout' && briefingView !== 'armory';

  const activeEra: EraId =
    briefingView === 'loadout'
      ? currentStage.era
      : briefingView === 'campaign' && selectedTab !== 'event'
        ? selectedTab
        : 'ww2';
  ui.shell.dataset.era = activeEra;

  // ---- Title view ----
  ui.titleProgressStamp.textContent = `CAMPAIGN ${clearedTotal}/${STAGES.length} | ARSENAL ${unlockedWeapons.size}/${WEAPONS.length}`;
  ui.menuDeployLabel.textContent = clearedTotal > 0 ? '이어하기' : '출격하기';
  ui.menuDeploySub.textContent = `${nextStage.code} ${nextStage.title}`;
  ui.menuArmorySub.textContent = `${unlockedWeapons.size} / ${WEAPONS.length} 해금`;

  ui.titleCampaigns.innerHTML = '';
  for (const camp of CAMPAIGNS) {
    const campStages = getStagesByCampaign(camp.id);
    const clearedCount = campStages.filter((s) => progress.clearedStages.includes(s.id)).length;
    const unlocked = isCampaignUnlocked(camp.id, progress);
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
    btn.addEventListener(
      'click',
      () => {
        selectedTab = camp.id;
        setBriefingView('campaign');
      },
      listenerOptions,
    );
    ui.titleCampaigns.appendChild(btn);
  }

  // ---- Campaign view ----
  ui.campaignTabs.innerHTML = '';
  for (const camp of CAMPAIGNS) {
    const unlocked = isCampaignUnlocked(camp.id, progress);
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = `campaign-tab${camp.id === selectedTab ? ' active' : ''}`;
    tab.dataset.campaignTab = camp.id;
    tab.setAttribute('aria-selected', String(camp.id === selectedTab));
    tab.innerHTML = `${unlocked ? '' : getHudIconSvg('lock')}<span>${camp.roman}. ${camp.title}</span>`;
    tab.addEventListener(
      'click',
      () => {
        selectedTab = camp.id;
        renderBriefing();
      },
      listenerOptions,
    );
    ui.campaignTabs.appendChild(tab);
  }

  const eventTab = document.createElement('button');
  eventTab.type = 'button';
  eventTab.className = `campaign-tab event-tab${selectedTab === 'event' ? ' active' : ''}`;
  eventTab.dataset.campaignTab = 'event';
  eventTab.setAttribute('aria-selected', String(selectedTab === 'event'));
  eventTab.textContent = '★ EVENT';
  eventTab.addEventListener(
    'click',
    () => {
      selectedTab = 'event';
      renderBriefing();
    },
    listenerOptions,
  );
  ui.campaignTabs.appendChild(eventTab);

  const tabStages = getStagesByTab(selectedTab);
  const tabCleared = tabStages.filter((s) => progress.clearedStages.includes(s.id)).length;
  if (selectedTab === 'event') {
    ui.campaignBannerImg.src = COVER_ART_URL;
    ui.campaignBannerImg.alt = 'EVENT OPS';
    ui.campaignBannerYear.textContent = 'SPECIAL EVENT';
    ui.campaignClearLabel.textContent = `${tabCleared} / ${EVENT_STAGES.length} CLEARED`;
    ui.campaignBannerTitle.textContent = 'EVENT OPS';
    ui.campaignBannerSub.textContent = '노르망디 해변 상륙, 전초기지 사방 방어 (상시 개방)';
    ui.campaignClearFill.style.width = `${Math.round((tabCleared / EVENT_STAGES.length) * 100)}%`;
  } else {
    const activeCamp = CAMPAIGNS.find((c) => c.id === selectedTab) ?? CAMPAIGNS[0]!;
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
    const unlocked = isStageUnlocked(stage.id, progress);
    const cleared = progress.clearedStages.includes(stage.id);
    const modeMeta = GAME_MODES.find((m) => m.id === stage.mode) ?? GAME_MODES[0]!;
    const bestScore = progress.stageBestScores[stage.id] ?? 0;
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
          <small>${modeMeta.name} | ${stage.subtitle}</small>
        </div>
      </div>
      <div class="stage-rewards"></div>
      <div class="stage-best">
        <span class="diff-badge tier-${diff.tier}">${stars} ${diff.label}</span>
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
        selectedStageId = stage.id;
        selectedTab = stage.isEvent ? 'event' : stage.campaignId;
        setBriefingView('loadout');
      },
      listenerOptions,
    );
    ui.stageGrid.appendChild(btn);
  }

  // ---- Loadout & Armory view ----
  const isArmoryOnly = briefingView === 'armory';
  ui.loadoutBack.textContent = isArmoryOnly ? 'TITLE' : 'STAGES';
  ui.loadoutDossier.hidden = isArmoryOnly;
  ui.armoryHeader.hidden = !isArmoryOnly;
  ui.startBattle.hidden = isArmoryOnly;
  ui.armoryToCampaign.hidden = !isArmoryOnly;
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
    ui.loadoutSlotLabel.textContent = `EQUIPPED SLOTS (${selectedLoadout.length}/${MAX_LOADOUT_SLOTS})`;
    selectedLoadout.forEach((id, idx) => {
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
    const active = fixedKit ? fixedKit.throwable === item.id : item.id === selectedThrowable;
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
        selectedThrowable = item.id;
        renderBriefing();
      },
      listenerOptions,
    );
    ui.throwableGrid.appendChild(btn);
  }

  for (const tab of filterTabs) {
    const isActive = tab.dataset.armoryFilter === armoryFilter;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  }

  ui.armoryCount.textContent = `해금 ${unlockedWeapons.size} / ${WEAPONS.length}`;
  ui.armoryGrid.innerHTML = '';
  const visibleWeapons =
    armoryFilter === 'all' ? WEAPONS : WEAPONS.filter((w) => w.era === armoryFilter);
  for (const weapon of visibleWeapons) {
    const unlocked = unlockedWeapons.has(weapon.id);
    const slotIdx = !isArmoryOnly && !fixedKit ? selectedLoadout.indexOf(weapon.id) : -1;
    const selected = slotIdx >= 0;
    const isNew = recentlyUnlocked.has(weapon.id);
    const isFuture = weapon.era === 'future';
    const bars = getWeaponStatBars(weapon);
    const reqStage = getWeaponUnlockStage(weapon.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `armory-card${selected ? ' selected' : ''}${isFuture ? ' future' : ''}${unlocked ? '' : ' locked'}${isNew ? ' newly-unlocked' : ''}`;
    btn.dataset.armoryWeapon = weapon.id;
    btn.disabled = !unlocked || isArmoryOnly || Boolean(fixedKit);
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
        if (!unlocked || isArmoryOnly || fixedKit) return;
        recentlyUnlocked.delete(weapon.id);
        selectedLoadout = toggleLoadoutWeapon(selectedLoadout, weapon.id, unlockedWeapons);
        renderBriefing();
      },
      listenerOptions,
    );
    ui.armoryGrid.appendChild(btn);
  }

  updateStorageMessage();
}

function renderHud(hud: BattleHudState) {
  const stage = getStageById(selectedStageId);
  const modeMeta = GAME_MODES.find((m) => m.id === hud.mode) ?? GAME_MODES[0]!;
  const eraTheme = ERA_THEMES[hud.era];
  ui.shell.dataset.era = hud.era;
  ui.modeBadge.textContent = `${stage.code} ${modeMeta.subtitle}`;
  ui.eraBadge.textContent = eraTheme.badge;
  ui.eraBadge.classList.toggle('future', hud.era === 'future');
  ui.modeLabel.textContent = modeMeta.name;

  ui.orderGroup.hidden = hud.mode === 'stealth';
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
    ui.objectiveStatus.textContent = `HVT ${hud.hvtRemaining}/${hud.hvtTotal}`;
  } else if (hud.mode === 'defense') {
    ui.stealthStatus.hidden = true;
    ui.objectiveStatus.textContent = `HQ ${hud.hqHp}/${hud.hqMaxHp} | WAVE ${hud.wave}/${hud.totalWaves}`;
    ui.defenseShop.hidden = false;
    ui.dominationBar.hidden = true;
    ui.gold.textContent = formatScore.format(hud.gold);
    ui.hqHp.textContent = `${hud.hqHp} / ${hud.hqMaxHp}`;
    renderUpgradeButtons(hud);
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
    ui.domPoints.innerHTML = d.points
      .map(
        (pt) =>
          `<span class="dom-point ${pt.contested ? 'contested' : pt.owner}">${pt.label}</span>`,
      )
      .join('');
  } else {
    ui.stealthStatus.hidden = true;
    ui.defenseShop.hidden = true;
    ui.dominationBar.hidden = true;
    if (hud.captureActive) {
      const pct = Math.round(hud.captureProgress * 100);
      ui.objectiveStatus.textContent = hud.captureContested
        ? `CONTESTED ${pct}%`
        : `CAPTURE ${pct}%`;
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
  if (ui.weaponIcon.dataset.weaponId !== active.id) {
    ui.weaponIcon.dataset.weaponId = active.id;
    ui.weaponIcon.innerHTML = getWeaponArtImg(active.id);
  }
  if (active.useHeat) {
    const pct = Math.round(active.heatRatio * 100);
    ui.ammo.textContent = active.overheated ? `과열 ${pct}%` : `열기 ${pct}%`;
    ui.ammo.classList.add('heat');
    ui.ammo.classList.toggle('overheated', active.overheated);
  } else {
    ui.ammo.textContent = active.reloading ? '재장전 중...' : `${active.ammo} / ${active.magSize}`;
    ui.ammo.classList.remove('heat', 'overheated');
  }

  for (const button of weaponButtons) {
    const index = Number(button.dataset.weaponSlot);
    const slot = hud.slots[index];
    if (!slot) {
      button.hidden = true;
      continue;
    }
    button.hidden = false;
    button.classList.toggle('active', slot.active);
    button.classList.toggle('overheated', slot.overheated);
    button.classList.toggle('future', slot.useHeat);
    button.setAttribute('aria-pressed', String(slot.active));
    const nameEl = button.querySelector('.slot-name');
    if (nameEl) nameEl.textContent = slot.shortName;
    const iconEl = button.querySelector<HTMLElement>('.slot-icon');
    if (iconEl && iconEl.dataset.weaponId !== slot.id) {
      iconEl.dataset.weaponId = slot.id;
      iconEl.innerHTML = getWeaponArtImg(slot.id);
    }
    const fill = button.querySelector<HTMLElement>('.slot-meter-fill');
    if (fill) {
      const ratio = slot.useHeat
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
  ui.grenadeBtn.disabled = state !== 'playing' || hud.grenades <= 0;
  ui.meleeBtn.disabled = state !== 'playing' || !hud.meleeReady;
  ui.meleeBtn.classList.toggle(
    'ready-hit',
    state === 'playing' && hud.meleeInRange && hud.meleeReady,
  );

  ui.squadOrder.textContent = ORDER_LABELS[hud.squadOrder];
  for (const button of orderButtons) {
    const isActive = button.dataset.order === hud.squadOrder;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  }

  ui.wave.textContent =
    hud.mode === 'domination'
      ? 'LIVE'
      : hud.mode === 'stealth'
        ? `HVT ${hud.hvtRemaining}`
        : `${hud.wave}/${hud.totalWaves}`;
  ui.enemiesLeft.textContent = String(hud.enemiesRemaining);
  ui.alliesAlive.textContent = String(hud.alliesAlive);
  ui.kills.textContent = String(hud.kills);
  ui.score.textContent = formatScore.format(hud.score);
  ui.best.textContent = formatScore.format(progress.stageBestScores[selectedStageId] ?? 0);
  updateStorageMessage();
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

function setState(next: PlayState, detail = '') {
  state = next;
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

  input.setEnabled(playing);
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

function syncGameScale() {
  if (!game || ui.workspace.hidden) return;
  game.scale.getParentBounds();
  game.scale.refresh();
}

function ensureGameAndStart() {
  syncSelectionToUnlocks();
  const stage = getStageById(selectedStageId);
  const unlockedWeapons = getUnlockedWeapons(progress);
  const unlockedThrowables = getUnlockedThrowables(progress);
  const fixedKit = stage.fixedKit;
  const config = {
    stageId: stage.id,
    mode: stage.mode,
    era: stage.era,
    weaponIds: fixedKit ? fixedKit.weapons : validateLoadout(selectedLoadout, unlockedWeapons),
    throwableId: fixedKit
      ? fixedKit.throwable
      : unlockedThrowables.has(selectedThrowable)
        ? selectedThrowable
        : 'frag',
  };

  pendingNextStageId = null;
  setState('loading');
  ui.announcement.textContent = '';

  try {
    if (!game || !scene) {
      scene = new BattleScene({
        input,
        sound,
        initialConfig: config,
        onCountdown: (hud) => {
          if (state === 'briefing') {
            scene?.scene.pause();
            return;
          }
          setState('countdown');
          syncGameScale();
          renderHud(hud);
        },
        onReady: (hud) => {
          if (state === 'briefing') {
            scene?.scene.pause();
            return;
          }
          setState('playing');
          syncGameScale();
          renderHud(hud);
          if (document.hidden) togglePause();
        },
        onHudUpdate: (hud) => {
          if (state === 'briefing') {
            scene?.scene.pause();
            return;
          }
          renderHud(hud);
        },
        onAnnounce: (text) => {
          ui.announcement.textContent = text;
        },
        onVictory: (hud) => {
          if (state === 'briefing') {
            scene?.scene.pause();
            return;
          }
          const result = recordStageClear(progress, selectedStageId, hud.score);
          progress = campaignStorage.save(result.nextProgress);
          pendingNextStageId = result.nextStageId;

          if (result.newlyUnlockedWeapons.length > 0) {
            for (const wid of result.newlyUnlockedWeapons) {
              recentlyUnlocked.add(wid);
              if (selectedLoadout.length < MAX_LOADOUT_SLOTS && !selectedLoadout.includes(wid)) {
                selectedLoadout = [...selectedLoadout, wid];
              }
            }
          }
          renderUnlockBanner(result.newlyUnlockedWeapons, result.newlyUnlockedThrowables);
          renderHud(hud);
          setState(
            'victory',
            `STAGE ${stage.code} | KILL ${hud.kills} | SCORE ${formatScore.format(hud.score)}`,
          );
        },
        onDefeat: (hud) => {
          if (state === 'briefing') {
            scene?.scene.pause();
            return;
          }
          progress = campaignStorage.save(recordStageScore(progress, selectedStageId, hud.score));
          pendingNextStageId = null;
          renderHud(hud);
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
  const current = getStageById(selectedStageId);
  selectedTab = current.isEvent ? 'event' : current.campaignId;
  setBriefingView(view);
  setState('briefing');
}

function togglePause() {
  if (!scene) return;
  if (state === 'playing') {
    scene.scene.pause();
    setState('paused');
  } else if (state === 'paused') {
    scene.scene.resume();
    setState('playing');
  }
}

function restart() {
  if (state === 'briefing' || state === 'loading') return;
  if (state === 'error') {
    window.location.reload();
    return;
  }
  ensureGameAndStart();
}

// Navigation wiring
ui.menuCampaign.addEventListener(
  'click',
  () => {
    selectedTab = getStageById(getNextPlayableStageId(progress)).campaignId;
    setBriefingView('campaign');
  },
  listenerOptions,
);

ui.menuDeploy.addEventListener(
  'click',
  () => {
    const nextId = getNextPlayableStageId(progress);
    selectedStageId = nextId;
    selectedTab = getStageById(nextId).campaignId;
    setBriefingView('loadout');
  },
  listenerOptions,
);

ui.menuArmory.addEventListener('click', () => setBriefingView('armory'), listenerOptions);
ui.menuEvents.addEventListener(
  'click',
  () => {
    selectedTab = 'event';
    setBriefingView('campaign');
  },
  listenerOptions,
);
ui.campaignBack.addEventListener('click', () => setBriefingView('title'), listenerOptions);
ui.campaignArmoryBtn.addEventListener('click', () => setBriefingView('armory'), listenerOptions);
ui.armoryToCampaign.addEventListener('click', () => setBriefingView('campaign'), listenerOptions);
ui.loadoutBack.addEventListener(
  'click',
  () => setBriefingView(briefingView === 'armory' ? 'title' : 'campaign'),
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
    progress = campaignStorage.reset();
    recentlyUnlocked.clear();
    selectedTab = 'ww2';
    selectedStageId = 'ww2-1';
    selectedThrowable = 'frag';
    selectedLoadout = validateLoadout(STARTER_WEAPONS, getUnlockedWeapons(progress));
    renderBriefing();
  },
  listenerOptions,
);

ui.messageNext.addEventListener(
  'click',
  () => {
    if (!pendingNextStageId) return;
    selectedStageId = pendingNextStageId;
    selectedTab = getStageById(pendingNextStageId).campaignId;
    pendingNextStageId = null;
    openBriefing('loadout');
  },
  listenerOptions,
);

for (const tab of filterTabs) {
  tab.addEventListener(
    'click',
    () => {
      armoryFilter = (tab.dataset.armoryFilter as 'all' | EraId) ?? 'all';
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
    if (state === 'paused') togglePause();
    else if (state === 'victory' || state === 'defeat') restart();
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
    if (state === 'playing' && scene) scene.triggerMelee();
  },
  listenerOptions,
);

ui.grenadeBtn.addEventListener(
  'click',
  () => {
    if (state === 'playing' && scene) scene.throwGrenade();
  },
  listenerOptions,
);

for (const button of weaponButtons) {
  button.addEventListener(
    'click',
    () => {
      if (state !== 'playing' || !scene) return;
      scene.selectWeapon(Number(button.dataset.weaponSlot));
    },
    listenerOptions,
  );
}

for (const button of orderButtons) {
  button.addEventListener(
    'click',
    () => {
      if (state !== 'playing' || !scene) return;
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
      (state === 'playing' || state === 'paused') &&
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
    if (document.hidden && state === 'playing') togglePause();
  },
  listenerOptions,
);

window.addEventListener(
  'blur',
  () => {
    if (state === 'playing') togglePause();
  },
  listenerOptions,
);

window.addEventListener(
  'storage',
  () => {
    progress = campaignStorage.read();
    syncSelectionToUnlocks();
    renderBriefing();
    ui.best.textContent = formatScore.format(progress.stageBestScores[selectedStageId] ?? 0);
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
initUpgradeButtons();
renderBriefing();
setState('briefing');
