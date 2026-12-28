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
  unitsGfx: Phaser.GameObjects.Graphics;
  unitOverlayGfx: Phaser.GameObjects.Graphics;
  unitSprites: Map<number, Phaser.GameObjects.Image>;
  dropSprites: Map<number, Phaser.GameObjects.Image>;
  uiCamera: Phaser.Cameras.Scene2D.Camera;
};

export function syncBattleUnitSprites(params: SyncBattleUnitSpritesParams): void {
  const { scene, world: w, era, timeMs, unitsGfx: g, unitOverlayGfx: og } = params;
  const { unitSprites, dropSprites, uiCamera } = params;
  g.clear();
  og.clear();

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
