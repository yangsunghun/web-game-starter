import { describe, expect, it } from 'vitest';
import {
  advanceDialogue,
  chooseDialogueOption,
  createDialogueRunner,
  getCurrentDialogueNode,
  getTrustLevel,
  getTrustProgress,
} from '../../src/core/dialogue/dialogue-runner';
import {
  DIALOGUE_SCENES,
  getBriefingForStage,
  getDebriefForStage,
  getDialogueById,
  NPC_IDS,
  NPC_PROFILES,
} from '../../src/domain/dialogue';

describe('visual novel dialogue system', () => {
  it('모든 NPC 프로필과 대화 노드의 연결 ID가 유효하다', () => {
    expect(NPC_IDS.length).toBe(5);
    for (const npcId of NPC_IDS) {
      expect(NPC_PROFILES[npcId].name.length).toBeGreaterThan(0);
    }
    expect(DIALOGUE_SCENES.length).toBeGreaterThanOrEqual(18);

    const seenSceneIds = new Set<string>();
    for (const scene of DIALOGUE_SCENES) {
      expect(seenSceneIds.has(scene.id), scene.id).toBe(false);
      seenSceneIds.add(scene.id);
      const nodeIds = new Set(scene.nodes.map((n) => n.id));
      expect(scene.nodes.length, scene.id).toBeGreaterThan(0);
      for (const node of scene.nodes) {
        if (node.nextNodeId) {
          expect(nodeIds.has(node.nextNodeId), `${scene.id}:${node.id}->${node.nextNodeId}`).toBe(
            true,
          );
        }
        if (node.choices) {
          for (const choice of node.choices) {
            expect(
              nodeIds.has(choice.nextNodeId),
              `${scene.id}:${node.id}:${choice.id}->${choice.nextNodeId}`,
            ).toBe(true);
          }
        }
      }
    }

    expect(getBriefingForStage('ww2-3')?.id).toBe('brief-ww2-3');
    expect(getBriefingForStage('mod-8')?.id).toBe('brief-mod-1');
    expect(getDebriefForStage('fut-4')?.id).toBe('debrief-future');
    expect(getDebriefForStage('ev-omega')?.id).toBe('debrief-event');
  });

  it('대화 러너가 선형 진행, 분기 선택지, 신뢰도 및 로그 기록을 정확히 처리한다', () => {
    const scene = getDialogueById('brief-ww2-1')!;
    let runner = createDialogueRunner(scene);
    expect(getCurrentDialogueNode(runner)?.id).toBe('n1');
    expect(runner.log.length).toBe(1);

    runner = advanceDialogue(runner);
    expect(getCurrentDialogueNode(runner)?.id).toBe('n2');

    // Choice node should not advance linearly
    const stalled = advanceDialogue(runner);
    expect(getCurrentDialogueNode(stalled)?.id).toBe('n2');

    runner = chooseDialogueOption(runner, 'c1');
    expect(getCurrentDialogueNode(runner)?.id).toBe('n3a');
    expect(runner.trustDeltas.elena).toBe(15);
    expect(runner.flagsSet).toContain('doctrine_ghost');
    expect(runner.log.some((entry) => entry.choiceLabel?.includes('유령'))).toBe(true);

    runner = advanceDialogue(runner);
    expect(getCurrentDialogueNode(runner)?.id).toBe('n4');
    runner = advanceDialogue(runner);
    expect(runner.finished).toBe(true);
  });

  it('신뢰도 레벨과 진행률을 정확히 계산한다', () => {
    expect(getTrustLevel(0)).toBe(1);
    expect(getTrustLevel(19)).toBe(1);
    expect(getTrustLevel(20)).toBe(2);
    expect(getTrustLevel(50)).toBe(3);
    expect(getTrustProgress(10).ratio).toBeCloseTo(0.5);
    expect(getTrustProgress(50).nextThreshold).toBeNull();
  });
});
