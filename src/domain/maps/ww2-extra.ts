import type { BattlefieldConfig } from './types';

// ==================== 1-4: WWII JUNGLE RIVER-GORGE ARCHIPELAGO (1020x1540, SW -> NE) ====================

export const MAP_WW2_4_JUNGLE_WATCHTOWER: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'bamboo_shrine',
  stealthMode: true,
  width: 1020,
  height: 1540,
  difficulty: {
    tier: 2,
    label: 'TACTICAL',
    enemyHpMult: 1.0,
    enemyDamageMult: 0.96,
    enemyFireRateMult: 0.94,
    enemySpeedMult: 0.98,
    enemyDetectMult: 0.96,
  },
  objectiveHint: 'SPEC-OPS: 정글 감시탑, HVT 2명 제거 후 북동 밀림으로 탈출하세요',
  playerSpawn: { x: 135, y: 1415, hp: 130, speed: 140 },
  extractionZone: { x: 885, y: 115, radius: 54 },
  allies: [],
  zones: [
    // Bamboo ridges framing the three river islands
    { kind: 'bamboo', x: 150, y: 1290, width: 260, height: 420 },
    { kind: 'bamboo', x: 870, y: 1240, width: 240, height: 340 },
    { kind: 'bamboo', x: 130, y: 780, width: 220, height: 360 },
    { kind: 'bamboo', x: 885, y: 240, width: 240, height: 320 },
    // Lower river splitting South Bank from Central Watchtower Island
    { kind: 'water', x: 510, y: 1045, width: 1020, height: 110 },
    { kind: 'bridge', x: 255, y: 1045, width: 116, height: 140 },
    { kind: 'bridge', x: 755, y: 1045, width: 116, height: 140 },
    // Upper river splitting Central Island from North Garrison Bank
    { kind: 'water', x: 510, y: 505, width: 1020, height: 110 },
    { kind: 'bridge', x: 495, y: 505, width: 132, height: 140 },
    // Watchtower compounds
    { kind: 'indoor', x: 260, y: 760, width: 220, height: 220 },
    { kind: 'plaza', x: 645, y: 765, width: 280, height: 240 },
    { kind: 'indoor', x: 250, y: 250, width: 250, height: 220 },
    { kind: 'plaza', x: 715, y: 240, width: 270, height: 220 },
  ],
  covers: [
    // Lower river blockers outside the two staggered bridges (255, 755)
    { kind: 'water_block', x: 98, y: 1045, width: 196, height: 110 },
    { kind: 'water_block', x: 505, y: 1045, width: 384, height: 110 },
    { kind: 'water_block', x: 917, y: 1045, width: 206, height: 110 },
    // Upper river blockers outside the center gorge bridge (495)
    { kind: 'water_block', x: 214, y: 505, width: 428, height: 110 },
    { kind: 'water_block', x: 791, y: 505, width: 458, height: 110 },
    // Natural SW bamboo cliff ridge shielding spawn (135, 1415) with open east exit
    { kind: 'wall', x: 265, y: 1415, width: 28, height: 115 },
    { kind: 'wall', x: 165, y: 1270, width: 210, height: 28 },
    { kind: 'crate', x: 390, y: 1315, width: 44, height: 44 },
    { kind: 'sandbag', x: 565, y: 1265, width: 108, height: 24 },
    { kind: 'barrel', x: 660, y: 1190, width: 28, height: 28 },
    { kind: 'wall', x: 760, y: 1245, width: 110, height: 26 },
    // Central island watchtower compound (west) & supply yard (east)
    { kind: 'wall', x: 370, y: 720, width: 26, height: 150 },
    { kind: 'wall', x: 260, y: 870, width: 190, height: 26 },
    { kind: 'wall', x: 540, y: 755, width: 26, height: 140 },
    { kind: 'crate', x: 645, y: 690, width: 46, height: 46 },
    { kind: 'barrel', x: 690, y: 835, width: 28, height: 28 },
    { kind: 'sandbag', x: 495, y: 625, width: 96, height: 22 },
    { kind: 'wire', x: 755, y: 925, width: 96, height: 32 },
    // North garrison watchtower & ridge walls
    { kind: 'wall', x: 375, y: 250, width: 28, height: 165 },
    { kind: 'wall', x: 250, y: 360, width: 195, height: 26 },
    { kind: 'wall', x: 585, y: 215, width: 26, height: 150 },
    { kind: 'barrel', x: 465, y: 315, width: 28, height: 28 },
    { kind: 'crate', x: 745, y: 300, width: 46, height: 46 },
    { kind: 'sandbag', x: 715, y: 165, width: 100, height: 22 },
  ],
  waves: [
    [
      {
        role: 'katana_rusher',
        x: 510,
        y: 1365,
        facing: Math.PI,
        patrol: [
          { x: 445, y: 1365 },
          { x: 645, y: 1365 },
        ],
      },
      { role: 'sniper', x: 760, y: 1125, facing: Math.PI / 2 },
      {
        role: 'katana_rusher',
        x: 615,
        y: 915,
        facing: Math.PI / 2,
        patrol: [
          { x: 475, y: 915 },
          { x: 710, y: 915 },
        ],
      },
      { role: 'sniper', x: 785, y: 745, facing: Math.PI / 2 },
      { role: 'katana_rusher', x: 435, y: 695, facing: Math.PI / 2 },
      {
        role: 'katana_rusher',
        x: 525,
        y: 385,
        facing: Math.PI / 2,
        patrol: [
          { x: 455, y: 385 },
          { x: 655, y: 385 },
        ],
      },
      { role: 'sniper', x: 665, y: 245, facing: Math.PI / 2 },
      { role: 'katana_rusher', x: 465, y: 175, facing: Math.PI / 2 },
      { role: 'katana_rusher', x: 240, y: 760, hvt: true, facing: 0 },
      { role: 'sniper', x: 245, y: 240, hvt: true, facing: 0 },
    ],
  ],
};

// ==================== 1-5: WWII CLIFF-EDGE COASTAL BATTERY (1760x760, SW -> NE) ====================

export const MAP_WW2_5_COASTAL_BATTERY: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'beach',
  stealthMode: true,
  width: 1760,
  height: 760,
  difficulty: {
    tier: 2,
    label: 'TACTICAL',
    enemyHpMult: 1.02,
    enemyDamageMult: 0.98,
    enemyFireRateMult: 0.96,
    enemySpeedMult: 0.99,
    enemyDetectMult: 0.98,
  },
  objectiveHint: 'SPEC-OPS: 야간 해안 포대, HVT 3명 제거 후 동쪽 등대 부두로 탈출하세요',
  playerSpawn: { x: 95, y: 540, hp: 130, speed: 140 },
  extractionZone: { x: 1665, y: 210, radius: 52 },
  allies: [
    { role: 'rifleman', x: 135, y: 505 },
    { role: 'assault', x: 135, y: 575 },
  ],
  zones: [
    // Southern sea cliff shoreline & sandy promenade
    { kind: 'water', x: 880, y: 718, width: 1760, height: 84 },
    { kind: 'sand', x: 880, y: 585, width: 1760, height: 185 },
    // Rear zigzag concrete trench line
    { kind: 'trench', x: 540, y: 385, width: 420, height: 76 },
    { kind: 'trench', x: 1180, y: 405, width: 420, height: 76 },
    // Three offset coastal artillery casemates
    { kind: 'indoor', x: 420, y: 170, width: 250, height: 190 },
    { kind: 'indoor', x: 960, y: 185, width: 280, height: 210 },
    { kind: 'indoor', x: 1455, y: 170, width: 240, height: 190 },
    // Shell craters along beach
    { kind: 'crater', x: 350, y: 545, width: 105, height: 80 },
    { kind: 'crater', x: 810, y: 560, width: 120, height: 86 },
    { kind: 'crater', x: 1310, y: 550, width: 110, height: 82 },
  ],
  covers: [
    // Ocean shoreline blocker
    { kind: 'water_block', x: 880, y: 722, width: 1760, height: 76 },
    // SW rocky cliff alcove concealing spawn (95, 540) with open north-east exit
    { kind: 'wall', x: 205, y: 555, width: 30, height: 140 },
    { kind: 'wall', x: 110, y: 415, width: 210, height: 30 },
    // Beach obstacles
    { kind: 'hedgehog', x: 475, y: 615, width: 42, height: 42 },
    { kind: 'hedgehog', x: 740, y: 590, width: 42, height: 42 },
    { kind: 'hedgehog', x: 1095, y: 610, width: 42, height: 42 },
    { kind: 'hedgehog', x: 1420, y: 595, width: 42, height: 42 },
    { kind: 'wire', x: 640, y: 495, width: 120, height: 34 },
    { kind: 'wire', x: 1230, y: 500, width: 120, height: 34 },
    // West artillery casemate
    { kind: 'wall', x: 295, y: 175, width: 28, height: 170 },
    { kind: 'wall', x: 455, y: 265, width: 185, height: 28 },
    { kind: 'crate', x: 355, y: 140, width: 42, height: 42 },
    // Center heavy battery casemate
    { kind: 'wall', x: 820, y: 185, width: 28, height: 175 },
    { kind: 'wall', x: 1100, y: 185, width: 28, height: 175 },
    { kind: 'wall', x: 960, y: 290, width: 165, height: 28 },
    { kind: 'barrel', x: 880, y: 165, width: 28, height: 28 },
    { kind: 'barrel', x: 1045, y: 165, width: 28, height: 28 },
    // East casemate & trench revetments
    { kind: 'wall', x: 1335, y: 170, width: 28, height: 165 },
    { kind: 'wall', x: 1475, y: 265, width: 180, height: 28 },
    { kind: 'sandbag', x: 560, y: 430, width: 96, height: 24 },
    { kind: 'sandbag', x: 1150, y: 450, width: 96, height: 24 },
    { kind: 'wreck', x: 675, y: 225, width: 82, height: 44 },
    { kind: 'barrel', x: 1215, y: 315, width: 28, height: 28 },
    { kind: 'crate', x: 1585, y: 465, width: 46, height: 46 },
  ],
  waves: [
    [
      {
        role: 'grenadier',
        x: 520,
        y: 385,
        facing: Math.PI,
        patrol: [
          { x: 390, y: 385 },
          { x: 655, y: 385 },
        ],
      },
      { role: 'rifleman', x: 540, y: 545, facing: Math.PI },
      {
        role: 'rifleman',
        x: 845,
        y: 440,
        facing: Math.PI,
        patrol: [
          { x: 750, y: 440 },
          { x: 965, y: 440 },
        ],
      },
      { role: 'grenadier', x: 1120, y: 395, facing: Math.PI },
      { role: 'rifleman', x: 1285, y: 345, facing: Math.PI },
      { role: 'rifleman', x: 1390, y: 495, facing: Math.PI },
      {
        role: 'grenadier',
        x: 1510,
        y: 365,
        facing: Math.PI,
        patrol: [
          { x: 1385, y: 365 },
          { x: 1610, y: 365 },
        ],
      },
      { role: 'grenadier', x: 435, y: 155, hvt: true, facing: Math.PI },
      { role: 'grenadier', x: 960, y: 165, hvt: true, facing: Math.PI / 2 },
      { role: 'grenadier', x: 1465, y: 155, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 1-7: WWII ALPINE U-LOOP RADIO POST (1480x1140, SE -> SW) ====================

export const MAP_WW2_7_SNOW_RADIO_POST: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'snow_railway',
  stealthMode: true,
  width: 1480,
  height: 1140,
  difficulty: {
    tier: 2,
    label: 'TACTICAL',
    enemyHpMult: 1.06,
    enemyDamageMult: 1.02,
    enemyFireRateMult: 1.0,
    enemySpeedMult: 1.01,
    enemyDetectMult: 1.01,
  },
  objectiveHint: 'SPEC-OPS: 설원 무선 기지, HVT 3명 제거 후 남서 설원 착륙장으로 탈출하세요',
  playerSpawn: { x: 1365, y: 1020, hp: 130, speed: 140 },
  extractionZone: { x: 120, y: 1020, radius: 54 },
  allies: [],
  zones: [
    // Full alpine snowfield
    { kind: 'snow', x: 740, y: 570, width: 1460, height: 1120 },
    // Frozen gorge dividing SE entry from SW extraction (forcing North U-loop or mid bridge)
    { kind: 'water', x: 740, y: 845, width: 220, height: 590 },
    { kind: 'bridge', x: 740, y: 695, width: 260, height: 108 },
    // Three asymmetric radio outpost buildings across the north slope
    { kind: 'indoor', x: 1190, y: 245, width: 280, height: 210 },
    { kind: 'indoor', x: 740, y: 240, width: 320, height: 240 },
    { kind: 'indoor', x: 255, y: 310, width: 270, height: 250 },
    // Courtyard plaza near transmitter tower
    { kind: 'plaza', x: 740, y: 495, width: 380, height: 165 },
  ],
  covers: [
    // Gorge water blockers outside mid bridge (y: 641..749)
    { kind: 'water_block', x: 740, y: 596, width: 220, height: 90 },
    { kind: 'water_block', x: 740, y: 945, width: 220, height: 390 },
    // SE snowbound cliff shelter shielding spawn (1365, 1020) with open west exit
    { kind: 'wall', x: 1245, y: 1055, width: 28, height: 135 },
    { kind: 'wall', x: 1355, y: 880, width: 210, height: 28 },
    // East climb cover
    { kind: 'wreck', x: 1130, y: 745, width: 84, height: 44 },
    { kind: 'sandbag', x: 1025, y: 595, width: 100, height: 24 },
    { kind: 'crate', x: 1295, y: 635, width: 44, height: 44 },
    { kind: 'barrel', x: 1140, y: 530, width: 28, height: 28 },
    // NE Guardhouse walls
    { kind: 'wall', x: 1050, y: 245, width: 28, height: 160 },
    { kind: 'wall', x: 1190, y: 350, width: 205, height: 26 },
    // North-Center Radio Bunker with interior corridor
    { kind: 'wall', x: 580, y: 240, width: 28, height: 185 },
    { kind: 'wall', x: 900, y: 240, width: 28, height: 185 },
    { kind: 'wall', x: 675, y: 360, width: 130, height: 26 },
    { kind: 'barrel', x: 740, y: 465, width: 30, height: 30 },
    // NW Generator Shed walls
    { kind: 'wall', x: 390, y: 310, width: 28, height: 185 },
    { kind: 'wall', x: 255, y: 435, width: 200, height: 26 },
    // West descent to SW snowcat landing
    { kind: 'crate', x: 420, y: 620, width: 46, height: 46 },
    { kind: 'sandbag', x: 295, y: 715, width: 100, height: 24 },
    { kind: 'wreck', x: 445, y: 835, width: 84, height: 44 },
    { kind: 'barrel', x: 255, y: 865, width: 28, height: 28 },
    { kind: 'crate', x: 540, y: 940, width: 44, height: 44 },
  ],
  waves: [
    [
      {
        role: 'rifleman',
        x: 1150,
        y: 625,
        facing: Math.PI / 2,
        patrol: [
          { x: 1065, y: 625 },
          { x: 1225, y: 625 },
        ],
      },
      { role: 'rifleman', x: 1015, y: 465, facing: 0 },
      { role: 'sniper', x: 895, y: 540, facing: 0 },
      {
        role: 'rifleman',
        x: 565,
        y: 515,
        facing: 0,
        patrol: [
          { x: 485, y: 515 },
          { x: 645, y: 515 },
        ],
      },
      { role: 'sniper', x: 475, y: 310, facing: 0 },
      {
        role: 'rifleman',
        x: 335,
        y: 605,
        facing: -Math.PI / 2,
        patrol: [
          { x: 225, y: 605 },
          { x: 375, y: 605 },
        ],
      },
      { role: 'sniper', x: 365, y: 895, facing: 0 },
      { role: 'sniper', x: 1205, y: 235, hvt: true, facing: Math.PI / 2 },
      { role: 'sniper', x: 740, y: 205, hvt: true, facing: Math.PI / 2 },
      { role: 'sniper', x: 240, y: 300, hvt: true, facing: 0 },
    ],
  ],
};

// ==================== 1-8: WWII CRUCIFORM RUINED ABBEY (1380x1180, SW -> NE) ====================

export const MAP_WW2_8_RUINED_ABBEY: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'fortress',
  stealthMode: true,
  width: 1380,
  height: 1180,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.08,
    enemyDamageMult: 1.04,
    enemyFireRateMult: 1.02,
    enemySpeedMult: 1.02,
    enemyDetectMult: 1.02,
  },
  objectiveHint: 'SPEC-OPS: 폐허 수도원, HVT 3명 제거 후 북동 성문으로 탈출하세요',
  playerSpawn: { x: 135, y: 1065, hp: 130, speed: 140 },
  extractionZone: { x: 1255, y: 130, radius: 54 },
  allies: [
    { role: 'rifleman', x: 95, y: 1020 },
    { role: 'sniper', x: 185, y: 1095 },
  ],
  zones: [
    // Central cloister courtyard
    { kind: 'plaza', x: 690, y: 605, width: 480, height: 420 },
    // North High Altar sanctuary
    { kind: 'indoor', x: 690, y: 170, width: 440, height: 210 },
    // West monastic library wing
    { kind: 'indoor', x: 225, y: 545, width: 250, height: 440 },
    // East garden chapel wing
    { kind: 'indoor', x: 1155, y: 695, width: 260, height: 420 },
    // South entry nave rubble
    { kind: 'crater', x: 690, y: 985, width: 120, height: 92 },
    { kind: 'crater', x: 965, y: 315, width: 104, height: 84 },
  ],
  covers: [
    // Collapsed SW bell-tower wall masking spawn (135, 1065) with open east exit
    { kind: 'wall', x: 260, y: 1095, width: 28, height: 155 },
    { kind: 'wall', x: 120, y: 935, width: 210, height: 28 },
    // West monastic library walls
    { kind: 'wall', x: 350, y: 425, width: 28, height: 155 },
    { kind: 'wall', x: 350, y: 685, width: 28, height: 130 },
    { kind: 'crate', x: 210, y: 455, width: 44, height: 44 },
    { kind: 'barrel', x: 225, y: 645, width: 28, height: 28 },
    // Cruciform courtyard colonnade pillars & bombed tank
    { kind: 'wall', x: 525, y: 465, width: 34, height: 34 },
    { kind: 'wall', x: 855, y: 465, width: 34, height: 34 },
    { kind: 'wall', x: 525, y: 745, width: 34, height: 34 },
    { kind: 'wall', x: 855, y: 745, width: 34, height: 34 },
    { kind: 'wreck', x: 690, y: 605, width: 92, height: 50 },
    { kind: 'sandbag', x: 690, y: 845, width: 112, height: 24 },
    { kind: 'barrel', x: 585, y: 605, width: 28, height: 28 },
    { kind: 'barrel', x: 795, y: 605, width: 28, height: 28 },
    // North High Altar walls with side breach gaps
    { kind: 'wall', x: 470, y: 175, width: 28, height: 175 },
    { kind: 'wall', x: 910, y: 175, width: 28, height: 175 },
    { kind: 'wall', x: 690, y: 280, width: 240, height: 28 },
    { kind: 'crate', x: 615, y: 145, width: 44, height: 44 },
    // East garden chapel walls
    { kind: 'wall', x: 1025, y: 565, width: 28, height: 145 },
    { kind: 'wall', x: 1025, y: 825, width: 28, height: 145 },
    { kind: 'wall', x: 1165, y: 485, width: 195, height: 28 },
    { kind: 'sandbag', x: 1125, y: 310, width: 92, height: 22 },
    { kind: 'crate', x: 1095, y: 975, width: 46, height: 46 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 565,
        y: 945,
        facing: Math.PI,
        patrol: [
          { x: 465, y: 945 },
          { x: 660, y: 945 },
        ],
      },
      { role: 'flamer', x: 845, y: 935, facing: Math.PI },
      {
        role: 'assault',
        x: 690,
        y: 495,
        facing: Math.PI / 2,
        patrol: [
          { x: 565, y: 495 },
          { x: 815, y: 495 },
        ],
      },
      { role: 'flamer', x: 445, y: 605, facing: Math.PI / 2 },
      { role: 'assault', x: 935, y: 605, facing: Math.PI },
      {
        role: 'assault',
        x: 1125,
        y: 235,
        facing: Math.PI / 2,
        patrol: [
          { x: 1045, y: 235 },
          { x: 1200, y: 235 },
        ],
      },
      { role: 'flamer', x: 985, y: 405, facing: Math.PI },
      { role: 'assault', x: 205, y: 545, hvt: true, facing: 0 },
      { role: 'flamer', x: 690, y: 155, hvt: true, facing: Math.PI / 2 },
      { role: 'flamer', x: 1175, y: 720, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 1-9: WWII UNDERGROUND RAIL-VAULT LABYRINTH (1160x1080, N -> SW) ====================

export const MAP_WW2_9_AMMO_DEPOT: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'bunker',
  stealthMode: true,
  width: 1160,
  height: 1080,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.1,
    enemyDamageMult: 1.06,
    enemyFireRateMult: 1.04,
    enemySpeedMult: 1.03,
    enemyDetectMult: 1.03,
  },
  objectiveHint: 'SPEC-OPS: 지하 탄약고, HVT 3명 제거 후 남서 화물 승강기로 탈출하세요',
  playerSpawn: { x: 580, y: 90, hp: 130, speed: 138 },
  extractionZone: { x: 115, y: 970, radius: 52 },
  allies: [],
  zones: [
    // Full subterranean concrete chamber deck
    { kind: 'indoor', x: 580, y: 540, width: 1120, height: 1040 },
    // Munitions supply rails linking magazine rooms
    { kind: 'rail_track', x: 580, y: 540, width: 920, height: 96 },
    { kind: 'rail_track', x: 890, y: 785, width: 92, height: 420 },
    { kind: 'plaza', x: 245, y: 270, width: 280, height: 220 },
    { kind: 'plaza', x: 915, y: 270, width: 280, height: 220 },
    { kind: 'plaza', x: 580, y: 845, width: 300, height: 230 },
  ],
  covers: [
    // North ventilation shaft bulkhead shielding (580, 90) with wide open west/east exits
    { kind: 'wall', x: 580, y: 195, width: 320, height: 28 },
    { kind: 'crate', x: 420, y: 95, width: 42, height: 42 },
    { kind: 'crate', x: 740, y: 95, width: 42, height: 42 },
    // NW magazine room divider walls
    { kind: 'wall', x: 385, y: 245, width: 28, height: 235 },
    { kind: 'wall', x: 200, y: 395, width: 220, height: 28 },
    // NE magazine room divider walls
    { kind: 'wall', x: 775, y: 245, width: 28, height: 235 },
    { kind: 'wall', x: 960, y: 395, width: 220, height: 28 },
    // Central munitions rail blast baffles
    { kind: 'crate', x: 335, y: 540, width: 48, height: 48 },
    { kind: 'crate', x: 580, y: 540, width: 52, height: 52 },
    { kind: 'crate', x: 825, y: 540, width: 48, height: 48 },
    { kind: 'barrel', x: 475, y: 465, width: 30, height: 30 },
    { kind: 'barrel', x: 685, y: 465, width: 30, height: 30 },
    { kind: 'barrel', x: 475, y: 615, width: 30, height: 30 },
    { kind: 'barrel', x: 685, y: 615, width: 30, height: 30 },
    // Lower vault chambers
    { kind: 'wall', x: 365, y: 745, width: 28, height: 165 },
    { kind: 'wall', x: 795, y: 745, width: 28, height: 165 },
    { kind: 'wall', x: 580, y: 710, width: 200, height: 28 },
    { kind: 'wall', x: 205, y: 740, width: 165, height: 28 },
    { kind: 'sandbag', x: 580, y: 970, width: 108, height: 24 },
    { kind: 'crate', x: 990, y: 840, width: 48, height: 48 },
    { kind: 'barrel', x: 265, y: 870, width: 30, height: 30 },
    { kind: 'barrel', x: 965, y: 710, width: 30, height: 30 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 285,
        y: 455,
        facing: 0,
        patrol: [
          { x: 180, y: 455 },
          { x: 390, y: 455 },
        ],
      },
      {
        role: 'grenadier',
        x: 845,
        y: 455,
        facing: Math.PI,
        patrol: [
          { x: 745, y: 455 },
          { x: 955, y: 455 },
        ],
      },
      { role: 'assault', x: 465, y: 540, facing: -Math.PI / 2 },
      { role: 'assault', x: 695, y: 540, facing: -Math.PI / 2 },
      { role: 'grenadier', x: 235, y: 655, facing: -Math.PI / 2 },
      { role: 'assault', x: 895, y: 675, facing: -Math.PI / 2 },
      {
        role: 'grenadier',
        x: 495,
        y: 880,
        facing: Math.PI,
        patrol: [
          { x: 445, y: 880 },
          { x: 660, y: 880 },
        ],
      },
      { role: 'grenadier', x: 205, y: 245, hvt: true, facing: 0 },
      { role: 'grenadier', x: 955, y: 245, hvt: true, facing: Math.PI },
      { role: 'grenadier', x: 580, y: 820, hvt: true, facing: -Math.PI / 2 },
    ],
  ],
};
