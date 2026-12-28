import Phaser from 'phaser';
import type { EraId } from '../../domain/types';
import type { BattleWorldState } from '../world-state';
import {
  drawSoldierOverlay,
  drawSoldierUnderlay,
  type SoldierRenderInput,
} from './soldier-renderer';
import {
  ensureDroppedWeaponTexture,
  getUnitDisplaySize,
  getUnitTextureKey,
  resolveUnitSpriteKey,
} from './soldier-textures';

export type SyncBattleUnitSpritesParams = {
  scene: Phaser.Scene;
  world: BattleWorldState;
  era: EraId;
  timeMs: number;
  corpsesGfx: Phaser.GameObjects.Graphics;
  unitsGfx: Phaser.GameObjects.Graphics;
  unitOverlayGfx: Phaser.GameObjects.Graphics;
  corpseSprites: Map<number, Phaser.GameObjects.Image>;
  unitSprites: Map<number, Phaser.GameObjects.Image>;
  dropSprites: Map<number, Phaser.GameObjects.Image>;
  uiCamera: Phaser.Cameras.Scene2D.Camera;
};

function lerpColor(from: number, to: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const r1 = (from >> 16) & 0xff;
  const g1 = (from >> 8) & 0xff;
  const b1 = from & 0xff;
  const r2 = (to >> 16) & 0xff;
  const g2 = (to >> 8) & 0xff;
  const b2 = to & 0xff;
  const r = Math.round(r1 + (r2 - r1) * c);
  const g = Math.round(g1 + (g2 - g1) * c);
  const b = Math.round(b1 + (b2 - b1) * c);
  return (r << 16) | (g << 8) | b;
}

export function syncBattleUnitSprites(params: SyncBattleUnitSpritesParams): void {
  const { scene, world: w, era, timeMs, corpsesGfx: cg, unitsGfx: g, unitOverlayGfx: og } = params;
  const { corpseSprites, unitSprites, dropSprites, uiCamera } = params;
  cg.clear();
  g.clear();
  og.clear();

  // Draw fallen corpses beneath live units with expanding blood/oil pools
  const liveCorpseIds = new Set<number>();
  for (const corpse of w.corpses) {
    liveCorpseIds.add(corpse.id);
    const fadeStart = corpse.maxLifeMs - 2500;
    const alpha =
      corpse.ageMs >= fadeStart ? Math.max(0, (corpse.maxLifeMs - corpse.ageMs) / 2500) : 1;

    // Expanding irregular blood or oil/soot pool underneath body
    if (corpse.bloodPoolRadius > 0.5) {
      const poolR = corpse.bloodPoolRadius;
      const poolColor = corpse.isRobot ? 0x151412 : 0x5c110e;
      const poolCore = corpse.isRobot ? 0x0b0a09 : 0x3b0907;
      const s = corpse.bloodSeed;
      cg.fillStyle(poolColor, (corpse.isRobot ? 0.52 : 0.62) * alpha);
      cg.fillCircle(corpse.x, corpse.y, poolR);
      cg.fillCircle(
        corpse.x + Math.cos(s) * poolR * 0.42,
        corpse.y + Math.sin(s) * poolR * 0.42,
        poolR * 0.58,
      );
      cg.fillCircle(
        corpse.x + Math.cos(s + 2.3) * poolR * 0.36,
        corpse.y + Math.sin(s + 2.3) * poolR * 0.36,
        poolR * 0.48,
      );
      cg.fillStyle(poolCore, (corpse.isRobot ? 0.55 : 0.5) * alpha);
      cg.fillCircle(corpse.x + 1, corpse.y + 1, poolR * 0.55);
    }

    // Soft grounded shadow under fallen body
    cg.fillStyle(0x050705, 0.32 * alpha);
    cg.fillEllipse(
      corpse.x + 2,
      corpse.y + 3,
      corpse.displaySize * 0.62,
      corpse.displaySize * 0.44,
    );

    const key = getUnitTextureKey(corpse.spriteKey);
    if (!scene.textures.exists(key)) continue;
    let cs = corpseSprites.get(corpse.id);
    if (!cs) {
      cs = scene.add
        .image(corpse.x, corpse.y, key)
        .setOrigin(0.5, 0.5)
        .setDepth(2.8)
        .setDisplaySize(corpse.displaySize, corpse.displaySize);
      corpseSprites.set(corpse.id, cs);
      uiCamera.ignore(cs);
    }
    const collapseT = Math.min(1, corpse.ageMs / Math.max(1, corpse.collapseMs));
    const scaleFactor = 1 - collapseT * 0.14;
    const size = corpse.displaySize * scaleFactor;
    const targetTint = corpse.charred ? 0x524c48 : 0x8c8278;
    const tint = lerpColor(0xffffff, targetTint, collapseT);
    cs.setPosition(corpse.x, corpse.y)
      .setRotation(corpse.angle)
      .setDisplaySize(size, size)
      .setTint(tint)
      .setTintMode(Phaser.TintModes.MULTIPLY)
      .setAlpha(alpha);
  }
  for (const [id, sprite] of corpseSprites) {
    if (!liveCorpseIds.has(id)) {
      sprite.destroy();
      corpseSprites.delete(id);
    }
  }

  const activeSlot = w.weaponController.getActiveState();
  const activeWeapon = activeSlot.weapon;
  const chargeRatio = activeWeapon?.chargeMs ? activeSlot.chargeMs / activeWeapon.chargeMs : 0;
  const emptyHand = activeWeapon === null;

  // Draw dropped enemy/player weapons with cached 2x Canvas2D sprites
  const liveDropIds = new Set<number>();
  for (const drop of w.droppedWeapons) {
    liveDropIds.add(drop.id);
    const pulse = 0.5 + 0.5 * Math.sin(timeMs * 0.008 + drop.id);
    g.fillStyle(0x060805, 0.38);
    g.fillEllipse(drop.x + 2, drop.y + 3, 24, 10);
    g.lineStyle(
      emptyHand ? 2 : 1.1,
      emptyHand ? 0x92f7b0 : 0xf0c96e,
      emptyHand ? 0.48 + pulse * 0.45 : 0.24 + pulse * 0.18,
    );
    g.strokeCircle(drop.x, drop.y, emptyHand ? 15 + pulse * 3 : 12);

    let ds = dropSprites.get(drop.id);
    if (!ds) {
      const key = ensureDroppedWeaponTexture(scene, drop.weaponId);
      if (key) {
        ds = scene.add.image(drop.x, drop.y, key).setOrigin(0.5, 0.5).setScale(0.5).setDepth(3.8);
        dropSprites.set(drop.id, ds);
        uiCamera.ignore(ds);
      }
    }
    if (ds) {
      ds.setPosition(drop.x, drop.y).setRotation(drop.angle);
    }
  }
  for (const [id, sprite] of dropSprites) {
    if (!liveDropIds.has(id)) {
      sprite.destroy();
      dropSprites.delete(id);
    }
  }

  // Draw soldiers using preloaded hand-painted top-down sprites + animated underlay/overlay
  const liveUnitIds = new Set<number>();
  for (const unit of w.units) {
    if (!unit.alive) continue;
    liveUnitIds.add(unit.id);

    const weaponId = unit.isPlayer ? (activeWeapon?.id ?? null) : unit.weaponId;
    const hover = unit.role === 'drone' ? Math.sin(timeMs * 0.012 + unit.zone.x * 0.1) * 2.5 : 0;
    const kick = unit.recoilOffset * 4.0;
    const sway = Math.cos(unit.walkPhase) * 0.85 * unit.walkIntensity;
    const cos = Math.cos(unit.facing);
    const sin = Math.sin(unit.facing);

    const renderInput: SoldierRenderInput = {
      x: unit.zone.x,
      y: unit.zone.y,
      radius: unit.radius,
      facing: unit.facing,
      team: unit.team,
      role: unit.role,
      isPlayer: unit.isPlayer,
      era,
      theater: w.mapConfig.theater,
      hvt: unit.hvt,
      weaponId,
      walkPhase: unit.walkPhase,
      walkIntensity: unit.walkIntensity,
      recoilOffset: unit.recoilOffset,
      isReloading: unit.isPlayer && activeSlot.reloadingMs > 0,
      chargeRatio: unit.isPlayer ? chargeRatio : 0,
      hitFlash: unit.hitFlashMs > 0,
      burning: unit.burnRemainingMs > 0,
      stunned: unit.stunRemainingMs > 0,
      hpRatio: unit.maxHp > 0 ? unit.hp / unit.maxHp : 0,
      shieldRatio: unit.maxShieldHp > 0 ? unit.shieldHp / unit.maxShieldHp : 0,
      cloaked: unit.cloaked,
      showHpBar:
        unit.hp < unit.maxHp ||
        unit.shieldHp > 0 ||
        unit.role === 'heavy' ||
        unit.role === 'shield_heavy' ||
        unit.role === 'mg_gunner',
      timeMs,
    };

    drawSoldierUnderlay(g, renderInput);

    const paintedKey = getUnitTextureKey(
      resolveUnitSpriteKey(era, unit.team, unit.role, weaponId === null),
    );
    const hasPainted = scene.textures.exists(paintedKey);
    const displaySize = getUnitDisplaySize(unit.role, unit.isPlayer);

    let sprite = unitSprites.get(unit.id);
    if (!sprite && hasPainted) {
      sprite = scene.add
        .image(unit.zone.x, unit.zone.y, paintedKey)
        .setOrigin(0.5, 0.5)
        .setDepth(5)
        .setDisplaySize(displaySize, displaySize);
      unitSprites.set(unit.id, sprite);
      uiCamera.ignore(sprite);
    }
    if (sprite && hasPainted) {
      if (sprite.texture.key !== paintedKey) sprite.setTexture(paintedKey);
      sprite.setDisplaySize(displaySize, displaySize);
      const sx = unit.zone.x - cos * kick - sin * sway;
      const sy = unit.zone.y + hover - sin * kick + cos * sway;
      sprite.setPosition(sx, sy).setRotation(unit.facing);
      sprite.setAlpha(unit.cloaked && unit.hitFlashMs <= 0 ? 0.28 : 1);
      if (unit.hitFlashMs > 0) sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      else sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    }

    drawSoldierOverlay(og, renderInput);
  }

  for (const [id, sprite] of unitSprites) {
    if (!liveUnitIds.has(id)) {
      sprite.destroy();
      unitSprites.delete(id);
    }
  }
}
