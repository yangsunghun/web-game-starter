import type { GameModeId, PointOwner } from '../../domain/types';

export type { GameModeId, PointOwner };

export type ModeMeta = {
  id: GameModeId;
  name: string;
  subtitle: string;
  summary: string;
  objectiveHint: string;
};

export const GAME_MODES: readonly ModeMeta[] = [
  {
    id: 'stealth',
    name: '잠입 암살',
    subtitle: 'SPEC-OPS',
    summary: '단독 잠입으로 적 시야를 피해 지휘 표적(HVT)을 암살하세요.',
    objectiveHint: 'HVT 표적 암살',
  },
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
    summary: '서쪽 본부(HQ)를 지키며 5개 웨이브를 막고, 골드로 아군, 포탑, 화력을 강화하세요.',
    objectiveHint: '본부 방어 및 5웨이브 생존',
  },
  {
    id: 'domination',
    name: '거점 점령전',
    subtitle: 'DOMINATION',
    summary: 'A, B, C 3개 거점을 확보해 300점을 먼저 달성하세요. 양측 병력이 계속 증원됩니다.',
    objectiveHint: 'A, B, C 거점 점령 및 300점 선취',
  },
  {
    id: 'survival',
    name: '감염 서바이벌',
    subtitle: 'SURVIVAL',
    summary: '이동만으로 자동 사격하며 몰려오는 감염체를 막고, 경험치로 강화해 5분을 버티세요.',
    objectiveHint: '5분 생존 및 레벨업',
  },
];

export type CaptureStepResult = {
  progress: number;
  contested: boolean;
  captured: boolean;
};

export function isInsideExtractionZone(
  x: number,
  y: number,
  zone: { x: number; y: number; radius: number },
): boolean {
  return Math.hypot(x - zone.x, y - zone.y) <= zone.radius;
}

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

// PointOwner re-exported from domain/types

export type DominationPointState = {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
  control: number; // -1 (enemy) .. 0 (neutral) .. +1 (ally)
  owner: PointOwner;
  contested: boolean;
};

export type DominationState = {
  points: DominationPointState[];
  allyScore: number;
  enemyScore: number;
  targetScore: number;
};

export function createDominationState(
  points: readonly { id: string; label: string; x: number; y: number; radius: number }[],
  targetScore = 300,
): DominationState {
  return {
    points: points.map((p) => ({
      ...p,
      control: 0,
      owner: 'neutral',
      contested: false,
    })),
    allyScore: 0,
    enemyScore: 0,
    targetScore,
  };
}

export function stepDominationState(
  state: DominationState,
  occupancy: readonly { allies: number; enemies: number }[],
  dtMs: number,
  captureDurationMs = 3200,
  scorePerPointPerSec = 4.5,
): { next: DominationState; winner: 'ally' | 'enemy' | null } {
  const dt = Math.max(0, dtMs);
  const dtSec = dt / 1000;
  const controlRate = captureDurationMs > 0 ? dt / captureDurationMs : 1;

  let allyOwned = 0;
  let enemyOwned = 0;

  const nextPoints: DominationPointState[] = state.points.map((pt, idx) => {
    const occ = occupancy[idx] ?? { allies: 0, enemies: 0 };
    let control = pt.control;
    let owner: PointOwner = pt.owner;
    const contested = occ.allies > 0 && occ.enemies > 0;

    if (!contested) {
      if (occ.allies > 0) {
        control = Math.min(1, control + controlRate);
        if (owner === 'enemy' && control >= 0) owner = 'neutral';
        if (control >= 0.75) owner = 'ally';
      } else if (occ.enemies > 0) {
        control = Math.max(-1, control - controlRate);
        if (owner === 'ally' && control <= 0) owner = 'neutral';
        if (control <= -0.75) owner = 'enemy';
      }
    }

    if (owner === 'ally') allyOwned += 1;
    else if (owner === 'enemy') enemyOwned += 1;

    return { ...pt, control, owner, contested };
  });

  const allyScore = Math.min(
    state.targetScore,
    state.allyScore + allyOwned * scorePerPointPerSec * dtSec,
  );
  const enemyScore = Math.min(
    state.targetScore,
    state.enemyScore + enemyOwned * scorePerPointPerSec * dtSec,
  );

  let winner: 'ally' | 'enemy' | null = null;
  if (allyScore >= state.targetScore) winner = 'ally';
  else if (enemyScore >= state.targetScore) winner = 'enemy';

  return {
    next: {
      points: nextPoints,
      allyScore,
      enemyScore,
      targetScore: state.targetScore,
    },
    winner,
  };
}
