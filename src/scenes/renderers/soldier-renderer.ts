import type Phaser from 'phaser';
import type { UnitRole } from '../../core/ai/squad-ai';
import type { EraId, WeaponId } from '../../data/weapons';

export type SoldierRenderInput = {
  x: number;
  y: number;
  radius: number;
  facing: number;
  team: 'ally' | 'enemy';
  role: UnitRole;
  isPlayer: boolean;
  era: EraId;
  weaponId: WeaponId;
  walkPhase: number;
  walkIntensity: number;
  recoilOffset: number;
  isReloading: boolean;
  chargeRatio: number;
  hitFlash: boolean;
  burning: boolean;
  stunned: boolean;
  hpRatio: number;
  showHpBar: boolean;
  timeMs: number;
};

const OUTLINE = 0x121611;

type Palette = {
  uniform: number;
  uniformShade: number;
  vest: number;
  gear: number;
  helmet: number;
  helmetTrim: number;
  visor: number;
  skin: number;
  boot: number;
};

function getPalette(u: SoldierRenderInput): Palette {
  if (u.hitFlash) {
    return {
      uniform: 0xffffff,
      uniformShade: 0xe6e6e6,
      vest: 0xffffff,
      gear: 0xffffff,
      helmet: 0xffffff,
      helmetTrim: 0xffffff,
      visor: 0xffffff,
      skin: 0xffffff,
      boot: 0xe8e8e8,
    };
  }

  if (u.team === 'ally') {
    if (u.era === 'future') {
      return {
        uniform: u.isPlayer ? 0x2c5c6e : 0x314e5e,
        uniformShade: 0x1e3c4a,
        vest: 0x4b7485,
        gear: 0x23333d,
        helmet: u.isPlayer ? 0x67b6c9 : 0x4e8b9c,
        helmetTrim: 0x62f2ff,
        visor: 0x9af9ff,
        skin: 0xd8b498,
        boot: 0x182026,
      };
    }
    if (u.era === 'modern') {
      return {
        uniform: u.isPlayer ? 0x5d6847 : 0x4e593e,
        uniformShade: 0x3b442e,
        vest: 0x9c8b67,
        gear: 0x6e6248,
        helmet: u.isPlayer ? 0x879164 : 0x697352,
        helmetTrim: u.isPlayer ? 0xf2c96b : 0x454d34,
        visor: 0x2c3228,
        skin: 0xd8b498,
        boot: 0x2b261d,
      };
    }
    return {
      uniform: u.isPlayer ? 0x4b6e4e : 0x466346,
      uniformShade: 0x314732,
      vest: 0x736345,
      gear: 0x857452,
      helmet: u.isPlayer ? 0x6e9668 : 0x567554,
      helmetTrim: u.isPlayer ? 0xf0c96e : 0x3b4d37,
      visor: 0xffe49c,
      skin: 0xdcb89b,
      boot: 0x2c2218,
    };
  }

  // Enemy palettes
  if (u.era === 'future') {
    return {
      uniform: u.role === 'heavy' ? 0x5e2426 : 0x3c2e38,
      uniformShade: 0x261c24,
      vest: 0x703439,
      gear: 0x2a1f24,
      helmet: u.role === 'heavy' ? 0x993732 : 0x59424b,
      helmetTrim: 0xff5a4a,
      visor: 0xff6255,
      skin: 0xcfa992,
      boot: 0x171418,
    };
  }

  return {
    uniform: u.role === 'heavy' ? 0x66302a : u.role === 'sniper' ? 0x4e5248 : 0x594441,
    uniformShade: 0x342422,
    vest: u.role === 'heavy' ? 0x874136 : 0x3c3631,
    gear: 0x4d4339,
    helmet:
      u.role === 'heavy'
        ? 0x9c3e32
        : u.role === 'sniper'
          ? 0x6c7566
          : u.role === 'assault'
            ? 0xb56d3d
            : 0x785d50,
    helmetTrim: 0xff6b57,
    visor: 0xff7060,
    skin: 0xd4b096,
    boot: 0x201a16,
  };
}

export function drawTacticalSoldier(g: Phaser.GameObjects.Graphics, u: SoldierRenderInput): void {
  const cos = Math.cos(u.facing);
  const sin = Math.sin(u.facing);

  // Subtle lateral body sway when walking
  const sway = Math.cos(u.walkPhase) * 0.85 * u.walkIntensity;
  const kick = u.recoilOffset * 4.2;

  const tx = (lx: number, ly: number) => u.x + lx * cos - (ly + sway) * sin;
  const ty = (lx: number, ly: number) => u.y + lx * sin + (ly + sway) * cos;

  const line = (lx1: number, ly1: number, lx2: number, ly2: number) => {
    g.lineBetween(tx(lx1, ly1), ty(lx1, ly1), tx(lx2, ly2), ty(lx2, ly2));
  };

  const circle = (lx: number, ly: number, r: number) => {
    g.fillCircle(tx(lx, ly), ty(lx, ly), r);
  };

  const strokeCircle = (lx: number, ly: number, r: number) => {
    g.strokeCircle(tx(lx, ly), ty(lx, ly), r);
  };

  const poly = (pts: readonly [number, number][], fill: number, alpha = 1, stroke = true) => {
    g.fillStyle(fill, alpha);
    g.beginPath();
    pts.forEach(([lx, ly], idx) => {
      const wx = tx(lx, ly);
      const wy = ty(lx, ly);
      if (idx === 0) g.moveTo(wx, wy);
      else g.lineTo(wx, wy);
    });
    g.closePath();
    g.fillPath();
    if (stroke) {
      g.lineStyle(1.4, OUTLINE, 0.92);
      g.strokePath();
    }
  };

  const p = getPalette(u);
  const scale = u.role === 'heavy' ? 1.2 : u.isPlayer ? 1.05 : 0.98;

  // 1. Ground contact shadow
  g.fillStyle(0x070a06, 0.44);
  g.fillEllipse(u.x + 4, u.y + 6, u.radius * 2.15, u.radius * 1.65);

  // 2. Player tactical indicator ring (segmented compass ring)
  if (u.isPlayer) {
    const ringR = u.radius + 7;
    const accent = u.era === 'future' ? 0x62f2ff : 0xf0c96e;
    g.lineStyle(2, accent, 0.65);
    g.beginPath();
    g.arc(u.x, u.y, ringR, u.facing - 0.95, u.facing + 0.95);
    g.strokePath();
    g.lineStyle(1.5, accent, 0.35);
    g.beginPath();
    g.arc(u.x, u.y, ringR, u.facing + 1.45, u.facing + Math.PI * 2 - 1.45);
    g.strokePath();
  }

  // 3. Animated boots (alternating stride)
  const stride = Math.sin(u.walkPhase) * 6.5 * u.walkIntensity;
  const drawBoot = (lx: number, ly: number) => {
    poly(
      [
        [lx - 4.2, ly - 2.6],
        [lx + 4.8, ly - 2.2],
        [lx + 5.2, ly + 2.2],
        [lx - 4.2, ly + 2.6],
      ],
      p.boot,
    );
  };
  drawBoot(stride, -6.2 * scale);
  drawBoot(-stride, 6.2 * scale);

  // 4. Back gear / rucksack / fuel tanks
  if (u.weaponId === 'flamethrower') {
    poly(
      [
        [-13 * scale, -7.5 * scale],
        [-5.5 * scale, -7.5 * scale],
        [-5.5 * scale, -1 * scale],
        [-13 * scale, -1 * scale],
      ],
      0xc95224,
    );
    poly(
      [
        [-13 * scale, 1 * scale],
        [-5.5 * scale, 1 * scale],
        [-5.5 * scale, 7.5 * scale],
        [-13 * scale, 7.5 * scale],
      ],
      0xc95224,
    );
    g.lineStyle(1.8, 0x262926, 0.95);
    line(-9 * scale, -4.5 * scale, -9 * scale, 4.5 * scale);
  } else if (u.era === 'future') {
    poly(
      [
        [-12 * scale, -6.5 * scale],
        [-5 * scale, -7.5 * scale],
        [-5 * scale, 7.5 * scale],
        [-12 * scale, 6.5 * scale],
      ],
      p.gear,
    );
    g.fillStyle(p.visor, 0.9);
    circle(-9.5 * scale, 0, 2.2 * scale);
  } else {
    // Field rucksack / ammo pack
    const packDepth = u.role === 'heavy' ? -13.5 : -11.5;
    poly(
      [
        [packDepth * scale, -6.8 * scale],
        [-4.5 * scale, -7.8 * scale],
        [-4.5 * scale, 7.8 * scale],
        [packDepth * scale, 6.8 * scale],
      ],
      p.gear,
    );
    // Straps on pack
    g.lineStyle(1.2, OUTLINE, 0.55);
    line(packDepth * scale, -3.5 * scale, -5 * scale, -3.5 * scale);
    line(packDepth * scale, 3.5 * scale, -5 * scale, 3.5 * scale);
    if (u.era === 'modern') {
      // Radio antenna whip
      g.lineStyle(1.2, 0x1d211d, 0.9);
      line(-9 * scale, -6 * scale, -18 * scale, -9 * scale);
    }
  }

  // 5. Sniper hooded mantle hint
  if (u.role === 'sniper' && !u.hitFlash) {
    poly(
      [
        [-11 * scale, -10.5 * scale],
        [-2 * scale, -12 * scale],
        [-2 * scale, 12 * scale],
        [-11 * scale, 10.5 * scale],
      ],
      0x414a3b,
      0.9,
    );
  }

  // 6. Anatomical shoulders & torso
  poly(
    [
      [-5.5 * scale, -11.5 * scale],
      [3.2 * scale, -12.8 * scale],
      [6.2 * scale, -7.5 * scale],
      [6.2 * scale, 7.5 * scale],
      [3.2 * scale, 12.8 * scale],
      [-5.5 * scale, 11.5 * scale],
      [-7 * scale, 0],
    ],
    p.uniform,
  );

  // Plate carrier / tactical webbing overlay
  poly(
    [
      [-4.2 * scale, -7.8 * scale],
      [4.5 * scale, -8.2 * scale],
      [5.5 * scale, 0],
      [4.5 * scale, 8.2 * scale],
      [-4.2 * scale, 7.8 * scale],
    ],
    p.vest,
    0.95,
    true,
  );

  if (u.era === 'ww2') {
    g.lineStyle(1.4, p.uniformShade, 0.85);
    line(-4 * scale, -5 * scale, 4 * scale, -2 * scale);
    line(-4 * scale, 5 * scale, 4 * scale, 2 * scale);
  } else if (u.era === 'future') {
    // Segmented shoulder trim glow
    g.lineStyle(1.8, p.helmetTrim, 0.72);
    line(-3.5 * scale, -11.2 * scale, 3 * scale, -11.8 * scale);
    line(-3.5 * scale, 11.2 * scale, 3 * scale, 11.8 * scale);
  }

  // 7. Weapon position (kicks back when firing, pulls slightly inward when reloading)
  const wShiftX = (u.isReloading ? -3.5 : 0) - kick;
  const wShiftY = u.isReloading ? -2.4 : 4.6 * scale;

  // Arms reaching forward to weapon grip and forend
  g.lineStyle(5.8 * scale, p.uniform, 1);
  line(1.5 * scale, 9.5 * scale, 8.5 * scale + wShiftX, wShiftY + 1.2);
  line(2.2 * scale, -9.5 * scale, 13.5 * scale + wShiftX, wShiftY - 0.8);
  g.lineStyle(1.2, OUTLINE, 0.85);
  line(1.5 * scale, 11.8 * scale, 8.5 * scale + wShiftX, wShiftY + 3.2);
  // Gloved hands
  g.fillStyle(u.hitFlash ? 0xffffff : 0x2a2722, 1);
  circle(9 * scale + wShiftX, wShiftY + 0.6, 2.7 * scale);
  circle(14 * scale + wShiftX, wShiftY - 0.4, 2.5 * scale);

  // 8. Distinct top-down weapon silhouette
  drawTopDownWeapon(g, u, tx, ty, wShiftX, wShiftY, scale);

  // 9. Era-specific helmet & head
  const headR = 7.4 * scale;
  g.fillStyle(p.helmet, 1);
  circle(-0.5, 0, headR);
  g.lineStyle(1.8, OUTLINE, 0.95);
  strokeCircle(-0.5, 0, headR);

  // Helmet top bevel highlight
  g.fillStyle(0xffffff, u.hitFlash ? 0.5 : 0.14);
  circle(-2, -1.8, headR * 0.48);

  if (u.era === 'ww2') {
    // M1 / Stahlhelm chin strap & netting cross
    g.lineStyle(1.2, p.uniformShade, 0.5);
    line(-headR * 0.7, 0, headR * 0.7, 0);
    line(0, -headR * 0.7, 0, headR * 0.7);
    if (u.isPlayer) {
      // Gold commander chevron on helmet
      g.lineStyle(2, 0xf5d47a, 0.95);
      line(-1.5, -3.2, 2.8, 0);
      line(-1.5, 3.2, 2.8, 0);
    }
  } else if (u.era === 'modern') {
    // Headset earcups
    g.fillStyle(0x232724, 1);
    circle(-1, -headR - 0.6, 2.5);
    circle(-1, headR + 0.6, 2.5);
    // Front NVG mount stub
    poly(
      [
        [headR * 0.65, -2.5],
        [headR + 2.4, -2.0],
        [headR + 2.4, 2.0],
        [headR * 0.65, 2.5],
      ],
      0x1e2320,
    );
  } else {
    // Future angular visor slit
    poly(
      [
        [2.2, -5.0],
        [headR * 0.92, -3.8],
        [headR * 0.92, 3.8],
        [2.2, 5.0],
      ],
      p.visor,
      0.95,
      true,
    );
  }

  // Subtle facing dot for allies/enemies in WW2/Modern
  if (u.era !== 'future' && !u.hitFlash) {
    g.fillStyle(p.visor, 0.72);
    circle(headR * 0.55, 0, 1.8);
  }

  // 10. Status overlays
  if (u.burning) {
    const pulse = 0.5 + 0.5 * Math.sin(u.timeMs * 0.025);
    g.lineStyle(3, 0xff7b29, 0.55 + pulse * 0.35);
    g.strokeCircle(u.x, u.y, u.radius + 4 + pulse * 2);
  }

  if (u.stunned) {
    const spin = u.timeMs * 0.008;
    const sr = u.radius + 8;
    g.lineStyle(2, 0xfff3a1, 0.85);
    g.strokeCircle(u.x, u.y, sr);
    g.fillStyle(0xfff8c8, 1);
    g.fillCircle(u.x + Math.cos(spin) * sr, u.y + Math.sin(spin) * sr, 3);
    g.fillCircle(u.x + Math.cos(spin + Math.PI) * sr, u.y + Math.sin(spin + Math.PI) * sr, 3);
  }

  // 11. Beveled health bar
  if (u.showHpBar) {
    const bw = u.isPlayer ? 36 : u.role === 'heavy' ? 38 : 30;
    const bh = 4.5;
    const bx = u.x - bw / 2;
    const by = u.y - u.radius - 13;
    g.fillStyle(0x0c100c, 0.88);
    g.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    g.fillStyle(u.team === 'ally' ? 0x72df96 : 0xff6255, 1);
    g.fillRect(bx, by, bw * Math.max(0, Math.min(1, u.hpRatio)), bh);
    g.lineStyle(1, 0x3b4538, 0.85);
    g.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
  }
}

function drawTopDownWeapon(
  g: Phaser.GameObjects.Graphics,
  u: SoldierRenderInput,
  tx: (lx: number, ly: number) => number,
  ty: (lx: number, ly: number) => number,
  ox: number,
  oy: number,
  s: number,
): void {
  const rect = (x1: number, y1: number, x2: number, y2: number, fill: number) => {
    const a = ox + x1 * s;
    const b = ox + x2 * s;
    const c = oy + y1 * s;
    const d = oy + y2 * s;
    g.fillStyle(fill, 1);
    g.beginPath();
    g.moveTo(tx(a, c), ty(a, c));
    g.lineTo(tx(b, c), ty(b, c));
    g.lineTo(tx(b, d), ty(b, d));
    g.lineTo(tx(a, d), ty(a, d));
    g.closePath();
    g.fillPath();
    g.lineStyle(1, OUTLINE, 0.9);
    g.strokePath();
  };

  const wood = 0x784f2b;
  const steel = 0x2a2f32;
  const gunmetal = 0x454c52;
  const tan = 0x9b8a62;

  switch (u.weaponId) {
    case 'rifle':
      rect(-3, -1.8, 12, 1.8, wood);
      rect(6, -2.0, 14, 2.0, steel);
      rect(14, -1.0, 29, 1.0, steel);
      break;
    case 'smg':
      rect(0, -1.9, 13, 1.9, steel);
      rect(8, -4.4, 11.5, 4.4, gunmetal);
      rect(13, -1.1, 21, 1.1, gunmetal);
      break;
    case 'mg42':
      rect(-4, -2.2, 11, 2.2, wood);
      rect(6, -2.8, 28, 2.8, steel);
      rect(11, -5.5, 16, -2.8, 0xb88b3b); // side ammo belt
      rect(22, -4.8, 23.5, 4.8, gunmetal); // bipod hint
      break;
    case 'shotgun':
      rect(-3, -2.0, 11, 2.0, wood);
      rect(10, -2.4, 18, 2.4, 0x613e20); // pump forend
      rect(18, -1.6, 25, 1.6, steel);
      break;
    case 'sniper':
      rect(-4, -1.9, 12, 1.9, wood);
      rect(6, -2.2, 16, 2.2, gunmetal);
      rect(16, -1.0, 34, 1.0, steel); // long barrel
      rect(8, -3.5, 16, -1.6, 0x1a1d1f); // scope
      break;
    case 'flamethrower':
      rect(2, -2.2, 20, 2.2, gunmetal);
      rect(20, -1.8, 26, 1.8, 0x8f4324);
      g.fillStyle(0xff8e2b, 0.92);
      g.fillCircle(tx(ox + 28 * s, oy), ty(ox + 28 * s, oy), 2.4);
      break;
    case 'bazooka':
      rect(-15, -3.2, 24, 3.2, 0x4b5c3d); // shoulder tube
      rect(-18, -4.5, -14, 4.5, 0x2f3a26); // rear exhaust flare
      rect(23, -3.6, 27, 3.6, 0xd4563d); // front rocket cap
      break;
    case 'assault_rifle':
      rect(-2, -1.8, 15, 1.8, steel);
      rect(9, -3.2, 13, 1.2, gunmetal);
      rect(15, -1.2, 26, 1.2, steel);
      g.fillStyle(0xff4a3a, 0.95);
      g.fillCircle(tx(ox + 10 * s, oy), ty(ox + 10 * s, oy), 1.3);
      break;
    case 'dmr':
      rect(-3, -1.9, 15, 1.9, tan);
      rect(15, -1.1, 31, 1.1, steel);
      rect(8, -3.4, 16, -1.6, 0x222628);
      break;
    case 'grenade_launcher':
      rect(0, -2.1, 11, 2.1, steel);
      rect(9, -4.8, 17, 4.8, gunmetal); // revolving drum
      rect(17, -2.3, 25, 2.3, steel);
      break;
    case 'plasma_rifle':
      rect(-2, -2.3, 18, 2.3, 0xcad6e0);
      rect(18, -1.8, 27, 1.8, 0x3b4d5c);
      rect(9, -1.1, 22, 1.1, 0x62f2ff);
      break;
    case 'arc_cannon':
      rect(-1, -2.8, 16, 2.8, 0x364a5c);
      rect(16, -3.2, 27, -1.4, 0x92f7ff); // top prong
      rect(16, 1.4, 27, 3.2, 0x92f7ff); // bottom prong
      break;
    case 'smart_launcher':
      rect(-10, -4.8, 22, 4.8, 0x453a54);
      rect(20, -4.2, 24, 4.2, 0xff7ef5);
      break;
    case 'railgun': {
      rect(-5, -3.0, 14, 3.0, 0x364352);
      rect(12, -3.1, 33, -1.3, 0x9fb2c2);
      rect(12, 1.3, 33, 3.1, 0x9fb2c2);
      const glow = 0.45 + 0.55 * u.chargeRatio;
      g.fillStyle(0x62f2ff, glow);
      g.lineStyle(1.8 + u.chargeRatio * 2, 0x62f2ff, glow);
      g.lineBetween(
        tx(ox + 12 * s, oy),
        ty(ox + 12 * s, oy),
        tx(ox + 33 * s, oy),
        ty(ox + 33 * s, oy),
      );
      break;
    }
    case 'silenced_pistol':
      rect(6, -1.6, 13, 1.6, steel);
      rect(13, -1.4, 23, 1.4, 0x222624); // suppressor can
      break;
    case 'silenced_smg':
      rect(0, -1.9, 13, 1.9, steel);
      rect(13, -1.6, 26, 1.6, 0x222624); // integral suppressor
      rect(7, -3.8, 10.5, -1.8, gunmetal);
      break;
  }
}
