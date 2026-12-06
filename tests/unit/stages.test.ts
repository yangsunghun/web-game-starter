import { describe, expect, it } from 'vitest';
import { gameConfig } from '../../src/game-config';
import { createStage } from '../../src/stages';

describe('무한 구역 생성', () => {
  it('첫 구역으로 기존 맵을 사용한다', () => {
    expect(createStage(0, 1).config).toBe(gameConfig);
    expect(createStage(0xffffffff, 1).config).toBe(gameConfig);
  });

  it('같은 시드와 구역 번호로 미로와 드론 배치를 재현한다', () => {
    expect(createStage(61021, 256)).toEqual(createStage(61021, 256));
    const maps = [2, 3, 4, 10, 1000, Number.MAX_SAFE_INTEGER].map((number) =>
      createStage(61021, number).config.map.join('\n'),
    );
    expect(new Set(maps).size).toBe(maps.length);
    expect(createStage(61022, 256).config.map).not.toEqual(createStage(61021, 256).config.map);
  });

  it('여러 시드와 높은 구역에서 목표와 드론 통로가 이어지고 난이도가 제한된다', () => {
    for (const seed of [0, 1, 594, 0xffffffff]) {
      for (let number = 2; number <= 40; number += 1) {
        const { config, map } = createStage(seed, number);
        expect([map.columns, map.rows]).toEqual([16, 10]);
        expect(map.crystals).toHaveLength(number >= 7 ? 7 : number >= 4 ? 6 : 5);
        expect(config.exit).not.toEqual(map.start);
        expect(config.map[config.exit.row]?.[config.exit.column]).toBe('.');
        // Count every walkable tile from the diver's start, including the hatch and patrol endpoints.
        const reached = new Set<number>();
        const pending = [map.start.row * map.columns + map.start.column];
        for (const position of pending) {
          if (reached.has(position)) continue;
          const tile = config.map[Math.floor(position / map.columns)]?.[position % map.columns];
          if (tile === '#' || tile === undefined) continue;
          reached.add(position);
          pending.push(position - 1, position + 1, position - map.columns, position + map.columns);
        }
        expect(reached.size).toBe(map.columns * map.rows - map.walls.length);
        expect(config.roundSeconds).toBeGreaterThanOrEqual(22);
        for (const drone of config.drones) {
          expect(reached.has(drone.start.row * map.columns + drone.start.column)).toBe(true);
          expect(drone.speed).toBeLessThan(config.player.speed);
          if (drone.patrol) {
            expect(reached.has(drone.patrol.row * map.columns + drone.patrol.column)).toBe(true);
          }
        }
      }
    }
  });

  it('후반에 추격 예측과 교차 순찰을 추가하고 속도는 상한을 둔다', () => {
    const drones = (number: number) => createStage(61021, number).config.drones;
    for (let number = 2; number <= 11; number += 1) {
      for (const index of [0, 1]) {
        expect(drones(number)[index]!.speed).toBeGreaterThan(drones(number - 1)[index]!.speed);
      }
    }
    expect(drones(3)[0]!.leadTiles).toBe(0);
    expect(drones(4)[0]!.leadTiles).toBe(1);
    expect(drones(6)).toHaveLength(2);
    expect(drones(7)).toHaveLength(3);
    const patrols = drones(7).filter((drone) => drone.patrol);
    expect(patrols.map((drone) => drone.start.row === drone.patrol!.row).sort()).toEqual([
      false,
      true,
    ]);
    expect(drones(10)[0]!.leadTiles).toBe(2);
    expect(drones(1000).map((drone) => drone.speed)).toEqual(
      drones(11).map((drone) => drone.speed),
    );
  });
});
