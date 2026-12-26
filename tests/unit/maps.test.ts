import { describe, expect, it } from 'vitest';
import { getRoleDetectRange } from '../../src/core/ai/awareness';
import { ROLE_STATS } from '../../src/core/ai/squad-ai';
import { STAGES } from '../../src/core/campaign/progression';
import { segmentIntersectsRect } from '../../src/core/combat/damage';
import { COVER_STATS } from '../../src/core/cover/cover-system';
import { getMapForStage, type BattlefieldConfig } from '../../src/data/maps';

function hasClearLos(
  map: BattlefieldConfig,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): boolean {
  for (const c of map.covers) {
    if (!COVER_STATS[c.kind].blocksBullets) continue;
    if (segmentIntersectsRect(x1, y1, x2, y2, c)) return false;
  }
  return true;
}

describe('9 unique stage maps', () => {
  it('모든 9개 스테이지는 고유한 전용 맵, theater, TerrainZone을 가진다', () => {
    const instances = new Set<BattlefieldConfig>();
    const theaters = new Set<string>();
    for (const stage of STAGES) {
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      expect(instances.has(map)).toBe(false);
      instances.add(map);
      expect(theaters.has(map.theater)).toBe(false);
      theaters.add(map.theater);
      expect(map.zones?.length ?? 0).toBeGreaterThan(0);
    }
    expect(instances.size).toBe(9);
    expect(theaters.size).toBe(9);
  });

  it('고정 화면(fixedCamera) 맵 4종은 정확히 960x580 크기이다', () => {
    const fixedIds = ['ww2-2', 'ww2-3', 'mod-3', 'fut-1'] as const;
    for (const id of fixedIds) {
      const stage = STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      expect(map.fixedCamera).toBe(true);
      expect(map.width).toBe(960);
      expect(map.height).toBe(580);
    }
  });

  it('모든 스폰·거점·HQ·증원 좌표는 맵 경계 안에 존재한다', () => {
    for (const stage of STAGES) {
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      const check = (x: number, y: number, label: string) => {
        expect(x, `${stage.id} ${label} x`).toBeGreaterThanOrEqual(0);
        expect(x, `${stage.id} ${label} x`).toBeLessThanOrEqual(map.width);
        expect(y, `${stage.id} ${label} y`).toBeGreaterThanOrEqual(0);
        expect(y, `${stage.id} ${label} y`).toBeLessThanOrEqual(map.height);
      };

      check(map.playerSpawn.x, map.playerSpawn.y, 'playerSpawn');
      for (const a of map.allies) check(a.x, a.y, 'ally');
      for (const w of map.waves) {
        for (const e of w) check(e.x, e.y, 'enemy');
      }
      for (const t of map.enemyTurrets ?? []) check(t.x, t.y, 'enemyTurret');
      if (map.hq) check(map.hq.x, map.hq.y, 'hq');
      if (map.captureZone) check(map.captureZone.x, map.captureZone.y, 'captureZone');
      for (const pt of map.dominationPoints ?? []) check(pt.x, pt.y, `dom-${pt.id}`);
      for (const p of map.allyReinforcePoints ?? []) check(p.x, p.y, 'allyReinforce');
      for (const p of map.enemyReinforcePoints ?? []) check(p.x, p.y, 'enemyReinforce');
    }
  });

  it('잠입 암살(SPEC-OPS) 맵 3종은 시작 시점(프레임 0)에 플레이어를 보는 적·터렛이 없다', () => {
    const stealthIds = ['ww2-2', 'mod-2', 'fut-1'] as const;
    for (const id of stealthIds) {
      const stage = STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      const px = map.playerSpawn.x;
      const py = map.playerSpawn.y;

      for (const enemy of map.waves[0] ?? []) {
        const dist = Math.hypot(enemy.x - px, enemy.y - py);
        const detectRange = getRoleDetectRange(ROLE_STATS[enemy.role].preferredRange);
        const spotted = dist <= detectRange && hasClearLos(map, enemy.x, enemy.y, px, py);
        expect(spotted, `${id} enemy (${enemy.x},${enemy.y}) sees player at spawn`).toBe(false);
      }

      for (const et of map.enemyTurrets ?? []) {
        const dist = Math.hypot(et.x - px, et.y - py);
        const spotted = dist <= et.range && hasClearLos(map, et.x, et.y, px, py);
        expect(spotted, `${id} turret (${et.x},${et.y}) sees player at spawn`).toBe(false);
      }
    }
  });
});
