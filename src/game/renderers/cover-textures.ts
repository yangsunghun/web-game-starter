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
): void {
  if (kind === 'water_block') return;
  const w = Math.max(8, Math.round(width));
  const h = Math.max(8, Math.round(height));
  const rng = mulberry32(w * 73 + h * 41 + variant * 977 + kind.length * 131);
  const cx = left + w / 2;
  const cy = top + h / 2;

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
      ['#64778a', '#40505f', '#242e38'],
      ['#785e54', '#503b34', '#2e221e'],
      ['#5c6658', '#3c443a', '#212620'],
    ] as const;
    const pal = palettes[variant % palettes.length]!;

    // Soft tire ground shadow
    ctx.fillStyle = 'rgba(5, 7, 5, 0.48)';
    roundRectPath(ctx, left + 3, top + 5, w, h, 9);
    ctx.fill();

    // Metallic body gradient
    const bg = ctx.createLinearGradient(left, top, left, top + h);
    bg.addColorStop(0, pal[0]);
    bg.addColorStop(0.55, pal[1]);
    bg.addColorStop(1, pal[2]);
    ctx.fillStyle = bg;
    roundRectPath(ctx, left, top, w, h, 8);
    ctx.fill();

    // Hood crease highlights
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left + w * 0.72, top + 7);
    ctx.lineTo(left + w - 8, top + 9);
    ctx.moveTo(left + w * 0.72, top + h - 7);
    ctx.lineTo(left + w - 8, top + h - 9);
    ctx.stroke();

    // Tinted windshield & rear window with diagonal reflection
    const glass = ctx.createLinearGradient(left + w * 0.2, top + 5, left + w * 0.74, top + h - 5);
    glass.addColorStop(0, '#2a3c4a');
    glass.addColorStop(0.45, '#131d25');
    glass.addColorStop(1, '#1d2b35');
    ctx.fillStyle = glass;
    roundRectPath(ctx, left + w * 0.22, top + 5, w * 0.52, h - 10, 4);
    ctx.fill();

    // Roof panel bevel
    const roof = ctx.createLinearGradient(0, top + 7, 0, top + h - 7);
    roof.addColorStop(0, pal[0]);
    roof.addColorStop(1, pal[2]);
    ctx.fillStyle = roof;
    roundRectPath(ctx, left + w * 0.33, top + 7, w * 0.29, h - 14, 3);
    ctx.fill();

    // Sky glare streak across windshield
    ctx.fillStyle = 'rgba(220, 240, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(left + w * 0.63, top + 7);
    ctx.lineTo(left + w * 0.69, top + 7);
    ctx.lineTo(left + w * 0.65, top + h - 7);
    ctx.lineTo(left + w * 0.59, top + h - 7);
    ctx.closePath();
    ctx.fill();

    // Headlight & taillight glows
    ctx.fillStyle = '#fff1be';
    ctx.fillRect(left + w - 4, top + 5, 3, 7);
    ctx.fillRect(left + w - 4, top + h - 12, 3, 7);
    ctx.fillStyle = '#ff4b3a';
    ctx.fillRect(left + 1, top + 5, 3, 7);
    ctx.fillRect(left + 1, top + h - 12, 3, 7);

    // Side-view mirrors & windshield wiper blades
    ctx.fillStyle = pal[2];
    ctx.fillRect(left + w * 0.64, top - 2, 5, 3);
    ctx.fillRect(left + w * 0.64, top + h - 1, 5, 3);
    ctx.strokeStyle = 'rgba(18, 22, 26, 0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left + w * 0.68, top + 9);
    ctx.lineTo(left + w * 0.72, top + 19);
    ctx.moveTo(left + w * 0.68, top + h - 18);
    ctx.lineTo(left + w * 0.72, top + h - 8);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(14, 16, 18, 0.8)';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, left + 0.5, top + 0.5, w - 1, h - 1, 8);
    ctx.stroke();
  } else if (kind === 'wreck') {
    const vertical = h > w;
    const lw = vertical ? h : w;
    const lh = vertical ? w : h;

    ctx.save();
    ctx.translate(cx, cy);
    if (vertical) ctx.rotate(Math.PI / 2);

    // Oil stain & scorched shadow underneath
    const soot = ctx.createRadialGradient(0, 0, lw * 0.1, 0, 0, lw * 0.65);
    soot.addColorStop(0, 'rgba(10, 8, 6, 0.68)');
    soot.addColorStop(0.7, 'rgba(18, 14, 10, 0.34)');
    soot.addColorStop(1, 'rgba(18, 14, 10, 0)');
    ctx.fillStyle = soot;
    ctx.beginPath();
    ctx.arc(0, 0, lw * 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Armored steel tracks with tread ridges
    ctx.fillStyle = '#1b1d1a';
    roundRectPath(ctx, -lw * 0.48, -lh * 0.5, lw * 0.96, lh * 0.24, 3);
    ctx.fill();
    roundRectPath(ctx, -lw * 0.48, lh * 0.26, lw * 0.96, lh * 0.24, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(92, 92, 82, 0.4)';
    ctx.lineWidth = 1.5;
    for (let tx = -lw * 0.44; tx < lw * 0.44; tx += 7) {
      ctx.beginPath();
      ctx.moveTo(tx, -lh * 0.48);
      ctx.lineTo(tx, -lh * 0.28);
      ctx.moveTo(tx, lh * 0.28);
      ctx.lineTo(tx, lh * 0.48);
      ctx.stroke();
    }

    // Charred hull plating
    const hg = ctx.createLinearGradient(0, -lh * 0.34, 0, lh * 0.34);
    hg.addColorStop(0, '#555a4e');
    hg.addColorStop(0.5, '#3b3e36');
    hg.addColorStop(1, '#232520');
    ctx.fillStyle = hg;
    roundRectPath(ctx, -lw * 0.43, -lh * 0.34, lw * 0.86, lh * 0.68, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(14, 14, 12, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Hull engine deck ventilation louvers (rear)
    ctx.strokeStyle = 'rgba(16, 18, 14, 0.65)';
    ctx.lineWidth = 1.4;
    for (let lx = -lw * 0.38; lx < -lw * 0.16; lx += 4.5) {
      ctx.beginPath();
      ctx.moveTo(lx, -lh * 0.24);
      ctx.lineTo(lx, lh * 0.24);
      ctx.stroke();
    }

    // Blown skewed turret & bent steel barrel
    const tr = Math.min(lw, lh) * 0.28;
    const tg = ctx.createRadialGradient(-2, -3, 1, 4, -1, tr);
    tg.addColorStop(0, '#494c42');
    tg.addColorStop(1, '#1c1d19');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(4, -1, tr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(12, 12, 10, 0.9)';
    ctx.stroke();

    // Dark open commander cupola hatch
    ctx.fillStyle = '#0d0e0b';
    ctx.beginPath();
    ctx.arc(1, -3, tr * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#686e60';
    ctx.lineWidth = 1;
    ctx.stroke();

    const angle = variant % 2 === 0 ? -0.58 : 2.38;
    ctx.strokeStyle = '#181a16';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(4, -1);
    ctx.lineTo(4 + Math.cos(angle) * tr * 2.2, -1 + Math.sin(angle) * tr * 2.2);
    ctx.stroke();
    ctx.strokeStyle = '#6c7268';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(4, -1);
    ctx.lineTo(4 + Math.cos(angle) * tr * 2.1, -1 + Math.sin(angle) * tr * 2.1);
    ctx.stroke();

    ctx.restore();
  } else if (kind === 'hedgehog') {
    const r = Math.min(w, h) * 0.46;
    const drawBeam = (angle: number) => {
      const dx = Math.cos(angle) * r;
      const dy = Math.sin(angle) * r;
      ctx.lineCap = 'square';
      ctx.strokeStyle = 'rgba(6, 8, 6, 0.42)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx - dx + 2.5, cy - dy + 3.5);
      ctx.lineTo(cx + dx + 2.5, cy + dy + 3.5);
      ctx.stroke();
      ctx.strokeStyle = '#3b3833';
      ctx.lineWidth = 6.2;
      ctx.beginPath();
      ctx.moveTo(cx - dx, cy - dy);
      ctx.lineTo(cx + dx, cy + dy);
      ctx.stroke();
      ctx.strokeStyle = '#9aa0a4';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - dx * 0.9, cy - dy * 0.9 - 1);
      ctx.lineTo(cx + dx * 0.9, cy + dy * 0.9 - 1);
      ctx.stroke();
    };
    drawBeam(0.25);
    drawBeam(0.25 + (Math.PI * 2) / 3);
    drawBeam(0.25 + (Math.PI * 4) / 3);
    ctx.fillStyle = '#262422';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Welded gusset rivets
    ctx.fillStyle = '#b4bcc2';
    for (let i = 0; i < 3; i += 1) {
      const a = 0.25 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 2.8, cy + Math.sin(a) * 2.8, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'reactor') {
    const r = Math.min(w, h) * 0.48;
    const glow = ctx.createRadialGradient(cx, cy, r * 0.35, cx, cy, r + 11);
    glow.addColorStop(0, 'rgba(98, 242, 255, 0.45)');
    glow.addColorStop(1, 'rgba(98, 242, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 11, 0, Math.PI * 2);
    ctx.fill();

    const housing = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
    housing.addColorStop(0, '#4d6578');
    housing.addColorStop(0.65, '#293b4b');
    housing.addColorStop(1, '#16202a');
    ctx.fillStyle = housing;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // 8 radial cooling fins
    ctx.strokeStyle = '#18242e';
    ctx.lineWidth = 3.2;
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r * 0.56, cy + Math.sin(a) * r * 0.56);
      ctx.lineTo(cx + Math.cos(a) * r * 0.94, cy + Math.sin(a) * r * 0.94);
      ctx.stroke();
    }
    ctx.strokeStyle = '#62f2ff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
    ctx.stroke();

    const core = ctx.createRadialGradient(cx, cy, 1, cx, cy, r * 0.46);
    core.addColorStop(0, '#e6ffff');
    core.addColorStop(0.45, '#58ecff');
    core.addColorStop(1, '#127391');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.46, 0, Math.PI * 2);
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
  const pad = 14;
  const texScale = 2;
  const key = `cov-${kind}-${era}-${w}x${h}-v${variant}`;
  if (scene.textures.exists(key)) return { key, pad, texScale };

  const cw = w + pad * 2;
  const ch = h + pad * 2;
  const tex = scene.textures.createCanvas(key, cw * texScale, ch * texScale);
  if (!tex) return null;

  const ctx = tex.getContext();
  ctx.scale(texScale, texScale);
  drawCoverToContext(ctx, kind, era, pad, pad, w, h, variant);
  tex.refresh();
  return { key, pad, texScale };
}
