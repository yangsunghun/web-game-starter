export type EraId = 'ww2' | 'modern' | 'future';
export type WeaponId =
  | 'rifle'
  | 'smg'
  | 'mg42'
  | 'shotgun'
  | 'sniper'
  | 'flamethrower'
  | 'bazooka'
  | 'assault_rifle'
  | 'dmr'
  | 'grenade_launcher'
  | 'plasma_rifle'
  | 'arc_cannon'
  | 'smart_launcher'
  | 'railgun'
  | 'silenced_pistol'
  | 'silenced_smg';
export type ThrowableId = 'frag' | 'flashbang' | 'emp';
export type FireMode = 'semi' | 'auto' | 'stream' | 'charge';
export type ProjectileKind =
  'bullet' | 'pellet' | 'flame' | 'rocket' | 'rail' | 'arc_grenade' | 'arc' | 'homing';

export type WeaponSpec = {
  id: WeaponId;
  slot: number;
  name: string;
  shortName: string;
  era: EraId;
  category: string;
  description: string;
  fireMode: FireMode;
  projectileKind: ProjectileKind;
  damage: number;
  fireIntervalMs: number;
  magSize: number;
  reloadMs: number;
  projectileSpeed: number;
  range: number;
  spreadDeg: number;
  bloomPerShotDeg: number;
  maxBloomDeg: number;
  bloomDecayPerSec: number;
  pellets: number;
  pierceCount: number;
  coverDamageMultiplier: number;
  ignoresCover?: boolean;
  piercesCover?: boolean;
  blastRadius?: number;
  burnDps?: number;
  burnDurationMs?: number;
  chargeMs?: number;
  minChargeRatio?: number;
  useHeat?: boolean;
  heatPerShot?: number;
  maxHeat?: number;
  coolRatePerSec?: number;
  overheatLockMs?: number;
  heatBonusThreshold?: number;
  heatBonusMultiplier?: number;
  chainCount?: number;
  chainRange?: number;
  homingTurnRate?: number;
  knockback: number;
  recoilKick: number;
  color: number;
  barrelLength: number;
  suppressed?: boolean;
  noiseRadius?: number;
};

export const WEAPONS: readonly WeaponSpec[] = [
  {
    id: 'rifle',
    slot: 1,
    name: 'Kar98k',
    shortName: 'Kar98k',
    era: 'ww2',
    category: '소총',
    description: '높은 단발 피해와 관통력을 가진 정밀 소총.',
    fireMode: 'semi',
    projectileKind: 'bullet',
    damage: 58,
    fireIntervalMs: 420,
    magSize: 5,
    reloadMs: 1350,
    projectileSpeed: 620,
    range: 920,
    spreadDeg: 1.4,
    bloomPerShotDeg: 1.2,
    maxBloomDeg: 4.5,
    bloomDecayPerSec: 6,
    pellets: 1,
    pierceCount: 2,
    coverDamageMultiplier: 1.15,
    knockback: 95,
    recoilKick: 4.5,
    color: 0xffd17a,
    barrelLength: 26,
  },
  {
    id: 'smg',
    slot: 2,
    name: 'MP40',
    shortName: 'MP40',
    era: 'ww2',
    category: 'SMG',
    description: '빠른 연사와 높은 기동성으로 근중거리를 제압합니다.',
    fireMode: 'auto',
    projectileKind: 'bullet',
    damage: 16,
    fireIntervalMs: 92,
    magSize: 32,
    reloadMs: 1250,
    projectileSpeed: 500,
    range: 590,
    spreadDeg: 3.4,
    bloomPerShotDeg: 0.75,
    maxBloomDeg: 9.5,
    bloomDecayPerSec: 12,
    pellets: 1,
    pierceCount: 0,
    coverDamageMultiplier: 0.85,
    knockback: 38,
    recoilKick: 1.8,
    color: 0xf6b26b,
    barrelLength: 20,
  },
  {
    id: 'shotgun',
    slot: 3,
    name: 'M1897 Trench',
    shortName: 'M1897',
    era: 'ww2',
    category: '샷건',
    description: '7발 산탄과 강한 넉백으로 근접 적을 밀어냅니다.',
    fireMode: 'semi',
    projectileKind: 'pellet',
    damage: 15,
    fireIntervalMs: 560,
    magSize: 6,
    reloadMs: 1550,
    projectileSpeed: 460,
    range: 310,
    spreadDeg: 18,
    bloomPerShotDeg: 2.2,
    maxBloomDeg: 6.5,
    bloomDecayPerSec: 8,
    pellets: 7,
    pierceCount: 0,
    coverDamageMultiplier: 1.25,
    knockback: 180,
    recoilKick: 6.5,
    color: 0xffe49c,
    barrelLength: 22,
  },
  {
    id: 'flamethrower',
    slot: 4,
    name: 'M2 Flamethrower',
    shortName: 'M2',
    era: 'ww2',
    category: '특수',
    description: '모래주머니를 넘어 지속 화염과 화상 피해를 입힙니다.',
    fireMode: 'stream',
    projectileKind: 'flame',
    damage: 7,
    fireIntervalMs: 55,
    magSize: 80,
    reloadMs: 1800,
    projectileSpeed: 250,
    range: 245,
    spreadDeg: 11,
    bloomPerShotDeg: 0,
    maxBloomDeg: 0,
    bloomDecayPerSec: 0,
    pellets: 1,
    pierceCount: 99,
    coverDamageMultiplier: 0.45,
    ignoresCover: true,
    burnDps: 14,
    burnDurationMs: 2600,
    knockback: 16,
    recoilKick: 0.6,
    color: 0xff7b29,
    barrelLength: 23,
  },
  {
    id: 'bazooka',
    slot: 5,
    name: 'M1A1 Bazooka',
    shortName: 'M1A1',
    era: 'ww2',
    category: '대전차',
    description: '느린 로켓이지만 넓은 폭발로 엄폐물과 밀집 적을 파괴합니다.',
    fireMode: 'semi',
    projectileKind: 'rocket',
    damage: 95,
    fireIntervalMs: 700,
    magSize: 1,
    reloadMs: 1750,
    projectileSpeed: 275,
    range: 860,
    spreadDeg: 1.8,
    bloomPerShotDeg: 0,
    maxBloomDeg: 0,
    bloomDecayPerSec: 0,
    pellets: 1,
    pierceCount: 0,
    coverDamageMultiplier: 3.0,
    blastRadius: 118,
    knockback: 260,
    recoilKick: 9.5,
    color: 0xff6b57,
    barrelLength: 28,
  },
  {
    id: 'railgun',
    slot: 6,
    name: 'M99 Gauss Rail',
    shortName: 'M99 Gauss',
    era: 'future',
    category: '관통/SF',
    description: '차징 후 모든 적과 엄폐물을 꿰뚫는 즉발 빔. 과열을 관리하세요.',
    fireMode: 'charge',
    projectileKind: 'rail',
    damage: 135,
    fireIntervalMs: 320,
    magSize: 999,
    reloadMs: 0,
    projectileSpeed: 0,
    range: 1300,
    spreadDeg: 0,
    bloomPerShotDeg: 0,
    maxBloomDeg: 0,
    bloomDecayPerSec: 0,
    pellets: 1,
    pierceCount: 99,
    coverDamageMultiplier: 1.8,
    piercesCover: true,
    chargeMs: 650,
    minChargeRatio: 0.55,
    useHeat: true,
    heatPerShot: 42,
    maxHeat: 100,
    coolRatePerSec: 26,
    overheatLockMs: 2000,
    knockback: 140,
    recoilKick: 7.5,
    color: 0x62f2ff,
    barrelLength: 29,
  },
  {
    id: 'mg42',
    slot: 7,
    name: 'MG42',
    shortName: 'MG42',
    era: 'ww2',
    category: '기관총',
    description: '75발 탄띠의 압도적인 연사력으로 적의 돌격을 저지합니다.',
    fireMode: 'auto',
    projectileKind: 'bullet',
    damage: 14,
    fireIntervalMs: 62,
    magSize: 75,
    reloadMs: 2450,
    projectileSpeed: 540,
    range: 680,
    spreadDeg: 3.8,
    bloomPerShotDeg: 0.55,
    maxBloomDeg: 11,
    bloomDecayPerSec: 11,
    pellets: 1,
    pierceCount: 0,
    coverDamageMultiplier: 1.15,
    knockback: 32,
    recoilKick: 2.1,
    color: 0xffc66d,
    barrelLength: 27,
  },
  {
    id: 'sniper',
    slot: 8,
    name: 'M1903A4 Springfield',
    shortName: 'M1903A4',
    era: 'ww2',
    category: '저격',
    description: '초고속 관통탄으로 원거리 표적 여러 명을 한 번에 제압합니다.',
    fireMode: 'semi',
    projectileKind: 'bullet',
    damage: 115,
    fireIntervalMs: 880,
    magSize: 4,
    reloadMs: 1700,
    projectileSpeed: 780,
    range: 1220,
    spreadDeg: 0.3,
    bloomPerShotDeg: 1.0,
    maxBloomDeg: 3.0,
    bloomDecayPerSec: 5,
    pellets: 1,
    pierceCount: 3,
    coverDamageMultiplier: 1.35,
    knockback: 145,
    recoilKick: 6.2,
    color: 0xfff0a8,
    barrelLength: 31,
  },
  {
    id: 'assault_rifle',
    slot: 9,
    name: 'M4A1 SOPMOD',
    shortName: 'M4A1',
    era: 'modern',
    category: 'AR',
    description: '연사력과 정확도의 균형이 뛰어난 현대전 주력 소총.',
    fireMode: 'auto',
    projectileKind: 'bullet',
    damage: 24,
    fireIntervalMs: 115,
    magSize: 30,
    reloadMs: 1300,
    projectileSpeed: 560,
    range: 720,
    spreadDeg: 2.2,
    bloomPerShotDeg: 0.65,
    maxBloomDeg: 6.5,
    bloomDecayPerSec: 10,
    pellets: 1,
    pierceCount: 0,
    coverDamageMultiplier: 1.0,
    knockback: 45,
    recoilKick: 2.4,
    color: 0xffd782,
    barrelLength: 24,
  },
  {
    id: 'dmr',
    slot: 10,
    name: 'Mk14 EBR',
    shortName: 'Mk14',
    era: 'modern',
    category: '저격',
    description: '빠른 반자동 정밀 사격과 1명 관통 능력을 갖춘 전술 소총.',
    fireMode: 'semi',
    projectileKind: 'bullet',
    damage: 64,
    fireIntervalMs: 260,
    magSize: 12,
    reloadMs: 1500,
    projectileSpeed: 700,
    range: 980,
    spreadDeg: 0.9,
    bloomPerShotDeg: 0.85,
    maxBloomDeg: 3.5,
    bloomDecayPerSec: 7.5,
    pellets: 1,
    pierceCount: 1,
    coverDamageMultiplier: 1.2,
    knockback: 92,
    recoilKick: 4.0,
    color: 0xfbe5a2,
    barrelLength: 29,
  },
  {
    id: 'grenade_launcher',
    slot: 11,
    name: 'Milkor MGL-140',
    shortName: 'MGL-140',
    era: 'modern',
    category: '폭발',
    description: '포물선 곡사 유탄으로 엄폐물 뒤의 적을 직접 타격합니다.',
    fireMode: 'semi',
    projectileKind: 'arc_grenade',
    damage: 88,
    fireIntervalMs: 640,
    magSize: 6,
    reloadMs: 2100,
    projectileSpeed: 310,
    range: 560,
    spreadDeg: 2.2,
    bloomPerShotDeg: 0.6,
    maxBloomDeg: 4,
    bloomDecayPerSec: 6,
    pellets: 1,
    pierceCount: 0,
    coverDamageMultiplier: 2.6,
    ignoresCover: true,
    blastRadius: 108,
    knockback: 220,
    recoilKick: 7.2,
    color: 0xffa452,
    barrelLength: 25,
  },
  {
    id: 'plasma_rifle',
    slot: 12,
    name: 'XM-88 Pulse',
    shortName: 'XM-88',
    era: 'future',
    category: 'AR/SF',
    description: '탄창 대신 열기를 관리하며 고열(55%+)에서 1.35배 과열 피해를 줍니다.',
    fireMode: 'auto',
    projectileKind: 'bullet',
    damage: 22,
    fireIntervalMs: 105,
    magSize: 999,
    reloadMs: 0,
    projectileSpeed: 520,
    range: 680,
    spreadDeg: 2.6,
    bloomPerShotDeg: 0.4,
    maxBloomDeg: 4.8,
    bloomDecayPerSec: 9,
    pellets: 1,
    pierceCount: 0,
    coverDamageMultiplier: 1.25,
    useHeat: true,
    heatPerShot: 10,
    maxHeat: 100,
    coolRatePerSec: 26,
    overheatLockMs: 1800,
    heatBonusThreshold: 0.55,
    heatBonusMultiplier: 1.35,
    knockback: 42,
    recoilKick: 2.0,
    color: 0x62f2ff,
    barrelLength: 25,
  },
  {
    id: 'arc_cannon',
    slot: 13,
    name: 'T-40 Tesla Arc',
    shortName: 'T-40',
    era: 'future',
    category: '특수/SF',
    description: '주변 적 최대 3명에게 연쇄 전격을 튀기는 근미래 에너지 무기.',
    fireMode: 'semi',
    projectileKind: 'arc',
    damage: 42,
    fireIntervalMs: 440,
    magSize: 999,
    reloadMs: 0,
    projectileSpeed: 0,
    range: 540,
    spreadDeg: 0,
    bloomPerShotDeg: 0,
    maxBloomDeg: 0,
    bloomDecayPerSec: 0,
    pellets: 1,
    pierceCount: 0,
    coverDamageMultiplier: 1.0,
    useHeat: true,
    heatPerShot: 18,
    maxHeat: 100,
    coolRatePerSec: 26,
    overheatLockMs: 1800,
    chainCount: 3,
    chainRange: 175,
    knockback: 60,
    recoilKick: 3.4,
    color: 0x92f7ff,
    barrelLength: 24,
  },
  {
    id: 'smart_launcher',
    slot: 14,
    name: 'FGM-90 Hydra',
    shortName: 'FGM-90',
    era: 'future',
    category: '폭발/SF',
    description: '가장 가까운 적을 추적하는 소형 유도 미사일 3발을 일제 발사합니다.',
    fireMode: 'semi',
    projectileKind: 'homing',
    damage: 38,
    fireIntervalMs: 920,
    magSize: 4,
    reloadMs: 1950,
    projectileSpeed: 265,
    range: 780,
    spreadDeg: 26,
    bloomPerShotDeg: 0,
    maxBloomDeg: 0,
    bloomDecayPerSec: 0,
    pellets: 3,
    pierceCount: 0,
    coverDamageMultiplier: 1.8,
    blastRadius: 62,
    homingTurnRate: 4.8,
    knockback: 110,
    recoilKick: 5.5,
    color: 0xff7ef5,
    barrelLength: 27,
  },
  {
    id: 'silenced_pistol',
    slot: 15,
    name: 'Welrod Mk.II',
    shortName: 'Welrod',
    era: 'ww2',
    category: '은밀',
    description: '극소 소음으로 암살 시 2배 기습 피해를 입힙니다.',
    fireMode: 'semi',
    projectileKind: 'bullet',
    damage: 38,
    fireIntervalMs: 260,
    magSize: 10,
    reloadMs: 1050,
    projectileSpeed: 580,
    range: 520,
    spreadDeg: 0.8,
    bloomPerShotDeg: 0.7,
    maxBloomDeg: 3.0,
    bloomDecayPerSec: 9,
    pellets: 1,
    pierceCount: 0,
    coverDamageMultiplier: 0.8,
    knockback: 45,
    recoilKick: 2.0,
    color: 0xd9e8c8,
    barrelLength: 17,
    suppressed: true,
    noiseRadius: 95,
  },
  {
    id: 'silenced_smg',
    slot: 16,
    name: 'HK MP5SD',
    shortName: 'MP5SD',
    era: 'modern',
    category: '은밀',
    description: '소음기가 장착된 근접 침투용 연사 기관단총.',
    fireMode: 'auto',
    projectileKind: 'bullet',
    damage: 20,
    fireIntervalMs: 95,
    magSize: 24,
    reloadMs: 1200,
    projectileSpeed: 530,
    range: 490,
    spreadDeg: 2.0,
    bloomPerShotDeg: 0.55,
    maxBloomDeg: 5.5,
    bloomDecayPerSec: 11,
    pellets: 1,
    pierceCount: 0,
    coverDamageMultiplier: 0.75,
    knockback: 32,
    recoilKick: 1.5,
    color: 0xc9e0d4,
    barrelLength: 21,
    suppressed: true,
    noiseRadius: 125,
  },
];

const DEFAULT_NOISE_RADIUS: Record<WeaponId, number> = {
  silenced_pistol: 95,
  silenced_smg: 125,
  flamethrower: 260,
  smg: 440,
  assault_rifle: 480,
  plasma_rifle: 460,
  arc_cannon: 490,
  rifle: 540,
  dmr: 520,
  smart_launcher: 560,
  shotgun: 600,
  mg42: 620,
  grenade_launcher: 620,
  sniper: 650,
  bazooka: 660,
  railgun: 660,
};

export function getWeaponNoiseRadius(weapon: WeaponSpec): number {
  return weapon.noiseRadius ?? DEFAULT_NOISE_RADIUS[weapon.id] ?? 500;
}

export const STEALTH_KITS: Record<EraId, { weapons: readonly WeaponId[]; throwable: ThrowableId }> =
  {
    ww2: { weapons: ['silenced_pistol', 'sniper'], throwable: 'frag' },
    modern: { weapons: ['silenced_pistol', 'silenced_smg'], throwable: 'flashbang' },
    future: { weapons: ['silenced_pistol', 'railgun'], throwable: 'emp' },
  };

export const MELEE_SPEC = {
  range: 56,
  damage: 145,
  cooldownMs: 480,
  noiseRadius: 55,
} as const;

export type ThrowableSpec = {
  id: ThrowableId;
  name: string;
  shortName: string;
  era: EraId;
  description: string;
  startCount: number;
  maxCount: number;
  fuseMs: number;
  throwSpeed: number;
  drag: number;
  blastRadius: number;
  maxDamage: number;
  coverDamageMultiplier: number;
  knockback: number;
  cooldownMs: number;
  stunMs: number;
  emp: boolean;
  color: number;
};

export const THROWABLES: readonly ThrowableSpec[] = [
  {
    id: 'frag',
    name: 'Mk.2 Frag',
    shortName: 'Mk.2',
    era: 'ww2',
    description: '엄폐물 뒤 적과 드럼통을 폭파하는 표준 세열 수류탄.',
    startCount: 4,
    maxCount: 6,
    fuseMs: 1100,
    throwSpeed: 320,
    drag: 2.3,
    blastRadius: 125,
    maxDamage: 115,
    coverDamageMultiplier: 2.8,
    knockback: 280,
    cooldownMs: 550,
    stunMs: 0,
    emp: false,
    color: 0xff7b29,
  },
  {
    id: 'flashbang',
    name: 'M84 Stun',
    shortName: 'M84',
    era: 'modern',
    description: '넓은 범위의 적을 3초간 기절시켜 안전하게 돌파합니다.',
    startCount: 4,
    maxCount: 6,
    fuseMs: 850,
    throwSpeed: 340,
    drag: 2.2,
    blastRadius: 195,
    maxDamage: 18,
    coverDamageMultiplier: 0.2,
    knockback: 90,
    cooldownMs: 520,
    stunMs: 3000,
    emp: false,
    color: 0xfff8b8,
  },
  {
    id: 'emp',
    name: 'E-12 EMP',
    shortName: 'E-12 EMP',
    era: 'future',
    description: '에너지 배리어를 즉시 해제하고 적을 2.4초간 마비시킵니다.',
    startCount: 4,
    maxCount: 6,
    fuseMs: 900,
    throwSpeed: 335,
    drag: 2.2,
    blastRadius: 215,
    maxDamage: 45,
    coverDamageMultiplier: 1.0,
    knockback: 110,
    cooldownMs: 540,
    stunMs: 2400,
    emp: true,
    color: 0x62f2ff,
  },
];

export function getThrowableById(id: ThrowableId): ThrowableSpec {
  const found = THROWABLES.find((t) => t.id === id);
  if (!found) throw new Error(`알 수 없는 투척 무기 ID: ${id}`);
  return found;
}

export const GRENADE_SPEC = {
  startCount: 4,
  maxCount: 6,
  fuseMs: 1100,
  throwSpeed: 320,
  drag: 2.3,
  blastRadius: 125,
  maxDamage: 115,
  coverDamageMultiplier: 2.8,
  knockback: 280,
  cooldownMs: 550,
} as const;

export function getWeaponById(id: WeaponId): WeaponSpec {
  const found = WEAPONS.find((weapon) => weapon.id === id);
  if (!found) throw new Error(`알 수 없는 무기 ID: ${id}`);
  return found;
}
