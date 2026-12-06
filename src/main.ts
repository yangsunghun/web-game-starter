import Phaser from 'phaser';
import { DirectionInput } from './core/direction-input';
import { createLocalRecord } from './core/local-record';
import { validateGameSettings } from './core/game-settings';
import { gameConfig } from './game-config';
import { PlayScene } from './scenes/play-scene';
import { createStage, type Stage } from './stages';
import './style.css';

type PlayState = 'loading' | 'playing' | 'paused' | 'complete' | 'timeout' | 'caught' | 'error';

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
  objective: getElement('objective'),
  threat: getElement('threat'),
  time: getElement('time'),
  stage: getElement('stage'),
  bestStage: getElement('best-stage'),
  mazeSeed: getElement('maze-seed'),
  copyLink: getElement<HTMLButtonElement>('copy-link'),
};

const input = new DirectionInput(
  Array.from(document.querySelectorAll<HTMLButtonElement>('[data-move]')),
);
const record = createLocalRecord(gameConfig.saveId);
const stageRecord = createLocalRecord(`${gameConfig.saveId}-cleared-stage`);
const shareUrl = new URL(window.location.href);
const suppliedSeed = shareUrl.searchParams.get('seed');
const seed =
  suppliedSeed && /^\d{1,10}$/.test(suppliedSeed) && Number(suppliedSeed) <= 0xffffffff
    ? Number(suppliedSeed)
    : crypto.getRandomValues(new Uint32Array(1))[0]!;
shareUrl.searchParams.set('seed', String(seed));
history.replaceState(history.state, '', shareUrl);
const formatScore = new Intl.NumberFormat('ko-KR');
const listeners = new AbortController();
const listenerOptions = { signal: listeners.signal };
let state: PlayState = 'loading';
let scene: PlayScene;
let game: Phaser.Game | undefined;
let level: Stage;
let stageNumber = 1;
let runScore = 0;

function updateStats(score: number, collected: number) {
  const total = level.map.crystals.length;
  ui.stage.textContent = formatScore.format(stageNumber);
  const drones = level.config.drones;
  const prediction = drones.find((drone) => drone.leadTiles)?.leadTiles;
  ui.threat.textContent = prediction
    ? `드론 ${drones.length}대 · 추격 드론이 ${prediction}칸 앞을 노립니다.`
    : `드론 ${drones.length}대 · 추격 드론이 현재 위치를 쫓습니다.`;
  ui.score.textContent = formatScore.format(runScore + score);
  ui.collected.textContent = `${collected} / ${total}`;
  ui.objective.textContent =
    collected === total && total > 0
      ? '해치가 열렸습니다. 지도에서 EXIT를 찾으세요.'
      : `신호 ${total}개를 회수하면 해치가 열립니다.`;
  ui.best.textContent = formatScore.format(record.read());
  ui.bestStage.textContent = formatScore.format(stageRecord.read());
  ui.storageStatus.textContent =
    record.isPersistent() && stageRecord.isPersistent()
      ? '최고 기록은 이 브라우저에 저장됩니다.'
      : '저장 공간을 사용할 수 없어 이번 접속 동안만 기록을 유지합니다.';
}

function setState(next: PlayState, detail = '') {
  state = next;
  getElement('viewport').dataset.state = next;
  const playing = next === 'playing';
  const paused = next === 'paused';
  const ended = next === 'complete' || next === 'timeout' || next === 'caught';
  const overlayActionFocused = document.activeElement === ui.messageAction;

  input.setEnabled(playing);
  ui.pause.disabled = !playing && !paused;
  ui.pause.textContent = paused ? '계속하기' : '일시정지';
  ui.restart.disabled = next === 'loading';
  ui.message.hidden = playing;
  ui.messageAction.hidden = !paused && !ended;

  const messages = {
    loading: '게임을 불러오는 중',
    playing: '',
    paused: '일시정지',
    complete: `${formatScore.format(stageNumber)} 구역 탈출`,
    timeout: '전송 시간 초과',
    caught: '드론에 잡혔습니다',
    error: '게임을 실행할 수 없습니다',
  };
  ui.messageTitle.textContent = messages[next];
  ui.messageDetail.textContent = detail;
  ui.messageAction.textContent = paused
    ? '계속하기'
    : next === 'complete'
      ? '다음 구역'
      : '처음부터 다시';

  if (playing && overlayActionFocused) ui.pause.focus({ preventScroll: true });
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
  runScore = 0;
  loadStage(1);
}

function loadStage(number: number) {
  try {
    level = createStage(seed, number);
  } catch (error) {
    setState('error', error instanceof Error ? error.message : String(error));
    return;
  }
  stageNumber = number;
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
    else if (state === 'complete') loadStage(stageNumber + 1);
    else if (state === 'timeout' || state === 'caught') restart();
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
    ui.bestStage.textContent = formatScore.format(stageRecord.read());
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
document.title = gameConfig.title;
ui.mazeSeed.textContent = String(seed);
ui.copyLink.addEventListener(
  'click',
  async () => {
    try {
      await navigator.clipboard.writeText(shareUrl.href);
      ui.announcement.textContent = '같은 미로에 도전할 수 있는 링크를 복사했습니다.';
      ui.copyLink.textContent = '복사됨';
    } catch {
      ui.announcement.textContent = '주소창의 게임 주소를 복사해 공유하세요.';
      ui.copyLink.textContent = '주소창에서 복사';
    }
  },
  listenerOptions,
);
setState('loading');

try {
  level = createStage(seed, 1);
  const { map } = level;
  validateGameSettings(gameConfig, map.crystals.length);
  updateStats(0, 0);
  scene = new PlayScene({
    getStage: () => level,
    input,
    onReady: () => {
      setState('playing');
      updateStats(0, 0);
      if (document.hidden) togglePause();
    },
    onLoadError: () => setState('error', '캐릭터 이미지의 경로와 파일을 확인하세요.'),
    onProgress: (score, collected) => {
      updateStats(score, collected);
      const total = level.map.crystals.length;
      ui.announcement.textContent =
        collected === total ? '출구가 열렸습니다.' : `신호 ${total}개 중 ${collected}개 회수`;
    },
    onTime: (seconds) => {
      ui.time.textContent = `0:${String(seconds).padStart(2, '0')}`;
      ui.time.classList.toggle('urgent', seconds <= 5);
    },
    onTimeout: () => setState('timeout', '신호를 모두 모아 제한 시간 안에 출구로 이동하세요.'),
    onCaught: () =>
      setState(
        'caught',
        '갈림길에서 방향을 바꿔 추격을 피하고, 순찰로를 건널 때는 타이밍을 보세요.',
      ),
    onComplete: (score) => {
      runScore += score;
      record.update(runScore);
      stageRecord.update(stageNumber);
      updateStats(0, level.map.crystals.length);
      setState(
        'complete',
        `이번 구역 +${formatScore.format(score)}점 · 누적 ${formatScore.format(runScore)}점`,
      );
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
