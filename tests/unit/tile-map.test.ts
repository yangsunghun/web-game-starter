import { describe, expect, it } from 'vitest';
import { parseTileMap } from '../../src/core/tile-map';
import { gameConfig } from '../../src/game-config';

describe('맵 검증', () => {
  it('기본 맵을 모두 클리어할 수 있다', () => {
    const map = parseTileMap(gameConfig.map);
    expect(map.start).toEqual({ column: 1, row: 1 });
    expect(map.crystals).toHaveLength(5);
    expect(map.columns).toBe(16);
  });

  it.each([
    [],
    [''],
    ['@.', '*'],
    ['@x*'],
    ['..*'],
    ['@@*'],
    ['@..'],
    ['@#*'],
    ['@#', '#*'], // 대각선으로만 연결된 결정도 접근 불가
  ])('잘못되었거나 완료 불가능한 맵을 거절한다: %j', (...rows) => {
    expect(() => parseTileMap(rows)).toThrow();
  });

  it('열린 경계와 돌아가는 통로를 처리한다', () => {
    expect(parseTileMap(['@#*', '...']).crystals).toHaveLength(1);
  });
});
