import type { BattlefieldConfig } from './types';

// ==================== 2-1: MODERN ASYMMETRIC CANAL & DOCKYARD (1760x980, NW -> East) ====================

export const MAP_MOD_1_BRIDGE_PUSH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'bridge',
  stealthMode: true,
  width: 1760,
  height: 980,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.14,
    enemyDamageMult: 1.1,
    enemyFireRateMult: 1.08,
    enemySpeedMult: 1.05,
    enemyDetectMult: 1.05,
  },
  objectiveHint: 'SPEC-OPS: 운하 교량과 컨테이너 부두, HVT 2명 제거 후 동쪽 부두로 탈출하세요',
  playerSpawn: { x: 120, y: 155, hp: 125, speed: 142 },
  extractionZone: { x: 1650, y: 500, radius: 58 },
  allies: [{ role: 'assault', x: 175, y: 195 }],
  zones: [
    // Asymmetric vertical canal
    { kind: 'water', x: 760, y: 490, width: 170, height: 980 },
    // Wide North highway overpass vs narrow South dock footbridge
    { kind: 'road_h', x: 480, y: 220, width: 820, height: 124 },
    { kind: 'road_h', x: 1240, y: 220, width: 780, height: 124 },
    { kind: 'bridge', x: 760, y: 220, width: 220, height: 146 },
    { kind: 'bridge', x: 760, y: 795, width: 220, height: 96 },
    // SW customs warehouse
    { kind: 'indoor', x: 350, y: 690, width: 320, height: 220 },
    // East shipping-container dockyard plaza
    { kind: 'plaza', x: 1250, y: 550, width: 520, height: 480 },
    // NE Toll Office (HVT #1) & SE Pier Warehouse (HVT #2)
    { kind: 'indoor', x: 1550, y: 195, width: 300, height: 210 },
    { kind: 'indoor', x: 1545, y: 810, width: 310, height: 220 },
  ],
  covers: [
    // Canal water blockers strictly outside bridges
    { kind: 'water_block', x: 760, y: 73, width: 170, height: 146 },
    { kind: 'water_block', x: 760, y: 520, width: 170, height: 454 },
    { kind: 'water_block', x: 760, y: 912, width: 170, height: 136 },
    // NW overpass retaining walls sealing (120, 155) on frame 0
    { kind: 'wall', x: 275, y: 120, width: 32, height: 240 },
    { kind: 'wall', x: 95, y: 310, width: 190, height: 28 },
    { kind: 'wall', x: 410, y: 260, width: 30, height: 240 },
    // SW customs house
    { kind: 'wall', x: 190, y: 685, width: 28, height: 175 },
    { kind: 'wall', x: 350, y: 580, width: 260, height: 28 },
    { kind: 'car', x: 495, y: 455, width: 90, height: 46 },
    // North highway bridge vehicles & Jersey barriers
    { kind: 'car', x: 755, y: 195, width: 88, height: 44 },
    { kind: 'wreck', x: 960, y: 270, width: 84, height: 48 },
    { kind: 'sandbag', x: 615, y: 220, width: 26, height: 84 },
    { kind: 'sandbag', x: 615, y: 795, width: 26, height: 74 },
    { kind: 'barrel', x: 880, y: 745, width: 30, height: 30 },
    // East dockyard shipping container maze
    { kind: 'wall', x: 1095, y: 430, width: 36, height: 155 },
    { kind: 'wall', x: 1215, y: 560, width: 165, height: 34 },
    { kind: 'crate', x: 1350, y: 390, width: 52, height: 52 },
    { kind: 'crate', x: 1125, y: 685, width: 52, height: 52 },
    { kind: 'car', x: 1330, y: 690, width: 90, height: 44 },
    { kind: 'barrel', x: 1245, y: 465, width: 30, height: 30 },
    // NE Toll Office (HVT #1)
    { kind: 'wall', x: 1400, y: 195, width: 28, height: 160 },
    { kind: 'wall', x: 1550, y: 300, width: 245, height: 28 },
    { kind: 'barrel', x: 1465, y: 235, width: 30, height: 30 },
    // SE Pier Warehouse (HVT #2)
    { kind: 'wall', x: 1390, y: 810, width: 28, height: 165 },
    { kind: 'wall', x: 1545, y: 700, width: 255, height: 28 },
    { kind: 'crate', x: 1455, y: 865, width: 46, height: 46 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 540,
        y: 220,
        facing: Math.PI,
        patrol: [
          { x: 485, y: 220 },
          { x: 585, y: 220 },
        ],
      },
      { role: 'rifleman', x: 465, y: 625, facing: -Math.PI / 2 },
      {
        role: 'assault',
        x: 345,
        y: 845,
        facing: Math.PI,
        patrol: [
          { x: 285, y: 845 },
          { x: 445, y: 845 },
        ],
      },
      { role: 'rifleman', x: 565, y: 795, facing: Math.PI },
      { role: 'assault', x: 965, y: 185, facing: Math.PI },
      { role: 'rifleman', x: 965, y: 810, facing: Math.PI },
      { role: 'assault', x: 1185, y: 465, facing: Math.PI },
      { role: 'assault', x: 1195, y: 275, facing: Math.PI },
      { role: 'assault', x: 1265, y: 650, facing: Math.PI },
      { role: 'rifleman', x: 1435, y: 495, facing: Math.PI },
      // 2 dockyard HVTs
      { role: 'assault', x: 1580, y: 185, hvt: true, facing: Math.PI },
      { role: 'assault', x: 1570, y: 810, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 2-2: MODERN URBAN 4-BUILDING SAFEHOUSE (1440x1120, SW -> NE/SE) ====================

export const MAP_MOD_2_SAFEHOUSE_STEALTH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'urban_specops',
  stealthMode: true,
  width: 1440,
  height: 1120,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.16,
    enemyDamageMult: 1.12,
    enemyFireRateMult: 1.1,
    enemySpeedMult: 1.06,
    enemyDetectMult: 1.06,
  },
  objectiveHint: 'SPEC-OPS: 시가 4개 건물 침투, HVT 3명 제거 후 동쪽 대로로 탈출하세요',
  playerSpawn: { x: 110, y: 1005, hp: 125, speed: 142 },
  extractionZone: { x: 1320, y: 515, radius: 56 },
  allies: [],
  zones: [
    // L-shaped city avenues
    { kind: 'road_h', x: 720, y: 515, width: 1440, height: 145 },
    { kind: 'road_v', x: 790, y: 560, width: 140, height: 1120 },
    // Building 1: NW Police Precinct (HVT #1)
    { kind: 'indoor', x: 350, y: 240, width: 390, height: 270 },
    // Building 2: Center-South Market Courtyard
    { kind: 'plaza', x: 640, y: 825, width: 320, height: 240 },
    // Building 3: NE Comms Hub (HVT #2)
    { kind: 'indoor', x: 1130, y: 225, width: 360, height: 270 },
    // Building 4: SE Safehouse Villa (HVT #3)
    { kind: 'indoor', x: 1155, y: 855, width: 370, height: 300 },
  ],
  covers: [
    // SW alley nook sealing (110, 1005) on frame 0
    { kind: 'wall', x: 110, y: 880, width: 220, height: 28 },
    { kind: 'wall', x: 245, y: 935, width: 28, height: 120 },
    { kind: 'wall', x: 385, y: 1015, width: 28, height: 210 },
    // Building 1: NW Police Precinct
    { kind: 'wall', x: 155, y: 235, width: 28, height: 195 },
    { kind: 'wall', x: 350, y: 375, width: 230, height: 26 },
    { kind: 'wall', x: 545, y: 185, width: 28, height: 145 },
    { kind: 'wall', x: 355, y: 215, width: 24, height: 115 },
    { kind: 'barrel', x: 465, y: 295, width: 30, height: 30 },
    // Street parked cars & Jersey barriers
    { kind: 'car', x: 420, y: 515, width: 92, height: 46 },
    { kind: 'car', x: 790, y: 355, width: 46, height: 92 },
    { kind: 'car', x: 965, y: 515, width: 92, height: 46 },
    { kind: 'sandbag', x: 225, y: 610, width: 82, height: 24 },
    // Market Courtyard stalls
    { kind: 'crate', x: 550, y: 785, width: 46, height: 46 },
    { kind: 'crate', x: 650, y: 870, width: 46, height: 46 },
    { kind: 'sandbag', x: 745, y: 730, width: 92, height: 24 },
    { kind: 'barrel', x: 585, y: 915, width: 30, height: 30 },
    // Building 3: NE Comms Hub
    { kind: 'wall', x: 950, y: 215, width: 28, height: 190 },
    { kind: 'wall', x: 1140, y: 360, width: 245, height: 26 },
    { kind: 'wall', x: 1110, y: 185, width: 24, height: 120 },
    { kind: 'crate', x: 1020, y: 295, width: 44, height: 44 },
    // Building 4: SE Safehouse Villa with garage car
    { kind: 'wall', x: 970, y: 840, width: 30, height: 205 },
    { kind: 'wall', x: 1165, y: 705, width: 250, height: 28 },
    { kind: 'wall', x: 1150, y: 1005, width: 280, height: 28 },
    { kind: 'car', x: 1065, y: 920, width: 86, height: 42 },
    { kind: 'barrel', x: 1275, y: 775, width: 30, height: 30 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 420,
        y: 195,
        facing: Math.PI / 2,
        patrol: [
          { x: 405, y: 155 },
          { x: 485, y: 225 },
        ],
      },
      { role: 'rifleman', x: 255, y: 465, facing: Math.PI / 2 },
      {
        role: 'assault',
        x: 565,
        y: 675,
        facing: Math.PI,
        patrol: [
          { x: 495, y: 675 },
          { x: 695, y: 675 },
        ],
      },
      { role: 'rifleman', x: 655, y: 805, facing: Math.PI },
      { role: 'rifleman', x: 785, y: 615, facing: Math.PI },
      { role: 'rifleman', x: 790, y: 175, facing: Math.PI / 2 },
      { role: 'assault', x: 1045, y: 175, facing: Math.PI },
      { role: 'rifleman', x: 1095, y: 445, facing: Math.PI },
      { role: 'assault', x: 1085, y: 625, facing: Math.PI },
      { role: 'rifleman', x: 1055, y: 775, facing: Math.PI },
      // 3 urban safehouse HVTs
      { role: 'assault', x: 265, y: 215, hvt: true, facing: 0 },
      { role: 'assault', x: 1215, y: 195, hvt: true, facing: Math.PI },
      { role: 'assault', x: 1245, y: 895, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 2-3: MODERN SUBWAY TRANSFER STATION (1360x880, NW -> E/SE) ====================

export const MAP_MOD_3_SUBWAY_STATION: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'subway_station',
  stealthMode: true,
  width: 1360,
  height: 880,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.18,
    enemyDamageMult: 1.14,
    enemyFireRateMult: 1.11,
    enemySpeedMult: 1.07,
    enemyDetectMult: 1.07,
  },
  objectiveHint: 'SPEC-OPS: 지하철 환승역, HVT 3명 제거 후 동쪽 승강장 출구로 탈출하세요',
  playerSpawn: { x: 110, y: 130, hp: 130, speed: 142 },
  extractionZone: { x: 1245, y: 270, radius: 54 },
  allies: [],
  zones: [
    // Tiled station platforms
    { kind: 'indoor', x: 680, y: 185, width: 1320, height: 320 },
    { kind: 'indoor', x: 680, y: 695, width: 1320, height: 320 },
    // Central sunken subway rail bed
    { kind: 'subway_track', x: 680, y: 440, width: 1320, height: 180 },
    // Pedestrian crosswalk bridges
    { kind: 'bridge', x: 460, y: 440, width: 120, height: 210 },
    { kind: 'bridge', x: 960, y: 440, width: 120, height: 210 },
  ],
  covers: [
    // NW ticket hall sealing (110, 130) on frame 0
    { kind: 'wall', x: 235, y: 110, width: 28, height: 220 },
    { kind: 'wall', x: 85, y: 255, width: 170, height: 28 },
    { kind: 'wall', x: 210, y: 360, width: 240, height: 28 },
    // Stopped subway train cars blocking track center
    { kind: 'wall', x: 710, y: 440, width: 250, height: 52 },
    { kind: 'wall', x: 1185, y: 440, width: 210, height: 52 },
    // Platform pillars & turnstiles
    { kind: 'wall', x: 470, y: 200, width: 42, height: 42 },
    { kind: 'wall', x: 730, y: 200, width: 42, height: 42 },
    { kind: 'wall', x: 980, y: 200, width: 42, height: 42 },
    { kind: 'wall', x: 470, y: 680, width: 42, height: 42 },
    { kind: 'wall', x: 730, y: 680, width: 42, height: 42 },
    { kind: 'wall', x: 980, y: 680, width: 42, height: 42 },
    { kind: 'sandbag', x: 580, y: 295, width: 82, height: 22 },
    { kind: 'sandbag', x: 850, y: 585, width: 82, height: 22 },
    { kind: 'barrel', x: 635, y: 645, width: 28, height: 28 },
    { kind: 'barrel', x: 1095, y: 255, width: 28, height: 28 },
    { kind: 'crate', x: 385, y: 745, width: 44, height: 44 },
    // NE & SE security offices (HVTs)
    { kind: 'wall', x: 1135, y: 155, width: 28, height: 155 },
    { kind: 'wall', x: 1135, y: 725, width: 28, height: 155 },
  ],
  waves: [
    [
      {
        role: 'riot_shield',
        x: 560,
        y: 195,
        facing: Math.PI,
        patrol: [
          { x: 525, y: 195 },
          { x: 645, y: 195 },
        ],
      },
      { role: 'riot_shield', x: 645, y: 695, facing: Math.PI },
      { role: 'riot_shield', x: 1055, y: 440, facing: Math.PI },
      { role: 'assault', x: 835, y: 245, facing: Math.PI },
      { role: 'assault', x: 835, y: 655, facing: Math.PI },
      { role: 'riot_shield', x: 960, y: 440, facing: Math.PI },
      { role: 'assault', x: 485, y: 765, facing: -Math.PI / 2 },
      // 3 station HVTs
      { role: 'riot_shield', x: 1235, y: 155, hvt: true, facing: Math.PI },
      { role: 'riot_shield', x: 1235, y: 725, hvt: true, facing: Math.PI },
      { role: 'riot_shield', x: 245, y: 745, hvt: true, facing: 0 },
    ],
  ],
};

// ==================== 2-4: MODERN STORM CARGO SHIP (1500x820, SW -> E) ====================

export const MAP_MOD_4_CARGO_SHIP: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'cargo_ship',
  stealthMode: true,
  width: 1500,
  height: 820,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.22,
    enemyDamageMult: 1.18,
    enemyFireRateMult: 1.15,
    enemySpeedMult: 1.09,
    enemyDetectMult: 1.09,
  },
  objectiveHint: 'SPEC-OPS: 폭풍 속 화물선, HVT 3명 제거 후 선미 헬기패드로 탈출하세요',
  playerSpawn: { x: 115, y: 705, hp: 130, speed: 142 },
  extractionZone: { x: 1385, y: 410, radius: 54 },
  allies: [],
  zones: [
    // Surrounding ocean
    { kind: 'water', x: 750, y: 410, width: 1500, height: 820 },
    // Steel cargo ship deck hull
    { kind: 'ship_deck', x: 750, y: 410, width: 1380, height: 700 },
    // Bridge cabin interior (east stern)
    { kind: 'indoor', x: 1305, y: 410, width: 250, height: 520 },
  ],
  covers: [
    // Outer ocean blockers along top/bottom rail
    { kind: 'water_block', x: 750, y: 30, width: 1500, height: 60 },
    { kind: 'water_block', x: 750, y: 790, width: 1500, height: 60 },
    // SW bow staging bulkhead sealing (115, 705) on frame 0
    { kind: 'wall', x: 95, y: 590, width: 190, height: 28 },
    { kind: 'wall', x: 240, y: 705, width: 28, height: 185 },
    { kind: 'wall', x: 265, y: 495, width: 220, height: 28 },
    { kind: 'wall', x: 410, y: 620, width: 28, height: 240 },
    // Shipping container maze across main deck
    { kind: 'wall', x: 350, y: 240, width: 190, height: 56 },
    { kind: 'wall', x: 640, y: 195, width: 56, height: 175 },
    { kind: 'wall', x: 640, y: 575, width: 56, height: 175 },
    { kind: 'wall', x: 870, y: 365, width: 195, height: 56 },
    { kind: 'wall', x: 1030, y: 195, width: 185, height: 52 },
    { kind: 'wall', x: 1030, y: 620, width: 185, height: 52 },
    { kind: 'crate', x: 520, y: 385, width: 52, height: 52 },
    { kind: 'crate', x: 770, y: 515, width: 52, height: 52 },
    { kind: 'barrel', x: 760, y: 255, width: 30, height: 30 },
    { kind: 'barrel', x: 980, y: 495, width: 30, height: 30 },
    { kind: 'barrel', x: 1150, y: 345, width: 30, height: 30 },
    // Stern bridge cabin walls
    { kind: 'wall', x: 1185, y: 255, width: 28, height: 165 },
    { kind: 'wall', x: 1185, y: 565, width: 28, height: 165 },
  ],
  waves: [
    [
      { role: 'laser_sniper', x: 1120, y: 410, facing: Math.PI },
      { role: 'laser_sniper', x: 855, y: 165, facing: Math.PI },
      {
        role: 'rifleman',
        x: 555,
        y: 285,
        facing: Math.PI,
        patrol: [
          { x: 485, y: 285 },
          { x: 585, y: 285 },
        ],
      },
      {
        role: 'rifleman',
        x: 905,
        y: 655,
        facing: Math.PI,
        patrol: [
          { x: 745, y: 655 },
          { x: 905, y: 655 },
        ],
      },
      { role: 'laser_sniper', x: 745, y: 385, facing: Math.PI },
      { role: 'rifleman', x: 640, y: 385, facing: Math.PI },
      { role: 'rifleman', x: 1085, y: 295, facing: Math.PI },
      // 3 ship officer HVTs
      { role: 'laser_sniper', x: 1320, y: 245, hvt: true, facing: Math.PI },
      { role: 'laser_sniper', x: 1320, y: 575, hvt: true, facing: Math.PI },
      { role: 'laser_sniper', x: 475, y: 140, hvt: true, facing: Math.PI / 2 },
    ],
  ],
};

// ==================== 2-5: MODERN CROSSROAD PLAZA DOMINATION (Fixed 960x580) ====================

export const MAP_MOD_3_CROSSROAD_DOM: BattlefieldConfig = {
  mode: 'domination',
  theater: 'crossroad',
  fixedCamera: true,
  width: 960,
  height: 580,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.15,
    enemyDamageMult: 1.12,
    enemyFireRateMult: 1.08,
    enemySpeedMult: 1.05,
    enemyDetectMult: 1.05,
  },
  objectiveHint: '고정 화면 4거리: A, B, C 거점을 점령해 300점을 선취하세요',
  playerSpawn: { x: 96, y: 290, hp: 150, speed: 142 },
  allies: [
    { role: 'rifleman', x: 86, y: 180 },
    { role: 'rifleman', x: 86, y: 400 },
    { role: 'assault', x: 165, y: 290 },
  ],
  allyReinforcePoints: [
    { x: 76, y: 150 },
    { x: 76, y: 430 },
  ],
  enemyReinforcePoints: [
    { x: 884, y: 150 },
    { x: 884, y: 430 },
  ],
  dominationPoints: [
    { id: 'A', label: 'A', x: 360, y: 115, radius: 66 },
    { id: 'B', label: 'B', x: 480, y: 290, radius: 74 },
    { id: 'C', label: 'C', x: 600, y: 465, radius: 66 },
  ],
  zones: [
    // Urban 4-way crossroad
    { kind: 'road_h', x: 480, y: 290, width: 960, height: 120 },
    { kind: 'road_v', x: 480, y: 290, width: 120, height: 580 },
    // Central intersection plaza
    { kind: 'plaza', x: 480, y: 290, width: 220, height: 220 },
    // NW & SE courtyard indoor pads
    { kind: 'indoor', x: 360, y: 115, width: 190, height: 130 },
    { kind: 'indoor', x: 600, y: 465, width: 190, height: 130 },
  ],
  covers: [
    // Corner tactical building walls
    { kind: 'wall', x: 245, y: 175, width: 30, height: 95 },
    { kind: 'wall', x: 715, y: 405, width: 30, height: 95 },
    { kind: 'wall', x: 660, y: 165, width: 88, height: 26 },
    { kind: 'wall', x: 300, y: 415, width: 88, height: 26 },
    // Central crossroad wrecks & explosive parked cars
    { kind: 'wreck', x: 415, y: 240, width: 64, height: 38 },
    { kind: 'wreck', x: 545, y: 340, width: 64, height: 38 },
    { kind: 'car', x: 235, y: 315, width: 78, height: 40 },
    { kind: 'car', x: 725, y: 265, width: 78, height: 40 },
    // Jersey barriers
    { kind: 'sandbag', x: 345, y: 190, width: 68, height: 22 },
    { kind: 'sandbag', x: 615, y: 390, width: 68, height: 22 },
    { kind: 'barrel', x: 480, y: 170, width: 26, height: 26 },
    { kind: 'barrel', x: 480, y: 410, width: 26, height: 26 },
    { kind: 'crate', x: 185, y: 110, width: 36, height: 36 },
    { kind: 'crate', x: 775, y: 470, width: 36, height: 36 },
  ],
  waves: [
    [
      { role: 'assault', x: 865, y: 150 },
      { role: 'assault', x: 865, y: 290 },
      { role: 'assault', x: 865, y: 430 },
      { role: 'riot_shield', x: 790, y: 210 },
      { role: 'laser_sniper', x: 890, y: 370 },
    ],
  ],
};
