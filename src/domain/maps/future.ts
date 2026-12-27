import type { BattlefieldConfig } from './types';

// ==================== 3-1: FUTURE SE AIRLOCK CONTAINMENT RING (Fixed 960x580, R -> L) ====================

export const MAP_FUT_1_LAB_STEALTH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'lab',
  stealthMode: true,
  fixedCamera: true,
  width: 960,
  height: 580,
  difficulty: {
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.32,
    enemyDamageMult: 1.28,
    enemyFireRateMult: 1.21,
    enemySpeedMult: 1.14,
    enemyDetectMult: 1.14,
    turretHp: 125,
    turretDamage: 14,
    turretFireIntervalMs: 320,
  },
  objectiveHint: 'SPEC-OPS: 남동 에어록 침투, HVT 제거 후 북서 탈출 포드로 이동하세요',
  playerSpawn: { x: 882, y: 508, hp: 125, speed: 146 },
  extractionZone: { x: 92, y: 88, radius: 46 },
  allies: [],
  enemyTurrets: [
    { x: 540, y: 95, baseAngle: Math.PI / 2, sweepRad: 0.78, range: 265 },
    { x: 245, y: 470, baseAngle: 0, sweepRad: 0.72, range: 265 },
  ],
  zones: [
    // Entire interior lab deck
    { kind: 'indoor', x: 480, y: 290, width: 936, height: 556 },
    // Off-center glowing coolant core
    { kind: 'coolant', x: 445, y: 295, width: 112, height: 150 },
    // NW Bio-vault & NE Server Bay
    { kind: 'plaza', x: 135, y: 145, width: 215, height: 225 },
    { kind: 'plaza', x: 830, y: 130, width: 210, height: 195 },
  ],
  covers: [
    // Sealed SE airlock (wall + EMP-vulnerable energy_barrier) around (882, 508)
    { kind: 'wall', x: 785, y: 415, width: 28, height: 70 },
    { kind: 'energy_barrier', x: 785, y: 505, width: 20, height: 110 },
    { kind: 'wall', x: 785, y: 570, width: 28, height: 20 },
    { kind: 'wall', x: 815, y: 390, width: 60, height: 26 },
    { kind: 'energy_barrier', x: 890, y: 390, width: 90, height: 20 },
    { kind: 'wall', x: 948, y: 390, width: 24, height: 26 },
    // Off-center coolant water blocker & reactor
    { kind: 'water_block', x: 445, y: 295, width: 112, height: 150 },
    { kind: 'reactor', x: 445, y: 295, width: 64, height: 64 },
    // Asymmetric lab security partitions
    { kind: 'wall', x: 285, y: 135, width: 28, height: 150 },
    { kind: 'energy_barrier', x: 285, y: 270, width: 22, height: 100 },
    { kind: 'wall', x: 655, y: 155, width: 28, height: 145 },
    { kind: 'energy_barrier', x: 655, y: 285, width: 22, height: 100 },
    { kind: 'crate', x: 565, y: 445, width: 42, height: 42 },
    { kind: 'barrel', x: 350, y: 365, width: 28, height: 28 },
    { kind: 'barrel', x: 745, y: 205, width: 28, height: 28 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 610,
        y: 350,
        facing: 0,
        patrol: [
          { x: 565, y: 350 },
          { x: 695, y: 350 },
        ],
      },
      { role: 'rifleman', x: 435, y: 485, facing: 0 },
      {
        role: 'assault',
        x: 155,
        y: 380,
        facing: 0,
        patrol: [
          { x: 115, y: 380 },
          { x: 215, y: 380 },
        ],
      },
      { role: 'rifleman', x: 390, y: 135, facing: 0 },
      { role: 'assault', x: 590, y: 210, facing: 0 },
      { role: 'rifleman', x: 165, y: 230, facing: 0 },
      { role: 'assault', x: 735, y: 115, facing: Math.PI },
      // 2 HVTs: NE server bay & NW bio-vault
      { role: 'assault', x: 855, y: 115, hvt: true, facing: Math.PI },
      { role: 'assault', x: 120, y: 120, hvt: true, facing: 0 },
    ],
  ],
};

// ==================== 3-2: FUTURE SPIRAL COOLANT ISLANDS (1680x1160, NE -> SW) ====================

export const MAP_FUT_2_REACTOR_PUSH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'reactor',
  stealthMode: true,
  width: 1680,
  height: 1160,
  difficulty: {
    tier: 5,
    label: 'NIGHTMARE',
    enemyHpMult: 1.34,
    enemyDamageMult: 1.3,
    enemyFireRateMult: 1.23,
    enemySpeedMult: 1.15,
    enemyDetectMult: 1.15,
    turretHp: 145,
    turretDamage: 16,
    turretFireIntervalMs: 280,
  },
  objectiveHint: 'SPEC-OPS: 냉각수 발전소 침투, HVT 3명 제거 후 서쪽 리프트로 탈출하세요',
  playerSpawn: { x: 1550, y: 125, hp: 125, speed: 146 },
  extractionZone: { x: 125, y: 585, radius: 58 },
  allies: [{ role: 'assault', x: 1490, y: 155 }],
  enemyTurrets: [
    { x: 920, y: 185, baseAngle: 0, sweepRad: 0.78, range: 360 },
    { x: 915, y: 580, baseAngle: 0, sweepRad: 0.9, range: 340 },
    { x: 380, y: 920, baseAngle: 0, sweepRad: 0.75, range: 340 },
  ],
  zones: [
    // NE Docking Bay
    { kind: 'indoor', x: 1525, y: 140, width: 290, height: 245 },
    // NW Cooling Wing (HVT #1)
    { kind: 'indoor', x: 250, y: 205, width: 410, height: 300 },
    // Center Turbine Hall (HVT #2)
    { kind: 'plaza', x: 875, y: 580, width: 410, height: 420 },
    // SW Master Control Deck (HVT #3)
    { kind: 'indoor', x: 245, y: 970, width: 410, height: 280 },
    // Asymmetric coolant channels forming spiral islands
    { kind: 'coolant', x: 645, y: 185, width: 110, height: 370 },
    { kind: 'coolant', x: 1185, y: 660, width: 110, height: 590 },
    { kind: 'coolant', x: 425, y: 690, width: 480, height: 100 },
    // Staggered bridges connecting the 3 islands
    { kind: 'bridge', x: 645, y: 295, width: 150, height: 96 },
    { kind: 'bridge', x: 1185, y: 445, width: 150, height: 96 },
    { kind: 'bridge', x: 1185, y: 885, width: 150, height: 96 },
    { kind: 'bridge', x: 470, y: 690, width: 110, height: 140 },
  ],
  covers: [
    // Sealed NE docking bay airlock (wall + EMP barrier) around (1550, 125)
    { kind: 'wall', x: 1380, y: 75, width: 32, height: 150 },
    { kind: 'energy_barrier', x: 1380, y: 200, width: 22, height: 100 },
    { kind: 'wall', x: 1425, y: 255, width: 95, height: 28 },
    { kind: 'energy_barrier', x: 1535, y: 255, width: 125, height: 22 },
    { kind: 'wall', x: 1640, y: 255, width: 80, height: 28 },
    // Coolant channel water blockers strictly outside bridges
    // Channel 1 (x=645, w=110, bridge y=247..343)
    { kind: 'water_block', x: 645, y: 123, width: 110, height: 246 },
    { kind: 'water_block', x: 645, y: 357, width: 110, height: 28 },
    // Channel 2 (x=1185, w=110, bridges y=397..493 & y=837..933)
    { kind: 'water_block', x: 1185, y: 381, width: 110, height: 32 },
    { kind: 'water_block', x: 1185, y: 665, width: 110, height: 344 },
    { kind: 'water_block', x: 1185, y: 944, width: 110, height: 22 },
    // Channel 3 (y=690, h=100, bridge x=415..525)
    { kind: 'water_block', x: 300, y: 690, width: 230, height: 100 },
    { kind: 'water_block', x: 595, y: 690, width: 140, height: 100 },
    // Center Turbine Hall twin reactors & EMP barriers
    { kind: 'reactor', x: 795, y: 470, width: 72, height: 72 },
    { kind: 'reactor', x: 965, y: 695, width: 72, height: 72 },
    { kind: 'energy_barrier', x: 1050, y: 445, width: 24, height: 120 },
    { kind: 'energy_barrier', x: 1050, y: 885, width: 24, height: 120 },
    // NW Cooling Wing walls (HVT #1)
    { kind: 'wall', x: 455, y: 165, width: 28, height: 175 },
    { kind: 'barrel', x: 340, y: 265, width: 30, height: 30 },
    // SW Master Control Deck walls (HVT #3)
    { kind: 'wall', x: 450, y: 990, width: 28, height: 185 },
    { kind: 'energy_barrier', x: 450, y: 840, width: 22, height: 110 },
    { kind: 'crate', x: 1380, y: 625, width: 46, height: 46 },
    { kind: 'crate', x: 830, y: 835, width: 46, height: 46 },
    { kind: 'barrel', x: 1390, y: 965, width: 32, height: 32 },
    { kind: 'barrel', x: 695, y: 585, width: 32, height: 32 },
    { kind: 'barrel', x: 265, y: 895, width: 32, height: 32 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 1395,
        y: 445,
        facing: 0,
        patrol: [
          { x: 1350, y: 445 },
          { x: 1475, y: 445 },
        ],
      },
      { role: 'drone', x: 1475, y: 745, facing: -Math.PI / 2 },
      {
        role: 'assault',
        x: 1395,
        y: 885,
        facing: 0,
        patrol: [
          { x: 1345, y: 885 },
          { x: 1485, y: 885 },
        ],
      },
      { role: 'drone', x: 1030, y: 295, facing: 0 },
      { role: 'assault', x: 795, y: 295, facing: 0 },
      { role: 'assault', x: 965, y: 465, facing: 0 },
      { role: 'drone', x: 735, y: 725, facing: 0 },
      { role: 'assault', x: 925, y: 885, facing: 0 },
      { role: 'drone', x: 355, y: 445, facing: 0 },
      { role: 'assault', x: 565, y: 935, facing: 0 },
      { role: 'assault', x: 315, y: 1045, facing: 0 },
      // 3 spiral power-plant HVTs
      { role: 'assault', x: 185, y: 185, hvt: true, facing: 0 },
      { role: 'assault', x: 805, y: 585, hvt: true, facing: 0 },
      { role: 'assault', x: 195, y: 980, hvt: true, facing: 0 },
    ],
  ],
};

// ==================== 3-3: FUTURE ORBITAL ELEVATOR SECURITY DOME (1280x1020, S -> N) ====================

export const MAP_FUT_3_ORBITAL_DOME: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'orbital_dome',
  stealthMode: true,
  width: 1280,
  height: 1020,
  difficulty: {
    tier: 5,
    label: 'NIGHTMARE',
    enemyHpMult: 1.36,
    enemyDamageMult: 1.32,
    enemyFireRateMult: 1.24,
    enemySpeedMult: 1.16,
    enemyDetectMult: 1.16,
    turretHp: 150,
    turretDamage: 16,
    turretFireIntervalMs: 270,
  },
  objectiveHint: 'SPEC-OPS: 궤도 보안 돔, HVT 3명 제거 후 북쪽 셔틀 해치로 탈출하세요',
  playerSpawn: { x: 640, y: 915, hp: 130, speed: 146 },
  extractionZone: { x: 640, y: 82, radius: 54 },
  allies: [],
  enemyTurrets: [
    { x: 640, y: 405, baseAngle: Math.PI / 2, sweepRad: 1.0, range: 280 },
    { x: 255, y: 385, baseAngle: 0, sweepRad: 0.72, range: 265 },
    { x: 1025, y: 385, baseAngle: Math.PI, sweepRad: 0.72, range: 265 },
  ],
  zones: [
    { kind: 'indoor', x: 640, y: 510, width: 1240, height: 980 },
    { kind: 'plaza', x: 640, y: 500, width: 520, height: 420 },
    { kind: 'coolant', x: 640, y: 500, width: 140, height: 140 },
    { kind: 'indoor', x: 640, y: 155, width: 420, height: 210 },
  ],
  covers: [
    // South airlock bulkhead sealing (640, 915) on frame 0
    { kind: 'wall', x: 640, y: 815, width: 210, height: 28 },
    { kind: 'wall', x: 465, y: 920, width: 28, height: 200 },
    { kind: 'wall', x: 815, y: 920, width: 28, height: 200 },
    { kind: 'wall', x: 465, y: 710, width: 170, height: 28 },
    { kind: 'wall', x: 815, y: 710, width: 170, height: 28 },
    // Concentric security ring walls & EMP barriers
    { kind: 'wall', x: 355, y: 500, width: 32, height: 240 },
    { kind: 'wall', x: 925, y: 500, width: 32, height: 240 },
    { kind: 'energy_barrier', x: 500, y: 340, width: 120, height: 22 },
    { kind: 'energy_barrier', x: 780, y: 340, width: 120, height: 22 },
    { kind: 'reactor', x: 640, y: 500, width: 78, height: 78 },
    { kind: 'barrel', x: 495, y: 505, width: 30, height: 30 },
    { kind: 'barrel', x: 785, y: 505, width: 30, height: 30 },
    { kind: 'crate', x: 240, y: 635, width: 46, height: 46 },
    { kind: 'crate', x: 1040, y: 635, width: 46, height: 46 },
    // North executive wing walls
    { kind: 'wall', x: 440, y: 155, width: 28, height: 165 },
    { kind: 'wall', x: 840, y: 155, width: 28, height: 165 },
  ],
  waves: [
    [
      {
        role: 'cyber_blade',
        x: 495,
        y: 625,
        facing: Math.PI / 2,
        patrol: [
          { x: 435, y: 625 },
          { x: 585, y: 625 },
        ],
      },
      { role: 'cyber_blade', x: 785, y: 625, facing: Math.PI / 2 },
      { role: 'cyber_blade', x: 640, y: 275, facing: Math.PI / 2 },
      { role: 'cyber_blade', x: 265, y: 265, facing: Math.PI / 2 },
      { role: 'cyber_blade', x: 1015, y: 265, facing: Math.PI / 2 },
      { role: 'assault', x: 455, y: 425, facing: Math.PI / 2 },
      { role: 'assault', x: 825, y: 425, facing: Math.PI / 2 },
      // 3 orbital dome HVTs
      { role: 'cyber_blade', x: 640, y: 145, hvt: true, facing: Math.PI / 2 },
      { role: 'cyber_blade', x: 185, y: 215, hvt: true, facing: 0 },
      { role: 'cyber_blade', x: 1095, y: 215, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 3-4: FUTURE DRONE ASSEMBLY FACTORY (1460x900, SE -> W) ====================

export const MAP_FUT_4_DRONE_FACTORY: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'drone_factory',
  stealthMode: true,
  width: 1460,
  height: 900,
  difficulty: {
    tier: 5,
    label: 'NIGHTMARE',
    enemyHpMult: 1.4,
    enemyDamageMult: 1.36,
    enemyFireRateMult: 1.27,
    enemySpeedMult: 1.17,
    enemyDetectMult: 1.18,
    turretHp: 160,
    turretDamage: 17,
    turretFireIntervalMs: 260,
  },
  objectiveHint: 'SPEC-OPS: 자동화 드론 공장, HVT 3명 제거 후 북서 화물 엘리베이터로 탈출하세요',
  playerSpawn: { x: 1345, y: 765, hp: 135, speed: 146 },
  extractionZone: { x: 110, y: 140, radius: 52 },
  allies: [],
  enemyTurrets: [
    { x: 685, y: 165, baseAngle: Math.PI / 2, sweepRad: 0.85, range: 290 },
    { x: 340, y: 695, baseAngle: 0, sweepRad: 0.78, range: 280 },
  ],
  zones: [
    { kind: 'indoor', x: 730, y: 450, width: 1420, height: 860 },
    // Parallel conveyor assembly lines
    { kind: 'conveyor', x: 620, y: 295, width: 920, height: 82 },
    { kind: 'conveyor', x: 620, y: 590, width: 920, height: 82 },
    // Cooling pits & reactor core
    { kind: 'coolant', x: 205, y: 445, width: 140, height: 220 },
    { kind: 'plaza', x: 695, y: 445, width: 280, height: 190 },
  ],
  covers: [
    // SE assembly bulkhead sealing (1345, 765) on frame 0
    { kind: 'wall', x: 1375, y: 645, width: 170, height: 28 },
    { kind: 'wall', x: 1200, y: 775, width: 28, height: 250 },
    { kind: 'wall', x: 1220, y: 545, width: 220, height: 28 },
    { kind: 'wall', x: 1080, y: 695, width: 28, height: 240 },
    // Factory baffles & EMP barriers
    { kind: 'water_block', x: 205, y: 445, width: 140, height: 220 },
    { kind: 'energy_barrier', x: 855, y: 445, width: 24, height: 145 },
    { kind: 'energy_barrier', x: 525, y: 445, width: 24, height: 145 },
    { kind: 'reactor', x: 695, y: 445, width: 72, height: 72 },
    { kind: 'wall', x: 430, y: 205, width: 32, height: 170 },
    { kind: 'wall', x: 960, y: 205, width: 32, height: 170 },
    { kind: 'wall', x: 430, y: 725, width: 32, height: 145 },
    { kind: 'barrel', x: 590, y: 445, width: 30, height: 30 },
    { kind: 'barrel', x: 795, y: 315, width: 30, height: 30 },
    { kind: 'barrel', x: 890, y: 615, width: 30, height: 30 },
    { kind: 'crate', x: 980, y: 445, width: 46, height: 46 },
  ],
  waves: [
    [
      { role: 'spider_bot', x: 955, y: 590, facing: 0 },
      { role: 'spider_bot', x: 915, y: 295, facing: 0 },
      { role: 'spider_bot', x: 565, y: 590, facing: 0 },
      {
        role: 'drone',
        x: 845,
        y: 175,
        facing: 0,
        patrol: [
          { x: 745, y: 175 },
          { x: 915, y: 175 },
        ],
      },
      {
        role: 'drone',
        x: 585,
        y: 715,
        facing: 0,
        patrol: [
          { x: 495, y: 715 },
          { x: 695, y: 715 },
        ],
      },
      { role: 'shield_heavy', x: 760, y: 445, facing: 0 },
      { role: 'shield_heavy', x: 355, y: 445, facing: 0 },
      { role: 'drone', x: 620, y: 380, facing: 0 },
      // 3 factory director HVTs
      { role: 'shield_heavy', x: 215, y: 165, hvt: true, facing: 0 },
      { role: 'shield_heavy', x: 215, y: 735, hvt: true, facing: 0 },
      { role: 'shield_heavy', x: 1125, y: 175, hvt: true, facing: 0 },
    ],
  ],
};

// ==================== 3-5: FUTURE OMEGA CORE ARENA DOMINATION (1360x1040) ====================

export const MAP_FUT_3_OMEGA_ARENA: BattlefieldConfig = {
  mode: 'domination',
  theater: 'omega',
  width: 1360,
  height: 1040,
  difficulty: {
    tier: 5,
    label: 'NIGHTMARE',
    enemyHpMult: 1.25,
    enemyDamageMult: 1.2,
    enemyFireRateMult: 1.14,
    enemySpeedMult: 1.08,
    enemyDetectMult: 1.1,
  },
  objectiveHint: '오메가 코어 아레나: 중앙 코어(B)와 발전 베이(A, C)를 점령하세요',
  playerSpawn: { x: 130, y: 520, hp: 155, speed: 146 },
  allies: [
    { role: 'rifleman', x: 120, y: 360 },
    { role: 'rifleman', x: 120, y: 680 },
    { role: 'assault', x: 215, y: 520 },
  ],
  allyReinforcePoints: [
    { x: 120, y: 260 },
    { x: 120, y: 780 },
  ],
  enemyReinforcePoints: [
    { x: 1240, y: 260 },
    { x: 1240, y: 780 },
  ],
  dominationPoints: [
    { id: 'A', label: 'A', x: 680, y: 175, radius: 82 },
    { id: 'B', label: 'B', x: 680, y: 520, radius: 92 },
    { id: 'C', label: 'C', x: 680, y: 865, radius: 82 },
  ],
  zones: [
    // Symmetrical N/S generator indoor bays
    { kind: 'indoor', x: 680, y: 175, width: 420, height: 220 },
    { kind: 'indoor', x: 680, y: 865, width: 420, height: 220 },
    // 4 coolant moat segments framing center B
    { kind: 'coolant', x: 515, y: 375, width: 150, height: 120 },
    { kind: 'coolant', x: 845, y: 375, width: 150, height: 120 },
    { kind: 'coolant', x: 515, y: 665, width: 150, height: 120 },
    { kind: 'coolant', x: 845, y: 665, width: 150, height: 120 },
    // N/S/E/W bridges to central plaza B
    { kind: 'bridge', x: 680, y: 375, width: 120, height: 130 },
    { kind: 'bridge', x: 680, y: 665, width: 120, height: 130 },
    { kind: 'bridge', x: 465, y: 520, width: 180, height: 130 },
    { kind: 'bridge', x: 895, y: 520, width: 180, height: 130 },
    // Central Omega plaza
    { kind: 'plaza', x: 680, y: 520, width: 290, height: 250 },
  ],
  covers: [
    // Coolant moat water blockers
    { kind: 'water_block', x: 515, y: 375, width: 150, height: 120 },
    { kind: 'water_block', x: 845, y: 375, width: 150, height: 120 },
    { kind: 'water_block', x: 515, y: 665, width: 150, height: 120 },
    { kind: 'water_block', x: 845, y: 665, width: 150, height: 120 },
    // 4 corner reactor pillars framing center B
    { kind: 'reactor', x: 575, y: 420, width: 54, height: 54 },
    { kind: 'reactor', x: 785, y: 420, width: 54, height: 54 },
    { kind: 'reactor', x: 575, y: 620, width: 54, height: 54 },
    { kind: 'reactor', x: 785, y: 620, width: 54, height: 54 },
    // Energy barrier shields flanking approaches
    { kind: 'energy_barrier', x: 340, y: 310, width: 24, height: 120 },
    { kind: 'energy_barrier', x: 340, y: 730, width: 24, height: 120 },
    { kind: 'energy_barrier', x: 1020, y: 310, width: 24, height: 120 },
    { kind: 'energy_barrier', x: 1020, y: 730, width: 24, height: 120 },
    // Generator bay walls & plasma canisters
    { kind: 'wall', x: 470, y: 175, width: 32, height: 110 },
    { kind: 'wall', x: 890, y: 175, width: 32, height: 110 },
    { kind: 'wall', x: 470, y: 865, width: 32, height: 110 },
    { kind: 'wall', x: 890, y: 865, width: 32, height: 110 },
    { kind: 'barrel', x: 680, y: 270, width: 30, height: 30 },
    { kind: 'barrel', x: 680, y: 770, width: 30, height: 30 },
    { kind: 'crate', x: 280, y: 520, width: 44, height: 44 },
    { kind: 'crate', x: 1080, y: 520, width: 44, height: 44 },
  ],
  waves: [
    [
      { role: 'assault', x: 1215, y: 220 },
      { role: 'assault', x: 1215, y: 520 },
      { role: 'assault', x: 1215, y: 820 },
      { role: 'cyber_blade', x: 1110, y: 370 },
      { role: 'shield_heavy', x: 1255, y: 670 },
    ],
  ],
};
