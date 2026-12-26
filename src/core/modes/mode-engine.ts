export type GameModeId = 'assault' | 'defense';

export type ModeMeta = {
  id: GameModeId;
  name: string;
  subtitle: string;
  summary: string;
  objectiveHint: string;
};

export const GAME_MODES: readonly ModeMeta[] = [
  {
    id: 'assault',
    name: '전선 돌파',
    subtitle: 'ASSAULT',
    summary: '적 방어선과 증원군을 격파하고 동쪽 지휘 거점을 점령하세요.',
    objectiveHint: '적 2웨이브 격파 후 지휘 거점 점령',
  },
  {
    id: 'defense',
    name: '웨이브 디펜스',
    subtitle: 'DEFENSE',
    summary: '서쪽 본부(HQ)를 지키며 5개 웨이브를 막고, 골드로 아군·포탑·화력을 강화하세요.',
    objectiveHint: '본부 방어 및 5웨이브 생존',
  },
];

export type CaptureStepResult = {
  progress: number;
  contested: boolean;
  captured: boolean;
};

export function stepCaptureZone(
  progress: number,
  alliesInside: number,
  enemiesInside: number,
  dtMs: number,
  captureDurationMs = 3500,
): CaptureStepResult {
  const safeProgress = Math.max(0, Math.min(1, progress));
  if (safeProgress >= 1) {
    return { progress: 1, contested: false, captured: true };
  }

  const dt = Math.max(0, dtMs);
  const rate = captureDurationMs > 0 ? dt / captureDurationMs : 1;

  if (alliesInside > 0 && enemiesInside > 0) {
    return { progress: safeProgress, contested: true, captured: false };
  }

  if (alliesInside > 0 && enemiesInside === 0) {
    const next = Math.min(1, safeProgress + rate);
    return { progress: next, contested: false, captured: next >= 1 };
  }

  if (safeProgress > 0) {
    const next = Math.max(0, safeProgress - rate * 0.25);
    return { progress: next, contested: false, captured: false };
  }

  return { progress: 0, contested: false, captured: false };
}
