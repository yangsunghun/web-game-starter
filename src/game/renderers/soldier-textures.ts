import type Phaser from 'phaser';
import type { UnitSpriteKey } from '../../domain/art-assets';
import type { EraId, UnitRole, WeaponId } from '../../domain/types';
import { isInfectedRole } from '../../core/modes/vampire-survival';

export function resolveInfectedSpriteKey(role: UnitRole, unitId = 0): UnitSpriteKey {
  if (role === 'infected_runner') return 'enemy_infected_runner';
  if (role === 'infected_bloater') return 'enemy_infected_bloater';
  if (role === 'infected_boss') return 'enemy_infected_boss';
  return unitId % 2 === 0 ? 'enemy_infected' : 'enemy_infected_runner';
}

export function resolveUnitSpriteKey(
  era: EraId,
  team: 'ally' | 'enemy',
  role: UnitRole,
  unarmed = false,
  unitId = 0,
): UnitSpriteKey {
  if (role === 'drone') return 'enemy_drone';
  if (role === 'spider_bot') return 'enemy_spider';
  if (role === 'katana_rusher') return 'enemy_katana';
  if (role === 'cyber_blade') return 'enemy_cyber';
  if (isInfectedRole(role)) return resolveInfectedSpriteKey(role, unitId);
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
  if (role === 'infected_boss') return 86;
  if (role === 'infected_bloater') return 68;
  if (role === 'infected_runner') return 52;
  if (role === 'infected') return 56;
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
    case 'kar98k':
      rect(-4.5, -1.9, 14.2, 1.9, woodGrad);
      rect(7, -2.1, 15.2, 2.1, steelGrad);
      rect(15.2, -1.0, 31, 1.0, steelGrad);
      rect(9.2, 1.5, 11.4, 3.8, '#8a949e');
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 15.5 * s, oy - 0.6 * s, 14.5 * s, 0.5 * s);
      break;
    case 'mp40':
      rect(-5.5, -1.3, 1.5, 1.3, gunmetal);
      rect(1.5, -2.0, 13.5, 2.0, steelGrad);
      rect(8.5, -5.6, 11.4, -1.9, '#2b3036');
      rect(13.5, -1.2, 23, 1.2, gunmetal);
      ctx.fillStyle = highlight;
      ctx.fillRect(ox + 14 * s, oy - 0.65 * s, 8 * s, 0.5 * s);
      break;
    case 'kar98k_sniper':
      rect(-5, -1.9, 13.5, 1.9, woodGrad);
      rect(6.5, -2.1, 16.5, 2.1, steelGrad);
      rect(16.5, -1.05, 34.5, 1.05, steelGrad);
      rect(7.2, -4.0, 17.8, -1.4, '#1b1f24');
      ctx.fillStyle = '#d4f2ff';
      ctx.fillRect(ox + 17 * s, oy - 3.6 * s, 1.1 * s, 1.8 * s);
      break;
    case 'panzerschreck':
      rect(-16, -3.5, 25, 3.5, '#4f5650');
      rect(-19, -4.8, -14.5, 4.8, '#2b2f2c');
      rect(4.5, -7.2, 7.6, 7.2, '#5c645e');
      rect(24, -3.6, 28, 3.6, '#39403c');
      ctx.fillStyle = 'rgba(215,222,212,0.22)';
      ctx.fillRect(ox - 12 * s, oy - 1.6 * s, 32 * s, 1.1 * s);
      break;
    case 'flammenwerfer':
      rect(1.5, -2.5, 20.5, 2.5, '#3b4245');
      rect(5.5, -4.4, 13.5, -2.2, '#4a5248');
      rect(20.5, -2.0, 27.5, 2.0, '#6e452d');
      ctx.fillStyle = 'rgba(255,148,48,0.9)';
      ctx.beginPath();
      ctx.arc(ox + 29 * s, oy, 2.4 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'ak74m':
      rect(-4.5, -2.0, 5.5, 2.0, '#232629');
      rect(5.5, -2.0, 16.5, 2.0, steelGrad);
      rect(10.5, -5.2, 13.8, -1.8, '#7a4924');
      rect(16.5, -1.25, 27.5, 1.25, steelGrad);
      rect(25.5, -1.8, 28, 1.8, '#232629');
      break;
    case 'rpg7':
      rect(-15, -2.7, 21.5, 2.7, '#6c5a3f');
      rect(-17.8, -4.2, -13.6, 4.2, '#2e332d');
      rect(0, -3.2, 10, 3.2, '#8b5c34');
      rect(21.5, -4.5, 29.5, 4.5, '#4b5a3c');
      rect(27.5, -2.4, 32, 2.4, '#36422c');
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
  if (isInfectedRole(role)) {
    return {
      uniform: '#4d5a38',
      dark: '#2a3320',
      boot: '#1c2116',
      helm: '#5c6844',
      accent: role === 'infected_boss' ? '#b84a3a' : '#8fbf62',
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
  spriteKey: UnitSpriteKey,
  era: EraId,
  team: 'ally' | 'enemy',
  role: UnitRole,
): string | null {
  const isRobot = role === 'drone' || role === 'spider_bot';
  const key = `fallen-${spriteKey}`;
  if (scene.textures.exists(key)) return key;

  const w = 192;
  const h = 120;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return null;

  const ctx = tex.getContext();
  const cx = w / 2;
  const cy = h / 2;

  const pickSourceTextureKey = (): string | null => {
    if (!isRobot && team === 'ally') {
      const unarmedKey = `${spriteKey}_unarmed` as UnitSpriteKey;
      const unarmedTexKey = getUnitTextureKey(unarmedKey);
      if (scene.textures.exists(unarmedTexKey)) return unarmedTexKey;
    }
    const baseKey = getUnitTextureKey(spriteKey);
    return scene.textures.exists(baseKey) ? baseKey : null;
  };

  const srcKey = pickSourceTextureKey();
  const srcImg = srcKey
    ? (scene.textures.get(srcKey).getSourceImage() as HTMLImageElement | HTMLCanvasElement | null)
    : null;

  if (!srcImg) {
    // Minimal safe fallback for headless environments without loaded unit PNGs
    const pal = getFallenPalette(era, team, role);
    ctx.fillStyle = 'rgba(6, 8, 5, 0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 52, 22, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.uniform;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 18, 0.04, 0, Math.PI * 2);
    ctx.fill();
    tex.refresh();
    return key;
  }

  const sw = srcImg.width || 192;
  const sh = srcImg.height || 192;

  if (isRobot) {
    // Ground contact shadow + tilted/flattened real drone/spider PNG wreck
    ctx.fillStyle = 'rgba(6, 6, 5, 0.5)';
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy + 5, 58, 36, 0.14, 0, Math.PI * 2);
    ctx.fill();

    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    if (octx) {
      octx.save();
      octx.translate(cx, cy);
      octx.rotate(-0.22);
      octx.scale(1.08, 0.82);
      octx.drawImage(srcImg, -48, -48, 96, 96);
      octx.restore();

      octx.globalCompositeOperation = 'source-atop';
      const scorch = octx.createRadialGradient(cx - 10, cy - 6, 6, cx, cy, 62);
      scorch.addColorStop(0, 'rgba(12, 10, 9, 0.72)');
      scorch.addColorStop(0.55, 'rgba(26, 22, 18, 0.38)');
      scorch.addColorStop(1, 'rgba(26, 22, 18, 0)');
      octx.fillStyle = scorch;
      octx.fillRect(0, 0, w, h);
      octx.fillStyle = 'rgba(20, 18, 16, 0.28)';
      octx.fillRect(0, 0, w, h);
      octx.globalCompositeOperation = 'source-over';
      ctx.drawImage(off, 0, 0);
    }
    tex.refresh();
    return key;
  }

  const pal = getFallenPalette(era, team, role);
  const isUnarmedSource = srcKey
    ? srcKey.endsWith('_unarmed') || spriteKey.startsWith('enemy_infected')
    : false;

  // 1) Prepare upper body from the real painted top-down PNG, softly fading out protruding weapon barrels/blades
  const bodyCanvas = document.createElement('canvas');
  bodyCanvas.width = sw;
  bodyCanvas.height = sh;
  const bctx = bodyCanvas.getContext('2d');
  if (bctx) {
    bctx.drawImage(srcImg, 0, 0, sw, sh);
    if (!isUnarmedSource) {
      const cutRatio = spriteKey === 'enemy_katana' ? 0.5 : 0.56;
      const cutStart = sw * cutRatio;
      const fadeWidth = sw * 0.08;
      const bandTop = sh * 0.28;
      const bandBottom = sh * 0.74;
      bctx.save();
      bctx.globalCompositeOperation = 'destination-out';
      const maskGrad = bctx.createLinearGradient(cutStart, 0, cutStart + fadeWidth, 0);
      maskGrad.addColorStop(0, 'rgba(0,0,0,0)');
      maskGrad.addColorStop(1, 'rgba(0,0,0,1)');
      bctx.fillStyle = maskGrad;
      bctx.fillRect(cutStart, bandTop, sw - cutStart, bandBottom - bandTop);
      bctx.fillStyle = 'rgba(0,0,0,1)';
      bctx.fillRect(
        cutStart + fadeWidth,
        bandTop,
        sw - (cutStart + fadeWidth),
        bandBottom - bandTop,
      );
      bctx.restore();
    }
  }

  // 2) Sample actual painted uniform fabric patch from torso/shoulder area for seamless leg texturing
  const patchCanvas = document.createElement('canvas');
  patchCanvas.width = 28;
  patchCanvas.height = 28;
  const pctx = patchCanvas.getContext('2d');
  let fabricPattern: CanvasPattern | null = null;
  if (pctx) {
    const sx = Math.max(0, Math.min(sw - 28, Math.round(sw * 0.22)));
    const sy = Math.max(0, Math.min(sh - 28, Math.round(sh * 0.34)));
    pctx.drawImage(srcImg, sx, sy, 28, 28, 0, 0, 28, 28);
    fabricPattern = ctx.createPattern(patchCanvas, 'repeat');
  }

  // 3) Ground contact shadow beneath entire sprawled body
  ctx.fillStyle = 'rgba(6, 7, 5, 0.36)';
  ctx.beginPath();
  ctx.ellipse(cx - 2, cy + 5, 76, 30, 0.04, 0, Math.PI * 2);
  ctx.fill();

  const drawTexturedLeg = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    thickness: number,
    bootX: number,
    bootY: number,
  ) => {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const len = Math.hypot(x2 - x1, y2 - y1);
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(ang);

    // Outer dark contact outline
    ctx.fillStyle = 'rgba(10, 11, 8, 0.8)';
    ctx.beginPath();
    ctx.roundRect(-4, -thickness / 2 - 2, len + 8, thickness + 4, thickness * 0.45);
    ctx.fill();

    // Base uniform fill using sampled painted fabric pattern (or palette fallback)
    ctx.fillStyle = fabricPattern ?? pal.dark;
    ctx.beginPath();
    ctx.roundRect(-2, -thickness / 2, len + 4, thickness, thickness * 0.42);
    ctx.fill();

    // Cylindrical top-down cloth shading & crease lines
    const cyl = ctx.createLinearGradient(0, -thickness / 2, 0, thickness / 2);
    cyl.addColorStop(0, 'rgba(255, 248, 230, 0.14)');
    cyl.addColorStop(0.45, 'rgba(0, 0, 0, 0.08)');
    cyl.addColorStop(1, 'rgba(6, 7, 5, 0.58)');
    ctx.fillStyle = cyl;
    ctx.beginPath();
    ctx.roundRect(-2, -thickness / 2, len + 4, thickness, thickness * 0.42);
    ctx.fill();

    ctx.strokeStyle = 'rgba(12, 11, 9, 0.48)';
    ctx.lineWidth = 1.6;
    for (let cxPos = len * 0.3; cxPos < len * 0.82; cxPos += len * 0.25) {
      ctx.beginPath();
      ctx.moveTo(cxPos, -thickness * 0.38);
      ctx.lineTo(cxPos + 4, thickness * 0.36);
      ctx.stroke();
    }
    ctx.restore();

    // Splayed leather combat boot at ankle end
    const bootAng = Math.atan2(bootY - y2, bootX - x2);
    ctx.save();
    ctx.translate(x2, y2);
    ctx.rotate(bootAng);
    ctx.fillStyle = 'rgba(10, 9, 7, 0.85)';
    ctx.beginPath();
    ctx.ellipse(6, 0, 12.5, 6.8, 0, 0, Math.PI * 2);
    ctx.fill();
    const bootGrad = ctx.createLinearGradient(-4, -5, 14, 5);
    bootGrad.addColorStop(0, '#3a2c20');
    bootGrad.addColorStop(0.55, pal.boot);
    bootGrad.addColorStop(1, '#15120f');
    ctx.fillStyle = bootGrad;
    ctx.beginPath();
    ctx.ellipse(5.5, 0, 10.6, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(220, 200, 175, 0.2)';
    ctx.beginPath();
    ctx.ellipse(3.5, -1.6, 5.2, 1.8, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Sprawled legs extending toward -X (hips sit beneath upper torso PNG)
  drawTexturedLeg(cx - 2, cy - 11, cx - 54, cy - 18, 17, cx - 68, cy - 26);
  drawTexturedLeg(cx + 2, cy + 12, cx - 49, cy + 21, 17, cx - 62, cy + 31);

  // 4) Composite the cleaned real painted PNG upper body, helmet, shoulders, arms & backpack
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (octx) {
    octx.drawImage(ctx.canvas, 0, 0);
    octx.save();
    octx.translate(cx + 20, cy - 1);
    octx.rotate(0.11);
    octx.scale(1.12, 0.86);
    const drawSize = 104;
    octx.drawImage(bodyCanvas, -drawSize * 0.42, -drawSize / 2, drawSize, drawSize);
    octx.restore();

    // Dust/desaturation weathering wash & subtle dark crimson battle staining across whole body
    octx.globalCompositeOperation = 'source-atop';
    const grime = octx.createLinearGradient(0, 0, w, h);
    grime.addColorStop(0, 'rgba(64, 54, 42, 0.28)');
    grime.addColorStop(0.55, 'rgba(42, 34, 28, 0.2)');
    grime.addColorStop(1, 'rgba(28, 22, 18, 0.34)');
    octx.fillStyle = grime;
    octx.fillRect(0, 0, w, h);

    const blood = octx.createRadialGradient(cx + 12, cy + 6, 4, cx + 10, cy + 8, 38);
    blood.addColorStop(0, 'rgba(84, 14, 12, 0.46)');
    blood.addColorStop(0.6, 'rgba(62, 10, 8, 0.22)');
    blood.addColorStop(1, 'rgba(62, 10, 8, 0)');
    octx.fillStyle = blood;
    octx.fillRect(0, 0, w, h);

    // Subtle grit speckles for photographic cohesion
    for (let i = 0; i < 42; i += 1) {
      const px = ((i * 53 + w) % (w - 20)) + 10;
      const py = ((i * 37 + h) % (h - 20)) + 10;
      octx.fillStyle = i % 2 === 0 ? 'rgba(22, 18, 14, 0.28)' : 'rgba(182, 168, 144, 0.16)';
      octx.fillRect(px, py, 2, 2);
    }
    octx.globalCompositeOperation = 'source-over';

    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(off, 0, 0);
  }

  tex.refresh();
  return key;
}
