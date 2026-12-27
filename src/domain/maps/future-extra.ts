import type { BattlefieldConfig } from './types';

// ==================== 3-4: FUTURE CONCENTRIC CYBER VAULT (1240x1180, S -> N) ====================

export const MAP_FUT_4_CYBER_VAULT: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'lab',
  stealthMode: true,
  width: 1240,
  height: 1180,
  difficulty: {
    tier: 5,
    label: 'NIGHTMARE',
    enemyHpMult: 1.38,
    enemyDamageMult: 1.34,
    enemyFireRateMult: 1.26,
    enemySpeedMult: 1.16,
    enemyDetectMult: 1.17,
    turretHp: 155,
    turretDamage: 16,
    turretFireIntervalMs: 270,
  },
  objectiveHint: 'SPEC-OPS: 사이버 금고, HVT 3명 제거 후 북쪽 전송 게이트로 탈출하세요',
  playerSpawn: { x: 620, y: 1085, hp: 135, speed: 146 },
  extractionZone: { x: 620, y: 95, radius: 54 },
  allies: [],
  enemyTurrets: [
    { x: 250, y: 590, baseAngle: 0, sweepRad: 0.78, range: 280 },
    { x: 990, y: 590, baseAngle: Math.PI, sweepRad: 0.78, range: 280 },
  ],
  zones: [
    { kind: 'indoor', x: 620, y: 590, width: 1200, height: 1140 },
    // Outer ring service bay plaza & inner vault chamber
    { kind: 'plaza', x: 620, y: 590, width: 520, height: 500 },
    { kind: 'coolant', x: 620, y: 590, width: 170, height: 170 },
    { kind: 'plaza', x: 620, y: 120, width: 320, height: 180 },
  ],
  covers: [
    // South service shaft blast shield concealing (620, 1085) with open left/right exits
    { kind: 'wall', x: 620, y: 985, width: 338, height: 28 },
    { kind: 'crate', x: 425, y: 1105, width: 44, height: 44 },
    { kind: 'crate', x: 815, y: 1105, width: 44, height: 44 },
    // Concentric middle vault walls & EMP-breakable energy gates (4 offset entryways)
    { kind: 'wall', x: 355, y: 400, width: 28, height: 185 },
    { kind: 'wall', x: 355, y: 780, width: 28, height: 185 },
    { kind: 'wall', x: 885, y: 400, width: 28, height: 185 },
    { kind: 'wall', x: 885, y: 780, width: 28, height: 185 },
    { kind: 'energy_barrier', x: 355, y: 590, width: 24, height: 140 },
    { kind: 'energy_barrier', x: 885, y: 590, width: 24, height: 140 },
    { kind: 'energy_barrier', x: 620, y: 315, width: 150, height: 24 },
    { kind: 'energy_barrier', x: 620, y: 865, width: 150, height: 24 },
    // Inner vault coolant core & server racks
    { kind: 'water_block', x: 620, y: 590, width: 170, height: 170 },
    { kind: 'reactor', x: 620, y: 590, width: 72, height: 72 },
    { kind: 'crate', x: 455, y: 455, width: 46, height: 46 },
    { kind: 'crate', x: 785, y: 455, width: 46, height: 46 },
    { kind: 'crate', x: 455, y: 725, width: 46, height: 46 },
    { kind: 'crate', x: 785, y: 725, width: 46, height: 46 },
    { kind: 'barrel', x: 205, y: 365, width: 28, height: 28 },
    { kind: 'barrel', x: 1035, y: 365, width: 28, height: 28 },
    { kind: 'barrel', x: 205, y: 815, width: 28, height: 28 },
    { kind: 'barrel', x: 1035, y: 815, width: 28, height: 28 },
  ],
  waves: [
    [
      {
        role: 'cyber_blade',
        x: 415,
        y: 925,
        facing: Math.PI / 2,
        patrol: [
          { x: 265, y: 925 },
          { x: 495, y: 925 },
        ],
      },
      {
        role: 'cyber_blade',
        x: 825,
        y: 925,
        facing: Math.PI / 2,
        patrol: [
          { x: 745, y: 925 },
          { x: 975, y: 925 },
        ],
      },
      { role: 'drone', x: 465, y: 590, facing: Math.PI / 2 },
      { role: 'drone', x: 775, y: 590, facing: Math.PI / 2 },
      { role: 'cyber_blade', x: 620, y: 415, facing: Math.PI / 2 },
      {
        role: 'cyber_blade',
        x: 620,
        y: 235,
        facing: Math.PI / 2,
        patrol: [
          { x: 445, y: 235 },
          { x: 795, y: 235 },
        ],
      },
      { role: 'drone', x: 215, y: 245, facing: Math.PI / 2 },
      { role: 'cyber_blade', x: 185, y: 455, hvt: true, facing: 0 },
      { role: 'cyber_blade', x: 1055, y: 455, hvt: true, facing: Math.PI },
      { role: 'cyber_blade', x: 620, y: 765, hvt: true, facing: Math.PI / 2 },
    ],
  ],
};

// ==================== 3-6: FUTURE 3-TIER VERTICAL REACTOR SHAFT (1060x1600, SE -> NW) ====================

export const MAP_FUT_6_FUSION_CONDUIT: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'reactor',
  stealthMode: true,
  width: 1060,
  height: 1600,
  difficulty: {
    tier: 5,
    label: 'NIGHTMARE',
    enemyHpMult: 1.42,
    enemyDamageMult: 1.38,
    enemyFireRateMult: 1.29,
    enemySpeedMult: 1.18,
    enemyDetectMult: 1.19,
    turretHp: 165,
    turretDamage: 17,
    turretFireIntervalMs: 255,
  },
  objectiveHint: 'SPEC-OPS: 핵융합 도관, HVT 3명 제거 후 북서 냉각 해치로 탈출하세요',
  playerSpawn: { x: 925, y: 1495, hp: 135, speed: 146 },
  extractionZone: { x: 135, y: 105, radius: 54 },
  allies: [
    { role: 'assault', x: 880, y: 1455 },
    { role: 'rifleman', x: 965, y: 1455 },
  ],
  enemyTurrets: [
    { x: 525, y: 945, baseAngle: Math.PI / 2, sweepRad: 0.78, range: 280 },
    { x: 205, y: 695, baseAngle: 0, sweepRad: 0.72, range: 270 },
    { x: 845, y: 315, baseAngle: Math.PI, sweepRad: 0.72, range: 270 },
  ],
  zones: [
    { kind: 'indoor', x: 530, y: 800, width: 1020, height: 1560 },
    // Lower horizontal coolant chasm (single West bridge)
    { kind: 'coolant', x: 530, y: 1095, width: 1020, height: 110 },
    { kind: 'bridge', x: 255, y: 1095, width: 138, height: 136 },
    // Upper horizontal coolant chasm (offset Center & East bridges)
    { kind: 'coolant', x: 530, y: 505, width: 1020, height: 110 },
    { kind: 'bridge', x: 525, y: 505, width: 120, height: 136 },
    { kind: 'bridge', x: 845, y: 505, width: 120, height: 136 },
    // Central reactor chamber plaza
    { kind: 'plaza', x: 530, y: 800, width: 420, height: 240 },
  ],
  covers: [
    // Lower coolant blockers outside West bridge (255)
    { kind: 'water_block', x: 93, y: 1095, width: 186, height: 110 },
    { kind: 'water_block', x: 692, y: 1095, width: 736, height: 110 },
    // Upper coolant blockers outside bridges (525, 845)
    { kind: 'water_block', x: 232, y: 505, width: 465, height: 110 },
    { kind: 'water_block', x: 685, y: 505, width: 200, height: 110 },
    { kind: 'water_block', x: 982, y: 505, width: 155, height: 110 },
    // SE intake duct bulkhead shielding (925, 1495) with open west exit
    { kind: 'wall', x: 805, y: 1525, width: 28, height: 135 },
    { kind: 'wall', x: 925, y: 1355, width: 215, height: 28 },
    // Tier 1 (South intake floor)
    { kind: 'reactor', x: 560, y: 1315, width: 68, height: 68 },
    { kind: 'energy_barrier', x: 395, y: 1295, width: 24, height: 130 },
    { kind: 'barrel', x: 675, y: 1245, width: 30, height: 30 },
    { kind: 'crate', x: 205, y: 1295, width: 46, height: 46 },
    // Tier 2 (Central fusion core chamber)
    { kind: 'reactor', x: 530, y: 785, width: 76, height: 76 },
    { kind: 'wall', x: 345, y: 785, width: 28, height: 165 },
    { kind: 'wall', x: 715, y: 785, width: 28, height: 165 },
    { kind: 'energy_barrier', x: 530, y: 655, width: 160, height: 24 },
    { kind: 'barrel', x: 625, y: 865, width: 30, height: 30 },
    { kind: 'crate', x: 855, y: 725, width: 46, height: 46 },
    // Tier 3 (North cryo vault)
    { kind: 'reactor', x: 530, y: 245, width: 72, height: 72 },
    { kind: 'wall', x: 355, y: 235, width: 28, height: 175 },
    { kind: 'energy_barrier', x: 695, y: 245, width: 24, height: 140 },
    { kind: 'barrel', x: 435, y: 315, width: 30, height: 30 },
    { kind: 'crate', x: 765, y: 165, width: 46, height: 46 },
  ],
  waves: [
    [
      {
        role: 'spider_bot',
        x: 495,
        y: 1225,
        facing: 0,
        patrol: [
          { x: 445, y: 1200 },
          { x: 645, y: 1200 },
        ],
      },
      { role: 'assault', x: 310, y: 1385, facing: 0 },
      { role: 'assault', x: 255, y: 945, facing: Math.PI / 2 },
      {
        role: 'spider_bot',
        x: 785,
        y: 865,
        facing: Math.PI,
        patrol: [
          { x: 760, y: 775 },
          { x: 925, y: 775 },
        ],
      },
      { role: 'assault', x: 530, y: 605, facing: Math.PI / 2 },
      {
        role: 'spider_bot',
        x: 615,
        y: 355,
        facing: Math.PI / 2,
        patrol: [
          { x: 495, y: 375 },
          { x: 745, y: 375 },
        ],
      },
      { role: 'assault', x: 265, y: 325, facing: 0 },
      { role: 'assault', x: 185, y: 1435, hvt: true, facing: 0 },
      { role: 'assault', x: 885, y: 945, hvt: true, facing: Math.PI },
      { role: 'assault', x: 530, y: 135, hvt: true, facing: Math.PI / 2 },
    ],
  ],
};

// ==================== 3-7: FUTURE 3-TOWER ORBITAL SKY-BRIDGE SPIRE (1660x860, SW -> NE) ====================

export const MAP_FUT_7_ORBITAL_SPIRE: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'orbital_dome',
  stealthMode: true,
  width: 1660,
  height: 860,
  difficulty: {
    tier: 5,
    label: 'NIGHTMARE',
    enemyHpMult: 1.44,
    enemyDamageMult: 1.4,
    enemyFireRateMult: 1.3,
    enemySpeedMult: 1.19,
    enemyDetectMult: 1.2,
    turretHp: 170,
    turretDamage: 18,
    turretFireIntervalMs: 250,
  },
  objectiveHint: 'SPEC-OPS: 궤도 첨탑, HVT 3명 제거 후 북동 탈출 셔틀로 이동하세요',
  playerSpawn: { x: 115, y: 745, hp: 135, speed: 146 },
  extractionZone: { x: 1545, y: 120, radius: 54 },
  allies: [],
  enemyTurrets: [
    { x: 830, y: 145, baseAngle: Math.PI / 2, sweepRad: 0.78, range: 280 },
    { x: 830, y: 715, baseAngle: -Math.PI / 2, sweepRad: 0.78, range: 280 },
    { x: 1335, y: 430, baseAngle: Math.PI, sweepRad: 0.75, range: 280 },
  ],
  zones: [
    // Deep orbital void coolant backdrop separating 3 tower decks
    { kind: 'coolant', x: 830, y: 430, width: 1660, height: 860 },
    // West Launch Tower
    { kind: 'indoor', x: 245, y: 430, width: 410, height: 780 },
    // Center Relay Hub
    { kind: 'plaza', x: 830, y: 430, width: 430, height: 720 },
    // East Command Spire
    { kind: 'indoor', x: 1415, y: 430, width: 410, height: 780 },
    // 3 asymmetric sky-bridges linking West -> Center -> East
    { kind: 'bridge', x: 532, y: 205, width: 185, height: 88 },
    { kind: 'conveyor', x: 532, y: 495, width: 185, height: 92 },
    { kind: 'bridge', x: 1127, y: 315, width: 185, height: 92 },
    { kind: 'conveyor', x: 1127, y: 650, width: 185, height: 90 },
  ],
  covers: [
    // Void chasms outside West->Center sky-bridges (y:205, y:495)
    { kind: 'water_block', x: 532, y: 80, width: 165, height: 160 },
    { kind: 'water_block', x: 532, y: 349, width: 165, height: 200 },
    { kind: 'water_block', x: 532, y: 701, width: 165, height: 318 },
    // Void chasms outside Center->East sky-bridges (y:315, y:650)
    { kind: 'water_block', x: 1127, y: 134, width: 165, height: 268 },
    { kind: 'water_block', x: 1127, y: 483, width: 165, height: 244 },
    { kind: 'water_block', x: 1127, y: 778, width: 165, height: 164 },
    // SW docking pod walls shielding (115, 745) with open east exit
    { kind: 'wall', x: 240, y: 775, width: 28, height: 120 },
    { kind: 'wall', x: 135, y: 615, width: 230, height: 28 },
    // West Tower interior
    { kind: 'reactor', x: 325, y: 355, width: 64, height: 64 },
    { kind: 'wall', x: 185, y: 245, width: 28, height: 155 },
    { kind: 'barrel', x: 365, y: 545, width: 28, height: 28 },
    // Center Relay Hub
    { kind: 'reactor', x: 830, y: 430, width: 74, height: 74 },
    { kind: 'energy_barrier', x: 705, y: 335, width: 24, height: 125 },
    { kind: 'energy_barrier', x: 955, y: 525, width: 24, height: 125 },
    { kind: 'wall', x: 755, y: 590, width: 125, height: 26 },
    { kind: 'barrel', x: 830, y: 295, width: 28, height: 28 },
    { kind: 'crate', x: 945, y: 225, width: 46, height: 46 },
    // East Command Spire
    { kind: 'wall', x: 1415, y: 255, width: 165, height: 28 },
    { kind: 'reactor', x: 1495, y: 545, width: 64, height: 64 },
    { kind: 'energy_barrier', x: 1320, y: 560, width: 24, height: 125 },
    { kind: 'barrel', x: 1385, y: 660, width: 28, height: 28 },
  ],
  waves: [
    [
      {
        role: 'drone',
        x: 345,
        y: 485,
        facing: Math.PI / 2,
        patrol: [
          { x: 275, y: 485 },
          { x: 405, y: 485 },
        ],
      },
      { role: 'laser_sniper', x: 715, y: 205, facing: Math.PI },
      { role: 'drone', x: 755, y: 495, facing: Math.PI },
      {
        role: 'drone',
        x: 925,
        y: 385,
        facing: Math.PI,
        patrol: [
          { x: 865, y: 315 },
          { x: 985, y: 315 },
        ],
      },
      { role: 'laser_sniper', x: 935, y: 645, facing: Math.PI },
      {
        role: 'laser_sniper',
        x: 1455,
        y: 315,
        facing: Math.PI,
        patrol: [
          { x: 1345, y: 315 },
          { x: 1555, y: 315 },
        ],
      },
      { role: 'drone', x: 1435, y: 650, facing: Math.PI },
      { role: 'laser_sniper', x: 265, y: 150, hvt: true, facing: Math.PI / 2 },
      { role: 'laser_sniper', x: 830, y: 645, hvt: true, facing: Math.PI },
      { role: 'laser_sniper', x: 1515, y: 725, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 3-8: FUTURE 4-BAY TITAN MECH HANGAR (1580x1120, SE -> NW) ====================

export const MAP_FUT_8_MECH_HANGAR: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'drone_factory',
  stealthMode: true,
  width: 1580,
  height: 1120,
  difficulty: {
    tier: 5,
    label: 'NIGHTMARE',
    enemyHpMult: 1.46,
    enemyDamageMult: 1.42,
    enemyFireRateMult: 1.32,
    enemySpeedMult: 1.2,
    enemyDetectMult: 1.21,
    turretHp: 175,
    turretDamage: 18,
    turretFireIntervalMs: 245,
  },
  objectiveHint: 'SPEC-OPS: 메카 격납고, HVT 3명 제거 후 북서 도크로 탈출하세요',
  playerSpawn: { x: 1465, y: 1005, hp: 135, speed: 146 },
  extractionZone: { x: 115, y: 115, radius: 54 },
  allies: [
    { role: 'assault', x: 1415, y: 970 },
    { role: 'rifleman', x: 1495, y: 945 },
  ],
  enemyTurrets: [
    { x: 760, y: 200, baseAngle: Math.PI / 2, sweepRad: 0.85, range: 290 },
    { x: 485, y: 895, baseAngle: 0, sweepRad: 0.8, range: 285 },
  ],
  zones: [
    { kind: 'indoor', x: 790, y: 560, width: 1540, height: 1080 },
    // Two offset automated crane conveyors
    { kind: 'conveyor', x: 830, y: 395, width: 920, height: 82 },
    { kind: 'conveyor', x: 750, y: 725, width: 920, height: 82 },
    // Western elevated control wing
    { kind: 'plaza', x: 195, y: 560, width: 290, height: 680 },
  ],
  covers: [
    // SE loading airlock bulkhead shielding (1465, 1005) with open west exit
    { kind: 'wall', x: 1345, y: 1025, width: 28, height: 170 },
    { kind: 'wall', x: 1430, y: 865, width: 290, height: 28 },
    // 4 staggered titan mech assembly bays (reactors + gantry walls + crates)
    { kind: 'reactor', x: 525, y: 245, width: 70, height: 70 },
    { kind: 'wall', x: 645, y: 245, width: 28, height: 155 },
    { kind: 'reactor', x: 1095, y: 245, width: 70, height: 70 },
    { kind: 'wall', x: 1215, y: 245, width: 28, height: 155 },
    { kind: 'reactor', x: 595, y: 560, width: 70, height: 70 },
    { kind: 'wall', x: 790, y: 560, width: 28, height: 165 },
    { kind: 'reactor', x: 1065, y: 560, width: 70, height: 70 },
    { kind: 'wall', x: 965, y: 895, width: 28, height: 165 },
    { kind: 'reactor', x: 1125, y: 895, width: 68, height: 68 },
    // Western control wing EMP security line
    { kind: 'energy_barrier', x: 345, y: 315, width: 24, height: 135 },
    { kind: 'energy_barrier', x: 345, y: 560, width: 24, height: 135 },
    { kind: 'energy_barrier', x: 345, y: 805, width: 24, height: 135 },
    { kind: 'wall', x: 345, y: 175, width: 28, height: 105 },
    // Fuel barrels & heavy parts crates
    { kind: 'barrel', x: 695, y: 560, width: 30, height: 30 },
    { kind: 'barrel', x: 925, y: 560, width: 30, height: 30 },
    { kind: 'barrel', x: 925, y: 265, width: 30, height: 30 },
    { kind: 'crate', x: 1345, y: 560, width: 48, height: 48 },
    { kind: 'crate', x: 545, y: 975, width: 48, height: 48 },
    { kind: 'crate', x: 795, y: 895, width: 48, height: 48 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 1155,
        y: 725,
        facing: 0,
        patrol: [
          { x: 1045, y: 725 },
          { x: 1245, y: 725 },
        ],
      },
      { role: 'shield_heavy', x: 895, y: 725, facing: 0 },
      { role: 'assault', x: 635, y: 725, facing: 0 },
      {
        role: 'assault',
        x: 945,
        y: 395,
        facing: 0,
        patrol: [
          { x: 765, y: 395 },
          { x: 1165, y: 395 },
        ],
      },
      { role: 'assault', x: 1295, y: 395, facing: 0 },
      { role: 'shield_heavy', x: 525, y: 395, facing: 0 },
      {
        role: 'assault',
        x: 205,
        y: 635,
        facing: 0,
        patrol: [
          { x: 185, y: 485 },
          { x: 185, y: 765 },
        ],
      },
      { role: 'shield_heavy', x: 1375, y: 215, hvt: true, facing: Math.PI },
      { role: 'shield_heavy', x: 645, y: 925, hvt: true, facing: 0 },
      { role: 'shield_heavy', x: 195, y: 365, hvt: true, facing: 0 },
    ],
  ],
};

// ==================== 3-9: FUTURE STEPPED OMEGA BASTION (1640x1100, SW -> NE) ====================

export const MAP_FUT_9_CORE_PERIMETER: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'omega',
  stealthMode: true,
  width: 1640,
  height: 1100,
  difficulty: {
    tier: 5,
    label: 'NIGHTMARE',
    enemyHpMult: 1.48,
    enemyDamageMult: 1.44,
    enemyFireRateMult: 1.34,
    enemySpeedMult: 1.21,
    enemyDetectMult: 1.22,
    turretHp: 185,
    turretDamage: 19,
    turretFireIntervalMs: 240,
  },
  objectiveHint: 'SPEC-OPS: 오메가 외곽 방어선, HVT 3명 제거 후 북동 코어 게이트로 탈출하세요',
  playerSpawn: { x: 115, y: 985, hp: 140, speed: 148 },
  extractionZone: { x: 1525, y: 125, radius: 54 },
  allies: [
    { role: 'assault', x: 165, y: 945 },
    { role: 'sniper', x: 165, y: 1025 },
  ],
  enemyTurrets: [
    { x: 565, y: 325, baseAngle: Math.PI / 2, sweepRad: 0.78, range: 290 },
    { x: 1095, y: 695, baseAngle: Math.PI, sweepRad: 0.78, range: 295 },
    { x: 1320, y: 325, baseAngle: Math.PI, sweepRad: 0.75, range: 295 },
  ],
  zones: [
    { kind: 'indoor', x: 820, y: 550, width: 1600, height: 1060 },
    // Stepped vertical coolant moat separating outer ring from inner Omega Citadel
    { kind: 'coolant', x: 785, y: 550, width: 125, height: 1060 },
    { kind: 'bridge', x: 785, y: 265, width: 155, height: 110 },
    { kind: 'bridge', x: 785, y: 785, width: 155, height: 110 },
    // Inner Omega Citadel deck
    { kind: 'plaza', x: 1270, y: 495, width: 580, height: 680 },
  ],
  covers: [
    // Coolant moat blockers outside bridges (y:265, y:785)
    { kind: 'water_block', x: 785, y: 105, width: 125, height: 210 },
    { kind: 'water_block', x: 785, y: 525, width: 125, height: 410 },
    { kind: 'water_block', x: 785, y: 955, width: 125, height: 230 },
    // SW breach alcove shielding (115, 985) with open east exit
    { kind: 'wall', x: 240, y: 1020, width: 28, height: 125 },
    { kind: 'wall', x: 125, y: 845, width: 215, height: 28 },
    // Line 1: Outer sensor wall & EMP barrier gates
    { kind: 'wall', x: 465, y: 175, width: 28, height: 195 },
    { kind: 'wall', x: 465, y: 585, width: 28, height: 215 },
    { kind: 'energy_barrier', x: 465, y: 375, width: 24, height: 140 },
    { kind: 'energy_barrier', x: 465, y: 815, width: 24, height: 150 },
    { kind: 'reactor', x: 315, y: 495, width: 64, height: 64 },
    { kind: 'barrel', x: 615, y: 695, width: 30, height: 30 },
    { kind: 'crate', x: 615, y: 465, width: 46, height: 46 },
    // Line 2 & 3: Inner Omega Citadel defense ring
    { kind: 'wall', x: 1025, y: 205, width: 28, height: 165 },
    { kind: 'wall', x: 1025, y: 855, width: 28, height: 165 },
    { kind: 'energy_barrier', x: 1025, y: 525, width: 24, height: 175 },
    { kind: 'reactor', x: 1225, y: 525, width: 76, height: 76 },
    { kind: 'wall', x: 1385, y: 255, width: 28, height: 155 },
    { kind: 'wall', x: 1385, y: 745, width: 28, height: 155 },
    { kind: 'barrel', x: 1125, y: 385, width: 30, height: 30 },
    { kind: 'barrel', x: 1165, y: 615, width: 30, height: 30 },
    { kind: 'crate', x: 1495, y: 525, width: 48, height: 48 },
  ],
  waves: [
    [
      {
        role: 'cyber_blade',
        x: 365,
        y: 685,
        facing: Math.PI,
        patrol: [
          { x: 295, y: 685 },
          { x: 395, y: 685 },
        ],
      },
      { role: 'drone', x: 365, y: 255, facing: Math.PI },
      {
        role: 'shield_heavy',
        x: 615,
        y: 265,
        facing: Math.PI,
        patrol: [
          { x: 545, y: 225 },
          { x: 675, y: 225 },
        ],
      },
      { role: 'drone', x: 625, y: 825, facing: Math.PI },
      {
        role: 'cyber_blade',
        x: 945,
        y: 525,
        facing: Math.PI,
        patrol: [
          { x: 945, y: 385 },
          { x: 945, y: 665 },
        ],
      },
      { role: 'shield_heavy', x: 1185, y: 265, facing: Math.PI },
      { role: 'drone', x: 1225, y: 825, facing: Math.PI },
      { role: 'shield_heavy', x: 205, y: 175, hvt: true, facing: 0 },
      { role: 'shield_heavy', x: 1485, y: 885, hvt: true, facing: Math.PI },
      { role: 'shield_heavy', x: 1245, y: 155, hvt: true, facing: Math.PI },
    ],
  ],
};
