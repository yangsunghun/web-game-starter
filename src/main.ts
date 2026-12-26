import Phaser from 'phaser';
import { SoundEngine } from './audio/sfx';
import type { SquadOrder } from './core/ai/squad-ai';
import { DirectionInput } from './core/direction-input';
import { createLocalRecord } from './core/local-record';
import { BattleScene, type BattleHudState } from './scenes/battle-scene';
import './style.css';

type PlayState = 'loading' | 'playing' | 'paused' | 'victory' | 'defeat' | 'error';

function getElement<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`HTML 요소를 찾을 수 없습니다: ${id}`);
  return el as T;
}

const ui = {
  viewport: getElement('viewport'),
  message: getElement('message'),
  messageTitle: getElement('message-title'),
  messageDetail: getElement('message-detail'),
  messageAction: getElement<HTMLButtonElement>('message-action'),
  mute: getElement<HTMLButtonElement>('mute'),
  pause: getElement<HTMLButtonElement>('pause'),
  restart: getElement<HTMLButtonElement>('restart'),
  grenadeBtn: getElement<HTMLButtonElement>('grenade-btn'),
  grenadeCount: getElement('grenade-count'),
  hp: getElement('hp'),
  hpBar: getElement('hp-bar'),
  weaponName: getElement('weapon-name'),
  ammo: getElement('ammo'),
  weaponDesc: getElement('weapon-desc'),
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

const input = new DirectionInput([]);
const sound = new SoundEngine();
const record = createLocalRecord('endless-war');
const formatScore = new Intl.NumberFormat('ko-KR');
const listeners = new AbortController();
const listenerOptions = { signal: listeners.signal };

const ORDER_LABELS: Record<SquadOrder, string> = {
  follow: '따라와',
  charge: '돌격',
  hold: '위치 사수',
};

let state: PlayState = 'loading';
let scene: BattleScene;
let game: Phaser.Game | undefined;

function renderHud(hud: BattleHudState) {
  const hpRatio = hud.maxHp > 0 ? Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100)) : 0;
  ui.hp.textContent = `${hud.hp} / ${hud.maxHp}`;
  ui.hpBar.style.width = `${hpRatio}%`;
  ui.hpBar.classList.toggle('low', hpRatio <= 32);

  const active = hud.activeWeapon;
  ui.weaponName.textContent = active.name;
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
    if (!slot) continue;
    button.classList.toggle('active', slot.active);
    button.classList.toggle('overheated', slot.overheated);
    button.setAttribute('aria-pressed', String(slot.active));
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

  ui.grenadeCount.textContent = String(hud.grenades);
  ui.grenadeBtn.disabled = state !== 'playing' || hud.grenades <= 0;

  ui.squadOrder.textContent = ORDER_LABELS[hud.squadOrder];
  for (const button of orderButtons) {
    const isActive = button.dataset.order === hud.squadOrder;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  }

  ui.wave.textContent = `${hud.wave} / ${hud.totalWaves}`;
  ui.enemiesLeft.textContent = String(hud.enemiesRemaining);
  ui.alliesAlive.textContent = String(hud.alliesAlive);
  ui.kills.textContent = String(hud.kills);
  ui.score.textContent = formatScore.format(hud.score);
  ui.best.textContent = formatScore.format(record.read());
  ui.storageStatus.textContent = record.isPersistent()
    ? '최고 기록은 이 브라우저에 저장됩니다.'
    : '저장 공간을 사용할 수 없어 이번 접속 동안만 기록을 유지합니다.';
}

function setState(next: PlayState, detail = '') {
  state = next;
  ui.viewport.dataset.state = next;
  const playing = next === 'playing';
  const paused = next === 'paused';
  const ended = next === 'victory' || next === 'defeat';

  input.setEnabled(playing);
  ui.pause.disabled = !playing && !paused;
  ui.pause.textContent = paused ? '계속하기' : '일시정지';
  ui.restart.disabled = next === 'loading';
  ui.grenadeBtn.disabled = !playing;
  ui.message.hidden = playing;
  ui.messageAction.hidden = !paused && !ended;

  const titles: Record<PlayState, string> = {
    loading: '전장을 불러오는 중',
    playing: '',
    paused: '일시정지',
    victory: '전선 돌파 완료!',
    defeat: '작전 실패',
    error: '게임을 실행할 수 없습니다',
  };
  ui.messageTitle.textContent = titles[next];
  ui.messageDetail.textContent = detail;
  ui.messageAction.textContent = paused ? '계속하기' : '다시 출격';

  if (ended) ui.messageAction.focus({ preventScroll: true });
}

function togglePause() {
  if (state === 'playing') {
    scene.scene.pause();
    setState('paused');
  } else if (state === 'paused') {
    scene.scene.resume();
    setState('playing');
  }
}

function restart() {
  if (state === 'loading') return;
  if (state === 'error') {
    window.location.reload();
    return;
  }
  setState('loading');
  ui.announcement.textContent = '';
  scene.scene.restart();
}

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
    if (state === 'playing') scene.throwGrenade();
  },
  listenerOptions,
);

for (const button of weaponButtons) {
  button.addEventListener(
    'click',
    () => {
      if (state !== 'playing') return;
      const idx = Number(button.dataset.weaponSlot);
      scene.selectWeapon(idx);
    },
    listenerOptions,
  );
}

for (const button of orderButtons) {
  button.addEventListener(
    'click',
    () => {
      if (state !== 'playing') return;
      const order = button.dataset.order as SquadOrder;
      scene.setSquadOrder(order);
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
    ui.best.textContent = formatScore.format(record.read());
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

setState('loading');
ui.best.textContent = formatScore.format(record.read());

try {
  scene = new BattleScene({
    input,
    sound,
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
      record.update(hud.score);
      renderHud(hud);
      setState(
        'victory',
        `처치 ${hud.kills}명 · 생존 아군 ${hud.alliesAlive}명 · 최종 점수 ${formatScore.format(hud.score)}점`,
      );
    },
    onDefeat: (hud) => {
      record.update(hud.score);
      renderHud(hud);
      setState(
        'defeat',
        `웨이브 ${hud.wave}에서 쓰러졌습니다 · 처치 ${hud.kills}명 · 점수 ${formatScore.format(hud.score)}점`,
      );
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
} catch (error) {
  setState('error', error instanceof Error ? error.message : String(error));
}
