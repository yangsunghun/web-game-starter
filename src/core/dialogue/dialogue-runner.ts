import {
  NPC_PROFILES,
  type DialogueNode,
  type DialogueSceneSpec,
  type NpcId,
} from '../../domain/dialogue';

export const TRUST_THRESHOLDS = [0, 20, 50] as const;

export type DialogueLogEntry = {
  speakerName: string;
  speakerRank?: string;
  text: string;
  choiceLabel?: string;
};

export type DialogueRunnerState = {
  scene: DialogueSceneSpec;
  nodeId: string | null;
  finished: boolean;
  log: DialogueLogEntry[];
  trustDeltas: Partial<Record<NpcId, number>>;
  flagsSet: string[];
};

export function getTrustLevel(points: number): 1 | 2 | 3 {
  if (points >= TRUST_THRESHOLDS[2]) return 3;
  if (points >= TRUST_THRESHOLDS[1]) return 2;
  return 1;
}

export function getTrustProgress(points: number): {
  level: 1 | 2 | 3;
  current: number;
  nextThreshold: number | null;
  ratio: number;
} {
  const safe = Math.max(0, Math.round(points));
  const level = getTrustLevel(safe);
  if (level === 3) {
    return { level: 3, current: safe, nextThreshold: null, ratio: 1 };
  }
  const floor = level === 2 ? TRUST_THRESHOLDS[1] : TRUST_THRESHOLDS[0];
  const next = level === 2 ? TRUST_THRESHOLDS[2] : TRUST_THRESHOLDS[1];
  return {
    level,
    current: safe,
    nextThreshold: next,
    ratio: Math.max(0, Math.min(1, (safe - floor) / (next - floor))),
  };
}

function resolveSpeakerMeta(node: DialogueNode): { name: string; rank?: string } {
  if (node.speaker === 'narrator') {
    return { name: node.speakerName ?? '상황 기록' };
  }
  if (node.speaker === 'player') {
    return { name: node.speakerName ?? '작전 요원', rank: node.speakerRank ?? '특수임무' };
  }
  const profile = NPC_PROFILES[node.speaker];
  return {
    name: node.speakerName ?? profile.name,
    rank: node.speakerRank ?? profile.rank,
  };
}

function appendNodeToLog(log: DialogueLogEntry[], node: DialogueNode): DialogueLogEntry[] {
  const meta = resolveSpeakerMeta(node);
  return [...log, { speakerName: meta.name, speakerRank: meta.rank, text: node.text }];
}

export function createDialogueRunner(scene: DialogueSceneSpec): DialogueRunnerState {
  const first = scene.nodes[0] ?? null;
  return {
    scene,
    nodeId: first ? first.id : null,
    finished: !first,
    log: first ? appendNodeToLog([], first) : [],
    trustDeltas: {},
    flagsSet: [],
  };
}

export function getCurrentDialogueNode(state: DialogueRunnerState): DialogueNode | null {
  if (state.finished || !state.nodeId) return null;
  return state.scene.nodes.find((n) => n.id === state.nodeId) ?? null;
}

export function advanceDialogue(state: DialogueRunnerState): DialogueRunnerState {
  const current = getCurrentDialogueNode(state);
  if (!current) {
    return state.finished ? state : { ...state, nodeId: null, finished: true };
  }
  // Waiting for player choice
  if (current.choices && current.choices.length > 0) {
    return state;
  }
  if (!current.nextNodeId) {
    return { ...state, nodeId: null, finished: true };
  }
  const next = state.scene.nodes.find((n) => n.id === current.nextNodeId);
  if (!next) {
    return { ...state, nodeId: null, finished: true };
  }
  return {
    ...state,
    nodeId: next.id,
    finished: false,
    log: appendNodeToLog(state.log, next),
  };
}

export function chooseDialogueOption(
  state: DialogueRunnerState,
  choiceId: string,
): DialogueRunnerState {
  const current = getCurrentDialogueNode(state);
  if (!current || !current.choices) return state;
  const choice = current.choices.find((c) => c.id === choiceId);
  if (!choice) return state;

  const trustDeltas: Partial<Record<NpcId, number>> = { ...state.trustDeltas };
  if (choice.trustDelta) {
    for (const [npcId, delta] of Object.entries(choice.trustDelta) as [NpcId, number][]) {
      trustDeltas[npcId] = (trustDeltas[npcId] ?? 0) + delta;
    }
  }
  const flagsSet =
    choice.setFlag && !state.flagsSet.includes(choice.setFlag)
      ? [...state.flagsSet, choice.setFlag]
      : [...state.flagsSet];

  const choiceLog: DialogueLogEntry[] = [
    ...state.log,
    { speakerName: '선택 응답', text: choice.label, choiceLabel: choice.label },
  ];

  const next = state.scene.nodes.find((n) => n.id === choice.nextNodeId);
  if (!next) {
    return {
      ...state,
      nodeId: null,
      finished: true,
      log: choiceLog,
      trustDeltas,
      flagsSet,
    };
  }
  return {
    ...state,
    nodeId: next.id,
    finished: false,
    log: appendNodeToLog(choiceLog, next),
    trustDeltas,
    flagsSet,
  };
}
