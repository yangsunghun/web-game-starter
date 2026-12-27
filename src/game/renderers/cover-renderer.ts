import type Phaser from 'phaser';
import type { CoverEntity } from '../../core/cover/cover-system';
import type { EraTheme } from '../../domain/eras';
import type { EraId } from '../../domain/types';

export type CoverRecordView = {
  entity: CoverEntity;
};

const OUTLINE = 0x131712;

export function drawTacticalCover(
  g: Phaser.GameObjects.Graphics,
  records: readonly CoverRecordView[],
  theme: EraTheme,
  era: EraId,
): void {
  g.clear();

  for (const record of records) {
    const c = record.entity;
    if (c.destroyed || c.kind === 'water_block') continue;
    const left = c.x - c.width / 2;
    const top = c.y - c.height / 2;
    const damageRatio = c.stats.destructible ? Math.max(0, 1 - c.hp / c.maxHp) : 0;

    // Soft directional contact shadow
    if (c.kind !== 'energy_barrier' && c.kind !== 'wire') {
      g.fillStyle(0x070a06, 0.44);
      g.fillRoundedRect(
        left + 5,
        top + 6,
        c.width,
        c.height,
        c.kind === 'barrel' || c.kind === 'reactor' ? 14 : c.kind === 'car' ? 9 : 4,
      );
    }

    if (c.kind === 'wall') {
      g.fillStyle(theme.wallColor, 1);
      g.fillRect(left, top, c.width, c.height);
      g.lineStyle(2.5, OUTLINE, 0.92);
      g.strokeRect(left, top, c.width, c.height);

      // Top chamfer highlight & recessed inner slab
      g.fillStyle(theme.wallHighlightColor, 0.5);
      g.fillRect(left + 3, top + 3, c.width - 6, Math.min(11, c.height * 0.25));
      g.lineStyle(1.5, theme.wallBorderColor, 0.85);
      g.strokeRect(left + 6, top + 6, Math.max(4, c.width - 12), Math.max(4, c.height - 12));

      // Corner anchor rivets
      g.fillStyle(0x272c2e, 0.85);
      g.fillCircle(left + 9, top + 9, 2);
      g.fillCircle(left + c.width - 9, top + 9, 2);
      g.fillCircle(left + 9, top + c.height - 9, 2);
      g.fillCircle(left + c.width - 9, top + c.height - 9, 2);
    } else if (c.kind === 'energy_barrier') {
      const hpRatio = Math.max(0.15, c.hp / c.maxHp);
      const vertical = c.height >= c.width;

      // Shield glow aura
      g.fillStyle(0x1f8fb0, 0.22 * hpRatio);
      g.fillRoundedRect(left - 3, top - 3, c.width + 6, c.height + 6, 8);

      // Translucent field body
      g.fillStyle(0x2ca9cc, 0.42 * hpRatio + 0.14);
      g.fillRoundedRect(left, top, c.width, c.height, 6);
      g.lineStyle(2.5, 0x62f2ff, 0.92);
      g.strokeRoundedRect(left, top, c.width, c.height, 6);

      // Energy grid core line
      g.fillStyle(0xd9ffff, 0.78 * hpRatio);
      if (vertical) {
        g.fillRect(c.x - 2, top + 8, 4, c.height - 16);
      } else {
        g.fillRect(left + 8, c.y - 2, c.width - 16, 4);
      }

      // Metallic emitter pylons at ends
      g.fillStyle(0x3a4c5c, 1);
      g.lineStyle(1.5, OUTLINE, 0.9);
      if (vertical) {
        g.fillRoundedRect(left - 2, top - 3, c.width + 4, 12, 3);
        g.strokeRoundedRect(left - 2, top - 3, c.width + 4, 12, 3);
        g.fillRoundedRect(left - 2, top + c.height - 9, c.width + 4, 12, 3);
        g.strokeRoundedRect(left - 2, top + c.height - 9, c.width + 4, 12, 3);
      } else {
        g.fillRoundedRect(left - 3, top - 2, 12, c.height + 4, 3);
        g.strokeRoundedRect(left - 3, top - 2, 12, c.height + 4, 3);
        g.fillRoundedRect(left + c.width - 9, top - 2, 12, c.height + 4, 3);
        g.strokeRoundedRect(left + c.width - 9, top - 2, 12, c.height + 4, 3);
      }
    } else if (c.kind === 'sandbag') {
      if (era === 'modern') {
        // Concrete Jersey barrier with hazard stripes
        g.fillStyle(0x7c828a, 1);
        g.fillRoundedRect(left, top, c.width, c.height, 4);
        g.lineStyle(2, OUTLINE, 0.9);
        g.strokeRoundedRect(left, top, c.width, c.height, 4);
        g.fillStyle(0xa0a7b0, 0.5);
        g.fillRect(left + 5, top + 4, Math.max(4, c.width - 10), Math.max(4, c.height - 8));
        // Warning chevron bands at ends
        g.fillStyle(0xe8bd46, 0.9);
        if (c.height >= c.width) {
          g.fillRect(left + 2, top + 5, c.width - 4, 9);
          g.fillRect(left + 2, top + c.height - 14, c.width - 4, 9);
        } else {
          g.fillRect(left + 5, top + 2, 9, c.height - 4);
          g.fillRect(left + c.width - 14, top + 2, 9, c.height - 4);
        }
      } else {
        // Individually stacked canvas sandbag pillows (WWII)
        const vertical = c.height >= c.width;
        const count = Math.max(3, Math.floor((vertical ? c.height : c.width) / 22));
        for (let i = 0; i < count; i += 1) {
          const wobble = i % 2 === 0 ? -1.5 : 1.5;
          if (vertical) {
            const by = top + (c.height * i) / count;
            const bh = c.height / count + 2;
            g.fillStyle(i % 2 === 0 ? 0xa39169 : 0x917f59, 1);
            g.fillRoundedRect(left + wobble, by, c.width, bh, 7);
            g.lineStyle(1.6, 0x453a24, 0.95);
            g.strokeRoundedRect(left + wobble, by, c.width, bh, 7);
            g.fillStyle(0xc8b78b, 0.28);
            g.fillRoundedRect(left + wobble + 4, by + 3, c.width - 10, Math.max(3, bh * 0.3), 4);
          } else {
            const bx = left + (c.width * i) / count;
            const bw = c.width / count + 2;
            g.fillStyle(i % 2 === 0 ? 0xa39169 : 0x917f59, 1);
            g.fillRoundedRect(bx, top + wobble, bw, c.height, 7);
            g.lineStyle(1.6, 0x453a24, 0.95);
            g.strokeRoundedRect(bx, top + wobble, bw, c.height, 7);
          }
        }
      }
    } else if (c.kind === 'crate') {
      g.fillStyle(theme.crateColor, 1);
      g.fillRect(left, top, c.width, c.height);
      g.lineStyle(2, OUTLINE, 0.92);
      g.strokeRect(left, top, c.width, c.height);
      g.lineStyle(1.6, theme.crateBorderColor, 0.9);
      g.strokeRect(left + 5, top + 5, c.width - 10, c.height - 10);
      g.lineBetween(left + 5, top + 5, left + c.width - 5, top + c.height - 5);
      g.lineBetween(left + c.width - 5, top + 5, left + 5, top + c.height - 5);
      // Corner iron brackets
      g.fillStyle(0x2d302c, 0.9);
      g.fillRect(left + 1, top + 1, 7, 7);
      g.fillRect(left + c.width - 8, top + 1, 7, 7);
      g.fillRect(left + 1, top + c.height - 8, 7, 7);
      g.fillRect(left + c.width - 8, top + c.height - 8, 7, 7);
    } else if (c.kind === 'barrel') {
      const r = Math.min(c.width, c.height) * 0.48;
      if (era === 'future') {
        // Pressurized cobalt-cyan plasma canister
        g.fillStyle(0x284e94, 1);
        g.fillCircle(c.x, c.y, r);
        g.lineStyle(2.2, OUTLINE, 0.95);
        g.strokeCircle(c.x, c.y, r);
        g.lineStyle(2, 0x62f2ff, 0.92);
        g.strokeCircle(c.x, c.y, r * 0.72);
        g.fillStyle(0xa8fbff, 0.95);
        g.fillCircle(c.x, c.y, r * 0.34);
      } else {
        // Ribbed crimson fuel drum with hazard band
        g.fillStyle(0xb53328, 1);
        g.fillCircle(c.x, c.y, r);
        g.lineStyle(2.2, OUTLINE, 0.95);
        g.strokeCircle(c.x, c.y, r);
        g.lineStyle(1.4, 0xd85548, 0.85);
        g.strokeCircle(c.x, c.y, r * 0.76);
        g.fillStyle(0xffd262, 0.95);
        g.fillRect(c.x - r * 0.68, c.y - 3, r * 1.36, 6);
        g.fillStyle(0x2b1512, 0.9);
        g.fillCircle(c.x + r * 0.36, c.y - r * 0.36, 2.8);
      }
    } else if (c.kind === 'wire') {
      // Coiled barbed wire stretched between wooden stakes (passable hazard!)
      const vertical = c.height > c.width;
      const len = vertical ? c.height : c.width;
      const loops = Math.max(4, Math.floor(len / 20));
      g.fillStyle(0x3a2f20, 0.25);
      g.fillRect(left, top, c.width, c.height);
      g.lineStyle(1.6, 0x9aa2a6, 0.78);
      for (let i = 0; i < loops; i += 1) {
        const cx = vertical ? c.x : left + ((i + 0.5) * c.width) / loops;
        const cy = vertical ? top + ((i + 0.5) * c.height) / loops : c.y;
        const r = Math.min(vertical ? c.width : c.height, 36) * 0.38;
        g.strokeCircle(cx, cy, r);
        g.lineBetween(cx - r * 0.8, cy - r * 0.6, cx + r * 0.8, cy + r * 0.6);
      }
      // Corner timber posts
      g.fillStyle(0x5c462c, 1);
      g.fillCircle(left + 5, top + 5, 3.5);
      g.fillCircle(left + c.width - 5, top + c.height - 5, 3.5);
      g.fillCircle(left + c.width - 5, top + 5, 3.5);
      g.fillCircle(left + 5, top + c.height - 5, 3.5);
    } else if (c.kind === 'car') {
      // Top-down tactical urban sedan (explosive!)
      const bodyColor = c.id % 2 === 0 ? 0x4b5c6e : 0x5c4b46;
      g.fillStyle(bodyColor, 1);
      g.fillRoundedRect(left, top, c.width, c.height, 8);
      g.lineStyle(2.2, OUTLINE, 0.96);
      g.strokeRoundedRect(left, top, c.width, c.height, 8);
      // Tinted windshield & rear glass
      g.fillStyle(0x1b2630, 0.92);
      g.fillRoundedRect(left + c.width * 0.22, top + 5, c.width * 0.52, c.height - 10, 4);
      // Roof bevel
      g.fillStyle(bodyColor, 0.95);
      g.fillRoundedRect(left + c.width * 0.32, top + 7, c.width * 0.3, c.height - 14, 3);
      g.lineStyle(1, 0xffffff, 0.2);
      g.strokeRoundedRect(left + c.width * 0.32, top + 7, c.width * 0.3, c.height - 14, 3);
      // Headlights & taillights
      g.fillStyle(0xfff1b8, 0.85);
      g.fillRect(left + c.width - 4, top + 5, 3, 8);
      g.fillRect(left + c.width - 4, top + c.height - 13, 3, 8);
      g.fillStyle(0xff4a3a, 0.88);
      g.fillRect(left + 1, top + 5, 3, 8);
      g.fillRect(left + 1, top + c.height - 13, 3, 8);
    } else if (c.kind === 'hedgehog') {
      // WWII Czech hedgehog anti-tank steel beams
      const r = Math.min(c.width, c.height) * 0.46;
      const drawBeam = (angle: number) => {
        const dx = Math.cos(angle) * r;
        const dy = Math.sin(angle) * r;
        g.lineStyle(8, OUTLINE, 0.9);
        g.lineBetween(c.x - dx, c.y - dy, c.x + dx, c.y + dy);
        g.lineStyle(5, 0x4e5559, 1);
        g.lineBetween(c.x - dx, c.y - dy, c.x + dx, c.y + dy);
        g.lineStyle(1.6, 0x8c969c, 0.85);
        g.lineBetween(c.x - dx * 0.85, c.y - dy * 0.85, c.x + dx * 0.85, c.y + dy * 0.85);
      };
      drawBeam(0.25);
      drawBeam(0.25 + (Math.PI * 2) / 3);
      drawBeam(0.25 + (Math.PI * 4) / 3);
      g.fillStyle(0x2a2e30, 1);
      g.fillCircle(c.x, c.y, 4.5);
      g.fillStyle(0xa0a9ad, 0.9);
      g.fillCircle(c.x - 1, c.y - 1, 1.8);
    } else if (c.kind === 'wreck') {
      // Burnt top-down armored vehicle / tank wreck
      const vertical = c.height > c.width;
      const w = vertical ? c.height : c.width;
      const h = vertical ? c.width : c.height;
      const drawRect = (ox: number, oy: number, rw: number, rh: number, col: number) => {
        if (vertical) {
          g.fillStyle(col, 1);
          g.fillRoundedRect(c.x - oy - rh / 2, c.y + ox - rw / 2, rh, rw, 3);
        } else {
          g.fillStyle(col, 1);
          g.fillRoundedRect(c.x + ox - rw / 2, c.y + oy - rh / 2, rw, rh, 3);
        }
      };
      // Tracks
      drawRect(0, -h * 0.4, w * 0.96, h * 0.22, 0x1d1f1c);
      drawRect(0, h * 0.4, w * 0.96, h * 0.22, 0x1d1f1c);
      // Hull
      drawRect(0, 0, w * 0.86, h * 0.66, 0x3e423a);
      g.lineStyle(2.2, OUTLINE, 0.95);
      g.strokeRoundedRect(left + 2, top + 2, c.width - 4, c.height - 4, 4);
      // Scorched engine grate
      drawRect(-w * 0.26, 0, w * 0.22, h * 0.44, 0x22201c);
      // Skewed blown turret & broken barrel
      const tx = c.x + (vertical ? 2 : 6);
      const ty = c.y + (vertical ? 6 : -2);
      const tr = Math.min(c.width, c.height) * 0.28;
      g.fillStyle(0x2c2f29, 1);
      g.fillCircle(tx, ty, tr);
      g.lineStyle(2, OUTLINE, 0.95);
      g.strokeCircle(tx, ty, tr);
      const barrelAngle = c.id % 2 === 0 ? -0.65 : 2.35;
      g.lineStyle(5, 0x1f221d, 1);
      g.lineBetween(
        tx,
        ty,
        tx + Math.cos(barrelAngle) * tr * 2.1,
        ty + Math.sin(barrelAngle) * tr * 2.1,
      );
      // Burn mark center
      g.fillStyle(0x16120e, 0.72);
      g.fillCircle(tx - 2, ty + 2, tr * 0.45);
    } else if (c.kind === 'reactor') {
      // Glowing SF energy core column
      const r = Math.min(c.width, c.height) * 0.48;
      g.fillStyle(0x123e54, 0.32);
      g.fillCircle(c.x, c.y, r + 6);
      g.fillStyle(0x263847, 1);
      g.fillCircle(c.x, c.y, r);
      g.lineStyle(2.5, OUTLINE, 0.95);
      g.strokeCircle(c.x, c.y, r);
      // 4 radial conduit spokes
      g.lineStyle(4, 0x3b586e, 1);
      g.lineBetween(c.x - r * 0.85, c.y, c.x + r * 0.85, c.y);
      g.lineBetween(c.x, c.y - r * 0.85, c.x, c.y + r * 0.85);
      // Energy core rings
      g.lineStyle(2.5, 0x62f2ff, 0.95);
      g.strokeCircle(c.x, c.y, r * 0.68);
      g.fillStyle(0x26b8d4, 0.88);
      g.fillCircle(c.x, c.y, r * 0.46);
      g.fillStyle(0xcfffff, 0.98);
      g.fillCircle(c.x, c.y, r * 0.24);
    }

    // Progressive fracture / scorch damage overlay
    if (damageRatio > 0.15 && c.kind !== 'energy_barrier') {
      g.fillStyle(0x16130e, damageRatio * 0.38);
      g.fillRect(left, top, c.width, c.height);
      g.lineStyle(1.6, 0x181510, 0.9);
      g.lineBetween(c.x - c.width * 0.3, c.y - c.height * 0.25, c.x + 2, c.y + 4);
      if (damageRatio > 0.45) {
        g.lineBetween(c.x + 2, c.y + 4, c.x + c.width * 0.32, c.y + c.height * 0.22);
        g.lineBetween(c.x - 4, c.y + c.height * 0.28, c.x + c.width * 0.25, c.y - 6);
      }
    }
  }
}
