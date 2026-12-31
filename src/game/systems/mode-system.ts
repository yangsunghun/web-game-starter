import type { UnitRole } from '../../core/ai/squad-ai';
import { WAVE_CLEAR_BONUS_GOLD } from '../../core/modes/defense-economy';
import {
  isInsideExtractionZone,
  stepCaptureZone,
  stepDominationState,
} from '../../core/modes/mode-engine';
import {
  countAlive,
  countAliveHvts,
  type BattleSystemContext,
  type BattleWorldState,
} from '../world-state';
import { spawnUnit, spawnWave } from './unit-system';

export function finishBattle(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  victory: boolean,
): void {
  if (world.ended) return;
  world.ended = true;
  world.fireHeld = false;
  for (const unit of world.units) {
    if (unit.alive) unit.body.setVelocity(0, 0);
  }
  if (victory) {
    world.score += countAlive(world, 'ally') * 150;
    if (world.startConfig.mode === 'defense') {
      world.score += Math.round(world.hqHp);
    }
    ctx.sound.playVictory();
    ctx.onVictory();
  } else {
    ctx.sound.playDefeat();
    ctx.onDefeat();
  }
}

function stepAllyReinforcements(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  dtMs: number,
): void {
  const mapAllies = world.mapConfig.allies;
  if (mapAllies.length === 0) return;
  const nonPlayerAllies = countAlive(world, 'ally') - (world.playerUnit?.alive ? 1 : 0);

  let targetCount = 0;
  let intervalMs = 0;
  let spawnMax = 1;
  if (world.startConfig.mode === 'assault') {
    if (world.mapConfig.theater === 'beach') {
      targetCount = 10;
      intervalMs = 4500;
      spawnMax = 2;
    } else {
      targetCount = Math.max(4, mapAllies.length);
      intervalMs = 6000;
      spawnMax = 2;
    }
  } else if (world.startConfig.mode === 'stealth') {
    targetCount = mapAllies.length;
    intervalMs = 10000;
  } else if (world.startConfig.mode === 'defense') {
    targetCount = 2;
    intervalMs = 12000;
  } else {
    return;
  }

  if (nonPlayerAllies >= targetCount) return;
  world.allyReinforceTimerMs -= dtMs;
  if (world.allyReinforceTimerMs > 0) return;

  world.allyReinforceTimerMs = intervalMs;
  const deficit = targetCount - nonPlayerAllies;
  const count = Math.min(spawnMax, deficit);
  const points =
    world.mapConfig.allyReinforcePoints && world.mapConfig.allyReinforcePoints.length > 0
      ? world.mapConfig.allyReinforcePoints
      : mapAllies;

  for (let i = 0; i < count; i += 1) {
    const pt = points[Math.floor(Math.random() * points.length)]!;
    const role: UnitRole = Math.random() > 0.45 ? 'rifleman' : 'assault';
    spawnUnit(world, ctx, 'ally', role, pt.x, pt.y, false);
  }
  ctx.onAnnounce('아군 증원 병력이 전장에 합류했습니다.');
  ctx.emitHud();
}

export function updateModeState(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  dtMs: number,
): void {
  if (world.startConfig.mode === 'stealth') {
    stepAllyReinforcements(world, ctx, dtMs);
    const hvtLeft = countAliveHvts(world);
    if (hvtLeft === 0) {
      const exfil = world.mapConfig.extractionZone;
      if (!exfil) {
        if (world.alertCount === 0) world.score += 600; // Ghost bonus!
        finishBattle(world, ctx, true);
        return;
      }
      if (!world.extractionActive) {
        world.extractionActive = true;
        world.waveBanner = '표적 제거 완료! 탈출 지점(EXFIL)으로 이동하세요';
        world.waveBannerTimerMs = 4200;
        ctx.sound.playAmbush();
        ctx.onAnnounce(world.waveBanner);
        ctx.emitHud();
      }
      if (
        world.playerUnit?.alive &&
        isInsideExtractionZone(world.playerUnit.zone.x, world.playerUnit.zone.y, exfil)
      ) {
        if (world.alertCount === 0) world.score += 600; // Ghost bonus!
        world.score += 200; // Exfil bonus!
        finishBattle(world, ctx, true);
      }
    }
    return;
  }

  if (world.dominationState) {
    const occupancy = world.dominationState.points.map((pt) => {
      let allies = 0;
      let enemies = 0;
      for (const u of world.units) {
        if (!u.alive) continue;
        if (Math.hypot(u.zone.x - pt.x, u.zone.y - pt.y) <= pt.radius) {
          if (u.team === 'ally') allies += 1;
          else enemies += 1;
        }
      }
      return { allies, enemies };
    });
    const step = stepDominationState(world.dominationState, occupancy, dtMs);
    world.dominationState = step.next;

    // Reinforce both sides continuously
    world.allyReinforceTimerMs -= dtMs;
    if (world.allyReinforceTimerMs <= 0) {
      world.allyReinforceTimerMs = 7000;
      if (countAlive(world, 'ally') < 5) {
        const pts = world.mapConfig.allyReinforcePoints;
        const sp =
          pts && pts.length > 0
            ? pts[Math.floor(Math.random() * pts.length)]!
            : {
                x: 150,
                y: 80 + Math.random() * Math.max(120, world.mapConfig.height - 160),
              };
        spawnUnit(
          world,
          ctx,
          'ally',
          Math.random() > 0.5 ? 'assault' : 'rifleman',
          sp.x,
          sp.y,
          false,
        );
      }
    }
    world.enemyReinforceTimerMs -= dtMs;
    if (world.enemyReinforceTimerMs <= 0) {
      world.enemyReinforceTimerMs = 6500;
      if (countAlive(world, 'enemy') < 6) {
        const pts = world.mapConfig.enemyReinforcePoints;
        const sp =
          pts && pts.length > 0
            ? pts[Math.floor(Math.random() * pts.length)]!
            : {
                x: world.mapConfig.width - 140,
                y: 80 + Math.random() * Math.max(120, world.mapConfig.height - 160),
              };
        const r = Math.random();
        const role: UnitRole = r > 0.85 ? 'heavy' : r > 0.65 ? 'sniper' : 'assault';
        spawnUnit(world, ctx, 'enemy', role, sp.x, sp.y, false);
      }
    }

    if (step.winner === 'ally') {
      world.score += 400;
      finishBattle(world, ctx, true);
    } else if (step.winner === 'enemy') {
      finishBattle(world, ctx, false);
    }
    return;
  }

  stepAllyReinforcements(world, ctx, dtMs);

  const enemiesLeft = countAlive(world, 'enemy');
  const totalWaves = world.mapConfig.waves.length;

  if (enemiesLeft > 0) return;

  if (world.waveIndex + 1 < totalWaves) {
    if (world.waveTransitionTimerMs <= 0) {
      if (world.startConfig.mode === 'defense') {
        world.waveTransitionTimerMs = 8000;
        world.economy = {
          ...world.economy,
          gold: world.economy.gold + WAVE_CLEAR_BONUS_GOLD,
        };
        const secs = Math.ceil(world.waveTransitionTimerMs / 1000);
        world.waveBanner = `WAVE ${world.waveIndex + 1} 방어 성공! +${WAVE_CLEAR_BONUS_GOLD}G | 정비 시간 ${secs}초 (총기 줍기 / 보급)`;
        world.waveBannerTimerMs = 1200;
      } else if (world.startConfig.mode === 'survival') {
        world.waveTransitionTimerMs = 4500;
        const secs = Math.ceil(world.waveTransitionTimerMs / 1000);
        world.waveBanner = `WAVE ${world.waveIndex + 1} 생존! 다음 감염 무리까지 ${secs}초`;
        world.waveBannerTimerMs = 1200;
      } else {
        world.waveTransitionTimerMs = 1600;
        world.waveBanner = `WAVE ${world.waveIndex + 1} 클리어, 적 증원 접근 중!`;
        world.waveBannerTimerMs = 1600;
      }
      ctx.onAnnounce(world.waveBanner);
      ctx.emitHud();
    } else {
      const prevSec = Math.ceil(world.waveTransitionTimerMs / 1000);
      world.waveTransitionTimerMs -= dtMs;
      if (world.startConfig.mode === 'defense' && world.waveTransitionTimerMs > 0) {
        const nextSec = Math.ceil(world.waveTransitionTimerMs / 1000);
        world.waveBannerTimerMs = Math.max(world.waveBannerTimerMs, 900);
        if (nextSec !== prevSec) {
          world.waveBanner = `WAVE ${world.waveIndex + 1} 방어 성공! +${WAVE_CLEAR_BONUS_GOLD}G | 정비 시간 ${nextSec}초 (총기 줍기 / 보급)`;
          if (nextSec >= 1 && nextSec <= 3) {
            ctx.sound.playCountdownTick(nextSec);
          }
          ctx.emitHud();
        }
      }
      if (world.waveTransitionTimerMs <= 0) {
        world.waveIndex += 1;
        spawnWave(world, ctx, world.waveIndex);
        world.grenadesLeft = Math.min(world.throwableSpec.maxCount, world.grenadesLeft + 1);
        if (world.playerUnit && world.playerUnit.alive) {
          world.playerUnit.hp = Math.min(world.playerUnit.maxHp, world.playerUnit.hp + 25);
        }
        world.waveBanner = `WAVE ${world.waveIndex + 1} / ${totalWaves}: 교전 개시`;
        world.waveBannerTimerMs = 2400;
        ctx.onAnnounce(`웨이브 ${world.waveIndex + 1} 시작.`);
        ctx.emitHud();
      }
    }
    return;
  }

  if (world.startConfig.mode === 'defense' || world.startConfig.mode === 'survival') {
    finishBattle(world, ctx, true);
    return;
  }

  const cz = world.mapConfig.captureZone;
  if (!cz) {
    finishBattle(world, ctx, true);
    return;
  }

  if (!world.captureActive) {
    world.captureActive = true;
    world.waveBanner = '적 전멸! 지휘 거점을 점령하세요';
    world.waveBannerTimerMs = 3600;
    ctx.onAnnounce('적 전멸! 지휘 거점으로 이동해 점령하세요.');
    ctx.emitHud();
  }

  let alliesInside = 0;
  let enemiesInside = 0;
  for (const unit of world.units) {
    if (!unit.alive) continue;
    if (Math.hypot(unit.zone.x - cz.x, unit.zone.y - cz.y) <= cz.radius) {
      if (unit.team === 'ally') alliesInside += 1;
      else enemiesInside += 1;
    }
  }

  const playerInside = Boolean(
    world.playerUnit?.alive &&
    Math.hypot(world.playerUnit.zone.x - cz.x, world.playerUnit.zone.y - cz.y) <= cz.radius,
  );
  const res = stepCaptureZone(
    world.captureProgress,
    playerInside ? alliesInside : 0,
    enemiesInside,
    dtMs,
  );
  world.captureProgress = res.progress;
  world.captureContested = res.contested;
  if (res.captured) {
    world.score += 300;
    finishBattle(world, ctx, true);
  }
}
