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
      const lifeRatio = Math.max(0.25, 1 - p.distanceTraveled / p.maxRange);
      g.fillStyle(Math.random() > 0.45 ? 0xff7a22 : 0xffd24d, 0.72 * lifeRatio);
      g.fillCircle(p.x, p.y, p.radius * (1.25 - 0.3 * lifeRatio));
    } else if (p.kind === 'arc_grenade') {
      const t = Math.min(1, p.distanceTraveled / Math.max(1, p.maxRange));
      const lift = Math.sin(t * Math.PI) * 28;
      g.fillStyle(0x090b08, 0.35);
      g.fillCircle(p.x, p.y, 4.5);
      g.fillStyle(p.color, 1);
      g.fillCircle(p.x, p.y - lift, p.radius);
    } else if (p.kind === 'rocket' || p.kind === 'homing') {
      g.lineStyle(p.kind === 'homing' ? 4 : 5, p.kind === 'homing' ? 0xff9ef8 : 0xffd480, 0.9);
      g.lineBetween(p.x - nx * 16, p.y - ny * 16, p.x, p.y);
      g.fillStyle(p.color, 1);
      g.fillCircle(p.x, p.y, p.radius);
    } else {
      const tailLen = p.kind === 'pellet' ? 9 : p.overclocked ? 22 : 16;
      g.lineStyle(p.kind === 'pellet' ? 2.2 : p.overclocked ? 3.8 : 2.8, p.color, 0.94);
      g.lineBetween(p.x - nx * tailLen, p.y - ny * tailLen, p.x, p.y);
      g.fillStyle(0xffffff, 0.95);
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
    g.fillStyle(m.color, 0.72 * alpha);
    g.fillTriangle(
      m.x + cos * m.size * 1.4,
      m.y + sin * m.size * 1.4,
      m.x + px * m.size * 0.55,
      m.y + py * m.size * 0.55,
      m.x - px * m.size * 0.55,
      m.y - py * m.size * 0.55,
    );
    g.fillStyle(0xffffff, 0.92 * alpha);
    g.fillCircle(m.x + cos * 2, m.y + sin * 2, m.size * 0.36 * alpha);
  }

  for (const e of input.explosions) {
    const progress = 1 - e.lifeMs / e.maxLifeMs;
    const curRadius = e.radius * (0.3 + progress * 0.85);
    const alpha = Math.max(0, 1 - progress);
    if (e.ringOnly) {
      g.fillStyle(e.color, 0.14 * alpha);
      g.fillCircle(e.x, e.y, curRadius);
      g.lineStyle(6 * alpha, e.color, 0.92 * alpha);
      g.strokeCircle(e.x, e.y, curRadius);
    } else {
      g.fillStyle(e.color, 0.36 * alpha);
      g.fillCircle(e.x, e.y, curRadius);
      g.fillStyle(0xffe17d, 0.65 * alpha);
      g.fillCircle(e.x, e.y, curRadius * 0.52);
      g.lineStyle(4 * alpha, 0xffd088, 0.8 * alpha);
      g.strokeCircle(e.x, e.y, curRadius * 1.04);
    }
  }

  for (const p of input.particles) {
    const alpha = Math.max(0, p.lifeMs / p.maxLifeMs);
    g.fillStyle(p.color, alpha);
    g.fillCircle(p.x, p.y, p.size * (0.4 + 0.6 * alpha));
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
