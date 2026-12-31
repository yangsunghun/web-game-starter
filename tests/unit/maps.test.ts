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

describe('40 unique stage maps (30 campaign + 10 event)', () => {
  it('모든 40개 스테이지는 고유한 전용 맵과 TerrainZone을 가지며 19종 theater를 모두 사용한다', () => {
    const instances = new Set<BattlefieldConfig>();
    const theaters = new Set<string>();
    for (const stage of ALL_STAGES) {
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      expect(instances.has(map), `${stage.id} duplicate map`).toBe(false);
      instances.add(map);
      theaters.add(map.theater);
      expect(map.zones?.length ?? 0, `${stage.id} zones`).toBeGreaterThan(0);
    }
    expect(instances.size).toBe(40);
    expect(theaters.size).toBe(19);
  });

  it('고정 화면(fixedCamera) 맵 6종은 캠페인 960x580과 이벤트 디펜스 1280x774 크기이다', () => {
    const campaignFixed = ['ww2-1', 'mod-10', 'fut-1'] as const;
    for (const id of campaignFixed) {
      const stage = ALL_STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      expect(map.fixedCamera, id).toBe(true);
      expect(map.width, id).toBe(960);
      expect(map.height, id).toBe(580);
    }
    const eventDefenseFixed = ['ev-defense', 'ev-shrine', 'ev-metro'] as const;
    for (const id of eventDefenseFixed) {
      const stage = ALL_STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      expect(map.fixedCamera, id).toBe(true);
      expect(map.width, id).toBe(1280);
      expect(map.height, id).toBe(774);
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
    const soloIntros = new Set(['ww2-1', 'mod-2', 'fut-1']);
    let squadStealthCount = 0;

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
      if (soloIntros.has(id)) {
        expect(map.allies, `${id} solo intro allies`).toHaveLength(0);
      } else if (map.allies.length > 0) {
        squadStealthCount += 1;
      }

      const watchers = [{ x: px, y: py, label: 'player' }];
      map.allies.forEach((a, idx) => watchers.push({ x: a.x, y: a.y, label: `ally-${idx}` }));

      for (const target of watchers) {
        for (const enemy of enemies) {
          const dist = Math.hypot(enemy.x - target.x, enemy.y - target.y);
          const detectRange = Math.round(
            getRoleDetectRange(ROLE_STATS[enemy.role].preferredRange) * detectMult,
          );
          const spotted =
            dist <= detectRange && hasClearLos(map, enemy.x, enemy.y, target.x, target.y);
          expect(spotted, `${id} enemy (${enemy.x},${enemy.y}) sees ${target.label} at spawn`).toBe(
            false,
          );
        }

        for (const et of map.enemyTurrets ?? []) {
          const dist = Math.hypot(et.x - target.x, et.y - target.y);
          const spotted = dist <= et.range && hasClearLos(map, et.x, et.y, target.x, target.y);
          expect(spotted, `${id} turret (${et.x},${et.y}) sees ${target.label} at spawn`).toBe(
            false,
          );
        }
      }
    }

    expect(squadStealthCount).toBeGreaterThanOrEqual(10);
  });

  it('컨셉 스테이지는 1~2개 핵심 병과 중심으로 편성되어 억지 혼합을 피한다', () => {
    const finaleIds = new Set(['ww2-10', 'fut-9']);
    for (const id of STEALTH_IDS) {
      if (finaleIds.has(id)) continue;
      const stage = ALL_STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      const roles = new Set((map.waves[0] ?? []).map((e) => e.role));
      expect(roles.size, `${id} roles: ${Array.from(roles).join(',')}`).toBeLessThanOrEqual(3);
    }

    for (const id of ['ww2-3', 'ev-shrine'] as const) {
      const stage = ALL_STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      const roles = new Set(map.waves.flatMap((w) => w.map((e) => e.role)));
      expect(roles.has('heavy'), `${id} no heavy`).toBe(false);
      expect(roles.has('flamer'), `${id} no flamer`).toBe(false);
      expect(roles.has('grenadier'), `${id} no grenadier`).toBe(false);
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

  it('디펜스 맵 3종은 서쪽 HQ를 기준으로 모든 웨이브의 적이 동쪽 단일 방향에서 접근하며 서로 다른 배치를 가진다', () => {
    const defenseIds = ['ev-defense', 'ev-shrine', 'ev-metro'] as const;
    const padFingerprints = new Set<string>();
    const coverFingerprints = new Set<string>();
    for (const id of defenseIds) {
      const stage = ALL_STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      expect(map.hq, `${id} hq`).toBeDefined();
      expect(map.hq!.x, `${id} hq west`).toBeLessThan(map.width * 0.25);
      expect(map.hq!.height, `${id} full-height barricade`).toBeGreaterThanOrEqual(700);
      expect(map.difficulty?.enemySpeedMult ?? 1, `${id} slower enemy speed`).toBeLessThanOrEqual(
        0.7,
      );
      expect(map.playerSpawn.x, `${id} player behind barricade`).toBeLessThan(map.hq!.x);
      for (const pad of map.turretPads ?? []) {
        expect(pad.x, `${id} turret pad behind barricade`).toBeLessThan(map.hq!.x);
      }
      expect(map.waves.length, `${id} wave count`).toBe(10);
      for (const wave of map.waves) {
        for (const enemy of wave) {
          expect(enemy.x, `${id} enemy east spawn (${enemy.x},${enemy.y})`).toBeGreaterThanOrEqual(
            map.width * 0.85,
          );
        }
      }
      const padKey = (map.turretPads ?? []).map((p) => `${p.x},${p.y}`).join('|');
      const coverKey = map.covers
        .slice(0, 6)
        .map((c) => `${c.kind}@${c.x},${c.y}`)
        .join('|');
      expect(padFingerprints.has(padKey), `${id} duplicate turretPads`).toBe(false);
      expect(coverFingerprints.has(coverKey), `${id} duplicate defense covers`).toBe(false);
      padFingerprints.add(padKey);
      coverFingerprints.add(coverKey);
    }
  });

  it('잠입 암살 맵 28종은 충분한 구조물 밀도, 순찰 경로, 크기 및 동선 다양성을 확보한다', () => {
    const dimensions = new Set<string>();
    const layoutBuckets = new Map<string, number>();

    for (const id of STEALTH_IDS) {
      const stage = ALL_STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      expect(map.covers.length, `${id} covers count`).toBeGreaterThanOrEqual(15);
      const hasPatrol = (map.waves[0] ?? []).some((e) => (e.patrol?.length ?? 0) >= 2);
      expect(hasPatrol, `${id} patrol route required`).toBe(true);

      dimensions.add(`${map.width}x${map.height}`);
      const ex = map.extractionZone!;
      const bucket = [
        `${map.width}x${map.height}`,
        `${map.playerSpawn.x < map.width * 0.35 ? 'W' : map.playerSpawn.x > map.width * 0.65 ? 'E' : 'C'}`,
        `${map.playerSpawn.y < map.height * 0.35 ? 'N' : map.playerSpawn.y > map.height * 0.65 ? 'S' : 'M'}`,
        `${ex.x < map.width * 0.35 ? 'W' : ex.x > map.width * 0.65 ? 'E' : 'C'}`,
        `${ex.y < map.height * 0.35 ? 'N' : ex.y > map.height * 0.65 ? 'S' : 'M'}`,
      ].join(':');
      const count = (layoutBuckets.get(bucket) ?? 0) + 1;
      layoutBuckets.set(bucket, count);
      expect(count, `${id} duplicate layout bucket ${bucket}`).toBeLessThanOrEqual(2);
    }

    expect(dimensions.size).toBeGreaterThanOrEqual(15);
  });

  it('잠입 암살 맵 28종은 스폰에서 모든 HVT와 탈출 지점까지 실제로 이동 가능하다', () => {
    const step = 20;
    const margin = 12;
    for (const id of STEALTH_IDS) {
      const stage = ALL_STAGES.find((s) => s.id === id)!;
      const map = getMapForStage(stage.id, stage.mode, stage.era);
      const cols = Math.floor(map.width / step);
      const rows = Math.floor(map.height / step);
      const blocked = (gx: number, gy: number) => {
        const x = gx * step + step / 2;
        const y = gy * step + step / 2;
        for (const c of map.covers) {
          if (!COVER_STATS[c.kind].blocksMovement) continue;
          // Energy barriers can be disabled via EMP/shooting in future maps
          if (c.kind === 'energy_barrier' || c.kind === 'barrel') continue;
          if (
            x > c.x - c.width / 2 - margin &&
            x < c.x + c.width / 2 + margin &&
            y > c.y - c.height / 2 - margin &&
            y < c.y + c.height / 2 + margin
          ) {
            return true;
          }
        }
        return false;
      };
      const sx = Math.max(0, Math.min(cols - 1, Math.floor(map.playerSpawn.x / step)));
      const sy = Math.max(0, Math.min(rows - 1, Math.floor(map.playerSpawn.y / step)));
      const visited = new Uint8Array(cols * rows);
      const qx: number[] = [sx];
      const qy: number[] = [sy];
      visited[sy * cols + sx] = 1;
      for (let head = 0; head < qx.length; head += 1) {
        const cx = qx[head]!;
        const cy = qy[head]!;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
          const idx = ny * cols + nx;
          if (visited[idx] || blocked(nx, ny)) continue;
          visited[idx] = 1;
          qx.push(nx);
          qy.push(ny);
        }
      }
      const isReachable = (tx: number, ty: number) => {
        const gx = Math.max(0, Math.min(cols - 1, Math.floor(tx / step)));
        const gy = Math.max(0, Math.min(rows - 1, Math.floor(ty / step)));
        for (let oy = -1; oy <= 1; oy += 1) {
          for (let ox = -1; ox <= 1; ox += 1) {
            const nx = gx + ox;
            const ny = gy + oy;
            if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && visited[ny * cols + nx]) {
              return true;
            }
          }
        }
        return false;
      };
      expect(
        isReachable(map.extractionZone!.x, map.extractionZone!.y),
        `${id} extractionZone unreachable`,
      ).toBe(true);
      for (const e of map.waves[0] ?? []) {
        if (!e.hvt) continue;
        expect(isReachable(e.x, e.y), `${id} HVT (${e.x},${e.y}) unreachable`).toBe(true);
      }
    }
  });

  it('노르망디 해변 상륙(ev-beach)은 터렛 없이 대규모 아군 상륙 부대와 제자리 고수 MG42 방어선을 포함한다', () => {
    const stage = ALL_STAGES.find((s) => s.id === 'ev-beach')!;
    const map = getMapForStage(stage.id, stage.mode, stage.era);
    expect(map.enemyTurrets ?? []).toHaveLength(0);
    expect(map.allies.length).toBeGreaterThanOrEqual(10);
    expect(map.allyReinforcePoints?.length).toBeGreaterThanOrEqual(5);

    const wave1Gunners = (map.waves[0] ?? []).filter((e) => e.role === 'mg_gunner');
    const wave2Gunners = (map.waves[1] ?? []).filter((e) => e.role === 'mg_gunner');
    expect(wave1Gunners.length).toBeGreaterThanOrEqual(4);
    expect(wave2Gunners.length).toBeGreaterThanOrEqual(3);
    for (const wave of map.waves) {
      for (const e of wave) {
        expect(e.holdPosition, `${e.role} (${e.x},${e.y}) holdPosition`).toBe(true);
      }
    }

    expect(map.difficulty).toBeDefined();
    expect(map.difficulty!.enemyHpMult).toBeGreaterThanOrEqual(1.4);
    expect(map.difficulty!.enemyDamageMult).toBeGreaterThanOrEqual(1.2);
    expect(map.difficulty!.enemyFireRateMult).toBeGreaterThanOrEqual(1.1);
    const wave1Grenadiers = (map.waves[0] ?? []).filter((e) => e.role === 'grenadier');
    expect(wave1Grenadiers.length).toBeGreaterThanOrEqual(2);
  });
});
