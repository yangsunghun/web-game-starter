import { describe, expect, it } from 'vitest';
import {
  buildNavGrid,
  findNextWaypoint,
  hasWalkableLine,
  type NavObstacleRect,
} from '../../src/core/ai/pathfinding';
import { createCoverEntity } from '../../src/core/cover/cover-system';
import { getMapForStage, type BattlefieldConfig } from '../../src/domain/maps';

function buildGridForMap(map: BattlefieldConfig) {
  const obstacles: NavObstacleRect[] = [];
  for (let i = 0; i < map.covers.length; i += 1) {
    const entity = createCoverEntity(i + 1, map.covers[i]!);
    if (entity.stats.blocksMovement) {
      obstacles.push({
        x: entity.x,
        y: entity.y,
        width: entity.width,
        height: entity.height,
        kind: 'solid',
      });
    } else if (entity.kind === 'wire') {
      obstacles.push({
        x: entity.x,
        y: entity.y,
        width: entity.width,
        height: entity.height,
        kind: 'wire',
      });
    }
  }
  if (map.hq) {
    obstacles.push({
      x: map.hq.x,
      y: map.hq.y,
      width: map.hq.width,
      height: map.hq.height,
      kind: 'solid',
    });
  }
  return buildNavGrid(map.width, map.height, obstacles);
}

describe('grid A* pathfinding', () => {
  it('장애물이 없는 직선 경로에서는 A* 없이 목표 좌표를 즉시 반환한다', () => {
    const grid = buildNavGrid(600, 400, []);
    expect(hasWalkableLine(grid, 80, 200, 500, 200)).toBe(true);
    expect(findNextWaypoint(grid, 80, 200, 500, 200)).toEqual({ x: 500, y: 200 });
  });

  it('붉은 신사(ev-shrine) 동쪽 발도병은 중앙 강을 피해 북쪽 또는 남쪽 다리로 우회한다', () => {
    const map = getMapForStage('ev-shrine', 'defense', 'ww2');
    const grid = buildGridForMap(map);

    expect(hasWalkableLine(grid, 1230, 387, 305, 387)).toBe(false);
    const wp = findNextWaypoint(grid, 1230, 387, 305, 387);
    expect(wp).not.toBeNull();
    // Next waypoint must steer north or south toward a bridge instead of straight into the river.
    expect(Math.abs(wp!.y - 387)).toBeGreaterThan(50);

    // Follow waypoints step by step and confirm the enemy reaches the east face of the barricade.
    let x = 1230;
    let y = 387;
    for (let step = 0; step < 40; step += 1) {
      const next = findNextWaypoint(grid, x, y, 305, 387);
      expect(next).not.toBeNull();
      x = next!.x;
      y = next!.y;
      if (Math.hypot(305 - x, 387 - y) < 12) break;
    }
    expect(x).toBeLessThan(400);
  });

  it('WWII 다리 맵(ww2-4 등 강이 있는 맵)에서도 다리 우회 경로를 찾는다', () => {
    const map = getMapForStage('ww2-4', 'stealth', 'ww2');
    const grid = buildGridForMap(map);
    const startX = map.playerSpawn.x;
    const startY = map.playerSpawn.y;
    const hvt = map.waves[0]?.find((e) => e.hvt);
    expect(hvt).toBeDefined();

    const wp = findNextWaypoint(grid, startX, startY, hvt!.x, hvt!.y);
    expect(wp).not.toBeNull();
  });
});
