import { describe, expect, it } from 'vitest';
import { stepCaptureZone } from '../../src/core/modes/mode-engine';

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
