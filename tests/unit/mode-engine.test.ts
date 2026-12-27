import { describe, expect, it } from 'vitest';
import {
  createDominationState,
  isInsideExtractionZone,
  stepCaptureZone,
  stepDominationState,
} from '../../src/core/modes/mode-engine';

describe('stepCaptureZone', () => {
  it('아군만 구역 안에 있으면 점령률이 상승하고 1에서 완료된다', () => {
    const mid = stepCaptureZone(0, 1, 0, 1750, 3500);
    expect(mid.progress).toBeCloseTo(0.5);
    expect(mid.contested).toBe(false);
    expect(mid.captured).toBe(false);

    const done = stepCaptureZone(mid.progress, 2, 0, 2000, 3500);
    expect(done.progress).toBe(1);
    expect(done.captured).toBe(true);
  });

  it('아군과 적이 함께 있으면 교전 중(contested) 상태로 점령률이 멈춘다', () => {
    const res = stepCaptureZone(0.4, 1, 1, 1000, 3500);
    expect(res.contested).toBe(true);
    expect(res.progress).toBeCloseTo(0.4);
  });

  it('아군이 없으면 점령률이 서서히 감소한다', () => {
    const res = stepCaptureZone(0.5, 0, 0, 1400, 3500);
    expect(res.progress).toBeLessThan(0.5);
    expect(res.progress).toBeGreaterThan(0);
    expect(res.contested).toBe(false);
  });
});

describe('domination mode', () => {
  const pts = [
    { id: 'A', label: 'A', x: 0, y: 0, radius: 80 },
    { id: 'B', label: 'B', x: 100, y: 0, radius: 80 },
  ];

  it('아군이 단독 점령하면 소유권이 변경되고 점수가 누적되어 승리한다', () => {
    let state = createDominationState(pts, 20);
    const cap = stepDominationState(
      state,
      [
        { allies: 1, enemies: 0 },
        { allies: 0, enemies: 0 },
      ],
      3000,
    );
    state = cap.next;
    expect(state.points[0]!.owner).toBe('ally');
    expect(state.allyScore).toBeGreaterThan(0);

    // Contested pauses shift
    const contested = stepDominationState(
      state,
      [
        { allies: 1, enemies: 1 },
        { allies: 0, enemies: 0 },
      ],
      1000,
    );
    expect(contested.next.points[0]!.contested).toBe(true);
    expect(contested.next.points[0]!.control).toBeCloseTo(state.points[0]!.control);

    const win = stepDominationState(
      state,
      [
        { allies: 1, enemies: 0 },
        { allies: 0, enemies: 0 },
      ],
      5000,
    );
    expect(win.winner).toBe('ally');
  });

  it('isInsideExtractionZone은 탈출 지점 반경 내외를 정확히 판정한다', () => {
    const zone = { x: 200, y: 150, radius: 50 };
    expect(isInsideExtractionZone(200, 150, zone)).toBe(true);
    expect(isInsideExtractionZone(250, 150, zone)).toBe(true);
    expect(isInsideExtractionZone(251, 150, zone)).toBe(false);
    expect(isInsideExtractionZone(240, 240, zone)).toBe(false);
  });
});
