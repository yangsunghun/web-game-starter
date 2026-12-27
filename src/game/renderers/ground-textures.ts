import type Phaser from 'phaser';
import { ERA_THEMES } from '../../domain/eras';
import type { BattlefieldConfig } from '../../domain/maps';
import type { EraId } from '../../domain/types';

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
  const texScale = 2;
  const tex = scene.textures.createCanvas(key, size * texScale, size * texScale);
  if (!tex) return null;

  const ctx = tex.getContext();
  ctx.scale(texScale, texScale);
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
    scene.add
      .tileSprite(0, 0, width, height, key)
      .setOrigin(0, 0)
      .setTileScale(0.5, 0.5)
      .setDepth(0);
  } else {
    const fallback = scene.add.graphics().setDepth(0);
    fallback.fillStyle(theme.groundColor, 1);
    fallback.fillRect(0, 0, width, height);
  }

  const g = scene.add.graphics().setDepth(0.5);

  for (const z of mapConfig.zones ?? []) {
    const left = z.x - z.width / 2;
    const top = z.y - z.height / 2;

    if (z.kind === 'sand') {
      g.fillStyle(0xb7a070, 0.88);
      g.fillRect(left, top, z.width, z.height);
      // Wet sand transition along bottom/top edges
      g.fillStyle(0x8e7951, 0.55);
      g.fillRect(left, top + z.height - 26, z.width, 26);
      // Organic sand ripples / grit patches
      const patchCount = Math.max(8, Math.floor((z.width * z.height) / 14000));
      const rng = mulberry32(Math.round(z.x * 13 + z.y * 7));
      for (let i = 0; i < patchCount; i += 1) {
        const px = left + rng() * z.width;
        const py = top + rng() * (z.height - 14);
        g.fillStyle(rng() > 0.5 ? 0xcab586 : 0x9c8659, 0.32);
        g.fillEllipse(px, py, 24 + rng() * 44, 10 + rng() * 18);
      }
      g.lineStyle(2, 0x736341, 0.4);
      g.lineBetween(left, top, left + z.width, top);
    } else if (z.kind === 'water') {
      g.fillStyle(0x1b4254, 0.96);
      g.fillRect(left, top, z.width, z.height);
      g.fillStyle(0x163646, 0.72);
      g.fillRect(left + 12, top + 10, Math.max(0, z.width - 24), Math.max(0, z.height - 20));
      // Soft shoreline foam bands
      g.lineStyle(4, 0xd8ecee, 0.28);
      g.strokeRect(left + 2, top + 2, Math.max(0, z.width - 4), Math.max(0, z.height - 4));
      // Horizontal wave glints
      const rng = mulberry32(Math.round(z.x * 19 + z.y * 11));
      const waveCount = Math.max(6, Math.floor((z.width * z.height) / 9000));
      g.lineStyle(2, 0x9ad1e0, 0.22);
      for (let i = 0; i < waveCount; i += 1) {
        const wx = left + 10 + rng() * Math.max(10, z.width - 40);
        const wy = top + 10 + rng() * Math.max(10, z.height - 20);
        const wl = 14 + rng() * 24;
        g.lineBetween(wx, wy, Math.min(left + z.width - 8, wx + wl), wy);
      }
    } else if (z.kind === 'coolant') {
      g.fillStyle(0x0e2a3a, 0.96);
      g.fillRect(left, top, z.width, z.height);
      g.fillStyle(0x1b6d8a, 0.55);
      g.fillRect(left + 10, top + 10, Math.max(0, z.width - 20), Math.max(0, z.height - 20));
      g.fillStyle(0x45d2ec, 0.22);
      for (let y = top + 18; y < top + z.height - 14; y += 26) {
        g.fillRect(left + 16, y, Math.max(0, z.width - 32), 4);
      }
      g.lineStyle(3, 0x62f2ff, 0.72);
      g.strokeRect(left + 1.5, top + 1.5, z.width - 3, z.height - 3);
    } else if (z.kind === 'bridge') {
      // Drop shadow onto water/coolant underneath
      g.fillStyle(0x060b0f, 0.48);
      g.fillRect(left + 5, top + 6, z.width, z.height);
      if (era === 'ww2') {
        g.fillStyle(0x6c5439, 1);
        g.fillRect(left, top, z.width, z.height);
        g.lineStyle(2, 0x3b2c1b, 0.6);
        const horiz = z.width >= z.height;
        if (horiz) {
          for (let x = left + 12; x < left + z.width; x += 14) {
            g.lineBetween(x, top + 2, x, top + z.height - 2);
          }
        } else {
          for (let y = top + 12; y < top + z.height; y += 14) {
            g.lineBetween(left + 2, y, left + z.width - 2, y);
          }
        }
      } else {
        g.fillStyle(era === 'future' ? 0x2c3c4f : 0x454b52, 1);
        g.fillRect(left, top, z.width, z.height);
        const accent = era === 'future' ? 0x62f2ff : 0xd9b84e;
        g.lineStyle(2, accent, 0.55);
        if (z.width >= z.height) {
          for (let x = left + 16; x < left + z.width - 16; x += 48) {
            g.lineBetween(x, z.y, x + 24, z.y);
          }
        } else {
          for (let y = top + 16; y < top + z.height - 16; y += 48) {
            g.lineBetween(z.x, y, z.x, y + 24);
          }
        }
      }
      // Side railings
      g.lineStyle(4, era === 'future' ? 0x62f2ff : 0x232629, 0.85);
      if (z.width >= z.height) {
        g.lineBetween(left, top + 2, left + z.width, top + 2);
        g.lineBetween(left, top + z.height - 2, left + z.width, top + z.height - 2);
      } else {
        g.lineBetween(left + 2, top, left + 2, top + z.height);
        g.lineBetween(left + z.width - 2, top, left + z.width - 2, top + z.height);
      }
    } else if (z.kind === 'road_h' || z.kind === 'road_v') {
      const horiz = z.kind === 'road_h';
      g.fillStyle(theme.roadColor, era === 'ww2' ? 0.55 : 0.72);
      g.fillRect(left, top, z.width, z.height);
      if (era === 'ww2') {
        g.lineStyle(6, 0x28261c, 0.24);
        if (horiz) {
          g.lineBetween(left, z.y - z.height * 0.2, left + z.width, z.y - z.height * 0.2);
          g.lineBetween(left, z.y + z.height * 0.2, left + z.width, z.y + z.height * 0.2);
        } else {
          g.lineBetween(z.x - z.width * 0.2, top, z.x - z.width * 0.2, top + z.height);
          g.lineBetween(z.x + z.width * 0.2, top, z.x + z.width * 0.2, top + z.height);
        }
      } else {
        g.fillStyle(era === 'future' ? 0x304c61 : 0x565d65, 0.6);
        if (horiz) {
          g.fillRect(left, top - 4, z.width, 4);
          g.fillRect(left, top + z.height, z.width, 4);
          g.lineStyle(2.5, era === 'future' ? 0x62f2ff : 0xd9b84e, 0.52);
          for (let x = left + 16; x < left + z.width - 12; x += 62) {
            g.lineBetween(x, z.y, Math.min(left + z.width - 6, x + 30), z.y);
          }
        } else {
          g.fillRect(left - 4, top, 4, z.height);
          g.fillRect(left + z.width, top, 4, z.height);
          g.lineStyle(2.5, era === 'future' ? 0x62f2ff : 0xd9b84e, 0.52);
          for (let y = top + 16; y < top + z.height - 12; y += 62) {
            g.lineBetween(z.x, y, z.x, Math.min(top + z.height - 6, y + 30));
          }
        }
      }
    } else if (z.kind === 'plaza') {
      g.fillStyle(era === 'future' ? 0x263547 : era === 'modern' ? 0x454b52 : 0x4c4a3e, 0.92);
      g.fillRect(left, top, z.width, z.height);
      g.lineStyle(1, era === 'future' ? 0x62f2ff : 0x26292b, era === 'future' ? 0.16 : 0.32);
      for (let x = left; x <= left + z.width; x += 40) {
        g.lineBetween(x, top, x, top + z.height);
      }
      for (let y = top; y <= top + z.height; y += 40) {
        g.lineBetween(left, y, left + z.width, y);
      }
      g.lineStyle(3, era === 'future' ? 0x62f2ff : 0x242824, era === 'future' ? 0.45 : 0.72);
      g.strokeRect(left + 1.5, top + 1.5, z.width - 3, z.height - 3);
    } else if (z.kind === 'indoor') {
      const floorColor = era === 'ww2' ? 0x373b36 : era === 'modern' ? 0x41464c : 0x202d3c;
      const gridColor = era === 'ww2' ? 0x252823 : era === 'modern' ? 0x2e3338 : 0x62f2ff;
      g.fillStyle(floorColor, 0.96);
      g.fillRect(left, top, z.width, z.height);
      g.lineStyle(1, gridColor, era === 'future' ? 0.14 : 0.34);
      const step = era === 'modern' ? 24 : 36;
      for (let x = left; x <= left + z.width; x += step) {
        g.lineBetween(x, top, x, top + z.height);
      }
      for (let y = top; y <= top + z.height; y += step) {
        g.lineBetween(left, y, left + z.width, y);
      }
      // Crisp dark threshold frame so interiors separate cleanly from outside
      g.lineStyle(4, 0x111510, 0.85);
      g.strokeRect(left + 2, top + 2, z.width - 4, z.height - 4);
    } else if (z.kind === 'trench') {
      g.fillStyle(theme.trenchColor, 0.72);
      g.fillRect(left, top, z.width, z.height);
      const vertical = z.height >= z.width;
      g.lineStyle(2, 0x5c4b33, 0.42);
      if (vertical) {
        for (let y = top + 12; y < top + z.height - 8; y += 22) {
          g.lineBetween(left + 10, y, left + z.width - 10, y);
        }
      } else {
        for (let x = left + 12; x < left + z.width - 8; x += 22) {
          g.lineBetween(x, top + 10, x, top + z.height - 10);
        }
      }
      g.lineStyle(3, 0x211c14, 0.68);
      g.strokeRect(left, top, z.width, z.height);
    } else if (z.kind === 'crater') {
      const rx = z.width / 2;
      const ry = z.height / 2;
      g.fillStyle(0x2a261d, 0.62);
      g.fillEllipse(z.x, z.y, z.width, z.height);
      g.fillStyle(0x181510, 0.68);
      g.fillEllipse(z.x, z.y, z.width * 0.62, z.height * 0.62);
      g.lineStyle(2, 0x5b513a, 0.34);
      g.strokeEllipse(z.x, z.y, Math.max(4, rx * 1.9), Math.max(4, ry * 1.9));
    } else if (z.kind === 'bamboo') {
      g.fillStyle(0x2c4a2b, 0.88);
      g.fillRect(left, top, z.width, z.height);
      const rng = mulberry32(Math.round(z.x * 29 + z.y * 17));
      const stalks = Math.max(10, Math.floor((z.width * z.height) / 3600));
      for (let i = 0; i < stalks; i += 1) {
        const bx = left + 8 + rng() * Math.max(8, z.width - 16);
        const by = top + 8 + rng() * Math.max(8, z.height - 16);
        g.fillStyle(0x172b17, 0.55);
        g.fillCircle(bx + 2, by + 3, 5 + rng() * 3);
        g.fillStyle(rng() > 0.45 ? 0x557e3f : 0x6f9952, 0.9);
        g.fillCircle(bx, by, 4 + rng() * 2.5);
      }
      g.lineStyle(2, 0x1d331d, 0.65);
      g.strokeRect(left, top, z.width, z.height);
    } else if (z.kind === 'shrine_floor') {
      g.fillStyle(0x6e2b23, 0.94);
      g.fillRect(left, top, z.width, z.height);
      g.fillStyle(0x4f3526, 0.82);
      g.fillRect(left + 10, top + 10, Math.max(0, z.width - 20), Math.max(0, z.height - 20));
      g.lineStyle(1.5, 0x2f1e14, 0.5);
      for (let x = left + 22; x < left + z.width - 12; x += 22) {
        g.lineBetween(x, top + 10, x, top + z.height - 10);
      }
      g.lineStyle(4, 0xb83828, 0.9);
      g.strokeRect(left + 2, top + 2, Math.max(0, z.width - 4), Math.max(0, z.height - 4));
    } else if (z.kind === 'snow') {
      g.fillStyle(0xcfdbe3, 0.92);
      g.fillRect(left, top, z.width, z.height);
      const rng = mulberry32(Math.round(z.x * 31 + z.y * 13));
      const drifts = Math.max(8, Math.floor((z.width * z.height) / 14000));
      for (let i = 0; i < drifts; i += 1) {
        const px = left + rng() * z.width;
        const py = top + rng() * z.height;
        g.fillStyle(rng() > 0.5 ? 0xe5eef2 : 0xb0c2cf, 0.45);
        g.fillEllipse(px, py, 32 + rng() * 54, 14 + rng() * 24);
      }
      g.lineStyle(2, 0x8ea3b3, 0.35);
      g.strokeRect(left, top, z.width, z.height);
    } else if (z.kind === 'rail_track' || z.kind === 'subway_track') {
      const isSubway = z.kind === 'subway_track';
      g.fillStyle(isSubway ? 0x1c2026 : 0x453d34, 0.95);
      g.fillRect(left, top, z.width, z.height);
      const horiz = z.width >= z.height;
      g.lineStyle(4, isSubway ? 0x2f2d2a : 0x38281c, 0.85);
      if (horiz) {
        for (let x = left + 10; x < left + z.width - 6; x += 22) {
          g.lineBetween(x, top + 8, x, top + z.height - 8);
        }
        g.lineStyle(3, isSubway ? 0x8f9aa6 : 0x9aa0a6, 0.92);
        g.lineBetween(left, top + z.height * 0.28, left + z.width, top + z.height * 0.28);
        g.lineBetween(left, top + z.height * 0.72, left + z.width, top + z.height * 0.72);
      } else {
        for (let y = top + 10; y < top + z.height - 6; y += 22) {
          g.lineBetween(left + 8, y, left + z.width - 8, y);
        }
        g.lineStyle(3, isSubway ? 0x8f9aa6 : 0x9aa0a6, 0.92);
        g.lineBetween(left + z.width * 0.28, top, left + z.width * 0.28, top + z.height);
        g.lineBetween(left + z.width * 0.72, top, left + z.width * 0.72, top + z.height);
      }
      if (isSubway) {
        g.lineStyle(3, 0xd4a438, 0.65);
        g.strokeRect(left + 1.5, top + 1.5, z.width - 3, z.height - 3);
      }
    } else if (z.kind === 'ship_deck') {
      g.fillStyle(0x3b4852, 0.96);
      g.fillRect(left, top, z.width, z.height);
      g.lineStyle(1.5, 0x28323a, 0.55);
      for (let x = left + 48; x < left + z.width; x += 48) {
        g.lineBetween(x, top, x, top + z.height);
      }
      for (let y = top + 48; y < top + z.height; y += 48) {
        g.lineBetween(left, y, left + z.width, y);
      }
      g.lineStyle(5, 0x944134, 0.85);
      g.strokeRect(left + 2.5, top + 2.5, z.width - 5, z.height - 5);
    } else if (z.kind === 'conveyor') {
      g.fillStyle(0x212830, 0.96);
      g.fillRect(left, top, z.width, z.height);
      const horiz = z.width >= z.height;
      g.lineStyle(3, 0x3b4b59, 0.78);
      if (horiz) {
        for (let x = left + 12; x < left + z.width - 6; x += 20) {
          g.lineBetween(x, top + 6, x, top + z.height - 6);
        }
      } else {
        for (let y = top + 12; y < top + z.height - 6; y += 20) {
          g.lineBetween(left + 6, y, left + z.width - 6, y);
        }
      }
      g.lineStyle(2.5, 0xffaa33, 0.65);
      g.strokeRect(left + 1, top + 1, z.width - 2, z.height - 2);
    }
  }

  // Outer tactical frame border
  g.lineStyle(8, theme.borderColor, 1);
  g.strokeRect(4, 4, width - 8, height - 8);
  g.lineStyle(1.5, era === 'future' ? 0x62f2ff : 0xffffff, era === 'future' ? 0.28 : 0.08);
  g.strokeRect(10, 10, width - 20, height - 20);
}
