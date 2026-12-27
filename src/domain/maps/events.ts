import type { BattlefieldConfig } from './types';

// ==================== EV-1: WWII NORMANDY BEACH LANDING (Vertical S -> N) ====================

export const MAP_WW2_1_BEACH: BattlefieldConfig = {
  mode: 'assault',
  theater: 'beach',
  width: 1080,
  height: 1460,
  difficulty: {
    tier: 2,
    label: 'TACTICAL',
    enemyHpMult: 1.0,
    enemyDamageMult: 1.0,
    enemyFireRateMult: 1.0,
    enemySpeedMult: 1.0,
    enemyDetectMult: 1.0,
  },
  objectiveHint: 'WAVE 1: 남쪽 해변 상륙, 북쪽 벙커 거점을 돌파하세요',
  playerSpawn: { x: 540, y: 1290, hp: 140, speed: 138 },
  allies: [
    { role: 'rifleman', x: 420, y: 1315 },
    { role: 'rifleman', x: 660, y: 1315 },
    { role: 'assault', x: 540, y: 1215 },
  ],
  captureZone: { x: 540, y: 185, radius: 92 },
  zones: [
    // Sea shoreline at south
    { kind: 'water', x: 540, y: 1418, width: 1080, height: 84 },
    // Wide Normandy sand beach
    { kind: 'sand', x: 540, y: 1225, width: 1080, height: 300 },
    // Mid-field artillery craters
    { kind: 'crater', x: 310, y: 860, width: 130, height: 105 },
    { kind: 'crater', x: 750, y: 810, width: 145, height: 115 },
    { kind: 'crater', x: 520, y: 690, width: 120, height: 95 },
    // Northern defense trench line
    { kind: 'trench', x: 240, y: 510, width: 320, height: 96 },
    { kind: 'trench', x: 840, y: 510, width: 320, height: 96 },
    // Northern concrete bunker interior
    { kind: 'indoor', x: 540, y: 190, width: 420, height: 220 },
  ],
  covers: [
    // Sea water movement blocker (bullets pass over water)
    { kind: 'water_block', x: 540, y: 1425, width: 1080, height: 70 },
    // Czech hedgehogs across beach
    { kind: 'hedgehog', x: 220, y: 1160, width: 44, height: 44 },
    { kind: 'hedgehog', x: 380, y: 1120, width: 44, height: 44 },
    { kind: 'hedgehog', x: 700, y: 1120, width: 44, height: 44 },
    { kind: 'hedgehog', x: 860, y: 1160, width: 44, height: 44 },
    // Destroyed landing armor wreck
    { kind: 'wreck', x: 540, y: 970, width: 88, height: 52 },
    // Mid-field barbed wire belt
    { kind: 'wire', x: 270, y: 740, width: 180, height: 42 },
    { kind: 'wire', x: 810, y: 740, width: 180, height: 42 },
    // Trench sandbags & crates
    { kind: 'sandbag', x: 330, y: 550, width: 110, height: 28 },
    { kind: 'sandbag', x: 750, y: 550, width: 110, height: 28 },
    { kind: 'sandbag', x: 540, y: 630, width: 110, height: 28 },
    { kind: 'crate', x: 180, y: 640, width: 46, height: 46 },
    { kind: 'crate', x: 900, y: 640, width: 46, height: 46 },
    { kind: 'barrel', x: 460, y: 590, width: 32, height: 32 },
    { kind: 'barrel', x: 620, y: 590, width: 32, height: 32 },
    // Northern bunker walls (flanking openings left/right & center doorway)
    { kind: 'wall', x: 330, y: 210, width: 34, height: 180 },
    { kind: 'wall', x: 750, y: 210, width: 34, height: 180 },
    { kind: 'wall', x: 410, y: 310, width: 150, height: 32 },
    { kind: 'wall', x: 670, y: 310, width: 150, height: 32 },
    { kind: 'sandbag', x: 540, y: 375, width: 92, height: 26 },
    { kind: 'barrel', x: 400, y: 245, width: 32, height: 32 },
    { kind: 'barrel', x: 680, y: 245, width: 32, height: 32 },
  ],
  waves: [
    [
      { role: 'rifleman', x: 280, y: 890, facing: Math.PI / 2 },
      { role: 'rifleman', x: 800, y: 890, facing: Math.PI / 2 },
      { role: 'assault', x: 470, y: 780, facing: Math.PI / 2 },
      { role: 'assault', x: 610, y: 780, facing: Math.PI / 2 },
      { role: 'rifleman', x: 330, y: 495, facing: Math.PI / 2 },
      { role: 'rifleman', x: 750, y: 495, facing: Math.PI / 2 },
      { role: 'sniper', x: 180, y: 420, facing: Math.PI / 2 },
      { role: 'sniper', x: 900, y: 420, facing: Math.PI / 2 },
    ],
    [
      { role: 'heavy', x: 540, y: 185, facing: Math.PI / 2 },
      { role: 'assault', x: 410, y: 175, facing: Math.PI / 2 },
      { role: 'assault', x: 670, y: 175, facing: Math.PI / 2 },
      { role: 'rifleman', x: 220, y: 230, facing: Math.PI / 2 },
      { role: 'rifleman', x: 860, y: 230, facing: Math.PI / 2 },
    ],
  ],
};

// ==================== EV-2: WWII OUTPOST FRONTLINE DEFENSE (Fixed 960x580, W HQ <- E waves) ====================

export const MAP_WW2_3_SIEGE_DEFENSE: BattlefieldConfig = {
  mode: 'defense',
  theater: 'outpost',
  fixedCamera: true,
  width: 960,
  height: 580,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.0,
    enemyDamageMult: 1.0,
    enemyFireRateMult: 1.0,
    enemySpeedMult: 1.0,
    enemyDetectMult: 1.0,
  },
  objectiveHint: 'WAVE 1 / 5: 동쪽에서 몰려오는 공세로부터 서쪽 HQ를 사수하세요',
  hq: { x: 96, y: 290, width: 72, height: 112, maxHp: 450 },
  turretPads: [
    { x: 320, y: 150 },
    { x: 320, y: 430 },
    { x: 375, y: 290 },
  ],
  playerSpawn: { x: 220, y: 290, hp: 150, speed: 138 },
  allies: [
    { role: 'rifleman', x: 215, y: 185 },
    { role: 'rifleman', x: 215, y: 395 },
    { role: 'assault', x: 245, y: 290 },
  ],
  zones: [
    // Western fortified HQ plaza & East-West main approach road
    { kind: 'plaza', x: 165, y: 290, width: 290, height: 500 },
    { kind: 'road_h', x: 540, y: 290, width: 840, height: 110 },
    // Mid/east field craters
    { kind: 'crater', x: 500, y: 130, width: 92, height: 76 },
    { kind: 'crater', x: 660, y: 445, width: 96, height: 78 },
    { kind: 'crater', x: 740, y: 165, width: 82, height: 68 },
  ],
  covers: [
    // Layered western sandbag barricade (keeps x:206 reinforce lane open)
    { kind: 'sandbag', x: 295, y: 180, width: 24, height: 92 },
    { kind: 'sandbag', x: 295, y: 400, width: 24, height: 92 },
    { kind: 'sandbag', x: 315, y: 290, width: 24, height: 84 },
    // Mid-field pillboxes & crates
    { kind: 'wall', x: 485, y: 210, width: 38, height: 56 },
    { kind: 'wall', x: 485, y: 370, width: 38, height: 56 },
    { kind: 'crate', x: 410, y: 120, width: 36, height: 36 },
    { kind: 'crate', x: 410, y: 460, width: 36, height: 36 },
    { kind: 'hedgehog', x: 615, y: 290, width: 40, height: 40 },
    // Explosive drums in eastern kill zone
    { kind: 'barrel', x: 590, y: 165, width: 28, height: 28 },
    { kind: 'barrel', x: 590, y: 415, width: 28, height: 28 },
    { kind: 'barrel', x: 725, y: 290, width: 28, height: 28 },
    { kind: 'barrel', x: 760, y: 125, width: 28, height: 28 },
    { kind: 'barrel', x: 760, y: 455, width: 28, height: 28 },
  ],
  waves: [
    // Wave 1: East center push
    [
      { role: 'rifleman', x: 890, y: 205, facing: Math.PI },
      { role: 'rifleman', x: 890, y: 290, facing: Math.PI },
      { role: 'rifleman', x: 890, y: 375, facing: Math.PI },
      { role: 'assault', x: 920, y: 250, facing: Math.PI },
      { role: 'rifleman', x: 920, y: 335, facing: Math.PI },
    ],
    // Wave 2: East wide line
    [
      { role: 'assault', x: 880, y: 120, facing: Math.PI },
      { role: 'rifleman', x: 900, y: 215, facing: Math.PI },
      { role: 'assault', x: 920, y: 290, facing: Math.PI },
      { role: 'rifleman', x: 900, y: 365, facing: Math.PI },
      { role: 'assault', x: 880, y: 460, facing: Math.PI },
      { role: 'sniper', x: 925, y: 160, facing: Math.PI },
    ],
    // Wave 3: Heavy center + flanking east lanes
    [
      { role: 'heavy', x: 910, y: 290, facing: Math.PI },
      { role: 'assault', x: 885, y: 110, facing: Math.PI },
      { role: 'assault', x: 885, y: 470, facing: Math.PI },
      { role: 'rifleman', x: 875, y: 210, facing: Math.PI },
      { role: 'rifleman', x: 875, y: 370, facing: Math.PI },
      { role: 'sniper', x: 925, y: 170, facing: Math.PI },
      { role: 'sniper', x: 925, y: 410, facing: Math.PI },
    ],
    // Wave 4: Sustained eastern assault
    [
      { role: 'heavy', x: 915, y: 225, facing: Math.PI },
      { role: 'sniper', x: 925, y: 95, facing: Math.PI },
      { role: 'sniper', x: 925, y: 485, facing: Math.PI },
      { role: 'assault', x: 875, y: 160, facing: Math.PI },
      { role: 'assault', x: 875, y: 290, facing: Math.PI },
      { role: 'assault', x: 875, y: 420, facing: Math.PI },
      { role: 'rifleman', x: 905, y: 345, facing: Math.PI },
      { role: 'rifleman', x: 905, y: 260, facing: Math.PI },
    ],
    // Wave 5: Final eastern storm
    [
      { role: 'heavy', x: 915, y: 205, facing: Math.PI },
      { role: 'heavy', x: 915, y: 375, facing: Math.PI },
      { role: 'sniper', x: 925, y: 85, facing: Math.PI },
      { role: 'sniper', x: 925, y: 495, facing: Math.PI },
      { role: 'assault', x: 875, y: 145, facing: Math.PI },
      { role: 'assault', x: 875, y: 260, facing: Math.PI },
      { role: 'assault', x: 875, y: 320, facing: Math.PI },
      { role: 'assault', x: 875, y: 435, facing: Math.PI },
      { role: 'rifleman', x: 900, y: 185, facing: Math.PI },
      { role: 'rifleman', x: 900, y: 395, facing: Math.PI },
    ],
  ],
};

// ==================== EV-3: WWII RED SHRINE LAST STAND (Fixed 960x580, W HQ <- E waves) ====================

export const MAP_EV_3_SHRINE_SIEGE: BattlefieldConfig = {
  mode: 'defense',
  theater: 'shrine_siege',
  fixedCamera: true,
  width: 960,
  height: 580,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.05,
    enemyDamageMult: 1.02,
    enemyFireRateMult: 1.0,
    enemySpeedMult: 1.02,
    enemyDetectMult: 1.0,
  },
  objectiveHint: 'WAVE 1 / 5: 동쪽에서 돌진하는 공세를 막고 서쪽 신사 HQ를 사수하세요',
  hq: { x: 96, y: 290, width: 72, height: 112, maxHp: 460 },
  turretPads: [
    { x: 315, y: 150 },
    { x: 315, y: 430 },
    { x: 370, y: 290 },
  ],
  playerSpawn: { x: 220, y: 290, hp: 155, speed: 142 },
  allies: [
    { role: 'rifleman', x: 215, y: 185 },
    { role: 'rifleman', x: 215, y: 395 },
    { role: 'assault', x: 245, y: 290 },
  ],
  zones: [
    { kind: 'shrine_floor', x: 165, y: 290, width: 290, height: 480 },
    { kind: 'road_h', x: 540, y: 290, width: 840, height: 108 },
    { kind: 'bamboo', x: 760, y: 115, width: 320, height: 180 },
    { kind: 'bamboo', x: 760, y: 465, width: 320, height: 180 },
  ],
  covers: [
    { kind: 'sandbag', x: 295, y: 180, width: 24, height: 92 },
    { kind: 'sandbag', x: 295, y: 400, width: 24, height: 92 },
    { kind: 'sandbag', x: 315, y: 290, width: 24, height: 84 },
    { kind: 'wall', x: 495, y: 190, width: 34, height: 50 },
    { kind: 'wall', x: 495, y: 390, width: 34, height: 50 },
    { kind: 'wall', x: 645, y: 290, width: 34, height: 50 },
    { kind: 'barrel', x: 560, y: 290, width: 28, height: 28 },
    { kind: 'barrel', x: 615, y: 155, width: 28, height: 28 },
    { kind: 'barrel', x: 615, y: 425, width: 28, height: 28 },
    { kind: 'barrel', x: 760, y: 245, width: 28, height: 28 },
    { kind: 'barrel', x: 760, y: 335, width: 28, height: 28 },
  ],
  waves: [
    [
      { role: 'katana_rusher', x: 890, y: 190, facing: Math.PI },
      { role: 'katana_rusher', x: 890, y: 390, facing: Math.PI },
      { role: 'rifleman', x: 920, y: 290, facing: Math.PI },
      { role: 'rifleman', x: 910, y: 135, facing: Math.PI },
      { role: 'assault', x: 910, y: 445, facing: Math.PI },
    ],
    [
      { role: 'katana_rusher', x: 880, y: 135, facing: Math.PI },
      { role: 'katana_rusher', x: 880, y: 290, facing: Math.PI },
      { role: 'katana_rusher', x: 880, y: 445, facing: Math.PI },
      { role: 'flamer', x: 915, y: 215, facing: Math.PI },
      { role: 'grenadier', x: 915, y: 365, facing: Math.PI },
      { role: 'sniper', x: 925, y: 95, facing: Math.PI },
    ],
    [
      { role: 'flamer', x: 915, y: 235, facing: Math.PI },
      { role: 'flamer', x: 915, y: 345, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 115, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 290, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 465, facing: Math.PI },
      { role: 'grenadier', x: 920, y: 170, facing: Math.PI },
      { role: 'sniper', x: 925, y: 420, facing: Math.PI },
    ],
    [
      { role: 'heavy', x: 915, y: 290, facing: Math.PI },
      { role: 'flamer', x: 910, y: 185, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 95, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 230, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 350, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 485, facing: Math.PI },
      { role: 'grenadier', x: 920, y: 145, facing: Math.PI },
      { role: 'grenadier', x: 920, y: 435, facing: Math.PI },
    ],
    [
      { role: 'heavy', x: 915, y: 215, facing: Math.PI },
      { role: 'heavy', x: 915, y: 365, facing: Math.PI },
      { role: 'flamer', x: 905, y: 145, facing: Math.PI },
      { role: 'flamer', x: 905, y: 435, facing: Math.PI },
      { role: 'katana_rusher', x: 870, y: 90, facing: Math.PI },
      { role: 'katana_rusher', x: 870, y: 260, facing: Math.PI },
      { role: 'katana_rusher', x: 870, y: 320, facing: Math.PI },
      { role: 'katana_rusher', x: 870, y: 490, facing: Math.PI },
      { role: 'grenadier', x: 925, y: 180, facing: Math.PI },
      { role: 'grenadier', x: 925, y: 400, facing: Math.PI },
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
      { role: 'heavy', x: 1335, y: 430 },
    ],
  ],
};

// ==================== EV-4: MODERN METRO STATION DEFENSE (Fixed 960x580, W HQ <- E waves) ====================

export const MAP_EV_4_METRO_DEFENSE: BattlefieldConfig = {
  mode: 'defense',
  theater: 'subway_station',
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
  objectiveHint: 'WAVE 1 / 5: 동쪽 승강장에서 밀려오는 공세로부터 서쪽 HQ를 방어하세요',
  hq: { x: 96, y: 290, width: 72, height: 112, maxHp: 460 },
  turretPads: [
    { x: 315, y: 150 },
    { x: 315, y: 430 },
    { x: 370, y: 290 },
  ],
  playerSpawn: { x: 220, y: 290, hp: 155, speed: 144 },
  allies: [
    { role: 'assault', x: 215, y: 185 },
    { role: 'assault', x: 215, y: 395 },
    { role: 'sniper', x: 245, y: 290 },
  ],
  zones: [
    { kind: 'indoor', x: 480, y: 290, width: 940, height: 560 },
    { kind: 'subway_track', x: 540, y: 95, width: 820, height: 110 },
    { kind: 'subway_track', x: 540, y: 485, width: 820, height: 110 },
    { kind: 'plaza', x: 165, y: 290, width: 290, height: 480 },
  ],
  covers: [
    { kind: 'sandbag', x: 295, y: 180, width: 24, height: 92 },
    { kind: 'sandbag', x: 295, y: 400, width: 24, height: 92 },
    { kind: 'sandbag', x: 315, y: 290, width: 24, height: 84 },
    { kind: 'wall', x: 500, y: 205, width: 38, height: 54 },
    { kind: 'wall', x: 500, y: 375, width: 38, height: 54 },
    { kind: 'wall', x: 660, y: 290, width: 38, height: 54 },
    { kind: 'barrel', x: 585, y: 290, width: 28, height: 28 },
    { kind: 'barrel', x: 635, y: 160, width: 28, height: 28 },
    { kind: 'barrel', x: 635, y: 420, width: 28, height: 28 },
    { kind: 'barrel', x: 760, y: 290, width: 28, height: 28 },
  ],
  waves: [
    [
      { role: 'riot_shield', x: 890, y: 290, facing: Math.PI },
      { role: 'assault', x: 915, y: 205, facing: Math.PI },
      { role: 'drone', x: 915, y: 375, facing: Math.PI },
      { role: 'rifleman', x: 880, y: 140, facing: Math.PI },
    ],
    [
      { role: 'riot_shield', x: 880, y: 220, facing: Math.PI },
      { role: 'riot_shield', x: 880, y: 360, facing: Math.PI },
      { role: 'drone', x: 915, y: 120, facing: Math.PI },
      { role: 'drone', x: 915, y: 460, facing: Math.PI },
      { role: 'laser_sniper', x: 925, y: 290, facing: Math.PI },
    ],
    [
      { role: 'riot_shield', x: 880, y: 290, facing: Math.PI },
      { role: 'laser_sniper', x: 925, y: 130, facing: Math.PI },
      { role: 'laser_sniper', x: 925, y: 450, facing: Math.PI },
      { role: 'drone', x: 895, y: 200, facing: Math.PI },
      { role: 'drone', x: 895, y: 380, facing: Math.PI },
      { role: 'assault', x: 915, y: 290, facing: Math.PI },
    ],
    [
      { role: 'heavy', x: 915, y: 290, facing: Math.PI },
      { role: 'riot_shield', x: 875, y: 205, facing: Math.PI },
      { role: 'riot_shield', x: 875, y: 375, facing: Math.PI },
      { role: 'laser_sniper', x: 925, y: 120, facing: Math.PI },
      { role: 'drone', x: 900, y: 155, facing: Math.PI },
      { role: 'drone', x: 900, y: 425, facing: Math.PI },
      { role: 'grenadier', x: 915, y: 470, facing: Math.PI },
    ],
    [
      { role: 'heavy', x: 915, y: 215, facing: Math.PI },
      { role: 'heavy', x: 915, y: 365, facing: Math.PI },
      { role: 'riot_shield', x: 875, y: 165, facing: Math.PI },
      { role: 'riot_shield', x: 875, y: 415, facing: Math.PI },
      { role: 'drone', x: 900, y: 105, facing: Math.PI },
      { role: 'drone', x: 900, y: 475, facing: Math.PI },
      { role: 'laser_sniper', x: 925, y: 255, facing: Math.PI },
      { role: 'laser_sniper', x: 925, y: 325, facing: Math.PI },
    ],
  ],
};

// ==================== EV-5: MODERN PORT CONTAINER ASSAULT (1440x860, Assault W -> E) ====================

export const MAP_EV_5_PORT_ASSAULT: BattlefieldConfig = {
  mode: 'assault',
  theater: 'cargo_ship',
  width: 1440,
  height: 860,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.18,
    enemyDamageMult: 1.15,
    enemyFireRateMult: 1.1,
    enemySpeedMult: 1.06,
    enemyDetectMult: 1.06,
  },
  objectiveHint: 'WAVE 1 / 3: 컨테이너 부두 방어선을 돌파하고 동쪽 선착장을 점령하세요',
  captureZone: { x: 1280, y: 430, radius: 90 },
  playerSpawn: { x: 120, y: 430, hp: 160, speed: 144 },
  allies: [
    { role: 'assault', x: 115, y: 290 },
    { role: 'rifleman', x: 115, y: 570 },
    { role: 'sniper', x: 75, y: 430 },
  ],
  zones: [
    { kind: 'water', x: 720, y: 430, width: 1440, height: 860 },
    { kind: 'ship_deck', x: 720, y: 430, width: 1320, height: 740 },
    { kind: 'road_h', x: 720, y: 430, width: 1300, height: 120 },
  ],
  covers: [
    { kind: 'water_block', x: 720, y: 30, width: 1440, height: 60 },
    { kind: 'water_block', x: 720, y: 830, width: 1440, height: 60 },
    { kind: 'wall', x: 420, y: 270, width: 165, height: 48 },
    { kind: 'wall', x: 420, y: 590, width: 165, height: 48 },
    { kind: 'wall', x: 760, y: 430, width: 48, height: 175 },
    { kind: 'car', x: 600, y: 430, width: 84, height: 42 },
    { kind: 'car', x: 960, y: 275, width: 84, height: 42 },
    { kind: 'car', x: 960, y: 585, width: 84, height: 42 },
    { kind: 'crate', x: 300, y: 430, width: 46, height: 46 },
    { kind: 'barrel', x: 660, y: 315, width: 30, height: 30 },
    { kind: 'barrel', x: 660, y: 545, width: 30, height: 30 },
    { kind: 'barrel', x: 1080, y: 430, width: 30, height: 30 },
  ],
  waves: [
    [
      { role: 'riot_shield', x: 695, y: 430 },
      { role: 'assault', x: 560, y: 220 },
      { role: 'assault', x: 560, y: 640 },
      { role: 'drone', x: 840, y: 310 },
      { role: 'laser_sniper', x: 1060, y: 220 },
    ],
    [
      { role: 'riot_shield', x: 880, y: 360 },
      { role: 'riot_shield', x: 880, y: 500 },
      { role: 'drone', x: 1040, y: 430 },
      { role: 'laser_sniper', x: 1180, y: 240 },
      { role: 'laser_sniper', x: 1180, y: 620 },
      { role: 'grenadier', x: 980, y: 430 },
    ],
    [
      { role: 'heavy', x: 1200, y: 430 },
      { role: 'riot_shield', x: 1160, y: 310 },
      { role: 'riot_shield', x: 1160, y: 550 },
      { role: 'drone', x: 1320, y: 280 },
      { role: 'drone', x: 1320, y: 580 },
      { role: 'laser_sniper', x: 1310, y: 430 },
    ],
  ],
};
