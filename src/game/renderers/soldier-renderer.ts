import type Phaser from 'phaser';
import type { BattleTheater, EraId, UnitRole, WeaponId } from '../../domain/types';

export type SoldierRenderInput = {
  x: number;
  y: number;
  radius: number;
  facing: number;
  team: 'ally' | 'enemy';
  role: UnitRole;
  isPlayer: boolean;
  era: EraId;
  theater?: BattleTheater;
  hvt?: boolean;
  weaponId: WeaponId | null;
  walkPhase: number;
  walkIntensity: number;
  recoilOffset: number;
  isReloading: boolean;
  chargeRatio: number;
  hitFlash: boolean;
  burning: boolean;
  stunned: boolean;
  hpRatio: number;
  shieldRatio?: number;
  cloaked?: boolean;
  showHpBar: boolean;
  timeMs: number;
};

function getBootColor(era: EraId, team: 'ally' | 'enemy'): number {
  if (era === 'future') return 0x222930;
  if (era === 'modern') return team === 'ally' ? 0x3b3528 : 0x262825;
  return team === 'ally' ? 0x3b2c1e : 0x242624;
}

export function drawSoldierUnderlay(g: Phaser.GameObjects.Graphics, u: SoldierRenderInput): void {
  const cos = Math.cos(u.facing);
  const sin = Math.sin(u.facing);
  const bootColor = getBootColor(u.era, u.team);
  const bodyAlpha = u.cloaked && !u.hitFlash ? 0.28 : 1;

  if (u.role === 'drone') {
    const hover = Math.sin(u.timeMs * 0.012 + u.x * 0.1) * 2.5;
    const dy = u.y + hover;
    g.fillStyle(0x070a06, 0.34);
    g.fillEllipse(u.x + 5, u.y + 11, 22, 14);
    const arm = 11.5;
    const spin = u.timeMs * 0.036;
    g.lineStyle(1.4, 0x9ab0bd, 0.52);
    for (let i = 0; i < 4; i += 1) {
      const a = u.facing + Math.PI / 4 + (i * Math.PI) / 2;
      const rx = u.x + Math.cos(a) * arm;
      const ry = dy + Math.sin(a) * arm;
      g.lineBetween(
        rx - Math.cos(spin + i) * 5.2,
        ry - Math.sin(spin + i) * 5.2,
        rx + Math.cos(spin + i) * 5.2,
        ry + Math.sin(spin + i) * 5.2,
      );
    }
    return;
  }

  if (u.role === 'spider_bot') {
    g.fillStyle(0x070a06, 0.42);
    g.fillEllipse(u.x + 2, u.y + 4, 24, 18);
    return;
  }

  // Two-pass contact & directional shadow
  g.fillStyle(0x060805, 0.24 * bodyAlpha);
  g.fillEllipse(u.x + 5, u.y + 8, u.radius * 2.5, u.radius * 1.95);
  g.fillStyle(0x060805, 0.38 * bodyAlpha);
  g.fillEllipse(u.x + 3, u.y + 5, u.radius * 1.95, u.radius * 1.5);

  if (u.isPlayer) {
    const ringR = u.radius + 7;
    const accent = u.era === 'future' ? 0x62f2ff : 0xf0c96e;
    g.lineStyle(2, accent, 0.72);
    g.beginPath();
    g.arc(u.x, u.y, ringR, u.facing - 0.95, u.facing + 0.95);
    g.strokePath();
    g.lineStyle(1.4, accent, 0.36);
    g.beginPath();
    g.arc(u.x, u.y, ringR, u.facing + 1.45, u.facing + Math.PI * 2 - 1.45);
    g.strokePath();
  } else if (u.team === 'ally') {
    g.lineStyle(1.6, 0x72df96, 0.45);
    g.strokeCircle(u.x, u.y, u.radius + 4);
  } else if (u.hvt) {
    const pulse = 0.5 + 0.5 * Math.sin(u.timeMs * 0.008);
    g.lineStyle(1.8, 0xf5d47a, 0.48 + pulse * 0.35);
    g.strokeCircle(u.x, u.y, u.radius + 5);
  }

  // Animated striding boots beneath sprite
  const scale = u.role === 'heavy' || u.role === 'shield_heavy' ? 1.18 : u.isPlayer ? 1.05 : 0.98;
  const stride = Math.sin(u.walkPhase) * 6.5 * u.walkIntensity;
  const drawBoot = (lx: number, ly: number) => {
    g.fillStyle(bootColor, bodyAlpha);
    g.beginPath();
    const pts: readonly [number, number][] = [
      [lx - 4.2, ly - 2.6],
      [lx + 4.8, ly - 2.2],
      [lx + 5.2, ly + 2.2],
      [lx - 4.2, ly + 2.6],
    ];
    pts.forEach(([px, py], i) => {
      const wx = u.x + px * cos - py * sin;
      const wy = u.y + px * sin + py * cos;
      if (i === 0) g.moveTo(wx, wy);
      else g.lineTo(wx, wy);
    });
    g.closePath();
    g.fillPath();
  };
  drawBoot(stride, -6.2 * scale);
  drawBoot(-stride, 6.2 * scale);
}

export function drawSoldierOverlay(g: Phaser.GameObjects.Graphics, u: SoldierRenderInput): void {
  const hover = u.role === 'drone' ? Math.sin(u.timeMs * 0.012 + u.x * 0.1) * 2.5 : 0;
  const uy = u.y + hover;

  if (u.shieldRatio && u.shieldRatio > 0) {
    const pulse = 0.5 + 0.5 * Math.sin(u.timeMs * 0.01);
    g.lineStyle(2.6, 0x62f2ff, 0.42 + 0.25 * u.shieldRatio + pulse * 0.14);
    g.strokeCircle(u.x, uy, u.radius + 7);
  }
  if (u.burning) {
    const pulse = 0.5 + 0.5 * Math.sin(u.timeMs * 0.025);
    g.lineStyle(3, 0xff7b29, 0.55 + pulse * 0.35);
    g.strokeCircle(u.x, uy, u.radius + 4 + pulse * 2);
  }
  if (u.stunned) {
    const spin = u.timeMs * 0.008;
    const sr = u.radius + 8;
    g.lineStyle(2, 0xfff3a1, 0.85);
    g.strokeCircle(u.x, uy, sr);
    g.fillStyle(0xfff8c8, 1);
    g.fillCircle(u.x + Math.cos(spin) * sr, uy + Math.sin(spin) * sr, 3);
    g.fillCircle(u.x + Math.cos(spin + Math.PI) * sr, uy + Math.sin(spin + Math.PI) * sr, 3);
  }
  if (u.weaponId === 'railgun' && u.chargeRatio > 0) {
    const mx = u.x + Math.cos(u.facing) * 26;
    const my = uy + Math.sin(u.facing) * 26;
    g.fillStyle(0x62f2ff, 0.35 + 0.5 * u.chargeRatio);
    g.fillCircle(mx, my, 3 + u.chargeRatio * 5);
  }
  if (u.hvt) {
    const hy = uy - u.radius - (u.showHpBar ? 20 : 12);
    g.fillStyle(0xf5d47a, 0.98);
    g.lineStyle(1, 0x1a160c, 0.9);
    g.fillTriangle(u.x, hy - 5, u.x + 5, hy, u.x - 5, hy);
    g.fillTriangle(u.x, hy + 5, u.x + 5, hy, u.x - 5, hy);
  }
  if (u.showHpBar) {
    const bw = u.isPlayer ? 36 : u.role === 'heavy' || u.role === 'shield_heavy' ? 38 : 30;
    const bh = 4.5;
    const bx = u.x - bw / 2;
    const by = uy - u.radius - 13;
    g.fillStyle(0x0c100c, 0.88);
    g.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    g.fillStyle(u.team === 'ally' ? 0x72df96 : 0xff6255, 1);
    g.fillRect(bx, by, bw * Math.max(0, Math.min(1, u.hpRatio)), bh);
    g.lineStyle(1, 0x3b4538, 0.85);
    g.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
    if (u.shieldRatio && u.shieldRatio > 0) {
      const sy = by - 5;
      g.fillStyle(0x09161c, 0.88);
      g.fillRect(bx - 1, sy - 1, bw + 2, 4);
      g.fillStyle(0x62f2ff, 1);
      g.fillRect(bx, sy, bw * Math.max(0, Math.min(1, u.shieldRatio)), 2.5);
    }
  }
}
