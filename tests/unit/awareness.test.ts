import { describe, expect, it } from 'vitest';
import {
  applySoundStimulus,
  canUnitSeeTarget,
  computeStealthDamage,
  createAwarenessState,
  DEFAULT_AWARENESS_CONFIG,
  getRoleDetectRange,
  stepUnitAwareness,
} from '../../src/core/ai/awareness';

describe('awareness AI', () => {
  it('360도 전방향에서 장애물이 없고 공격 가능 거리 안이면 인지한다', () => {
    // Front, side, and directly behind with clear LOS
    expect(canUnitSeeTarget(0, 0, { x: 200, y: 0 }, true, 520)).toBe(true);
    expect(canUnitSeeTarget(0, 0, { x: 0, y: 300 }, true, 520)).toBe(true);
    expect(canUnitSeeTarget(0, 0, { x: -200, y: 0 }, true, 520)).toBe(true);

    // Blocked by obstacle -> cannot see even up close
    expect(canUnitSeeTarget(0, 0, { x: 80, y: 0 }, false, 520)).toBe(false);

    // Outside engagement/detect range -> cannot see
    expect(canUnitSeeTarget(0, 0, { x: 600, y: 0 }, true, 520)).toBe(false);
    expect(canUnitSeeTarget(0, 0, null, true, 520)).toBe(false);
  });

  it('역할별 인지 거리는 공격 가능 거리(preferredRange + 220)와 일치한다', () => {
    expect(getRoleDetectRange(300)).toBe(520);
    expect(getRoleDetectRange(470)).toBe(690);
    expect(getRoleDetectRange(195)).toBe(415);
  });

  it('엄폐물로 가려지면 미인지를 유지하고, 사선이 열리면 즉시 경계로 전환 후 시야 차단 시 기억을 감쇠한다', () => {
    let state = createAwarenessState('unaware');

    // Blocked by wall even at close range -> stays unaware
    state = stepUnitAwareness(state, 0, 0, { x: 100, y: 0 }, false, 1500, DEFAULT_AWARENESS_CONFIG);
    expect(state.state).toBe('unaware');
    expect(state.suspicion).toBe(0);

    // Clear LOS inside detectRange -> immediate alert on single tick (16ms)
    state = stepUnitAwareness(state, 0, 0, { x: 260, y: 40 }, true, 16, DEFAULT_AWARENESS_CONFIG);
    expect(state.state).toBe('alert');
    expect(state.suspicion).toBe(1);
    expect(state.investigateX).toBe(260);
    expect(state.investigateY).toBe(40);

    // LOS broken -> keeps last known position, stays alert during memory window
    state = stepUnitAwareness(
      state,
      0,
      0,
      { x: 480, y: 200 },
      false,
      1000,
      DEFAULT_AWARENESS_CONFIG,
    );
    expect(state.state).toBe('alert');
    expect(state.investigateX).toBe(260);
    expect(state.investigateY).toBe(40);

    // After remaining memoryDurationMs -> drops to suspicious
    state = stepUnitAwareness(
      state,
      0,
      0,
      { x: 480, y: 200 },
      false,
      DEFAULT_AWARENESS_CONFIG.memoryDurationMs,
      DEFAULT_AWARENESS_CONFIG,
    );
    expect(state.state).toBe('suspicious');
    expect(state.investigateX).toBe(260);
    expect(state.investigateY).toBe(40);

    // After investigateDurationMs -> returns to unaware
    state = stepUnitAwareness(
      state,
      0,
      0,
      { x: 480, y: 200 },
      false,
      DEFAULT_AWARENESS_CONFIG.investigateDurationMs,
      DEFAULT_AWARENESS_CONFIG,
    );
    expect(state.state).toBe('unaware');
    expect(state.suspicion).toBe(0);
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
