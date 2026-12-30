import type Phaser from 'phaser';
import { COVER_STATS } from '../../core/cover/cover-system';
import { ERA_THEMES } from '../../domain/eras';
import type { BattlefieldConfig } from '../../domain/maps';
import type { EraId } from '../../domain/types';
import { drawCoverToContext } from './cover-textures';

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

function drawNoiseDots(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  count: number,
  rng: () => number,
  darkColor: string,
  lightColor: string,
  maxSize = 2.4,
) {
  for (let i = 0; i < count; i += 1) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    const s = 0.8 + rng() * (maxSize - 0.8);
    ctx.fillStyle = rng() > 0.48 ? darkColor : lightColor;
    ctx.fillRect(px, py, s, s);
  }
}

function drawInsetShadow(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  w: number,
  h: number,
  size: number,
  alpha: number,
) {
  const s = Math.min(size, w * 0.45, h * 0.45);
  if (s <= 0) return;

  const gTop = ctx.createLinearGradient(0, top, 0, top + s);
  gTop.addColorStop(0, `rgba(6, 9, 6, ${alpha})`);
  gTop.addColorStop(1, 'rgba(6, 9, 6, 0)');
  ctx.fillStyle = gTop;
  ctx.fillRect(left, top, w, s);

  const gLeft = ctx.createLinearGradient(left, 0, left + s, 0);
  gLeft.addColorStop(0, `rgba(6, 9, 6, ${alpha * 0.92})`);
  gLeft.addColorStop(1, 'rgba(6, 9, 6, 0)');
  ctx.fillStyle = gLeft;
  ctx.fillRect(left, top, s, h);

  const gBot = ctx.createLinearGradient(0, top + h, 0, top + h - s * 0.7);
  gBot.addColorStop(0, `rgba(6, 9, 6, ${alpha * 0.55})`);
  gBot.addColorStop(1, 'rgba(6, 9, 6, 0)');
  ctx.fillStyle = gBot;
  ctx.fillRect(left, top + h - s * 0.7, w, s * 0.7);

  const gRight = ctx.createLinearGradient(left + w, 0, left + w - s * 0.7, 0);
  gRight.addColorStop(0, `rgba(6, 9, 6, ${alpha * 0.5})`);
  gRight.addColorStop(1, 'rgba(6, 9, 6, 0)');
  ctx.fillStyle = gRight;
  ctx.fillRect(left + w - s * 0.7, top, s * 0.7, h);
}

export function paintGroundTexture(ctx: CanvasRenderingContext2D, era: EraId): void {
  const size = 256;
  const rng = mulberry32(era === 'ww2' ? 194402 : era === 'modern' ? 202402 : 208802);

  if (era === 'ww2') {
    const baseGrad = ctx.createLinearGradient(0, 0, size, size);
    baseGrad.addColorStop(0, '#414735');
    baseGrad.addColorStop(0.5, '#3b4130');
    baseGrad.addColorStop(1, '#363b2b');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    // Soft organic mud, dry earth, and moss blotches
    for (let i = 0; i < 64; i += 1) {
      const cx = rng() * size;
      const cy = rng() * size;
      const r = 12 + rng() * 34;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      const tone = rng();
      if (tone < 0.4) {
        g.addColorStop(0, 'rgba(42, 40, 28, 0.34)');
        g.addColorStop(1, 'rgba(42, 40, 28, 0)');
      } else if (tone < 0.75) {
        g.addColorStop(0, 'rgba(84, 76, 48, 0.24)');
        g.addColorStop(1, 'rgba(84, 76, 48, 0)');
      } else {
        g.addColorStop(0, 'rgba(72, 92, 52, 0.24)');
        g.addColorStop(1, 'rgba(72, 92, 52, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    drawNoiseDots(
      ctx,
      0,
      0,
      size,
      size,
      900,
      rng,
      'rgba(20, 22, 14, 0.3)',
      'rgba(130, 122, 86, 0.18)',
      2.3,
    );

    // Fine grass blades & twigs
    ctx.lineWidth = 1;
    for (let i = 0; i < 60; i += 1) {
      const gx = rng() * size;
      const gy = rng() * size;
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(96, 112, 64, 0.28)' : 'rgba(64, 56, 36, 0.24)';
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + (rng() - 0.5) * 7, gy - 2 - rng() * 5);
      ctx.stroke();
    }
  } else if (era === 'modern') {
    const baseGrad = ctx.createLinearGradient(0, 0, size, size);
    baseGrad.addColorStop(0, '#343b42');
    baseGrad.addColorStop(0.5, '#2d3339');
    baseGrad.addColorStop(1, '#292e34');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    // Weathered oil & damp concrete mottling
    for (let i = 0; i < 36; i += 1) {
      const cx = rng() * size;
      const cy = rng() * size;
      const r = 14 + rng() * 38;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, rng() > 0.5 ? 'rgba(18, 21, 25, 0.32)' : 'rgba(105, 114, 122, 0.12)');
      g.addColorStop(1, 'rgba(18, 21, 25, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Recessed expansion joints
    ctx.strokeStyle = 'rgba(14, 17, 21, 0.5)';
    ctx.lineWidth = 2;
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
    ctx.strokeStyle = 'rgba(165, 178, 190, 0.08)';
    ctx.lineWidth = 1;
    for (let p = 2; p < size; p += 128) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    drawNoiseDots(
      ctx,
      0,
      0,
      size,
      size,
      1100,
      rng,
      'rgba(14, 17, 20, 0.36)',
      'rgba(148, 158, 168, 0.16)',
      1.9,
    );

    // Hairline cracks
    ctx.strokeStyle = 'rgba(12, 15, 18, 0.48)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i += 1) {
      let cx = rng() * size;
      let cy = rng() * size;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 5; s += 1) {
        cx += (rng() - 0.5) * 28;
        cy += (rng() - 0.5) * 28;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  } else {
    // Future brushed titanium industrial decking
    ctx.fillStyle = '#141d28';
    ctx.fillRect(0, 0, size, size);

    const tile = 64;
    for (let tx = 0; tx < size; tx += tile) {
      for (let ty = 0; ty < size; ty += tile) {
        const checker = (tx / tile + ty / tile) % 2 === 0;
        const pGrad = ctx.createLinearGradient(tx, ty, tx + tile, ty + tile);
        pGrad.addColorStop(0, checker ? '#212d3d' : '#1b2635');
        pGrad.addColorStop(1, checker ? '#182230' : '#141d29');
        ctx.fillStyle = pGrad;
        ctx.fillRect(tx + 2, ty + 2, tile - 4, tile - 4);

        // Top-left bevel sheen & dark seam
        ctx.strokeStyle = 'rgba(116, 232, 255, 0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tx + 2.5, ty + tile - 2.5);
        ctx.lineTo(tx + 2.5, ty + 2.5);
        ctx.lineTo(tx + tile - 2.5, ty + 2.5);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(5, 8, 12, 0.72)';
        ctx.strokeRect(tx + 0.5, ty + 0.5, tile - 1, tile - 1);

        // Countersunk corner hex bolts
        for (const [rx, ry] of [
          [tx + 6, ty + 6],
          [tx + tile - 6, ty + 6],
          [tx + 6, ty + tile - 6],
          [tx + tile - 6, ty + tile - 6],
        ] as const) {
          ctx.fillStyle = 'rgba(8, 12, 18, 0.75)';
          ctx.beginPath();
          ctx.arc(rx, ry, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(150, 195, 220, 0.35)';
          ctx.fillRect(rx - 0.8, ry - 0.8, 1.2, 1.2);
        }
      }
    }

    // Horizontal brushed metal grain
    for (let y = 0; y < size; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(170, 220, 245, 0.03)' : 'rgba(6, 10, 16, 0.05)';
      ctx.fillRect(0, y, size, 1);
    }

    // Subtle recessed floor vent
    ctx.fillStyle = '#0c121a';
    ctx.fillRect(76, 82, 40, 24);
    ctx.strokeStyle = 'rgba(98, 242, 255, 0.22)';
    ctx.strokeRect(76.5, 82.5, 39, 23);
    for (let vx = 80; vx < 114; vx += 6) {
      ctx.fillStyle = 'rgba(50, 130, 155, 0.32)';
      ctx.fillRect(vx, 86, 3, 16);
    }
  }
}

const groundCanvasCache = new Map<EraId, HTMLCanvasElement>();

export function createGroundCanvas(era: EraId): HTMLCanvasElement {
  const cached = groundCanvasCache.get(era);
  if (cached) return cached;

  const size = 256;
  const texScale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = size * texScale;
  canvas.height = size * texScale;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(texScale, texScale);
    paintGroundTexture(ctx, era);
  }
  groundCanvasCache.set(era, canvas);
  return canvas;
}

export function ensureGroundTexture(scene: Phaser.Scene, era: EraId): string | null {
  const key = `ground-${era}-v2`;
  if (scene.textures.exists(key)) return key;

  const size = 256;
  const texScale = 2;
  const tex = scene.textures.createCanvas(key, size * texScale, size * texScale);
  if (!tex) return null;

  const ctx = tex.getContext();
  ctx.scale(texScale, texScale);
  paintGroundTexture(ctx, era);
  tex.refresh();
  return key;
}

const MAP_LAYER_KEY = 'battlefield-map-layer';
let cachedMapSignature = '';

function buildMapSignature(mapConfig: BattlefieldConfig, era: EraId, scale: number): string {
  return [
    era,
    mapConfig.mode,
    mapConfig.theater,
    mapConfig.width,
    mapConfig.height,
    Math.round(scale * 100),
    mapConfig.playerSpawn.x,
    mapConfig.playerSpawn.y,
    mapConfig.zones?.length ?? 0,
    mapConfig.covers.length,
    mapConfig.covers[0]?.x ?? 0,
    mapConfig.covers[0]?.y ?? 0,
  ].join('|');
}

export function paintBattlefieldMarkings(
  ctx: CanvasRenderingContext2D,
  mapConfig: BattlefieldConfig,
  era: EraId,
  groundCanvas: HTMLCanvasElement | undefined,
  canvasScale = 1,
  scene?: Phaser.Scene,
  propImages?: ReadonlyMap<string, CanvasImageSource>,
): void {
  const { width, height } = mapConfig;
  const theme = ERA_THEMES[era];
  ctx.save();
  ctx.scale(canvasScale, canvasScale);

  // Bake tiled ground texture directly into MAP_LAYER_KEY (single opaque WebGL quad!)
  const pattern = groundCanvas ? ctx.createPattern(groundCanvas, 'repeat') : null;
  if (pattern) {
    ctx.save();
    ctx.scale(0.5, 0.5);
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width * 2, height * 2);
    ctx.restore();
  } else {
    ctx.fillStyle = `#${theme.groundColor.toString(16).padStart(6, '0')}`;
    ctx.fillRect(0, 0, width, height);
  }

  // Subtle global ambient grit over the tiled base so repetition disappears
  const envRng = mulberry32(
    width * 31 + height * 17 + (era === 'ww2' ? 1 : era === 'modern' ? 2 : 3),
  );
  for (let i = 0; i < 42; i += 1) {
    const cx = envRng() * width;
    const cy = envRng() * height;
    const r = 45 + envRng() * 110;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    const dark = envRng() > 0.42;
    if (era === 'future') {
      g.addColorStop(0, dark ? 'rgba(6, 10, 18, 0.24)' : 'rgba(54, 155, 195, 0.08)');
    } else if (era === 'modern') {
      g.addColorStop(0, dark ? 'rgba(14, 17, 22, 0.22)' : 'rgba(120, 128, 136, 0.08)');
    } else {
      g.addColorStop(0, dark ? 'rgba(22, 20, 12, 0.22)' : 'rgba(104, 96, 62, 0.12)');
    }
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const z of mapConfig.zones ?? []) {
    const left = z.x - z.width / 2;
    const top = z.y - z.height / 2;
    const rng = mulberry32(Math.round(z.x * 13 + z.y * 29 + z.width * 7));

    if (z.kind === 'sand') {
      const grad = ctx.createLinearGradient(left, top, left, top + z.height);
      grad.addColorStop(0, '#bba474');
      grad.addColorStop(0.75, '#a89060');
      grad.addColorStop(1, '#7d6945');
      ctx.fillStyle = grad;
      ctx.fillRect(left, top, z.width, z.height);

      // Soft sculpted dune ripples
      for (let i = 0; i < Math.max(12, Math.floor((z.width * z.height) / 9000)); i += 1) {
        const px = left + rng() * z.width;
        const py = top + rng() * (z.height - 16);
        const rx = 28 + rng() * 58;
        const ry = 8 + rng() * 14;
        const rg = ctx.createRadialGradient(px, py, 0, px, py, rx);
        rg.addColorStop(0, rng() > 0.5 ? 'rgba(222, 202, 152, 0.28)' : 'rgba(120, 98, 60, 0.22)');
        rg.addColorStop(1, 'rgba(160, 138, 92, 0)');
        ctx.fillStyle = rg;
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(1, ry / rx);
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawNoiseDots(
        ctx,
        left,
        top,
        z.width,
        z.height,
        Math.min(700, Math.floor((z.width * z.height) / 360)),
        rng,
        'rgba(86, 70, 40, 0.34)',
        'rgba(235, 222, 182, 0.28)',
        2.1,
      );
      drawInsetShadow(ctx, left, top, z.width, z.height, 14, 0.28);
    } else if (z.kind === 'water') {
      const grad = ctx.createLinearGradient(left, top, left + z.width, top + z.height);
      grad.addColorStop(0, '#173847');
      grad.addColorStop(0.5, '#1d4b5e');
      grad.addColorStop(1, '#122f3c');
      ctx.fillStyle = grad;
      ctx.fillRect(left, top, z.width, z.height);

      // Bathymetric darker troughs
      for (let i = 0; i < Math.max(8, Math.floor((z.width * z.height) / 14000)); i += 1) {
        const cx = left + rng() * z.width;
        const cy = top + rng() * z.height;
        const r = 34 + rng() * 68;
        const wg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        wg.addColorStop(0, rng() > 0.45 ? 'rgba(9, 26, 36, 0.38)' : 'rgba(66, 150, 178, 0.16)');
        wg.addColorStop(1, 'rgba(18, 52, 68, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Layered translucent wave crests & seafoam edge
      ctx.lineCap = 'round';
      for (let i = 0; i < Math.max(12, Math.floor((z.width * z.height) / 5200)); i += 1) {
        const wx = left + 12 + rng() * Math.max(10, z.width - 42);
        const wy = top + 10 + rng() * Math.max(10, z.height - 20);
        const wl = 14 + rng() * 32;
        ctx.strokeStyle = rng() > 0.35 ? 'rgba(164, 218, 232, 0.2)' : 'rgba(220, 244, 248, 0.26)';
        ctx.lineWidth = 1.2 + rng() * 1.4;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + wl * 0.5, wy - 2.5, wx + wl, wy);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(218, 240, 245, 0.28)';
      ctx.lineWidth = 5;
      ctx.strokeRect(left + 2.5, top + 2.5, Math.max(0, z.width - 5), Math.max(0, z.height - 5));
      drawInsetShadow(ctx, left, top, z.width, z.height, 18, 0.42);
    } else if (z.kind === 'coolant') {
      const grad = ctx.createRadialGradient(
        z.x,
        z.y,
        Math.min(z.width, z.height) * 0.1,
        z.x,
        z.y,
        Math.max(z.width, z.height) * 0.65,
      );
      grad.addColorStop(0, '#135a73');
      grad.addColorStop(0.65, '#0b3244');
      grad.addColorStop(1, '#071d29');
      ctx.fillStyle = grad;
      ctx.fillRect(left, top, z.width, z.height);

      // Submerged containment grille lines
      ctx.strokeStyle = 'rgba(84, 224, 248, 0.16)';
      ctx.lineWidth = 1;
      for (let x = left + 16; x < left + z.width - 8; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, top + 4);
        ctx.lineTo(x, top + z.height - 4);
        ctx.stroke();
      }
      for (let y = top + 16; y < top + z.height - 8; y += 28) {
        ctx.beginPath();
        ctx.moveTo(left + 4, y);
        ctx.lineTo(left + z.width - 4, y);
        ctx.stroke();
      }

      // Luminous energy caustic ribbons
      for (let y = top + 22; y < top + z.height - 16; y += 30) {
        const lg = ctx.createLinearGradient(left, y, left + z.width, y);
        lg.addColorStop(0, 'rgba(98, 242, 255, 0)');
        lg.addColorStop(0.5, 'rgba(98, 242, 255, 0.24)');
        lg.addColorStop(1, 'rgba(98, 242, 255, 0)');
        ctx.fillStyle = lg;
        ctx.fillRect(left + 8, y, Math.max(0, z.width - 16), 4);
      }

      drawInsetShadow(ctx, left, top, z.width, z.height, 20, 0.56);
      ctx.save();
      ctx.shadowColor = '#62f2ff';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = 'rgba(98, 242, 255, 0.78)';
      ctx.lineWidth = 2.6;
      ctx.strokeRect(left + 1.5, top + 1.5, z.width - 3, z.height - 3);
      ctx.restore();
    } else if (z.kind === 'bridge') {
      // Soft drop shadow onto water/coolant below
      ctx.fillStyle = 'rgba(4, 8, 12, 0.58)';
      ctx.fillRect(left + 6, top + 8, z.width, z.height);

      const horiz = z.width >= z.height;
      if (era === 'ww2') {
        const grad = horiz
          ? ctx.createLinearGradient(0, top, 0, top + z.height)
          : ctx.createLinearGradient(left, 0, left + z.width, 0);
        grad.addColorStop(0, '#7d6243');
        grad.addColorStop(0.5, '#685035');
        grad.addColorStop(1, '#4c3a25');
        ctx.fillStyle = grad;
        ctx.fillRect(left, top, z.width, z.height);

        // Weathered timber planks with wood seams
        const step = 12;
        if (horiz) {
          for (let x = left + step; x < left + z.width; x += step) {
            ctx.fillStyle = rng() > 0.5 ? 'rgba(35, 24, 14, 0.25)' : 'rgba(150, 122, 86, 0.14)';
            ctx.fillRect(x - step, top + 3, step - 1, z.height - 6);
            ctx.fillStyle = 'rgba(28, 20, 11, 0.65)';
            ctx.fillRect(x, top + 2, 1.4, z.height - 4);
          }
        } else {
          for (let y = top + step; y < top + z.height; y += step) {
            ctx.fillStyle = rng() > 0.5 ? 'rgba(35, 24, 14, 0.25)' : 'rgba(150, 122, 86, 0.14)';
            ctx.fillRect(left + 3, y - step, z.width - 6, step - 1);
            ctx.fillStyle = 'rgba(28, 20, 11, 0.65)';
            ctx.fillRect(left + 2, y, z.width - 4, 1.4);
          }
        }
      } else {
        const grad = horiz
          ? ctx.createLinearGradient(0, top, 0, top + z.height)
          : ctx.createLinearGradient(left, 0, left + z.width, 0);
        if (era === 'future') {
          grad.addColorStop(0, '#36495f');
          grad.addColorStop(0.5, '#2b3a4d');
          grad.addColorStop(1, '#1e2a38');
        } else {
          grad.addColorStop(0, '#50565d');
          grad.addColorStop(0.5, '#42474e');
          grad.addColorStop(1, '#34393f');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(left, top, z.width, z.height);
        drawNoiseDots(
          ctx,
          left,
          top,
          z.width,
          z.height,
          Math.min(280, Math.floor((z.width * z.height) / 140)),
          rng,
          'rgba(10, 14, 18, 0.3)',
          'rgba(180, 195, 210, 0.14)',
          1.6,
        );
        ctx.strokeStyle =
          era === 'future' ? 'rgba(98, 242, 255, 0.55)' : 'rgba(220, 186, 76, 0.55)';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([22, 22]);
        ctx.beginPath();
        if (horiz) {
          ctx.moveTo(left + 12, z.y);
          ctx.lineTo(left + z.width - 12, z.y);
        } else {
          ctx.moveTo(z.x, top + 12);
          ctx.lineTo(z.x, top + z.height - 12);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Guardrails with metallic highlight
      const railColor = era === 'future' ? '#58e3f5' : era === 'ww2' ? '#3a2b1a' : '#262a2e';
      ctx.fillStyle = railColor;
      if (horiz) {
        ctx.fillRect(left, top, z.width, 5);
        ctx.fillRect(left, top + z.height - 5, z.width, 5);
      } else {
        ctx.fillRect(left, top, 5, z.height);
        ctx.fillRect(left + z.width - 5, top, 5, z.height);
      }
    } else if (z.kind === 'road_h' || z.kind === 'road_v') {
      const horiz = z.kind === 'road_h';
      ctx.fillStyle =
        era === 'ww2'
          ? 'rgba(62, 58, 42, 0.62)'
          : era === 'future'
            ? 'rgba(30, 44, 58, 0.9)'
            : 'rgba(42, 46, 51, 0.92)';
      ctx.fillRect(left, top, z.width, z.height);
      drawNoiseDots(
        ctx,
        left,
        top,
        z.width,
        z.height,
        Math.min(500, Math.floor((z.width * z.height) / 360)),
        rng,
        'rgba(10, 12, 14, 0.34)',
        'rgba(145, 155, 165, 0.14)',
        1.8,
      );

      // Darkened tire tracks running along lanes
      ctx.fillStyle = era === 'ww2' ? 'rgba(32, 26, 16, 0.28)' : 'rgba(12, 15, 18, 0.26)';
      if (horiz) {
        ctx.fillRect(left, z.y - z.height * 0.22, z.width, 10);
        ctx.fillRect(left, z.y + z.height * 0.14, z.width, 10);
      } else {
        ctx.fillRect(z.x - z.width * 0.22, top, 10, z.height);
        ctx.fillRect(z.x + z.width * 0.14, top, 10, z.height);
      }

      if (era !== 'ww2') {
        // Concrete curbs
        ctx.fillStyle = era === 'future' ? 'rgba(62, 98, 122, 0.72)' : 'rgba(98, 104, 110, 0.72)';
        if (horiz) {
          ctx.fillRect(left, top - 4, z.width, 5);
          ctx.fillRect(left, top + z.height - 1, z.width, 5);
        } else {
          ctx.fillRect(left - 4, top, 5, z.height);
          ctx.fillRect(left + z.width - 1, top, 5, z.height);
        }
        // Weathered dashed center lane line
        ctx.strokeStyle =
          era === 'future' ? 'rgba(98, 242, 255, 0.45)' : 'rgba(218, 184, 72, 0.48)';
        ctx.lineWidth = 2.8;
        ctx.setLineDash([28, 30]);
        ctx.beginPath();
        if (horiz) {
          ctx.moveTo(left + 12, z.y);
          ctx.lineTo(left + z.width - 12, z.y);
        } else {
          ctx.moveTo(z.x, top + 12);
          ctx.lineTo(z.x, top + z.height - 12);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
      drawInsetShadow(ctx, left, top, z.width, z.height, 8, 0.24);
    } else if (z.kind === 'plaza') {
      const grad = ctx.createLinearGradient(left, top, left + z.width, top + z.height);
      if (era === 'future') {
        grad.addColorStop(0, '#2a3b4e');
        grad.addColorStop(1, '#1f2d3c');
      } else if (era === 'modern') {
        grad.addColorStop(0, '#4c5258');
        grad.addColorStop(1, '#3d4248');
      } else {
        grad.addColorStop(0, '#585546');
        grad.addColorStop(1, '#444236');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(left, top, z.width, z.height);

      // Flagstone slab variations
      const tile = 44;
      for (let tx = left; tx < left + z.width; tx += tile) {
        for (let ty = top; ty < top + z.height; ty += tile) {
          const tw = Math.min(tile, left + z.width - tx);
          const th = Math.min(tile, top + z.height - ty);
          ctx.fillStyle = rng() > 0.5 ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.06)';
          ctx.fillRect(tx + 1, ty + 1, tw - 2, th - 2);
          ctx.strokeStyle =
            era === 'future' ? 'rgba(98, 242, 255, 0.14)' : 'rgba(20, 22, 20, 0.34)';
          ctx.lineWidth = 1;
          ctx.strokeRect(tx, ty, tw, th);
        }
      }
      drawNoiseDots(
        ctx,
        left,
        top,
        z.width,
        z.height,
        Math.min(480, Math.floor((z.width * z.height) / 380)),
        rng,
        'rgba(12, 14, 12, 0.28)',
        'rgba(220, 218, 205, 0.12)',
        1.8,
      );
      drawInsetShadow(ctx, left, top, z.width, z.height, 14, 0.32);
      ctx.strokeStyle = era === 'future' ? 'rgba(98, 242, 255, 0.45)' : 'rgba(28, 30, 26, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(left + 1, top + 1, z.width - 2, z.height - 2);
    } else if (z.kind === 'indoor') {
      const grad = ctx.createLinearGradient(left, top, left + z.width, top + z.height);
      if (era === 'ww2') {
        grad.addColorStop(0, '#3e423a');
        grad.addColorStop(1, '#2f322c');
      } else if (era === 'modern') {
        grad.addColorStop(0, '#484e54');
        grad.addColorStop(1, '#393e44');
      } else {
        grad.addColorStop(0, '#233242');
        grad.addColorStop(1, '#192431');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(left, top, z.width, z.height);

      // Subtle tiled interior slab joints
      const step = era === 'modern' ? 28 : 40;
      ctx.strokeStyle = era === 'future' ? 'rgba(98, 242, 255, 0.1)' : 'rgba(18, 20, 18, 0.28)';
      ctx.lineWidth = 1;
      for (let x = left; x <= left + z.width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, top + z.height);
        ctx.stroke();
      }
      for (let y = top; y <= top + z.height; y += step) {
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(left + z.width, y);
        ctx.stroke();
      }
      drawNoiseDots(
        ctx,
        left,
        top,
        z.width,
        z.height,
        Math.min(560, Math.floor((z.width * z.height) / 420)),
        rng,
        'rgba(10, 12, 10, 0.28)',
        'rgba(200, 205, 198, 0.08)',
        1.7,
      );
      // Strong recessed interior wall AO
      drawInsetShadow(ctx, left, top, z.width, z.height, 26, 0.48);
      ctx.strokeStyle = '#0e120e';
      ctx.lineWidth = 4;
      ctx.strokeRect(left + 2, top + 2, Math.max(0, z.width - 4), Math.max(0, z.height - 4));
    } else if (z.kind === 'trench') {
      // Spoil mud berm outside trench lip
      ctx.fillStyle = 'rgba(54, 46, 30, 0.46)';
      ctx.fillRect(left - 7, top - 7, z.width + 14, z.height + 14);
      ctx.fillStyle = '#332b1e';
      ctx.fillRect(left, top, z.width, z.height);

      // Timber duckboards running inside trench floor
      const vertical = z.height >= z.width;
      const step = 16;
      if (vertical) {
        for (let y = top + 8; y < top + z.height - 6; y += step) {
          ctx.fillStyle = rng() > 0.5 ? '#5e4b32' : '#503f29';
          ctx.fillRect(left + 12, y, Math.max(4, z.width - 24), step - 4);
          ctx.fillStyle = 'rgba(20, 15, 8, 0.5)';
          ctx.fillRect(left + 12, y + step - 4, Math.max(4, z.width - 24), 2);
        }
      } else {
        for (let x = left + 8; x < left + z.width - 6; x += step) {
          ctx.fillStyle = rng() > 0.5 ? '#5e4b32' : '#503f29';
          ctx.fillRect(x, top + 12, step - 4, Math.max(4, z.height - 24));
          ctx.fillStyle = 'rgba(20, 15, 8, 0.5)';
          ctx.fillRect(x + step - 4, top + 12, 2, Math.max(4, z.height - 24));
        }
      }
      drawInsetShadow(ctx, left, top, z.width, z.height, 22, 0.62);
      ctx.strokeStyle = 'rgba(24, 19, 12, 0.8)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(left + 1, top + 1, z.width - 2, z.height - 2);
    } else if (z.kind === 'crater') {
      const rx = z.width / 2;
      const ry = z.height / 2;
      ctx.save();
      ctx.translate(z.x, z.y);
      ctx.scale(1, ry / rx);
      // Outer scorched lip
      const outer = ctx.createRadialGradient(0, 0, rx * 0.25, 0, 0, rx * 1.15);
      outer.addColorStop(0, 'rgba(18, 14, 10, 0.86)');
      outer.addColorStop(0.55, 'rgba(42, 34, 24, 0.72)');
      outer.addColorStop(0.82, 'rgba(92, 78, 52, 0.34)');
      outer.addColorStop(1, 'rgba(92, 78, 52, 0)');
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(0, 0, rx * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (z.kind === 'bamboo') {
      const grad = ctx.createLinearGradient(left, top, left + z.width, top + z.height);
      grad.addColorStop(0, '#2a4626');
      grad.addColorStop(1, '#1d321c');
      ctx.fillStyle = grad;
      ctx.fillRect(left, top, z.width, z.height);
      const count = Math.max(14, Math.floor((z.width * z.height) / 2800));
      for (let i = 0; i < count; i += 1) {
        const bx = left + 8 + rng() * Math.max(8, z.width - 16);
        const by = top + 8 + rng() * Math.max(8, z.height - 16);
        const r = 6 + rng() * 6;
        // Soft foliage shadow
        ctx.fillStyle = 'rgba(8, 16, 8, 0.45)';
        ctx.beginPath();
        ctx.arc(bx + 3, by + 4, r, 0, Math.PI * 2);
        ctx.fill();
        // Volumetric bamboo crown
        const bg = ctx.createRadialGradient(bx - r * 0.25, by - r * 0.25, 0, bx, by, r);
        bg.addColorStop(0, rng() > 0.4 ? '#7daa57' : '#659449');
        bg.addColorStop(1, '#264222');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
      }
      drawInsetShadow(ctx, left, top, z.width, z.height, 14, 0.35);
    } else if (z.kind === 'shrine_floor') {
      ctx.fillStyle = '#523424';
      ctx.fillRect(left, top, z.width, z.height);
      for (let x = left + 12; x < left + z.width - 10; x += 18) {
        ctx.fillStyle = rng() > 0.5 ? 'rgba(98, 62, 38, 0.32)' : 'rgba(38, 22, 14, 0.28)';
        ctx.fillRect(x, top + 8, 16, Math.max(0, z.height - 16));
        ctx.fillStyle = 'rgba(22, 12, 8, 0.5)';
        ctx.fillRect(x + 16, top + 8, 1.4, Math.max(0, z.height - 16));
      }
      drawInsetShadow(ctx, left, top, z.width, z.height, 16, 0.42);
      ctx.strokeStyle = '#9e2e20';
      ctx.lineWidth = 6;
      ctx.strokeRect(left + 3, top + 3, Math.max(0, z.width - 6), Math.max(0, z.height - 6));
      ctx.strokeStyle = '#33120e';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(left + 6, top + 6, Math.max(0, z.width - 12), Math.max(0, z.height - 12));
    } else if (z.kind === 'snow') {
      const grad = ctx.createLinearGradient(left, top, left + z.width, top + z.height);
      grad.addColorStop(0, '#dbe5ec');
      grad.addColorStop(0.6, '#c7d5df');
      grad.addColorStop(1, '#b1c2cf');
      ctx.fillStyle = grad;
      ctx.fillRect(left, top, z.width, z.height);
      for (let i = 0; i < Math.max(12, Math.floor((z.width * z.height) / 10000)); i += 1) {
        const px = left + rng() * z.width;
        const py = top + rng() * z.height;
        const r = 34 + rng() * 68;
        const sg = ctx.createRadialGradient(px, py, 0, px, py, r);
        sg.addColorStop(0, rng() > 0.45 ? 'rgba(248, 252, 255, 0.5)' : 'rgba(130, 152, 170, 0.28)');
        sg.addColorStop(1, 'rgba(200, 214, 224, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      drawNoiseDots(
        ctx,
        left,
        top,
        z.width,
        z.height,
        Math.min(700, Math.floor((z.width * z.height) / 500)),
        rng,
        'rgba(105, 122, 138, 0.2)',
        'rgba(255, 255, 255, 0.38)',
        1.8,
      );
      drawInsetShadow(ctx, left, top, z.width, z.height, 14, 0.16);
    } else if (z.kind === 'rail_track' || z.kind === 'subway_track') {
      const isSubway = z.kind === 'subway_track';
      ctx.fillStyle = isSubway ? '#181c22' : '#403830';
      ctx.fillRect(left, top, z.width, z.height);
      drawNoiseDots(
        ctx,
        left,
        top,
        z.width,
        z.height,
        Math.min(500, Math.floor((z.width * z.height) / 180)),
        rng,
        'rgba(10, 10, 10, 0.5)',
        'rgba(128, 122, 114, 0.32)',
        2.1,
      );
      const horiz = z.width >= z.height;
      const step = 20;
      if (horiz) {
        for (let x = left + 8; x < left + z.width - 8; x += step) {
          ctx.fillStyle = isSubway ? '#2a2420' : '#423020';
          ctx.fillRect(x, top + 10, 8, Math.max(4, z.height - 20));
          ctx.fillStyle = 'rgba(0,0,0,0.42)';
          ctx.fillRect(x + 8, top + 10, 2, Math.max(4, z.height - 20));
        }
        for (const ry of [top + z.height * 0.28, top + z.height * 0.72]) {
          ctx.fillStyle = '#5f6870';
          ctx.fillRect(left, ry - 3, z.width, 6);
          ctx.fillStyle = '#c4cfd8';
          ctx.fillRect(left, ry - 1.5, z.width, 2);
        }
      } else {
        for (let y = top + 8; y < top + z.height - 8; y += step) {
          ctx.fillStyle = isSubway ? '#2a2420' : '#423020';
          ctx.fillRect(left + 10, y, Math.max(4, z.width - 20), 8);
          ctx.fillStyle = 'rgba(0,0,0,0.42)';
          ctx.fillRect(left + 10, y + 8, Math.max(4, z.width - 20), 2);
        }
        for (const rx of [left + z.width * 0.28, left + z.width * 0.72]) {
          ctx.fillStyle = '#5f6870';
          ctx.fillRect(rx - 3, top, 6, z.height);
          ctx.fillStyle = '#c4cfd8';
          ctx.fillRect(rx - 1.5, top, 2, z.height);
        }
      }
      drawInsetShadow(ctx, left, top, z.width, z.height, 14, 0.56);
      if (isSubway) {
        ctx.strokeStyle = 'rgba(218, 172, 52, 0.78)';
        ctx.lineWidth = 3.5;
        ctx.strokeRect(left + 2, top + 2, z.width - 4, z.height - 4);
      }
    } else if (z.kind === 'ship_deck') {
      const grad = ctx.createLinearGradient(left, top, left + z.width, top + z.height);
      grad.addColorStop(0, '#41505c');
      grad.addColorStop(0.5, '#37444f');
      grad.addColorStop(1, '#2b363f');
      ctx.fillStyle = grad;
      ctx.fillRect(left, top, z.width, z.height);
      for (let tx = left; tx < left + z.width; tx += 52) {
        for (let ty = top; ty < top + z.height; ty += 52) {
          ctx.strokeStyle = 'rgba(18, 24, 30, 0.42)';
          ctx.lineWidth = 1;
          ctx.strokeRect(
            tx,
            ty,
            Math.min(52, left + z.width - tx),
            Math.min(52, top + z.height - ty),
          );
          if (rng() > 0.72) {
            ctx.fillStyle = 'rgba(116, 66, 40, 0.14)';
            ctx.fillRect(tx + 4, ty + 4, 24, 14);
          }
        }
      }
      drawNoiseDots(
        ctx,
        left,
        top,
        z.width,
        z.height,
        Math.min(600, Math.floor((z.width * z.height) / 480)),
        rng,
        'rgba(16, 20, 24, 0.28)',
        'rgba(175, 195, 208, 0.12)',
        1.7,
      );
      ctx.strokeStyle = '#923d30';
      ctx.lineWidth = 6;
      ctx.strokeRect(left + 3, top + 3, Math.max(0, z.width - 6), Math.max(0, z.height - 6));
      drawInsetShadow(ctx, left, top, z.width, z.height, 12, 0.34);
    } else if (z.kind === 'conveyor') {
      ctx.fillStyle = '#1b222a';
      ctx.fillRect(left, top, z.width, z.height);
      const horiz = z.width >= z.height;
      const step = 18;
      if (horiz) {
        for (let x = left + 8; x < left + z.width - 8; x += step) {
          const rg = ctx.createLinearGradient(x, 0, x + 12, 0);
          rg.addColorStop(0, '#2a3540');
          rg.addColorStop(0.5, '#586878');
          rg.addColorStop(1, '#202830');
          ctx.fillStyle = rg;
          ctx.fillRect(x, top + 7, 12, Math.max(4, z.height - 14));
        }
      } else {
        for (let y = top + 8; y < top + z.height - 8; y += step) {
          const rg = ctx.createLinearGradient(0, y, 0, y + 12);
          rg.addColorStop(0, '#2a3540');
          rg.addColorStop(0.5, '#586878');
          rg.addColorStop(1, '#202830');
          ctx.fillStyle = rg;
          ctx.fillRect(left + 7, y, Math.max(4, z.width - 14), 12);
        }
      }
      ctx.strokeStyle = '#e09e34';
      ctx.lineWidth = 3;
      ctx.strokeRect(left + 1.5, top + 1.5, z.width - 3, z.height - 3);
      drawInsetShadow(ctx, left, top, z.width, z.height, 10, 0.45);
    }
  }

  // Baked directional ambient occlusion ground shadows beneath static structures
  for (const c of mapConfig.covers) {
    if (
      c.kind === 'water_block' ||
      c.kind === 'energy_barrier' ||
      c.kind === 'wire' ||
      c.kind === 'wreck' ||
      c.kind === 'hedgehog' ||
      c.kind === 'reactor'
    ) {
      continue;
    }
    const left = c.x - c.width / 2;
    const top = c.y - c.height / 2;
    ctx.fillStyle = 'rgba(4, 7, 4, 0.24)';
    ctx.fillRect(left + 4, top + 5, c.width + 6, c.height + 6);
    ctx.fillStyle = 'rgba(4, 7, 4, 0.2)';
    ctx.fillRect(left + 2, top + 3, c.width + 11, c.height + 12);
  }

  // Bake static indestructible covers directly into MAP_LAYER_KEY (zero per-frame draw calls)
  for (let i = 0; i < mapConfig.covers.length; i += 1) {
    const c = mapConfig.covers[i]!;
    if (c.kind === 'water_block') continue;
    const effectiveKind = era === 'future' && c.kind === 'sandbag' ? 'energy_barrier' : c.kind;
    const isIndestructible =
      !COVER_STATS[effectiveKind].destructible ||
      (mapConfig.mode === 'defense' && c.kind === 'sandbag');
    if (!isIndestructible) continue;
    drawCoverToContext(
      ctx,
      effectiveKind,
      era,
      c.x - c.width / 2,
      c.y - c.height / 2,
      c.width,
      c.height,
      i % 3,
      scene,
      propImages,
    );
  }

  // Subtle storytelling micro-props baked once into MAP_LAYER_KEY (spent casings, pebbles, rainwater sheen, leaves)
  const propRng = mulberry32(width * 53 + height * 97 + mapConfig.theater.length * 43);
  const propCount = Math.min(180, Math.floor((width * height) / 7200));
  for (let i = 0; i < propCount; i += 1) {
    const px = 22 + propRng() * (width - 44);
    const py = 22 + propRng() * (height - 44);
    const r = propRng();
    if (mapConfig.theater === 'bamboo_shrine' || mapConfig.theater === 'shrine_siege') {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(propRng() * Math.PI * 2);
      ctx.fillStyle = r > 0.45 ? 'rgba(98, 124, 62, 0.45)' : 'rgba(148, 120, 62, 0.42)';
      ctx.fillRect(-3.5, -1, 7, 2);
      ctx.restore();
    } else if (era === 'ww2' && r < 0.28) {
      // Spent brass shell casing glint
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(propRng() * Math.PI);
      ctx.fillStyle = 'rgba(214, 178, 86, 0.52)';
      ctx.fillRect(-2, -0.7, 4, 1.4);
      ctx.restore();
    } else if (era === 'modern' && r < 0.16) {
      // Shallow rainwater sheen puddle
      const pg = ctx.createRadialGradient(px, py, 2, px, py, 16);
      pg.addColorStop(0, 'rgba(110, 145, 172, 0.14)');
      pg.addColorStop(1, 'rgba(110, 145, 172, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, 16, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Tiny rubble pebble / grit
      ctx.fillStyle = era === 'future' ? 'rgba(110, 145, 170, 0.16)' : 'rgba(28, 26, 20, 0.34)';
      ctx.fillRect(px, py, 2.2, 2.2);
    }
  }

  // Outer armored perimeter border frame
  ctx.strokeStyle = '#0c100d';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, width - 10, height - 10);
  ctx.strokeStyle = era === 'future' ? 'rgba(98, 242, 255, 0.35)' : 'rgba(255, 246, 220, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(11, 11, width - 22, height - 22);

  ctx.restore();
}

export function drawBattlefieldMarkings(
  scene: Phaser.Scene,
  mapConfig: BattlefieldConfig,
  era: EraId,
  renderScale = 1.5,
): void {
  const { width, height } = mapConfig;

  const baseKey = ensureGroundTexture(scene, era);
  const maxDim = Math.max(width, height);
  const canvasScale = Math.max(1, Math.min(renderScale, 1536 / maxDim));
  const sig = buildMapSignature(mapConfig, era, canvasScale);

  // Reuse single opaque baked battlefield texture on instant restarts of the same stage
  if (cachedMapSignature === sig && scene.textures.exists(MAP_LAYER_KEY)) {
    scene.add.image(0, 0, MAP_LAYER_KEY).setOrigin(0, 0).setDisplaySize(width, height).setDepth(0);
    return;
  }

  // Safely recreate baked battlefield map layer when entering a new stage
  if (scene.textures.exists(MAP_LAYER_KEY)) {
    scene.textures.remove(MAP_LAYER_KEY);
  }

  const tex = scene.textures.createCanvas(
    MAP_LAYER_KEY,
    Math.round(width * canvasScale),
    Math.round(height * canvasScale),
  );
  if (!tex) return;
  cachedMapSignature = sig;

  const ctx = tex.getContext();
  const baseCanvas = baseKey
    ? (scene.textures.get(baseKey).getSourceImage() as HTMLCanvasElement | undefined)
    : undefined;
  paintBattlefieldMarkings(ctx, mapConfig, era, baseCanvas, canvasScale, scene);
  tex.refresh();

  scene.add.image(0, 0, MAP_LAYER_KEY).setOrigin(0, 0).setDisplaySize(width, height).setDepth(0);
}
