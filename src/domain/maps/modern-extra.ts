import type { BattlefieldConfig } from './types';

// ==================== 2-4: MODERN MULTI-LANE PARKING DECK (1640x880, SW -> NE) ====================

export const MAP_MOD_4_PARKING_GARAGE: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'subway_station',
  stealthMode: true,
  width: 1640,
  height: 880,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.2,
    enemyDamageMult: 1.16,
    enemyFireRateMult: 1.13,
    enemySpeedMult: 1.08,
    enemyDetectMult: 1.08,
  },
  objectiveHint: 'SPEC-OPS: 지하 주차장, HVT 3명 제거 후 북동 출차 램프로 탈출하세요',
  playerSpawn: { x: 95, y: 780, hp: 130, speed: 142 },
  extractionZone: { x: 1545, y: 115, radius: 54 },
  allies: [
    { role: 'assault', x: 135, y: 730 },
    { role: 'rifleman', x: 135, y: 825 },
  ],
  zones: [
    { kind: 'indoor', x: 820, y: 440, width: 1600, height: 840 },
    // Three parallel horizontal driving aisles
    { kind: 'road_h', x: 820, y: 175, width: 1540, height: 118 },
    { kind: 'road_h', x: 820, y: 440, width: 1540, height: 118 },
    { kind: 'road_h', x: 820, y: 705, width: 1540, height: 118 },
    // Central security booth
    { kind: 'plaza', x: 820, y: 440, width: 220, height: 160 },
  ],
  covers: [
    // SW stairwell core blocking spawn (95, 780) with open east exit
    { kind: 'wall', x: 205, y: 810, width: 28, height: 120 },
    { kind: 'wall', x: 110, y: 640, width: 210, height: 28 },
    // Concrete ramp lane dividers between aisles
    { kind: 'wall', x: 480, y: 310, width: 220, height: 26 },
    { kind: 'wall', x: 1160, y: 310, width: 220, height: 26 },
    { kind: 'wall', x: 560, y: 570, width: 220, height: 26 },
    { kind: 'wall', x: 1120, y: 570, width: 220, height: 26 },
    // Structural garage columns
    { kind: 'wall', x: 350, y: 310, width: 36, height: 36 },
    { kind: 'wall', x: 820, y: 310, width: 36, height: 36 },
    { kind: 'wall', x: 1320, y: 310, width: 36, height: 36 },
    { kind: 'wall', x: 350, y: 570, width: 36, height: 36 },
    { kind: 'wall', x: 820, y: 570, width: 36, height: 36 },
    { kind: 'wall', x: 1320, y: 570, width: 36, height: 36 },
    // Realistic parked car rows across all 3 aisles
    { kind: 'car', x: 420, y: 705, width: 88, height: 44 },
    { kind: 'car', x: 640, y: 705, width: 88, height: 44 },
    { kind: 'car', x: 980, y: 705, width: 88, height: 44 },
    { kind: 'car', x: 1265, y: 705, width: 88, height: 44 },
    { kind: 'car', x: 315, y: 440, width: 88, height: 44 },
    { kind: 'car', x: 590, y: 440, width: 88, height: 44 },
    { kind: 'car', x: 1090, y: 440, width: 88, height: 44 },
    { kind: 'car', x: 1390, y: 440, width: 88, height: 44 },
    { kind: 'car', x: 455, y: 175, width: 88, height: 44 },
    { kind: 'car', x: 760, y: 175, width: 88, height: 44 },
    { kind: 'car', x: 1140, y: 175, width: 88, height: 44 },
    // Fuel barrels near central booth & east bays
    { kind: 'barrel', x: 820, y: 390, width: 28, height: 28 },
    { kind: 'barrel', x: 1245, y: 440, width: 28, height: 28 },
    { kind: 'crate', x: 1470, y: 690, width: 44, height: 44 },
  ],
  waves: [
    [
      {
        role: 'riot_shield',
        x: 525,
        y: 660,
        facing: Math.PI,
        patrol: [
          { x: 475, y: 635 },
          { x: 645, y: 635 },
        ],
      },
      { role: 'drone', x: 825, y: 705, facing: Math.PI },
      { role: 'riot_shield', x: 1135, y: 745, facing: Math.PI },
      {
        role: 'riot_shield',
        x: 725,
        y: 440,
        facing: Math.PI,
        patrol: [
          { x: 675, y: 440 },
          { x: 925, y: 440 },
        ],
      },
      { role: 'drone', x: 985, y: 440, facing: Math.PI },
      { role: 'drone', x: 1320, y: 175, facing: Math.PI },
      {
        role: 'riot_shield',
        x: 615,
        y: 175,
        facing: Math.PI,
        patrol: [
          { x: 545, y: 175 },
          { x: 675, y: 175 },
        ],
      },
      { role: 'riot_shield', x: 245, y: 175, hvt: true, facing: 0 },
      { role: 'riot_shield', x: 1465, y: 765, hvt: true, facing: Math.PI },
      { role: 'riot_shield', x: 955, y: 120, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 2-6: MODERN 3-PLATFORM OFFSHORE OIL RIG (1480x1180, SW -> NW) ====================

export const MAP_MOD_6_OIL_RIG: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'cargo_ship',
  stealthMode: true,
  width: 1480,
  height: 1180,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.24,
    enemyDamageMult: 1.2,
    enemyFireRateMult: 1.16,
    enemySpeedMult: 1.1,
    enemyDetectMult: 1.1,
  },
  objectiveHint: 'SPEC-OPS: 해상 시추선, HVT 3명 제거 후 북서 구명정 갑판으로 탈출하세요',
  playerSpawn: { x: 140, y: 1055, hp: 130, speed: 142 },
  extractionZone: { x: 140, y: 135, radius: 54 },
  allies: [
    { role: 'assault', x: 185, y: 1015 },
    { role: 'sniper', x: 105, y: 1095 },
  ],
  zones: [
    // Deep open ocean surrounding 3 steel rig platforms
    { kind: 'water', x: 740, y: 590, width: 1480, height: 1180 },
    // Platform 1: SW Helipad & Crew Quarters
    { kind: 'ship_deck', x: 355, y: 925, width: 610, height: 420 },
    // Platform 2: East Drilling Derrick Island
    { kind: 'ship_deck', x: 1145, y: 605, width: 570, height: 680 },
    // Platform 3: NW Control Tower Platform
    { kind: 'ship_deck', x: 355, y: 265, width: 610, height: 410 },
    { kind: 'plaza', x: 1145, y: 605, width: 250, height: 220 },
    { kind: 'indoor', x: 430, y: 265, width: 260, height: 210 },
    // Four narrow steel catwalk bridges connecting the platforms
    { kind: 'bridge', x: 760, y: 840, width: 210, height: 86 },
    { kind: 'bridge', x: 760, y: 365, width: 210, height: 86 },
    { kind: 'bridge', x: 250, y: 590, width: 92, height: 270 },
    { kind: 'bridge', x: 525, y: 590, width: 92, height: 270 },
  ],
  covers: [
    // Outer ocean borders
    { kind: 'water_block', x: 740, y: 28, width: 1480, height: 56 },
    { kind: 'water_block', x: 740, y: 1152, width: 1480, height: 56 },
    { kind: 'water_block', x: 25, y: 590, width: 50, height: 1180 },
    { kind: 'water_block', x: 1455, y: 590, width: 50, height: 1180 },
    // Ocean chasm separating SW & NW platforms (outside bridges at x:250 and x:525)
    { kind: 'water_block', x: 127, y: 590, width: 154, height: 250 },
    { kind: 'water_block', x: 387, y: 590, width: 184, height: 250 },
    { kind: 'water_block', x: 615, y: 590, width: 90, height: 250 },
    // Ocean chasm separating West platforms from East Derrick (outside bridges at y:365 & y:840)
    { kind: 'water_block', x: 760, y: 189, width: 200, height: 266 },
    { kind: 'water_block', x: 760, y: 602, width: 200, height: 390 },
    { kind: 'water_block', x: 760, y: 1004, width: 200, height: 242 },
    // SW Helipad bulkhead shielding spawn (140, 1055) with wide north-east exit
    { kind: 'wall', x: 265, y: 1045, width: 28, height: 135 },
    { kind: 'wall', x: 155, y: 905, width: 195, height: 28 },
    { kind: 'crate', x: 425, y: 995, width: 46, height: 46 },
    { kind: 'barrel', x: 545, y: 845, width: 30, height: 30 },
    { kind: 'sandbag', x: 390, y: 815, width: 96, height: 24 },
    // East Drilling Derrick covers
    { kind: 'wall', x: 1030, y: 455, width: 30, height: 140 },
    { kind: 'wall', x: 1255, y: 745, width: 30, height: 140 },
    { kind: 'crate', x: 1145, y: 495, width: 48, height: 48 },
    { kind: 'barrel', x: 1145, y: 605, width: 30, height: 30 },
    { kind: 'barrel', x: 1040, y: 790, width: 30, height: 30 },
    { kind: 'sandbag', x: 1295, y: 525, width: 26, height: 96 },
    // NW Control Tower platform covers
    { kind: 'wall', x: 300, y: 265, width: 28, height: 165 },
    { kind: 'wall', x: 560, y: 265, width: 28, height: 165 },
    { kind: 'crate', x: 430, y: 140, width: 44, height: 44 },
    { kind: 'barrel', x: 550, y: 425, width: 28, height: 28 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 455,
        y: 880,
        facing: Math.PI,
        patrol: [
          { x: 365, y: 880 },
          { x: 585, y: 880 },
        ],
      },
      { role: 'drone', x: 960, y: 830, facing: Math.PI },
      {
        role: 'assault',
        x: 1125,
        y: 825,
        facing: Math.PI,
        patrol: [
          { x: 995, y: 825 },
          { x: 1195, y: 825 },
        ],
      },
      { role: 'drone', x: 1320, y: 365, facing: Math.PI },
      { role: 'drone', x: 1085, y: 365, facing: Math.PI },
      {
        role: 'assault',
        x: 445,
        y: 415,
        facing: 0,
        patrol: [
          { x: 355, y: 415 },
          { x: 515, y: 415 },
        ],
      },
      { role: 'drone', x: 255, y: 365, facing: Math.PI / 2 },
      { role: 'assault', x: 1295, y: 615, hvt: true, facing: Math.PI },
      { role: 'assault', x: 1245, y: 315, hvt: true, facing: Math.PI },
      { role: 'assault', x: 430, y: 245, hvt: true, facing: Math.PI / 2 },
    ],
  ],
};

// ==================== 2-7: MODERN TWIN-LANE HIGHWAY OVERPASS (1880x720, SW -> NE) ====================

export const MAP_MOD_7_HIGHWAY_OVERPASS: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'bridge',
  stealthMode: true,
  width: 1880,
  height: 720,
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
  playerSpawn: { x: 95, y: 545, hp: 130, speed: 142 },
  extractionZone: { x: 1785, y: 175, radius: 52 },
  allies: [],
  zones: [
    // Deep drop-offs above and below the elevated expressway
    { kind: 'water', x: 940, y: 32, width: 1880, height: 64 },
    { kind: 'water', x: 940, y: 688, width: 1880, height: 64 },
    // Twin-lane highway carriageways
    { kind: 'road_h', x: 940, y: 200, width: 1860, height: 240 },
    { kind: 'road_h', x: 940, y: 520, width: 1860, height: 240 },
    // East toll plaza fortress
    { kind: 'plaza', x: 1595, y: 360, width: 420, height: 540 },
  ],
  covers: [
    // Drop-off railings
    { kind: 'water_block', x: 940, y: 32, width: 1880, height: 64 },
    { kind: 'water_block', x: 940, y: 688, width: 1880, height: 64 },
    // Westbound service divider shielding spawn (95, 545) with open south exit
    { kind: 'wall', x: 220, y: 505, width: 28, height: 140 },
    { kind: 'wall', x: 120, y: 415, width: 220, height: 28 },
    // Central concrete median barrier with 4 tactical crossover gaps
    { kind: 'wall', x: 460, y: 360, width: 250, height: 26 },
    { kind: 'wall', x: 860, y: 360, width: 230, height: 26 },
    { kind: 'wall', x: 1240, y: 360, width: 210, height: 26 },
    // Staggered multi-car highway traffic pileup
    { kind: 'car', x: 420, y: 525, width: 88, height: 44 },
    { kind: 'car', x: 640, y: 485, width: 88, height: 44 },
    { kind: 'wreck', x: 845, y: 555, width: 92, height: 48 },
    { kind: 'car', x: 1090, y: 500, width: 88, height: 44 },
    { kind: 'car', x: 1320, y: 545, width: 88, height: 44 },
    { kind: 'car', x: 545, y: 195, width: 88, height: 44 },
    { kind: 'car', x: 760, y: 235, width: 88, height: 44 },
    { kind: 'wreck', x: 1020, y: 185, width: 92, height: 48 },
    { kind: 'car', x: 1265, y: 225, width: 88, height: 44 },
    // Explosive fuel drums
    { kind: 'barrel', x: 530, y: 550, width: 28, height: 28 },
    { kind: 'barrel', x: 965, y: 515, width: 28, height: 28 },
    { kind: 'barrel', x: 905, y: 205, width: 28, height: 28 },
    // East 3-booth toll plaza fortress
    { kind: 'wall', x: 1485, y: 185, width: 34, height: 115 },
    { kind: 'wall', x: 1485, y: 360, width: 34, height: 115 },
    { kind: 'wall', x: 1485, y: 535, width: 34, height: 115 },
    { kind: 'sandbag', x: 1605, y: 275, width: 26, height: 92 },
    { kind: 'sandbag', x: 1605, y: 455, width: 26, height: 92 },
    { kind: 'crate', x: 1685, y: 545, width: 46, height: 46 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 560,
        y: 445,
        facing: Math.PI,
        patrol: [
          { x: 475, y: 445 },
          { x: 665, y: 445 },
        ],
      },
      { role: 'grenadier', x: 755, y: 555, facing: Math.PI },
      { role: 'assault', x: 965, y: 440, facing: Math.PI },
      {
        role: 'assault',
        x: 1190,
        y: 475,
        facing: Math.PI,
        patrol: [
          { x: 1125, y: 440 },
          { x: 1265, y: 440 },
        ],
      },
      {
        role: 'assault',
        x: 680,
        y: 160,
        facing: Math.PI,
        patrol: [
          { x: 605, y: 160 },
          { x: 845, y: 160 },
        ],
      },
      { role: 'grenadier', x: 1165, y: 220, facing: Math.PI },
      { role: 'assault', x: 1625, y: 165, facing: Math.PI },
      { role: 'grenadier', x: 925, y: 270, hvt: true, facing: Math.PI },
      { role: 'grenadier', x: 1695, y: 360, hvt: true, facing: Math.PI },
      { role: 'grenadier', x: 1595, y: 575, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 2-8: MODERN DIPLOMATIC EMBASSY COMPLEX (1460x1140, E -> NW) ====================

export const MAP_MOD_8_EMBASSY_RAID: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'urban_specops',
  stealthMode: true,
  width: 1460,
  height: 1140,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.28,
    enemyDamageMult: 1.24,
    enemyFireRateMult: 1.19,
    enemySpeedMult: 1.12,
    enemyDetectMult: 1.12,
  },
  objectiveHint: 'SPEC-OPS: 대사관 구출 작전, HVT 3명 제거 후 북서 후문으로 탈출하세요',
  playerSpawn: { x: 1365, y: 570, hp: 130, speed: 142 },
  extractionZone: { x: 110, y: 115, radius: 52 },
  allies: [
    { role: 'assault', x: 1335, y: 505 },
    { role: 'rifleman', x: 1335, y: 635 },
  ],
  zones: [
    // East front courtyard & driveway
    { kind: 'plaza', x: 1120, y: 570, width: 420, height: 820 },
    { kind: 'road_v', x: 1160, y: 570, width: 120, height: 1080 },
    // Large asymmetric multi-room Embassy building (west half)
    { kind: 'indoor', x: 520, y: 570, width: 760, height: 900 },
    // Rear diplomatic garden path
    { kind: 'plaza', x: 115, y: 205, width: 180, height: 340 },
  ],
  covers: [
    // East service alley wall shielding spawn (1365, 570) with wide north/south exits
    { kind: 'wall', x: 1265, y: 570, width: 28, height: 220 },
    { kind: 'wall', x: 1405, y: 420, width: 110, height: 28 },
    { kind: 'wall', x: 1405, y: 720, width: 110, height: 28 },
    // Courtyard armored diplomat SUVs & guardhouse barricades
    { kind: 'car', x: 1065, y: 315, width: 92, height: 46 },
    { kind: 'car', x: 1065, y: 825, width: 92, height: 46 },
    { kind: 'sandbag', x: 1020, y: 570, width: 26, height: 102 },
    { kind: 'barrel', x: 965, y: 425, width: 28, height: 28 },
    { kind: 'barrel', x: 965, y: 715, width: 28, height: 28 },
    // Embassy outer east facade (with north, center, south entrances)
    { kind: 'wall', x: 895, y: 215, width: 28, height: 190 },
    { kind: 'wall', x: 895, y: 570, width: 28, height: 190 },
    { kind: 'wall', x: 895, y: 925, width: 28, height: 190 },
    // Interior multi-room partitions: Visa Hall, Security Room, Lobby, Ambassador Suite
    { kind: 'wall', x: 645, y: 335, width: 26, height: 195 },
    { kind: 'wall', x: 645, y: 805, width: 26, height: 195 },
    { kind: 'wall', x: 465, y: 410, width: 220, height: 26 },
    { kind: 'wall', x: 465, y: 730, width: 220, height: 26 },
    { kind: 'wall', x: 355, y: 230, width: 26, height: 185 },
    { kind: 'wall', x: 355, y: 910, width: 26, height: 185 },
    { kind: 'sandbag', x: 525, y: 570, width: 26, height: 96 },
    { kind: 'crate', x: 245, y: 570, width: 46, height: 46 },
    { kind: 'crate', x: 755, y: 240, width: 44, height: 44 },
    { kind: 'barrel', x: 485, y: 245, width: 28, height: 28 },
    { kind: 'crate', x: 755, y: 900, width: 44, height: 44 },
  ],
  waves: [
    [
      {
        role: 'riot_shield',
        x: 965,
        y: 570,
        facing: 0,
        patrol: [
          { x: 965, y: 485 },
          { x: 965, y: 655 },
        ],
      },
      { role: 'riot_shield', x: 1095, y: 430, facing: 0 },
      { role: 'laser_sniper', x: 775, y: 570, facing: 0 },
      {
        role: 'riot_shield',
        x: 525,
        y: 315,
        facing: 0,
        patrol: [
          { x: 435, y: 315 },
          { x: 585, y: 315 },
        ],
      },
      {
        role: 'riot_shield',
        x: 525,
        y: 830,
        facing: 0,
        patrol: [
          { x: 435, y: 830 },
          { x: 585, y: 830 },
        ],
      },
      { role: 'laser_sniper', x: 425, y: 570, facing: 0 },
      { role: 'laser_sniper', x: 245, y: 355, facing: 0 },
      { role: 'riot_shield', x: 760, y: 155, hvt: true, facing: Math.PI / 2 },
      { role: 'riot_shield', x: 760, y: 980, hvt: true, facing: -Math.PI / 2 },
      { role: 'riot_shield', x: 245, y: 865, hvt: true, facing: 0 },
    ],
  ],
};

// ==================== 2-9: MODERN AIRBASE 3-HANGAR APRON (1780x1060, SW -> NE) ====================

export const MAP_MOD_9_AIRBASE_TARMAC: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'crossroad',
  stealthMode: true,
  width: 1780,
  height: 1060,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.3,
    enemyDamageMult: 1.26,
    enemyFireRateMult: 1.2,
    enemySpeedMult: 1.13,
    enemyDetectMult: 1.13,
  },
  objectiveHint: 'SPEC-OPS: 공군 기지 활주로, HVT 3명 제거 후 북동 수송기 구역으로 탈출하세요',
  playerSpawn: { x: 105, y: 950, hp: 135, speed: 144 },
  extractionZone: { x: 1675, y: 125, radius: 54 },
  allies: [],
  zones: [
    // Wide central runway slicing horizontally across the apron
    { kind: 'road_h', x: 890, y: 530, width: 1760, height: 185 },
    // 3 staggered open-bay aircraft hangars
    { kind: 'indoor', x: 460, y: 205, width: 380, height: 250 },
    { kind: 'indoor', x: 880, y: 860, width: 390, height: 240 },
    { kind: 'indoor', x: 1275, y: 205, width: 380, height: 250 },
    // SE Control Tower compound
    { kind: 'plaza', x: 1525, y: 860, width: 320, height: 250 },
  ],
  covers: [
    // SW perimeter guardhouse concealing spawn (105, 950) with open east exit
    { kind: 'wall', x: 225, y: 985, width: 28, height: 120 },
    { kind: 'wall', x: 115, y: 805, width: 220, height: 28 },
    // NW Hangar 1 walls
    { kind: 'wall', x: 270, y: 205, width: 28, height: 195 },
    { kind: 'wall', x: 650, y: 205, width: 28, height: 195 },
    { kind: 'crate', x: 460, y: 165, width: 48, height: 48 },
    // South-Center Hangar 2 walls
    { kind: 'wall', x: 685, y: 860, width: 28, height: 190 },
    { kind: 'wall', x: 1075, y: 860, width: 28, height: 190 },
    { kind: 'barrel', x: 880, y: 810, width: 30, height: 30 },
    // NE Hangar 3 walls
    { kind: 'wall', x: 1085, y: 205, width: 28, height: 195 },
    { kind: 'wall', x: 1465, y: 205, width: 28, height: 195 },
    { kind: 'crate', x: 1275, y: 165, width: 48, height: 48 },
    // Runway fuel trucks, blast barriers & munitions stacks
    { kind: 'car', x: 475, y: 530, width: 94, height: 46 },
    { kind: 'car', x: 880, y: 530, width: 94, height: 46 },
    { kind: 'car', x: 1265, y: 530, width: 94, height: 46 },
    { kind: 'barrel', x: 565, y: 490, width: 30, height: 30 },
    { kind: 'barrel', x: 970, y: 570, width: 30, height: 30 },
    { kind: 'barrel', x: 1355, y: 490, width: 30, height: 30 },
    { kind: 'sandbag', x: 345, y: 690, width: 100, height: 24 },
    { kind: 'sandbag', x: 1375, y: 745, width: 100, height: 24 },
    { kind: 'wall', x: 1495, y: 745, width: 28, height: 120 },
    { kind: 'crate', x: 1585, y: 640, width: 48, height: 48 },
    { kind: 'crate', x: 750, y: 365, width: 48, height: 48 },
  ],
  waves: [
    [
      {
        role: 'drone',
        x: 625,
        y: 660,
        facing: Math.PI,
        patrol: [
          { x: 465, y: 660 },
          { x: 785, y: 660 },
        ],
      },
      {
        role: 'drone',
        x: 640,
        y: 530,
        facing: Math.PI,
        patrol: [
          { x: 585, y: 530 },
          { x: 765, y: 530 },
        ],
      },
      { role: 'laser_sniper', x: 1075, y: 530, facing: Math.PI },
      {
        role: 'drone',
        x: 1125,
        y: 395,
        facing: Math.PI,
        patrol: [
          { x: 895, y: 395 },
          { x: 1335, y: 395 },
        ],
      },
      { role: 'drone', x: 1320, y: 675, facing: Math.PI },
      { role: 'laser_sniper', x: 1555, y: 385, facing: Math.PI },
      { role: 'drone', x: 1565, y: 765, facing: Math.PI },
      { role: 'laser_sniper', x: 460, y: 265, hvt: true, facing: Math.PI / 2 },
      { role: 'laser_sniper', x: 880, y: 905, hvt: true, facing: -Math.PI / 2 },
      { role: 'laser_sniper', x: 1275, y: 265, hvt: true, facing: Math.PI / 2 },
    ],
  ],
};
