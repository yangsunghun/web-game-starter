import type Phaser from 'phaser';
import type { BattleTheater, EraId, UnitRole, WeaponId } from '../../domain/types';
import { getSoldierPalette } from './soldier-palettes';

export type SoldierRenderInput = {
  x: number;
  y: number;
  radius: number;
  facing: number;
  team: 'ally' | 'enemy';
  role: UnitRole;
  isPlayer: boolean;
  era: EraId;
  theater?: BattleTheater;
  hvt?: boolean;
  weaponId: WeaponId | null;
  walkPhase: number;
  walkIntensity: number;
  recoilOffset: number;
  isReloading: boolean;
  chargeRatio: number;
  hitFlash: boolean;
  burning: boolean;
  stunned: boolean;
  hpRatio: number;
  shieldRatio?: number;
  cloaked?: boolean;
  showHpBar: boolean;
  timeMs: number;
};

const OUTLINE = 0x161914;

export function drawTacticalSoldier(g: Phaser.GameObjects.Graphics, u: SoldierRenderInput): void {
  const cos = Math.cos(u.facing);
  const sin = Math.sin(u.facing);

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
      g.lineStyle(1.15, OUTLINE, 0.58);
      g.strokePath();
    }
  };

  const p = getSoldierPalette(u);
  const scale = u.role === 'heavy' || u.role === 'shield_heavy' ? 1.2 : u.isPlayer ? 1.05 : 0.98;
  const bodyAlpha = u.cloaked && !u.hitFlash ? 0.26 : 1;

  // Dedicated silhouettes for non-humanoid drones & spider bots
  if (u.role === 'drone') {
    const hover = Math.sin(u.timeMs * 0.012 + u.x * 0.1) * 2.5;
    const dy = u.y + hover;
    g.fillStyle(0x070a06, 0.34);
    g.fillEllipse(u.x + 5, u.y + 11, 20, 14);
    const arm = 10;
    const spin = u.timeMs * 0.032;
    g.lineStyle(2.4, 0x2a3136, 0.95);
    for (let i = 0; i < 4; i += 1) {
      const a = u.facing + Math.PI / 4 + (i * Math.PI) / 2;
      const rx = u.x + Math.cos(a) * arm;
      const ry = dy + Math.sin(a) * arm;
      g.lineBetween(u.x, dy, rx, ry);
      g.lineStyle(1.4, 0x9ab0bd, 0.55);
      g.lineBetween(
        rx - Math.cos(spin + i) * 5.5,
        ry - Math.sin(spin + i) * 5.5,
        rx + Math.cos(spin + i) * 5.5,
        ry + Math.sin(spin + i) * 5.5,
      );
      g.lineStyle(2.4, 0x2a3136, 0.95);
    }
    g.fillStyle(u.hitFlash ? 0xffffff : 0x3b434a, 1);
    g.fillCircle(u.x, dy, 7.5);
    g.lineStyle(1.6, OUTLINE, 0.95);
    g.strokeCircle(u.x, dy, 7.5);
    g.fillStyle(0xff3b3b, 0.98);
    g.fillCircle(u.x + cos * 3.8, dy + sin * 3.8, 2.5);
    if (u.showHpBar) {
      const bw = 24;
      g.fillStyle(0x0c100c, 0.86);
      g.fillRect(u.x - bw / 2 - 1, dy - 16, bw + 2, 5);
      g.fillStyle(0xff6255, 1);
      g.fillRect(u.x - bw / 2, dy - 15, bw * Math.max(0, Math.min(1, u.hpRatio)), 3);
    }
    return;
  }

  if (u.role === 'spider_bot') {
    const legWiggle = Math.sin(u.timeMs * 0.025 + u.x * 0.1) * 2.2;
    g.fillStyle(0x070a06, 0.42);
    g.fillEllipse(u.x + 2, u.y + 4, 24, 18);
    g.lineStyle(2.2, 0x232629, 0.95);
    for (let side = -1; side <= 1; side += 2) {
      for (let idx = -1; idx <= 1; idx += 1) {
        const lx = idx * 4.5 + legWiggle * idx * side * 0.35;
        const ly = side * 12.5;
        g.lineBetween(tx(idx * 2, side * 4), ty(idx * 2, side * 4), tx(lx, ly), ty(lx, ly));
      }
    }
    g.fillStyle(u.hitFlash ? 0xffffff : 0x2d3238, 1);
    g.fillEllipse(u.x, u.y, 16, 13);
    g.lineStyle(1.6, OUTLINE, 0.95);
    g.strokeEllipse(u.x, u.y, 16, 13);
    const pulse = 0.65 + 0.35 * Math.sin(u.timeMs * 0.022);
    g.fillStyle(0xff8c2b, pulse);
    g.fillCircle(tx(2, 0), ty(2, 0), 3.6);
    if (u.showHpBar) {
      const bw = 22;
      g.fillStyle(0x0c100c, 0.86);
      g.fillRect(u.x - bw / 2 - 1, u.y - 16, bw + 2, 5);
      g.fillStyle(0xff6255, 1);
      g.fillRect(u.x - bw / 2, u.y - 15, bw * Math.max(0, Math.min(1, u.hpRatio)), 3);
    }
    return;
  }

  // 1. Two-pass soft ambient & contact ground shadow
  g.fillStyle(0x060805, 0.24 * bodyAlpha);
  g.fillEllipse(u.x + 5, u.y + 8, u.radius * 2.45, u.radius * 1.9);
  g.fillStyle(0x060805, 0.36 * bodyAlpha);
  g.fillEllipse(u.x + 3, u.y + 5, u.radius * 1.95, u.radius * 1.5);

  // 2. Player tactical indicator ring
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

  // 3. Animated boots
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

  // 4. Back gear / rucksack / fuel tanks / power cells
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
    const packDepth = u.role === 'heavy' ? -14.2 : -12;
    poly(
      [
        [packDepth * scale, -7 * scale],
        [-5 * scale, -7.8 * scale],
        [-5 * scale, 7.8 * scale],
        [packDepth * scale, 7 * scale],
      ],
      p.gear,
    );
    if (u.theater === 'reactor' || u.theater === 'omega') {
      // Twin glowing dorsal power cells
      g.fillStyle(p.visor, 0.92);
      circle(-9.5 * scale, -3.2 * scale, 2.0 * scale);
      circle(-9.5 * scale, 3.2 * scale, 2.0 * scale);
    } else {
      g.fillStyle(p.visor, 0.9);
      circle(-9.5 * scale, 0, 2.2 * scale);
    }
  } else {
    const packDepth = u.role === 'heavy' ? -14 : -11.5;
    poly(
      [
        [packDepth * scale, -6.8 * scale],
        [-4.5 * scale, -7.8 * scale],
        [-4.5 * scale, 7.8 * scale],
        [packDepth * scale, 6.8 * scale],
      ],
      p.gear,
    );
    g.lineStyle(1.2, OUTLINE, 0.55);
    line(packDepth * scale, -3.5 * scale, -5 * scale, -3.5 * scale);
    line(packDepth * scale, 3.5 * scale, -5 * scale, 3.5 * scale);
    if (u.theater === 'beach' && u.team === 'ally') {
      // Amphibious bedroll strapped atop rucksack
      poly(
        [
          [-14.2 * scale, -5.8 * scale],
          [-11.2 * scale, -5.8 * scale],
          [-11.2 * scale, 5.8 * scale],
          [-14.2 * scale, 5.8 * scale],
        ],
        0xb8a678,
      );
    }
    if (u.era === 'modern' && u.team === 'ally') {
      // Tactical radio whip antenna
      g.lineStyle(1.2, 0x1d211d, 0.9);
      line(-9 * scale, -6 * scale, -18 * scale, -9 * scale);
    }
  }

  // 5. Sniper hooded ghillie mantle (theater-matched)
  if (u.role === 'sniper' && !u.hitFlash) {
    poly(
      [
        [-11.5 * scale, -10.8 * scale],
        [-2 * scale, -12.4 * scale],
        [-2 * scale, 12.4 * scale],
        [-11.5 * scale, 10.8 * scale],
      ],
      p.mantle,
      0.92,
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

  // Heavy role layered shoulder pauldrons
  if (u.role === 'heavy' || u.role === 'shield_heavy') {
    poly(
      [
        [-4.5 * scale, -13.6 * scale],
        [4.2 * scale, -13.8 * scale],
        [4.8 * scale, -8.8 * scale],
        [-4.5 * scale, -8.8 * scale],
      ],
      p.helmet,
      bodyAlpha,
    );
    poly(
      [
        [-4.5 * scale, 8.8 * scale],
        [4.8 * scale, 8.8 * scale],
        [4.2 * scale, 13.8 * scale],
        [-4.5 * scale, 13.6 * scale],
      ],
      p.helmet,
      bodyAlpha,
    );
  }

  // Grenadier chest grenade pouches
  if (u.role === 'grenadier' && !u.hitFlash) {
    for (const gy of [-4.2, 0, 4.2]) {
      g.fillStyle(0x3a4a38, 1);
      circle(3.8 * scale, gy * scale, 1.9 * scale);
    }
  }

  // HVT gold officer epaulettes / VIP trim
  if (u.hvt && !u.hitFlash) {
    poly(
      [
        [-3.2 * scale, -12.4 * scale],
        [2.4 * scale, -12.8 * scale],
        [2.4 * scale, -9.2 * scale],
        [-3.2 * scale, -9.2 * scale],
      ],
      0xf5d47a,
    );
    poly(
      [
        [-3.2 * scale, 9.2 * scale],
        [2.4 * scale, 9.2 * scale],
        [2.4 * scale, 12.8 * scale],
        [-3.2 * scale, 12.4 * scale],
      ],
      0xf5d47a,
    );
  } else if (p.accent && !u.hitFlash) {
    // Theater accent armband / collar stripe (e.g., PMC red armband, reactor orange trim)
    g.lineStyle(2.4, p.accent, 0.9);
    line(-2.2 * scale, -11.4 * scale, 2.2 * scale, -11.8 * scale);
  }

  if (u.era === 'ww2') {
    g.lineStyle(1.4, p.uniformShade, 0.85);
    line(-4 * scale, -5 * scale, 4 * scale, -2 * scale);
    line(-4 * scale, 5 * scale, 4 * scale, 2 * scale);
  } else if (u.era === 'future') {
    g.lineStyle(1.8, p.helmetTrim, 0.78);
    line(-3.5 * scale, -11.2 * scale, 3 * scale, -11.8 * scale);
    line(-3.5 * scale, 11.2 * scale, 3 * scale, 11.8 * scale);
  }

  // 7. Weapon position & arms
  const wShiftX = (u.isReloading ? -3.5 : 0) - kick;
  const wShiftY = u.isReloading ? -2.4 : 4.6 * scale;

  g.lineStyle(5.8 * scale, p.uniform, 1);
  line(1.5 * scale, 9.5 * scale, 8.5 * scale + wShiftX, wShiftY + 1.2);
  line(2.2 * scale, -9.5 * scale, 13.5 * scale + wShiftX, wShiftY - 0.8);
  g.lineStyle(1.2, OUTLINE, 0.85);
  line(1.5 * scale, 11.8 * scale, 8.5 * scale + wShiftX, wShiftY + 3.2);

  g.fillStyle(u.hitFlash ? 0xffffff : 0x2a2722, 1);
  circle(9 * scale + wShiftX, wShiftY + 0.6, 2.7 * scale);
  circle(14 * scale + wShiftX, wShiftY - 0.4, 2.5 * scale);

  // 8. Detailed top-down weapon silhouette (or katana / cyber blade / riot shield)
  if (u.role === 'katana_rusher') {
    // Gleaming curved steel katana held forward-right
    g.lineStyle(3.2, 0x261d14, 0.95);
    line(4 + wShiftX, wShiftY + 1, 10 + wShiftX, wShiftY + 1.5);
    g.lineStyle(1.8, 0xd4b054, 1);
    line(10 + wShiftX, wShiftY - 2, 10 + wShiftX, wShiftY + 5);
    g.lineStyle(2.8, 0xe8f0f5, 0.98);
    line(10 + wShiftX, wShiftY + 1.2, 34 + wShiftX, wShiftY - 1.4);
  } else if (u.role === 'cyber_blade') {
    // Dual glowing violet phase blades
    g.lineStyle(3.4, 0xd94dff, bodyAlpha * 0.65);
    line(6, -10, 29, -6);
    line(6, 10, 29, 6);
    g.lineStyle(1.6, 0xf7e6ff, Math.max(0.45, bodyAlpha));
    line(7, -10, 28, -6);
    line(7, 10, 28, 6);
  } else if (u.weaponId === null) {
    // Bare-handed unarmed gloved fists raised slightly forward
    g.fillStyle(u.hitFlash ? 0xffffff : 0x2f2b24, 1);
    circle(13.5 * scale + wShiftX, -4.5 * scale, 3.0 * scale);
    circle(14.5 * scale + wShiftX, 4.5 * scale, 3.0 * scale);
    g.lineStyle(1.1, OUTLINE, 0.8);
    strokeCircle(13.5 * scale + wShiftX, -4.5 * scale, 3.0 * scale);
    strokeCircle(14.5 * scale + wShiftX, 4.5 * scale, 3.0 * scale);
  } else {
    drawTopDownWeapon(g, u, tx, ty, wShiftX, wShiftY, scale);
  }

  // Frontal ballistic riot shield arc
  if (u.role === 'riot_shield') {
    const sr = u.radius + 5;
    g.lineStyle(5.5, u.hitFlash ? 0xffffff : 0x222c36, 0.98);
    g.beginPath();
    g.arc(u.x, u.y, sr, u.facing - 1.0, u.facing + 1.0);
    g.strokePath();
    g.lineStyle(2.0, 0x89c4f4, 0.92);
    g.beginPath();
    g.arc(u.x, u.y, sr + 1.5, u.facing - 0.55, u.facing + 0.55);
    g.strokePath();
  }

  // 9. Era-, theater-, and HVT-specific headwear
  const headR = 7.4 * scale;

  if (u.era === 'ww2' && u.team === 'enemy' && !u.hvt) {
    // Flared German Stahlhelm silhouette (distinct from round Allied M1!)
    poly(
      [
        [-headR * 1.16, -headR * 0.96],
        [-headR * 0.15, -headR * 1.18],
        [headR * 0.88, -headR * 0.72],
        [headR * 1.02, 0],
        [headR * 0.88, headR * 0.72],
        [-headR * 0.15, headR * 1.18],
        [-headR * 1.16, headR * 0.96],
        [-headR * 1.24, 0],
      ],
      p.helmet,
    );
    g.fillStyle(0xffffff, u.hitFlash ? 0.5 : 0.14);
    circle(-1.5, -1.6, headR * 0.44);
  } else if (u.hvt && u.era === 'ww2') {
    // Peaked officer visor cap with gold braid
    g.fillStyle(p.helmet, 1);
    circle(-0.5, 0, headR * 1.04);
    g.lineStyle(1.8, 0xf5d47a, 0.95);
    strokeCircle(-0.5, 0, headR * 1.04);
    poly(
      [
        [headR * 0.4, -headR * 0.72],
        [headR * 1.32, -headR * 0.48],
        [headR * 1.32, headR * 0.48],
        [headR * 0.4, headR * 0.72],
      ],
      0x181a18,
    );
  } else if (u.theater === 'bunker' && u.isPlayer) {
    // Angled black SAS/OSS commando beret
    g.fillStyle(0x1b1e20, 1);
    g.fillEllipse(tx(-1, -1.4), ty(-1, -1.4), headR * 2.15, headR * 1.9);
    g.lineStyle(1.6, OUTLINE, 0.95);
    g.strokeEllipse(tx(-1, -1.4), ty(-1, -1.4), headR * 2.15, headR * 1.9);
    g.fillStyle(0xf5d47a, 0.95);
    circle(2.8, -3.5, 1.8);
  } else {
    g.fillStyle(p.helmet, 1);
    circle(-0.5, 0, headR);
    g.lineStyle(1.25, OUTLINE, 0.68);
    strokeCircle(-0.5, 0, headR);
    g.fillStyle(0xfff6e0, u.hitFlash ? 0.55 : 0.22);
    circle(-2.2, -2.0, headR * 0.44);
    g.fillStyle(0xffffff, u.hitFlash ? 0.4 : 0.14);
    circle(-2.8, -2.6, headR * 0.2);
  }

  if (u.era === 'ww2') {
    if (!u.hvt && !(u.theater === 'bunker' && u.isPlayer)) {
      g.lineStyle(1.2, p.uniformShade, 0.5);
      line(-headR * 0.7, 0, headR * 0.7, 0);
      line(0, -headR * 0.7, 0, headR * 0.7);
    }
    if (u.isPlayer) {
      g.lineStyle(2, 0xf5d47a, 0.95);
      line(-1.5, -3.2, 2.8, 0);
      line(-1.5, 3.2, 2.8, 0);
    }
  } else if (u.era === 'modern') {
    // Headset earcups
    g.fillStyle(0x232724, 1);
    circle(-1, -headR - 0.6, 2.5);
    circle(-1, headR + 0.6, 2.5);
    if (u.theater === 'urban_specops' && u.isPlayer) {
      // Glowing emerald quad-NVG tubes
      poly(
        [
          [headR * 0.55, -5.2],
          [headR + 3.2, -4.6],
          [headR + 3.2, 4.6],
          [headR * 0.55, 5.2],
        ],
        0x1d2320,
      );
      g.fillStyle(0x66ff9e, 0.98);
      circle(headR + 2.4, -3.1, 1.4);
      circle(headR + 2.4, -1.0, 1.4);
      circle(headR + 2.4, 1.0, 1.4);
      circle(headR + 2.4, 3.1, 1.4);
    } else if (u.hvt) {
      // Gold VIP crest ring
      g.lineStyle(1.8, 0xf5d47a, 0.95);
      strokeCircle(-0.5, 0, headR * 0.65);
    } else {
      poly(
        [
          [headR * 0.65, -2.5],
          [headR + 2.4, -2.0],
          [headR + 2.4, 2.0],
          [headR * 0.65, 2.5],
        ],
        0x1e2320,
      );
    }
  } else {
    // Future angular visor slit (or tri-optic recon visor on lab player)
    if (u.theater === 'lab' && u.isPlayer) {
      poly(
        [
          [1.8, -5.2],
          [headR * 0.95, -4.2],
          [headR * 0.95, 4.2],
          [1.8, 5.2],
        ],
        0x152229,
      );
      g.fillStyle(p.visor, 0.98);
      circle(headR * 0.72, -2.6, 1.6);
      circle(headR * 0.85, 0, 1.8);
      circle(headR * 0.72, 2.6, 1.6);
    } else {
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
    if (u.hvt && !u.hitFlash) {
      // Gilded exo-crest
      poly(
        [
          [-3.2, -2.0],
          [2.2, -1.6],
          [2.2, 1.6],
          [-3.2, 2.0],
        ],
        0xf5d47a,
      );
    }
  }

  if (u.era !== 'future' && !u.hitFlash && !(u.theater === 'urban_specops' && u.isPlayer)) {
    g.fillStyle(p.visor, 0.72);
    circle(headR * 0.55, 0, 1.8);
  }

  // Katana rusher white hachimaki headband & crimson sun mark
  if (u.role === 'katana_rusher' && !u.hitFlash) {
    g.lineStyle(2.2, 0xf4f2eb, 0.96);
    g.beginPath();
    g.arc(tx(-0.5, 0), ty(-0.5, 0), headR * 0.96, u.facing - 1.15, u.facing + 1.15);
    g.strokePath();
    g.fillStyle(0xd92626, 0.98);
    circle(headR * 0.72, 0, 1.9);
  }

  // Laser sniper glowing red targeting optic
  if (u.role === 'laser_sniper' && !u.hitFlash) {
    g.fillStyle(0xff2e2e, 1);
    circle(headR * 0.85, 2.2, 2.0);
  }

  // Shield heavy regenerating cyan personal barrier
  if (u.shieldRatio && u.shieldRatio > 0) {
    const pulse = 0.5 + 0.5 * Math.sin(u.timeMs * 0.01);
    g.lineStyle(2.6, 0x62f2ff, 0.42 + 0.25 * u.shieldRatio + pulse * 0.14);
    g.strokeCircle(u.x, u.y, u.radius + 7);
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

  // 11. Beveled health bar (+ shield bar when active)
  if (u.showHpBar) {
    const bw = u.isPlayer ? 36 : u.role === 'heavy' || u.role === 'shield_heavy' ? 38 : 30;
    const bh = 4.5;
    const bx = u.x - bw / 2;
    const by = u.y - u.radius - 13;
    g.fillStyle(0x0c100c, 0.88);
    g.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    g.fillStyle(u.team === 'ally' ? 0x72df96 : 0xff6255, 1);
    g.fillRect(bx, by, bw * Math.max(0, Math.min(1, u.hpRatio)), bh);
    g.lineStyle(1, 0x3b4538, 0.85);
    g.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);

    if (u.shieldRatio && u.shieldRatio > 0) {
      const sy = by - 5;
      g.fillStyle(0x09161c, 0.88);
      g.fillRect(bx - 1, sy - 1, bw + 2, 4);
      g.fillStyle(0x62f2ff, 1);
      g.fillRect(bx, sy, bw * Math.max(0, Math.min(1, u.shieldRatio)), 2.5);
    }
  }
}

export function drawSoldierUnderlay(g: Phaser.GameObjects.Graphics, u: SoldierRenderInput): void {
  const cos = Math.cos(u.facing);
  const sin = Math.sin(u.facing);
  const p = getSoldierPalette(u);
  const bodyAlpha = u.cloaked && !u.hitFlash ? 0.28 : 1;

  if (u.role === 'drone') {
    const hover = Math.sin(u.timeMs * 0.012 + u.x * 0.1) * 2.5;
    const dy = u.y + hover;
    g.fillStyle(0x070a06, 0.34);
    g.fillEllipse(u.x + 5, u.y + 11, 22, 14);
    const arm = 11.5;
    const spin = u.timeMs * 0.036;
    g.lineStyle(1.4, 0x9ab0bd, 0.52);
    for (let i = 0; i < 4; i += 1) {
      const a = u.facing + Math.PI / 4 + (i * Math.PI) / 2;
      const rx = u.x + Math.cos(a) * arm;
      const ry = dy + Math.sin(a) * arm;
      g.lineBetween(
        rx - Math.cos(spin + i) * 5.2,
        ry - Math.sin(spin + i) * 5.2,
        rx + Math.cos(spin + i) * 5.2,
        ry + Math.sin(spin + i) * 5.2,
      );
    }
    return;
  }

  if (u.role === 'spider_bot') {
    g.fillStyle(0x070a06, 0.42);
    g.fillEllipse(u.x + 2, u.y + 4, 24, 18);
    return;
  }

  // Two-pass contact & directional shadow
  g.fillStyle(0x060805, 0.24 * bodyAlpha);
  g.fillEllipse(u.x + 5, u.y + 8, u.radius * 2.5, u.radius * 1.95);
  g.fillStyle(0x060805, 0.38 * bodyAlpha);
  g.fillEllipse(u.x + 3, u.y + 5, u.radius * 1.95, u.radius * 1.5);

  if (u.isPlayer) {
    const ringR = u.radius + 7;
    const accent = u.era === 'future' ? 0x62f2ff : 0xf0c96e;
    g.lineStyle(2, accent, 0.72);
    g.beginPath();
    g.arc(u.x, u.y, ringR, u.facing - 0.95, u.facing + 0.95);
    g.strokePath();
    g.lineStyle(1.4, accent, 0.36);
    g.beginPath();
    g.arc(u.x, u.y, ringR, u.facing + 1.45, u.facing + Math.PI * 2 - 1.45);
    g.strokePath();
  } else if (u.team === 'ally') {
    g.lineStyle(1.6, 0x72df96, 0.45);
    g.strokeCircle(u.x, u.y, u.radius + 4);
  } else if (u.hvt) {
    const pulse = 0.5 + 0.5 * Math.sin(u.timeMs * 0.008);
    g.lineStyle(1.8, 0xf5d47a, 0.48 + pulse * 0.35);
    g.strokeCircle(u.x, u.y, u.radius + 5);
  }

  // Animated striding boots beneath sprite
  const scale = u.role === 'heavy' || u.role === 'shield_heavy' ? 1.18 : u.isPlayer ? 1.05 : 0.98;
  const stride = Math.sin(u.walkPhase) * 6.5 * u.walkIntensity;
  const drawBoot = (lx: number, ly: number) => {
    g.fillStyle(p.boot, bodyAlpha);
    g.beginPath();
    const pts: readonly [number, number][] = [
      [lx - 4.2, ly - 2.6],
      [lx + 4.8, ly - 2.2],
      [lx + 5.2, ly + 2.2],
      [lx - 4.2, ly + 2.6],
    ];
    pts.forEach(([px, py], i) => {
      const wx = u.x + px * cos - py * sin;
      const wy = u.y + px * sin + py * cos;
      if (i === 0) g.moveTo(wx, wy);
      else g.lineTo(wx, wy);
    });
    g.closePath();
    g.fillPath();
  };
  drawBoot(stride, -6.2 * scale);
  drawBoot(-stride, 6.2 * scale);
}

export function drawSoldierOverlay(g: Phaser.GameObjects.Graphics, u: SoldierRenderInput): void {
  const hover = u.role === 'drone' ? Math.sin(u.timeMs * 0.012 + u.x * 0.1) * 2.5 : 0;
  const uy = u.y + hover;

  if (u.shieldRatio && u.shieldRatio > 0) {
    const pulse = 0.5 + 0.5 * Math.sin(u.timeMs * 0.01);
    g.lineStyle(2.6, 0x62f2ff, 0.42 + 0.25 * u.shieldRatio + pulse * 0.14);
    g.strokeCircle(u.x, uy, u.radius + 7);
  }
  if (u.burning) {
    const pulse = 0.5 + 0.5 * Math.sin(u.timeMs * 0.025);
    g.lineStyle(3, 0xff7b29, 0.55 + pulse * 0.35);
    g.strokeCircle(u.x, uy, u.radius + 4 + pulse * 2);
  }
  if (u.stunned) {
    const spin = u.timeMs * 0.008;
    const sr = u.radius + 8;
    g.lineStyle(2, 0xfff3a1, 0.85);
    g.strokeCircle(u.x, uy, sr);
    g.fillStyle(0xfff8c8, 1);
    g.fillCircle(u.x + Math.cos(spin) * sr, uy + Math.sin(spin) * sr, 3);
    g.fillCircle(u.x + Math.cos(spin + Math.PI) * sr, uy + Math.sin(spin + Math.PI) * sr, 3);
  }
  if (u.weaponId === 'railgun' && u.chargeRatio > 0) {
    const mx = u.x + Math.cos(u.facing) * 26;
    const my = uy + Math.sin(u.facing) * 26;
    g.fillStyle(0x62f2ff, 0.35 + 0.5 * u.chargeRatio);
    g.fillCircle(mx, my, 3 + u.chargeRatio * 5);
  }
  if (u.hvt) {
    const hy = uy - u.radius - (u.showHpBar ? 20 : 12);
    g.fillStyle(0xf5d47a, 0.98);
    g.lineStyle(1, 0x1a160c, 0.9);
    g.fillTriangle(u.x, hy - 5, u.x + 5, hy, u.x - 5, hy);
    g.fillTriangle(u.x, hy + 5, u.x + 5, hy, u.x - 5, hy);
  }
  if (u.showHpBar) {
    const bw = u.isPlayer ? 36 : u.role === 'heavy' || u.role === 'shield_heavy' ? 38 : 30;
    const bh = 4.5;
    const bx = u.x - bw / 2;
    const by = uy - u.radius - 13;
    g.fillStyle(0x0c100c, 0.88);
    g.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    g.fillStyle(u.team === 'ally' ? 0x72df96 : 0xff6255, 1);
    g.fillRect(bx, by, bw * Math.max(0, Math.min(1, u.hpRatio)), bh);
    g.lineStyle(1, 0x3b4538, 0.85);
    g.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
    if (u.shieldRatio && u.shieldRatio > 0) {
      const sy = by - 5;
      g.fillStyle(0x09161c, 0.88);
      g.fillRect(bx - 1, sy - 1, bw + 2, 4);
      g.fillStyle(0x62f2ff, 1);
      g.fillRect(bx, sy, bw * Math.max(0, Math.min(1, u.shieldRatio)), 2.5);
    }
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
  const rect = (x1: number, y1: number, x2: number, y2: number, fill: number, stroke = true) => {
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
    if (stroke) {
      g.lineStyle(1, OUTLINE, 0.88);
      g.strokePath();
    }
  };

  const wood = 0x8a5b32;
  const woodDark = 0x613e20;
  const steel = 0x2d3338;
  const gunmetal = 0x4b545c;
  const highlight = 0x9aa6b0;
  const tan = 0x9e8c66;
  const alloy = 0xd2dfe8;

  switch (u.weaponId) {
    case 'rifle':
      rect(-3.5, -1.9, 13, 1.9, wood);
      rect(6, -2.1, 14.5, 2.1, steel);
      rect(14.5, -1.1, 30, 1.1, steel);
      rect(15, -0.45, 29, 0.15, highlight, false);
      break;
    case 'smg':
      rect(0, -1.9, 13.5, 1.9, steel);
      rect(8, -4.6, 11.8, 4.6, gunmetal);
      rect(13.5, -1.2, 22, 1.2, gunmetal);
      rect(14, -0.5, 21.2, 0.1, highlight, false);
      break;
    case 'mg42':
      rect(-4.5, -2.2, 11.5, 2.2, wood);
      rect(6, -2.8, 29, 2.8, steel);
      rect(14, -2.0, 27, 2.0, gunmetal); // cooling shroud
      rect(11, -5.8, 16.5, -2.8, 0xd4a644); // brass ammo belt
      rect(22.5, -5.2, 24, 5.2, gunmetal); // bipod
      rect(15, -0.5, 28, 0.2, highlight, false);
      break;
    case 'shotgun':
      rect(-3.5, -2.0, 11.5, 2.0, wood);
      rect(10.5, -2.5, 18.5, 2.5, woodDark); // pump forend
      rect(18.5, -1.7, 26, 1.7, steel);
      rect(19, -0.6, 25.2, 0.15, highlight, false);
      break;
    case 'sniper':
      rect(-4.5, -1.9, 12.5, 1.9, wood);
      rect(6, -2.2, 16.5, 2.2, gunmetal);
      rect(16.5, -1.05, 35, 1.05, steel);
      rect(17, -0.45, 34, 0.15, highlight, false);
      rect(8, -3.7, 17, -1.5, 0x1a1e22); // scope body
      rect(16.4, -3.5, 17.3, -1.7, 0x7be3f6, false); // lens glint
      break;
    case 'flamethrower': {
      rect(2, -2.3, 20.5, 2.3, gunmetal);
      rect(6, -3.8, 13, -2.2, 0xd95b2b); // fuel hose line
      rect(20.5, -1.9, 27, 1.9, 0x8f4324);
      const flamePulse = 0.75 + 0.25 * Math.sin(u.timeMs * 0.03);
      g.fillStyle(0xff8e2b, 0.9 * flamePulse);
      g.fillCircle(tx(ox + 28.8 * s, oy), ty(ox + 28.8 * s, oy), 2.8 * flamePulse);
      g.fillStyle(0xfff09c, 0.95);
      g.fillCircle(tx(ox + 28.8 * s, oy), ty(ox + 28.8 * s, oy), 1.3);
      break;
    }
    case 'bazooka':
      rect(-15.5, -3.2, 24.5, 3.2, 0x4b5c3d);
      rect(-18.5, -4.6, -14.2, 4.6, 0x2f3a26); // rear venturi flare
      rect(23.5, -3.7, 27.5, 3.7, 0xe0553e); // warhead cap
      rect(-12, -0.8, 22, 0.8, 0x6f825e, false);
      break;
    case 'assault_rifle':
      rect(-2.5, -1.85, 15.5, 1.85, steel);
      rect(9.5, -3.4, 13.5, 1.3, tan); // angled mag
      rect(15.5, -1.25, 27, 1.25, steel);
      rect(16, -0.5, 26, 0.15, highlight, false);
      g.fillStyle(0xff4a3a, 0.95);
      g.fillCircle(tx(ox + 10.5 * s, oy), ty(ox + 10.5 * s, oy), 1.4); // red-dot optic
      break;
    case 'dmr':
      rect(-3.5, -1.9, 15.5, 1.9, tan);
      rect(15.5, -1.15, 32, 1.15, steel);
      rect(16, -0.45, 31, 0.15, highlight, false);
      rect(8, -3.6, 16.5, -1.5, 0x222628);
      rect(16, -3.4, 16.8, -1.7, 0x7be3f6, false);
      break;
    case 'grenade_launcher':
      rect(0, -2.1, 11.5, 2.1, steel);
      rect(9.2, -5.0, 17.5, 5.0, gunmetal); // revolving drum
      rect(10.5, -3.8, 16.2, 3.8, 0xb89c4e, false); // brass drum rounds hint
      rect(17.5, -2.4, 25.5, 2.4, steel);
      break;
    case 'plasma_rifle':
      rect(-2.5, -2.4, 18.5, 2.4, alloy);
      rect(18.5, -1.9, 28, 1.9, 0x3b4d5c);
      rect(9, -1.15, 23, 1.15, 0x62f2ff, false);
      rect(22, -0.5, 27, 0.5, 0xd9ffff, false);
      break;
    case 'arc_cannon': {
      rect(-1.5, -2.9, 16.5, 2.9, 0x364a5c);
      rect(16.5, -3.3, 28, -1.4, 0x92f7ff);
      rect(16.5, 1.4, 28, 3.3, 0x92f7ff);
      const sparkAlpha = 0.45 + 0.5 * Math.abs(Math.sin(u.timeMs * 0.025));
      g.lineStyle(1.6, 0xcfffff, sparkAlpha);
      g.lineBetween(
        tx(ox + 26.5 * s, oy - 1.5 * s),
        ty(ox + 26.5 * s, oy - 1.5 * s),
        tx(ox + 26.5 * s, oy + 1.5 * s),
        ty(ox + 26.5 * s, oy + 1.5 * s),
      );
      break;
    }
    case 'smart_launcher':
      rect(-10.5, -5.0, 22.5, 5.0, 0x453a54);
      rect(20.5, -4.4, 24.5, 4.4, 0xff7ef5);
      // 3 missile ports
      g.fillStyle(0x1e1629, 1);
      g.fillCircle(tx(ox + 22.5 * s, oy - 2.6 * s), ty(ox + 22.5 * s, oy - 2.6 * s), 1.0);
      g.fillCircle(tx(ox + 22.5 * s, oy), ty(ox + 22.5 * s, oy), 1.0);
      g.fillCircle(tx(ox + 22.5 * s, oy + 2.6 * s), ty(ox + 22.5 * s, oy + 2.6 * s), 1.0);
      break;
    case 'railgun': {
      rect(-5.5, -3.1, 14.5, 3.1, 0x364352);
      rect(12, -3.2, 34, -1.3, 0xa8bccd);
      rect(12, 1.3, 34, 3.2, 0xa8bccd);
      const glow = 0.45 + 0.55 * u.chargeRatio;
      g.lineStyle(1.8 + u.chargeRatio * 2, 0x62f2ff, glow);
      g.lineBetween(
        tx(ox + 12 * s, oy),
        ty(ox + 12 * s, oy),
        tx(ox + 34 * s, oy),
        ty(ox + 34 * s, oy),
      );
      break;
    }
    case 'silenced_pistol':
      rect(6, -1.6, 13.5, 1.6, steel);
      rect(13.5, -1.5, 24, 1.5, 0x222624);
      g.lineStyle(1, 0x6d787f, 0.85);
      g.lineBetween(
        tx(ox + 17 * s, oy - 1.5 * s),
        ty(ox + 17 * s, oy - 1.5 * s),
        tx(ox + 17 * s, oy + 1.5 * s),
        ty(ox + 17 * s, oy + 1.5 * s),
      );
      g.lineBetween(
        tx(ox + 21 * s, oy - 1.5 * s),
        ty(ox + 21 * s, oy - 1.5 * s),
        tx(ox + 21 * s, oy + 1.5 * s),
        ty(ox + 21 * s, oy + 1.5 * s),
      );
      break;
    case 'silenced_smg':
      rect(0, -1.9, 13.5, 1.9, steel);
      rect(13.5, -1.65, 27, 1.65, 0x222624);
      rect(7, -3.9, 10.5, -1.8, gunmetal);
      g.lineStyle(1, 0x6d787f, 0.85);
      g.lineBetween(
        tx(ox + 18 * s, oy - 1.65 * s),
        ty(ox + 18 * s, oy - 1.65 * s),
        tx(ox + 18 * s, oy + 1.65 * s),
        ty(ox + 18 * s, oy + 1.65 * s),
      );
      g.lineBetween(
        tx(ox + 23 * s, oy - 1.65 * s),
        ty(ox + 23 * s, oy - 1.65 * s),
        tx(ox + 23 * s, oy + 1.65 * s),
        ty(ox + 23 * s, oy + 1.65 * s),
      );
      break;
  }
}
