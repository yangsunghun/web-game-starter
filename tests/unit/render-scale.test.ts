import { describe, expect, it } from 'vitest';
import {
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  resolveRenderScale,
  resolveTacticalZoom,
} from '../../src/core/render-scale';

describe('resolveRenderScale', () => {
  it('해상도와 DPR에 따라 1.0~2.0 사이의 0.25 단위 배율을 반환한다', () => {
    expect(resolveRenderScale(1920, 1)).toBe(2);
    expect(Math.round(LOGICAL_WIDTH * resolveRenderScale(1920, 1))).toBe(1920);
    expect(Math.round(LOGICAL_HEIGHT * resolveRenderScale(1920, 1))).toBe(1160);
    expect(resolveRenderScale(2560, 2)).toBe(2);
    expect(resolveRenderScale(1280, 1)).toBe(1.5);
    expect(Math.round(LOGICAL_WIDTH * resolveRenderScale(1280, 1))).toBe(1440);
    expect(Math.round(LOGICAL_HEIGHT * resolveRenderScale(1280, 1))).toBe(870);
    expect(resolveRenderScale(1440, 1)).toBe(1.5);
    expect(resolveRenderScale(390, 2)).toBe(1);
  });

  it('고정 카메라 맵은 기본 크기에서 1.0, 확장 이벤트 맵에서는 전체 시야 줌아웃을 반환하고 스크롤 맵은 0.76을 반환한다', () => {
    expect(resolveTacticalZoom(960, 580, true)).toBe(1);
    expect(resolveTacticalZoom(960, 580, false)).toBe(1);
    expect(resolveTacticalZoom(1280, 774, true)).toBeLessThan(0.76);
    expect(resolveTacticalZoom(1280, 774, true)).toBeCloseTo(0.749, 2);
    expect(resolveTacticalZoom(1080, 1460, false)).toBe(0.76);
    expect(resolveTacticalZoom(1800, 1100, false)).toBe(0.76);
  });
});
