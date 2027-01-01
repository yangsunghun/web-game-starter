import { describe, expect, it } from 'vitest';
import {
  createEmptyUpgradeStacks,
  formatSurvivalClock,
  getSurvivalSpawnPlan,
  pickSurvivalChoices,
  pickSurvivalEnemyRole,
  xpToNextLevel,
} from '../../src/core/modes/vampire-survival';

describe('vampire survival rules', () => {
  it('레벨이 오를수록 다음 경험치 요구량이 증가한다', () => {
    expect(xpToNextLevel(1)).toBe(12);
    expect(xpToNextLevel(3)).toBe(20);
  });

  it('시간이 지날수록 감염체 스폰이 빨라지고 수가 늘어난다', () => {
    const early = getSurvivalSpawnPlan(0);
    const late = getSurvivalSpawnPlan(4 * 60 * 1000);
    expect(late.intervalMs).toBeLessThan(early.intervalMs);
    expect(late.count).toBeGreaterThan(early.count);
  });

  it('레벨업 선택지는 최대 중첩에 도달한 강화를 제외한다', () => {
    const stacks = createEmptyUpgradeStacks();
    stacks.multishot = 3;
    const choices = pickSurvivalChoices(stacks, () => 0);
    expect(choices).toHaveLength(3);
    expect(choices.every((choice) => choice.id !== 'multishot')).toBe(true);
  });

  it('남은 생존 시간을 분:초로 표시한다', () => {
    expect(formatSurvivalClock(125000)).toBe('2:05');
  });

  it('초반에는 일반 감염체만 나오고 이후 특수 감염체가 섞인다', () => {
    expect(pickSurvivalEnemyRole(0, () => 0.9)).toBe('infected');
    expect(pickSurvivalEnemyRole(50_000, () => 0.1)).toBe('infected_runner');
    expect(pickSurvivalEnemyRole(160_000, () => 0.05)).toBe('infected_bloater');
  });
});
