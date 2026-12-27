import { describe, expect, it } from 'vitest';
import { resolveMinimapPlacement } from '../../src/game/renderers/minimap-renderer';

describe('resolveMinimapPlacement', () => {
  const base = {
    viewportWidth: 960,
    viewportHeight: 580,
    mw: 168,
    mh: 100,
  };

  it('플레이어가 멀리 있으면 우측 상단(tr)에 고정된다', () => {
    const res = resolveMinimapPlacement({
      ...base,
      playerScreenX: 200,
      playerScreenY: 300,
      currentCorner: 'tr',
    });
    expect(res.corner).toBe('tr');
    expect(res.x).toBe(960 - 168 - 12);
    expect(res.y).toBe(54);
  });

  it('플레이어가 우측 상단 미니맵 근처로 이동하면 우측 하단(br)으로 회피한다', () => {
    const res = resolveMinimapPlacement({
      ...base,
      playerScreenX: 840,
      playerScreenY: 110,
      currentCorner: 'tr',
    });
    expect(res.corner).toBe('br');
  });

  it('복귀 시 히스테리시스가 적용되어 경계에서 깜빡이지 않는다', () => {
    // Top-right left edge is 780. 780 - 52 = 728 is outside AVOID_PAD(46) but inside RETURN_PAD(60).
    const stay = resolveMinimapPlacement({
      ...base,
      playerScreenX: 728,
      playerScreenY: 100,
      currentCorner: 'br',
    });
    expect(stay.corner).toBe('br');

    // Moving further away clears RETURN_PAD(60) and returns to tr.
    const back = resolveMinimapPlacement({
      ...base,
      playerScreenX: 700,
      playerScreenY: 100,
      currentCorner: 'br',
    });
    expect(back.corner).toBe('tr');
  });

  it('우측 상하단이 모두 겹치면 좌측 하단(bl), 모두 겹치면 hidden을 반환한다', () => {
    const toBl = resolveMinimapPlacement({
      viewportWidth: 960,
      viewportHeight: 300,
      mw: 168,
      mh: 110,
      playerScreenX: 840,
      playerScreenY: 150,
      currentCorner: 'tr',
    });
    expect(toBl.corner).toBe('bl');

    const toHidden = resolveMinimapPlacement({
      viewportWidth: 260,
      viewportHeight: 240,
      mw: 168,
      mh: 110,
      playerScreenX: 130,
      playerScreenY: 120,
      currentCorner: 'tr',
    });
    expect(toHidden.corner).toBe('hidden');
  });
});
