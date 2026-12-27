import type Phaser from 'phaser';
import type { WeaponSlotState } from '../../core/weapons/weapon-controller';
import type { ThrowableSpec } from '../../domain/weapons';
import type {
  BeamEffect,
  ExplosionEffect,
  Grenade,
  LightningBolt,
  MeleeSlash,
  MuzzleFlash,
  NoiseRing,
  Particle,
  Projectile,
  ShellCasing,
} from '../types';

export type EffectsRenderInput = {
  projectiles: readonly Projectile[];
  beams: readonly BeamEffect[];
  lightningBolts: readonly LightningBolt[];
  grenades: readonly Grenade[];
  throwableSpec: ThrowableSpec;
  shellCasings: readonly ShellCasing[];
  muzzleFlashes: readonly MuzzleFlash[];
  explosions: readonly ExplosionEffect[];
  particles: readonly Particle[];
  noiseRings: readonly NoiseRing[];
  meleeSlashes: readonly MeleeSlash[];
};

export function renderEffects(g: Phaser.GameObjects.Graphics, input: EffectsRenderInput): void {
  g.clear();

  for (const p of input.projectiles) {
    const speed = Math.hypot(p.vx, p.vy) || 1;
    const nx = p.vx / speed;
    const ny = p.vy / speed;

    if (p.kind === 'flame') {
      const lifeRatio = Math.max(0.2, 1 - p.distanceTraveled / p.maxRange);
      g.fillStyle(0x2e2119, 0.22 * lifeRatio);
      g.fillCircle(p.x, p.y, p.radius * (1.7 - 0.35 * lifeRatio));
      g.fillStyle(0xff6b1a, 0.62 * lifeRatio);
      g.fillCircle(p.x, p.y, p.radius * (1.28 - 0.28 * lifeRatio));
      g.fillStyle(0xffe07d, 0.75 * lifeRatio);
      g.fillCircle(p.x, p.y, p.radius * 0.62);
    } else if (p.kind === 'arc_grenade') {
      const t = Math.min(1, p.distanceTraveled / Math.max(1, p.maxRange));
      const lift = Math.sin(t * Math.PI) * 28;
      g.fillStyle(0x090b08, 0.32);
      g.fillCircle(p.x, p.y, 5);
      g.fillStyle(p.color, 0.32);
      g.fillCircle(p.x, p.y - lift, p.radius * 1.9);
      g.fillStyle(p.color, 1);
      g.fillCircle(p.x, p.y - lift, p.radius);
    } else if (p.kind === 'rocket' || p.kind === 'homing') {
      const col = p.kind === 'homing' ? 0xff9ef8 : 0xffbe5c;
      const travel = Math.max(0, p.distanceTraveled);
      const streakExtra = Math.min(26, travel * 0.06);
      const outerLen = 24 + streakExtra;
      const coreLen = 16 + streakExtra * 0.72;
      g.lineStyle(p.kind === 'homing' ? 8 : 10, col, 0.28);
      g.lineBetween(p.x - nx * outerLen, p.y - ny * outerLen, p.x, p.y);
      g.lineStyle(p.kind === 'homing' ? 3.5 : 4.2, col, 0.92);
      g.lineBetween(p.x - nx * coreLen, p.y - ny * coreLen, p.x, p.y);
      g.fillStyle(0xffffff, 0.96);
      g.fillCircle(p.x, p.y, p.radius * 0.9);
    } else {
      const travel = Math.max(0, p.distanceTraveled);
      const baseLen = p.kind === 'pellet' ? 7 : p.overclocked ? 16 : 11;
      const maxStretch = p.kind === 'pellet' ? 24 : p.overclocked ? 64 : 52;
      const stretchRate = p.kind === 'pellet' ? 0.085 : p.overclocked ? 0.14 : 0.12;
      const tailLen = Math.min(
        travel + baseLen,
        baseLen + Math.min(maxStretch, travel * stretchRate),
      );
      g.lineStyle(p.kind === 'pellet' ? 4.2 : p.overclocked ? 7.8 : 5.8, p.color, 0.22);
      g.lineBetween(p.x - nx * tailLen, p.y - ny * tailLen, p.x, p.y);
      g.lineStyle(p.kind === 'pellet' ? 2.2 : p.overclocked ? 3.4 : 2.6, p.color, 0.88);
      g.lineBetween(p.x - nx * tailLen * 0.72, p.y - ny * tailLen * 0.72, p.x, p.y);
      g.lineStyle(p.kind === 'pellet' ? 1.3 : p.overclocked ? 2.0 : 1.5, 0xfff8dc, 0.96);
      g.lineBetween(p.x - nx * tailLen * 0.28, p.y - ny * tailLen * 0.28, p.x, p.y);
      g.fillStyle(0xffffff, 0.98);
      g.fillCircle(p.x, p.y, p.radius * 0.65);
    }
  }

  for (const b of input.beams) {
    const alpha = Math.max(0, b.lifeMs / b.maxLifeMs);
    g.lineStyle(b.width * 1.9 * alpha, b.color, 0.38 * alpha);
    g.lineBetween(b.x1, b.y1, b.x2, b.y2);
    g.lineStyle(Math.max(2, b.width * 0.65 * alpha), 0xe6ffff, 0.95 * alpha);
    g.lineBetween(b.x1, b.y1, b.x2, b.y2);
  }

  for (const bolt of input.lightningBolts) {
    const alpha = Math.max(0, bolt.lifeMs / bolt.maxLifeMs);
    g.lineStyle(6 * alpha, bolt.color, 0.42 * alpha);
    g.beginPath();
    bolt.points.forEach((pt, idx) => (idx === 0 ? g.moveTo(pt.x, pt.y) : g.lineTo(pt.x, pt.y)));
    g.strokePath();
    g.lineStyle(2.2 * alpha, 0xffffff, 0.98 * alpha);
    g.beginPath();
    bolt.points.forEach((pt, idx) => (idx === 0 ? g.moveTo(pt.x, pt.y) : g.lineTo(pt.x, pt.y)));
    g.strokePath();
  }

  for (const gr of input.grenades) {
    const urgency = 1 - Math.max(0, gr.fuseMs / gr.maxFuseMs);
    g.fillStyle(0x0b0e08, 0.4);
    g.fillCircle(gr.x + 2, gr.y + 3, gr.radius);
    g.fillStyle(input.throwableSpec.emp ? 0x21596e : 0x3a4a38, 1);
    g.fillCircle(gr.x, gr.y, gr.radius);
    g.lineStyle(1.5, 0x161a14, 1);
    g.strokeCircle(gr.x, gr.y, gr.radius);
    const blink = Math.floor(gr.fuseMs / (urgency > 0.6 ? 65 : 140)) % 2 === 0;
    if (blink) {
      g.fillStyle(input.throwableSpec.color, 1);
      g.fillCircle(gr.x, gr.y, 2.8);
    }
  }

  for (const s of input.shellCasings) {
    const alpha = Math.min(0.9, (s.lifeMs / s.maxLifeMs) * 1.8);
    const dx = Math.cos(s.angle) * 2.5;
    const dy = Math.sin(s.angle) * 2.5;
    g.lineStyle(2, 0xe8c468, alpha);
    g.lineBetween(s.x - dx, s.y - dy, s.x + dx, s.y + dy);
  }

  for (const m of input.muzzleFlashes) {
    const alpha = Math.max(0, m.lifeMs / m.maxLifeMs);
    const cos = Math.cos(m.angle);
    const sin = Math.sin(m.angle);
    const px = -sin;
    const py = cos;
    // Soft ambient illumination halo around barrel muzzle
    g.fillStyle(m.color, 0.22 * alpha);
    g.fillCircle(m.x + cos * 6, m.y + sin * 6, m.size * 1.45);
    // Directional gas spike & cross petals
    g.fillStyle(m.color, 0.78 * alpha);
    g.fillTriangle(
      m.x + cos * m.size * 1.75,
      m.y + sin * m.size * 1.75,
      m.x + px * m.size * 0.55,
      m.y + py * m.size * 0.55,
      m.x - px * m.size * 0.55,
      m.y - py * m.size * 0.55,
    );
    g.fillTriangle(
      m.x + cos * 4 + px * m.size * 0.85,
      m.y + sin * 4 + py * m.size * 0.85,
      m.x - cos * 3,
      m.y - sin * 3,
      m.x + cos * 4 - px * m.size * 0.85,
      m.y + sin * 4 - py * m.size * 0.85,
    );
    g.fillStyle(0xffffff, 0.96 * alpha);
    g.fillCircle(m.x + cos * 3, m.y + sin * 3, m.size * 0.36 * alpha);
  }

  for (const e of input.explosions) {
    const progress = 1 - e.lifeMs / e.maxLifeMs;
    const curRadius = e.radius * (0.28 + progress * 0.88);
    const alpha = Math.max(0, 1 - progress);
    if (e.ringOnly) {
      g.fillStyle(e.color, 0.16 * alpha);
      g.fillCircle(e.x, e.y, curRadius);
      g.lineStyle(10 * alpha, e.color, 0.3 * alpha);
      g.strokeCircle(e.x, e.y, curRadius);
      g.lineStyle(4 * alpha, 0xd9ffff, 0.95 * alpha);
      g.strokeCircle(e.x, e.y, curRadius);
    } else {
      // Dark volumetric smoke plume backing
      g.fillStyle(0x1f1914, 0.36 * alpha);
      g.fillCircle(e.x, e.y, curRadius * 1.16);
      // Fireball bloom
      g.fillStyle(e.color, 0.42 * alpha);
      g.fillCircle(e.x, e.y, curRadius * 0.92);
      g.fillStyle(0xff8e2b, 0.56 * alpha);
      g.fillCircle(e.x, e.y, curRadius * 0.66);
      // Incandescent core
      g.fillStyle(0xfff4bd, 0.78 * Math.pow(alpha, 1.3));
      g.fillCircle(e.x, e.y, curRadius * 0.36);
      // Crisp supersonic shockwave ring
      g.lineStyle(3.5 * alpha, 0xffe4b5, 0.72 * alpha);
      g.strokeCircle(e.x, e.y, curRadius * 1.12);
    }
  }

  for (const p of input.particles) {
    const alpha = Math.max(0, p.lifeMs / p.maxLifeMs);
    const speed = Math.hypot(p.vx, p.vy);
    if (speed > 95) {
      const ex = (p.vx / speed) * Math.min(10, speed * 0.032);
      const ey = (p.vy / speed) * Math.min(10, speed * 0.032);
      g.lineStyle(Math.max(1.2, p.size * 0.65), p.color, alpha * 0.9);
      g.lineBetween(p.x - ex, p.y - ey, p.x, p.y);
    }
    g.fillStyle(p.color, alpha);
    g.fillCircle(p.x, p.y, p.size * (0.4 + 0.55 * alpha));
  }

  for (const r of input.noiseRings) {
    const progress = 1 - r.lifeMs / r.maxLifeMs;
    const curR = 14 + progress * r.maxRadius;
    const alpha = Math.max(0, (1 - progress) * 0.55);
    g.lineStyle(2, r.color, alpha);
    g.strokeCircle(r.x, r.y, curR);
  }

  for (const m of input.meleeSlashes) {
    const alpha = Math.max(0, m.lifeMs / m.maxLifeMs);
    g.lineStyle(4.5 * alpha, m.color ?? 0xf2fff4, 0.95 * alpha);
    g.beginPath();
    g.arc(m.x, m.y, 34, m.angle - 1.05, m.angle + 1.05);
    g.strokePath();
  }
}

export function renderCrosshair(
  g: Phaser.GameObjects.Graphics,
  hasPointerMoved: boolean,
  ended: boolean,
  aimX: number,
  aimY: number,
  slot: WeaponSlotState,
  reloadSpeedMultiplier: number,
): void {
  g.clear();
  if (!hasPointerMoved || ended) return;

  if (!slot.weapon) {
    const gap = 5;
    g.lineStyle(1.8, 0xc8d0be, 0.72);
    g.lineBetween(aimX - gap - 4, aimY, aimX - gap, aimY);
    g.lineBetween(aimX + gap, aimY, aimX + gap + 4, aimY);
    g.lineBetween(aimX, aimY - gap - 4, aimX, aimY - gap);
    g.lineBetween(aimX, aimY + gap, aimX, aimY + gap + 4);
    g.fillStyle(0xc8d0be, 0.85);
    g.fillCircle(aimX, aimY, 1.8);
    return;
  }

  const spreadGap = 7 + slot.weapon.spreadDeg * 0.45 + slot.bloomDeg * 1.2;
  const color =
    slot.overheatedMs > 0 ? 0xff5a4a : slot.isCharging || slot.weapon.useHeat ? 0x62f2ff : 0xffdf91;
  g.lineStyle(2, color, 0.92);
  g.lineBetween(aimX - spreadGap - 6, aimY, aimX - spreadGap, aimY);
  g.lineBetween(aimX + spreadGap, aimY, aimX + spreadGap + 6, aimY);
  g.lineBetween(aimX, aimY - spreadGap - 6, aimX, aimY - spreadGap);
  g.lineBetween(aimX, aimY + spreadGap, aimX, aimY + spreadGap + 6);
  g.fillStyle(color, 1);
  g.fillCircle(aimX, aimY, 2);

  if (slot.reloadingMs > 0 && slot.weapon.reloadMs > 0) {
    const totalReload = Math.max(250, Math.round(slot.weapon.reloadMs / reloadSpeedMultiplier));
    const progress = Math.min(1, 1 - slot.reloadingMs / totalReload);
    g.lineStyle(2.5, 0xffc857, 0.9);
    g.beginPath();
    g.arc(aimX, aimY, 16, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
    g.strokePath();
  }

  if (slot.isCharging && slot.weapon.chargeMs) {
    const progress = Math.min(1, slot.chargeMs / slot.weapon.chargeMs);
    g.lineStyle(3, 0x62f2ff, 0.95);
    g.beginPath();
    g.arc(aimX, aimY, 18, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
    g.strokePath();
  }
}
