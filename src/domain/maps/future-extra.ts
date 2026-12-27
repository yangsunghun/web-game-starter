import type { BattlefieldConfig } from './types';

// ==================== 3-4: FUTURE CYBER VAULT (1340x920, W -> E) ====================

export const MAP_FUT_4_CYBER_VAULT: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'lab',
  stealthMode: true,
  width: 1340,
  height: 920,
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
  objectiveHint: 'SPEC-OPS: 사이버 금고, HVT 3명 제거 후 동쪽 전송 게이트로 탈출하세요',
  playerSpawn: { x: 105, y: 460, hp: 135, speed: 146 },
  extractionZone: { x: 1235, y: 460, radius: 54 },
  allies: [],
  enemyTurrets: [
    { x: 670, y: 205, baseAngle: Math.PI / 2, sweepRad: 0.8, range: 275 },
    { x: 670, y: 715, baseAngle: -Math.PI / 2, sweepRad: 0.8, range: 275 },
  ],
  zones: [
    { kind: 'indoor', x: 670, y: 460, width: 1300, height: 880 },
    { kind: 'coolant', x: 670, y: 460, width: 180, height: 180 },
    { kind: 'plaza', x: 1125, y: 460, width: 280, height: 420 },
  ],
  covers: [
    // West airlock sealing (105, 460)
    { kind: 'wall', x: 215, y: 460, width: 28, height: 220 },
    { kind: 'wall', x: 345, y: 175, width: 28, height: 340 },
    { kind: 'wall', x: 345, y: 745, width: 28, height: 340 },
    { kind: 'water_block', x: 670, y: 460, width: 180, height: 180 },
    { kind: 'energy_barrier', x: 525, y: 315, width: 24, height: 125 },
    { kind: 'energy_barrier', x: 525, y: 605, width: 24, height: 125 },
    { kind: 'energy_barrier', x: 845, y: 315, width: 24, height: 125 },
    { kind: 'energy_barrier', x: 845, y: 605, width: 24, height: 125 },
    { kind: 'reactor', x: 995, y: 460, width: 64, height: 64 },
    { kind: 'barrel', x: 465, y: 460, width: 28, height: 28 },
  ],
  waves: [
    [
      { role: 'cyber_blade', x: 495, y: 215, facing: Math.PI },
      { role: 'cyber_blade', x: 495, y: 705, facing: Math.PI },
      { role: 'cyber_blade', x: 925, y: 460, facing: Math.PI },
      { role: 'shield_heavy', x: 760, y: 215, facing: Math.PI },
      { role: 'shield_heavy', x: 760, y: 705, facing: Math.PI },
      { role: 'spider_bot', x: 890, y: 295, facing: Math.PI },
      { role: 'heavy', x: 1125, y: 245, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1125, y: 675, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 670, y: 125, hvt: true, facing: Math.PI / 2 },
    ],
  ],
};

// ==================== 3-6: FUTURE FUSION CONDUIT (1440x940, SW -> NE) ====================

export const MAP_FUT_6_FUSION_CONDUIT: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'reactor',
  stealthMode: true,
  width: 1440,
  height: 940,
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
  objectiveHint: 'SPEC-OPS: 핵융합 도관, HVT 3명 제거 후 북동 냉각 해치로 탈출하세요',
  playerSpawn: { x: 115, y: 825, hp: 135, speed: 146 },
  extractionZone: { x: 1320, y: 120, radius: 56 },
  allies: [],
  enemyTurrets: [
    { x: 720, y: 470, baseAngle: Math.PI / 2, sweepRad: 0.9, range: 280 },
    { x: 1140, y: 285, baseAngle: Math.PI, sweepRad: 0.72, range: 270 },
  ],
  zones: [
    { kind: 'indoor', x: 720, y: 470, width: 1400, height: 900 },
    { kind: 'coolant', x: 520, y: 470, width: 110, height: 520 },
    { kind: 'coolant', x: 920, y: 470, width: 110, height: 520 },
    { kind: 'bridge', x: 520, y: 470, width: 140, height: 110 },
    { kind: 'bridge', x: 920, y: 470, width: 140, height: 110 },
  ],
  covers: [
    // SW airlock sealing (115, 825)
    { kind: 'wall', x: 95, y: 705, width: 190, height: 28 },
    { kind: 'wall', x: 245, y: 825, width: 28, height: 210 },
    { kind: 'wall', x: 265, y: 605, width: 220, height: 28 },
    { kind: 'wall', x: 405, y: 740, width: 28, height: 240 },
    // Coolant blockers outside bridges
    { kind: 'water_block', x: 520, y: 312, width: 110, height: 204 },
    { kind: 'water_block', x: 520, y: 628, width: 110, height: 204 },
    { kind: 'water_block', x: 920, y: 312, width: 110, height: 204 },
    { kind: 'water_block', x: 920, y: 628, width: 110, height: 204 },
    { kind: 'reactor', x: 720, y: 245, width: 68, height: 68 },
    { kind: 'reactor', x: 720, y: 695, width: 68, height: 68 },
    { kind: 'energy_barrier', x: 1095, y: 470, width: 24, height: 155 },
    { kind: 'barrel', x: 720, y: 365, width: 30, height: 30 },
  ],
  waves: [
    [
      { role: 'spider_bot', x: 655, y: 470, facing: Math.PI },
      { role: 'spider_bot', x: 805, y: 470, facing: Math.PI },
      { role: 'shield_heavy', x: 720, y: 585, facing: Math.PI },
      { role: 'shield_heavy', x: 1165, y: 470, facing: Math.PI },
      { role: 'cyber_blade', x: 355, y: 285, facing: Math.PI / 2 },
      { role: 'drone', x: 1085, y: 695, facing: Math.PI },
      { role: 'heavy', x: 245, y: 175, hvt: true, facing: 0 },
      { role: 'heavy', x: 720, y: 135, hvt: true, facing: Math.PI / 2 },
      { role: 'heavy', x: 1215, y: 745, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 3-7: FUTURE ORBITAL SPIRE (1360x1000, N -> S) ====================

export const MAP_FUT_7_ORBITAL_SPIRE: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'orbital_dome',
  stealthMode: true,
  width: 1360,
  height: 1000,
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
  objectiveHint: 'SPEC-OPS: 궤도 첨탑, HVT 3명 제거 후 남쪽 탈출 셔틀로 이동하세요',
  playerSpawn: { x: 680, y: 95, hp: 135, speed: 146 },
  extractionZone: { x: 680, y: 905, radius: 54 },
  allies: [],
  enemyTurrets: [
    { x: 265, y: 500, baseAngle: 0, sweepRad: 0.72, range: 280 },
    { x: 1095, y: 500, baseAngle: Math.PI, sweepRad: 0.72, range: 280 },
    { x: 680, y: 695, baseAngle: -Math.PI / 2, sweepRad: 0.85, range: 280 },
  ],
  zones: [
    { kind: 'indoor', x: 680, y: 500, width: 1320, height: 960 },
    { kind: 'plaza', x: 680, y: 500, width: 520, height: 340 },
    { kind: 'conveyor', x: 680, y: 315, width: 880, height: 76 },
  ],
  covers: [
    // North entry airlock sealing (680, 95)
    { kind: 'wall', x: 680, y: 195, width: 220, height: 28 },
    { kind: 'wall', x: 505, y: 100, width: 28, height: 200 },
    { kind: 'wall', x: 855, y: 100, width: 28, height: 200 },
    { kind: 'wall', x: 495, y: 300, width: 170, height: 28 },
    { kind: 'wall', x: 865, y: 300, width: 170, height: 28 },
    // Spire ring pillars
    { kind: 'reactor', x: 515, y: 500, width: 64, height: 64 },
    { kind: 'reactor', x: 845, y: 500, width: 64, height: 64 },
    { kind: 'energy_barrier', x: 680, y: 500, width: 150, height: 24 },
    { kind: 'wall', x: 380, y: 745, width: 28, height: 155 },
    { kind: 'wall', x: 980, y: 745, width: 28, height: 155 },
    { kind: 'barrel', x: 680, y: 405, width: 30, height: 30 },
  ],
  waves: [
    [
      { role: 'laser_sniper', x: 385, y: 405, facing: -Math.PI / 2 },
      { role: 'laser_sniper', x: 975, y: 405, facing: -Math.PI / 2 },
      { role: 'cyber_blade', x: 605, y: 435, facing: -Math.PI / 2 },
      { role: 'cyber_blade', x: 755, y: 435, facing: -Math.PI / 2 },
      { role: 'shield_heavy', x: 680, y: 595, facing: -Math.PI / 2 },
      { role: 'spider_bot', x: 530, y: 695, facing: -Math.PI / 2 },
      { role: 'heavy', x: 215, y: 765, hvt: true, facing: 0 },
      { role: 'heavy', x: 1145, y: 765, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 680, y: 795, hvt: true, facing: -Math.PI / 2 },
    ],
  ],
};

// ==================== 3-8: FUTURE MECH HANGAR (1480x960, NW -> SE) ====================

export const MAP_FUT_8_MECH_HANGAR: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'drone_factory',
  stealthMode: true,
  width: 1480,
  height: 960,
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
  objectiveHint: 'SPEC-OPS: 메카 격납고, HVT 3명 제거 후 남동 도크로 탈출하세요',
  playerSpawn: { x: 110, y: 120, hp: 135, speed: 146 },
  extractionZone: { x: 1370, y: 840, radius: 56 },
  allies: [],
  enemyTurrets: [
    { x: 740, y: 215, baseAngle: Math.PI / 2, sweepRad: 0.85, range: 290 },
    { x: 1085, y: 695, baseAngle: Math.PI, sweepRad: 0.85, range: 290 },
  ],
  zones: [
    { kind: 'indoor', x: 740, y: 480, width: 1440, height: 920 },
    { kind: 'conveyor', x: 740, y: 365, width: 1040, height: 84 },
    { kind: 'conveyor', x: 740, y: 595, width: 1040, height: 84 },
    { kind: 'plaza', x: 740, y: 480, width: 320, height: 180 },
  ],
  covers: [
    // NW entry airlock sealing (110, 120)
    { kind: 'wall', x: 235, y: 110, width: 28, height: 220 },
    { kind: 'wall', x: 85, y: 245, width: 170, height: 28 },
    { kind: 'wall', x: 210, y: 350, width: 240, height: 28 },
    // Hangar bulkheads & barriers
    { kind: 'wall', x: 520, y: 480, width: 30, height: 175 },
    { kind: 'wall', x: 960, y: 480, width: 30, height: 175 },
    { kind: 'energy_barrier', x: 740, y: 480, width: 160, height: 24 },
    { kind: 'reactor', x: 465, y: 245, width: 64, height: 64 },
    { kind: 'reactor', x: 1015, y: 245, width: 64, height: 64 },
    { kind: 'barrel', x: 640, y: 480, width: 30, height: 30 },
    { kind: 'barrel', x: 840, y: 480, width: 30, height: 30 },
    { kind: 'crate', x: 1215, y: 480, width: 48, height: 48 },
  ],
  waves: [
    [
      { role: 'spider_bot', x: 640, y: 365, facing: Math.PI },
      { role: 'spider_bot', x: 840, y: 365, facing: Math.PI },
      { role: 'spider_bot', x: 640, y: 595, facing: Math.PI },
      { role: 'shield_heavy', x: 880, y: 595, facing: Math.PI },
      { role: 'shield_heavy', x: 1125, y: 480, facing: Math.PI },
      { role: 'cyber_blade', x: 580, y: 745, facing: Math.PI },
      { role: 'drone', x: 1185, y: 295, facing: Math.PI },
      { role: 'heavy', x: 1285, y: 205, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 315, y: 765, hvt: true, facing: 0 },
      { role: 'heavy', x: 740, y: 765, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 3-9: FUTURE CORE PERIMETER (1500x980, E -> W) ====================

export const MAP_FUT_9_CORE_PERIMETER: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'omega',
  stealthMode: true,
  width: 1500,
  height: 980,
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
  objectiveHint: 'SPEC-OPS: 오메가 외곽 방어선, HVT 3명 제거 후 서쪽 리프트로 탈출하세요',
  playerSpawn: { x: 1395, y: 490, hp: 140, speed: 148 },
  extractionZone: { x: 110, y: 490, radius: 56 },
  allies: [],
  enemyTurrets: [
    { x: 965, y: 255, baseAngle: 0, sweepRad: 0.72, range: 295 },
    { x: 965, y: 725, baseAngle: 0, sweepRad: 0.72, range: 295 },
    { x: 465, y: 490, baseAngle: 0, sweepRad: 0.85, range: 295 },
  ],
  zones: [
    { kind: 'indoor', x: 750, y: 490, width: 1460, height: 940 },
    { kind: 'coolant', x: 645, y: 265, width: 140, height: 180 },
    { kind: 'coolant', x: 645, y: 715, width: 140, height: 180 },
    { kind: 'plaza', x: 325, y: 490, width: 320, height: 420 },
  ],
  covers: [
    // East airlock sealing (1395, 490)
    { kind: 'wall', x: 1275, y: 490, width: 28, height: 220 },
    { kind: 'wall', x: 1145, y: 180, width: 28, height: 350 },
    { kind: 'wall', x: 1145, y: 800, width: 28, height: 350 },
    { kind: 'water_block', x: 645, y: 265, width: 140, height: 180 },
    { kind: 'water_block', x: 645, y: 715, width: 140, height: 180 },
    { kind: 'reactor', x: 845, y: 490, width: 72, height: 72 },
    { kind: 'energy_barrier', x: 545, y: 490, width: 24, height: 185 },
    { kind: 'wall', x: 315, y: 255, width: 28, height: 165 },
    { kind: 'wall', x: 315, y: 725, width: 28, height: 165 },
    { kind: 'barrel', x: 750, y: 490, width: 30, height: 30 },
  ],
  waves: [
    [
      { role: 'cyber_blade', x: 965, y: 490, facing: 0 },
      { role: 'cyber_blade', x: 750, y: 205, facing: 0 },
      { role: 'cyber_blade', x: 750, y: 775, facing: 0 },
      { role: 'shield_heavy', x: 645, y: 490, facing: 0 },
      { role: 'shield_heavy', x: 385, y: 365, facing: 0 },
      { role: 'spider_bot', x: 525, y: 695, facing: 0 },
      { role: 'drone', x: 525, y: 285, facing: 0 },
      { role: 'heavy', x: 215, y: 215, hvt: true, facing: 0 },
      { role: 'heavy', x: 215, y: 765, hvt: true, facing: 0 },
      { role: 'heavy', x: 315, y: 490, hvt: true, facing: 0 },
    ],
  ],
};
