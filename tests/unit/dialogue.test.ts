import { describe, expect, it } from 'vitest';
import { ALL_STAGES } from '../../src/core/campaign/progression';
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
  type NpcId,
} from '../../src/domain/dialogue';

function isNpcSpeaker(speaker: string): speaker is NpcId {
  return (NPC_IDS as readonly string[]).includes(speaker);
}

describe('visual novel dialogue system', () => {
  it('모든 NPC 프로필과 대화 노드의 연결 ID가 유효하다', () => {
    expect(NPC_IDS.length).toBe(5);
    for (const npcId of NPC_IDS) {
      expect(NPC_PROFILES[npcId].name.length).toBeGreaterThan(0);
    }
    expect(DIALOGUE_SCENES.length).toBeGreaterThanOrEqual(50);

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
  });

  it('40개 전 스테이지가 고유한 무선택지 브리핑과 시대별 작전 보고를 가진다', () => {
    expect(ALL_STAGES.length).toBe(40);
    const seenBriefingIds = new Set<string>();

    for (const stage of ALL_STAGES) {
      const briefing = getBriefingForStage(stage.id);
      expect(briefing, `missing briefing for ${stage.id}`).toBeDefined();
      expect(briefing!.stageId, stage.id).toBe(stage.id);
      expect(briefing!.era, stage.id).toBe(stage.era);
      expect(seenBriefingIds.has(briefing!.id), `duplicate briefing ${briefing!.id}`).toBe(false);
      seenBriefingIds.add(briefing!.id);

      for (const node of briefing!.nodes) {
        expect(node.choices ?? [], `${briefing!.id}:${node.id} should have no choices`).toEqual([]);
      }

      const debrief = getDebriefForStage(stage.id);
      expect(debrief, `missing debrief for ${stage.id}`).toBeDefined();
      expect(debrief!.era, `debrief era mismatch for ${stage.id}`).toBe(stage.era);
    }

    expect(getBriefingForStage('ww2-3')?.id).toBe('brief-ww2-3');
    expect(getBriefingForStage('mod-8')?.id).toBe('brief-mod-8');
    expect(getBriefingForStage('fut-10')?.id).toBe('brief-fut-10');
    expect(getDebriefForStage('fut-4')?.id).toBe('debrief-future');
    expect(getDebriefForStage('ev-metro')?.id).toBe('debrief-event-modern');
    expect(getDebriefForStage('ev-omega')?.id).toBe('debrief-event-future');
    expect(getDebriefForStage('ev-rhine')?.id).toBe('debrief-event-ww2');
    expect(getDebriefForStage('ev-airfield')?.id).toBe('debrief-event-modern');
    expect(getDebriefForStage('ev-canyon')?.id).toBe('debrief-event-future');
    expect(getDebriefForStage('ev-outbreak')?.id).toBe('debrief-event-modern');
  });

  it('모든 대화 장면과 등장인물이 시대에 엄격히 일치한다', () => {
    for (const scene of DIALOGUE_SCENES) {
      expect(NPC_PROFILES[scene.npcId].era, `${scene.id} npcId ${scene.npcId} era mismatch`).toBe(
        scene.era,
      );

      for (const node of scene.nodes) {
        if (isNpcSpeaker(node.speaker)) {
          expect(
            NPC_PROFILES[node.speaker].era,
            `${scene.id}:${node.id} speaker ${node.speaker} era mismatch`,
          ).toBe(scene.era);
        }
        if (node.leftNpc) {
          expect(
            NPC_PROFILES[node.leftNpc.id].era,
            `${scene.id}:${node.id} leftNpc ${node.leftNpc.id} era mismatch`,
          ).toBe(scene.era);
        }
        if (node.rightNpc) {
          expect(
            NPC_PROFILES[node.rightNpc.id].era,
            `${scene.id}:${node.id} rightNpc ${node.rightNpc.id} era mismatch`,
          ).toBe(scene.era);
        }
      }
    }
  });

  it('작전 브리핑은 선택지 없이 선형으로 종료되고 지휘실 대화는 분기 및 신뢰도를 처리한다', () => {
    const briefing = getDialogueById('brief-ww2-1')!;
    let briefRunner = createDialogueRunner(briefing);
    expect(getCurrentDialogueNode(briefRunner)?.id).toBe('n1');
    briefRunner = advanceDialogue(briefRunner);
    expect(getCurrentDialogueNode(briefRunner)?.id).toBe('n2');
    briefRunner = advanceDialogue(briefRunner);
    expect(getCurrentDialogueNode(briefRunner)?.id).toBe('n3');
    briefRunner = advanceDialogue(briefRunner);
    expect(briefRunner.finished).toBe(true);

    const lounge = getDialogueById('lounge-elena-1')!;
    let runner = createDialogueRunner(lounge);
    expect(getCurrentDialogueNode(runner)?.id).toBe('n1');
    expect(runner.log.length).toBe(1);

    runner = advanceDialogue(runner);
    expect(getCurrentDialogueNode(runner)?.id).toBe('n2');

    // Choice node should not advance linearly
    const stalled = advanceDialogue(runner);
    expect(getCurrentDialogueNode(stalled)?.id).toBe('n2');

    runner = chooseDialogueOption(runner, 'c1');
    expect(getCurrentDialogueNode(runner)?.id).toBe('n3a');
    expect(runner.trustDeltas.elena).toBe(20);
    expect(runner.flagsSet).toContain('elena_mission_first');
    expect(runner.log.some((entry) => entry.choiceLabel?.includes('표적 제거'))).toBe(true);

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
