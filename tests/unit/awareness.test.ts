import { describe, expect, it } from 'vitest';
import {
  applySoundStimulus,
  computeStealthDamage,
  createAwarenessState,
  DEFAULT_AWARENESS_CONFIG,
  isPointInVisionCone,
  stepUnitAwareness,
} from '../../src/core/ai/awareness';

describe('awareness AI', () => {
  it('시야각(vision cone) 안/밖을 정확히 판정한다', () => {
    expect(isPointInVisionCone(0, 0, 0, Math.PI / 4, 300, 200, 0)).toBe(true);
    expect(isPointInVisionCone(0, 0, 0, Math.PI / 4, 300, 200, 50)).toBe(true);
    // Behind the guard
    expect(isPointInVisionCone(0, 0, 0, Math.PI / 4, 300, -100, 0)).toBe(false);
    // Outside range
    expect(isPointInVisionCone(0, 0, 0, Math.PI / 4, 300, 350, 0)).toBe(false);
  });

  it('엄폐물로 시야가 가려지면 플레이어를 인지하지 못하고, 시야에 보이면 의심 → 경계로 전환한다', () => {
    let state = createAwarenessState('unaware');
    // Blocked by wall -> stays unaware
    state = stepUnitAwareness(
      state,
      0,
      0,
      0,
      { x: 150, y: 0 },
      false,
      1500,
      DEFAULT_AWARENESS_CONFIG,
    );
    expect(state.state).toBe('unaware');
    expect(state.suspicion).toBe(0);

    // Clear LOS inside cone -> suspicious then alert
    state = stepUnitAwareness(
      state,
      0,
      0,
      0,
      { x: 120, y: 0 },
      true,
      200,
      DEFAULT_AWARENESS_CONFIG,
    );
    expect(state.state).toBe('suspicious');
    state = stepUnitAwareness(
      state,
      0,
      0,
      0,
      { x: 120, y: 0 },
      true,
      800,
      DEFAULT_AWARENESS_CONFIG,
    );
    expect(state.state).toBe('alert');
  });

  it('소음 반경에 따라 무음/소음탄은 인지되지 않고 큰 총성은 의심/경계를 유발한다', () => {
    const base = createAwarenessState('unaware');
    // Suppressed pistol (95px) far from guard (250px)
    const silent = applySoundStimulus(base, 250, 0, 0, 0, 95);
    expect(silent.state).toBe('unaware');

    // Loud rifle (540px) at 300px -> suspicious
    const heard = applySoundStimulus(base, 300, 0, 0, 0, 540);
    expect(heard.state).toBe('suspicious');

    // Very close loud gunshot -> immediate alert
    const close = applySoundStimulus(base, 100, 0, 0, 0, 540);
    expect(close.state).toBe('alert');
  });

  it('기습 피해는 미인지 2배, 의심 1.35배, 경계 1배를 적용한다', () => {
    expect(computeStealthDamage(40, 'unaware')).toEqual({ damage: 80, isAmbush: true });
    expect(computeStealthDamage(40, 'suspicious')).toEqual({ damage: 54, isAmbush: false });
    expect(computeStealthDamage(40, 'alert')).toEqual({ damage: 40, isAmbush: false });
  });
});
