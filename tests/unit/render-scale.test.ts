import { describe, expect, it } from 'vitest';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, resolveRenderScale } from '../../src/core/render-scale';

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
});
