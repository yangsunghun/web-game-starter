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

// ==================== EV-2: WWII OUTPOST SIEGE DEFENSE (Fixed 960x580, 4-way) ====================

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
  objectiveHint: 'WAVE 1 / 5: 사방에서 몰려오는 공세로부터 중앙 HQ를 사수하세요',
  hq: { x: 480, y: 290, width: 76, height: 76, maxHp: 450 },
  turretPads: [
    { x: 340, y: 185 },
    { x: 620, y: 185 },
    { x: 480, y: 430 },
  ],
  playerSpawn: { x: 480, y: 380, hp: 150, speed: 138 },
  allies: [
    { role: 'rifleman', x: 400, y: 290 },
    { role: 'rifleman', x: 560, y: 290 },
    { role: 'assault', x: 480, y: 200 },
  ],
  zones: [
    // Radial dirt roads meeting at central fortified plaza
    { kind: 'road_h', x: 480, y: 290, width: 960, height: 92 },
    { kind: 'road_v', x: 480, y: 290, width: 92, height: 580 },
    { kind: 'plaza', x: 480, y: 290, width: 320, height: 240 },
    // Outer craters
    { kind: 'crater', x: 180, y: 135, width: 84, height: 72 },
    { kind: 'crater', x: 780, y: 145, width: 88, height: 70 },
    { kind: 'crater', x: 190, y: 455, width: 80, height: 68 },
    { kind: 'crater', x: 790, y: 445, width: 86, height: 74 },
  ],
  covers: [
    // Sandbag ring around plaza (hq.x+85=565,290 kept open for reinforce spawn)
    { kind: 'sandbag', x: 330, y: 290, width: 24, height: 84 },
    { kind: 'sandbag', x: 635, y: 290, width: 24, height: 84 },
    { kind: 'sandbag', x: 480, y: 165, width: 92, height: 24 },
    { kind: 'sandbag', x: 480, y: 465, width: 92, height: 24 },
    // Corner pillboxes
    { kind: 'wall', x: 200, y: 180, width: 42, height: 42 },
    { kind: 'wall', x: 760, y: 180, width: 42, height: 42 },
    { kind: 'wall', x: 200, y: 400, width: 42, height: 42 },
    { kind: 'wall', x: 760, y: 400, width: 42, height: 42 },
    // Explosive drums on approaches
    { kind: 'barrel', x: 120, y: 290, width: 28, height: 28 },
    { kind: 'barrel', x: 840, y: 290, width: 28, height: 28 },
    { kind: 'barrel', x: 480, y: 80, width: 28, height: 28 },
    { kind: 'barrel', x: 480, y: 505, width: 28, height: 28 },
    // Crates & hedgehogs
    { kind: 'crate', x: 265, y: 235, width: 36, height: 36 },
    { kind: 'crate', x: 695, y: 345, width: 36, height: 36 },
    { kind: 'hedgehog', x: 120, y: 120, width: 38, height: 38 },
    { kind: 'hedgehog', x: 840, y: 460, width: 38, height: 38 },
  ],
  waves: [
    // Wave 1: West & East
    [
      { role: 'rifleman', x: 45, y: 260 },
      { role: 'rifleman', x: 45, y: 325 },
      { role: 'assault', x: 915, y: 260 },
      { role: 'rifleman', x: 915, y: 325 },
      { role: 'rifleman', x: 480, y: 40 },
    ],
    // Wave 2: All 4 sides
    [
      { role: 'assault', x: 45, y: 200 },
      { role: 'rifleman', x: 45, y: 380 },
      { role: 'assault', x: 915, y: 200 },
      { role: 'rifleman', x: 915, y: 380 },
      { role: 'assault', x: 440, y: 40 },
      { role: 'sniper', x: 520, y: 540 },
    ],
    // Wave 3: Heavy East + pincers
    [
      { role: 'heavy', x: 910, y: 290 },
      { role: 'assault', x: 45, y: 160 },
      { role: 'assault', x: 45, y: 420 },
      { role: 'rifleman', x: 380, y: 40 },
      { role: 'rifleman', x: 580, y: 40 },
      { role: 'rifleman', x: 380, y: 540 },
      { role: 'sniper', x: 580, y: 540 },
    ],
    // Wave 4: Multi-vector storm
    [
      { role: 'heavy', x: 50, y: 290 },
      { role: 'sniper', x: 915, y: 110 },
      { role: 'sniper', x: 915, y: 470 },
      { role: 'assault', x: 260, y: 40 },
      { role: 'assault', x: 700, y: 40 },
      { role: 'assault', x: 260, y: 540 },
      { role: 'assault', x: 700, y: 540 },
      { role: 'rifleman', x: 915, y: 290 },
    ],
    // Wave 5: Final siege
    [
      { role: 'heavy', x: 50, y: 290 },
      { role: 'heavy', x: 910, y: 290 },
      { role: 'sniper', x: 160, y: 40 },
      { role: 'sniper', x: 800, y: 40 },
      { role: 'sniper', x: 160, y: 540 },
      { role: 'sniper', x: 800, y: 540 },
      { role: 'assault', x: 480, y: 40 },
      { role: 'assault', x: 480, y: 540 },
      { role: 'assault', x: 915, y: 170 },
      { role: 'assault', x: 45, y: 410 },
    ],
  ],
};
