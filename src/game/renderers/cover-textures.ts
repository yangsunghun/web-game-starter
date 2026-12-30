import type Phaser from 'phaser';
import type { CoverKind, EraId } from '../../domain/types';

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

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function speckle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  count: number,
  rng: () => number,
  dark: string,
  light: string,
) {
  for (let i = 0; i < count; i += 1) {
    ctx.fillStyle = rng() > 0.5 ? dark : light;
    ctx.fillRect(x + rng() * w, y + rng() * h, 1 + rng() * 1.4, 1 + rng() * 1.4);
  }
}

function drawRivets(
  ctx: CanvasRenderingContext2D,
  points: readonly (readonly [number, number])[],
  r = 1.1,
  light = 'rgba(210, 214, 204, 0.55)',
  dark = 'rgba(14, 15, 12, 0.85)',
) {
  for (const [rx, ry] of points) {
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(rx + 0.5, ry + 0.6, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(rx, ry, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintWeatheringPatches(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  count: number,
  rng: () => number,
  colors: readonly string[],
) {
  for (let i = 0; i < count; i += 1) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    const r = 2.5 + rng() * Math.min(w, h) * 0.28;
    const col = colors[Math.floor(rng() * colors.length)]!;
    const g = ctx.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export type CoverTextureInfo = {
  key: string;
  pad: number;
  texScale: number;
};

export function drawCoverToContext(
  ctx: CanvasRenderingContext2D,
  kind: CoverKind,
  era: EraId,
  left: number,
  top: number,
  width: number,
  height: number,
  variant: number,
  scene?: Phaser.Scene,
  propImages?: ReadonlyMap<string, CanvasImageSource>,
): void {
  if (kind === 'water_block') return;
  const w = Math.max(8, Math.round(width));
  const h = Math.max(8, Math.round(height));
  const rng = mulberry32(w * 73 + h * 41 + variant * 977 + kind.length * 131);
  const cx = left + w / 2;
  const cy = top + h / 2;

  const drawPropImage = (
    propKey: string,
    opts?: {
      rotateVertical?: boolean;
      flipByVariant?: boolean;
      padScale?: number;
      shadowAlpha?: number;
      scorch?: boolean;
      glowColor?: string;
    },
  ): boolean => {
    const cached = propImages?.get(propKey) ?? null;
    const img =
      cached ??
      (scene?.textures?.exists(propKey)
        ? (scene.textures.get(propKey).getSourceImage() as
            HTMLImageElement | HTMLCanvasElement | null)
        : null);
    if (!img) return false;
    const vertical = Boolean(opts?.rotateVertical && h > w);
    const lw = (vertical ? h : w) * (opts?.padScale ?? 1.06);
    const lh = (vertical ? w : h) * (opts?.padScale ?? 1.06);
    ctx.save();
    ctx.translate(cx, cy);
    if (vertical) ctx.rotate(Math.PI / 2);
    if (opts?.scorch) {
      const soot = ctx.createRadialGradient(2, 2, lw * 0.08, 0, 0, lw * 0.68);
      soot.addColorStop(0, 'rgba(8, 6, 4, 0.72)');
      soot.addColorStop(0.5, 'rgba(18, 13, 9, 0.36)');
      soot.addColorStop(1, 'rgba(18, 13, 9, 0)');
      ctx.fillStyle = soot;
      ctx.beginPath();
      ctx.ellipse(2, 2, lw * 0.68, lh * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (opts?.glowColor) {
      const glow = ctx.createRadialGradient(0, 0, lw * 0.25, 0, 0, lw * 0.7);
      glow.addColorStop(0, opts.glowColor);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, lw * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowColor = `rgba(5, 7, 5, ${opts?.shadowAlpha ?? 0.5})`;
    ctx.shadowBlur = 7;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 4;
    if (opts?.flipByVariant && variant % 2 === 1) ctx.scale(-1, 1);
    ctx.drawImage(img, -lw / 2, -lh / 2, lw, lh);
    ctx.restore();
    return true;
  };

  if (kind === 'wreck') {
    if (
      drawPropImage('prop-tank_wreck', {
        rotateVertical: true,
        flipByVariant: true,
        padScale: 1.18,
        shadowAlpha: 0.58,
        scorch: true,
      })
    ) {
      return;
    }
  } else if (kind === 'hedgehog') {
    if (
      drawPropImage('prop-hedgehog', {
        flipByVariant: true,
        padScale: 1.12,
        shadowAlpha: 0.48,
      })
    ) {
      return;
    }
  } else if (kind === 'reactor') {
    if (
      drawPropImage('prop-reactor', {
        padScale: 1.12,
        shadowAlpha: 0.56,
        glowColor: 'rgba(98, 242, 255, 0.36)',
      })
    ) {
      return;
    }
  } else if (kind === 'crate' && era === 'ww2') {
    if (
      drawPropImage('prop-crate', {
        padScale: 1.06,
        shadowAlpha: 0.48,
      })
    ) {
      return;
    }
  }

  if (kind === 'wall') {
    // 2.5D south extrusion thickness & soft contact shadow
    ctx.fillStyle = 'rgba(6, 9, 6, 0.42)';
    ctx.fillRect(left + 4, top + 5, w + 3, h + 4);

    // Darker vertical front face
    ctx.fillStyle = era === 'future' ? '#1a2430' : era === 'modern' ? '#2c3136' : '#353730';
    ctx.fillRect(left, top + h - 2, w, 6);

    // Textured concrete/steel top slab
    const topGrad = ctx.createLinearGradient(left, top, left + w, top + h);
    if (era === 'future') {
      topGrad.addColorStop(0, '#495b6e');
      topGrad.addColorStop(0.5, '#364656');
      topGrad.addColorStop(1, '#26323f');
    } else if (era === 'modern') {
      topGrad.addColorStop(0, '#6a7076');
      topGrad.addColorStop(0.5, '#555b61');
      topGrad.addColorStop(1, '#41464c');
    } else {
      topGrad.addColorStop(0, '#7c7868');
      topGrad.addColorStop(0.5, '#646152');
      topGrad.addColorStop(1, '#4c493e');
    }
    ctx.fillStyle = topGrad;
    ctx.fillRect(left, top, w, h);

    // Micro aggregate grit
    speckle(
      ctx,
      left,
      top,
      w,
      h,
      Math.min(340, Math.floor((w * h) / 28)),
      rng,
      'rgba(10, 12, 10, 0.25)',
      'rgba(235, 232, 220, 0.14)',
    );

    // Formwork / panel seams
    ctx.strokeStyle = 'rgba(14, 16, 14, 0.42)';
    ctx.lineWidth = 1;
    if (w >= h) {
      for (let sx = left + 36; sx < left + w - 12; sx += 36) {
        ctx.beginPath();
        ctx.moveTo(sx, top + 2);
        ctx.lineTo(sx, top + h - 2);
        ctx.stroke();
      }
    } else {
      for (let sy = top + 36; sy < top + h - 12; sy += 36) {
        ctx.beginPath();
        ctx.moveTo(left + 2, sy);
        ctx.lineTo(left + w - 2, sy);
        ctx.stroke();
      }
    }

    // Top-left bevel highlight & bottom-right edge shade
    ctx.strokeStyle = era === 'future' ? 'rgba(130, 220, 250, 0.36)' : 'rgba(255, 248, 228, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(left + 1, top + h - 1);
    ctx.lineTo(left + 1, top + 1);
    ctx.lineTo(left + w - 1, top + 1);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(12, 14, 12, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(left + 0.5, top + 0.5, w - 1, h - 1);

    // Subtle weathering crack
    if (rng() > 0.3) {
      let px = left + 6 + rng() * Math.max(4, w - 12);
      let py = top + 6 + rng() * Math.max(4, h - 12);
      ctx.strokeStyle = 'rgba(18, 16, 12, 0.42)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let s = 0; s < 3; s += 1) {
        px += (rng() - 0.5) * 14;
        py += (rng() - 0.5) * 14;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Corner rusted anchor bolts
    for (const [bx, by] of [
      [left + 6, top + 6],
      [left + w - 6, top + 6],
      [left + 6, top + h - 6],
      [left + w - 6, top + h - 6],
    ] as const) {
      ctx.fillStyle = era === 'future' ? '#1e2c38' : '#2a2620';
      ctx.beginPath();
      ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Recessed parapet roof coping & rooftop HVAC/bulkhead detail on larger walls
    if (w >= 48 && h >= 28) {
      const inset = 5;
      ctx.fillStyle = era === 'future' ? 'rgba(18, 28, 38, 0.35)' : 'rgba(20, 22, 18, 0.22)';
      ctx.fillRect(left + inset, top + inset, w - inset * 2, h - inset * 2);
      ctx.strokeStyle = era === 'future' ? 'rgba(98, 242, 255, 0.2)' : 'rgba(255, 248, 228, 0.12)';
      ctx.lineWidth = 1;
      ctx.strokeRect(left + inset + 0.5, top + inset + 0.5, w - inset * 2 - 1, h - inset * 2 - 1);
      if (w >= 110 || h >= 110) {
        const vx = left + w * 0.5;
        const vy = top + h * 0.5;
        if (era === 'future') {
          ctx.fillStyle = 'rgba(98, 242, 255, 0.45)';
          ctx.fillRect(vx - 10, vy - 2, 20, 4);
        } else {
          ctx.fillStyle = 'rgba(26, 28, 26, 0.55)';
          ctx.beginPath();
          ctx.arc(vx, vy, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(160, 165, 160, 0.35)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(vx - 5, vy);
          ctx.lineTo(vx + 5, vy);
          ctx.moveTo(vx, vy - 5);
          ctx.lineTo(vx, vy + 5);
          ctx.stroke();
        }
      }
    }
    // Exposed iron rebar on chipped concrete corner (WWII/Modern)
    if (era !== 'future' && w >= 60 && variant === 1) {
      ctx.fillStyle = 'rgba(20, 18, 14, 0.72)';
      ctx.fillRect(left + w - 11, top + h - 8, 9, 6);
      ctx.strokeStyle = '#8a5838';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left + w - 10, top + h - 6);
      ctx.lineTo(left + w - 2, top + h - 4);
      ctx.stroke();
    }
  } else if (kind === 'sandbag') {
    const vertical = h >= w;
    if (era === 'modern') {
      // Weathered precast concrete Jersey barrier
      ctx.fillStyle = 'rgba(6, 9, 6, 0.38)';
      roundRectPath(ctx, left + 3, top + 4, w, h, 4);
      ctx.fill();

      const grad = vertical
        ? ctx.createLinearGradient(left, 0, left + w, 0)
        : ctx.createLinearGradient(0, top, 0, top + h);
      grad.addColorStop(0, '#a4aab0');
      grad.addColorStop(0.5, '#7e858c');
      grad.addColorStop(1, '#555b61');
      ctx.fillStyle = grad;
      roundRectPath(ctx, left, top, w, h, 4);
      ctx.fill();

      speckle(
        ctx,
        left,
        top,
        w,
        h,
        Math.min(180, Math.floor((w * h) / 24)),
        rng,
        'rgba(18, 20, 22, 0.25)',
        'rgba(240, 244, 248, 0.16)',
      );

      // Chipped hazard chevron bands & forklift lifting notches
      ctx.fillStyle = 'rgba(232, 186, 58, 0.9)';
      if (vertical) {
        ctx.fillRect(left + 2, top + 6, w - 4, 8);
        ctx.fillRect(left + 2, top + h - 14, w - 4, 8);
        ctx.fillStyle = 'rgba(24, 28, 32, 0.65)';
        ctx.fillRect(left + 4, top + h * 0.3, w - 8, 3);
        ctx.fillRect(left + 4, top + h * 0.68, w - 8, 3);
      } else {
        ctx.fillRect(left + 6, top + 2, 8, h - 4);
        ctx.fillRect(left + w - 14, top + 2, 8, h - 4);
        ctx.fillStyle = 'rgba(24, 28, 32, 0.65)';
        ctx.fillRect(left + w * 0.3, top + 4, 3, h - 8);
        ctx.fillRect(left + w * 0.68, top + 4, 3, h - 8);
      }
      // Subtle tapered concrete base skirt highlight
      ctx.strokeStyle = 'rgba(220, 226, 232, 0.25)';
      ctx.lineWidth = 1.2;
      if (vertical) ctx.strokeRect(left + 3, top + 2, w - 6, h - 4);
      else ctx.strokeRect(left + 2, top + 3, w - 4, h - 6);
      ctx.strokeStyle = 'rgba(20, 24, 26, 0.72)';
      ctx.lineWidth = 1.4;
      roundRectPath(ctx, left + 0.5, top + 0.5, w - 1, h - 1, 4);
      ctx.stroke();
    } else {
      // Stacked volumetric burlap canvas sandbag pillows
      const count = Math.max(3, Math.floor((vertical ? h : w) / 20));
      for (let i = 0; i < count; i += 1) {
        const wobble = (i % 2 === 0 ? -1.4 : 1.4) + (rng() - 0.5) * 1.2;
        const bx = vertical ? left + wobble : left + (w * i) / count;
        const by = vertical ? top + (h * i) / count : top + wobble;
        const bw = vertical ? w : w / count + 2;
        const bh = vertical ? h / count + 2 : h;

        ctx.fillStyle = 'rgba(6, 8, 4, 0.36)';
        roundRectPath(ctx, bx + 2.5, by + 3, bw, bh, 7);
        ctx.fill();

        const pg = ctx.createRadialGradient(
          bx + bw * 0.35,
          by + bh * 0.3,
          1,
          bx + bw / 2,
          by + bh / 2,
          Math.max(bw, bh) * 0.7,
        );
        pg.addColorStop(0, i % 2 === 0 ? '#bda87a' : '#ad986b');
        pg.addColorStop(0.7, i % 2 === 0 ? '#8e7b54' : '#7f6d48');
        pg.addColorStop(1, '#584a30');
        ctx.fillStyle = pg;
        roundRectPath(ctx, bx, by, bw, bh, 7);
        ctx.fill();

        ctx.strokeStyle = 'rgba(46, 38, 22, 0.76)';
        ctx.lineWidth = 1.1;
        roundRectPath(ctx, bx, by, bw, bh, 7);
        ctx.stroke();

        // Woven burlap crease stitch & tied sack neck knot
        ctx.strokeStyle = 'rgba(55, 44, 24, 0.34)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        if (vertical) {
          ctx.moveTo(bx + 4, by + bh * 0.5);
          ctx.lineTo(bx + bw - 4, by + bh * 0.5);
          ctx.moveTo(bx + bw * 0.35, by + 3);
          ctx.lineTo(bx + bw * 0.35, by + bh - 3);
        } else {
          ctx.moveTo(bx + bw * 0.5, by + 4);
          ctx.lineTo(bx + bw * 0.5, by + bh - 4);
          ctx.moveTo(bx + 3, by + bh * 0.35);
          ctx.lineTo(bx + bw - 3, by + bh * 0.35);
        }
        ctx.stroke();
        // Sack tie knot
        ctx.fillStyle = '#5a4b30';
        ctx.beginPath();
        ctx.arc(
          vertical ? bx + bw - 4 : bx + bw * 0.5,
          vertical ? by + bh * 0.5 : by + bh - 4,
          1.5,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      // Spilled sand grit around perimeter
      speckle(
        ctx,
        left - 4,
        top - 4,
        w + 8,
        h + 8,
        Math.min(60, Math.floor((w + h) / 4)),
        rng,
        'rgba(104, 86, 52, 0.25)',
        'rgba(218, 198, 148, 0.34)',
      );
    }
  } else if (kind === 'crate') {
    ctx.fillStyle = 'rgba(6, 8, 5, 0.42)';
    ctx.fillRect(left + 3, top + 4, w + 2, h + 3);

    if (era === 'ww2') {
      // Stained timber munitions crate with diagonal X braces & rusted iron straps
      const wg = ctx.createLinearGradient(left, top, left + w, top + h);
      wg.addColorStop(0, '#9a7144');
      wg.addColorStop(0.5, '#7e5932');
      wg.addColorStop(1, '#5d4022');
      ctx.fillStyle = wg;
      ctx.fillRect(left, top, w, h);

      // Wood plank grain lines
      ctx.strokeStyle = 'rgba(42, 26, 12, 0.4)';
      ctx.lineWidth = 1;
      for (let py = top + 7; py < top + h - 4; py += 7) {
        ctx.beginPath();
        ctx.moveTo(left + 3, py);
        ctx.lineTo(left + w - 3, py);
        ctx.stroke();
      }
      // Framed border & diagonal brace
      ctx.strokeStyle = '#4e351c';
      ctx.lineWidth = 4;
      ctx.strokeRect(left + 3, top + 3, w - 6, h - 6);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(left + 5, top + 5);
      ctx.lineTo(left + w - 5, top + h - 5);
      ctx.moveTo(left + w - 5, top + 5);
      ctx.lineTo(left + 5, top + h - 5);
      ctx.stroke();
      // Corner iron brackets
      ctx.fillStyle = '#2d2c28';
      ctx.fillRect(left, top, 7, 7);
      ctx.fillRect(left + w - 7, top, 7, 7);
      ctx.fillRect(left, top + h - 7, 7, 7);
      ctx.fillRect(left + w - 7, top + h - 7, 7, 7);
      // White military stencil stripe & brass clasp dots
      ctx.fillStyle = 'rgba(242, 232, 198, 0.52)';
      ctx.fillRect(left + 8, top + h * 0.5 - 2, Math.max(8, w - 16), 3);
      ctx.fillStyle = '#9aa0a4';
      ctx.fillRect(left + 2, top + 2, 2, 2);
      ctx.fillRect(left + w - 4, top + 2, 2, 2);
      ctx.fillRect(left + 2, top + h - 4, 2, 2);
      ctx.fillRect(left + w - 4, top + h - 4, 2, 2);
    } else {
      // Reinforced military steel/polymer cargo case
      const cg = ctx.createLinearGradient(left, top, left + w, top + h);
      if (era === 'future') {
        cg.addColorStop(0, '#445d75');
        cg.addColorStop(1, '#273848');
      } else {
        cg.addColorStop(0, '#626c56');
        cg.addColorStop(1, '#404837');
      }
      ctx.fillStyle = cg;
      roundRectPath(ctx, left, top, w, h, 4);
      ctx.fill();
      // Ribbed top slots
      ctx.strokeStyle = 'rgba(12, 16, 18, 0.45)';
      ctx.lineWidth = 2;
      for (let ry = top + 9; ry < top + h - 6; ry += 8) {
        ctx.beginPath();
        ctx.moveTo(left + 6, ry);
        ctx.lineTo(left + w - 6, ry);
        ctx.stroke();
      }
      // Subtle warning/stencil stripe
      ctx.fillStyle = era === 'future' ? 'rgba(98, 242, 255, 0.65)' : 'rgba(226, 186, 72, 0.68)';
      ctx.fillRect(left + 6, top + h * 0.5 - 2, w - 12, 4);
      ctx.strokeStyle = 'rgba(14, 18, 16, 0.78)';
      ctx.lineWidth = 1.6;
      roundRectPath(ctx, left + 0.5, top + 0.5, w - 1, h - 1, 4);
      ctx.stroke();
    }
  } else if (kind === 'barrel') {
    const r = Math.min(w, h) * 0.48;
    ctx.fillStyle = 'rgba(6, 8, 6, 0.42)';
    ctx.beginPath();
    ctx.arc(cx + 3, cy + 4, r, 0, Math.PI * 2);
    ctx.fill();

    if (era === 'future') {
      const glow = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r + 9);
      glow.addColorStop(0, 'rgba(98, 242, 255, 0.42)');
      glow.addColorStop(1, 'rgba(98, 242, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
      ctx.fill();

      const bg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 1, cx, cy, r);
      bg.addColorStop(0, '#5a8ad4');
      bg.addColorStop(0.65, '#254a8a');
      bg.addColorStop(1, '#14264a');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#62f2ff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#cfffff';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const bg = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.32, 1, cx, cy, r);
      bg.addColorStop(0, '#e04e3d');
      bg.addColorStop(0.6, '#aa2e22');
      bg.addColorStop(1, '#5a1610');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Recessed inner drum rim & metallic rolling hoop highlight
      ctx.strokeStyle = 'rgba(255, 190, 175, 0.32)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.76, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 224, 200, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.9, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
      // Subtle rust drip streak near bung
      ctx.fillStyle = 'rgba(84, 34, 18, 0.45)';
      ctx.fillRect(cx + r * 0.28, cy - r * 0.26, 2.5, 6.5);

      // Yellow explosive hazard band
      ctx.fillStyle = 'rgba(248, 204, 86, 0.9)';
      ctx.fillRect(cx - r * 0.65, cy - 2.6, r * 1.3, 5.2);

      // Steel bung cap & dark vent cap
      ctx.fillStyle = '#2b2420';
      ctx.beginPath();
      ctx.arc(cx + r * 0.35, cy - r * 0.36, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9aa0a6';
      ctx.beginPath();
      ctx.arc(cx - r * 0.34, cy + r * 0.34, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(20, 12, 10, 0.78)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (kind === 'car') {
    const palettes = [
      ['#59655e', '#3d4741', '#222824'],
      ['#696356', '#4a453b', '#28251f'],
      ['#4b5660', '#323a42', '#1c2126'],
    ] as const;
    const pal = palettes[variant % palettes.length]!;
    const vertical = h > w;
    const lw = vertical ? h : w;
    const lh = vertical ? w : h;

    ctx.save();
    ctx.translate(cx, cy);
    if (vertical) ctx.rotate(Math.PI / 2);

    const hl = -lw / 2;
    const ht = -lh / 2;

    // Multi-pass soft under-chassis contact shadow & ambient occlusion
    ctx.fillStyle = 'rgba(5, 7, 5, 0.26)';
    roundRectPath(ctx, hl + 4, ht + 6, lw + 3, lh + 4, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(4, 6, 4, 0.48)';
    roundRectPath(ctx, hl + 2, ht + 4, lw, lh, 9);
    ctx.fill();

    // Heavy off-road tires protruding subtly at four wheel arches
    for (const wx of [hl + lw * 0.14, hl + lw * 0.72]) {
      for (const wy of [ht - 1.5, ht + lh - 4.5]) {
        ctx.fillStyle = '#141614';
        roundRectPath(ctx, wx, wy, lw * 0.16, 6, 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(72, 74, 68, 0.55)';
        ctx.lineWidth = 0.9;
        for (let tx = wx + 2; tx < wx + lw * 0.16 - 1; tx += 2.6) {
          ctx.beginPath();
          ctx.moveTo(tx, wy + 0.5);
          ctx.lineTo(tx, wy + 5.5);
          ctx.stroke();
        }
      }
    }

    // Rear & front steel armored bumpers + front bullbar winch
    ctx.fillStyle = '#1e2220';
    roundRectPath(ctx, hl - 2, ht + 4, 5, lh - 8, 2);
    ctx.fill();
    roundRectPath(ctx, hl + lw - 3, ht + 3, 6, lh - 6, 2);
    ctx.fill();
    ctx.fillStyle = '#3c4246';
    ctx.fillRect(hl + lw + 1, -5, 2.6, 10);

    // Painted tactical armored body shell with metallic gradient
    const bg = ctx.createLinearGradient(0, ht, 0, ht + lh);
    bg.addColorStop(0, pal[0]);
    bg.addColorStop(0.28, pal[1]);
    bg.addColorStop(0.75, pal[1]);
    bg.addColorStop(1, pal[2]);
    ctx.fillStyle = bg;
    roundRectPath(ctx, hl, ht, lw, lh, 6);
    ctx.fill();

    // Soft organic dust, mud splatter, and fine grit (clipped cleanly inside body)
    ctx.save();
    roundRectPath(ctx, hl, ht, lw, lh, 6);
    ctx.clip();
    paintWeatheringPatches(ctx, hl, ht, lw, lh, 22, rng, [
      'rgba(18, 20, 16, 0.24)',
      'rgba(128, 114, 88, 0.18)',
      'rgba(210, 218, 210, 0.08)',
    ]);
    speckle(ctx, hl, ht, lw, lh, 120, rng, 'rgba(12, 14, 12, 0.18)', 'rgba(205, 204, 186, 0.1)');
    ctx.restore();

    // Hood louvers, panel seams, and pressed fender creases
    ctx.strokeStyle = 'rgba(12, 14, 12, 0.58)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(hl + lw * 0.72, ht + 2);
    ctx.lineTo(hl + lw * 0.72, ht + lh - 2);
    ctx.moveTo(hl + lw * 0.48, ht + 2);
    ctx.lineTo(hl + lw * 0.48, ht + lh - 2);
    ctx.stroke();

    // Engine air intake vents on hood
    ctx.fillStyle = 'rgba(12, 14, 12, 0.62)';
    for (let vy = -lh * 0.28; vy < lh * 0.28; vy += 4.2) {
      ctx.fillRect(hl + lw * 0.77, vy, lw * 0.11, 2);
    }

    // Subtle specular highlight creases along hood and flanks
    ctx.strokeStyle = 'rgba(240, 246, 238, 0.2)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(hl + lw * 0.74, ht + 5.5);
    ctx.lineTo(hl + lw - 6, ht + 6.5);
    ctx.moveTo(hl + lw * 0.74, ht + lh - 5.5);
    ctx.lineTo(hl + lw - 6, ht + lh - 6.5);
    ctx.moveTo(hl + 4, ht + 2.5);
    ctx.lineTo(hl + lw - 4, ht + 2.5);
    ctx.stroke();

    // Armored windshield & rear glass with wiper arcs and sky glare
    const glass = ctx.createLinearGradient(hl + lw * 0.18, ht + 5, hl + lw * 0.73, ht + lh - 5);
    glass.addColorStop(0, '#2a3942');
    glass.addColorStop(0.5, '#121b22');
    glass.addColorStop(1, '#243540');
    ctx.fillStyle = glass;
    roundRectPath(ctx, hl + lw * 0.16, ht + 5, lw * 0.56, lh - 10, 3);
    ctx.fill();
    // Side dust frosting on glass + crisp reflection slash
    ctx.fillStyle = 'rgba(165, 152, 126, 0.18)';
    ctx.fillRect(hl + lw * 0.61, ht + 5, lw * 0.1, lh - 10);
    ctx.fillStyle = 'rgba(218, 238, 250, 0.25)';
    ctx.beginPath();
    ctx.moveTo(hl + lw * 0.62, ht + 6);
    ctx.lineTo(hl + lw * 0.68, ht + 6);
    ctx.lineTo(hl + lw * 0.63, ht + lh - 6);
    ctx.lineTo(hl + lw * 0.57, ht + lh - 6);
    ctx.closePath();
    ctx.fill();

    // Roof armor panel with turret hatch ring / tactical roof rack
    ctx.fillStyle = 'rgba(8, 10, 8, 0.42)';
    roundRectPath(ctx, hl + lw * 0.25 + 1.5, ht + 7.5, lw * 0.36, lh - 14, 3);
    ctx.fill();
    const roof = ctx.createLinearGradient(0, ht + 6, 0, ht + lh - 6);
    roof.addColorStop(0, pal[0]);
    roof.addColorStop(0.55, pal[1]);
    roof.addColorStop(1, pal[2]);
    ctx.fillStyle = roof;
    roundRectPath(ctx, hl + lw * 0.24, ht + 6, lw * 0.37, lh - 12, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(14, 16, 14, 0.78)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Roof rack bars, tied tarp roll, and military jerrycan/spare tire
    ctx.strokeStyle = '#1b1e1c';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(hl + lw * 0.28, ht + 8.5, lw * 0.29, lh - 17);
    ctx.beginPath();
    ctx.moveTo(hl + lw * 0.37, ht + 8.5);
    ctx.lineTo(hl + lw * 0.37, ht + lh - 8.5);
    ctx.moveTo(hl + lw * 0.48, ht + 8.5);
    ctx.lineTo(hl + lw * 0.48, ht + lh - 8.5);
    ctx.stroke();
    // Canvas gear bag & strap on roof
    ctx.fillStyle = '#5c543e';
    roundRectPath(ctx, hl + lw * 0.29, ht + 10, lw * 0.14, lh * 0.34, 2);
    ctx.fill();
    ctx.fillStyle = '#2b2820';
    ctx.fillRect(hl + lw * 0.35, ht + 10, 2, lh * 0.34);
    // Rear-mounted spare tire
    ctx.fillStyle = '#181a18';
    ctx.beginPath();
    ctx.ellipse(hl - 0.5, 0, 3.8, Math.min(8, lh * 0.22), 0, 0, Math.PI * 2);
    ctx.fill();

    // Windshield wiper blades & armored side mirrors
    ctx.strokeStyle = '#121514';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(hl + lw * 0.69, ht + 8);
    ctx.lineTo(hl + lw * 0.64, ht + 18);
    ctx.moveTo(hl + lw * 0.69, ht + lh - 16);
    ctx.lineTo(hl + lw * 0.64, ht + lh - 6);
    ctx.stroke();
    ctx.fillStyle = pal[2];
    ctx.fillRect(hl + lw * 0.65, ht - 2.5, 4.5, 3);
    ctx.fillRect(hl + lw * 0.65, ht + lh - 0.5, 4.5, 3);

    // Armored headlights & cracked taillights
    ctx.fillStyle = '#f5e4ad';
    ctx.fillRect(hl + lw - 3, ht + 5, 2.5, 6);
    ctx.fillRect(hl + lw - 3, ht + lh - 11, 2.5, 6);
    ctx.fillStyle = '#d43f2e';
    ctx.fillRect(hl + 0.5, ht + 5, 2.5, 6);
    ctx.fillRect(hl + 0.5, ht + lh - 11, 2.5, 6);

    // Rivets along outer hood/roof edges & crisp outline
    drawRivets(ctx, [
      [hl + lw * 0.74, ht + 4],
      [hl + lw * 0.74, ht + lh - 4],
      [hl + lw * 0.26, ht + 7],
      [hl + lw * 0.26, ht + lh - 7],
    ]);
    ctx.strokeStyle = 'rgba(12, 14, 12, 0.88)';
    ctx.lineWidth = 1.4;
    roundRectPath(ctx, hl + 0.5, ht + 0.5, lw - 1, lh - 1, 6);
    ctx.stroke();

    ctx.restore();
  } else if (kind === 'wreck') {
    const vertical = h > w;
    const lw = vertical ? h : w;
    const lh = vertical ? w : h;

    ctx.save();
    ctx.translate(cx, cy);
    if (vertical) ctx.rotate(Math.PI / 2);

    // Wide ragged scorch crater, oil seepage, and dirt scars underneath
    const soot = ctx.createRadialGradient(2, 2, lw * 0.06, 0, 0, lw * 0.68);
    soot.addColorStop(0, 'rgba(8, 6, 4, 0.72)');
    soot.addColorStop(0.42, 'rgba(18, 13, 9, 0.42)');
    soot.addColorStop(0.75, 'rgba(28, 20, 13, 0.14)');
    soot.addColorStop(1, 'rgba(28, 20, 13, 0)');
    ctx.fillStyle = soot;
    ctx.beginPath();
    ctx.ellipse(2, 2, lw * 0.68, lh * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    paintWeatheringPatches(ctx, -lw * 0.56, -lh * 0.56, lw * 1.12, lh * 1.12, 10, rng, [
      'rgba(10, 8, 6, 0.32)',
      'rgba(24, 18, 12, 0.24)',
    ]);

    // Heavy tracked steel treads with individual plate links, rust, and sprockets
    const drawTrack = (ty: number, th: number, brokenEnd: boolean) => {
      const tg = ctx.createLinearGradient(0, ty, 0, ty + th);
      tg.addColorStop(0, '#2e2b26');
      tg.addColorStop(0.5, '#1b1a17');
      tg.addColorStop(1, '#12110f');
      ctx.fillStyle = tg;
      roundRectPath(ctx, -lw * 0.5, ty, lw * (brokenEnd ? 0.92 : 1.0), th, 2.5);
      ctx.fill();

      // Drive sprocket teeth & mud-caked cleats
      for (let tx = -lw * 0.47; tx < lw * (brokenEnd ? 0.39 : 0.47); tx += 5.2) {
        ctx.fillStyle = rng() > 0.35 ? 'rgba(98, 92, 80, 0.5)' : 'rgba(116, 66, 36, 0.48)';
        ctx.fillRect(tx, ty + 1, 2.6, th - 2);
        ctx.fillStyle = 'rgba(12, 12, 10, 0.85)';
        ctx.fillRect(tx + 2.6, ty + 0.5, 1.4, th - 1);
      }
      ctx.strokeStyle = 'rgba(14, 13, 11, 0.9)';
      ctx.lineWidth = 1.1;
      roundRectPath(ctx, -lw * 0.5, ty, lw * (brokenEnd ? 0.92 : 1.0), th, 2.5);
      ctx.stroke();

      // Broken splayed track fragment on one side for destroyed feel
      if (brokenEnd) {
        ctx.save();
        ctx.translate(lw * 0.42, ty + th * 0.5);
        ctx.rotate(0.28);
        ctx.fillStyle = '#25211c';
        ctx.fillRect(0, -th * 0.42, 12, th * 0.84);
        ctx.fillStyle = '#75462b';
        ctx.fillRect(2, -th * 0.36, 3, th * 0.72);
        ctx.fillRect(7, -th * 0.36, 3, th * 0.72);
        ctx.restore();
      }
    };
    drawTrack(-lh * 0.52, lh * 0.25, variant === 0);
    drawTrack(lh * 0.27, lh * 0.25, variant === 2);

    // Armored steel hull shadow & sloped glacis body
    ctx.fillStyle = 'rgba(5, 6, 4, 0.55)';
    roundRectPath(ctx, -lw * 0.44 + 2, -lh * 0.34 + 3, lw * 0.88, lh * 0.68, 4);
    ctx.fill();

    const hg = ctx.createLinearGradient(-lw * 0.44, -lh * 0.34, lw * 0.44, lh * 0.34);
    hg.addColorStop(0, '#4f5144');
    hg.addColorStop(0.45, '#3b3c32');
    hg.addColorStop(0.75, '#2b2923');
    hg.addColorStop(1, '#1d1c18');
    ctx.fillStyle = hg;
    roundRectPath(ctx, -lw * 0.44, -lh * 0.34, lw * 0.88, lh * 0.68, 4);
    ctx.fill();

    // Rich rust streaks, blast charring, and olive-drab chipped paint (clipped to hull)
    ctx.save();
    roundRectPath(ctx, -lw * 0.44, -lh * 0.34, lw * 0.88, lh * 0.68, 4);
    ctx.clip();
    paintWeatheringPatches(ctx, -lw * 0.42, -lh * 0.32, lw * 0.84, lh * 0.64, 28, rng, [
      'rgba(108, 52, 26, 0.36)',
      'rgba(16, 12, 10, 0.48)',
      'rgba(96, 102, 76, 0.24)',
      'rgba(138, 86, 42, 0.22)',
    ]);
    speckle(
      ctx,
      -lw * 0.42,
      -lh * 0.32,
      lw * 0.84,
      lh * 0.64,
      120,
      rng,
      'rgba(12, 10, 8, 0.24)',
      'rgba(176, 168, 140, 0.11)',
    );
    ctx.restore();

    // Sloped front glacis armor seam, driver/bow-gunner hatches, and fender boxes
    ctx.strokeStyle = 'rgba(15, 14, 11, 0.78)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lw * 0.22, -lh * 0.33);
    ctx.lineTo(lw * 0.22, lh * 0.33);
    ctx.moveTo(-lw * 0.16, -lh * 0.33);
    ctx.lineTo(-lw * 0.16, lh * 0.33);
    ctx.stroke();
    // Front bevel glint
    ctx.strokeStyle = 'rgba(205, 206, 178, 0.24)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lw * 0.23, -lh * 0.3);
    ctx.lineTo(lw * 0.42, -lh * 0.3);
    ctx.moveTo(lw * 0.23, -lh * 0.3);
    ctx.lineTo(lw * 0.23, lh * 0.3);
    ctx.stroke();

    // Driver & machine-gunner hatches on front glacis
    for (const hy of [-lh * 0.16, lh * 0.16]) {
      ctx.fillStyle = '#262721';
      ctx.fillRect(lw * 0.26, hy - 4, 8, 8);
      ctx.strokeStyle = '#606253';
      ctx.lineWidth = 0.9;
      ctx.strokeRect(lw * 0.26, hy - 4, 8, 8);
    }

    // Rear engine deck cooling louver grilles & charred twin exhaust mufflers
    ctx.fillStyle = '#141411';
    ctx.fillRect(-lw * 0.39, -lh * 0.25, lw * 0.2, lh * 0.5);
    ctx.strokeStyle = '#535147';
    ctx.lineWidth = 1.1;
    for (let lx = -lw * 0.37; lx < -lw * 0.2; lx += 3.8) {
      ctx.beginPath();
      ctx.moveTo(lx, -lh * 0.23);
      ctx.lineTo(lx, lh * 0.23);
      ctx.stroke();
    }
    ctx.fillStyle = '#3a2a20';
    ctx.fillRect(-lw * 0.45, -lh * 0.2, 5, lh * 0.14);
    ctx.fillRect(-lw * 0.45, lh * 0.06, 5, lh * 0.14);

    // Hull edge weld rivets
    drawRivets(ctx, [
      [-lw * 0.4, -lh * 0.3],
      [-lw * 0.18, -lh * 0.3],
      [lw * 0.2, -lh * 0.3],
      [lw * 0.4, -lh * 0.3],
      [-lw * 0.4, lh * 0.3],
      [-lw * 0.18, lh * 0.3],
      [lw * 0.2, lh * 0.3],
      [lw * 0.4, lh * 0.3],
    ]);

    // Twisted blown-open cast steel turret casting directional shadow onto hull
    const turX = 4;
    const turY = variant % 2 === 0 ? -1.5 : 1.5;
    const tr = Math.min(lw, lh) * 0.3;
    const gunAngle = variant === 0 ? -0.42 : variant === 1 ? 2.55 : -2.68;

    ctx.fillStyle = 'rgba(4, 5, 3, 0.62)';
    ctx.beginPath();
    ctx.arc(turX + 4, turY + 5, tr * 1.06, 0, Math.PI * 2);
    ctx.fill();

    // Gun barrel shadow & tapered steel barrel with double-baffle muzzle brake
    ctx.save();
    ctx.translate(turX, turY);
    ctx.rotate(gunAngle);
    ctx.strokeStyle = 'rgba(4, 5, 3, 0.52)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(tr * 0.4, 3);
    ctx.lineTo(tr * 2.42, 3);
    ctx.stroke();

    // Armored mantlet
    ctx.fillStyle = '#2d2e27';
    roundRectPath(ctx, tr * 0.42, -tr * 0.52, tr * 0.48, tr * 1.04, 3);
    ctx.fill();
    ctx.strokeStyle = '#11120f';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Tapered barrel core
    const brg = ctx.createLinearGradient(0, -3.5, 0, 3.5);
    brg.addColorStop(0, '#7c7e70');
    brg.addColorStop(0.45, '#3b3c33');
    brg.addColorStop(1, '#1a1a16');
    ctx.fillStyle = brg;
    ctx.fillRect(tr * 0.72, -3.1, tr * 1.62, 6.2);
    // Double-baffle muzzle brake + scorched tip
    ctx.fillStyle = '#22211d';
    ctx.fillRect(tr * 2.28, -4.4, 6.2, 8.8);
    ctx.fillStyle = '#0e0d0b';
    ctx.fillRect(tr * 2.38, -2.5, 2.2, 5);
    ctx.restore();

    // Cast turret dome with scorched paint & burnt interior hatch
    const tg = ctx.createRadialGradient(turX - 4, turY - 5, 1.5, turX, turY, tr);
    tg.addColorStop(0, '#626454');
    tg.addColorStop(0.48, '#3f4035');
    tg.addColorStop(0.85, '#26251f');
    tg.addColorStop(1, '#161512');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(turX, turY, tr, 0, Math.PI * 2);
    ctx.fill();
    paintWeatheringPatches(ctx, turX - tr, turY - tr, tr * 2, tr * 2, 8, rng, [
      'rgba(105, 48, 22, 0.36)',
      'rgba(12, 10, 8, 0.5)',
    ]);
    ctx.strokeStyle = 'rgba(12, 12, 10, 0.92)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(turX, turY, tr, 0, Math.PI * 2);
    ctx.stroke();

    // Open commander cupola hatch (deep dark pit + steel rim)
    ctx.fillStyle = '#090907';
    ctx.beginPath();
    ctx.arc(turX - 3, turY - 2, tr * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6f7160';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Swung-open hatch lid beside cupola
    ctx.fillStyle = '#47493e';
    ctx.beginPath();
    ctx.arc(turX - tr * 0.52, turY - tr * 0.45, tr * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#181814';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  } else if (kind === 'hedgehog') {
    const r = Math.min(w, h) * 0.47;
    // Piled sand/mud drift mound anchoring the steel beams into the ground
    const dirt = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 0.98);
    dirt.addColorStop(0, 'rgba(32, 26, 18, 0.52)');
    dirt.addColorStop(0.65, 'rgba(64, 52, 34, 0.25)');
    dirt.addColorStop(1, 'rgba(64, 52, 34, 0)');
    ctx.fillStyle = dirt;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.98, 0, Math.PI * 2);
    ctx.fill();

    const drawIBeam = (angle: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      // Soft ground shadow
      ctx.fillStyle = 'rgba(5, 7, 4, 0.48)';
      ctx.fillRect(-r + 3, -4 + 4, r * 2, 8);
      // Dark steel flanges
      ctx.fillStyle = '#2d2a26';
      ctx.fillRect(-r, -4.4, r * 2, 8.8);
      // Rust-streaked recessed inner web
      const wg = ctx.createLinearGradient(0, -3, 0, 3);
      wg.addColorStop(0, '#5a3824');
      wg.addColorStop(0.5, '#3b3732');
      wg.addColorStop(1, '#262320');
      ctx.fillStyle = wg;
      ctx.fillRect(-r, -2.2, r * 2, 4.4);
      // Chipped raw steel edge highlight
      ctx.fillStyle = 'rgba(190, 198, 202, 0.55)';
      ctx.fillRect(-r + 1, -4.2, r * 2 - 2, 1.3);
      // Organic rust patina blotches along beam
      ctx.save();
      ctx.beginPath();
      ctx.rect(-r, -4.4, r * 2, 8.8);
      ctx.clip();
      paintWeatheringPatches(ctx, -r, -5, r * 2, 10, 8, rng, [
        'rgba(128, 58, 24, 0.5)',
        'rgba(88, 40, 18, 0.45)',
        'rgba(28, 24, 20, 0.3)',
      ]);
      ctx.restore();
      ctx.restore();
    };
    drawIBeam(0.28 + variant * 0.25);
    drawIBeam(0.28 + variant * 0.25 + (Math.PI * 2) / 3);
    drawIBeam(0.28 + variant * 0.25 + (Math.PI * 4) / 3);

    // Welded central steel gusset plate + heavy hex bolts
    ctx.fillStyle = '#2c2926';
    ctx.beginPath();
    ctx.arc(cx, cy, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6c5a46';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    drawRivets(
      ctx,
      [
        [cx + 3.2, cy],
        [cx - 1.6, cy + 2.8],
        [cx - 1.6, cy - 2.8],
      ],
      1.1,
      '#c8ced2',
      '#141311',
    );
  } else if (kind === 'reactor') {
    const r = Math.min(w, h) * 0.48;
    // Ambient cyan floor illumination halo
    const glow = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r + 12);
    glow.addColorStop(0, 'rgba(98, 242, 255, 0.48)');
    glow.addColorStop(0.6, 'rgba(24, 152, 198, 0.16)');
    glow.addColorStop(1, 'rgba(98, 242, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
    ctx.fill();

    // Heavy octagonal titanium base plinth + AO shadow
    ctx.fillStyle = 'rgba(4, 8, 12, 0.56)';
    ctx.beginPath();
    ctx.arc(cx + 3, cy + 4, r, 0, Math.PI * 2);
    ctx.fill();

    const housing = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.12, cx, cy, r);
    housing.addColorStop(0, '#5a7082');
    housing.addColorStop(0.55, '#2d3f4f');
    housing.addColorStop(1, '#141e28');
    ctx.fillStyle = housing;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(10, 14, 18, 0.92)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.clip();
    speckle(
      ctx,
      cx - r,
      cy - r,
      r * 2,
      r * 2,
      90,
      rng,
      'rgba(10, 16, 22, 0.24)',
      'rgba(195, 224, 240, 0.12)',
    );
    ctx.restore();

    // 8 beveled radial heat-sink fins & hazard trim accents
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.fillStyle = '#0e161d';
      ctx.fillRect(r * 0.56, -3.2, r * 0.38, 6.4);
      ctx.fillStyle = i % 2 === 0 ? '#52687a' : '#3d5162';
      ctx.fillRect(r * 0.56, -2.0, r * 0.36, 4.0);
      // Warning chevron tips on cardinal fins
      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(232, 186, 58, 0.85)';
        ctx.fillRect(r * 0.84, -2.0, r * 0.08, 4.0);
      }
      ctx.restore();
    }

    // Perimeter containment bolts
    const boltPts: [number, number][] = [];
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      boltPts.push([cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8]);
    }
    drawRivets(ctx, boltPts, 1.3, '#b8d0e0', '#0f161d');

    // Containment copper/steel coil ring
    ctx.strokeStyle = '#18242e';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#62f2ff';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
    ctx.stroke();

    // Multi-layer plasma core + glass dome specular highlight
    const core = ctx.createRadialGradient(cx - r * 0.08, cy - r * 0.08, 1, cx, cy, r * 0.45);
    core.addColorStop(0, '#f0ffff');
    core.addColorStop(0.32, '#7ef5ff');
    core.addColorStop(0.7, '#1da4c9');
    core.addColorStop(1, '#0b3a4f');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.14, cy - r * 0.14, r * 0.18, r * 0.1, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'wire') {
    const vertical = h > w;
    const len = vertical ? h : w;
    const loops = Math.max(4, Math.floor(len / 18));
    ctx.fillStyle = 'rgba(42, 34, 22, 0.28)';
    ctx.fillRect(left, top, w, h);
    ctx.strokeStyle = 'rgba(165, 174, 178, 0.8)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < loops; i += 1) {
      const lx = vertical ? cx : left + ((i + 0.5) * w) / loops;
      const ly = vertical ? top + ((i + 0.5) * h) / loops : cy;
      const rr = Math.min(vertical ? w : h, 36) * 0.36;
      ctx.beginPath();
      ctx.arc(lx, ly, rr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(lx - rr * 0.78, ly - rr * 0.6);
      ctx.lineTo(lx + rr * 0.78, ly + rr * 0.6);
      ctx.stroke();
    }
    for (const [sx, sy] of [
      [left + 4, top + 4],
      [left + w - 4, top + 4],
      [left + 4, top + h - 4],
      [left + w - 4, top + h - 4],
    ] as const) {
      ctx.fillStyle = '#5c4428';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'energy_barrier') {
    const vertical = h >= w;
    const glow = ctx.createLinearGradient(
      vertical ? left - 6 : left,
      vertical ? top : top - 6,
      vertical ? left + w + 6 : left,
      vertical ? top : top + h + 6,
    );
    glow.addColorStop(0, 'rgba(98, 242, 255, 0)');
    glow.addColorStop(0.5, 'rgba(98, 242, 255, 0.55)');
    glow.addColorStop(1, 'rgba(98, 242, 255, 0)');
    ctx.fillStyle = glow;
    roundRectPath(ctx, left - 6, top - 6, w + 12, h + 12, 8);
    ctx.fill();

    ctx.fillStyle = 'rgba(42, 195, 230, 0.42)';
    roundRectPath(ctx, left, top, w, h, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(130, 248, 255, 0.92)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(225, 255, 255, 0.85)';
    if (vertical) ctx.fillRect(cx - 1.5, top + 8, 3, h - 16);
    else ctx.fillRect(left + 8, cy - 1.5, w - 16, 3);

    // Metallic emitter pylons
    ctx.fillStyle = '#324454';
    ctx.strokeStyle = '#121820';
    ctx.lineWidth = 1.4;
    if (vertical) {
      roundRectPath(ctx, left - 2, top - 3, w + 4, 11, 3);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, left - 2, top + h - 8, w + 4, 11, 3);
      ctx.fill();
      ctx.stroke();
    } else {
      roundRectPath(ctx, left - 3, top - 2, 11, h + 4, 3);
      ctx.fill();
      ctx.stroke();
      roundRectPath(ctx, left + w - 8, top - 2, 11, h + 4, 3);
      ctx.fill();
      ctx.stroke();
    }
  }
}

export function ensureCoverTexture(
  scene: Phaser.Scene,
  kind: CoverKind,
  era: EraId,
  width: number,
  height: number,
  variant: number,
): CoverTextureInfo | null {
  if (kind === 'water_block') return null;

  const w = Math.max(8, Math.round(width));
  const h = Math.max(8, Math.round(height));
  const pad = 16;
  const texScale = 3;
  const key = `cov-${kind}-${era}-${w}x${h}-v${variant}`;
  if (scene.textures.exists(key)) return { key, pad, texScale };

  const cw = w + pad * 2;
  const ch = h + pad * 2;
  const tex = scene.textures.createCanvas(key, cw * texScale, ch * texScale);
  if (!tex) return null;

  const ctx = tex.getContext();
  ctx.scale(texScale, texScale);
  drawCoverToContext(ctx, kind, era, pad, pad, w, h, variant, scene);
  tex.refresh();
  return { key, pad, texScale };
}

export function ensureBarricadeTexture(
  scene: Phaser.Scene,
  era: EraId,
  width: number,
  height: number,
  damageStage: 0 | 1 | 2,
): CoverTextureInfo | null {
  const w = Math.max(20, Math.round(width));
  const h = Math.max(120, Math.round(height));
  const pad = 18;
  const texScale = 3;
  const key = `barricade-${era}-${w}x${h}-d${damageStage}`;
  if (scene.textures.exists(key)) return { key, pad, texScale };

  const cw = w + pad * 2;
  const ch = h + pad * 2;
  const tex = scene.textures.createCanvas(key, cw * texScale, ch * texScale);
  if (!tex) return null;

  const ctx = tex.getContext();
  ctx.scale(texScale, texScale);
  const rng = mulberry32(w * 97 + h * 31 + damageStage * 709 + era.length * 193);
  const left = pad;
  const top = pad;
  const right = left + w;

  // Ambient directional shadow along east (enemy-facing) and west firing step
  const eastShadow = ctx.createLinearGradient(right - 2, 0, right + 16, 0);
  eastShadow.addColorStop(0, 'rgba(6, 8, 5, 0.56)');
  eastShadow.addColorStop(1, 'rgba(6, 8, 5, 0)');
  ctx.fillStyle = eastShadow;
  ctx.fillRect(right - 2, top + 2, 18, h - 2);

  // Western wooden/steel duckboard firing step for defenders
  const stepLeft = left - 12;
  ctx.fillStyle = era === 'future' ? '#25313a' : '#3a2f22';
  ctx.fillRect(stepLeft, top + 4, 13, h - 8);
  ctx.strokeStyle = 'rgba(10, 11, 8, 0.72)';
  ctx.lineWidth = 0.8;
  for (let py = top + 6; py < top + h - 6; py += 12) {
    ctx.fillStyle =
      era === 'future'
        ? rng() > 0.5
          ? '#30404c'
          : '#293742'
        : rng() > 0.5
          ? '#57432f'
          : '#4a3826';
    ctx.fillRect(stepLeft + 1, py, 11, 10);
    ctx.strokeRect(stepLeft + 1, py, 11, 10);
  }
  const plankRim = ctx.createLinearGradient(stepLeft, 0, left, 0);
  plankRim.addColorStop(0, 'rgba(12, 10, 8, 0.35)');
  plankRim.addColorStop(1, 'rgba(12, 10, 8, 0.05)');
  ctx.fillStyle = plankRim;
  ctx.fillRect(stepLeft, top + 4, 13, h - 8);

  // Structural core wall backing
  const coreGrad = ctx.createLinearGradient(left, 0, right, 0);
  if (era === 'future') {
    coreGrad.addColorStop(0, '#334654');
    coreGrad.addColorStop(0.5, '#4b6375');
    coreGrad.addColorStop(1, '#26343e');
  } else if (era === 'modern') {
    coreGrad.addColorStop(0, '#4f554e');
    coreGrad.addColorStop(0.5, '#6a7066');
    coreGrad.addColorStop(1, '#3b403a');
  } else {
    coreGrad.addColorStop(0, '#4d3b27');
    coreGrad.addColorStop(0.5, '#6d583c');
    coreGrad.addColorStop(1, '#382b1d');
  }
  ctx.fillStyle = coreGrad;
  roundRectPath(ctx, left, top, w, h, 3);
  ctx.fill();
  ctx.strokeStyle = '#181612';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Stacked burlap sandbags (two staggered rows) with weave texture & stitching
  const bagH = 22;
  const bagColors =
    era === 'future'
      ? ['#475b69', '#3f515e', '#526878']
      : era === 'modern'
        ? ['#8c8369', '#7d755c', '#988e72']
        : ['#99835b', '#88734d', '#a69066'];

  for (let row = 0; row < 2; row += 1) {
    const bx = row === 0 ? left + 1.5 : left + w * 0.44;
    const bw = w * 0.54;
    for (let by = top + 3 + (row === 1 ? bagH * 0.45 : 0); by < top + h - 10; by += bagH - 1) {
      const actualH = Math.min(bagH - 1, top + h - 3 - by);
      if (actualH < 8) continue;
      // Torn missing chunk in heavy damage stage
      const damaged = damageStage === 2 ? rng() < 0.34 : damageStage === 1 ? rng() < 0.14 : false;

      if (damaged) {
        // Spilled sand pile instead of intact sandbag
        const spill = ctx.createRadialGradient(
          bx + bw * 0.55,
          by + actualH * 0.5,
          1,
          bx + bw * 0.65,
          by + actualH * 0.5,
          bw * 0.95,
        );
        spill.addColorStop(
          0,
          era === 'future' ? 'rgba(98, 242, 255, 0.25)' : 'rgba(168, 146, 102, 0.78)',
        );
        spill.addColorStop(1, 'rgba(120, 104, 72, 0)');
        ctx.fillStyle = spill;
        ctx.beginPath();
        ctx.ellipse(bx + bw * 0.6, by + actualH * 0.5, bw * 1.1, actualH * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      const baseCol = bagColors[Math.floor(rng() * bagColors.length)]!;
      const bg = ctx.createLinearGradient(bx, by, bx + bw, by);
      bg.addColorStop(0, 'rgba(255, 244, 214, 0.25)');
      bg.addColorStop(0.5, baseCol);
      bg.addColorStop(1, 'rgba(24, 20, 14, 0.42)');
      ctx.fillStyle = baseCol;
      roundRectPath(ctx, bx, by, bw, actualH, 4.5);
      ctx.fill();
      ctx.fillStyle = bg;
      roundRectPath(ctx, bx, by, bw, actualH, 4.5);
      ctx.fill();

      // Burlap weave lines
      ctx.strokeStyle = 'rgba(28, 22, 14, 0.22)';
      ctx.lineWidth = 0.5;
      for (let wy = by + 3; wy < by + actualH - 2; wy += 3.2) {
        ctx.beginPath();
        ctx.moveTo(bx + 2, wy);
        ctx.lineTo(bx + bw - 2, wy);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(18, 15, 10, 0.85)';
      ctx.lineWidth = 0.9;
      roundRectPath(ctx, bx, by, bw, actualH, 4.5);
      ctx.stroke();
    }
  }

  // Timber / steel reinforcement posts & bolted brackets spaced vertically
  const rivetPoints: [number, number][] = [];
  for (let py = top + 18; py < top + h - 10; py += 68) {
    ctx.fillStyle = 'rgba(10, 10, 8, 0.5)';
    ctx.fillRect(left - 1, py - 4, w + 4, 11);
    ctx.fillStyle = era === 'future' ? '#2c3d4a' : '#3a2b1c';
    ctx.strokeStyle = '#141210';
    ctx.lineWidth = 1.1;
    roundRectPath(ctx, left - 2, py - 5, w + 4, 10, 2);
    ctx.fill();
    ctx.stroke();
    if (era === 'future') {
      ctx.fillStyle = damageStage === 2 ? 'rgba(255, 84, 70, 0.8)' : 'rgba(98, 242, 255, 0.72)';
      ctx.fillRect(left + w * 0.42, py - 2, 4, 4);
    }
    rivetPoints.push([left + 3, py], [right - 3, py]);
  }
  drawRivets(ctx, rivetPoints, 1.15);

  // Center defender gate / step-over pass so the player can read where to cross out for loot
  const gateTop = top + h / 2 - 32;
  const gateH = 64;
  ctx.fillStyle = era === 'future' ? 'rgba(30, 52, 68, 0.92)' : 'rgba(66, 50, 32, 0.95)';
  ctx.fillRect(left - 2, gateTop, w + 4, gateH);
  ctx.strokeStyle = era === 'future' ? 'rgba(98, 242, 255, 0.72)' : 'rgba(218, 190, 128, 0.68)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(left - 1, gateTop + 1, w + 2, gateH - 2);
  ctx.strokeStyle = era === 'future' ? 'rgba(98, 242, 255, 0.45)' : 'rgba(20, 16, 10, 0.55)';
  ctx.lineWidth = 1.1;
  for (let gy = gateTop + 10; gy < gateTop + gateH - 6; gy += 11) {
    ctx.beginPath();
    ctx.moveTo(left + 2, gy);
    ctx.lineTo(right - 2, gy);
    ctx.stroke();
  }

  // Eastern defensive barbed wire coils along the enemy breach face (gap at center gate)
  const wireX = right + 6;
  ctx.strokeStyle = 'rgba(18, 20, 18, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let wy = top + 8; wy < top + h - 8; wy += 12) {
    if (wy > gateTop - 6 && wy < gateTop + gateH + 6) continue;
    const r = 4.6 + rng() * 1.4;
    ctx.moveTo(wireX + r, wy);
    ctx.arc(wireX, wy, r, 0, Math.PI * 2);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(155, 165, 162, 0.65)';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  for (let wy = top + 8; wy < top + h - 8; wy += 12) {
    if (wy > gateTop - 6 && wy < gateTop + gateH + 6) continue;
    const r = 4.4;
    ctx.moveTo(wireX - r * 0.6, wy - r * 0.6);
    ctx.lineTo(wireX + r * 0.6, wy + r * 0.6);
    ctx.moveTo(wireX + r * 0.6, wy - r * 0.6);
    ctx.lineTo(wireX - r * 0.6, wy + r * 0.6);
  }
  ctx.stroke();

  // Weathering, cracks & red warning stress marks for damaged stages
  paintWeatheringPatches(ctx, left, top, w, h, damageStage === 0 ? 8 : 22, rng, [
    'rgba(22, 18, 12, 0.25)',
    'rgba(102, 86, 58, 0.2)',
    ...(damageStage >= 1 ? ['rgba(12, 10, 8, 0.42)'] : []),
  ]);
  if (damageStage >= 1) {
    ctx.strokeStyle = damageStage === 2 ? 'rgba(20, 14, 10, 0.85)' : 'rgba(28, 20, 14, 0.65)';
    ctx.lineWidth = damageStage === 2 ? 1.8 : 1.1;
    const crackCount = damageStage === 2 ? 16 : 8;
    for (let i = 0; i < crackCount; i += 1) {
      const sy = top + 20 + rng() * (h - 40);
      const sx = left + 4 + rng() * (w - 8);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + (rng() - 0.5) * 14, sy + 10 + rng() * 14);
      ctx.lineTo(sx + (rng() - 0.5) * 18, sy + 20 + rng() * 18);
      ctx.stroke();
    }
  }
  if (damageStage === 2) {
    ctx.fillStyle = 'rgba(255, 76, 62, 0.16)';
    ctx.fillRect(left, top, w, h);
  }
  speckle(ctx, left, top, w, h, 70, rng, 'rgba(18, 14, 10, 0.3)', 'rgba(225, 208, 175, 0.18)');

  tex.refresh();
  return { key, pad, texScale };
}

export function ensureMgEmplacementTexture(
  scene: Phaser.Scene,
  era: EraId,
): CoverTextureInfo | null {
  const w = 68;
  const h = 48;
  const pad = 0;
  const texScale = 3;
  const key = `mg-emplacement-${era}`;
  if (scene.textures.exists(key)) return { key, pad, texScale };

  const tex = scene.textures.createCanvas(key, w * texScale, h * texScale);
  if (!tex) return null;

  const ctx = tex.getContext();
  ctx.scale(texScale, texScale);
  const isFuture = era === 'future';
  const px = Math.round(w * 0.42);
  const py = Math.round(h / 2);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(6, 8, 5, 0.44)';
  ctx.beginPath();
  ctx.ellipse(px + 2, py + 4, 24, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Heavy tripod legs (rear left/right + forward)
  const legs: readonly [number, number, number, number][] = [
    [px, py, px - 16, py - 15],
    [px, py, px - 16, py + 15],
    [px + 2, py, px + 18, py],
  ];
  for (const [x1, y1, x2, y2] of legs) {
    ctx.strokeStyle = 'rgba(12, 13, 10, 0.9)';
    ctx.lineWidth = 4.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.strokeStyle = isFuture ? '#334552' : '#4a4f46';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    // Foot spade pad
    ctx.fillStyle = '#242722';
    ctx.beginPath();
    ctx.arc(x2, y2, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Left-side olive ammo box & brass belt feeding into receiver
  ctx.fillStyle = 'rgba(8, 10, 7, 0.45)';
  ctx.fillRect(px - 10, py - 17, 13, 9);
  ctx.fillStyle = isFuture ? '#2e3f4d' : '#4e5938';
  ctx.strokeStyle = '#141712';
  ctx.lineWidth = 1;
  roundRectPath(ctx, px - 11, py - 18, 13, 9, 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isFuture ? '#62f2ff' : '#d9b44f';
  for (let bx = px - 7; bx <= px - 1; bx += 2.2) {
    ctx.fillRect(bx, py - 10, 1.5, 6.8);
  }

  // Central pivot ring & bolt
  ctx.fillStyle = '#292e2b';
  ctx.strokeStyle = '#121512';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(px, py, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#757e78';
  ctx.beginPath();
  ctx.arc(px - 0.5, py - 0.5, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Rear spade grips
  ctx.strokeStyle = '#151814';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(px - 10, py - 5);
  ctx.lineTo(px - 16, py - 5);
  ctx.moveTo(px - 10, py + 5);
  ctx.lineTo(px - 16, py + 5);
  ctx.moveTo(px - 16, py - 6.5);
  ctx.lineTo(px - 16, py + 6.5);
  ctx.stroke();
  ctx.strokeStyle = '#5c4128';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(px - 16, py - 6);
  ctx.lineTo(px - 16, py + 6);
  ctx.stroke();

  // Heavy MG receiver body with rivets
  const recGrad = ctx.createLinearGradient(0, py - 4.5, 0, py + 4.5);
  if (isFuture) {
    recGrad.addColorStop(0, '#62788a');
    recGrad.addColorStop(0.5, '#394a57');
    recGrad.addColorStop(1, '#1f2830');
  } else {
    recGrad.addColorStop(0, '#68706e');
    recGrad.addColorStop(0.45, '#393e3d');
    recGrad.addColorStop(1, '#1f2322');
  }
  ctx.fillStyle = recGrad;
  ctx.strokeStyle = '#121514';
  ctx.lineWidth = 1.1;
  roundRectPath(ctx, px - 10, py - 4.4, 21, 8.8, 1.8);
  ctx.fill();
  ctx.stroke();
  drawRivets(
    ctx,
    [
      [px - 6, py - 2.6],
      [px - 6, py + 2.6],
      [px + 6, py - 2.6],
      [px + 6, py + 2.6],
    ],
    0.85,
  );

  // Small angled frontal gun shield
  ctx.fillStyle = isFuture ? '#3a4e5e' : '#565d4f';
  ctx.strokeStyle = '#141712';
  ctx.lineWidth = 1;
  roundRectPath(ctx, px + 8, py - 11.5, 4.2, 23, 1.4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(220, 230, 215, 0.28)';
  ctx.fillRect(px + 9, py - 10.5, 1.2, 21);

  // Perforated heavy barrel shroud + muzzle flash hider
  const barrelGrad = ctx.createLinearGradient(0, py - 2.6, 0, py + 2.6);
  barrelGrad.addColorStop(0, '#78828a');
  barrelGrad.addColorStop(0.5, '#353b40');
  barrelGrad.addColorStop(1, '#1b1f22');
  ctx.fillStyle = barrelGrad;
  ctx.strokeStyle = '#121414';
  ctx.lineWidth = 0.9;
  roundRectPath(ctx, px + 11, py - 2.7, 19, 5.4, 1);
  ctx.fill();
  ctx.stroke();

  if (isFuture) {
    ctx.fillStyle = 'rgba(98, 242, 255, 0.78)';
    ctx.fillRect(px + 13, py - 0.8, 14.5, 1.6);
  } else {
    ctx.fillStyle = '#16181a';
    for (let vx = px + 13.5; vx < px + 27; vx += 3.2) {
      ctx.fillRect(vx, py - 1.4, 1.6, 2.8);
    }
  }
  ctx.fillStyle = '#24292e';
  roundRectPath(ctx, px + 29, py - 3.2, 7.2, 6.4, 1.2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(225, 238, 248, 0.45)';
  ctx.fillRect(px + 12, py - 1.8, 16, 0.8);

  tex.refresh();
  return { key, pad, texScale };
}
