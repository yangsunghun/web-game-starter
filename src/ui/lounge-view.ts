import type { AppState } from '../app/store';
import { getTrustProgress } from '../core/dialogue/dialogue-runner';
import {
  getDialoguesForNpc,
  NPC_IDS,
  NPC_PROFILES,
  type DialogueSceneSpec,
  type NpcId,
} from '../domain/dialogue';
import type { UiElements } from './dom';
import { getHudIconSvg } from './icons';
import { getNpcPortraitHtml } from './portraits';

const CATEGORY_LABELS: Record<DialogueSceneSpec['category'], string> = {
  briefing: '작전 브리핑',
  debrief: '작전 보고',
  lounge: '지휘부 대화',
  trust: '신뢰도 특별',
};

export function renderLoungeView(
  ui: UiElements,
  state: AppState,
  listenerOptions: AddEventListenerOptions,
  callbacks: {
    onSelectNpc: (npcId: NpcId) => void;
    onPlayScene: (scene: DialogueSceneSpec) => void;
  },
) {
  ui.loungeRoster.innerHTML = '';
  for (const npcId of NPC_IDS) {
    const profile = NPC_PROFILES[npcId];
    const trust = getTrustProgress(state.progress.npcTrust[npcId] ?? 0);
    const active = state.selectedNpcId === npcId;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `lounge-npc-card${active ? ' active' : ''}`;
    btn.dataset.npcCard = npcId;
    btn.setAttribute('aria-pressed', String(active));
    btn.style.setProperty('--npc-accent', profile.accentColor);
    btn.innerHTML = `
      <div class="lounge-npc-thumb">${getNpcPortraitHtml(npcId, 'neutral', 'thumb')}</div>
      <div class="lounge-npc-meta">
        <span class="lounge-npc-callsign">${profile.callsign}</span>
        <strong>${profile.name}</strong>
        <small>${profile.rank} | 신뢰도 Lv.${trust.level}</small>
        <div class="trust-bar mini"><span style="width:${Math.round(trust.ratio * 100)}%"></span></div>
      </div>
    `;
    btn.addEventListener('click', () => callbacks.onSelectNpc(npcId), listenerOptions);
    ui.loungeRoster.appendChild(btn);
  }

  const activeProfile = NPC_PROFILES[state.selectedNpcId];
  const trustInfo = getTrustProgress(state.progress.npcTrust[state.selectedNpcId] ?? 0);
  const nextLabel =
    trustInfo.nextThreshold === null
      ? '최고 신뢰도 달성'
      : `${trustInfo.current} / ${trustInfo.nextThreshold}`;

  ui.loungeDetail.style.setProperty('--npc-accent', activeProfile.accentColor);
  ui.loungePortrait.innerHTML = getNpcPortraitHtml(state.selectedNpcId, 'neutral', 'detail');
  ui.loungeCallsign.textContent = `${activeProfile.affiliation} | ${activeProfile.callsign}`;
  ui.loungeName.textContent = `${activeProfile.name} ${activeProfile.rank}`;
  ui.loungeBio.textContent = activeProfile.bio;
  ui.loungeTrustLevel.textContent = `신뢰도 Lv.${trustInfo.level} (${nextLabel})`;
  ui.loungeTrustFill.style.width = `${Math.round(trustInfo.ratio * 100)}%`;

  const scenes = getDialoguesForNpc(state.selectedNpcId);
  ui.loungeScenes.innerHTML = '';
  for (const scene of scenes) {
    const reqLv = scene.requiredTrustLevel ?? 1;
    const unlocked = trustInfo.level >= reqLv;
    const seen = state.progress.seenDialogues.includes(scene.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `lounge-scene-btn${seen ? ' seen' : ''}${unlocked ? '' : ' locked'}`;
    btn.dataset.dialogueScene = scene.id;
    btn.disabled = !unlocked;
    const badge = !unlocked
      ? `<span class="scene-badge lock">${getHudIconSvg('lock')}Lv.${reqLv} 필요</span>`
      : seen
        ? '<span class="scene-badge seen">열람 완료</span>'
        : '<span class="scene-badge new">NEW</span>';
    btn.innerHTML = `
      <div class="scene-meta">
        <span class="scene-cat">${CATEGORY_LABELS[scene.category]}</span>
        <strong>${scene.title}</strong>
        <small>${scene.subtitle}</small>
      </div>
      ${badge}
    `;
    btn.addEventListener(
      'click',
      () => {
        if (!unlocked) return;
        callbacks.onPlayScene(scene);
      },
      listenerOptions,
    );
    ui.loungeScenes.appendChild(btn);
  }
}
