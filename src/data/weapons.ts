export type EraId = 'ww2' | 'modern' | 'future';
export type WeaponId =
  'rifle' | 'smg' | 'mg42' | 'shotgun' | 'sniper' | 'flamethrower' | 'bazooka' | 'railgun';
export type FireMode = 'semi' | 'auto' | 'stream' | 'charge';
export type ProjectileKind = 'bullet' | 'pellet' | 'flame' | 'rocket' | 'rail';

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
  knockback: number;
  recoilKick: number;
  color: number;
  barrelLength: number;
};

export const WEAPONS: readonly WeaponSpec[] = [
  {
    id: 'rifle',
    slot: 1,
    name: '볼트액션 소총',
    shortName: '소총',
    era: 'ww2',
    category: '소총',
    description: '높은 단발 피해와 관통력을 가진 정밀 소총.',
    fireMode: 'semi',
    projectileKind: 'bullet',
    damage: 58,
    fireIntervalMs: 420,
    magSize: 5,
    reloadMs: 1350,
    projectileSpeed: 980,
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
    name: '기관단총',
    shortName: 'SMG',
    era: 'ww2',
    category: 'SMG',
    description: '빠른 연사와 높은 기동성으로 근중거리를 제압합니다.',
    fireMode: 'auto',
    projectileKind: 'bullet',
    damage: 16,
    fireIntervalMs: 92,
    magSize: 32,
    reloadMs: 1250,
    projectileSpeed: 760,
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
    name: '참호 샷건',
    shortName: '샷건',
    era: 'ww2',
    category: '샷건',
    description: '7발 산탄과 강한 넉백으로 근접 적을 밀어냅니다.',
    fireMode: 'semi',
    projectileKind: 'pellet',
    damage: 15,
    fireIntervalMs: 560,
    magSize: 6,
    reloadMs: 1550,
    projectileSpeed: 680,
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
    name: '화염방사기',
    shortName: '화염',
    era: 'ww2',
    category: '특수',
    description: '모래주머니를 넘어 지속 화염과 화상 피해를 입힙니다.',
    fireMode: 'stream',
    projectileKind: 'flame',
    damage: 7,
    fireIntervalMs: 55,
    magSize: 80,
    reloadMs: 1800,
    projectileSpeed: 340,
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
    name: '바주카',
    shortName: '바주카',
    era: 'ww2',
    category: '대전차',
    description: '느린 로켓이지만 넓은 폭발로 엄폐물과 밀집 적을 파괴합니다.',
    fireMode: 'semi',
    projectileKind: 'rocket',
    damage: 95,
    fireIntervalMs: 700,
    magSize: 1,
    reloadMs: 1750,
    projectileSpeed: 420,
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
    name: '레일건',
    shortName: '레일건',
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
    name: '경기관총 MG42',
    shortName: '기관총',
    era: 'ww2',
    category: '기관총',
    description: '75발 탄띠의 압도적인 연사력으로 적의 돌격을 저지합니다.',
    fireMode: 'auto',
    projectileKind: 'bullet',
    damage: 14,
    fireIntervalMs: 62,
    magSize: 75,
    reloadMs: 2450,
    projectileSpeed: 820,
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
    name: '저격소총',
    shortName: '저격총',
    era: 'ww2',
    category: '저격',
    description: '초고속 관통탄으로 원거리 표적 여러 명을 한 번에 제압합니다.',
    fireMode: 'semi',
    projectileKind: 'bullet',
    damage: 115,
    fireIntervalMs: 880,
    magSize: 4,
    reloadMs: 1700,
    projectileSpeed: 1320,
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
];

export const GRENADE_SPEC = {
  startCount: 4,
  maxCount: 6,
  fuseMs: 1100,
  throwSpeed: 430,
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
