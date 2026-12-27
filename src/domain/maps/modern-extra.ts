import type { BattlefieldConfig } from './types';

// ==================== 2-4: MODERN PARKING GARAGE (1320x960, S -> N) ====================

export const MAP_MOD_4_PARKING_GARAGE: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'subway_station',
  stealthMode: true,
  width: 1320,
  height: 960,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.2,
    enemyDamageMult: 1.16,
    enemyFireRateMult: 1.13,
    enemySpeedMult: 1.08,
    enemyDetectMult: 1.08,
  },
  objectiveHint: 'SPEC-OPS: 지하 주차장, HVT 3명 제거 후 북쪽 출차 램프로 탈출하세요',
  playerSpawn: { x: 660, y: 855, hp: 130, speed: 142 },
  extractionZone: { x: 660, y: 95, radius: 54 },
  allies: [],
  zones: [
    { kind: 'indoor', x: 660, y: 480, width: 1280, height: 920 },
    { kind: 'road_v', x: 660, y: 480, width: 180, height: 900 },
  ],
  covers: [
    // South entry ramp sealing (660, 855)
    { kind: 'wall', x: 660, y: 755, width: 220, height: 28 },
    { kind: 'wall', x: 485, y: 860, width: 28, height: 200 },
    { kind: 'wall', x: 835, y: 860, width: 28, height: 200 },
    { kind: 'wall', x: 480, y: 650, width: 170, height: 28 },
    { kind: 'wall', x: 840, y: 650, width: 170, height: 28 },
    // Parking columns & explosive vehicles
    { kind: 'wall', x: 350, y: 280, width: 42, height: 42 },
    { kind: 'wall', x: 350, y: 480, width: 42, height: 42 },
    { kind: 'wall', x: 970, y: 280, width: 42, height: 42 },
    { kind: 'wall', x: 970, y: 480, width: 42, height: 42 },
    { kind: 'car', x: 210, y: 380, width: 88, height: 44 },
    { kind: 'car', x: 1110, y: 380, width: 88, height: 44 },
    { kind: 'car', x: 525, y: 380, width: 88, height: 44 },
    { kind: 'car', x: 795, y: 380, width: 88, height: 44 },
    { kind: 'car', x: 660, y: 230, width: 88, height: 44 },
    { kind: 'barrel', x: 445, y: 480, width: 28, height: 28 },
    { kind: 'barrel', x: 875, y: 480, width: 28, height: 28 },
  ],
  waves: [
    [
      { role: 'riot_shield', x: 520, y: 525, facing: Math.PI / 2 },
      { role: 'riot_shield', x: 800, y: 525, facing: Math.PI / 2 },
      { role: 'assault', x: 265, y: 210, facing: Math.PI / 2 },
      { role: 'assault', x: 1055, y: 210, facing: Math.PI / 2 },
      { role: 'drone', x: 660, y: 480, facing: Math.PI / 2 },
      { role: 'laser_sniper', x: 660, y: 155, facing: Math.PI / 2 },
      { role: 'heavy', x: 165, y: 215, hvt: true, facing: 0 },
      { role: 'heavy', x: 1155, y: 215, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 660, y: 315, hvt: true, facing: Math.PI / 2 },
    ],
  ],
};

// ==================== 2-6: MODERN OIL RIG (1380x960, NE -> SW) ====================

export const MAP_MOD_6_OIL_RIG: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'cargo_ship',
  stealthMode: true,
  width: 1380,
  height: 960,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.24,
    enemyDamageMult: 1.2,
    enemyFireRateMult: 1.16,
    enemySpeedMult: 1.1,
    enemyDetectMult: 1.1,
  },
  objectiveHint: 'SPEC-OPS: 해상 시추선, HVT 3명 제거 후 남서 헬기장으로 탈출하세요',
  playerSpawn: { x: 1265, y: 125, hp: 130, speed: 142 },
  extractionZone: { x: 125, y: 830, radius: 56 },
  allies: [],
  zones: [
    { kind: 'water', x: 690, y: 480, width: 1380, height: 960 },
    { kind: 'ship_deck', x: 690, y: 480, width: 1260, height: 840 },
    { kind: 'plaza', x: 690, y: 480, width: 320, height: 260 },
    { kind: 'indoor', x: 265, y: 215, width: 250, height: 200 },
  ],
  covers: [
    { kind: 'water_block', x: 690, y: 30, width: 1380, height: 60 },
    { kind: 'water_block', x: 690, y: 930, width: 1380, height: 60 },
    // NE deck bulkhead sealing (1265, 125)
    { kind: 'wall', x: 1125, y: 140, width: 28, height: 240 },
    { kind: 'wall', x: 1280, y: 235, width: 200, height: 28 },
    { kind: 'wall', x: 1140, y: 335, width: 210, height: 28 },
    // Catwalks, rig tanks & explosive barrels
    { kind: 'wall', x: 430, y: 215, width: 28, height: 155 },
    { kind: 'wall', x: 565, y: 480, width: 30, height: 185 },
    { kind: 'wall', x: 815, y: 480, width: 30, height: 185 },
    { kind: 'barrel', x: 690, y: 380, width: 30, height: 30 },
    { kind: 'barrel', x: 690, y: 580, width: 30, height: 30 },
    { kind: 'barrel', x: 355, y: 560, width: 30, height: 30 },
    { kind: 'crate', x: 965, y: 660, width: 48, height: 48 },
    { kind: 'sandbag', x: 480, y: 745, width: 100, height: 24 },
  ],
  waves: [
    [
      { role: 'laser_sniper', x: 425, y: 395, facing: 0 },
      { role: 'laser_sniper', x: 965, y: 745, facing: Math.PI },
      { role: 'drone', x: 690, y: 480, facing: 0 },
      { role: 'drone', x: 380, y: 690, facing: 0 },
      { role: 'riot_shield', x: 760, y: 265, facing: 0 },
      { role: 'assault', x: 520, y: 615, facing: 0 },
      { role: 'heavy', x: 225, y: 215, hvt: true, facing: 0 },
      { role: 'heavy', x: 690, y: 480, hvt: true, facing: 0 },
      { role: 'heavy', x: 1095, y: 785, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 2-7: MODERN HIGHWAY OVERPASS (1520x840, W -> E) ====================

export const MAP_MOD_7_HIGHWAY_OVERPASS: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'bridge',
  stealthMode: true,
  width: 1520,
  height: 840,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.26,
    enemyDamageMult: 1.22,
    enemyFireRateMult: 1.18,
    enemySpeedMult: 1.11,
    enemyDetectMult: 1.11,
  },
  objectiveHint: 'SPEC-OPS: 고가도로 봉쇄선, HVT 3명 제거 후 동쪽 톨게이트로 탈출하세요',
  playerSpawn: { x: 105, y: 420, hp: 130, speed: 142 },
  extractionZone: { x: 1410, y: 420, radius: 56 },
  allies: [],
  zones: [
    { kind: 'road_h', x: 760, y: 420, width: 1500, height: 340 },
    { kind: 'plaza', x: 1280, y: 420, width: 320, height: 480 },
  ],
  covers: [
    // West entry barrier sealing (105, 420)
    { kind: 'wall', x: 215, y: 420, width: 28, height: 220 },
    { kind: 'wall', x: 345, y: 165, width: 28, height: 320 },
    { kind: 'wall', x: 345, y: 675, width: 28, height: 320 },
    // Highway pileup cars & toll barricades
    { kind: 'car', x: 545, y: 335, width: 88, height: 44 },
    { kind: 'car', x: 545, y: 505, width: 88, height: 44 },
    { kind: 'wreck', x: 785, y: 420, width: 92, height: 48 },
    { kind: 'car', x: 1015, y: 325, width: 88, height: 44 },
    { kind: 'car', x: 1015, y: 515, width: 88, height: 44 },
    { kind: 'wall', x: 1185, y: 215, width: 28, height: 150 },
    { kind: 'wall', x: 1185, y: 625, width: 28, height: 150 },
    { kind: 'barrel', x: 665, y: 420, width: 30, height: 30 },
    { kind: 'barrel', x: 925, y: 420, width: 30, height: 30 },
    { kind: 'sandbag', x: 1125, y: 420, width: 26, height: 96 },
  ],
  waves: [
    [
      { role: 'riot_shield', x: 645, y: 285, facing: Math.PI },
      { role: 'riot_shield', x: 645, y: 555, facing: Math.PI },
      { role: 'grenadier', x: 895, y: 285, facing: Math.PI },
      { role: 'drone', x: 895, y: 555, facing: Math.PI },
      { role: 'laser_sniper', x: 1265, y: 420, facing: Math.PI },
      { role: 'assault', x: 1095, y: 215, facing: Math.PI },
      { role: 'heavy', x: 1320, y: 205, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1320, y: 635, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 785, y: 175, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 2-8: MODERN EMBASSY RAID (1340x1020, SE -> NW) ====================

export const MAP_MOD_8_EMBASSY_RAID: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'urban_specops',
  stealthMode: true,
  width: 1340,
  height: 1020,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.28,
    enemyDamageMult: 1.24,
    enemyFireRateMult: 1.19,
    enemySpeedMult: 1.12,
    enemyDetectMult: 1.12,
  },
  objectiveHint: 'SPEC-OPS: 대사관 구출 작전, HVT 3명 제거 후 북서 정문으로 탈출하세요',
  playerSpawn: { x: 1235, y: 905, hp: 130, speed: 142 },
  extractionZone: { x: 115, y: 115, radius: 54 },
  allies: [],
  zones: [
    { kind: 'plaza', x: 670, y: 510, width: 460, height: 340 },
    { kind: 'indoor', x: 670, y: 175, width: 520, height: 220 },
    { kind: 'indoor', x: 205, y: 510, width: 260, height: 420 },
    { kind: 'indoor', x: 1135, y: 510, width: 260, height: 360 },
  ],
  covers: [
    // SE garden wall sealing (1235, 905)
    { kind: 'wall', x: 1255, y: 785, width: 170, height: 28 },
    { kind: 'wall', x: 1095, y: 910, width: 28, height: 220 },
    { kind: 'wall', x: 1115, y: 680, width: 220, height: 28 },
    { kind: 'wall', x: 975, y: 830, width: 28, height: 240 },
    // Embassy wing walls & courtyard barriers
    { kind: 'wall', x: 405, y: 175, width: 28, height: 175 },
    { kind: 'wall', x: 935, y: 175, width: 28, height: 175 },
    { kind: 'wall', x: 345, y: 510, width: 28, height: 220 },
    { kind: 'wall', x: 995, y: 510, width: 28, height: 220 },
    { kind: 'car', x: 670, y: 510, width: 92, height: 44 },
    { kind: 'sandbag', x: 525, y: 395, width: 88, height: 22 },
    { kind: 'sandbag', x: 815, y: 625, width: 88, height: 22 },
    { kind: 'barrel', x: 555, y: 615, width: 28, height: 28 },
  ],
  waves: [
    [
      { role: 'laser_sniper', x: 670, y: 245, facing: Math.PI / 2 },
      { role: 'riot_shield', x: 485, y: 510, facing: 0 },
      { role: 'riot_shield', x: 855, y: 510, facing: Math.PI },
      { role: 'drone', x: 670, y: 635, facing: Math.PI / 2 },
      { role: 'assault', x: 520, y: 175, facing: Math.PI / 2 },
      { role: 'assault', x: 820, y: 175, facing: Math.PI / 2 },
      { role: 'heavy', x: 670, y: 135, hvt: true, facing: Math.PI / 2 },
      { role: 'heavy', x: 205, y: 510, hvt: true, facing: 0 },
      { role: 'heavy', x: 1135, y: 455, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 2-9: MODERN AIRBASE TARMAC (1480x900, NW -> SE) ====================

export const MAP_MOD_9_AIRBASE_TARMAC: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'crossroad',
  stealthMode: true,
  width: 1480,
  height: 900,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.3,
    enemyDamageMult: 1.26,
    enemyFireRateMult: 1.2,
    enemySpeedMult: 1.13,
    enemyDetectMult: 1.13,
  },
  objectiveHint: 'SPEC-OPS: 공군 기지 활주로, HVT 3명 제거 후 남동 수송기 구역으로 탈출하세요',
  playerSpawn: { x: 110, y: 120, hp: 135, speed: 144 },
  extractionZone: { x: 1370, y: 780, radius: 56 },
  allies: [],
  zones: [
    { kind: 'road_h', x: 740, y: 450, width: 1460, height: 180 },
    { kind: 'indoor', x: 660, y: 175, width: 360, height: 195 },
    { kind: 'indoor', x: 660, y: 725, width: 360, height: 195 },
    { kind: 'plaza', x: 1245, y: 450, width: 320, height: 520 },
  ],
  covers: [
    // NW entry shelter sealing (110, 120)
    { kind: 'wall', x: 235, y: 110, width: 28, height: 220 },
    { kind: 'wall', x: 85, y: 245, width: 170, height: 28 },
    { kind: 'wall', x: 210, y: 350, width: 240, height: 28 },
    // Hangar walls & tarmac trucks
    { kind: 'wall', x: 480, y: 175, width: 28, height: 155 },
    { kind: 'wall', x: 840, y: 175, width: 28, height: 155 },
    { kind: 'wall', x: 480, y: 725, width: 28, height: 155 },
    { kind: 'wall', x: 840, y: 725, width: 28, height: 155 },
    { kind: 'car', x: 565, y: 450, width: 92, height: 46 },
    { kind: 'car', x: 965, y: 450, width: 92, height: 46 },
    { kind: 'barrel', x: 760, y: 390, width: 30, height: 30 },
    { kind: 'barrel', x: 760, y: 510, width: 30, height: 30 },
    { kind: 'crate', x: 1125, y: 315, width: 48, height: 48 },
    { kind: 'crate', x: 1125, y: 585, width: 48, height: 48 },
  ],
  waves: [
    [
      { role: 'drone', x: 660, y: 450, facing: Math.PI },
      { role: 'drone', x: 1085, y: 450, facing: Math.PI },
      { role: 'laser_sniper', x: 1265, y: 295, facing: Math.PI },
      { role: 'laser_sniper', x: 1265, y: 605, facing: Math.PI },
      { role: 'riot_shield', x: 760, y: 295, facing: Math.PI },
      { role: 'riot_shield', x: 760, y: 605, facing: Math.PI },
      { role: 'heavy', x: 660, y: 175, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 660, y: 725, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1285, y: 450, hvt: true, facing: Math.PI },
    ],
  ],
};
