import type { BattlefieldConfig } from './types';

// ==================== 1-4: WWII JUNGLE WATCHTOWER (1260x980, N -> S) ====================

export const MAP_WW2_4_JUNGLE_WATCHTOWER: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'bamboo_shrine',
  stealthMode: true,
  width: 1260,
  height: 980,
  difficulty: {
    tier: 2,
    label: 'TACTICAL',
    enemyHpMult: 1.0,
    enemyDamageMult: 0.96,
    enemyFireRateMult: 0.94,
    enemySpeedMult: 0.98,
    enemyDetectMult: 0.96,
  },
  objectiveHint: 'SPEC-OPS: 정글 감시탑, HVT 2명 제거 후 남쪽 강변으로 탈출하세요',
  playerSpawn: { x: 630, y: 92, hp: 130, speed: 140 },
  extractionZone: { x: 630, y: 895, radius: 54 },
  allies: [],
  zones: [
    { kind: 'bamboo', x: 185, y: 240, width: 320, height: 420 },
    { kind: 'bamboo', x: 1075, y: 240, width: 320, height: 420 },
    { kind: 'water', x: 630, y: 505, width: 1240, height: 110 },
    { kind: 'bridge', x: 345, y: 505, width: 120, height: 136 },
    { kind: 'bridge', x: 915, y: 505, width: 120, height: 136 },
    { kind: 'plaza', x: 630, y: 745, width: 420, height: 220 },
  ],
  covers: [
    // North entry bunker sealing (630, 92) on frame 0
    { kind: 'wall', x: 630, y: 195, width: 280, height: 28 },
    { kind: 'wall', x: 430, y: 100, width: 28, height: 200 },
    { kind: 'wall', x: 830, y: 100, width: 28, height: 200 },
    { kind: 'wall', x: 420, y: 315, width: 220, height: 28 },
    { kind: 'wall', x: 840, y: 315, width: 220, height: 28 },
    // Stream water blockers outside bridges
    { kind: 'water_block', x: 145, y: 505, width: 280, height: 110 },
    { kind: 'water_block', x: 630, y: 505, width: 450, height: 110 },
    { kind: 'water_block', x: 1115, y: 505, width: 280, height: 110 },
    // Watchtowers & crates
    { kind: 'wall', x: 245, y: 695, width: 30, height: 145 },
    { kind: 'wall', x: 1015, y: 695, width: 30, height: 145 },
    { kind: 'sandbag', x: 630, y: 650, width: 110, height: 24 },
    { kind: 'barrel', x: 495, y: 715, width: 28, height: 28 },
    { kind: 'barrel', x: 765, y: 715, width: 28, height: 28 },
    { kind: 'crate', x: 560, y: 805, width: 42, height: 42 },
  ],
  waves: [
    [
      {
        role: 'katana_rusher',
        x: 350,
        y: 385,
        facing: -Math.PI / 2,
        patrol: [
          { x: 280, y: 385 },
          { x: 420, y: 385 },
        ],
      },
      { role: 'katana_rusher', x: 910, y: 385, facing: -Math.PI / 2 },
      { role: 'sniper', x: 630, y: 725, facing: -Math.PI / 2 },
      { role: 'rifleman', x: 355, y: 645, facing: -Math.PI / 2 },
      { role: 'rifleman', x: 905, y: 645, facing: -Math.PI / 2 },
      { role: 'katana_rusher', x: 760, y: 805, facing: -Math.PI / 2 },
      { role: 'heavy', x: 155, y: 725, hvt: true, facing: 0 },
      { role: 'heavy', x: 1105, y: 725, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 1-5: WWII COASTAL BATTERY (1360x920, E -> W) ====================

export const MAP_WW2_5_COASTAL_BATTERY: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'beach',
  stealthMode: true,
  width: 1360,
  height: 920,
  difficulty: {
    tier: 2,
    label: 'TACTICAL',
    enemyHpMult: 1.02,
    enemyDamageMult: 0.98,
    enemyFireRateMult: 0.96,
    enemySpeedMult: 0.99,
    enemyDetectMult: 0.98,
  },
  objectiveHint: 'SPEC-OPS: 야간 해안 포대, HVT 3명 제거 후 서쪽 모래톱으로 탈출하세요',
  playerSpawn: { x: 1265, y: 460, hp: 130, speed: 140 },
  extractionZone: { x: 105, y: 460, radius: 54 },
  allies: [],
  zones: [
    { kind: 'sand', x: 240, y: 460, width: 460, height: 900 },
    { kind: 'trench', x: 640, y: 460, width: 140, height: 740 },
    { kind: 'crater', x: 860, y: 260, width: 110, height: 90 },
    { kind: 'crater', x: 860, y: 660, width: 110, height: 90 },
    { kind: 'indoor', x: 460, y: 185, width: 250, height: 190 },
    { kind: 'indoor', x: 460, y: 735, width: 250, height: 190 },
  ],
  covers: [
    // East staging dugout sealing (1265, 460) on frame 0
    { kind: 'wall', x: 1145, y: 460, width: 28, height: 220 },
    { kind: 'wall', x: 1015, y: 175, width: 28, height: 350 },
    { kind: 'wall', x: 1015, y: 745, width: 28, height: 350 },
    // Coastal casemates & trenches
    { kind: 'wall', x: 585, y: 185, width: 28, height: 145 },
    { kind: 'wall', x: 585, y: 735, width: 28, height: 145 },
    { kind: 'wire', x: 785, y: 460, width: 40, height: 140 },
    { kind: 'hedgehog', x: 315, y: 315, width: 42, height: 42 },
    { kind: 'hedgehog', x: 315, y: 605, width: 42, height: 42 },
    { kind: 'sandbag', x: 710, y: 300, width: 26, height: 92 },
    { kind: 'sandbag', x: 710, y: 620, width: 26, height: 92 },
    { kind: 'barrel', x: 525, y: 460, width: 28, height: 28 },
    { kind: 'crate', x: 830, y: 460, width: 44, height: 44 },
  ],
  waves: [
    [
      { role: 'grenadier', x: 775, y: 245, facing: 0 },
      { role: 'grenadier', x: 775, y: 675, facing: 0 },
      { role: 'assault', x: 655, y: 460, facing: 0 },
      { role: 'rifleman', x: 505, y: 345, facing: 0 },
      { role: 'rifleman', x: 505, y: 575, facing: 0 },
      { role: 'sniper', x: 255, y: 165, facing: 0 },
      { role: 'heavy', x: 430, y: 185, hvt: true, facing: 0 },
      { role: 'heavy', x: 430, y: 735, hvt: true, facing: 0 },
      { role: 'heavy', x: 325, y: 460, hvt: true, facing: 0 },
    ],
  ],
};

// ==================== 1-7: WWII SNOW RADIO POST (1280x1040, SW -> NE) ====================

export const MAP_WW2_7_SNOW_RADIO_POST: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'snow_railway',
  stealthMode: true,
  width: 1280,
  height: 1040,
  difficulty: {
    tier: 2,
    label: 'TACTICAL',
    enemyHpMult: 1.06,
    enemyDamageMult: 1.02,
    enemyFireRateMult: 1.0,
    enemySpeedMult: 1.01,
    enemyDetectMult: 1.01,
  },
  objectiveHint: 'SPEC-OPS: 설원 무선 기지, HVT 3명 제거 후 북동 설원으로 탈출하세요',
  playerSpawn: { x: 110, y: 925, hp: 130, speed: 140 },
  extractionZone: { x: 1165, y: 120, radius: 56 },
  allies: [],
  zones: [
    { kind: 'snow', x: 640, y: 520, width: 1260, height: 1020 },
    { kind: 'indoor', x: 315, y: 265, width: 290, height: 220 },
    { kind: 'indoor', x: 640, y: 520, width: 320, height: 260 },
    { kind: 'indoor', x: 965, y: 765, width: 290, height: 220 },
  ],
  covers: [
    // SW staging wall sealing (110, 925)
    { kind: 'wall', x: 95, y: 805, width: 190, height: 28 },
    { kind: 'wall', x: 245, y: 925, width: 28, height: 210 },
    { kind: 'wall', x: 260, y: 705, width: 230, height: 28 },
    { kind: 'wall', x: 405, y: 840, width: 28, height: 240 },
    // Radio bunkers & crates
    { kind: 'wall', x: 460, y: 265, width: 28, height: 165 },
    { kind: 'wall', x: 480, y: 520, width: 28, height: 185 },
    { kind: 'wall', x: 800, y: 520, width: 28, height: 185 },
    { kind: 'wall', x: 820, y: 765, width: 28, height: 165 },
    { kind: 'barrel', x: 565, y: 455, width: 30, height: 30 },
    { kind: 'barrel', x: 715, y: 585, width: 30, height: 30 },
    { kind: 'crate', x: 315, y: 520, width: 44, height: 44 },
    { kind: 'crate', x: 965, y: 420, width: 44, height: 44 },
    { kind: 'sandbag', x: 735, y: 265, width: 98, height: 24 },
  ],
  waves: [
    [
      { role: 'flamer', x: 560, y: 520, facing: Math.PI },
      { role: 'flamer', x: 920, y: 635, facing: Math.PI },
      { role: 'sniper', x: 765, y: 175, facing: Math.PI },
      { role: 'grenadier', x: 995, y: 315, facing: Math.PI },
      { role: 'assault', x: 565, y: 255, facing: Math.PI },
      { role: 'rifleman', x: 645, y: 765, facing: Math.PI },
      { role: 'heavy', x: 265, y: 255, hvt: true, facing: 0 },
      { role: 'heavy', x: 640, y: 520, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1015, y: 765, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 1-8: WWII RUINED ABBEY (1340x980, NW -> SE) ====================

export const MAP_WW2_8_RUINED_ABBEY: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'fortress',
  stealthMode: true,
  width: 1340,
  height: 980,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.08,
    enemyDamageMult: 1.04,
    enemyFireRateMult: 1.02,
    enemySpeedMult: 1.02,
    enemyDetectMult: 1.02,
  },
  objectiveHint: 'SPEC-OPS: 폐허 수도원, HVT 3명 제거 후 남동 정원으로 탈출하세요',
  playerSpawn: { x: 110, y: 120, hp: 130, speed: 140 },
  extractionZone: { x: 1225, y: 865, radius: 56 },
  allies: [],
  zones: [
    { kind: 'plaza', x: 670, y: 490, width: 580, height: 420 },
    { kind: 'indoor', x: 670, y: 155, width: 420, height: 185 },
    { kind: 'indoor', x: 205, y: 695, width: 250, height: 320 },
    { kind: 'indoor', x: 1135, y: 490, width: 250, height: 360 },
  ],
  covers: [
    // NW entry cloister sealing (110, 120)
    { kind: 'wall', x: 235, y: 105, width: 28, height: 210 },
    { kind: 'wall', x: 85, y: 245, width: 170, height: 28 },
    { kind: 'wall', x: 210, y: 350, width: 240, height: 28 },
    // Cloister arches
    { kind: 'wall', x: 455, y: 340, width: 32, height: 120 },
    { kind: 'wall', x: 455, y: 640, width: 32, height: 120 },
    { kind: 'wall', x: 885, y: 340, width: 32, height: 120 },
    { kind: 'wall', x: 885, y: 640, width: 32, height: 120 },
    { kind: 'wreck', x: 670, y: 490, width: 88, height: 48 },
    { kind: 'barrel', x: 565, y: 420, width: 28, height: 28 },
    { kind: 'barrel', x: 775, y: 560, width: 28, height: 28 },
    { kind: 'crate', x: 565, y: 580, width: 42, height: 42 },
    { kind: 'crate', x: 775, y: 400, width: 42, height: 42 },
  ],
  waves: [
    [
      { role: 'katana_rusher', x: 525, y: 365, facing: Math.PI },
      { role: 'katana_rusher', x: 815, y: 615, facing: Math.PI },
      { role: 'grenadier', x: 670, y: 365, facing: Math.PI },
      { role: 'grenadier', x: 670, y: 615, facing: Math.PI },
      { role: 'flamer', x: 965, y: 490, facing: Math.PI },
      { role: 'sniper', x: 1095, y: 245, facing: Math.PI },
      { role: 'heavy', x: 670, y: 155, hvt: true, facing: Math.PI / 2 },
      { role: 'heavy', x: 205, y: 745, hvt: true, facing: 0 },
      { role: 'heavy', x: 1135, y: 490, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 1-9: WWII UNDERGROUND AMMO DEPOT (1240x940, SE -> NW) ====================

export const MAP_WW2_9_AMMO_DEPOT: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'bunker',
  stealthMode: true,
  width: 1240,
  height: 940,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.1,
    enemyDamageMult: 1.06,
    enemyFireRateMult: 1.04,
    enemySpeedMult: 1.03,
    enemyDetectMult: 1.03,
  },
  objectiveHint: 'SPEC-OPS: 지하 탄약고, HVT 3명 제거 후 북서 승강기로 탈출하세요',
  playerSpawn: { x: 1135, y: 825, hp: 130, speed: 138 },
  extractionZone: { x: 105, y: 115, radius: 52 },
  allies: [],
  zones: [
    { kind: 'indoor', x: 620, y: 470, width: 1200, height: 900 },
    { kind: 'road_h', x: 620, y: 470, width: 1160, height: 110 },
  ],
  covers: [
    // SE airlock sealing (1135, 825)
    { kind: 'wall', x: 1155, y: 705, width: 170, height: 28 },
    { kind: 'wall', x: 995, y: 830, width: 28, height: 220 },
    { kind: 'wall', x: 1015, y: 600, width: 220, height: 28 },
    { kind: 'wall', x: 875, y: 750, width: 28, height: 240 },
    // Vault divider walls & explosive barrel clusters
    { kind: 'wall', x: 350, y: 245, width: 28, height: 210 },
    { kind: 'wall', x: 620, y: 245, width: 28, height: 210 },
    { kind: 'wall', x: 350, y: 695, width: 28, height: 210 },
    { kind: 'wall', x: 620, y: 695, width: 28, height: 210 },
    { kind: 'barrel', x: 485, y: 245, width: 30, height: 30 },
    { kind: 'barrel', x: 485, y: 695, width: 30, height: 30 },
    { kind: 'barrel', x: 760, y: 315, width: 30, height: 30 },
    { kind: 'barrel', x: 240, y: 470, width: 30, height: 30 },
    { kind: 'crate', x: 755, y: 470, width: 46, height: 46 },
    { kind: 'crate', x: 485, y: 470, width: 46, height: 46 },
  ],
  waves: [
    [
      { role: 'flamer', x: 485, y: 365, facing: 0 },
      { role: 'flamer', x: 745, y: 215, facing: 0 },
      { role: 'grenadier', x: 235, y: 625, facing: 0 },
      { role: 'grenadier', x: 485, y: 585, facing: 0 },
      { role: 'katana_rusher', x: 695, y: 365, facing: 0 },
      { role: 'assault', x: 350, y: 470, facing: 0 },
      { role: 'heavy', x: 215, y: 215, hvt: true, facing: 0 },
      { role: 'heavy', x: 795, y: 145, hvt: true, facing: Math.PI / 2 },
      { role: 'heavy', x: 215, y: 745, hvt: true, facing: 0 },
    ],
  ],
};
