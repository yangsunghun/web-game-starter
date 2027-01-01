import type { UnitRole } from '../../domain/types';

export const SURVIVAL_DURATION_MS = 5 * 60 * 1000;
export const SURVIVAL_MAX_ALIVE = 56;
export const SURVIVAL_BASE_MAGNET = 78;
export const SURVIVAL_XP_PER_KILL = 2;
export const SURVIVAL_BOSS_TIMES_MS = [90_000, 180_000, 270_000] as const;

export function isInfectedRole(role: UnitRole): boolean {
  return (
    role === 'infected' ||
    role === 'infected_runner' ||
    role === 'infected_bloater' ||
    role === 'infected_boss'
  );
}

export function getSurvivalXp(role: UnitRole): number {
  if (role === 'infected_boss') return 20;
  if (role === 'infected_bloater') return 5;
  if (role === 'infected_runner') return 2;
  return SURVIVAL_XP_PER_KILL;
}

export function pickSurvivalEnemyRole(
  elapsedMs: number,
  rng: () => number = Math.random,
): UnitRole {
  const roll = rng();
  if (elapsedMs >= 150_000) {
    if (roll < 0.18) return 'infected_bloater';
    if (roll < 0.5) return 'infected_runner';
    return 'infected';
  }
  if (elapsedMs >= 90_000) {
    if (roll < 0.1) return 'infected_bloater';
    if (roll < 0.42) return 'infected_runner';
    return 'infected';
  }
  if (elapsedMs >= 45_000) {
    if (roll < 0.28) return 'infected_runner';
    return 'infected';
  }
  return 'infected';
}

export type SurvivalUpgradeId =
  | 'damage'
  | 'firerate'
  | 'speed'
  | 'magnet'
  | 'vitality'
  | 'multishot'
  | 'regen';

export type SurvivalUpgradeSpec = {
  id: SurvivalUpgradeId;
  name: string;
  detail: string;
  maxStacks: number;
};

export const SURVIVAL_UPGRADES: readonly SurvivalUpgradeSpec[] = [
  { id: 'damage', name: '화력 강화', detail: '자동 사격 피해 +18%', maxStacks: 5 },
  { id: 'firerate', name: '속사', detail: '발사 간격 12% 감소', maxStacks: 5 },
  { id: 'speed', name: '질주', detail: '이동 속도 +10%', maxStacks: 4 },
  { id: 'magnet', name: '인력', detail: '경험치 흡수 범위 증가', maxStacks: 4 },
  { id: 'vitality', name: '생존력', detail: '최대 체력 +20, 체력 20 회복', maxStacks: 5 },
  { id: 'multishot', name: '확산 사격', detail: '추가 탄환 1발', maxStacks: 3 },
  { id: 'regen', name: '재생', detail: '초당 체력 1.4 회복', maxStacks: 4 },
];

export type SurvivalUpgradeStacks = Record<SurvivalUpgradeId, number>;

export type SurvivalChoice = {
  id: SurvivalUpgradeId;
  name: string;
  detail: string;
  nextStacks: number;
};

export function createEmptyUpgradeStacks(): SurvivalUpgradeStacks {
  return {
    damage: 0,
    firerate: 0,
    speed: 0,
    magnet: 0,
    vitality: 0,
    multishot: 0,
    regen: 0,
  };
}

export function xpToNextLevel(level: number): number {
  return 8 + Math.max(1, level) * 4;
}

export function getSurvivalSpawnPlan(elapsedMs: number): { intervalMs: number; count: number } {
  const minutes = Math.max(0, elapsedMs) / 60000;
  return {
    intervalMs: Math.max(420, Math.round(1500 - minutes * 180)),
    count: Math.min(8, 2 + Math.floor(minutes * 1.4)),
  };
}

export function pickSurvivalChoices(
  stacks: SurvivalUpgradeStacks,
  rng: () => number = Math.random,
): SurvivalChoice[] {
  const available = SURVIVAL_UPGRADES.filter((spec) => stacks[spec.id] < spec.maxStacks);
  const pool = [...available];
  const picked: SurvivalChoice[] = [];
  while (picked.length < 3 && pool.length > 0) {
    const index = Math.floor(rng() * pool.length);
    const spec = pool.splice(index, 1)[0]!;
    picked.push({
      id: spec.id,
      name: spec.name,
      detail: spec.detail,
      nextStacks: stacks[spec.id] + 1,
    });
  }
  return picked;
}

export function formatSurvivalClock(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
}
