import type Phaser from 'phaser';
import type { DominationState } from '../../core/modes/mode-engine';
import type { EraTheme } from '../../domain/eras';
import type { BattlefieldConfig } from '../../domain/maps';
import type { EraId, GameModeId } from '../../domain/types';
import type { EnemyTurretActor, TurretActor, UnitActor } from '../types';

export type ObjectivesRenderInput = {
  mapConfig: BattlefieldConfig;
  theme: EraTheme;
  mode: GameModeId;
  captureActive: boolean;
  captureContested: boolean;
  captureProgress: number;
  extractionActive: boolean;
  dominationState: DominationState | null;
  hqHp: number;
  hqMaxHp: number;
  hqHitFlashMs: number;
  turrets: readonly TurretActor[];
  enemyTurrets: readonly EnemyTurretActor[];
  units: readonly UnitActor[];
  playerUnit: UnitActor | undefined;
  meleeTarget: UnitActor | null;
  meleeCooldownMs: number;
  timeNowMs: number;
};

export function renderObjectives(
  g: Phaser.GameObjects.Graphics,
  input: ObjectivesRenderInput,
): void {
  g.clear();
  const { mapConfig } = input;

  if (mapConfig.captureZone) {
    const cz = mapConfig.captureZone;
    const baseColor = input.captureContested ? 0xffb347 : input.captureActive ? 0x62f2ff : 0x7a969e;
    g.fillStyle(baseColor, input.captureActive ? 0.14 : 0.06);
    g.fillCircle(cz.x, cz.y, cz.radius);
    g.lineStyle(3, baseColor, input.captureActive ? 0.85 : 0.42);
    g.strokeCircle(cz.x, cz.y, cz.radius);

    g.lineStyle(3, 0xeef3ee, 0.9);
    g.lineBetween(cz.x, cz.y + 18, cz.x, cz.y - 26);
    g.fillStyle(input.captureProgress >= 1 ? 0x72df96 : baseColor, 0.92);
    g.fillTriangle(cz.x, cz.y - 26, cz.x + 24, cz.y - 17, cz.x, cz.y - 8);

    if (input.captureProgress > 0) {
      g.lineStyle(6, input.captureContested ? 0xffb347 : 0x72df96, 0.95);
      g.beginPath();
      g.arc(
        cz.x,
        cz.y,
        cz.radius + 7,
        -Math.PI / 2,
        -Math.PI / 2 + input.captureProgress * Math.PI * 2,
      );
      g.strokePath();
    }
  }

  if (mapConfig.extractionZone) {
    const ez = mapConfig.extractionZone;
    const pulse = 0.5 + 0.5 * Math.sin(input.timeNowMs * 0.009);
    const active = input.extractionActive;
    g.fillStyle(active ? 0x5cff9a : 0x4b9968, active ? 0.14 + pulse * 0.1 : 0.06);
    g.fillCircle(ez.x, ez.y, ez.radius);
    g.lineStyle(active ? 3.5 : 2.2, active ? 0x5cff9a : 0x4b9968, active ? 0.95 : 0.42);
    g.strokeCircle(ez.x, ez.y, ez.radius);
    if (active) {
      g.lineStyle(2.2, 0x9effc2, 0.75 * (1 - pulse * 0.4));
      g.strokeCircle(ez.x, ez.y, Math.max(12, ez.radius * (0.35 + pulse * 0.55)));
      if (input.playerUnit?.alive) {
        const px = input.playerUnit.zone.x;
        const py = input.playerUnit.zone.y;
        const dist = Math.hypot(ez.x - px, ez.y - py);
        if (dist > ez.radius + 36) {
          const ang = Math.atan2(ez.y - py, ez.x - px);
          const ax = px + Math.cos(ang) * (input.playerUnit.radius + 26);
          const ay = py + Math.sin(ang) * (input.playerUnit.radius + 26);
          const tx = ax + Math.cos(ang) * 12;
          const ty = ay + Math.sin(ang) * 12;
          const lx = ax + Math.cos(ang + 2.4) * 9;
          const ly = ay + Math.sin(ang + 2.4) * 9;
          const rx = ax + Math.cos(ang - 2.4) * 9;
          const ry = ay + Math.sin(ang - 2.4) * 9;
          g.fillStyle(0x5cff9a, 0.95);
          g.fillTriangle(tx, ty, lx, ly, rx, ry);
        }
      }
    }
  }

  if (input.dominationState) {
    for (const pt of input.dominationState.points) {
      const color = pt.contested
        ? 0xffb347
        : pt.owner === 'ally'
          ? 0x72df96
          : pt.owner === 'enemy'
            ? 0xff6255
            : 0xbac4c7;
      g.fillStyle(color, pt.owner === 'neutral' ? 0.09 : 0.18);
      g.fillCircle(pt.x, pt.y, pt.radius);
      g.lineStyle(3, color, 0.82);
      g.strokeCircle(pt.x, pt.y, pt.radius);

      const absCtrl = Math.abs(pt.control);
      if (absCtrl > 0.02) {
        g.lineStyle(6, pt.control >= 0 ? 0x72df96 : 0xff6255, 0.95);
        g.beginPath();
        g.arc(pt.x, pt.y, pt.radius + 6, -Math.PI / 2, -Math.PI / 2 + absCtrl * Math.PI * 2);
        g.strokePath();
      }
    }
  }

  if (mapConfig.hq) {
    const hq = mapConfig.hq;
    const left = hq.x - hq.width / 2;
    const top = hq.y - hq.height / 2;
    const ratio = input.hqMaxHp > 0 ? Math.max(0, input.hqHp / input.hqMaxHp) : 0;

    if (input.mode === 'defense' && hq.height > hq.width * 2) {
      // Barricade body is rendered by high-res Canvas2D sprite; draw HP gauge & low-HP warning pulse
      if (ratio <= 0.35) {
        const pulse = 0.5 + 0.5 * Math.sin(input.timeNowMs * 0.012);
        g.lineStyle(3, 0xff4e42, 0.25 + pulse * 0.5);
        g.strokeRect(left - 2, top + 2, hq.width + 4, hq.height - 4);
      }
      const bw = 112;
      const bh = 9;
      const bx = hq.x - bw / 2;
      const by = 32;
      g.fillStyle(0x0d120e, 0.88);
      g.fillRoundedRect(bx - 2, by - 2, bw + 4, bh + 4, 3);
      g.fillStyle(ratio > 0.55 ? 0x72df96 : ratio > 0.3 ? 0xf2b94b : 0xff5a4a, 1);
      g.fillRoundedRect(bx, by, Math.max(0, bw * ratio), bh, 2);
      g.lineStyle(1.2, 0xe8d9b5, 0.45);
      g.strokeRoundedRect(bx - 2, by - 2, bw + 4, bh + 4, 3);
    } else {
      // Soft multi-layer ambient shadow
      g.fillStyle(0x060805, 0.28);
      g.fillRoundedRect(left + 4, top + 6, hq.width + 6, hq.height + 6, 10);
      g.fillStyle(0x060805, 0.36);
      g.fillRoundedRect(left + 6, top + 7, hq.width, hq.height, 8);
      // Reinforced concrete roof slab with dark side rim
      g.fillStyle(0x283226, 1);
      g.fillRoundedRect(left, top + 4, hq.width, hq.height, 8);
      g.fillStyle(input.hqHitFlashMs > 0 ? 0xffffff : 0x566452, 1);
      g.fillRoundedRect(left, top, hq.width, hq.height, 8);
      g.fillStyle(0x6e7d69, 0.55);
      g.fillRoundedRect(left + 4, top + 4, hq.width - 8, 18, 5);
      g.lineStyle(2.4, 0x1d241b, 0.9);
      g.strokeRoundedRect(left, top, hq.width, hq.height, 8);
      g.lineStyle(1.4, 0x9aa894, 0.42);
      g.strokeRoundedRect(left + 5, top + 5, hq.width - 10, hq.height - 10, 5);
      // Recessed command emblem pad
      g.fillStyle(0x1f261d, 0.92);
      g.fillCircle(hq.x, hq.y, 21);
      g.fillStyle(input.theme.accentColor, 0.92);
      g.fillCircle(hq.x, hq.y, 16);
      g.fillStyle(0x1b221a, 1);
      g.fillRect(hq.x - 9, hq.y - 3, 18, 6);
      g.fillRect(hq.x - 3, hq.y - 9, 6, 18);

      const bw = hq.width;
      const bh = 8;
      const bx = left;
      const by = top - 14;
      g.fillStyle(0x111512, 0.85);
      g.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      g.fillStyle(ratio > 0.35 ? 0x72df96 : 0xff6255, 1);
      g.fillRect(bx, by, bw * ratio, bh);
    }
  }

  for (let i = 0; i < (mapConfig.turretPads?.length ?? 0); i += 1) {
    const pad = mapConfig.turretPads![i]!;
    g.fillStyle(0x0a0d0a, 0.42);
    g.fillCircle(pad.x + 2, pad.y + 3, 21);
    g.fillStyle(0x2a332d, 0.9);
    g.fillCircle(pad.x, pad.y, 20);
    g.lineStyle(2, 0x62f2ff, 0.45);
    g.strokeCircle(pad.x, pad.y, 19);
    g.lineStyle(1, 0x62f2ff, 0.25);
    g.strokeCircle(pad.x, pad.y, 11);
  }

  for (const turret of input.turrets) {
    g.fillStyle(0x070a08, 0.42);
    g.fillCircle(turret.x + 3, turret.y + 4, 17);
    g.fillStyle(0x283840, 1);
    g.fillCircle(turret.x, turret.y, 16);
    g.fillStyle(0x465d68, 1);
    g.fillCircle(turret.x - 1, turret.y - 1, 12.5);
    g.lineStyle(1.8, 0x62f2ff, 0.85);
    g.strokeCircle(turret.x, turret.y, 16);
    const cos = Math.cos(turret.angle);
    const sin = Math.sin(turret.angle);
    const px = -sin * 4;
    const py = cos * 4;
    g.lineStyle(4.5, 0x1a2429, 0.95);
    g.lineBetween(turret.x + px, turret.y + py, turret.x + px + cos * 23, turret.y + py + sin * 23);
    g.lineBetween(turret.x - px, turret.y - py, turret.x - px + cos * 23, turret.y - py + sin * 23);
    g.lineStyle(2.5, turret.flashMs > 0 ? 0xffffff : 0xc6f0ff, 1);
    g.lineBetween(turret.x + px, turret.y + py, turret.x + px + cos * 22, turret.y + py + sin * 22);
    g.lineBetween(turret.x - px, turret.y - py, turret.x - px + cos * 22, turret.y - py + sin * 22);
    g.fillStyle(0x62f2ff, 0.98);
    g.fillCircle(turret.x, turret.y, 5.2);
    g.fillStyle(0xd9ffff, 0.95);
    g.fillCircle(turret.x - 1, turret.y - 1, 2.2);
  }

  for (const unit of input.units) {
    if (!unit.alive || unit.team !== 'enemy') continue;

    if (unit.hvt) {
      const pulse = 0.5 + 0.5 * Math.sin(input.timeNowMs * 0.008);
      const hr = unit.radius + 9 + pulse * 3;
      g.lineStyle(2.4, 0xffd24d, 0.78 + pulse * 0.22);
      g.strokeCircle(unit.zone.x, unit.zone.y, hr);
      g.fillStyle(0xffd24d, 1);
      g.fillTriangle(
        unit.zone.x,
        unit.zone.y - hr - 8,
        unit.zone.x - 5,
        unit.zone.y - hr - 15,
        unit.zone.x + 5,
        unit.zone.y - hr - 15,
      );
    }

    if (unit.awareness.state === 'suspicious') {
      g.fillStyle(0xffb347, 0.92);
      g.fillCircle(unit.zone.x, unit.zone.y - unit.radius - 20, 6);
    } else if (unit.awareness.state === 'alert' && input.mode === 'stealth') {
      g.fillStyle(0xff5a4a, 0.95);
      g.fillTriangle(
        unit.zone.x,
        unit.zone.y - unit.radius - 27,
        unit.zone.x - 6,
        unit.zone.y - unit.radius - 16,
        unit.zone.x + 6,
        unit.zone.y - unit.radius - 16,
      );
    }

    if (unit.telegraphMs > 0) {
      const pulse = 0.55 + 0.45 * Math.sin(input.timeNowMs * 0.04);
      g.lineStyle(2.2, 0xff2e2e, pulse);
      g.lineBetween(unit.zone.x, unit.zone.y, unit.telegraphTargetX, unit.telegraphTargetY);
      g.fillStyle(0xff5a4a, pulse);
      g.fillCircle(unit.telegraphTargetX, unit.telegraphTargetY, 4.5);
    }
  }

  if (input.meleeTarget && input.meleeCooldownMs <= 0) {
    g.lineStyle(2.5, 0x72df96, 0.92);
    g.strokeCircle(
      input.meleeTarget.zone.x,
      input.meleeTarget.zone.y,
      input.meleeTarget.radius + 8,
    );
  }

  for (const et of input.enemyTurrets) {
    if (!et.alive) continue;
    if (et.kind === 'mg42_nest') {
      const arcR = Math.min(260, et.range * 0.5);
      const startA = et.baseAngle - et.sweepRad;
      const endA = et.baseAngle + et.sweepRad;
      // Subtle firing arc guide so players can read blind spots and flank routes
      g.fillStyle(0xffb84d, et.locked ? 0.14 : 0.08);
      g.beginPath();
      g.moveTo(et.x, et.y);
      g.arc(et.x, et.y, arcR, startA, endA);
      g.closePath();
      g.fillPath();
      g.lineStyle(1.4, 0xffc864, et.locked ? 0.34 : 0.18);
      g.lineBetween(et.x, et.y, et.x + Math.cos(startA) * arcR, et.y + Math.sin(startA) * arcR);
      g.lineBetween(et.x, et.y, et.x + Math.cos(endA) * arcR, et.y + Math.sin(endA) * arcR);

      // Ground contact shadow
      g.fillStyle(0x070a08, 0.48);
      g.fillEllipse(et.x + 4, et.y + 6, 48, 42);
      // Outer sandbag collar
      g.fillStyle(0x8c7b5b, 1);
      g.fillRoundedRect(et.x - 24, et.y - 22, 48, 44, 10);
      g.lineStyle(2, 0x4f4432, 0.9);
      g.strokeRoundedRect(et.x - 24, et.y - 22, 48, 44, 10);
      // Concrete pillbox roof
      g.fillStyle(et.flashMs > 0 ? 0xf5ebd0 : 0x585750, 1);
      g.fillRoundedRect(et.x - 19, et.y - 17, 38, 34, 7);
      g.fillStyle(et.flashMs > 0 ? 0xffffff : 0x75736a, 1);
      g.fillRoundedRect(et.x - 15, et.y - 13, 30, 26, 5);
      g.lineStyle(1.6, 0x35342e, 0.95);
      g.strokeRoundedRect(et.x - 19, et.y - 17, 38, 34, 7);
      // Dark steel gun slit facing active barrel
      const slitX = et.x + Math.cos(et.angle) * 12;
      const slitY = et.y + Math.sin(et.angle) * 12;
      const perpX = -Math.sin(et.angle);
      const perpY = Math.cos(et.angle);
      g.lineStyle(7, 0x161714, 0.98);
      g.lineBetween(slitX - perpX * 8, slitY - perpY * 8, slitX + perpX * 8, slitY + perpY * 8);
      // Perforated MG42 barrel
      const bx = et.x + Math.cos(et.angle) * 26;
      const by = et.y + Math.sin(et.angle) * 26;
      g.lineStyle(5.5, 0x1f2224, 1);
      g.lineBetween(et.x + Math.cos(et.angle) * 6, et.y + Math.sin(et.angle) * 6, bx, by);
      g.lineStyle(2.6, et.flashMs > 0 ? 0xffe48c : 0x626a70, 1);
      g.lineBetween(et.x + Math.cos(et.angle) * 8, et.y + Math.sin(et.angle) * 8, bx, by);
      if (et.flashMs > 0) {
        g.fillStyle(0xffdc7a, 0.92);
        g.fillCircle(bx, by, 5.5);
      }
      // Compact destructible HP bar
      if (et.hp < et.maxHp || et.locked) {
        const bw = 42;
        const bh = 5;
        const hx = et.x - bw / 2;
        const hy = et.y - 31;
        g.fillStyle(0x0c100c, 0.88);
        g.fillRect(hx - 1, hy - 1, bw + 2, bh + 2);
        g.fillStyle(0xff8a3d, 1);
        g.fillRect(hx, hy, bw * Math.max(0, Math.min(1, et.hp / Math.max(1, et.maxHp))), bh);
        g.lineStyle(1, 0x3b4538, 0.85);
        g.strokeRect(hx - 1, hy - 1, bw + 2, bh + 2);
      }
      continue;
    }

    if (et.locked && input.playerUnit?.alive) {
      g.lineStyle(1.4, 0xff4a3a, 0.55);
      g.lineBetween(et.x, et.y, input.playerUnit.zone.x, input.playerUnit.zone.y);
    }
    g.fillStyle(0x070a08, 0.44);
    g.fillCircle(et.x + 3, et.y + 4, 18);
    g.fillStyle(et.flashMs > 0 ? 0xffffff : 0x33242a, 1);
    g.fillCircle(et.x, et.y, 17);
    g.fillStyle(et.flashMs > 0 ? 0xffffff : 0x523741, 1);
    g.fillCircle(et.x - 1, et.y - 1, 13);
    g.lineStyle(2, 0xff5a4a, 0.9);
    g.strokeCircle(et.x, et.y, 17);
    g.lineStyle(5.5, 0x241518, 0.95);
    g.lineBetween(et.x, et.y, et.x + Math.cos(et.angle) * 24, et.y + Math.sin(et.angle) * 24);
    g.lineStyle(3, 0xff9f90, 1);
    g.lineBetween(et.x, et.y, et.x + Math.cos(et.angle) * 23, et.y + Math.sin(et.angle) * 23);
    g.fillStyle(0xff4a3a, 0.98);
    g.fillCircle(et.x, et.y, 5.2);
    g.fillStyle(0xffd6cf, 0.95);
    g.fillCircle(et.x - 1, et.y - 1, 2.0);
  }
}

export type CountdownOverlayInput = {
  gfx: Phaser.GameObjects.Graphics;
  countdownText: Phaser.GameObjects.Text;
  countdownSubText: Phaser.GameObjects.Text;
  spawnFocusLabel?: Phaser.GameObjects.Text;
  width: number;
  height: number;
  era: EraId;
  countdownRemainingMs: number;
  goBannerTimerMs: number;
  spawnFocusTimerMs: number;
  timeNowMs: number;
  playerScreenX?: number;
  playerScreenY?: number;
  playerRadius?: number;
  waveBanner: string;
};

function drawPlayerFocusReticle(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  radius: number,
  accent: number,
  timeNowMs: number,
  alpha: number,
): void {
  const pulse = (timeNowMs % 900) / 900;
  const pingR = radius + 44 - pulse * 26;
  const bob = Math.sin(timeNowMs * 0.01) * 4;

  // Soft highlight halo
  g.fillStyle(accent, 0.14 * alpha);
  g.fillCircle(x, y, radius + 18);

  // Contracting tactical radar ping ring
  g.lineStyle(2.5, accent, (0.35 + pulse * 0.6) * alpha);
  g.strokeCircle(x, y, pingR);

  // Corner target brackets framing the player
  const b = radius + 16;
  const arm = 9;
  g.lineStyle(2.8, accent, 0.95 * alpha);
  g.lineBetween(x - b, y - b, x - b + arm, y - b);
  g.lineBetween(x - b, y - b, x - b, y - b + arm);
  g.lineBetween(x + b, y - b, x + b - arm, y - b);
  g.lineBetween(x + b, y - b, x + b, y - b + arm);
  g.lineBetween(x - b, y + b, x - b + arm, y + b);
  g.lineBetween(x - b, y + b, x - b, y + b - arm);
  g.lineBetween(x + b, y + b, x + b - arm, y + b);
  g.lineBetween(x + b, y + b, x + b, y + b - arm);

  // Bobbing downward arrow chevron above player
  const tipY = y - radius - 14 + bob;
  g.fillStyle(accent, 0.98 * alpha);
  g.fillTriangle(x, tipY, x - 7, tipY - 10, x + 7, tipY - 10);
}

export function renderCountdownOverlay(input: CountdownOverlayInput): void {
  const g = input.gfx;
  g.clear();
  const cx = input.width / 2;
  const cy = input.height / 2 - 12;
  const accent = input.era === 'future' ? 0x62f2ff : 0xf0c96e;

  if (input.countdownRemainingMs > 0) {
    const step = Math.max(1, Math.ceil(input.countdownRemainingMs / 450));
    const frac = (input.countdownRemainingMs % 450) / 450;
    const pulse = step === 3 && input.countdownRemainingMs >= 1350 ? 1 : frac;

    g.fillStyle(0x090c08, 0.34);
    g.fillRect(0, 0, input.width, input.height);
    g.lineStyle(4, accent, 0.85);
    g.beginPath();
    g.arc(cx, cy, 56 + pulse * 10, -Math.PI / 2, -Math.PI / 2 + pulse * Math.PI * 2);
    g.strokePath();
    g.lineStyle(1.8, 0xffffff, 0.25);
    g.strokeCircle(cx, cy, 56);

    input.countdownText.setVisible(true);
    input.countdownText.setText(String(step));
    input.countdownText.setScale(0.95 + pulse * 0.28);
    input.countdownText.setAlpha(1);
    input.countdownText.setColor(input.era === 'future' ? '#62f2ff' : '#fff0b8');

    input.countdownSubText.setVisible(true);
    input.countdownSubText.setText(input.waveBanner);
    input.countdownSubText.setAlpha(0.96);
  } else if (input.goBannerTimerMs > 0) {
    const alpha = Math.min(1, input.goBannerTimerMs / 360);
    const expand = 1 - input.goBannerTimerMs / 520;
    g.lineStyle(5 * alpha, 0x72df96, alpha * 0.85);
    g.strokeCircle(cx, cy, 58 + expand * 52);

    input.countdownText.setVisible(true);
    input.countdownText.setText('GO!');
    input.countdownText.setScale(1.0 + expand * 0.32);
    input.countdownText.setAlpha(alpha);
    input.countdownText.setColor('#72df96');

    input.countdownSubText.setVisible(false);
  } else {
    input.countdownText.setVisible(false);
    input.countdownSubText.setVisible(false);
  }

  // Highlight player position during countdown and opening seconds of play
  const showFocus =
    (input.countdownRemainingMs > 0 || input.spawnFocusTimerMs > 0) &&
    input.playerScreenX !== undefined &&
    input.playerScreenY !== undefined;

  if (showFocus) {
    const focusAlpha =
      input.countdownRemainingMs > 0 ? 1 : Math.min(1, input.spawnFocusTimerMs / 600);
    const pr = input.playerRadius ?? 15;
    drawPlayerFocusReticle(
      g,
      input.playerScreenX!,
      input.playerScreenY!,
      pr,
      accent,
      input.timeNowMs,
      focusAlpha,
    );
    if (input.spawnFocusLabel) {
      input.spawnFocusLabel.setVisible(true);
      input.spawnFocusLabel.setPosition(
        input.playerScreenX!,
        Math.max(22, input.playerScreenY! - pr - 36),
      );
      input.spawnFocusLabel.setAlpha(focusAlpha);
    }
  } else if (input.spawnFocusLabel) {
    input.spawnFocusLabel.setVisible(false);
  }
}
