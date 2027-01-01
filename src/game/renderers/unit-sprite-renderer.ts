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
  ensureFallenSoldierTexture,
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
  corpseStandSprites: Map<number, Phaser.GameObjects.Image>;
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
  const { corpseStandSprites, corpseSprites, unitSprites, dropSprites, uiCamera } = params;
  cg.clear();
  g.clear();
  og.clear();

  // Draw fallen corpses beneath live units with 2-stage standing -> sprawled lie-down animation
  const liveCorpseIds = new Set<number>();
  const liveStandIds = new Set<number>();
  for (const corpse of w.corpses) {
    liveCorpseIds.add(corpse.id);
    const fadeStart = corpse.maxLifeMs - 2500;
    const baseAlpha =
      corpse.ageMs >= fadeStart ? Math.max(0, (corpse.maxLifeMs - corpse.ageMs) / 2500) : 1;

    // Expanding irregular blood or oil/soot pool underneath body
    if (corpse.bloodPoolRadius > 0.5) {
      const poolR = corpse.bloodPoolRadius;
      const poolColor = corpse.isRobot ? 0x151412 : 0x5c110e;
      const poolCore = corpse.isRobot ? 0x0b0a09 : 0x3b0907;
      const s = corpse.bloodSeed;
      cg.fillStyle(poolColor, (corpse.isRobot ? 0.52 : 0.62) * baseAlpha);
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
      cg.fillStyle(poolCore, (corpse.isRobot ? 0.55 : 0.5) * baseAlpha);
      cg.fillCircle(corpse.x + 1, corpse.y + 1, poolR * 0.55);
    }

    // Soft grounded shadow under fallen body
    cg.fillStyle(0x050705, 0.3 * baseAlpha);
    cg.fillEllipse(corpse.x + 2, corpse.y + 3, corpse.displaySize * 0.72, corpse.displaySize * 0.4);

    // Phase 1 (0..260ms): standing sprite stretches along fallAngle and fades out
    if (corpse.ageMs < 260) {
      const standKey = getUnitTextureKey(corpse.spriteKey);
      if (scene.textures.exists(standKey)) {
        liveStandIds.add(corpse.id);
        let ss = corpseStandSprites.get(corpse.id);
        if (!ss) {
          ss = scene.add
            .image(corpse.x, corpse.y, standKey)
            .setOrigin(0.5, 0.5)
            .setDepth(2.9)
            .setDisplaySize(corpse.displaySize, corpse.displaySize);
          corpseStandSprites.set(corpse.id, ss);
          uiCamera.ignore(ss);
        }
        const t = Math.min(1, corpse.ageMs / 260);
        const fade = corpse.ageMs < 100 ? 1 : Math.max(0, 1 - (corpse.ageMs - 100) / 160);
        ss.setPosition(corpse.x, corpse.y)
          .setRotation(corpse.fallAngle)
          .setDisplaySize(corpse.displaySize * (1 + t * 0.24), corpse.displaySize * (1 - t * 0.18))
          .setTint(lerpColor(0xffffff, corpse.charred ? 0x5c5550 : 0x8f857b, t))
          .setTintMode(Phaser.TintModes.MULTIPLY)
          .setAlpha(fade * baseAlpha);
      }
    }

    // Phase 2 (60..340ms -> rest): sprawled fallen-soldier texture unfolds flat along ground
    const fallenKey = ensureFallenSoldierTexture(
      scene,
      corpse.spriteKey,
      corpse.era,
      corpse.team,
      corpse.role,
    );
    if (!fallenKey || !scene.textures.exists(fallenKey)) continue;
    let cs = corpseSprites.get(corpse.id);
    if (!cs) {
      cs = scene.add.image(corpse.x, corpse.y, fallenKey).setOrigin(0.5, 0.5).setDepth(2.8);
      corpseSprites.set(corpse.id, cs);
      uiCamera.ignore(cs);
    }
    const unfoldRaw = Math.max(
      0,
      Math.min(1, (corpse.ageMs - 60) / Math.max(1, corpse.collapseMs - 60)),
    );
    const easeOutCubic = 1 - Math.pow(1 - unfoldRaw, 3);
    const fullW = corpse.displaySize * 1.42;
    const fullH = fullW * (120 / 192);
    const scaleX = 0.48 + easeOutCubic * 0.52;
    const scaleY = 0.86 + easeOutCubic * 0.14;
    const lieAlpha = corpse.ageMs < 60 ? 0 : Math.min(1, (corpse.ageMs - 60) / 160) * baseAlpha;
    const targetTint = corpse.charred ? 0x5c5550 : 0xa89f96;
    cs.setPosition(corpse.x, corpse.y)
      .setRotation(corpse.fallAngle)
      .setDisplaySize(fullW * scaleX, fullH * scaleY)
      .setTint(lerpColor(0xd8d0c8, targetTint, easeOutCubic))
      .setTintMode(Phaser.TintModes.MULTIPLY)
      .setAlpha(lieAlpha);
  }
  for (const [id, sprite] of corpseStandSprites) {
    if (!liveStandIds.has(id)) {
      sprite.destroy();
      corpseStandSprites.delete(id);
    }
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
  for (const gem of w.xpGems) {
    const pulse = 0.5 + 0.5 * Math.sin(timeMs * 0.01 + gem.id);
    g.fillStyle(0x3dff9a, 0.18 + pulse * 0.16);
    g.fillCircle(gem.x, gem.y, 9 + pulse * 2);
    g.fillStyle(0x7dffc0, 0.95);
    g.fillCircle(gem.x, gem.y, 4.2);
    g.fillStyle(0xeafff4, 0.9);
    g.fillCircle(gem.x - 1.2, gem.y - 1.2, 1.5);
  }

  for (const drop of w.ammoDrops) {
    const pulse = 0.5 + 0.5 * Math.sin(timeMs * 0.009 + drop.id);
    g.fillStyle(0x060805, 0.4);
    g.fillEllipse(drop.x + 2, drop.y + 4, 22, 10);
    g.fillStyle(0x3f4d2c, 1);
    g.fillRoundedRect(drop.x - 9, drop.y - 7, 18, 13, 2);
    g.lineStyle(1.2, 0xd7c27a, 0.9);
    g.strokeRoundedRect(drop.x - 9, drop.y - 7, 18, 13, 2);
    g.fillStyle(0xc9a24a, 1);
    g.fillRect(drop.x - 6, drop.y - 3, 3, 6);
    g.fillRect(drop.x - 1.5, drop.y - 3, 3, 6);
    g.fillRect(drop.x + 3, drop.y - 3, 3, 6);
    g.lineStyle(1.4, 0xf0c96e, 0.28 + pulse * 0.4);
    g.strokeCircle(drop.x, drop.y, 13 + pulse * 2);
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

    const weaponId =
      unit.role === 'infected' ||
      unit.role === 'infected_runner' ||
      unit.role === 'infected_bloater' ||
      unit.role === 'infected_boss'
        ? null
        : unit.isPlayer
          ? (activeWeapon?.id ?? null)
          : unit.weaponId;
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
        unit.role === 'mg_gunner' ||
        unit.role === 'infected_boss' ||
        unit.role === 'infected_bloater',
      timeMs,
    };

    drawSoldierUnderlay(g, renderInput);

    const paintedKey = getUnitTextureKey(
      resolveUnitSpriteKey(era, unit.team, unit.role, weaponId === null, unit.id),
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
