import type { CampaignProgress } from '../core/campaign/progression';
import {
  dialogueAutoDelayMs,
  dialogueTypeIntervalMs,
  type GameSettings,
} from '../core/settings/game-settings';
import {
  advanceDialogue,
  chooseDialogueOption,
  createDialogueRunner,
  getCurrentDialogueNode,
  getTrustLevel,
  type DialogueRunnerState,
} from '../core/dialogue/dialogue-runner';
import {
  NPC_PROFILES,
  type DialogueNode,
  type DialogueSceneSpec,
  type NpcId,
} from '../domain/dialogue';
import type { UiElements } from './dom';
import { getNpcPortraitHtml } from './portraits';

export type DialogueCompletionPayload = {
  sceneId: string;
  trustDeltas: Partial<Record<NpcId, number>>;
  flagsSet: string[];
};

export function createDialogueController(
  ui: UiElements,
  listenerOptions: AddEventListenerOptions,
  onComplete: (payload: DialogueCompletionPayload) => void,
  onTypeChar?: (speaker: DialogueNode['speaker']) => void,
  getSettings?: () => GameSettings,
) {
  let runner: DialogueRunnerState | null = null;
  let currentProgress: CampaignProgress | null = null;
  let fullText = '';
  let charIndex = 0;
  let typeTimer: number | undefined;
  let autoTimer: number | undefined;
  let autoEnabled = false;
  let logOpen = false;

  function clearTimers() {
    if (typeTimer !== undefined) {
      window.clearInterval(typeTimer);
      typeTimer = undefined;
    }
    if (autoTimer !== undefined) {
      window.clearTimeout(autoTimer);
      autoTimer = undefined;
    }
  }

  function isOpen(): boolean {
    return runner !== null;
  }

  function closeAndCommit() {
    if (!runner) return;
    const payload: DialogueCompletionPayload = {
      sceneId: runner.scene.id,
      trustDeltas: runner.trustDeltas,
      flagsSet: runner.flagsSet,
    };
    clearTimers();
    runner = null;
    logOpen = false;
    autoEnabled = false;
    ui.dialogueAutoBtn.classList.remove('active');
    ui.dialogueAutoBtn.setAttribute('aria-pressed', 'false');
    ui.dialogueLogModal.hidden = true;
    ui.dialogueOverlay.hidden = true;
    onComplete(payload);
  }

  function scheduleAutoIfNeeded() {
    if (autoTimer !== undefined) {
      window.clearTimeout(autoTimer);
      autoTimer = undefined;
    }
    if (!autoEnabled || !runner || logOpen) return;
    const node = getCurrentDialogueNode(runner);
    if (!node || (node.choices && node.choices.length > 0)) return;
    autoTimer = window.setTimeout(
      () => {
        if (!runner || !autoEnabled || logOpen) return;
        handleAdvance();
      },
      dialogueAutoDelayMs(getSettings?.().dialogueSpeed ?? 'normal'),
    );
  }

  function finishTypingImmediately() {
    if (typeTimer !== undefined) {
      window.clearInterval(typeTimer);
      typeTimer = undefined;
    }
    charIndex = fullText.length;
    ui.dialogueText.textContent = fullText;
    ui.dialogueNextIndicator.hidden = false;
    scheduleAutoIfNeeded();
  }

  function renderLog() {
    if (!runner) return;
    ui.dialogueLogList.innerHTML = runner.log
      .map((entry) => {
        if (entry.choiceLabel) {
          return `<div class="dialogue-log-item choice"><span class="log-speaker">선택 응답</span><p>${entry.choiceLabel}</p></div>`;
        }
        const rankHtml = entry.speakerRank ? ` <small>${entry.speakerRank}</small>` : '';
        return `<div class="dialogue-log-item"><span class="log-speaker">${entry.speakerName}${rankHtml}</span><p>${entry.text}</p></div>`;
      })
      .join('');
    ui.dialogueLogList.scrollTop = ui.dialogueLogList.scrollHeight;
  }

  function renderCurrentNode() {
    if (!runner) return;
    const node = getCurrentDialogueNode(runner);
    if (!node) {
      closeAndCommit();
      return;
    }

    ui.dialogueOverlay.dataset.backdrop = runner.scene.backdrop;
    ui.dialogueSceneTitle.textContent = runner.scene.title;

    // Portraits
    if (node.leftNpc) {
      ui.dialoguePortraitLeft.innerHTML = getNpcPortraitHtml(
        node.leftNpc.id,
        node.leftNpc.expression,
        'stage',
      );
      ui.dialoguePortraitLeft.hidden = false;
      ui.dialoguePortraitLeft.classList.toggle('active', node.activeSide === 'left');
      ui.dialoguePortraitLeft.classList.toggle('dim', node.activeSide !== 'left');
    } else {
      ui.dialoguePortraitLeft.hidden = true;
      ui.dialoguePortraitLeft.innerHTML = '';
    }

    if (node.rightNpc) {
      ui.dialoguePortraitRight.innerHTML = getNpcPortraitHtml(
        node.rightNpc.id,
        node.rightNpc.expression,
        'stage',
      );
      ui.dialoguePortraitRight.hidden = false;
      ui.dialoguePortraitRight.classList.toggle('active', node.activeSide === 'right');
      ui.dialoguePortraitRight.classList.toggle('dim', node.activeSide !== 'right');
    } else {
      ui.dialoguePortraitRight.hidden = true;
      ui.dialoguePortraitRight.innerHTML = '';
    }

    // Speaker header
    if (node.speaker === 'narrator') {
      ui.dialogueSpeaker.textContent = node.speakerName ?? '상황 기록';
      ui.dialogueSpeakerRank.textContent = '';
      ui.dialogueSpeakerTrust.hidden = true;
    } else if (node.speaker === 'player') {
      ui.dialogueSpeaker.textContent = node.speakerName ?? '작전 요원';
      ui.dialogueSpeakerRank.textContent = node.speakerRank ?? '특수임무';
      ui.dialogueSpeakerTrust.hidden = true;
    } else {
      const profile = NPC_PROFILES[node.speaker];
      ui.dialogueSpeaker.textContent = node.speakerName ?? profile.name;
      ui.dialogueSpeakerRank.textContent = `${profile.rank} | ${profile.callsign}`;
      const baseTrust = currentProgress?.npcTrust[node.speaker] ?? 0;
      const pending = runner.trustDeltas[node.speaker] ?? 0;
      const lv = getTrustLevel(baseTrust + pending);
      ui.dialogueSpeakerTrust.textContent = `신뢰도 Lv.${lv}`;
      ui.dialogueSpeakerTrust.hidden = false;
    }

    // Choices
    const hasChoices = Boolean(node.choices && node.choices.length > 0);
    ui.dialogueChoices.innerHTML = '';
    if (hasChoices && node.choices) {
      ui.dialogueChoices.hidden = false;
      for (const choice of node.choices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dialogue-choice-btn';
        btn.dataset.choiceId = choice.id;
        btn.textContent = choice.label;
        btn.addEventListener(
          'click',
          (event) => {
            event.stopPropagation();
            if (!runner) return;
            clearTimers();
            runner = chooseDialogueOption(runner, choice.id);
            renderCurrentNode();
          },
          listenerOptions,
        );
        ui.dialogueChoices.appendChild(btn);
      }
    } else {
      ui.dialogueChoices.hidden = true;
    }

    // Typewriter reveal
    clearTimers();
    fullText = node.text;
    charIndex = 0;
    let visibleCount = 0;
    ui.dialogueText.textContent = '';
    ui.dialogueNextIndicator.hidden = true;

    typeTimer = window.setInterval(
      () => {
        if (!runner) {
          clearTimers();
          return;
        }
        charIndex += 1;
        const ch = fullText[charIndex - 1] ?? '';
        ui.dialogueText.textContent = fullText.slice(0, charIndex);
        if (ch && !/[\s.,!?()[\]"'-]/.test(ch)) {
          visibleCount += 1;
          if (visibleCount % 2 === 1) {
            onTypeChar?.(node.speaker);
          }
        }
        if (charIndex >= fullText.length) {
          finishTypingImmediately();
        }
      },
      dialogueTypeIntervalMs(getSettings?.().dialogueSpeed ?? 'normal'),
    );
  }

  function handleAdvance() {
    if (!runner || logOpen) return;
    if (charIndex < fullText.length) {
      finishTypingImmediately();
      return;
    }
    const node = getCurrentDialogueNode(runner);
    if (node?.choices && node.choices.length > 0) return;
    runner = advanceDialogue(runner);
    if (runner.finished) {
      closeAndCommit();
    } else {
      renderCurrentNode();
    }
  }

  ui.dialogueBox.addEventListener('click', handleAdvance, listenerOptions);

  ui.dialogueLogBtn.addEventListener(
    'click',
    (event) => {
      event.stopPropagation();
      if (!runner) return;
      logOpen = !logOpen;
      ui.dialogueLogModal.hidden = !logOpen;
      if (logOpen) {
        clearTimers();
        if (charIndex < fullText.length) {
          charIndex = fullText.length;
          ui.dialogueText.textContent = fullText;
          ui.dialogueNextIndicator.hidden = false;
        }
        renderLog();
      } else {
        scheduleAutoIfNeeded();
      }
    },
    listenerOptions,
  );

  ui.dialogueLogClose.addEventListener(
    'click',
    () => {
      logOpen = false;
      ui.dialogueLogModal.hidden = true;
      scheduleAutoIfNeeded();
    },
    listenerOptions,
  );

  ui.dialogueAutoBtn.addEventListener(
    'click',
    (event) => {
      event.stopPropagation();
      if (!runner) return;
      autoEnabled = !autoEnabled;
      ui.dialogueAutoBtn.classList.toggle('active', autoEnabled);
      ui.dialogueAutoBtn.setAttribute('aria-pressed', String(autoEnabled));
      if (autoEnabled && charIndex >= fullText.length) {
        scheduleAutoIfNeeded();
      } else if (!autoEnabled && autoTimer !== undefined) {
        window.clearTimeout(autoTimer);
        autoTimer = undefined;
      }
    },
    listenerOptions,
  );

  ui.dialogueSkipBtn.addEventListener(
    'click',
    (event) => {
      event.stopPropagation();
      closeAndCommit();
    },
    listenerOptions,
  );

  function handleKeyDown(event: KeyboardEvent): boolean {
    if (!runner) return false;
    if (event.code === 'Escape') {
      event.preventDefault();
      if (logOpen) {
        logOpen = false;
        ui.dialogueLogModal.hidden = true;
        scheduleAutoIfNeeded();
      } else {
        closeAndCommit();
      }
      return true;
    }
    if (!logOpen && (event.code === 'Space' || event.code === 'Enter')) {
      event.preventDefault();
      handleAdvance();
      return true;
    }
    return false;
  }

  function open(
    scene: DialogueSceneSpec,
    progress: CampaignProgress,
    opts?: { skipLabel?: string },
  ) {
    clearTimers();
    currentProgress = progress;
    runner = createDialogueRunner(scene);
    logOpen = false;
    autoEnabled = getSettings?.().dialogueAuto ?? false;
    ui.dialogueAutoBtn.classList.toggle('active', autoEnabled);
    ui.dialogueAutoBtn.setAttribute('aria-pressed', String(autoEnabled));
    ui.dialogueSkipBtn.textContent = opts?.skipLabel ?? 'SKIP';
    ui.dialogueLogModal.hidden = true;
    ui.dialogueOverlay.hidden = false;
    renderCurrentNode();
  }

  return {
    open,
    isOpen,
    handleKeyDown,
  };
}
