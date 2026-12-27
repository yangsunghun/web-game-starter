import { describe, expect, it } from 'vitest';
import { getRoleDetectRange } from '../../src/core/ai/awareness';
import { ROLE_STATS } from '../../src/core/ai/squad-ai';
import { ALL_STAGES } from '../../src/core/campaign/progression';
import { hasLineOfSight } from '../../src/core/combat/los';
import { COVER_STATS } from '../../src/core/cover/cover-system';
import { getMapForStage, type BattlefieldConfig } from '../../src/domain/maps';

function hasClearLos(
  map: BattlefieldConfig,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): boolean {
  return hasLineOfSight(
    map.covers.map((c) => ({
      x: c.x,
      y: c.y,
      width: c.width,
      height: c.height,
      blocksBullets: COVER_STATS[c.kind].blocksBullets,
    })),
    x1,
    y1,
    x2,
    y2,
  );
}

function overlapsBlockingCover(
  map: BattlefieldConfig,
  x: number,
  y: number,
  margin: number,
): string | null {
  for (const c of map.covers) {
    if (!COVER_STATS[c.kind].blocksMovement) continue;
    const hw = c.width / 2 + margin;
    const hh = c.height / 2 + margin;
    if (x > c.x - hw && x < c.x + hw && y > c.y - hh && y < c.y + hh) {
      return `${c.kind}@(${c.x},${c.y},${c.width}x${c.height})`;
    }
  }
  return null;
}

const STEALTH_IDS = [
  'ww2-1',
  'ww2-2',
  'ww2-3',
  'ww2-4',
  'ww2-5',
  'ww2-6',
  'ww2-7',
  'ww2-8',
  'ww2-9',
  'ww2-10',
  'mod-1',
  'mod-2',
  'mod-3',
  'mod-4',
  'mod-5',
  'mod-6',
  'mod-7',
  'mod-8',
  'mod-9',
  'fut-1',
  'fut-2',
  'fut-3',
  'fut-4',
  'fut-5',
  'fut-6',
  'fut-7',
  'fut-8',
  'fut-9',
] as const;

describe('36 unique stage maps (30 campaign + 6 event)', () => {
  it('모든 36개 스테이지는 고유한 전용 맵과 TerrainZone을 가지며 19종 theater를 모두 사용한다', () => {
    const instances = new Set<BattlefieldConfig>();
    const theaters = new Set<string>();
    for (const stage of ALL_STAGES) {
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      expect(instances.has(map), `${stage.id} duplicate map`).toBe(false);
      instances.add(map);
      theaters.add(map.theater);
      expect(map.zones?.length ?? 0, `${stage.id} zones`).toBeGreaterThan(0);
    }
    expect(instances.size).toBe(36);
    expect(theaters.size).toBe(19);
  });

  it('고정 화면(fixedCamera) 맵 6종은 정확히 960x580 크기이다', () => {
    const fixedIds = ['ww2-1', 'ev-defense', 'ev-shrine', 'ev-metro', 'mod-10', 'fut-1'] as const;
    for (const id of fixedIds) {
      const stage = ALL_STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      expect(map.fixedCamera, id).toBe(true);
      expect(map.width, id).toBe(960);
      expect(map.height, id).toBe(580);
    }
  });

  it('모든 스폰, 탈출 지점, 거점, HQ, 증원 좌표는 맵 경계 안에 존재한다', () => {
    for (const stage of ALL_STAGES) {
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
      if (map.extractionZone) check(map.extractionZone.x, map.extractionZone.y, 'extractionZone');
      for (const pt of map.dominationPoints ?? []) check(pt.x, pt.y, `dom-${pt.id}`);
      for (const p of map.allyReinforcePoints ?? []) check(p.x, p.y, 'allyReinforce');
      for (const p of map.enemyReinforcePoints ?? []) check(p.x, p.y, 'enemyReinforce');
    }
  });

  it('모든 맵의 스폰, 탈출 지점, 순찰 웨이포인트, 터렛은 이동 차단 구조물과 겹치지 않는다', () => {
    for (const stage of ALL_STAGES) {
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      expect(
        overlapsBlockingCover(map, map.playerSpawn.x, map.playerSpawn.y, 16),
        `${stage.id} playerSpawn (${map.playerSpawn.x},${map.playerSpawn.y})`,
      ).toBeNull();

      if (map.extractionZone) {
        expect(
          overlapsBlockingCover(map, map.extractionZone.x, map.extractionZone.y, 16),
          `${stage.id} extractionZone (${map.extractionZone.x},${map.extractionZone.y})`,
        ).toBeNull();
      }

      for (const a of map.allies) {
        expect(
          overlapsBlockingCover(map, a.x, a.y, 16),
          `${stage.id} ally (${a.x},${a.y})`,
        ).toBeNull();
      }
      for (const w of map.waves) {
        for (const e of w) {
          expect(
            overlapsBlockingCover(map, e.x, e.y, 16),
            `${stage.id} enemy (${e.x},${e.y})`,
          ).toBeNull();
          for (const pt of e.patrol ?? []) {
            expect(
              overlapsBlockingCover(map, pt.x, pt.y, 14),
              `${stage.id} patrol (${pt.x},${pt.y})`,
            ).toBeNull();
          }
        }
      }
      for (const t of map.enemyTurrets ?? []) {
        expect(
          overlapsBlockingCover(map, t.x, t.y, 16),
          `${stage.id} turret (${t.x},${t.y})`,
        ).toBeNull();
      }
    }
  });

  it('잠입 암살(SPEC-OPS) 맵 28종은 탈출 지점(extractionZone), HVT 2명 이상, 프레임 0 LOS 차단을 보장한다', () => {
    for (const id of STEALTH_IDS) {
      const stage = ALL_STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      const px = map.playerSpawn.x;
      const py = map.playerSpawn.y;
      const enemies = map.waves[0] ?? [];
      const hvtCount = enemies.filter((e) => e.hvt).length;
      const detectMult = map.difficulty?.enemyDetectMult ?? 1;
      expect(map.extractionZone, `${id} extractionZone defined`).toBeDefined();
      expect(hvtCount, `${id} HVT count`).toBeGreaterThanOrEqual(2);
      expect(map.allies, `${id} solo allies`).toHaveLength(0);

      for (const enemy of enemies) {
        const dist = Math.hypot(enemy.x - px, enemy.y - py);
        const detectRange = Math.round(
          getRoleDetectRange(ROLE_STATS[enemy.role].preferredRange) * detectMult,
        );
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

  it('잠입 암살 맵 28종은 스폰 구역 다양성(최소 5곳 이상)을 가진다', () => {
    const regions = new Set<string>();
    for (const id of STEALTH_IDS) {
      const stage = ALL_STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      const rx = map.playerSpawn.x / map.width;
      const ry = map.playerSpawn.y / map.height;
      const col = rx < 0.33 ? 'W' : rx > 0.67 ? 'E' : 'C';
      const row = ry < 0.33 ? 'N' : ry > 0.67 ? 'S' : 'M';
      regions.add(`${row}${col}`);
    }
    expect(regions.size).toBeGreaterThanOrEqual(5);
  });

  it('잠입 암살 스테이지 28종은 진행 순서대로 난이도(위협 지수, 티어)가 상승한다', () => {
    let prevThreat = 0;
    let prevTier = 0;
    for (const id of STEALTH_IDS) {
      const stage = ALL_STAGES.find((s) => s.id === id)!;
      const diff = getMapForStage(stage.id, stage.mode, stage.era).difficulty;
      expect(diff, `${id} difficulty defined`).toBeDefined();
      const threat = diff!.enemyHpMult * diff!.enemyDamageMult * diff!.enemyFireRateMult;
      expect(threat, `${id} threat > prev`).toBeGreaterThan(prevThreat);
      expect(diff!.tier, `${id} tier >= prev`).toBeGreaterThanOrEqual(prevTier);
      prevThreat = threat;
      prevTier = diff!.tier;
    }
    expect(prevTier).toBe(5);
  });

  it('디펜스 맵 3종은 서쪽 HQ를 기준으로 모든 웨이브의 적이 동쪽 단일 방향에서 접근한다', () => {
    const defenseIds = ['ev-defense', 'ev-shrine', 'ev-metro'] as const;
    for (const id of defenseIds) {
      const stage = ALL_STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      expect(map.hq, `${id} hq`).toBeDefined();
      expect(map.hq!.x, `${id} hq west`).toBeLessThan(map.width * 0.25);
      expect(map.waves.length, `${id} wave count`).toBe(5);
      for (const wave of map.waves) {
        for (const enemy of wave) {
          expect(enemy.x, `${id} enemy east spawn (${enemy.x},${enemy.y})`).toBeGreaterThanOrEqual(
            map.width * 0.85,
          );
        }
      }
    }
  });
});
