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
  objectiveHint: 'WAVE 1: MG42 벙커 포화를 뚫고 북쪽 대서양 방벽 요새를 점령하세요',
  playerSpawn: { x: 540, y: 1320, hp: 155, speed: 138 },
  allies: [
    { role: 'rifleman', x: 375, y: 1325 },
    { role: 'rifleman', x: 705, y: 1325 },
    { role: 'assault', x: 470, y: 1255 },
    { role: 'assault', x: 610, y: 1255 },
    { role: 'rifleman', x: 540, y: 1355 },
  ],
  allyReinforcePoints: [
    { x: 340, y: 1335 },
    { x: 540, y: 1345 },
    { x: 740, y: 1335 },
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
  enemyTurrets: [
    {
      kind: 'mg42_nest',
      x: 225,
      y: 650,
      baseAngle: Math.PI / 2 - 0.14,
      sweepRad: 0.68,
      range: 460,
      hp: 140,
      damage: 7,
      fireIntervalMs: 95,
      burstCount: 9,
      burstCooldownMs: 1150,
    },
    {
      kind: 'mg42_nest',
      x: 855,
      y: 650,
      baseAngle: Math.PI / 2 + 0.14,
      sweepRad: 0.68,
      range: 460,
      hp: 140,
      damage: 7,
      fireIntervalMs: 95,
      burstCount: 9,
      burstCooldownMs: 1150,
    },
    {
      kind: 'mg42_nest',
      x: 540,
      y: 365,
      baseAngle: Math.PI / 2,
      sweepRad: 0.75,
      range: 490,
      hp: 165,
      damage: 7,
      fireIntervalMs: 90,
      burstCount: 10,
      burstCooldownMs: 1100,
    },
  ],
  waves: [
    [
      { role: 'mg_gunner', x: 445, y: 535, facing: Math.PI / 2 },
      { role: 'mg_gunner', x: 635, y: 535, facing: Math.PI / 2 },
      { role: 'rifleman', x: 315, y: 555, facing: Math.PI / 2 },
      { role: 'rifleman', x: 765, y: 555, facing: Math.PI / 2 },
      { role: 'rifleman', x: 165, y: 495, facing: Math.PI / 2 },
      { role: 'rifleman', x: 915, y: 495, facing: Math.PI / 2 },
      { role: 'grenadier', x: 540, y: 465, facing: Math.PI / 2 },
      { role: 'sniper', x: 195, y: 355, facing: Math.PI / 2 },
      { role: 'sniper', x: 885, y: 355, facing: Math.PI / 2 },
    ],
    [
      { role: 'mg_gunner', x: 430, y: 205, facing: Math.PI / 2 },
      { role: 'mg_gunner', x: 650, y: 205, facing: Math.PI / 2 },
      { role: 'heavy', x: 540, y: 150, facing: Math.PI / 2 },
      { role: 'assault', x: 220, y: 215, facing: Math.PI / 2 },
      { role: 'assault', x: 860, y: 215, facing: Math.PI / 2 },
      { role: 'rifleman', x: 410, y: 265, facing: Math.PI / 2 },
      { role: 'rifleman', x: 670, y: 265, facing: Math.PI / 2 },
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

// ==================== EV-3: WWII RED SHRINE TWIN-BRIDGE CREEK DEFENSE (Fixed 960x580, W HQ <- E waves) ====================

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
  objectiveHint: 'WAVE 1 / 5: 두 다리를 건너 돌진하는 공세를 막고 서쪽 신사 HQ를 사수하세요',
  hq: { x: 96, y: 290, width: 72, height: 112, maxHp: 460 },
  turretPads: [
    { x: 355, y: 145 },
    { x: 355, y: 435 },
    { x: 280, y: 290 },
  ],
  playerSpawn: { x: 220, y: 290, hp: 155, speed: 142 },
  allies: [
    { role: 'rifleman', x: 215, y: 180 },
    { role: 'rifleman', x: 215, y: 400 },
    { role: 'assault', x: 255, y: 240 },
  ],
  zones: [
    { kind: 'shrine_floor', x: 185, y: 290, width: 320, height: 480 },
    // Bamboo creek funnel splitting East spawns from West Shrine HQ
    { kind: 'water', x: 545, y: 290, width: 96, height: 580 },
    { kind: 'bridge', x: 545, y: 145, width: 140, height: 94 },
    { kind: 'bridge', x: 545, y: 435, width: 140, height: 94 },
    { kind: 'bamboo', x: 760, y: 95, width: 320, height: 135 },
    { kind: 'bamboo', x: 760, y: 485, width: 320, height: 135 },
    { kind: 'plaza', x: 715, y: 290, width: 220, height: 220 },
  ],
  covers: [
    // Creek blockers strictly outside North & South wooden bridges (y:145, y:435)
    { kind: 'water_block', x: 545, y: 49, width: 96, height: 98 },
    { kind: 'water_block', x: 545, y: 290, width: 96, height: 196 },
    { kind: 'water_block', x: 545, y: 531, width: 96, height: 98 },
    // Crimson shrine stone walls & torii pillars framing bridge exits
    { kind: 'wall', x: 405, y: 225, width: 26, height: 78 },
    { kind: 'wall', x: 405, y: 355, width: 26, height: 78 },
    { kind: 'sandbag', x: 325, y: 95, width: 82, height: 22 },
    { kind: 'sandbag', x: 325, y: 485, width: 82, height: 22 },
    // Strategic explosive barrels near bridge shoulders (keeps bridge lane wide open)
    { kind: 'barrel', x: 455, y: 114, width: 28, height: 28 },
    { kind: 'barrel', x: 455, y: 466, width: 28, height: 28 },
    { kind: 'barrel', x: 645, y: 174, width: 28, height: 28 },
    { kind: 'barrel', x: 645, y: 406, width: 28, height: 28 },
    { kind: 'crate', x: 715, y: 290, width: 42, height: 42 },
  ],
  waves: [
    [
      { role: 'katana_rusher', x: 890, y: 190, facing: Math.PI },
      { role: 'katana_rusher', x: 890, y: 390, facing: Math.PI },
      { role: 'katana_rusher', x: 920, y: 290, facing: Math.PI },
      { role: 'katana_rusher', x: 910, y: 135, facing: Math.PI },
      { role: 'katana_rusher', x: 910, y: 445, facing: Math.PI },
    ],
    [
      { role: 'katana_rusher', x: 880, y: 135, facing: Math.PI },
      { role: 'katana_rusher', x: 880, y: 290, facing: Math.PI },
      { role: 'katana_rusher', x: 880, y: 445, facing: Math.PI },
      { role: 'katana_rusher', x: 915, y: 215, facing: Math.PI },
      { role: 'katana_rusher', x: 915, y: 365, facing: Math.PI },
      { role: 'katana_rusher', x: 925, y: 95, facing: Math.PI },
    ],
    [
      { role: 'katana_rusher', x: 915, y: 235, facing: Math.PI },
      { role: 'katana_rusher', x: 915, y: 345, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 115, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 290, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 465, facing: Math.PI },
      { role: 'katana_rusher', x: 920, y: 170, facing: Math.PI },
      { role: 'katana_rusher', x: 925, y: 420, facing: Math.PI },
    ],
    [
      { role: 'katana_rusher', x: 915, y: 290, facing: Math.PI },
      { role: 'katana_rusher', x: 910, y: 185, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 95, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 230, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 350, facing: Math.PI },
      { role: 'katana_rusher', x: 875, y: 485, facing: Math.PI },
      { role: 'katana_rusher', x: 920, y: 145, facing: Math.PI },
      { role: 'katana_rusher', x: 920, y: 435, facing: Math.PI },
    ],
    [
      { role: 'katana_rusher', x: 915, y: 215, facing: Math.PI },
      { role: 'katana_rusher', x: 915, y: 365, facing: Math.PI },
      { role: 'katana_rusher', x: 905, y: 145, facing: Math.PI },
      { role: 'katana_rusher', x: 905, y: 435, facing: Math.PI },
      { role: 'katana_rusher', x: 870, y: 90, facing: Math.PI },
      { role: 'katana_rusher', x: 870, y: 260, facing: Math.PI },
      { role: 'katana_rusher', x: 870, y: 320, facing: Math.PI },
      { role: 'katana_rusher', x: 870, y: 490, facing: Math.PI },
      { role: 'katana_rusher', x: 925, y: 180, facing: Math.PI },
      { role: 'katana_rusher', x: 925, y: 400, facing: Math.PI },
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

// ==================== EV-4: MODERN CENTER-TRACK SUBWAY CONCOURSE DEFENSE (Fixed 960x580, W HQ <- E waves) ====================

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
  objectiveHint: 'WAVE 1 / 5: 중앙 선로와 양측 승강장을 장악해 서쪽 HQ를 방어하세요',
  hq: { x: 96, y: 290, width: 72, height: 112, maxHp: 460 },
  turretPads: [
    { x: 285, y: 115 },
    { x: 285, y: 465 },
    { x: 445, y: 290 },
  ],
  playerSpawn: { x: 220, y: 290, hp: 155, speed: 144 },
  allies: [
    { role: 'assault', x: 215, y: 165 },
    { role: 'assault', x: 215, y: 415 },
    { role: 'sniper', x: 225, y: 340 },
  ],
  zones: [
    { kind: 'indoor', x: 480, y: 290, width: 940, height: 560 },
    // Wide center subway track splitting North & South boarding platforms
    { kind: 'subway_track', x: 625, y: 290, width: 650, height: 140 },
    { kind: 'plaza', x: 185, y: 290, width: 290, height: 500 },
  ],
  covers: [
    // Staggered ticket-hall turnstile walls & structural platform columns
    { kind: 'wall', x: 355, y: 165, width: 28, height: 86 },
    { kind: 'wall', x: 355, y: 415, width: 28, height: 86 },
    { kind: 'sandbag', x: 300, y: 240, width: 82, height: 22 },
    { kind: 'sandbag', x: 300, y: 340, width: 82, height: 22 },
    { kind: 'wall', x: 525, y: 115, width: 42, height: 34 },
    { kind: 'wall', x: 525, y: 465, width: 42, height: 34 },
    { kind: 'wall', x: 705, y: 165, width: 42, height: 34 },
    { kind: 'wall', x: 705, y: 415, width: 42, height: 34 },
    { kind: 'crate', x: 575, y: 290, width: 38, height: 38 },
    { kind: 'barrel', x: 645, y: 115, width: 28, height: 28 },
    { kind: 'barrel', x: 645, y: 465, width: 28, height: 28 },
    { kind: 'barrel', x: 745, y: 290, width: 28, height: 28 },
  ],
  waves: [
    [
      { role: 'riot_shield', x: 890, y: 290, facing: Math.PI },
      { role: 'assault', x: 915, y: 205, facing: Math.PI },
      { role: 'drone', x: 915, y: 375, facing: Math.PI },
      { role: 'assault', x: 880, y: 140, facing: Math.PI },
    ],
    [
      { role: 'riot_shield', x: 880, y: 220, facing: Math.PI },
      { role: 'riot_shield', x: 880, y: 360, facing: Math.PI },
      { role: 'drone', x: 915, y: 120, facing: Math.PI },
      { role: 'drone', x: 915, y: 460, facing: Math.PI },
      { role: 'assault', x: 925, y: 290, facing: Math.PI },
    ],
    [
      { role: 'riot_shield', x: 880, y: 290, facing: Math.PI },
      { role: 'assault', x: 925, y: 130, facing: Math.PI },
      { role: 'assault', x: 925, y: 450, facing: Math.PI },
      { role: 'drone', x: 895, y: 200, facing: Math.PI },
      { role: 'drone', x: 895, y: 380, facing: Math.PI },
      { role: 'assault', x: 915, y: 290, facing: Math.PI },
    ],
    [
      { role: 'riot_shield', x: 915, y: 290, facing: Math.PI },
      { role: 'riot_shield', x: 875, y: 205, facing: Math.PI },
      { role: 'riot_shield', x: 875, y: 375, facing: Math.PI },
      { role: 'assault', x: 925, y: 120, facing: Math.PI },
      { role: 'drone', x: 900, y: 155, facing: Math.PI },
      { role: 'drone', x: 900, y: 425, facing: Math.PI },
      { role: 'assault', x: 915, y: 470, facing: Math.PI },
    ],
    [
      { role: 'riot_shield', x: 915, y: 215, facing: Math.PI },
      { role: 'riot_shield', x: 915, y: 365, facing: Math.PI },
      { role: 'riot_shield', x: 875, y: 165, facing: Math.PI },
      { role: 'riot_shield', x: 875, y: 415, facing: Math.PI },
      { role: 'drone', x: 900, y: 105, facing: Math.PI },
      { role: 'drone', x: 900, y: 475, facing: Math.PI },
      { role: 'assault', x: 925, y: 255, facing: Math.PI },
      { role: 'assault', x: 925, y: 325, facing: Math.PI },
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
