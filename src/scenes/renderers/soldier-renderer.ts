import type Phaser from 'phaser';
import type { UnitRole } from '../../core/ai/squad-ai';
import type { BattleTheater } from '../../data/maps';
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
  theater?: BattleTheater;
  hvt?: boolean;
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
  mantle: number;
  accent?: number;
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
      mantle: 0xffffff,
    };
  }

  const theater = u.theater;

  // ==================== ALLY PALETTES BY THEATER ====================
  if (u.team === 'ally') {
    if (theater === 'beach') {
      // Normandy US Ranger olive-drab + khaki assault vest
      return {
        uniform: u.isPlayer ? 0x55734a : 0x4b6441,
        uniformShade: 0x32462c,
        vest: 0xa69468,
        gear: 0x8f7d54,
        helmet: u.isPlayer ? 0x6f8f61 : 0x5d7850,
        helmetTrim: u.isPlayer ? 0xf5d47a : 0x3c4d35,
        visor: 0xffe49c,
        skin: 0xdcb89b,
        boot: 0x3a2b1c,
        mantle: 0x9b8c60,
      };
    }
    if (theater === 'bunker') {
      // SAS / OSS Commando dark charcoal & wool beret
      return {
        uniform: 0x313638,
        uniformShade: 0x1e2224,
        vest: 0x524c40,
        gear: 0x26292a,
        helmet: 0x1f2224,
        helmetTrim: 0xf0c96e,
        visor: 0xdde8c8,
        skin: 0xdcb89b,
        boot: 0x1a1714,
        mantle: 0x2d3330,
      };
    }
    if (theater === 'artillery') {
      // Mud-brown / olive partisan infiltrator
      return {
        uniform: 0x4f4734,
        uniformShade: 0x312c20,
        vest: 0x6b5d44,
        gear: 0x3b3326,
        helmet: 0x423b2c,
        helmetTrim: 0xf0c96e,
        visor: 0xe6e0c2,
        skin: 0xdcb89b,
        boot: 0x221a12,
        mantle: 0x47412e,
      };
    }
    if (theater === 'fortress') {
      // Dark steel-olive ranger commando
      return {
        uniform: 0x3e4d3c,
        uniformShade: 0x263024,
        vest: 0x5d5746,
        gear: 0x30362e,
        helmet: 0x384236,
        helmetTrim: 0xf5d47a,
        visor: 0xffe49c,
        skin: 0xdcb89b,
        boot: 0x1f1a15,
        mantle: 0x344032,
      };
    }
    if (theater === 'outpost') {
      // Muddy khaki heavy winter/siege defenders
      return {
        uniform: u.isPlayer ? 0x5e5742 : 0x524b3a,
        uniformShade: 0x383326,
        vest: 0x7d6546,
        gear: 0x6b563c,
        helmet: u.isPlayer ? 0x7a7054 : 0x635b45,
        helmetTrim: u.isPlayer ? 0xf0c96e : 0x423a2c,
        visor: 0xffe49c,
        skin: 0xdcb89b,
        boot: 0x2c2015,
        mantle: 0x4d4736,
      };
    }
    if (theater === 'bridge') {
      // Modern desert-tan / multicam infantry
      return {
        uniform: u.isPlayer ? 0x686e52 : 0x5a6047,
        uniformShade: 0x424732,
        vest: 0x9e8f68,
        gear: 0x7d704f,
        helmet: u.isPlayer ? 0x8f8260 : 0x73694e,
        helmetTrim: u.isPlayer ? 0xf2c96b : 0x4d4632,
        visor: 0x2a3128,
        skin: 0xd8b498,
        boot: 0x3b3124,
        mantle: 0x7d7452,
      };
    }
    if (theater === 'urban_specops') {
      // Tier-1 midnight navy/black operator with emerald quad-NVGs
      return {
        uniform: 0x262f3b,
        uniformShade: 0x171d25,
        vest: 0x394452,
        gear: 0x1e252e,
        helmet: 0x222933,
        helmetTrim: 0x66ff9e,
        visor: 0x66ff9e,
        skin: 0xd8b498,
        boot: 0x16191e,
        mantle: 0x263038,
      };
    }
    if (theater === 'crossroad') {
      // Coalition urban grey troopers with slate-blue helmets
      return {
        uniform: u.isPlayer ? 0x58636d : 0x4b555e,
        uniformShade: 0x343c44,
        vest: 0x8f8267,
        gear: 0x434a50,
        helmet: u.isPlayer ? 0x4e6c88 : 0x425b73,
        helmetTrim: u.isPlayer ? 0xf2c96b : 0x324557,
        visor: 0x7be3f6,
        skin: 0xd8b498,
        boot: 0x232527,
        mantle: 0x47525c,
      };
    }
    if (theater === 'lab') {
      // Obsidian carbon recon suit with cyan-emerald optics
      return {
        uniform: 0x222c34,
        uniformShade: 0x141b20,
        vest: 0x344652,
        gear: 0x19232b,
        helmet: 0x263440,
        helmetTrim: 0x4ff5d4,
        visor: 0x62f2c8,
        skin: 0xd8b498,
        boot: 0x12181d,
        mantle: 0x1d2830,
      };
    }
    if (theater === 'reactor') {
      // Hazmat-amber & titanium-blue exo-troopers
      return {
        uniform: u.isPlayer ? 0x3c5f78 : 0x325066,
        uniformShade: 0x213645,
        vest: 0xe0b24a,
        gear: 0x293b47,
        helmet: u.isPlayer ? 0x6592ad : 0x4f7891,
        helmetTrim: 0xffc857,
        visor: 0x8ef7ff,
        skin: 0xd8b498,
        boot: 0x1a242b,
        mantle: 0x304959,
      };
    }
    if (theater === 'omega') {
      // Cobalt-silver Vanguard Orbital Marines
      return {
        uniform: u.isPlayer ? 0x406a8a : 0x355873,
        uniformShade: 0x223a4d,
        vest: 0x7ea6be,
        gear: 0x263b4d,
        helmet: u.isPlayer ? 0x9ad8eb : 0x74b3c7,
        helmetTrim: 0x62f2ff,
        visor: 0xc2fbff,
        skin: 0xd8b498,
        boot: 0x17222b,
        mantle: 0x314e63,
      };
    }

    // Fallback era palettes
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
        mantle: 0x2d4854,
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
        mantle: 0x4a523c,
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
      mantle: 0x414a3b,
    };
  }

  // ==================== ENEMY PALETTES BY THEATER ====================
  if (theater === 'beach') {
    // Coastal Wehrmacht field-grey
    return {
      uniform: u.role === 'heavy' ? 0x4d544f : 0x575d58,
      uniformShade: 0x333834,
      vest: u.role === 'heavy' ? 0x6b3f37 : 0x3c403c,
      gear: 0x44423a,
      helmet: u.role === 'heavy' ? 0x3a403d : 0x464c48,
      helmetTrim: 0xff6b57,
      visor: 0xff7060,
      skin: 0xd4b096,
      boot: 0x1e1a16,
      mantle: 0x4d5447,
    };
  }
  if (theater === 'bunker') {
    // Dark feldgrau bunker garrison + gilded HVT officer
    return {
      uniform: u.hvt ? 0x2d3230 : 0x454a45,
      uniformShade: 0x222623,
      vest: u.hvt ? 0x4d2a26 : 0x343833,
      gear: 0x2b2926,
      helmet: u.hvt ? 0x2a2e2c : 0x383d39,
      helmetTrim: u.hvt ? 0xf5d47a : 0xff6b57,
      visor: u.hvt ? 0xf5d47a : 0xff7060,
      skin: 0xd4b096,
      boot: 0x181512,
      mantle: 0x3b3f38,
      accent: u.hvt ? 0xf5d47a : undefined,
    };
  }
  if (theater === 'artillery') {
    // Soot-grey artillery crew & olive-grey Stahlhelm
    return {
      uniform: u.hvt ? 0x363b38 : 0x43484c,
      uniformShade: 0x24282b,
      vest: u.hvt ? 0x59362b : 0x363833,
      gear: 0x2e2a24,
      helmet: u.hvt ? 0x2e322e : 0x494f47,
      helmetTrim: u.hvt ? 0xf5d47a : 0xff6b57,
      visor: u.hvt ? 0xf5d47a : 0xff7060,
      skin: 0xd4b096,
      boot: 0x1c1815,
      mantle: 0x3c403c,
      accent: u.hvt ? 0xf5d47a : 0xd98238,
    };
  }
  if (theater === 'fortress') {
    // Elite charcoal-steel fortress garrison with crimson collar & gold HVTs
    return {
      uniform: u.hvt ? 0x2a2e33 : 0x363b40,
      uniformShade: 0x1c2024,
      vest: u.hvt ? 0x5c2b2e : 0x423535,
      gear: 0x26282a,
      helmet: u.hvt ? 0x23272b : 0x33383d,
      helmetTrim: u.hvt ? 0xf5d47a : 0xff5a4a,
      visor: u.hvt ? 0xf5d47a : 0xff6255,
      skin: 0xd4b096,
      boot: 0x171514,
      mantle: 0x2d3236,
      accent: u.hvt ? 0xf5d47a : 0xd94638,
    };
  }
  if (theater === 'outpost') {
    // Weathered slate-grey siege troops with crimson collar accents
    return {
      uniform: u.role === 'heavy' ? 0x4f3532 : 0x4e5256,
      uniformShade: 0x2d3033,
      vest: 0x6e332c,
      gear: 0x3c3834,
      helmet: u.role === 'heavy' ? 0x7a342c : 0x3f4347,
      helmetTrim: 0xff5a4a,
      visor: 0xff6255,
      skin: 0xd4b096,
      boot: 0x1e1916,
      mantle: 0x42474a,
      accent: 0xc94639,
    };
  }
  if (theater === 'bridge') {
    // Urban PMC charcoal-olive with red armbands
    return {
      uniform: u.role === 'heavy' ? 0x4d342f : 0x3f433c,
      uniformShade: 0x252823,
      vest: 0x524c44,
      gear: 0x2e2b27,
      helmet: u.role === 'heavy' ? 0x7d3a30 : 0x4b4840,
      helmetTrim: 0xff5a4a,
      visor: 0xff6255,
      skin: 0xd4b096,
      boot: 0x1c1916,
      mantle: 0x3d4036,
      accent: 0xd94638,
    };
  }
  if (theater === 'urban_specops') {
    // Cartel / syndicate dark jacket guards + crimson-trimmed VIP HVT
    return {
      uniform: u.hvt ? 0x382026 : 0x36393e,
      uniformShade: 0x1e2024,
      vest: u.hvt ? 0x6e2b33 : 0x4d5259,
      gear: 0x26282c,
      helmet: u.hvt ? 0x2b1d22 : 0x2a2c30,
      helmetTrim: u.hvt ? 0xf5d47a : 0xff5a4a,
      visor: u.hvt ? 0xffd24d : 0xff6255,
      skin: 0xd4b096,
      boot: 0x17181a,
      mantle: 0x303338,
      accent: u.hvt ? 0xf5d47a : undefined,
    };
  }
  if (theater === 'crossroad') {
    // Brick-rust & charcoal urban shock troops
    return {
      uniform: u.role === 'heavy' ? 0x662d26 : 0x543832,
      uniformShade: 0x30201d,
      vest: 0x383a3d,
      gear: 0x2b2826,
      helmet: u.role === 'heavy' ? 0x8f3a2e : 0x473936,
      helmetTrim: 0xff6b57,
      visor: 0xff7060,
      skin: 0xd4b096,
      boot: 0x1d1917,
      mantle: 0x453531,
    };
  }
  if (theater === 'lab') {
    // Corporate Lab Security: crisp off-white ceramic armor + crimson visor!
    return {
      uniform: u.hvt ? 0x2d323a : 0xcfd6dc,
      uniformShade: u.hvt ? 0x171b20 : 0x8b959e,
      vest: u.hvt ? 0x5c363e : 0x9aa4ad,
      gear: u.hvt ? 0x1f242b : 0x4f5861,
      helmet: u.hvt ? 0x363d47 : 0xe4e9ed,
      helmetTrim: u.hvt ? 0xf5d47a : 0xff4646,
      visor: u.hvt ? 0xf5d47a : 0xff3b3b,
      skin: 0xd8b498,
      boot: 0x23272b,
      mantle: 0xbac3ca,
      accent: u.hvt ? 0xf5d47a : undefined,
    };
  }
  if (theater === 'reactor') {
    // Industrial orange-crimson heavy enforcers
    return {
      uniform: u.role === 'heavy' ? 0x7d3a24 : 0x5c3024,
      uniformShade: 0x331b14,
      vest: 0x9e5028,
      gear: 0x2f2522,
      helmet: u.role === 'heavy' ? 0xb5542b : 0x6e3b2c,
      helmetTrim: 0xff9a38,
      visor: 0xffaa38,
      skin: 0xcfa992,
      boot: 0x1a1514,
      mantle: 0x4d2d22,
      accent: 0xff8c38,
    };
  }
  if (theater === 'omega') {
    // Obsidian-violet & magenta-crimson Omega Syndicate elites
    return {
      uniform: u.role === 'heavy' ? 0x4d2459 : 0x3b2342,
      uniformShade: 0x211226,
      vest: 0x5f3266,
      gear: 0x241729,
      helmet: u.role === 'heavy' ? 0x733275 : 0x4d2f57,
      helmetTrim: 0xff4f8b,
      visor: 0xff4f8b,
      skin: 0xcfa992,
      boot: 0x15101a,
      mantle: 0x34203b,
      accent: 0xff4f8b,
    };
  }

  // Fallback enemy palettes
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
      mantle: 0x3b2a33,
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
    mantle: 0x414a3b,
  };
}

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
      g.lineStyle(1.4, OUTLINE, 0.92);
      g.strokePath();
    }
  };

  const p = getPalette(u);
  const scale = u.role === 'heavy' ? 1.2 : u.isPlayer ? 1.05 : 0.98;

  // 1. Ground contact shadow
  g.fillStyle(0x070a06, 0.44);
  g.fillEllipse(u.x + 4, u.y + 6, u.radius * 2.15, u.radius * 1.65);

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
  if (u.role === 'heavy') {
    poly(
      [
        [-4.5 * scale, -13.6 * scale],
        [4.2 * scale, -13.8 * scale],
        [4.8 * scale, -8.8 * scale],
        [-4.5 * scale, -8.8 * scale],
      ],
      p.helmet,
    );
    poly(
      [
        [-4.5 * scale, 8.8 * scale],
        [4.8 * scale, 8.8 * scale],
        [4.2 * scale, 13.8 * scale],
        [-4.5 * scale, 13.6 * scale],
      ],
      p.helmet,
    );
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

  // 8. Detailed top-down weapon silhouette
  drawTopDownWeapon(g, u, tx, ty, wShiftX, wShiftY, scale);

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
    g.lineStyle(1.8, OUTLINE, 0.95);
    strokeCircle(-0.5, 0, headR);
    g.fillStyle(0xffffff, u.hitFlash ? 0.5 : 0.14);
    circle(-2, -1.8, headR * 0.48);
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
