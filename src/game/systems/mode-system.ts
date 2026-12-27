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

export function updateModeState(
  world: BattleWorldState,
  ctx: BattleSystemContext,
  dtMs: number,
): void {
  if (world.startConfig.mode === 'stealth') {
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

  const enemiesLeft = countAlive(world, 'enemy');
  const totalWaves = world.mapConfig.waves.length;

  if (enemiesLeft > 0) return;

  if (world.waveIndex + 1 < totalWaves) {
    if (world.waveTransitionTimerMs <= 0) {
      world.waveTransitionTimerMs = 1600;
      if (world.startConfig.mode === 'defense') {
        world.economy = {
          ...world.economy,
          gold: world.economy.gold + WAVE_CLEAR_BONUS_GOLD,
        };
        world.waveBanner = `WAVE ${world.waveIndex + 1} 방어 성공! +${WAVE_CLEAR_BONUS_GOLD} 골드`;
      } else {
        world.waveBanner = `WAVE ${world.waveIndex + 1} 클리어, 적 증원 접근 중!`;
      }
      world.waveBannerTimerMs = 1600;
      ctx.onAnnounce(world.waveBanner);
      ctx.emitHud();
    } else {
      world.waveTransitionTimerMs -= dtMs;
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

  if (world.startConfig.mode === 'defense') {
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
    world.waveBanner = '적 전멸! 동쪽 지휘 거점을 점령하세요';
    world.waveBannerTimerMs = 3600;
    ctx.onAnnounce('적 전멸! 동쪽 지휘 거점으로 이동해 점령하세요.');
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

  const res = stepCaptureZone(world.captureProgress, alliesInside, enemiesInside, dtMs);
  world.captureProgress = res.progress;
  world.captureContested = res.contested;
  if (res.captured) {
    world.score += 300;
    finishBattle(world, ctx, true);
  }
}
