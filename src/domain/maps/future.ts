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
    enemyDamageMult: 1.3,
    enemyFireRateMult: 1.22,
    enemySpeedMult: 1.12,
    enemyDetectMult: 1.18,
    turretHp: 125,
    turretDamage: 14,
    turretFireIntervalMs: 320,
  },
  objectiveHint: 'SPEC-OPS: 남동 에어록(우측에서 좌측), EMP로 격벽을 해제하고 터렛을 우회하세요',
  playerSpawn: { x: 882, y: 508, hp: 125, speed: 146 },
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
      { role: 'sniper', x: 590, y: 210, facing: 0 },
      { role: 'rifleman', x: 165, y: 230, facing: 0 },
      { role: 'assault', x: 735, y: 115, facing: Math.PI },
      // 2 HVTs: NE server bay & NW bio-vault
      { role: 'heavy', x: 855, y: 115, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 120, y: 120, hvt: true, facing: 0 },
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
    enemyHpMult: 1.42,
    enemyDamageMult: 1.38,
    enemyFireRateMult: 1.28,
    enemySpeedMult: 1.16,
    enemyDetectMult: 1.22,
    turretHp: 145,
    turretDamage: 16,
    turretFireIntervalMs: 280,
  },
  objectiveHint: 'SPEC-OPS: 북동 도킹 베이에서 남서 제어실, 3개 냉각수 섬과 터렛 3기를 돌파하세요',
  playerSpawn: { x: 1550, y: 125, hp: 125, speed: 146 },
  allies: [],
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
      { role: 'rifleman', x: 1475, y: 745, facing: -Math.PI / 2 },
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
      { role: 'sniper', x: 1030, y: 295, facing: 0 },
      { role: 'rifleman', x: 795, y: 295, facing: 0 },
      { role: 'assault', x: 965, y: 465, facing: 0 },
      { role: 'rifleman', x: 735, y: 725, facing: 0 },
      { role: 'assault', x: 925, y: 885, facing: 0 },
      { role: 'sniper', x: 355, y: 445, facing: 0 },
      { role: 'rifleman', x: 565, y: 935, facing: 0 },
      { role: 'assault', x: 315, y: 1045, facing: 0 },
      // 3 spiral power-plant HVTs
      { role: 'heavy', x: 185, y: 185, hvt: true, facing: 0 },
      { role: 'heavy', x: 805, y: 585, hvt: true, facing: 0 },
      { role: 'heavy', x: 195, y: 980, hvt: true, facing: 0 },
    ],
  ],
};

// ==================== 3-3: FUTURE OMEGA CORE ARENA DOMINATION (1360x1040) ====================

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
      { role: 'rifleman', x: 1110, y: 370 },
      { role: 'sniper', x: 1255, y: 670 },
    ],
  ],
};
