import type Phaser from 'phaser';
import type { UnitSpriteKey } from '../../domain/art-assets';
import type { EraId, UnitRole, WeaponId } from '../../domain/types';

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
  if (role === 'flamer' || (era === 'ww2' && (role === 'heavy' || role === 'mg_gunner'))) {
    return 'enemy_ww2_heavy';
  }
  if (era === 'modern' || role === 'laser_sniper') return 'enemy_modern';
  return 'enemy_ww2';
}

export function getUnitTextureKey(key: UnitSpriteKey): string {
  return `unit-${key}`;
}

export function getUnitDisplaySize(role: UnitRole, isPlayer: boolean): number {
  if (role === 'heavy' || role === 'shield_heavy' || role === 'flamer') return 62;
  if (role === 'mg_gunner') return 58;
  if (role === 'riot_shield') return 56;
  if (role === 'katana_rusher' || role === 'cyber_blade') return 58;
  if (role === 'drone' || role === 'spider_bot') return 40;
  if (isPlayer) return 54;
  return 50;
}

function drawWeaponToContext(
  ctx: CanvasRenderingContext2D,
  weaponId: WeaponId,
  ox: number,
  oy: number,
  s: number,
): void {
  const rect = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    fill: string | CanvasGradient,
    stroke = true,
  ) => {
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
      rect(-4, -2.0, 13.5, 2.0, woodGrad);
      rect(6, -2.2, 14.8, 2.2, steelGrad);
      rect(14.8, -1.1, 30, 1.1, steelGrad);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 15 * s, oy - 0.65 * s, 14 * s, 0.55 * s);
      rect(9.5, 1.6, 11.2, 3.6, '#7a848e');
      break;
    case 'smg':
      rect(-0.5, -2.0, 13.8, 2.0, steelGrad);
      rect(8, -5.0, 11.6, 4.6, gunmetal);
      rect(13.8, -1.25, 22.5, 1.25, gunmetal);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 14.2 * s, oy - 0.7 * s, 7.6 * s, 0.55 * s);
      break;
    case 'mg42':
      rect(-5, -2.3, 11.5, 2.3, woodGrad);
      rect(6, -2.9, 29, 2.9, steelGrad);
      rect(14, -2.1, 27, 2.1, '#58626b');
      ctx.fillStyle = '#181c20';
      for (let vx = 15.5; vx < 26; vx += 2.6) {
        ctx.fillRect(ox + vx * s, oy - 1.4 * s, 1.3 * s, 2.8 * s);
      }
      for (let bx = 11.2; bx < 16.5; bx += 1.3) {
        rect(bx, -6.0, bx + 1.0, -2.9, '#dbb04c', false);
      }
      rect(22.5, -5.4, 24.2, 5.4, '#3b4248');
      break;
    case 'shotgun':
      rect(-4, -2.1, 11.5, 2.1, woodGrad);
      rect(10.5, -2.6, 18.8, 2.6, '#6e4522');
      ctx.strokeStyle = 'rgba(28,16,8,0.6)';
      ctx.lineWidth = 0.7;
      for (let rx = 12; rx <= 17.5; rx += 1.8) {
        ctx.beginPath();
        ctx.moveTo(ox + rx * s, oy - 2.5 * s);
        ctx.lineTo(ox + rx * s, oy + 2.5 * s);
        ctx.stroke();
      }
      rect(18.8, -1.75, 26.5, 1.75, steelGrad);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 19 * s, oy - 0.8 * s, 7 * s, 0.55 * s);
      break;
    case 'sniper':
      rect(-5, -2.0, 12.5, 2.0, woodGrad);
      rect(6, -2.2, 16.8, 2.2, gunmetal);
      rect(16.8, -1.1, 35, 1.1, steelGrad);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 17 * s, oy - 0.55 * s, 17 * s, 0.5 * s);
      rect(7.5, -3.9, 17.2, -1.4, '#1b1f24');
      ctx.fillStyle = '#8ef0ff';
      ctx.fillRect(ox + 16.4 * s, oy - 3.6 * s, 1.1 * s, 1.8 * s);
      break;
    case 'flamethrower':
      rect(2, -2.4, 20.5, 2.4, gunmetal);
      rect(5.5, -4.1, 13.5, -2.1, '#d95b2b');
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
      rect(-18.5, -4.7, -14.2, 4.7, '#2d3825');
      rect(-3, -3.6, 5, 3.6, '#3b4a30');
      rect(23.5, -3.8, 27.6, 3.8, '#e0553e');
      ctx.fillStyle = 'rgba(220,235,195,0.22)';
      ctx.fillRect(ox - 12 * s, oy - 1.5 * s, 33 * s, 1.1 * s);
      break;
    case 'assault_rifle':
      rect(-3, -1.9, 15.8, 1.9, steelGrad);
      rect(9.5, -3.6, 13.6, 1.3, tan);
      rect(15.8, -1.3, 27, 1.3, steelGrad);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 16 * s, oy - 0.65 * s, 10 * s, 0.55 * s);
      rect(8.5, -2.5, 13.0, 2.5, '#25292d');
      ctx.fillStyle = '#ff4a3a';
      ctx.beginPath();
      ctx.arc(ox + 10.7 * s, oy, 1.1 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'dmr':
      rect(-4, -2.0, 15.5, 2.0, tan);
      rect(15.5, -1.2, 32, 1.2, steelGrad);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 16 * s, oy - 0.55 * s, 15 * s, 0.5 * s);
      rect(8, -3.8, 16.5, -1.4, '#202428');
      ctx.fillStyle = '#7be3f6';
      ctx.fillRect(ox + 15.8 * s, oy - 3.5 * s, 1.0 * s, 1.7 * s);
      break;
    case 'grenade_launcher':
      rect(0, -2.2, 11.5, 2.2, steelGrad);
      rect(9.2, -5.2, 17.5, 5.2, gunmetal);
      rect(10.6, -3.9, 16.1, 3.9, '#c7a44c', false);
      rect(17.5, -2.4, 25.5, 2.4, steelGrad);
      break;
    case 'plasma_rifle': {
      const alloy = ctx.createLinearGradient(0, oy - 2.6 * s, 0, oy + 2.6 * s);
      alloy.addColorStop(0, '#eef7fc');
      alloy.addColorStop(0.5, '#b8cad6');
      alloy.addColorStop(1, '#687d8c');
      rect(-3, -2.5, 18.8, 2.5, alloy);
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
      rect(5.5, -1.6, 13.5, 1.6, steelGrad);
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
      rect(-0.5, -2.0, 13.5, 2.0, steelGrad);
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

function getFallenPalette(era: EraId, team: 'ally' | 'enemy', role: UnitRole) {
  if (role === 'katana_rusher') {
    return {
      uniform: '#5a5042',
      dark: '#362e24',
      boot: '#231e19',
      helm: '#695c48',
      accent: '#c93a2b',
    };
  }
  if (role === 'cyber_blade') {
    return {
      uniform: '#23202d',
      dark: '#14111a',
      boot: '#0e0c12',
      helm: '#2b2538',
      accent: '#c94dff',
    };
  }
  if (role === 'flamer' || (era === 'ww2' && role === 'mg_gunner')) {
    return {
      uniform: '#474f45',
      dark: '#2c322b',
      boot: '#1f211e',
      helm: '#3c423c',
      accent: '#6b5a3c',
    };
  }
  if (team === 'ally') {
    if (era === 'future') {
      return {
        uniform: '#495a66',
        dark: '#2b3740',
        boot: '#1c242b',
        helm: '#3e5260',
        accent: '#62f2ff',
      };
    }
    if (era === 'modern') {
      return {
        uniform: '#6e664b',
        dark: '#453f2e',
        boot: '#2b251c',
        helm: '#5e563e',
        accent: '#8e8460',
      };
    }
    return {
      uniform: '#626745',
      dark: '#3f432b',
      boot: '#2e2217',
      helm: '#4c5436',
      accent: '#8e825a',
    };
  }
  if (era === 'future') {
    return {
      uniform: '#3a3442',
      dark: '#221e28',
      boot: '#17141b',
      helm: '#2f2938',
      accent: '#ff5247',
    };
  }
  if (era === 'modern') {
    return {
      uniform: '#35383c',
      dark: '#202226',
      boot: '#16181a',
      helm: '#2a2d32',
      accent: '#a84438',
    };
  }
  return {
    uniform: '#4a5248',
    dark: '#2d332c',
    boot: '#1e1f1c',
    helm: '#353c35',
    accent: '#75684e',
  };
}

export function ensureFallenSoldierTexture(
  scene: Phaser.Scene,
  era: EraId,
  team: 'ally' | 'enemy',
  role: UnitRole,
): string | null {
  const isRobot = role === 'drone' || role === 'spider_bot';
  const key = isRobot ? `fallen-${role}` : `fallen-${era}-${team}-${role}`;
  if (scene.textures.exists(key)) return key;

  const w = 64;
  const h = 38;
  const tex = scene.textures.createCanvas(key, w * 2, h * 2);
  if (!tex) return null;

  const ctx = tex.getContext();
  ctx.scale(2, 2);
  const cx = w / 2;
  const cy = h / 2;

  if (isRobot) {
    ctx.fillStyle = 'rgba(8,8,8,0.5)';
    ctx.beginPath();
    ctx.ellipse(cx + 1, cy + 2, 16, 12, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#383d42';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 4; i += 1) {
      const a = 0.4 + i * 1.45;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 13);
      ctx.stroke();
    }
    ctx.fillStyle = '#25292d';
    ctx.beginPath();
    ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff6b4a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 1, 3.2, 0, Math.PI * 2);
    ctx.stroke();
    tex.refresh();
    return key;
  }

  const pal = getFallenPalette(era, team, role);
  const drawCapsule = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    width: number,
    color: string,
    outline = 'rgba(12,13,10,0.78)',
  ) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = outline;
    ctx.lineWidth = width + 1.8;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  // Soft ground shadow beneath sprawled body (+X head, -X feet)
  ctx.fillStyle = 'rgba(6, 8, 5, 0.36)';
  ctx.beginPath();
  ctx.ellipse(cx - 1, cy + 2, 24, 11, 0.04, 0, Math.PI * 2);
  ctx.fill();

  // Stretched bent legs and splayed combat boots (-X)
  drawCapsule(cx - 2, cy - 3.6, cx - 18, cy - 5.8, 5.4, pal.dark);
  drawCapsule(cx - 2, cy + 3.6, cx - 16.5, cy + 6.4, 5.4, pal.dark);
  drawCapsule(cx - 19, cy - 6.2, cx - 23.5, cy - 8.4, 4.4, pal.boot);
  drawCapsule(cx - 17.5, cy + 6.8, cx - 21.8, cy + 9.4, 4.4, pal.boot);

  // Sprawl arms splayed asymmetrically from shoulders
  drawCapsule(cx + 8, cy - 6.2, cx + 1.5, cy - 13.5, 4.4, pal.uniform);
  drawCapsule(cx + 8, cy + 6.4, cx + 15.5, cy + 12.6, 4.4, pal.uniform);
  ctx.fillStyle = '#c4a183';
  ctx.beginPath();
  ctx.arc(cx + 0.8, cy - 14.3, 2.0, 0, Math.PI * 2);
  ctx.arc(cx + 16.4, cy + 13.2, 2.0, 0, Math.PI * 2);
  ctx.fill();

  // Torso jacket with shoulder armor shading & webbing belt
  ctx.fillStyle = pal.uniform;
  ctx.strokeStyle = 'rgba(12,13,10,0.85)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(cx - 4.5, cy - 7.8, 16.5, 15.6, 4.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 250, 232, 0.14)';
  ctx.fillRect(cx - 2, cy - 6.4, 12, 5.2);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(cx - 1.5, cy - 7.2, 3.2, 14.4);
  ctx.fillStyle = 'rgba(16, 15, 12, 0.65)';
  ctx.fillRect(cx + 1.2, cy - 6.5, 2.2, 13);

  // Slightly turned fallen head & helmet (+X)
  ctx.fillStyle = '#c29c7d';
  ctx.beginPath();
  ctx.arc(cx + 15.8, cy - 0.6, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pal.helm;
  ctx.strokeStyle = 'rgba(10,12,10,0.9)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx + 16.6, cy - 1.2, 5.4, 5.0, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.ellipse(cx + 15.4, cy - 2.8, 2.6, 1.5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  if (role === 'katana_rusher') {
    ctx.strokeStyle = '#d43a2e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx + 13.5, cy - 5.2);
    ctx.lineTo(cx + 19.5, cy + 2.8);
    ctx.stroke();
  } else if (era === 'future') {
    ctx.fillStyle = pal.accent;
    ctx.fillRect(cx + 19.2, cy - 3.2, 1.8, 4.4);
  }

  tex.refresh();
  return key;
}
