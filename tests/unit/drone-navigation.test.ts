import { describe, expect, it } from 'vitest';
import { predictDroneTarget } from '../../src/drone-navigation';

const map = ['#######', '#...#.#', '#...#.#', '#.....#', '#######'];

describe('추격 드론의 진로 예측', () => {
  it('진행 방향에 열린 칸까지만 예측하고 벽을 넘지 않는다', () => {
    const player = { column: 1, row: 1 };
    expect(predictDroneTarget(map, player, { x: 1, y: 0 }, 1)).toEqual({ column: 2, row: 1 });
    expect(predictDroneTarget(map, player, { x: 1, y: 0 }, 4)).toEqual({ column: 3, row: 1 });
  });

  it('대각선 이동에서 가로가 막히면 열린 세로 통로를 사용한다', () => {
    expect(predictDroneTarget(map, { column: 3, row: 1 }, { x: 1, y: 1 }, 2)).toEqual({
      column: 3,
      row: 3,
    });
  });

  it('멈추거나 이동할 길이 없으면 현재 칸을 쫓는다', () => {
    const player = { column: 1, row: 1 };
    expect(predictDroneTarget(map, player, { x: 0, y: 0 }, 2)).toBe(player);
    expect(predictDroneTarget(map, player, { x: -1, y: -1 }, 2)).toBe(player);
  });
});
