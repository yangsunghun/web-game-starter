import type Phaser from 'phaser';
import { ERA_THEMES } from '../../data/eras';
import type { BattlefieldConfig } from '../../data/maps';
import type { EraId } from '../../data/weapons';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function ensureGroundTexture(scene: Phaser.Scene, era: EraId): string | null {
  const key = `ground-${era}`;
  if (scene.textures.exists(key)) return key;

  const size = 256;
  const tex = scene.textures.createCanvas(key, size, size);
  if (!tex) return null;

  const ctx = tex.getContext();
  const rng = mulberry32(era === 'ww2' ? 1944 : era === 'modern' ? 2024 : 2088);

  if (era === 'ww2') {
    ctx.fillStyle = '#3d4332';
    ctx.fillRect(0, 0, size, size);

    // Organic mud & dry grass patches
    for (let i = 0; i < 42; i += 1) {
      const x = rng() * size;
      const y = rng() * size;
      const r = 10 + rng() * 28;
      ctx.fillStyle = rng() > 0.45 ? 'rgba(48, 52, 36, 0.34)' : 'rgba(84, 78, 52, 0.22)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine grit & pebbles
    for (let i = 0; i < 520; i += 1) {
      const x = rng() * size;
      const y = rng() * size;
      const w = 1 + rng() * 2.4;
      ctx.fillStyle =
        rng() > 0.55
          ? 'rgba(26, 29, 20, 0.32)'
          : rng() > 0.35
            ? 'rgba(116, 112, 82, 0.24)'
            : 'rgba(84, 98, 62, 0.28)';
      ctx.fillRect(x, y, w, w);
    }

    // Subtle grass tuft strokes
    ctx.strokeStyle = 'rgba(98, 110, 68, 0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 36; i += 1) {
      const x = rng() * size;
      const y = rng() * size;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rng() - 0.5) * 6, y - 3 - rng() * 4);
      ctx.stroke();
    }
  } else if (era === 'modern') {
    ctx.fillStyle = '#30363d';
    ctx.fillRect(0, 0, size, size);

    // Subtle asphalt slab joints
    ctx.strokeStyle = 'rgba(18, 22, 26, 0.38)';
    ctx.lineWidth = 1.5;
    for (let p = 0; p <= size; p += 128) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    // Fine aggregate speckles
    for (let i = 0; i < 680; i += 1) {
      const x = rng() * size;
      const y = rng() * size;
      const v = rng() > 0.5 ? 'rgba(20, 23, 27, 0.35)' : 'rgba(130, 140, 152, 0.16)';
      ctx.fillStyle = v;
      ctx.fillRect(x, y, 1.6, 1.6);
    }

    // Hairline weathering cracks
    ctx.strokeStyle = 'rgba(16, 19, 22, 0.42)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i += 1) {
      let cx = rng() * size;
      let cy = rng() * size;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 4; s += 1) {
        cx += (rng() - 0.5) * 26;
        cy += (rng() - 0.5) * 26;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  } else {
    // Future brushed titanium deck plates
    ctx.fillStyle = '#1b2431';
    ctx.fillRect(0, 0, size, size);

    const tile = 64;
    for (let tx = 0; tx < size; tx += tile) {
      for (let ty = 0; ty < size; ty += tile) {
        const alt = ((tx / tile + ty / tile) % 2) * 0.03;
        ctx.fillStyle = alt > 0 ? '#1f2a39' : '#18212e';
        ctx.fillRect(tx + 2, ty + 2, tile - 4, tile - 4);

        // Beveled rim
        ctx.strokeStyle = 'rgba(98, 242, 255, 0.09)';
        ctx.lineWidth = 1;
        ctx.strokeRect(tx + 2.5, ty + 2.5, tile - 5, tile - 5);

        ctx.strokeStyle = 'rgba(7, 10, 16, 0.65)';
        ctx.strokeRect(tx + 0.5, ty + 0.5, tile - 1, tile - 1);

        // Corner rivets
        ctx.fillStyle = 'rgba(140, 175, 200, 0.25)';
        ctx.fillRect(tx + 5, ty + 5, 2, 2);
        ctx.fillRect(tx + tile - 7, ty + 5, 2, 2);
        ctx.fillRect(tx + 5, ty + tile - 7, 2, 2);
        ctx.fillRect(tx + tile - 7, ty + tile - 7, 2, 2);
      }
    }

    // Subtle micro-brush horizontal grain
    ctx.fillStyle = 'rgba(160, 210, 235, 0.03)';
    for (let y = 0; y < size; y += 3) {
      ctx.fillRect(0, y, size, 1);
    }

    // Recessed vent grille on one plate
    ctx.fillStyle = 'rgba(10, 15, 22, 0.5)';
    ctx.fillRect(78, 86, 36, 20);
    ctx.fillStyle = 'rgba(98, 242, 255, 0.16)';
    for (let vx = 81; vx < 112; vx += 6) {
      ctx.fillRect(vx, 89, 3, 14);
    }
  }

  tex.refresh();
  return key;
}

export function drawBattlefieldMarkings(
  scene: Phaser.Scene,
  mapConfig: BattlefieldConfig,
  era: EraId,
): void {
  const { width, height } = mapConfig;
  const theme = ERA_THEMES[era];

  const key = ensureGroundTexture(scene, era);
  if (key) {
    scene.add.tileSprite(0, 0, width, height, key).setOrigin(0, 0).setDepth(0);
  } else {
    const fallback = scene.add.graphics().setDepth(0);
    fallback.fillStyle(theme.groundColor, 1);
    fallback.fillRect(0, 0, width, height);
  }

  const g = scene.add.graphics().setDepth(0.5);
  const roadTop = height / 2 - 74;
  const roadHeight = 148;

  // Spawn trench / staging lanes
  const drawTrench = (x: number, w: number) => {
    g.fillStyle(theme.trenchColor, era === 'ww2' ? 0.58 : 0.42);
    g.fillRect(x, 0, w, height);
    if (era === 'ww2') {
      // Timber duckboards / plank lines
      g.lineStyle(2, 0x5c4b33, 0.35);
      for (let y = 14; y < height; y += 22) {
        g.lineBetween(x + 12, y, x + w - 12, y);
      }
      g.lineStyle(3, 0x262118, 0.65);
      g.lineBetween(x, 0, x, height);
      g.lineBetween(x + w, 0, x + w, height);
    } else if (era === 'modern') {
      g.lineStyle(2, 0xd9b84e, 0.16);
      g.lineBetween(x, 0, x, height);
      g.lineBetween(x + w, 0, x + w, height);
    } else {
      g.lineStyle(2, 0x62f2ff, 0.2);
      g.lineBetween(x, 0, x, height);
      g.lineBetween(x + w, 0, x + w, height);
    }
  };

  drawTrench(78, 172);
  if (mapConfig.mode !== 'defense') {
    drawTrench(width - 256, 172);
  }

  // Main center corridor
  g.fillStyle(theme.roadColor, era === 'ww2' ? 0.52 : 0.62);
  g.fillRect(0, roadTop, width, roadHeight);

  if (era === 'ww2') {
    // Tire ruts along dirt road
    g.lineStyle(8, 0x28261c, 0.24);
    g.lineBetween(0, height / 2 - 28, width, height / 2 - 28);
    g.lineBetween(0, height / 2 + 28, width, height / 2 + 28);
    g.lineStyle(2, 0x8f8769, 0.22);
    g.lineBetween(0, roadTop, width, roadTop);
    g.lineBetween(0, roadTop + roadHeight, width, roadTop + roadHeight);
  } else if (era === 'modern') {
    // Double asphalt curbs + dashed yellow centerline + crosswalk
    g.fillStyle(0x4c535b, 0.6);
    g.fillRect(0, roadTop - 6, width, 6);
    g.fillRect(0, roadTop + roadHeight, width, 6);
    g.lineStyle(3, 0xd9b84e, 0.55);
    for (let x = 18; x < width; x += 68) {
      g.lineBetween(x, height / 2, x + 34, height / 2);
    }
    // Crosswalk bars near center
    const midX = width / 2;
    g.fillStyle(0xd8dde0, 0.22);
    for (let y = roadTop + 14; y < roadTop + roadHeight - 14; y += 22) {
      g.fillRect(midX - 18, y, 36, 10);
    }
  } else {
    // Illuminated sci-fi tactical corridor
    g.lineStyle(3, 0x62f2ff, 0.48);
    g.lineBetween(0, roadTop, width, roadTop);
    g.lineBetween(0, roadTop + roadHeight, width, roadTop + roadHeight);
    g.lineStyle(2, 0x62f2ff, 0.22);
    for (let x = 24; x < width; x += 80) {
      g.lineBetween(x, height / 2, x + 40, height / 2);
      g.lineBetween(x + 12, height / 2 - 14, x + 28, height / 2);
      g.lineBetween(x + 12, height / 2 + 14, x + 28, height / 2);
    }
  }

  // Outer tactical frame border
  g.lineStyle(8, theme.borderColor, 1);
  g.strokeRect(4, 4, width - 8, height - 8);
  g.lineStyle(1.5, era === 'future' ? 0x62f2ff : 0xffffff, era === 'future' ? 0.28 : 0.08);
  g.strokeRect(10, 10, width - 20, height - 20);
}
