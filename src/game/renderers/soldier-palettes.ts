import type { BattleTheater, EraId } from '../../domain/types';
import type { SoldierPaletteInput } from '../types';

export type Palette = {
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

type PaletteRule = Palette | ((u: SoldierPaletteInput) => Palette);

const HIT_FLASH_PALETTE: Palette = {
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

const ALLY_THEATER_PALETTES: Partial<Record<BattleTheater, PaletteRule>> = {
  beach: (u) => ({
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
  }),
  bunker: {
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
  },
  artillery: {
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
  },
  fortress: {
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
  },
  outpost: (u) => ({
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
  }),
  bridge: (u) => ({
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
  }),
  urban_specops: {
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
  },
  crossroad: (u) => ({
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
  }),
  lab: {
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
  },
  reactor: (u) => ({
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
  }),
  omega: (u) => ({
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
  }),
};

const ALLY_ERA_FALLBACKS: Record<EraId, PaletteRule> = {
  future: (u) => ({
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
  }),
  modern: (u) => ({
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
  }),
  ww2: (u) => ({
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
  }),
};

const ENEMY_THEATER_PALETTES: Partial<Record<BattleTheater, PaletteRule>> = {
  beach: (u) => ({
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
  }),
  bunker: (u) => ({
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
  }),
  artillery: (u) => ({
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
  }),
  fortress: (u) => ({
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
  }),
  outpost: (u) => ({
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
  }),
  bridge: (u) => ({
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
  }),
  urban_specops: (u) => ({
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
  }),
  crossroad: (u) => ({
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
  }),
  lab: (u) => ({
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
  }),
  reactor: (u) => ({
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
  }),
  omega: (u) => ({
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
  }),
};

const ENEMY_FUTURE_FALLBACK: PaletteRule = (u) => ({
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
});

const ENEMY_DEFAULT_FALLBACK: PaletteRule = (u) => ({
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
});

function resolveRule(rule: PaletteRule, u: SoldierPaletteInput): Palette {
  return typeof rule === 'function' ? rule(u) : rule;
}

export function getSoldierPalette(u: SoldierPaletteInput): Palette {
  if (u.hitFlash) return HIT_FLASH_PALETTE;
  if (u.team === 'ally') {
    const theaterRule = u.theater ? ALLY_THEATER_PALETTES[u.theater] : undefined;
    return resolveRule(theaterRule ?? ALLY_ERA_FALLBACKS[u.era], u);
  }
  const enemyRule = u.theater ? ENEMY_THEATER_PALETTES[u.theater] : undefined;
  return resolveRule(
    enemyRule ?? (u.era === 'future' ? ENEMY_FUTURE_FALLBACK : ENEMY_DEFAULT_FALLBACK),
    u,
  );
}
