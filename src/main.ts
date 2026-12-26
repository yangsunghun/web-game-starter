import Phaser from 'phaser';
import { SoundEngine } from './audio/sfx';
import type { SquadOrder } from './core/ai/squad-ai';
import { DirectionInput } from './core/direction-input';
import {
  DEFAULT_LOADOUT,
  LOADOUT_PRESETS,
  toggleLoadoutWeapon,
  validateLoadout,
} from './core/loadout/loadout';
import { createLocalRecord } from './core/local-record';
import type { UpgradeId } from './core/modes/defense-economy';
import { GAME_MODES, type GameModeId } from './core/modes/mode-engine';
import { ERA_LIST, ERA_THEMES } from './data/eras';
import {
  getThrowableById,
  getWeaponById,
  THROWABLES,
  WEAPONS,
  type EraId,
  type ThrowableId,
  type WeaponId,
} from './data/weapons';
import { BattleScene, type BattleHudState } from './scenes/battle-scene';
import { getThrowableIconSvg, getWeaponIconSvg } from './ui/weapon-icons';

type PlayState = 'briefing' | 'loading' | 'playing' | 'paused' | 'victory' | 'defeat' | 'error';

function getElement<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`HTML 요소를 찾을 수 없습니다: ${id}`);
  return el as T;
}

const ui = {
  shell: getElement('shell'),
  briefing: getElement('briefing'),
  modeGrid: getElement('mode-grid'),
  eraGrid: getElement('era-grid'),
  throwableGrid: getElement('throwable-grid'),
  presetBar: getElement('preset-bar'),
  loadoutPreview: getElement('briefing-loadout-preview'),
  armoryGrid: getElement('armory-grid'),
  briefingStorageStatus: getElement('briefing-storage-status'),
  startBattle: getElement<HTMLButtonElement>('start-battle'),
  openBriefing: getElement<HTMLButtonElement>('open-briefing'),
  workspace: getElement('workspace'),
  battleTitle: getElement('battle-title'),
  modeBadge: getElement('mode-badge'),
  eraBadge: getElement('era-badge'),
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
  messageAction: getElement<HTMLButtonElement>('message-action'),
  messageBriefing: getElement<HTMLButtonElement>('message-briefing'),
  mute: getElement<HTMLButtonElement>('mute'),
  pause: getElement<HTMLButtonElement>('pause'),
  restart: getElement<HTMLButtonElement>('restart'),
  grenadeBtn: getElement<HTMLButtonElement>('grenade-btn'),
  throwableIcon: getElement('throwable-icon'),
  throwableLabel: getElement('throwable-label'),
  grenadeCount: getElement('grenade-count'),
  defenseShop: getElement('defense-shop'),
  gold: getElement('gold'),
  hqHp: getElement('hq-hp'),
  upgradeGrid: getElement('upgrade-grid'),
  hp: getElement('hp'),
  hpBar: getElement('hp-bar'),
  weaponName: getElement('weapon-name'),
  weaponIcon: getElement('weapon-icon'),
  ammo: getElement('ammo'),
  weaponDesc: getElement('weapon-desc'),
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
const records = {
  assault: createLocalRecord('endless-war-assault'),
  defense: createLocalRecord('endless-war-defense'),
  domination: createLocalRecord('endless-war-domination'),
};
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
  modern: 'MODERN',
  future: 'SF',
};

let state: PlayState = 'briefing';
let selectedMode: GameModeId = 'assault';
let selectedEra: EraId = 'ww2';
let selectedThrowable: ThrowableId = 'frag';
let selectedLoadout: WeaponId[] = [...DEFAULT_LOADOUT];
let armoryFilter: 'all' | EraId = 'all';
let scene: BattleScene | undefined;
let game: Phaser.Game | undefined;

const upgradeButtonMap = new Map<UpgradeId, HTMLButtonElement>();

function currentRecord() {
  return records[selectedMode];
}

function updateStorageMessage() {
  const persistent =
    records.assault.isPersistent() &&
    records.defense.isPersistent() &&
    records.domination.isPersistent();
  const text = persistent
    ? '최고 기록은 모드별로 이 브라우저에 저장됩니다.'
    : '저장 공간을 사용할 수 없어 이번 접속 동안만 기록을 유지합니다.';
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

function renderBriefing() {
  ui.shell.dataset.era = selectedEra;
  ui.modeGrid.innerHTML = '';
  for (const mode of GAME_MODES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `mode-card${mode.id === selectedMode ? ' active' : ''}`;
    btn.dataset.mode = mode.id;
    btn.setAttribute('aria-pressed', String(mode.id === selectedMode));
    const best = formatScore.format(records[mode.id].read());
    btn.innerHTML = `
      <div class="mode-card-head">
        <strong>${mode.name}</strong>
        <small>${mode.subtitle}</small>
      </div>
      <p>${mode.summary}</p>
      <span class="mode-best">최고 기록 ${best}점</span>
    `;
    btn.addEventListener(
      'click',
      () => {
        selectedMode = mode.id;
        renderBriefing();
      },
      listenerOptions,
    );
    ui.modeGrid.appendChild(btn);
  }

  ui.eraGrid.innerHTML = '';
  for (const era of ERA_LIST) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `choice-card${era.id === selectedEra ? ' active' : ''}${era.id === 'future' ? ' future' : ''}`;
    btn.dataset.era = era.id;
    btn.setAttribute('aria-pressed', String(era.id === selectedEra));
    btn.innerHTML = `<strong>${era.name}</strong><p>${era.description}</p>`;
    btn.addEventListener(
      'click',
      () => {
        selectedEra = era.id;
        renderBriefing();
      },
      listenerOptions,
    );
    ui.eraGrid.appendChild(btn);
  }

  ui.throwableGrid.innerHTML = '';
  for (const item of THROWABLES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `choice-card${item.id === selectedThrowable ? ' active' : ''}${item.emp ? ' future' : ''}`;
    btn.dataset.throwable = item.id;
    btn.setAttribute('aria-pressed', String(item.id === selectedThrowable));
    btn.innerHTML = `<strong>${item.name}</strong><p>${item.description}</p>`;
    btn.addEventListener(
      'click',
      () => {
        selectedThrowable = item.id;
        renderBriefing();
      },
      listenerOptions,
    );
    ui.throwableGrid.appendChild(btn);
  }

  ui.presetBar.innerHTML = '';
  for (const preset of LOADOUT_PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'button secondary';
    btn.dataset.preset = preset.id;
    btn.textContent = preset.name;
    btn.title = preset.description;
    btn.addEventListener(
      'click',
      () => {
        selectedLoadout = validateLoadout(preset.weapons);
        renderBriefing();
      },
      listenerOptions,
    );
    ui.presetBar.appendChild(btn);
  }

  for (const tab of filterTabs) {
    const isActive = tab.dataset.armoryFilter === armoryFilter;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  }

  ui.loadoutPreview.innerHTML = '';
  selectedLoadout.forEach((id, idx) => {
    const weapon = getWeaponById(id);
    const chip = document.createElement('div');
    chip.className = 'preview-slot';
    chip.innerHTML = `<span class="num">${idx + 1}</span>${getWeaponIconSvg(id)}<strong>${weapon.shortName}</strong>`;
    ui.loadoutPreview.appendChild(chip);
  });

  ui.armoryGrid.innerHTML = '';
  const visibleWeapons =
    armoryFilter === 'all' ? WEAPONS : WEAPONS.filter((w) => w.era === armoryFilter);
  for (const weapon of visibleWeapons) {
    const slotIdx = selectedLoadout.indexOf(weapon.id);
    const selected = slotIdx >= 0;
    const isFuture = weapon.era === 'future';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `armory-card${selected ? ' selected' : ''}${isFuture ? ' future' : ''}`;
    btn.dataset.armoryWeapon = weapon.id;
    btn.setAttribute('aria-pressed', String(selected));
    const statLine = weapon.useHeat
      ? `피해 ${weapon.damage} · 열기/과열`
      : `피해 ${weapon.damage}${weapon.pellets > 1 ? `×${weapon.pellets}` : ''} · 탄창 ${weapon.magSize}`;
    btn.innerHTML = `
      <div class="armory-head">
        <span class="era-tag${isFuture ? ' future' : ''}">${ERA_BADGES[weapon.era]}</span>
        ${selected ? `<span class="slot-badge">#${slotIdx + 1}</span>` : ''}
      </div>
      <div class="armory-icon">${getWeaponIconSvg(weapon.id)}</div>
      <strong>${weapon.name}</strong>
      <p>${statLine}</p>
      <p>${weapon.description}</p>
    `;
    btn.addEventListener(
      'click',
      () => {
        selectedLoadout = toggleLoadoutWeapon(selectedLoadout, weapon.id);
        renderBriefing();
      },
      listenerOptions,
    );
    ui.armoryGrid.appendChild(btn);
  }

  updateStorageMessage();
}

function renderHud(hud: BattleHudState) {
  const modeMeta = GAME_MODES.find((m) => m.id === hud.mode) ?? GAME_MODES[0]!;
  const eraTheme = ERA_THEMES[hud.era];
  ui.shell.dataset.era = hud.era;
  ui.battleTitle.textContent = `Endless War — ${modeMeta.name}`;
  ui.modeBadge.textContent = modeMeta.subtitle;
  ui.eraBadge.textContent = eraTheme.badge;
  ui.eraBadge.classList.toggle('future', hud.era === 'future');
  ui.modeLabel.textContent = modeMeta.name;

  if (hud.mode === 'defense') {
    ui.objectiveStatus.textContent = `본부 HQ (${hud.hqHp}/${hud.hqMaxHp})를 지키며 ${hud.totalWaves}웨이브를 버티세요.`;
    ui.defenseShop.hidden = false;
    ui.dominationBar.hidden = true;
    ui.gold.textContent = formatScore.format(hud.gold);
    ui.hqHp.textContent = `${hud.hqHp} / ${hud.hqMaxHp}`;
    renderUpgradeButtons(hud);
  } else if (hud.mode === 'domination' && hud.domination) {
    ui.defenseShop.hidden = true;
    ui.dominationBar.hidden = false;
    ui.objectiveStatus.textContent = modeMeta.objectiveHint;
    const d = hud.domination;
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
    ui.defenseShop.hidden = true;
    ui.dominationBar.hidden = true;
    if (hud.captureActive) {
      const pct = Math.round(hud.captureProgress * 100);
      ui.objectiveStatus.textContent = hud.captureContested
        ? `지휘 거점 교전 중! (${pct}%)`
        : `동쪽 지휘 거점 점령 진행 중: ${pct}%`;
    } else {
      ui.objectiveStatus.textContent = modeMeta.objectiveHint;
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
    ui.weaponIcon.innerHTML = getWeaponIconSvg(active.id);
  }
  ui.weaponDesc.textContent = hud.weaponDescription;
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
      iconEl.innerHTML = getWeaponIconSvg(slot.id);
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

  ui.squadOrder.textContent = ORDER_LABELS[hud.squadOrder];
  for (const button of orderButtons) {
    const isActive = button.dataset.order === hud.squadOrder;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  }

  ui.wave.textContent = hud.mode === 'domination' ? '지속 교전' : `${hud.wave} / ${hud.totalWaves}`;
  ui.enemiesLeft.textContent = String(hud.enemiesRemaining);
  ui.alliesAlive.textContent = String(hud.alliesAlive);
  ui.kills.textContent = String(hud.kills);
  ui.score.textContent = formatScore.format(hud.score);
  ui.best.textContent = formatScore.format(currentRecord().read());
  updateStorageMessage();
}

function setState(next: PlayState, detail = '') {
  state = next;
  ui.shell.dataset.state = next;
  ui.viewport.dataset.state = next;

  const isBriefing = next === 'briefing';
  const playing = next === 'playing';
  const paused = next === 'paused';
  const ended = next === 'victory' || next === 'defeat';

  ui.briefing.hidden = !isBriefing;
  ui.workspace.hidden = isBriefing;
  ui.openBriefing.hidden = isBriefing;

  input.setEnabled(playing);
  ui.pause.disabled = !playing && !paused;
  ui.pause.textContent = paused ? '계속하기' : '일시정지';
  ui.restart.disabled = isBriefing || next === 'loading';
  ui.grenadeBtn.disabled = !playing;
  ui.message.hidden = playing || isBriefing;
  ui.messageAction.hidden = !paused && !ended;
  ui.messageBriefing.hidden = !paused && !ended;

  const titles: Record<PlayState, string> = {
    briefing: '',
    loading: '전장을 불러오는 중',
    playing: '',
    paused: '일시정지',
    victory:
      selectedMode === 'defense'
        ? '본부 방어 성공!'
        : selectedMode === 'domination'
          ? '거점 점령전 승리!'
          : '전선 돌파 완료!',
    defeat: '작전 실패',
    error: '게임을 실행할 수 없습니다',
  };
  ui.messageTitle.textContent = titles[next];
  ui.messageDetail.textContent = detail;
  ui.messageAction.textContent = paused ? '계속하기' : '다시 출격';

  if (ended) ui.messageAction.focus({ preventScroll: true });
}

function ensureGameAndStart() {
  const config = {
    mode: selectedMode,
    era: selectedEra,
    weaponIds: validateLoadout(selectedLoadout),
    throwableId: getThrowableById(selectedThrowable).id,
  };

  setState('loading');
  ui.announcement.textContent = '';

  try {
    if (!game || !scene) {
      scene = new BattleScene({
        input,
        sound,
        initialConfig: config,
        onReady: (hud) => {
          setState('playing');
          renderHud(hud);
          if (document.hidden) togglePause();
        },
        onHudUpdate: (hud) => renderHud(hud),
        onAnnounce: (text) => {
          ui.announcement.textContent = text;
        },
        onVictory: (hud) => {
          currentRecord().update(hud.score);
          renderHud(hud);
          setState(
            'victory',
            `처치 ${hud.kills}명 · 생존 아군 ${hud.alliesAlive}명 · 최종 점수 ${formatScore.format(hud.score)}점`,
          );
        },
        onDefeat: (hud) => {
          currentRecord().update(hud.score);
          renderHud(hud);
          setState('defeat', `처치 ${hud.kills}명 · 최종 점수 ${formatScore.format(hud.score)}점`);
        },
      });

      game = new Phaser.Game({
        type: Phaser.AUTO,
        backgroundColor: '#1a1f16',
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
      game.scale.refresh();
      scene.startBattle(config);
    }
  } catch (error) {
    setState('error', error instanceof Error ? error.message : String(error));
  }
}

function openBriefing() {
  if (scene && scene.scene.isActive() && state === 'playing') {
    scene.scene.pause();
  }
  renderBriefing();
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
ui.openBriefing.addEventListener('click', openBriefing, listenerOptions);
ui.messageBriefing.addEventListener('click', openBriefing, listenerOptions);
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
    ui.mute.textContent = nextMuted ? '소리 꺼짐' : '소리 켜짐';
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
    renderBriefing();
    ui.best.textContent = formatScore.format(currentRecord().read());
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

initUpgradeButtons();
renderBriefing();
setState('briefing');
