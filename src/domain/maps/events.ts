import type { BattlefieldConfig } from './types';

// ==================== EV-1: WWII NORMANDY BEACH LANDING (Vertical S -> N) ====================

export const MAP_WW2_1_BEACH: BattlefieldConfig = {
  mode: 'assault',
  theater: 'beach',
  width: 1080,
  height: 1460,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.5,
    enemyDamageMult: 1.25,
    enemyFireRateMult: 1.15,
    enemySpeedMult: 1.0,
    enemyDetectMult: 1.0,
  },
  objectiveHint: 'WAVE 1: 아군 상륙 부대와 함께 MG42 진지를 돌파하고 북쪽 요새를 점령하세요',
  playerSpawn: { x: 540, y: 1300, hp: 160, speed: 138 },
  allies: [
    { role: 'rifleman', x: 190, y: 1320 },
    { role: 'rifleman', x: 295, y: 1280 },
    { role: 'assault', x: 385, y: 1325 },
    { role: 'rifleman', x: 470, y: 1265 },
    { role: 'assault', x: 540, y: 1355 },
    { role: 'rifleman', x: 615, y: 1265 },
    { role: 'assault', x: 695, y: 1325 },
    { role: 'rifleman', x: 785, y: 1280 },
    { role: 'assault', x: 890, y: 1320 },
    { role: 'rifleman', x: 340, y: 1350 },
  ],
  allyReinforcePoints: [
    { x: 200, y: 1340 },
    { x: 370, y: 1345 },
    { x: 540, y: 1350 },
    { x: 710, y: 1345 },
    { x: 880, y: 1340 },
  ],
  captureZone: { x: 540, y: 185, radius: 92 },
  zones: [
    // Sea shoreline at south
    { kind: 'water', x: 540, y: 1418, width: 1080, height: 84 },
    // Wide Normandy sand beach
    { kind: 'sand', x: 540, y: 1210, width: 1080, height: 330 },
    // Mid-field artillery craters
    { kind: 'crater', x: 240, y: 940, width: 130, height: 105 },
    { kind: 'crater', x: 540, y: 890, width: 135, height: 105 },
    { kind: 'crater', x: 840, y: 940, width: 135, height: 105 },
    { kind: 'crater', x: 540, y: 740, width: 120, height: 95 },
    // Northern defense trench line
    { kind: 'trench', x: 250, y: 560, width: 340, height: 100 },
    { kind: 'trench', x: 830, y: 560, width: 340, height: 100 },
    // Northern Atlantic Wall concrete fortress interior
    { kind: 'indoor', x: 540, y: 205, width: 500, height: 250 },
  ],
  covers: [
    // Sea water movement blocker (bullets pass over water)
    { kind: 'water_block', x: 540, y: 1425, width: 1080, height: 70 },
    // Czech hedgehogs across beach
    { kind: 'hedgehog', x: 210, y: 1185, width: 44, height: 44 },
    { kind: 'hedgehog', x: 405, y: 1150, width: 44, height: 44 },
    { kind: 'hedgehog', x: 675, y: 1150, width: 44, height: 44 },
    { kind: 'hedgehog', x: 870, y: 1185, width: 44, height: 44 },
    { kind: 'hedgehog', x: 300, y: 1045, width: 44, height: 44 },
    { kind: 'hedgehog', x: 780, y: 1045, width: 44, height: 44 },
    // Destroyed landing armor wrecks & forward sandbag cover
    { kind: 'wreck', x: 360, y: 935, width: 86, height: 50 },
    { kind: 'wreck', x: 720, y: 935, width: 86, height: 50 },
    { kind: 'sandbag', x: 540, y: 865, width: 104, height: 26 },
    // Mid-field barbed wire belt (center and flank breaches open)
    { kind: 'wire', x: 285, y: 790, width: 165, height: 38 },
    { kind: 'wire', x: 795, y: 790, width: 165, height: 38 },
    // West pillbox flank wall, sandbag, explosive barrel
    { kind: 'wall', x: 145, y: 650, width: 30, height: 90 },
    { kind: 'sandbag', x: 315, y: 610, width: 96, height: 26 },
    { kind: 'barrel', x: 180, y: 560, width: 32, height: 32 },
    // East pillbox flank wall, sandbag, explosive barrel
    { kind: 'wall', x: 935, y: 650, width: 30, height: 90 },
    { kind: 'sandbag', x: 765, y: 610, width: 96, height: 26 },
    { kind: 'barrel', x: 900, y: 560, width: 32, height: 32 },
    // Center trench sandbags, supply crate, explosive barrel
    { kind: 'sandbag', x: 445, y: 585, width: 110, height: 26 },
    { kind: 'sandbag', x: 635, y: 585, width: 110, height: 26 },
    { kind: 'crate', x: 540, y: 655, width: 44, height: 44 },
    { kind: 'barrel', x: 540, y: 540, width: 32, height: 32 },
    // Outer fortress seawalls (flank approaches left/right open)
    { kind: 'wall', x: 155, y: 420, width: 190, height: 32 },
    { kind: 'wall', x: 925, y: 420, width: 190, height: 32 },
    // Northern command bunker walls (center & side openings)
    { kind: 'wall', x: 295, y: 205, width: 34, height: 210 },
    { kind: 'wall', x: 785, y: 205, width: 34, height: 210 },
    { kind: 'wall', x: 395, y: 315, width: 175, height: 32 },
    { kind: 'wall', x: 685, y: 315, width: 175, height: 32 },
    { kind: 'barrel', x: 365, y: 250, width: 32, height: 32 },
    { kind: 'barrel', x: 715, y: 250, width: 32, height: 32 },
    { kind: 'crate', x: 355, y: 130, width: 44, height: 44 },
    { kind: 'crate', x: 725, y: 130, width: 44, height: 44 },
  ],
  waves: [
    [
      { role: 'mg_gunner', x: 225, y: 625, facing: Math.PI / 2, holdPosition: true },
      { role: 'mg_gunner', x: 445, y: 535, facing: Math.PI / 2, holdPosition: true },
      { role: 'mg_gunner', x: 635, y: 535, facing: Math.PI / 2, holdPosition: true },
      { role: 'mg_gunner', x: 855, y: 625, facing: Math.PI / 2, holdPosition: true },
      { role: 'mg_gunner', x: 315, y: 480, facing: Math.PI / 2, holdPosition: true },
      { role: 'mg_gunner', x: 765, y: 480, facing: Math.PI / 2, holdPosition: true },
      { role: 'grenadier', x: 165, y: 495, facing: Math.PI / 2, holdPosition: true },
      { role: 'grenadier', x: 915, y: 495, facing: Math.PI / 2, holdPosition: true },
      { role: 'sniper', x: 195, y: 355, facing: Math.PI / 2, holdPosition: true },
      { role: 'sniper', x: 885, y: 355, facing: Math.PI / 2, holdPosition: true },
    ],
    [
      { role: 'mg_gunner', x: 415, y: 255, facing: Math.PI / 2, holdPosition: true },
      { role: 'mg_gunner', x: 665, y: 255, facing: Math.PI / 2, holdPosition: true },
      { role: 'mg_gunner', x: 465, y: 195, facing: Math.PI / 2, holdPosition: true },
      { role: 'mg_gunner', x: 615, y: 195, facing: Math.PI / 2, holdPosition: true },
      { role: 'heavy', x: 540, y: 145, facing: Math.PI / 2, holdPosition: true },
      { role: 'rifleman', x: 220, y: 215, facing: Math.PI / 2, holdPosition: true },
      { role: 'rifleman', x: 860, y: 215, facing: Math.PI / 2, holdPosition: true },
      { role: 'grenadier', x: 540, y: 275, facing: Math.PI / 2, holdPosition: true },
    ],
  ],
};

// ==================== EV-2: WWII OUTPOST FRONTLINE DEFENSE (Fixed 1280x774, W Barricade <- E waves) ====================

export const MAP_WW2_3_SIEGE_DEFENSE: BattlefieldConfig = {
  mode: 'defense',
  theater: 'outpost',
  fixedCamera: true,
  width: 1280,
  height: 774,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.0,
    enemyDamageMult: 1.0,
    enemyFireRateMult: 1.0,
    enemySpeedMult: 0.62,
    enemyDetectMult: 1.0,
  },
  objectiveHint:
    'WAVE 1 / 5: 바리게이트 뒤에서 적을 저지하고, 정비 시간에는 중앙 통로로 나가 떨어진 총기를 주울 수 있습니다',
  hq: { x: 256, y: 387, width: 32, height: 754, maxHp: 450 },
  turretPads: [
    { x: 202, y: 195 },
    { x: 202, y: 580 },
    { x: 194, y: 387 },
  ],
  playerSpawn: { x: 150, y: 387, hp: 150, speed: 144 },
  allies: [
    { role: 'rifleman', x: 126, y: 215 },
    { role: 'rifleman', x: 126, y: 560 },
    { role: 'assault', x: 162, y: 320 },
  ],
  zones: [
    // Western fortified barricade staging plaza & East-West main approach road
    { kind: 'plaza', x: 128, y: 387, width: 244, height: 740 },
    { kind: 'road_h', x: 775, y: 387, width: 1000, height: 144 },
    // Mid/east field craters
    { kind: 'crater', x: 675, y: 165, width: 122, height: 100 },
    { kind: 'crater', x: 895, y: 595, width: 128, height: 104 },
    { kind: 'crater', x: 1015, y: 235, width: 112, height: 90 },
  ],
  covers: [
    // Open firing lane: barbed wire slows enemy approach without blocking bullets
    { kind: 'wire', x: 565, y: 220, width: 44, height: 210 },
    { kind: 'wire', x: 565, y: 554, width: 44, height: 210 },
    // Explosive drums in the eastern kill zone
    { kind: 'barrel', x: 725, y: 205, width: 32, height: 32 },
    { kind: 'barrel', x: 725, y: 570, width: 32, height: 32 },
    { kind: 'barrel', x: 890, y: 387, width: 32, height: 32 },
    { kind: 'barrel', x: 1010, y: 170, width: 32, height: 32 },
    { kind: 'barrel', x: 1010, y: 604, width: 32, height: 32 },
    // Perimeter hedgehogs framing outer edges without obstructing firing lines
    { kind: 'hedgehog', x: 810, y: 82, width: 44, height: 44 },
    { kind: 'hedgehog', x: 810, y: 692, width: 44, height: 44 },
  ],
  waves: [
    // Wave 1 (6)
    [
      { role: 'rifleman', x: 1180, y: 210, facing: Math.PI },
      { role: 'rifleman', x: 1180, y: 335, facing: Math.PI },
      { role: 'rifleman', x: 1180, y: 455, facing: Math.PI },
      { role: 'rifleman', x: 1180, y: 575, facing: Math.PI },
      { role: 'assault', x: 1225, y: 280, facing: Math.PI },
      { role: 'assault', x: 1225, y: 500, facing: Math.PI },
    ],
    // Wave 2 (8)
    [
      { role: 'assault', x: 1165, y: 135, facing: Math.PI },
      { role: 'rifleman', x: 1195, y: 245, facing: Math.PI },
      { role: 'assault', x: 1225, y: 355, facing: Math.PI },
      { role: 'assault', x: 1225, y: 430, facing: Math.PI },
      { role: 'rifleman', x: 1195, y: 535, facing: Math.PI },
      { role: 'assault', x: 1165, y: 640, facing: Math.PI },
      { role: 'sniper', x: 1235, y: 190, facing: Math.PI },
      { role: 'rifleman', x: 1155, y: 390, facing: Math.PI },
    ],
    // Wave 3 (9)
    [
      { role: 'heavy', x: 1210, y: 387, facing: Math.PI },
      { role: 'assault', x: 1165, y: 135, facing: Math.PI },
      { role: 'assault', x: 1165, y: 640, facing: Math.PI },
      { role: 'assault', x: 1190, y: 250, facing: Math.PI },
      { role: 'assault', x: 1190, y: 525, facing: Math.PI },
      { role: 'rifleman', x: 1150, y: 325, facing: Math.PI },
      { role: 'rifleman', x: 1150, y: 450, facing: Math.PI },
      { role: 'sniper', x: 1235, y: 195, facing: Math.PI },
      { role: 'sniper', x: 1235, y: 580, facing: Math.PI },
    ],
    // Wave 4 (11)
    [
      { role: 'heavy', x: 1215, y: 270, facing: Math.PI },
      { role: 'heavy', x: 1215, y: 505, facing: Math.PI },
      { role: 'sniper', x: 1235, y: 120, facing: Math.PI },
      { role: 'sniper', x: 1235, y: 655, facing: Math.PI },
      { role: 'assault', x: 1160, y: 185, facing: Math.PI },
      { role: 'assault', x: 1160, y: 320, facing: Math.PI },
      { role: 'assault', x: 1160, y: 455, facing: Math.PI },
      { role: 'assault', x: 1160, y: 590, facing: Math.PI },
      { role: 'rifleman', x: 1195, y: 387, facing: Math.PI },
      { role: 'rifleman', x: 1200, y: 230, facing: Math.PI },
      { role: 'rifleman', x: 1200, y: 545, facing: Math.PI },
    ],
    // Wave 5 (14)
    [
      { role: 'heavy', x: 1215, y: 230, facing: Math.PI },
      { role: 'heavy', x: 1215, y: 387, facing: Math.PI },
      { role: 'heavy', x: 1215, y: 545, facing: Math.PI },
      { role: 'sniper', x: 1235, y: 110, facing: Math.PI },
      { role: 'sniper', x: 1235, y: 665, facing: Math.PI },
      { role: 'assault', x: 1150, y: 150, facing: Math.PI },
      { role: 'assault', x: 1150, y: 255, facing: Math.PI },
      { role: 'assault', x: 1150, y: 350, facing: Math.PI },
      { role: 'assault', x: 1150, y: 430, facing: Math.PI },
      { role: 'assault', x: 1150, y: 525, facing: Math.PI },
      { role: 'assault', x: 1150, y: 625, facing: Math.PI },
      { role: 'rifleman', x: 1190, y: 195, facing: Math.PI },
      { role: 'rifleman', x: 1190, y: 387, facing: Math.PI },
      { role: 'rifleman', x: 1190, y: 580, facing: Math.PI },
    ],
  ],
};

// ==================== EV-3: WWII RED SHRINE TWIN-BRIDGE CREEK DEFENSE (Fixed 1280x774, W Barricade <- E waves) ====================

export const MAP_EV_3_SHRINE_SIEGE: BattlefieldConfig = {
  mode: 'defense',
  theater: 'shrine_siege',
  fixedCamera: true,
  width: 1280,
  height: 774,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.05,
    enemyDamageMult: 1.02,
    enemyFireRateMult: 1.0,
    enemySpeedMult: 0.68,
    enemyDetectMult: 1.0,
  },
  objectiveHint:
    'WAVE 1 / 5: 두 다리를 건너 돌진하는 적을 바리게이트 뒤에서 막아내세요 (정비 시간 출입 가능)',
  hq: { x: 256, y: 387, width: 32, height: 754, maxHp: 460 },
  turretPads: [
    { x: 202, y: 175 },
    { x: 202, y: 600 },
    { x: 186, y: 387 },
  ],
  playerSpawn: { x: 150, y: 387, hp: 155, speed: 148 },
  allies: [
    { role: 'rifleman', x: 126, y: 215 },
    { role: 'rifleman', x: 126, y: 560 },
    { role: 'assault', x: 162, y: 320 },
  ],
  zones: [
    { kind: 'shrine_floor', x: 128, y: 387, width: 244, height: 730 },
    // Bamboo creek funnel splitting East spawns from West Shrine barricade
    { kind: 'water', x: 710, y: 387, width: 110, height: 774 },
    { kind: 'bridge', x: 710, y: 195, width: 170, height: 120 },
    { kind: 'bridge', x: 710, y: 580, width: 170, height: 120 },
    { kind: 'bamboo', x: 1005, y: 115, width: 430, height: 170 },
    { kind: 'bamboo', x: 1005, y: 658, width: 430, height: 170 },
    { kind: 'plaza', x: 945, y: 387, width: 290, height: 290 },
  ],
  covers: [
    // Creek blockers strictly outside North & South wooden bridges (y:195, y:580)
    { kind: 'water_block', x: 710, y: 67.5, width: 110, height: 135 },
    { kind: 'water_block', x: 710, y: 387.5, width: 110, height: 265 },
    { kind: 'water_block', x: 710, y: 707, width: 110, height: 134 },
    // Strategic explosive barrels near bridge shoulders (keeps firing lanes wide open)
    { kind: 'barrel', x: 595, y: 145, width: 32, height: 32 },
    { kind: 'barrel', x: 595, y: 630, width: 32, height: 32 },
    { kind: 'barrel', x: 830, y: 230, width: 32, height: 32 },
    { kind: 'barrel', x: 830, y: 545, width: 32, height: 32 },
    { kind: 'crate', x: 945, y: 387, width: 48, height: 48 },
  ],
  waves: [
    [
      { role: 'katana_rusher', x: 1175, y: 250, facing: Math.PI },
      { role: 'katana_rusher', x: 1175, y: 525, facing: Math.PI },
      { role: 'katana_rusher', x: 1220, y: 387, facing: Math.PI },
      { role: 'katana_rusher', x: 1205, y: 175, facing: Math.PI },
      { role: 'katana_rusher', x: 1205, y: 600, facing: Math.PI },
    ],
    [
      { role: 'katana_rusher', x: 1160, y: 175, facing: Math.PI },
      { role: 'katana_rusher', x: 1160, y: 387, facing: Math.PI },
      { role: 'katana_rusher', x: 1160, y: 600, facing: Math.PI },
      { role: 'katana_rusher', x: 1215, y: 285, facing: Math.PI },
      { role: 'katana_rusher', x: 1215, y: 490, facing: Math.PI },
      { role: 'katana_rusher', x: 1235, y: 125, facing: Math.PI },
    ],
    [
      { role: 'katana_rusher', x: 1215, y: 310, facing: Math.PI },
      { role: 'katana_rusher', x: 1215, y: 465, facing: Math.PI },
      { role: 'katana_rusher', x: 1155, y: 150, facing: Math.PI },
      { role: 'katana_rusher', x: 1155, y: 387, facing: Math.PI },
      { role: 'katana_rusher', x: 1155, y: 625, facing: Math.PI },
      { role: 'katana_rusher', x: 1225, y: 225, facing: Math.PI },
      { role: 'katana_rusher', x: 1235, y: 560, facing: Math.PI },
    ],
    [
      { role: 'katana_rusher', x: 1215, y: 387, facing: Math.PI },
      { role: 'katana_rusher', x: 1205, y: 245, facing: Math.PI },
      { role: 'katana_rusher', x: 1155, y: 125, facing: Math.PI },
      { role: 'katana_rusher', x: 1155, y: 305, facing: Math.PI },
      { role: 'katana_rusher', x: 1155, y: 470, facing: Math.PI },
      { role: 'katana_rusher', x: 1155, y: 650, facing: Math.PI },
      { role: 'katana_rusher', x: 1225, y: 190, facing: Math.PI },
      { role: 'katana_rusher', x: 1225, y: 585, facing: Math.PI },
    ],
    [
      { role: 'katana_rusher', x: 1215, y: 285, facing: Math.PI },
      { role: 'katana_rusher', x: 1215, y: 490, facing: Math.PI },
      { role: 'katana_rusher', x: 1200, y: 190, facing: Math.PI },
      { role: 'katana_rusher', x: 1200, y: 585, facing: Math.PI },
      { role: 'katana_rusher', x: 1148, y: 115, facing: Math.PI },
      { role: 'katana_rusher', x: 1148, y: 345, facing: Math.PI },
      { role: 'katana_rusher', x: 1148, y: 430, facing: Math.PI },
      { role: 'katana_rusher', x: 1148, y: 658, facing: Math.PI },
      { role: 'katana_rusher', x: 1235, y: 240, facing: Math.PI },
      { role: 'katana_rusher', x: 1235, y: 535, facing: Math.PI },
    ],
  ],
};

// ==================== EV-4: FUTURE OMEGA SECURITY BREACH (1460x860, Assault W -> E) ====================

export const MAP_EV_4_OMEGA_BREACH: BattlefieldConfig = {
  mode: 'assault',
  theater: 'omega_breach',
  width: 1460,
  height: 860,
  difficulty: {
    tier: 5,
    label: 'NIGHTMARE',
    enemyHpMult: 1.25,
    enemyDamageMult: 1.2,
    enemyFireRateMult: 1.15,
    enemySpeedMult: 1.1,
    enemyDetectMult: 1.1,
    turretHp: 140,
    turretDamage: 14,
    turretFireIntervalMs: 300,
  },
  objectiveHint: 'WAVE 1 / 3: 보안 프로토콜 방어선을 돌파해 동쪽 코어를 점령하세요',
  captureZone: { x: 1295, y: 430, radius: 92 },
  playerSpawn: { x: 125, y: 430, hp: 160, speed: 148 },
  allies: [
    { role: 'assault', x: 115, y: 295 },
    { role: 'rifleman', x: 115, y: 565 },
    { role: 'sniper', x: 75, y: 430 },
  ],
  enemyTurrets: [
    { x: 980, y: 235, baseAngle: Math.PI, sweepRad: 0.72, range: 320 },
    { x: 980, y: 625, baseAngle: Math.PI, sweepRad: 0.72, range: 320 },
  ],
  zones: [
    { kind: 'indoor', x: 730, y: 430, width: 1420, height: 820 },
    { kind: 'conveyor', x: 540, y: 205, width: 680, height: 74 },
    { kind: 'conveyor', x: 540, y: 655, width: 680, height: 74 },
    { kind: 'coolant', x: 760, y: 430, width: 160, height: 180 },
    { kind: 'plaza', x: 1265, y: 430, width: 280, height: 340 },
  ],
  covers: [
    { kind: 'water_block', x: 760, y: 430, width: 160, height: 180 },
    { kind: 'energy_barrier', x: 420, y: 430, width: 24, height: 180 },
    { kind: 'energy_barrier', x: 640, y: 285, width: 24, height: 115 },
    { kind: 'energy_barrier', x: 640, y: 575, width: 24, height: 115 },
    { kind: 'reactor', x: 960, y: 430, width: 72, height: 72 },
    { kind: 'wall', x: 1120, y: 265, width: 32, height: 155 },
    { kind: 'wall', x: 1120, y: 595, width: 32, height: 155 },
    { kind: 'barrel', x: 530, y: 430, width: 30, height: 30 },
    { kind: 'barrel', x: 865, y: 295, width: 30, height: 30 },
    { kind: 'barrel', x: 865, y: 565, width: 30, height: 30 },
    { kind: 'crate', x: 305, y: 295, width: 46, height: 46 },
    { kind: 'crate', x: 305, y: 565, width: 46, height: 46 },
  ],
  waves: [
    [
      { role: 'spider_bot', x: 565, y: 365 },
      { role: 'spider_bot', x: 565, y: 495 },
      { role: 'drone', x: 720, y: 205 },
      { role: 'shield_heavy', x: 660, y: 430 },
      { role: 'cyber_blade', x: 865, y: 430 },
    ],
    [
      { role: 'cyber_blade', x: 940, y: 215 },
      { role: 'cyber_blade', x: 940, y: 645 },
      { role: 'spider_bot', x: 1055, y: 360 },
      { role: 'spider_bot', x: 1055, y: 500 },
      { role: 'shield_heavy', x: 1045, y: 430 },
      { role: 'drone', x: 1215, y: 280 },
    ],
    [
      { role: 'shield_heavy', x: 1220, y: 350 },
      { role: 'shield_heavy', x: 1220, y: 510 },
      { role: 'cyber_blade', x: 1185, y: 175 },
      { role: 'cyber_blade', x: 1185, y: 685 },
      { role: 'spider_bot', x: 1320, y: 320 },
      { role: 'spider_bot', x: 1320, y: 540 },
      { role: 'shield_heavy', x: 1335, y: 430 },
    ],
  ],
};

// ==================== EV-4: MODERN CENTER-TRACK SUBWAY CONCOURSE DEFENSE (Fixed 1280x774, W Barricade <- E waves) ====================

export const MAP_EV_4_METRO_DEFENSE: BattlefieldConfig = {
  mode: 'defense',
  theater: 'subway_station',
  fixedCamera: true,
  width: 1280,
  height: 774,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.15,
    enemyDamageMult: 1.12,
    enemyFireRateMult: 1.08,
    enemySpeedMult: 0.66,
    enemyDetectMult: 1.05,
  },
  objectiveHint:
    'WAVE 1 / 5: 바리게이트 뒤에서 중앙 선로와 승강장을 장악해 적의 근접 돌파를 막으세요 (정비 시간 출입 가능)',
  hq: { x: 256, y: 387, width: 32, height: 754, maxHp: 460 },
  turretPads: [
    { x: 204, y: 210 },
    { x: 204, y: 565 },
    { x: 182, y: 387 },
  ],
  playerSpawn: { x: 150, y: 387, hp: 155, speed: 148 },
  allies: [
    { role: 'assault', x: 122, y: 215 },
    { role: 'assault', x: 122, y: 560 },
    { role: 'sniper', x: 162, y: 460 },
  ],
  zones: [
    { kind: 'indoor', x: 640, y: 387, width: 1250, height: 744 },
    // Wide center subway track splitting North & South boarding platforms
    { kind: 'subway_track', x: 840, y: 387, width: 850, height: 180 },
    { kind: 'plaza', x: 128, y: 387, width: 244, height: 730 },
  ],
  covers: [
    // Far platform structural columns (keeps barricade firing lines clear)
    { kind: 'wall', x: 940, y: 220, width: 48, height: 40 },
    { kind: 'wall', x: 940, y: 554, width: 48, height: 40 },
    { kind: 'crate', x: 760, y: 387, width: 44, height: 44 },
    { kind: 'barrel', x: 860, y: 155, width: 32, height: 32 },
    { kind: 'barrel', x: 860, y: 620, width: 32, height: 32 },
    { kind: 'barrel', x: 995, y: 387, width: 32, height: 32 },
  ],
  waves: [
    [
      { role: 'riot_shield', x: 1180, y: 387, facing: Math.PI },
      { role: 'assault', x: 1215, y: 270, facing: Math.PI },
      { role: 'drone', x: 1215, y: 505, facing: Math.PI },
      { role: 'assault', x: 1165, y: 185, facing: Math.PI },
    ],
    [
      { role: 'riot_shield', x: 1165, y: 295, facing: Math.PI },
      { role: 'riot_shield', x: 1165, y: 480, facing: Math.PI },
      { role: 'drone', x: 1215, y: 160, facing: Math.PI },
      { role: 'drone', x: 1215, y: 615, facing: Math.PI },
      { role: 'assault', x: 1235, y: 387, facing: Math.PI },
    ],
    [
      { role: 'riot_shield', x: 1165, y: 387, facing: Math.PI },
      { role: 'assault', x: 1235, y: 170, facing: Math.PI },
      { role: 'assault', x: 1235, y: 604, facing: Math.PI },
      { role: 'drone', x: 1185, y: 265, facing: Math.PI },
      { role: 'drone', x: 1185, y: 510, facing: Math.PI },
      { role: 'assault', x: 1215, y: 387, facing: Math.PI },
    ],
    [
      { role: 'riot_shield', x: 1215, y: 387, facing: Math.PI },
      { role: 'riot_shield', x: 1155, y: 270, facing: Math.PI },
      { role: 'riot_shield', x: 1155, y: 505, facing: Math.PI },
      { role: 'assault', x: 1235, y: 160, facing: Math.PI },
      { role: 'drone', x: 1195, y: 205, facing: Math.PI },
      { role: 'drone', x: 1195, y: 570, facing: Math.PI },
      { role: 'assault', x: 1215, y: 630, facing: Math.PI },
    ],
    [
      { role: 'riot_shield', x: 1215, y: 285, facing: Math.PI },
      { role: 'riot_shield', x: 1215, y: 490, facing: Math.PI },
      { role: 'riot_shield', x: 1155, y: 220, facing: Math.PI },
      { role: 'riot_shield', x: 1155, y: 554, facing: Math.PI },
      { role: 'drone', x: 1195, y: 135, facing: Math.PI },
      { role: 'drone', x: 1195, y: 640, facing: Math.PI },
      { role: 'assault', x: 1235, y: 340, facing: Math.PI },
      { role: 'assault', x: 1235, y: 435, facing: Math.PI },
    ],
  ],
};

// ==================== EV-5: MODERN PIER-TO-VESSEL BOARDING ASSAULT (1680x880, SW -> NE) ====================

export const MAP_EV_5_PORT_ASSAULT: BattlefieldConfig = {
  mode: 'assault',
  theater: 'cargo_ship',
  width: 1680,
  height: 880,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.18,
    enemyDamageMult: 1.15,
    enemyFireRateMult: 1.1,
    enemySpeedMult: 1.06,
    enemyDetectMult: 1.06,
  },
  objectiveHint: 'WAVE 1 / 3: 부두 세관을 돌파해 선박 도교를 건너 북동 함교를 점령하세요',
  captureZone: { x: 1520, y: 215, radius: 88 },
  playerSpawn: { x: 115, y: 695, hp: 160, speed: 144 },
  allies: [
    { role: 'assault', x: 115, y: 585 },
    { role: 'rifleman', x: 205, y: 745 },
    { role: 'sniper', x: 75, y: 665 },
  ],
  zones: [
    // Deep harbor basin between West concrete pier & East moored cargo ship
    { kind: 'water', x: 840, y: 440, width: 1680, height: 880 },
    // West concrete harbor apron & customs shed
    { kind: 'plaza', x: 285, y: 440, width: 530, height: 780 },
    { kind: 'indoor', x: 295, y: 225, width: 280, height: 210 },
    // Two boarding gangways onto the moored vessel
    { kind: 'bridge', x: 640, y: 250, width: 210, height: 96 },
    { kind: 'bridge', x: 640, y: 630, width: 210, height: 96 },
    // Moored container ship deck (east half)
    { kind: 'ship_deck', x: 1175, y: 440, width: 920, height: 760 },
    { kind: 'indoor', x: 1495, y: 215, width: 240, height: 230 },
  ],
  covers: [
    // Outer ocean borders
    { kind: 'water_block', x: 840, y: 26, width: 1680, height: 52 },
    { kind: 'water_block', x: 840, y: 854, width: 1680, height: 52 },
    // Harbor channel blockers outside boarding gangways (y:250, y:630)
    { kind: 'water_block', x: 640, y: 126, width: 170, height: 152 },
    { kind: 'water_block', x: 640, y: 440, width: 170, height: 284 },
    { kind: 'water_block', x: 640, y: 754, width: 170, height: 152 },
    // West harbor customs apron covers
    { kind: 'car', x: 345, y: 635, width: 88, height: 44 },
    { kind: 'car', x: 435, y: 435, width: 88, height: 44 },
    { kind: 'wall', x: 435, y: 225, width: 28, height: 165 },
    { kind: 'crate', x: 245, y: 465, width: 46, height: 46 },
    { kind: 'barrel', x: 485, y: 695, width: 30, height: 30 },
    // Container ship staggered alleyways
    { kind: 'wall', x: 925, y: 315, width: 180, height: 44 },
    { kind: 'wall', x: 925, y: 565, width: 180, height: 44 },
    { kind: 'wall', x: 1185, y: 440, width: 48, height: 220 },
    { kind: 'crate', x: 1065, y: 705, width: 48, height: 48 },
    { kind: 'crate', x: 1325, y: 565, width: 48, height: 48 },
    { kind: 'barrel', x: 855, y: 440, width: 30, height: 30 },
    { kind: 'barrel', x: 1295, y: 365, width: 30, height: 30 },
    { kind: 'sandbag', x: 1365, y: 255, width: 26, height: 96 },
  ],
  waves: [
    // Wave 1: West customs apron defenders
    [
      { role: 'riot_shield', x: 445, y: 570 },
      { role: 'assault', x: 315, y: 375 },
      { role: 'assault', x: 515, y: 350 },
      { role: 'assault', x: 465, y: 250 },
      { role: 'laser_sniper', x: 515, y: 125 },
    ],
    // Wave 2: Ship gangways & container maze
    [
      { role: 'riot_shield', x: 785, y: 250 },
      { role: 'riot_shield', x: 785, y: 630 },
      { role: 'assault', x: 1015, y: 440 },
      { role: 'laser_sniper', x: 1285, y: 695 },
      { role: 'assault', x: 1085, y: 245 },
      { role: 'assault', x: 1115, y: 615 },
    ],
    // Wave 3: NE Ship Bridge superstructure
    [
      { role: 'riot_shield', x: 1475, y: 215 },
      { role: 'riot_shield', x: 1335, y: 185 },
      { role: 'riot_shield', x: 1335, y: 435 },
      { role: 'assault', x: 1485, y: 465 },
      { role: 'laser_sniper', x: 1565, y: 355 },
      { role: 'assault', x: 1445, y: 625 },
    ],
  ],
};
