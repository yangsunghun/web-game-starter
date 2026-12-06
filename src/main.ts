import Phaser from 'phaser';
import { DirectionInput } from './core/direction-input';
import { createLocalRecord } from './core/local-record';
import { parseTileMap } from './core/tile-map';
import { validateGameSettings } from './core/game-settings';
import { gameConfig } from './game-config';
import { PlayScene } from './scenes/play-scene';
import './style.css';

type PlayState = 'loading' | 'playing' | 'paused' | 'complete' | 'error';

function getElement<T extends HTMLElement>(id: string) {
  const element = document.getElementById(id);
  if (!element) throw new Error(`HTML 요소를 찾을 수 없습니다: ${id}`);
  return element as T;
}

const ui = {
  title: getElement('title'),
  score: getElement('score'),
  collected: getElement('collected'),
  best: getElement('best'),
  message: getElement('message'),
  messageTitle: getElement('message-title'),
  messageDetail: getElement('message-detail'),
  messageAction: getElement<HTMLButtonElement>('message-action'),
  pause: getElement<HTMLButtonElement>('pause'),
  restart: getElement<HTMLButtonElement>('restart'),
  announcement: getElement('announcement'),
  storageStatus: getElement('storage-status'),
};

const input = new DirectionInput(
  Array.from(document.querySelectorAll<HTMLButtonElement>('[data-move]')),
);
const record = createLocalRecord(gameConfig.saveId);
const formatScore = new Intl.NumberFormat('ko-KR');
const listeners = new AbortController();
const listenerOptions = { signal: listeners.signal };
let state: PlayState = 'loading';
let scene: PlayScene;
let game: Phaser.Game | undefined;
let total = 0;

function updateStats(score: number, collected: number) {
  ui.score.textContent = formatScore.format(score);
  ui.collected.textContent = `${collected} / ${total}`;
  ui.best.textContent = formatScore.format(record.read());
  ui.storageStatus.textContent = record.isPersistent()
    ? '최고 기록은 이 브라우저에 저장됩니다.'
    : '저장 공간을 사용할 수 없어 이번 접속 동안만 기록을 유지합니다.';
}

function setState(next: PlayState, detail = '') {
  state = next;
  getElement('viewport').dataset.state = next;
  const playing = next === 'playing';
  const paused = next === 'paused';
  const complete = next === 'complete';
  const overlayActionFocused = document.activeElement === ui.messageAction;

  input.setEnabled(playing);
  ui.pause.disabled = !playing && !paused;
  ui.pause.textContent = paused ? '계속하기' : '일시정지';
  ui.restart.disabled = next === 'loading';
  ui.message.hidden = playing;
  ui.messageAction.hidden = !paused && !complete;

  const messages = {
    loading: '게임을 불러오는 중',
    playing: '',
    paused: '일시정지',
    complete: '플레이 테스트 완료',
    error: '게임을 실행할 수 없습니다',
  };
  ui.messageTitle.textContent = messages[next];
  ui.messageDetail.textContent = detail;
  ui.messageAction.textContent = paused ? '계속하기' : '다시 플레이';

  if (playing && overlayActionFocused) ui.pause.focus({ preventScroll: true });
  if (complete) ui.messageAction.focus({ preventScroll: true });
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
  if (document.activeElement === ui.messageAction) {
    getElement('viewport').focus({ preventScroll: true });
  }
  setState('loading');
  updateStats(0, 0);
  ui.announcement.textContent = '';
  scene.scene.restart();
}

ui.pause.addEventListener('click', togglePause, listenerOptions);
ui.restart.addEventListener('click', restart, listenerOptions);
ui.messageAction.addEventListener(
  'click',
  () => {
    if (state === 'paused') togglePause();
    else if (state === 'complete') restart();
  },
  listenerOptions,
);

window.addEventListener(
  'keydown',
  (event) => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    const editing =
      event.target instanceof HTMLElement &&
      event.target.closest(
        'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
      );
    if (editing || (state !== 'playing' && state !== 'paused')) return;
    if (event.code === 'KeyP' || event.code === 'Escape') {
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
    // Phaser releases its canvas, renderer and scene resources on the next frame.
    game?.destroy(true);
  });
}

ui.title.textContent = gameConfig.title;
document.title = `${gameConfig.title} | Web Game Starter`;
updateStats(0, 0);
setState('loading');

try {
  const map = parseTileMap(gameConfig.map);
  validateGameSettings(gameConfig, map.crystals.length);
  total = map.crystals.length;
  scene = new PlayScene({
    config: gameConfig,
    map,
    input,
    onReady: () => {
      setState('playing');
      updateStats(0, 0);
      if (document.hidden) togglePause();
    },
    onLoadError: () => setState('error', '캐릭터 이미지의 경로와 파일을 확인하세요.'),
    onProgress: (score, collected) => {
      updateStats(score, collected);
      ui.announcement.textContent = `결정 ${total}개 중 ${collected}개 획득`;
    },
    onComplete: (score) => {
      record.update(score);
      updateStats(score, total);
      setState('complete', `결정을 모두 모았습니다. 점수 ${formatScore.format(score)}점.`);
    },
  });

  game = new Phaser.Game({
    type: Phaser.AUTO,
    backgroundColor: '#13232d',
    pixelArt: true,
    scale: {
      parent: 'game',
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: map.columns * gameConfig.tileSize,
      height: map.rows * gameConfig.tileSize,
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
