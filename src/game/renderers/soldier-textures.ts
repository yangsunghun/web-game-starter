import type Phaser from 'phaser';
import type { UnitSpriteKey } from '../../domain/art-assets';
import type { BattleTheater, EraId, UnitRole, WeaponId } from '../../domain/types';
import { getSoldierPalette, type Palette } from './soldier-palettes';

export function resolveUnitSpriteKey(
  era: EraId,
  team: 'ally' | 'enemy',
  role: UnitRole,
  unarmed = false,
): UnitSpriteKey {
  if (role === 'drone') return 'enemy_drone';
  if (role === 'spider_bot') return 'enemy_spider';
  if (role === 'katana_rusher') return 'enemy_katana';
  if (role === 'cyber_blade') return 'enemy_cyber';
  if (role === 'riot_shield') return 'enemy_riot';

  if (team === 'ally') {
    if (era === 'future') return unarmed ? 'ally_future_unarmed' : 'ally_future';
    if (era === 'modern') return unarmed ? 'ally_modern_unarmed' : 'ally_modern';
    return unarmed ? 'ally_ww2_unarmed' : 'ally_ww2';
  }

  if (era === 'future' || role === 'shield_heavy') return 'enemy_future';
  if (role === 'flamer' || (era === 'ww2' && role === 'heavy')) return 'enemy_ww2_heavy';
  if (era === 'modern' || role === 'laser_sniper') return 'enemy_modern';
  return 'enemy_ww2';
}

export function getUnitTextureKey(key: UnitSpriteKey): string {
  return `unit-${key}`;
}

export function getUnitDisplaySize(role: UnitRole, isPlayer: boolean): number {
  if (role === 'heavy' || role === 'shield_heavy' || role === 'flamer') return 62;
  if (role === 'riot_shield') return 56;
  if (role === 'katana_rusher' || role === 'cyber_blade') return 58;
  if (role === 'drone' || role === 'spider_bot') return 40;
  if (isPlayer) return 54;
  return 50;
}

function hex(color: number): string {
  return `#${color.toString(16).padStart(6, '0')}`;
}

function shade(color: number, amount: number): string {
  const r = Math.max(0, Math.min(255, ((color >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((color >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (color & 255) + amount));
  return `rgb(${r},${g},${b})`;
}

function roundRect(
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

export type SoldierTextureInput = {
  era: EraId;
  team: 'ally' | 'enemy';
  role: UnitRole;
  theater?: BattleTheater;
  hvt?: boolean;
  isPlayer: boolean;
  weaponId: WeaponId | null;
};

export const SOLDIER_TEX_SCALE = 2;
export const SOLDIER_LOGICAL_SIZE = 76;

function drawWeaponToContext(
  ctx: CanvasRenderingContext2D,
  weaponId: WeaponId,
  ox: number,
  oy: number,
  s: number,
): void {
  const rect = (x1: number, y1: number, x2: number, y2: number, fill: string, stroke = true) => {
    const x = ox + x1 * s;
    const y = oy + y1 * s;
    const w = (x2 - x1) * s;
    const h = (y2 - y1) * s;
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    if (stroke) {
      ctx.strokeStyle = 'rgba(14,16,12,0.9)';
      ctx.lineWidth = 0.75;
      ctx.strokeRect(x, y, w, h);
    }
  };

  const woodGrad = ctx.createLinearGradient(0, oy - 3 * s, 0, oy + 3 * s);
  woodGrad.addColorStop(0, '#ab7442');
  woodGrad.addColorStop(0.5, '#86572e');
  woodGrad.addColorStop(1, '#583619');

  const steelGrad = ctx.createLinearGradient(0, oy - 2.5 * s, 0, oy + 2.5 * s);
  steelGrad.addColorStop(0, '#6a747e');
  steelGrad.addColorStop(0.45, '#31373d');
  steelGrad.addColorStop(1, '#1c2024');

  const gunmetal = '#4c555e';
  const tan = '#a8966e';
  const highlight = 'rgba(220,234,246,0.58)';

  switch (weaponId) {
    case 'rifle':
      rect(-4, -2.0, 13.5, 2.0, woodGrad as unknown as string);
      rect(6, -2.2, 14.8, 2.2, steelGrad as unknown as string);
      rect(14.8, -1.1, 30, 1.1, steelGrad as unknown as string);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 15 * s, oy - 0.65 * s, 14 * s, 0.55 * s);
      // Bolt handle knob
      rect(9.5, 1.6, 11.2, 3.6, '#7a848e');
      break;
    case 'smg':
      rect(-0.5, -2.0, 13.8, 2.0, steelGrad as unknown as string);
      rect(8, -5.0, 11.6, 4.6, gunmetal); // side mag & housing
      rect(13.8, -1.25, 22.5, 1.25, gunmetal);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 14.2 * s, oy - 0.7 * s, 7.6 * s, 0.55 * s);
      break;
    case 'mg42':
      rect(-5, -2.3, 11.5, 2.3, woodGrad as unknown as string);
      rect(6, -2.9, 29, 2.9, steelGrad as unknown as string);
      rect(14, -2.1, 27, 2.1, '#58626b'); // perforated barrel shroud
      // Cooling vent slots
      ctx.fillStyle = '#181c20';
      for (let vx = 15.5; vx < 26; vx += 2.6) {
        ctx.fillRect(ox + vx * s, oy - 1.4 * s, 1.3 * s, 2.8 * s);
      }
      // Brass ammo belt
      for (let bx = 11.2; bx < 16.5; bx += 1.3) {
        rect(bx, -6.0, bx + 1.0, -2.9, '#dbb04c', false);
      }
      rect(22.5, -5.4, 24.2, 5.4, '#3b4248'); // bipod
      break;
    case 'shotgun':
      rect(-4, -2.1, 11.5, 2.1, woodGrad as unknown as string);
      rect(10.5, -2.6, 18.8, 2.6, '#6e4522'); // ribbed pump forend
      ctx.strokeStyle = 'rgba(28,16,8,0.6)';
      ctx.lineWidth = 0.7;
      for (let rx = 12; rx <= 17.5; rx += 1.8) {
        ctx.beginPath();
        ctx.moveTo(ox + rx * s, oy - 2.5 * s);
        ctx.lineTo(ox + rx * s, oy + 2.5 * s);
        ctx.stroke();
      }
      rect(18.8, -1.75, 26.5, 1.75, steelGrad as unknown as string);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 19 * s, oy - 0.8 * s, 7 * s, 0.55 * s);
      break;
    case 'sniper':
      rect(-5, -2.0, 12.5, 2.0, woodGrad as unknown as string);
      rect(6, -2.2, 16.8, 2.2, gunmetal);
      rect(16.8, -1.1, 35, 1.1, steelGrad as unknown as string);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 17 * s, oy - 0.55 * s, 17 * s, 0.5 * s);
      rect(7.5, -3.9, 17.2, -1.4, '#1b1f24'); // telescopic optic
      ctx.fillStyle = '#8ef0ff';
      ctx.fillRect(ox + 16.4 * s, oy - 3.6 * s, 1.1 * s, 1.8 * s);
      break;
    case 'flamethrower':
      rect(2, -2.4, 20.5, 2.4, gunmetal);
      rect(5.5, -4.1, 13.5, -2.1, '#d95b2b'); // pressurized fuel hose
      rect(20.5, -2.0, 27, 2.0, '#8f4324');
      ctx.fillStyle = 'rgba(255,148,48,0.9)';
      ctx.beginPath();
      ctx.arc(ox + 28.5 * s, oy, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3ad';
      ctx.beginPath();
      ctx.arc(ox + 28.5 * s, oy, 1.2 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'bazooka':
      rect(-15.5, -3.3, 24.5, 3.3, '#4c5e3e');
      rect(-18.5, -4.7, -14.2, 4.7, '#2d3825'); // exhaust venturi cone
      rect(-3, -3.6, 5, 3.6, '#3b4a30'); // grip collar
      rect(23.5, -3.8, 27.6, 3.8, '#e0553e'); // warhead nose cone
      ctx.fillStyle = 'rgba(220,235,195,0.22)';
      ctx.fillRect(ox - 12 * s, oy - 1.5 * s, 33 * s, 1.1 * s);
      break;
    case 'assault_rifle':
      rect(-3, -1.9, 15.8, 1.9, steelGrad as unknown as string);
      rect(9.5, -3.6, 13.6, 1.3, tan); // curved PMAG
      rect(15.8, -1.3, 27, 1.3, steelGrad as unknown as string);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 16 * s, oy - 0.65 * s, 10 * s, 0.55 * s);
      // EOTech holographic sight + red reticle dot
      rect(8.5, -2.5, 13.0, 2.5, '#25292d');
      ctx.fillStyle = '#ff4a3a';
      ctx.beginPath();
      ctx.arc(ox + 10.7 * s, oy, 1.1 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'dmr':
      rect(-4, -2.0, 15.5, 2.0, tan);
      rect(15.5, -1.2, 32, 1.2, steelGrad as unknown as string);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 16 * s, oy - 0.55 * s, 15 * s, 0.5 * s);
      rect(8, -3.8, 16.5, -1.4, '#202428');
      ctx.fillStyle = '#7be3f6';
      ctx.fillRect(ox + 15.8 * s, oy - 3.5 * s, 1.0 * s, 1.7 * s);
      break;
    case 'grenade_launcher':
      rect(0, -2.2, 11.5, 2.2, steelGrad as unknown as string);
      rect(9.2, -5.2, 17.5, 5.2, gunmetal); // rotary 6-round drum
      rect(10.6, -3.9, 16.1, 3.9, '#c7a44c', false);
      rect(17.5, -2.4, 25.5, 2.4, steelGrad as unknown as string);
      break;
    case 'plasma_rifle': {
      const alloy = ctx.createLinearGradient(0, oy - 2.6 * s, 0, oy + 2.6 * s);
      alloy.addColorStop(0, '#eef7fc');
      alloy.addColorStop(0.5, '#b8cad6');
      alloy.addColorStop(1, '#687d8c');
      rect(-3, -2.5, 18.8, 2.5, alloy as unknown as string);
      rect(18.8, -2.0, 28, 2.0, '#364857');
      ctx.fillStyle = '#62f2ff';
      ctx.fillRect(ox + 8.5 * s, oy - 1.15 * s, 14.5 * s, 2.3 * s);
      ctx.fillStyle = '#e0ffff';
      ctx.fillRect(ox + 21.5 * s, oy - 0.55 * s, 5.5 * s, 1.1 * s);
      break;
    }
    case 'arc_cannon':
      rect(-1.5, -3.0, 16.5, 3.0, '#33485a');
      rect(16.5, -3.4, 28.2, -1.4, '#8cf4ff');
      rect(16.5, 1.4, 28.2, 3.4, '#8cf4ff');
      ctx.strokeStyle = '#e0ffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ox + 26.5 * s, oy - 1.5 * s);
      ctx.lineTo(ox + 27.6 * s, oy);
      ctx.lineTo(ox + 26.5 * s, oy + 1.5 * s);
      ctx.stroke();
      break;
    case 'smart_launcher':
      rect(-10.5, -5.2, 22.5, 5.2, '#433854');
      rect(20.5, -4.6, 24.5, 4.6, '#ff7ef5');
      ctx.fillStyle = '#1b1426';
      for (const py of [-2.6, 0, 2.6]) {
        ctx.beginPath();
        ctx.arc(ox + 22.5 * s, oy + py * s, 1.0 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'railgun':
      rect(-5.5, -3.2, 14.5, 3.2, '#354352');
      rect(12, -3.3, 34, -1.25, '#b6cadb');
      rect(12, 1.25, 34, 3.3, '#b6cadb');
      ctx.fillStyle = '#62f2ff';
      ctx.fillRect(ox + 12 * s, oy - 0.8 * s, 21.5 * s, 1.6 * s);
      ctx.fillStyle = '#e6ffff';
      ctx.fillRect(ox + 14 * s, oy - 0.35 * s, 19 * s, 0.7 * s);
      break;
    case 'silenced_pistol':
      rect(5.5, -1.6, 13.5, 1.6, steelGrad as unknown as string);
      rect(13.5, -1.6, 24.5, 1.6, '#232724');
      ctx.strokeStyle = '#75818a';
      ctx.lineWidth = 0.8;
      for (const fx of [16.5, 19.5, 22.2]) {
        ctx.beginPath();
        ctx.moveTo(ox + fx * s, oy - 1.55 * s);
        ctx.lineTo(ox + fx * s, oy + 1.55 * s);
        ctx.stroke();
      }
      break;
    case 'silenced_smg':
      rect(-0.5, -2.0, 13.5, 2.0, steelGrad as unknown as string);
      rect(13.5, -1.75, 27.5, 1.75, '#212523');
      rect(7, -4.1, 10.6, -1.8, gunmetal);
      ctx.strokeStyle = '#75818a';
      ctx.lineWidth = 0.8;
      for (const fx of [17.5, 21, 24.5]) {
        ctx.beginPath();
        ctx.moveTo(ox + fx * s, oy - 1.7 * s);
        ctx.lineTo(ox + fx * s, oy + 1.7 * s);
        ctx.stroke();
      }
      break;
  }
}

function drawHumanoidSoldier(
  ctx: CanvasRenderingContext2D,
  u: SoldierTextureInput,
  p: Palette,
  cx: number,
  cy: number,
): void {
  const s = u.role === 'heavy' || u.role === 'shield_heavy' ? 1.18 : u.isPlayer ? 1.05 : 0.98;
  const poly = (
    pts: readonly [number, number][],
    fill: string | CanvasGradient,
    strokeAlpha = 0.72,
  ) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(cx + x * s, cy + y * s);
      else ctx.lineTo(cx + x * s, cy + y * s);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (strokeAlpha > 0) {
      ctx.strokeStyle = `rgba(14,18,12,${strokeAlpha})`;
      ctx.lineWidth = 1.05;
      ctx.stroke();
    }
  };

  // 1. Backpack / pressurized tanks / dorsal power pack
  if (u.weaponId === 'flamethrower') {
    for (const ty of [-4.2, 4.2]) {
      const tg = ctx.createLinearGradient(
        cx - 13 * s,
        cy + (ty - 3.3) * s,
        cx - 5.5 * s,
        cy + (ty + 3.3) * s,
      );
      tg.addColorStop(0, '#e86634');
      tg.addColorStop(0.55, '#b8421b');
      tg.addColorStop(1, '#5e1e0c');
      roundRect(ctx, cx - 13.5 * s, cy + (ty - 3.2) * s, 8 * s, 6.4 * s, 2.8 * s);
      ctx.fillStyle = tg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(18,14,12,0.85)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.strokeStyle = '#252926';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 9.5 * s, cy - 4.2 * s);
    ctx.lineTo(cx - 9.5 * s, cy + 4.2 * s);
    ctx.stroke();
  } else {
    const depth = u.role === 'heavy' || u.role === 'shield_heavy' ? -14.5 : -12.0;
    const pg = ctx.createLinearGradient(cx + depth * s, cy - 7 * s, cx - 4 * s, cy + 7 * s);
    pg.addColorStop(0, shade(p.gear, 24));
    pg.addColorStop(1, shade(p.gear, -26));
    roundRect(ctx, cx + depth * s, cy - 7.6 * s, (-4.5 - depth) * s, 15.2 * s, 2.6 * s);
    ctx.fillStyle = pg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(14,16,12,0.8)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (u.era === 'future') {
      ctx.fillStyle = hex(p.visor);
      if (u.theater === 'reactor' || u.theater === 'omega') {
        ctx.beginPath();
        ctx.arc(cx - 9.4 * s, cy - 3.2 * s, 2.0 * s, 0, Math.PI * 2);
        ctx.arc(cx - 9.4 * s, cy + 3.2 * s, 2.0 * s, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(cx - 10.6 * s, cy - 3.5 * s, 2.4 * s, 7 * s);
      }
    } else {
      // Straps & brass buckles
      ctx.strokeStyle = 'rgba(20,18,12,0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + depth * s, cy - 3.5 * s);
      ctx.lineTo(cx - 4.5 * s, cy - 3.5 * s);
      ctx.moveTo(cx + depth * s, cy + 3.5 * s);
      ctx.lineTo(cx - 4.5 * s, cy + 3.5 * s);
      ctx.stroke();
      ctx.fillStyle = '#c4a654';
      ctx.fillRect(cx - 7.8 * s, cy - 4.3 * s, 1.5 * s, 1.6 * s);
      ctx.fillRect(cx - 7.8 * s, cy + 2.7 * s, 1.5 * s, 1.6 * s);
      if (u.theater === 'beach' && u.team === 'ally') {
        roundRect(ctx, cx - 15 * s, cy - 6.2 * s, 3.6 * s, 12.4 * s, 1.6 * s);
        ctx.fillStyle = '#c2b082';
        ctx.fill();
        ctx.strokeStyle = 'rgba(38,32,20,0.8)';
        ctx.stroke();
      }
      if (u.era === 'modern' && u.team === 'ally') {
        ctx.strokeStyle = '#1b1f1c';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(cx - 9 * s, cy - 6 * s);
        ctx.lineTo(cx - 19 * s, cy - 9.5 * s);
        ctx.stroke();
      }
    }
  }

  // 2. Sniper ghillie cloak mantle
  if (u.role === 'sniper') {
    poly(
      [
        [-12, -11.5],
        [-1.5, -13],
        [-1.5, 13],
        [-12, 11.5],
      ],
      shade(p.mantle, -8),
      0.6,
    );
  }

  // 3. Shaded anatomical torso & shoulders
  const ug = ctx.createLinearGradient(cx - 7 * s, cy - 12 * s, cx + 6 * s, cy + 12 * s);
  ug.addColorStop(0, shade(p.uniform, 28));
  ug.addColorStop(0.5, hex(p.uniform));
  ug.addColorStop(1, shade(p.uniform, -28));
  poly(
    [
      [-5.6, -11.8],
      [3.2, -13.0],
      [6.4, -7.8],
      [6.4, 7.8],
      [3.2, 13.0],
      [-5.6, 11.8],
      [-7.2, 0],
    ],
    ug,
    0.78,
  );

  // Subtle fabric crease lines across shoulders
  ctx.strokeStyle = 'rgba(10,12,8,0.28)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(cx - 4.2 * s, cy - 8.5 * s);
  ctx.lineTo(cx + 3.2 * s, cy - 10.2 * s);
  ctx.moveTo(cx - 4.2 * s, cy + 8.5 * s);
  ctx.lineTo(cx + 3.2 * s, cy + 10.2 * s);
  ctx.stroke();

  // 4. Plate carrier / tactical rig / webbing pouches
  const vg = ctx.createLinearGradient(cx - 4 * s, cy - 8 * s, cx + 5 * s, cy + 8 * s);
  vg.addColorStop(0, shade(p.vest, 24));
  vg.addColorStop(1, shade(p.vest, -22));
  poly(
    [
      [-4.2, -7.9],
      [4.5, -8.3],
      [5.6, 0],
      [4.5, 8.3],
      [-4.2, 7.9],
    ],
    vg,
    0.72,
  );

  if (u.era === 'modern') {
    // Stitched MOLLE mag pouches
    ctx.fillStyle = shade(p.vest, -18);
    ctx.strokeStyle = 'rgba(12,14,12,0.65)';
    ctx.lineWidth = 0.7;
    for (const py of [-5.2, -1.5, 2.2]) {
      ctx.fillRect(cx + 1.2 * s, cy + py * s, 3.2 * s, 2.8 * s);
      ctx.strokeRect(cx + 1.2 * s, cy + py * s, 3.2 * s, 2.8 * s);
    }
  } else if (u.era === 'ww2') {
    // Canvas suspenders
    ctx.strokeStyle = shade(p.gear, 12);
    ctx.lineWidth = 1.9 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 4.5 * s, cy - 5.5 * s);
    ctx.lineTo(cx + 4.2 * s, cy - 2.6 * s);
    ctx.moveTo(cx - 4.5 * s, cy + 5.5 * s);
    ctx.lineTo(cx + 4.2 * s, cy + 2.6 * s);
    ctx.stroke();
  } else {
    // Ceramic exo-chest rib lines
    ctx.strokeStyle = hex(p.helmetTrim);
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 3.2 * s, cy - 6.8 * s);
    ctx.lineTo(cx + 3.6 * s, cy - 6.8 * s);
    ctx.moveTo(cx - 3.2 * s, cy + 6.8 * s);
    ctx.lineTo(cx + 3.6 * s, cy + 6.8 * s);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Heavy layered shoulder pauldrons
  if (u.role === 'heavy' || u.role === 'shield_heavy') {
    for (const side of [-1, 1] as const) {
      const sg = ctx.createLinearGradient(0, cy + side * 9 * s, 0, cy + side * 14.5 * s);
      sg.addColorStop(0, shade(p.helmet, 24));
      sg.addColorStop(1, shade(p.helmet, -24));
      poly(
        [
          [-4.8, side * 8.6],
          [4.8, side * 8.6],
          [4.2, side * 14.2],
          [-4.6, side * 13.8],
        ],
        sg,
        0.85,
      );
    }
  }

  // Grenadier chest grenades
  if (u.role === 'grenadier') {
    ctx.fillStyle = '#3b4d38';
    for (const gy of [-4.2, 0, 4.2]) {
      ctx.beginPath();
      ctx.arc(cx + 3.8 * s, cy + gy * s, 1.9 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(16,20,14,0.85)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }

  // HVT gold officer epaulettes / theater armband
  if (u.hvt) {
    for (const side of [-1, 1] as const) {
      poly(
        [
          [-3.2, side * 9.2],
          [2.5, side * 9.2],
          [2.5, side * 12.8],
          [-3.2, side * 12.4],
        ],
        '#f5d47a',
        0.85,
      );
    }
  } else if (p.accent) {
    ctx.fillStyle = hex(p.accent);
    ctx.fillRect(cx - 2.4 * s, cy - 12.2 * s, 4.8 * s, 2.2 * s);
  }

  // 5. Shaded arms, gloved hands & weapon (or melee / unarmed)
  const wShiftY = u.weaponId === null ? 0 : 4.8 * s;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(14,18,12,0.8)';
  ctx.lineWidth = 6.8 * s;
  if (u.weaponId === null) {
    ctx.beginPath();
    ctx.moveTo(cx + 2 * s, cy - 9.5 * s);
    ctx.lineTo(cx + 12.5 * s, cy - 5.2 * s);
    ctx.moveTo(cx + 2 * s, cy + 9.5 * s);
    ctx.lineTo(cx + 13.5 * s, cy + 5.2 * s);
    ctx.stroke();
    ctx.strokeStyle = hex(p.uniform);
    ctx.lineWidth = 5.0 * s;
    ctx.stroke();
    ctx.fillStyle = '#2b2620';
    ctx.strokeStyle = 'rgba(12,14,10,0.85)';
    ctx.lineWidth = 1;
    for (const [hx, hy] of [
      [13.2, -5.2],
      [14.2, 5.2],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx + hx * s, cy + hy * s, 2.9 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(cx + 1.5 * s, cy + 9.5 * s);
    ctx.lineTo(cx + 8.8 * s, cy + wShiftY + 1.2 * s);
    ctx.moveTo(cx + 2.2 * s, cy - 9.5 * s);
    ctx.lineTo(cx + 14.0 * s, cy + wShiftY - 0.8 * s);
    ctx.stroke();
    ctx.strokeStyle = shade(p.uniform, 8);
    ctx.lineWidth = 4.9 * s;
    ctx.stroke();
    ctx.fillStyle = '#2a2620';
    for (const [hx, hy] of [
      [9.2 * s, wShiftY + 0.6 * s],
      [14.2 * s, wShiftY - 0.4 * s],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx + hx, cy + hy, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    if (u.role === 'katana_rusher') {
      ctx.strokeStyle = '#241b12';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx + 4 * s, cy + wShiftY + 1);
      ctx.lineTo(cx + 10.5 * s, cy + wShiftY + 1.4);
      ctx.stroke();
      ctx.strokeStyle = '#d6b256';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cx + 10.5 * s, cy + wShiftY - 2.6);
      ctx.lineTo(cx + 10.5 * s, cy + wShiftY + 5.2);
      ctx.stroke();
      // Gleaming steel katana blade
      ctx.strokeStyle = '#c8d6e0';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx + 10.5 * s, cy + wShiftY + 1.2);
      ctx.lineTo(cx + 34 * s, cy + wShiftY - 1.5);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(cx + 11 * s, cy + wShiftY + 0.6);
      ctx.lineTo(cx + 33.5 * s, cy + wShiftY - 2.0);
      ctx.stroke();
    } else if (u.role === 'cyber_blade') {
      for (const side of [-1, 1] as const) {
        ctx.save();
        ctx.shadowColor = '#d94dff';
        ctx.shadowBlur = 7;
        ctx.strokeStyle = '#d94dff';
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(cx + 6 * s, cy + side * 10 * s);
        ctx.lineTo(cx + 29 * s, cy + side * 6 * s);
        ctx.stroke();
        ctx.restore();
        ctx.strokeStyle = '#fae8ff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx + 7 * s, cy + side * 10 * s);
        ctx.lineTo(cx + 28 * s, cy + side * 6 * s);
        ctx.stroke();
      }
    } else {
      drawWeaponToContext(ctx, u.weaponId, cx, cy + wShiftY, s);
    }
  }

  // Frontal ballistic riot shield
  if (u.role === 'riot_shield') {
    const sr = (u.role === 'riot_shield' ? 16 : 15) + 5;
    ctx.strokeStyle = '#1b242e';
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.arc(cx, cy, sr, -1.02, 1.02);
    ctx.stroke();
    ctx.strokeStyle = '#405060';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy, sr, -0.96, 0.96);
    ctx.stroke();
    // Armored glass viewport
    ctx.strokeStyle = '#92d2ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, sr + 1.1, -0.52, 0.52);
    ctx.stroke();
  }

  // 6. Headgear with radial sunlit dome shading
  const headR = 7.5 * s;
  const hg = ctx.createRadialGradient(
    cx - 2.6 * s,
    cy - 2.4 * s,
    headR * 0.12,
    cx - 0.5 * s,
    cy,
    headR * 1.15,
  );
  hg.addColorStop(0, shade(p.helmet, 38));
  hg.addColorStop(0.65, hex(p.helmet));
  hg.addColorStop(1, shade(p.helmet, -32));

  if (u.era === 'ww2' && u.team === 'enemy' && !u.hvt && u.role !== 'katana_rusher') {
    // Flared German Stahlhelm
    poly(
      [
        [-headR * 1.18, -headR * 0.98],
        [-headR * 0.15, -headR * 1.2],
        [headR * 0.88, -headR * 0.72],
        [headR * 1.04, 0],
        [headR * 0.88, headR * 0.72],
        [-headR * 0.15, headR * 1.2],
        [-headR * 1.18, headR * 0.98],
        [-headR * 1.25, 0],
      ],
      hg,
      0.88,
    );
  } else if (u.hvt && u.era === 'ww2') {
    // Officer peaked cap with gold braid
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(cx - 0.5 * s, cy, headR * 1.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f5d47a';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    poly(
      [
        [headR * 0.4, -headR * 0.72],
        [headR * 1.32, -headR * 0.48],
        [headR * 1.32, headR * 0.48],
        [headR * 0.4, headR * 0.72],
      ],
      '#181a18',
      0.9,
    );
  } else if (u.theater === 'bunker' && u.isPlayer) {
    // SAS/OSS commando beret
    ctx.save();
    ctx.translate(cx - 1 * s, cy - 1.2 * s);
    ctx.fillStyle = '#1b1f22';
    ctx.beginPath();
    ctx.ellipse(0, 0, headR * 1.08, headR * 0.95, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(12,14,12,0.92)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#f5d47a';
    ctx.beginPath();
    ctx.arc(3.2 * s, -2.2 * s, 1.7 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(cx - 0.5 * s, cy, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(12,16,12,0.84)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Helmet netting / era optics
  if (u.era === 'ww2') {
    if (!u.hvt && !(u.theater === 'bunker' && u.isPlayer) && u.role !== 'katana_rusher') {
      ctx.strokeStyle = 'rgba(20,22,16,0.34)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(cx - headR * 0.7, cy - 2 * s);
      ctx.lineTo(cx + headR * 0.7, cy - 2 * s);
      ctx.moveTo(cx - headR * 0.7, cy + 2 * s);
      ctx.lineTo(cx + headR * 0.7, cy + 2 * s);
      ctx.moveTo(cx - 2 * s, cy - headR * 0.7);
      ctx.lineTo(cx - 2 * s, cy + headR * 0.7);
      ctx.moveTo(cx + 2 * s, cy - headR * 0.7);
      ctx.lineTo(cx + 2 * s, cy + headR * 0.7);
      ctx.stroke();
    }
    if (u.isPlayer) {
      ctx.strokeStyle = '#f5d47a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx - 1.5 * s, cy - 3.2 * s);
      ctx.lineTo(cx + 2.8 * s, cy);
      ctx.lineTo(cx - 1.5 * s, cy + 3.2 * s);
      ctx.stroke();
    }
  } else if (u.era === 'modern') {
    // Tactical Peltor headset earcups
    ctx.fillStyle = '#202422';
    ctx.beginPath();
    ctx.arc(cx - 1 * s, cy - headR - 0.6, 2.4 * s, 0, Math.PI * 2);
    ctx.arc(cx - 1 * s, cy + headR + 0.6, 2.4 * s, 0, Math.PI * 2);
    ctx.fill();
    if (u.theater === 'urban_specops' && u.isPlayer) {
      roundRect(ctx, cx + headR * 0.55, cy - 5.2 * s, 6.2 * s, 10.4 * s, 1.5);
      ctx.fillStyle = '#1b201d';
      ctx.fill();
      ctx.fillStyle = '#66ff9e';
      for (const ny of [-3.1, -1.0, 1.0, 3.1]) {
        ctx.beginPath();
        ctx.arc(cx + headR + 2.4 * s, cy + ny * s, 1.25 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (u.hvt) {
      ctx.strokeStyle = '#f5d47a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx - 0.5 * s, cy, headR * 0.64, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1e2320';
      ctx.fillRect(cx + headR * 0.55, cy - 2.3 * s, 4.2 * s, 4.6 * s);
    }
  } else {
    if (u.theater === 'lab' && u.isPlayer) {
      poly(
        [
          [1.8, -5.2],
          [headR * 0.95, -4.2],
          [headR * 0.95, 4.2],
          [1.8, 5.2],
        ],
        '#152229',
        0.9,
      );
      ctx.fillStyle = hex(p.visor);
      for (const [vx, vy, vr] of [
        [headR * 0.72, -2.6, 1.5],
        [headR * 0.85, 0, 1.75],
        [headR * 0.72, 2.6, 1.5],
      ] as const) {
        ctx.beginPath();
        ctx.arc(cx + vx * s, cy + vy * s, vr * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      poly(
        [
          [2.2, -5.0],
          [headR * 0.92, -3.8],
          [headR * 0.92, 3.8],
          [2.2, 5.0],
        ],
        hex(p.visor),
        0.85,
      );
    }
    if (u.hvt) {
      ctx.fillStyle = '#f5d47a';
      ctx.fillRect(cx - 3.2 * s, cy - 1.9 * s, 5.4 * s, 3.8 * s);
    }
  }

  // Katana rusher hachimaki headband & crimson sun emblem
  if (u.role === 'katana_rusher') {
    ctx.strokeStyle = '#f4f2eb';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx - 0.5 * s, cy, headR * 0.96, -1.18, 1.18);
    ctx.stroke();
    ctx.fillStyle = '#d92626';
    ctx.beginPath();
    ctx.arc(cx + headR * 0.72, cy, 1.9 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Laser sniper red targeting optic
  if (u.role === 'laser_sniper') {
    ctx.fillStyle = '#ff2e2e';
    ctx.beginPath();
    ctx.arc(cx + headR * 0.85, cy + 2.2 * s, 2.0 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDroneSprite(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  const arm = 11.5;
  ctx.strokeStyle = '#252b30';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i += 1) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const rx = cx + Math.cos(a) * arm;
    const ry = cy + Math.sin(a) * arm;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(rx, ry);
    ctx.stroke();
    // Rotor hub shroud
    ctx.fillStyle = '#1b2024';
    ctx.strokeStyle = 'rgba(130,155,170,0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(rx, ry, 5.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#252b30';
    ctx.lineWidth = 3.2;
  }
  const bodyGrad = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 8.5);
  bodyGrad.addColorStop(0, '#626f78');
  bodyGrad.addColorStop(0.65, '#343c42');
  bodyGrad.addColorStop(1, '#1a1f24');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#12161a';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#ff3b3b';
  ctx.beginPath();
  ctx.arc(cx + 4.2, cy, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd2d2';
  ctx.beginPath();
  ctx.arc(cx + 4.6, cy - 0.6, 0.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawSpiderBotSprite(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  ctx.strokeStyle = '#1f2326';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (const side of [-1, 1] as const) {
    for (const idx of [-1, 0, 1] as const) {
      const mx = cx + idx * 5.2;
      const my = cy + side * 8.2;
      const ex = cx + idx * 7.4;
      const ey = cy + side * 13.5;
      ctx.beginPath();
      ctx.moveTo(cx + idx * 2.2, cy + side * 4);
      ctx.lineTo(mx, my);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.fillStyle = '#ff9233';
      ctx.beginPath();
      ctx.arc(mx, my, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const cg = ctx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 9.5);
  cg.addColorStop(0, '#5a6169');
  cg.addColorStop(0.65, '#2d3238');
  cg.addColorStop(1, '#16191c');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 8.8, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#101214';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#ff8c2b';
  ctx.beginPath();
  ctx.arc(cx + 3.2, cy, 3.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff0c2';
  ctx.beginPath();
  ctx.arc(cx + 3.8, cy - 0.8, 1.1, 0, Math.PI * 2);
  ctx.fill();
}

export function ensureSoldierTexture(scene: Phaser.Scene, u: SoldierTextureInput): string | null {
  const key = `sol-${u.era}-${u.team}-${u.role}-${u.theater ?? 'd'}-${u.hvt ? 1 : 0}-${u.isPlayer ? 1 : 0}-${u.weaponId ?? 'none'}`;
  if (scene.textures.exists(key)) return key;

  const px = SOLDIER_LOGICAL_SIZE * SOLDIER_TEX_SCALE;
  const tex = scene.textures.createCanvas(key, px, px);
  if (!tex) return null;

  const ctx = tex.getContext();
  ctx.scale(SOLDIER_TEX_SCALE, SOLDIER_TEX_SCALE);
  const c = SOLDIER_LOGICAL_SIZE / 2;

  if (u.role === 'drone') {
    drawDroneSprite(ctx, c, c);
  } else if (u.role === 'spider_bot') {
    drawSpiderBotSprite(ctx, c, c);
  } else {
    const palette = getSoldierPalette({
      era: u.era,
      team: u.team,
      role: u.role,
      theater: u.theater,
      hvt: u.hvt,
      isPlayer: u.isPlayer,
      hitFlash: false,
    });
    drawHumanoidSoldier(ctx, u, palette, c, c);
  }

  tex.refresh();
  return key;
}

export function ensureDroppedWeaponTexture(scene: Phaser.Scene, weaponId: WeaponId): string | null {
  const key = `dropw-${weaponId}`;
  if (scene.textures.exists(key)) return key;

  const w = 64;
  const h = 24;
  const tex = scene.textures.createCanvas(key, w * 2, h * 2);
  if (!tex) return null;

  const ctx = tex.getContext();
  ctx.scale(2, 2);
  drawWeaponToContext(ctx, weaponId, w / 2 - 11, h / 2, 0.92);
  tex.refresh();
  return key;
}
