import type Phaser from 'phaser';
import type { CoverEntity } from '../../core/cover/cover-system';
import type { EraTheme } from '../../domain/eras';
import type { EraId } from '../../domain/types';

export type CoverRecordView = {
  entity: CoverEntity;
  sprite?: Phaser.GameObjects.Image;
};

const OUTLINE = 0x1a1e18;

export function drawTacticalCover(
  g: Phaser.GameObjects.Graphics,
  records: readonly CoverRecordView[],
  theme: EraTheme,
  _era: EraId,
): void {
  g.clear();

  for (const record of records) {
    const c = record.entity;
    // Indestructible covers are pre-baked directly into the battlefield terrain texture
    if (c.kind === 'water_block' || !c.stats.destructible) continue;

    if (record.sprite) {
      record.sprite.setVisible(!c.destroyed);
      if (c.destroyed) continue;

      const damageRatio = c.stats.destructible ? Math.max(0, 1 - c.hp / c.maxHp) : 0;
      if (c.kind === 'energy_barrier') {
        const hpRatio = Math.max(0.2, c.hp / c.maxHp);
        record.sprite.setAlpha(0.45 + hpRatio * 0.55);
      } else if (damageRatio > 0.55) {
        record.sprite.setTint(0x9e9284);
      } else if (damageRatio > 0.25) {
        record.sprite.setTint(0xcfc6b8);
      } else {
        record.sprite.clearTint();
      }

      // Dynamic battle damage fractures / scorch marks overlaid on cover sprite
      if (damageRatio > 0.15 && c.kind !== 'energy_barrier') {
        const left = c.x - c.width / 2;
        const top = c.y - c.height / 2;
        g.fillStyle(0x14100b, damageRatio * 0.34);
        g.fillRect(left + 2, top + 2, Math.max(0, c.width - 4), Math.max(0, c.height - 4));
        g.lineStyle(1.4, 0x120f0b, 0.82);
        g.lineBetween(c.x - c.width * 0.28, c.y - c.height * 0.24, c.x + 2, c.y + 3);
        if (damageRatio > 0.45) {
          g.lineBetween(c.x + 2, c.y + 3, c.x + c.width * 0.32, c.y + c.height * 0.22);
          g.lineBetween(c.x - 4, c.y + c.height * 0.26, c.x + c.width * 0.24, c.y - 6);
        }
      }
      continue;
    }

    if (c.destroyed) continue;
    // Lightweight vector fallback when texture creation is unavailable
    const left = c.x - c.width / 2;
    const top = c.y - c.height / 2;
    g.fillStyle(theme.wallColor, 1);
    g.fillRect(left, top, c.width, c.height);
    g.lineStyle(1.5, OUTLINE, 0.72);
    g.strokeRect(left, top, c.width, c.height);
  }
}
