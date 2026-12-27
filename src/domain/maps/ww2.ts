import type { BattlefieldConfig } from './types';

// ==================== 1-1: WWII SW TRENCH ZIG-ZAG SPEC-OPS (Fixed 960x580) ====================

export const MAP_WW2_2_BUNKER_STEALTH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'bunker',
  stealthMode: true,
  fixedCamera: true,
  width: 960,
  height: 580,
  difficulty: {
    tier: 1,
    label: 'ROOKIE',
    enemyHpMult: 0.9,
    enemyDamageMult: 0.85,
    enemyFireRateMult: 0.85,
    enemySpeedMult: 0.92,
    enemyDetectMult: 0.9,
  },
  objectiveHint: 'SPEC-OPS: 남서 참호 돌파, 지그재그 진지를 우회해 HVT 2명을 제거하세요',
  playerSpawn: { x: 78, y: 506, hp: 125, speed: 138 },
  allies: [],
  zones: [
    // SW staging dugout
    { kind: 'trench', x: 105, y: 495, width: 175, height: 155 },
    // Diagonal zig-zag trenches heading NE
    { kind: 'trench', x: 325, y: 295, width: 110, height: 220 },
    { kind: 'trench', x: 525, y: 120, width: 250, height: 84 },
    // Shell craters
    { kind: 'crater', x: 520, y: 390, width: 96, height: 80 },
    { kind: 'crater', x: 220, y: 245, width: 84, height: 70 },
    // NW concrete pillbox, SE supply depot, NE officer bunker
    { kind: 'indoor', x: 135, y: 110, width: 190, height: 145 },
    { kind: 'indoor', x: 790, y: 475, width: 245, height: 155 },
    { kind: 'indoor', x: 835, y: 115, width: 205, height: 160 },
  ],
  covers: [
    // L-shaped SW dugout walls sealing (78, 506) on frame 0
    { kind: 'wall', x: 100, y: 395, width: 200, height: 28 },
    { kind: 'wall', x: 198, y: 446, width: 28, height: 100 },
    // Lower baffle sealing straight-east rays through the south gap (y:496..580)
    { kind: 'wall', x: 338, y: 505, width: 28, height: 150 },
    // Diagonal mid-field trench walls & armor wreck
    { kind: 'wall', x: 425, y: 290, width: 28, height: 165 },
    { kind: 'wreck', x: 545, y: 290, width: 78, height: 46 },
    { kind: 'wire', x: 265, y: 335, width: 72, height: 34 },
    { kind: 'sandbag', x: 485, y: 195, width: 82, height: 22 },
    // NW pillbox wall
    { kind: 'wall', x: 230, y: 115, width: 24, height: 110 },
    { kind: 'crate', x: 120, y: 195, width: 38, height: 38 },
    // SE supply depot walls & barrels
    { kind: 'wall', x: 665, y: 470, width: 26, height: 135 },
    { kind: 'wall', x: 780, y: 392, width: 165, height: 24 },
    { kind: 'barrel', x: 720, y: 455, width: 28, height: 28 },
    { kind: 'crate', x: 855, y: 515, width: 40, height: 40 },
    // NE officer bunker walls & barrels
    { kind: 'wall', x: 730, y: 115, width: 26, height: 120 },
    { kind: 'wall', x: 840, y: 196, width: 180, height: 24 },
    { kind: 'barrel', x: 775, y: 115, width: 28, height: 28 },
    { kind: 'sandbag', x: 635, y: 365, width: 74, height: 22 },
  ],
  waves: [
    [
      {
        role: 'rifleman',
        x: 315,
        y: 120,
        facing: Math.PI / 2,
        patrol: [
          { x: 285, y: 120 },
          { x: 395, y: 120 },
        ],
      },
      {
        role: 'rifleman',
        x: 545,
        y: 115,
        facing: Math.PI,
        patrol: [
          { x: 485, y: 115 },
          { x: 630, y: 115 },
        ],
      },
      { role: 'assault', x: 560, y: 465, facing: Math.PI },
      { role: 'sniper', x: 775, y: 295, facing: Math.PI },
      // 2 HVTs: NE officer bunker & SE supply depot
      { role: 'heavy', x: 860, y: 115, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 790, y: 485, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 1-2: WWII UPHILL STAGGERED ARTILLERY (Vertical 1120x1420, SE -> NW) ====================

export const MAP_WW2_2_ARTILLERY_STEALTH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'artillery',
  stealthMode: true,
  width: 1120,
  height: 1420,
  difficulty: {
    tier: 2,
    label: 'TACTICAL',
    enemyHpMult: 1.0,
    enemyDamageMult: 1.0,
    enemyFireRateMult: 1.0,
    enemySpeedMult: 1.0,
    enemyDetectMult: 1.0,
  },
  objectiveHint: 'SPEC-OPS: 남동에서 북서 계단식 포병 진지, 장교 HVT 2명을 제거하세요',
  playerSpawn: { x: 960, y: 1310, hp: 125, speed: 138 },
  allies: [],
  zones: [
    // SE entry trench
    { kind: 'trench', x: 960, y: 1300, width: 250, height: 190 },
    // Supply road running diagonally uphill
    { kind: 'road_v', x: 545, y: 740, width: 135, height: 960 },
    // 3 staggered artillery gun pits
    { kind: 'trench', x: 265, y: 1085, width: 270, height: 170 },
    { kind: 'indoor', x: 875, y: 650, width: 280, height: 220 },
    { kind: 'indoor', x: 235, y: 215, width: 320, height: 250 },
    // Shell craters
    { kind: 'crater', x: 460, y: 1210, width: 120, height: 100 },
    { kind: 'crater', x: 355, y: 740, width: 135, height: 115 },
    { kind: 'crater', x: 760, y: 360, width: 125, height: 110 },
  ],
  covers: [
    // SE staging trench walls sealing (960, 1310) on frame 0
    { kind: 'wall', x: 800, y: 1295, width: 32, height: 250 },
    { kind: 'wall', x: 915, y: 1185, width: 210, height: 32 },
    // Northern ridge baffle blocking rays through east exit (x:1020..1120)
    { kind: 'wall', x: 990, y: 1025, width: 260, height: 32 },
    // SW lower gun pit
    { kind: 'sandbag', x: 280, y: 1170, width: 120, height: 26 },
    { kind: 'wall', x: 410, y: 1055, width: 30, height: 165 },
    { kind: 'crate', x: 145, y: 1025, width: 42, height: 42 },
    { kind: 'barrel', x: 245, y: 1025, width: 30, height: 30 },
    // Mid-slope obstacles & barbed wire
    { kind: 'wreck', x: 545, y: 950, width: 88, height: 52 },
    { kind: 'hedgehog', x: 695, y: 890, width: 42, height: 42 },
    { kind: 'wire', x: 260, y: 865, width: 185, height: 40 },
    { kind: 'wire', x: 660, y: 475, width: 175, height: 40 },
    // Center-East middle battery (HVT #1)
    { kind: 'wall', x: 735, y: 650, width: 30, height: 175 },
    { kind: 'wall', x: 875, y: 760, width: 240, height: 28 },
    { kind: 'wall', x: 915, y: 540, width: 200, height: 28 },
    { kind: 'sandbag', x: 660, y: 640, width: 26, height: 96 },
    { kind: 'barrel', x: 810, y: 695, width: 30, height: 30 },
    { kind: 'crate', x: 965, y: 685, width: 44, height: 44 },
    // West flank sniper cover
    { kind: 'sandbag', x: 245, y: 585, width: 100, height: 26 },
    // NW elevated command dugout (HVT #2)
    { kind: 'wall', x: 400, y: 215, width: 32, height: 200 },
    { kind: 'wall', x: 210, y: 342, width: 220, height: 30 },
    { kind: 'barrel', x: 315, y: 155, width: 30, height: 30 },
    { kind: 'crate', x: 135, y: 270, width: 44, height: 44 },
    { kind: 'sandbag', x: 545, y: 320, width: 102, height: 26 },
  ],
  waves: [
    [
      {
        role: 'rifleman',
        x: 245,
        y: 1100,
        facing: Math.PI / 2,
        patrol: [
          { x: 185, y: 1100 },
          { x: 335, y: 1100 },
        ],
      },
      { role: 'assault', x: 375, y: 925, facing: Math.PI / 2 },
      {
        role: 'rifleman',
        x: 545,
        y: 805,
        facing: Math.PI / 2,
        patrol: [
          { x: 495, y: 805 },
          { x: 605, y: 805 },
        ],
      },
      { role: 'sniper', x: 185, y: 645, facing: Math.PI / 2 },
      { role: 'assault', x: 585, y: 545, facing: Math.PI / 2 },
      { role: 'rifleman', x: 895, y: 455, facing: Math.PI / 2 },
      { role: 'assault', x: 315, y: 435, facing: Math.PI / 2 },
      // 2 artillery officer HVTs
      { role: 'heavy', x: 880, y: 620, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 205, y: 195, hvt: true, facing: Math.PI / 2 },
    ],
  ],
};

// ==================== 1-3: WWII NORTH BREACH STAR-KEEP (Square 1360x1180, Top -> Inner Keep) ====================

export const MAP_WW2_3_FORTRESS_STEALTH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'fortress',
  stealthMode: true,
  width: 1360,
  height: 1180,
  difficulty: {
    tier: 3,
    label: 'VETERAN',
    enemyHpMult: 1.1,
    enemyDamageMult: 1.1,
    enemyFireRateMult: 1.08,
    enemySpeedMult: 1.04,
    enemyDetectMult: 1.05,
  },
  objectiveHint: 'SPEC-OPS: 북문 돌파 성채, 외곽과 내성을 우회해 사령관 HVT 3명을 제거하세요',
  playerSpawn: { x: 680, y: 86, hp: 125, speed: 138 },
  allies: [],
  zones: [
    // North siege breach courtyard
    { kind: 'crater', x: 680, y: 265, width: 145, height: 105 },
    { kind: 'road_v', x: 680, y: 485, width: 130, height: 420 },
    // West Barracks / Armory (HVT #1)
    { kind: 'indoor', x: 200, y: 540, width: 250, height: 340 },
    // East Motor Pool
    { kind: 'plaza', x: 1140, y: 600, width: 260, height: 300 },
    // SE Officer Annex (HVT #2)
    { kind: 'indoor', x: 1150, y: 985, width: 260, height: 210 },
    // South-Central Inner Keep (HVT #3)
    { kind: 'indoor', x: 680, y: 880, width: 390, height: 270 },
    { kind: 'plaza', x: 680, y: 540, width: 360, height: 220 },
  ],
  covers: [
    // North siege staging walls sealing (680, 86) on frame 0
    { kind: 'wall', x: 680, y: 185, width: 420, height: 30 },
    { kind: 'wall', x: 390, y: 95, width: 30, height: 190 },
    { kind: 'wall', x: 970, y: 95, width: 30, height: 190 },
    // Bastion flank shields blocking angled sightlines from side courtyards
    { kind: 'wall', x: 425, y: 310, width: 150, height: 28 },
    { kind: 'wall', x: 935, y: 310, width: 150, height: 28 },
    // West Barracks walls (HVT #1)
    { kind: 'wall', x: 330, y: 455, width: 28, height: 130 },
    { kind: 'wall', x: 330, y: 660, width: 28, height: 105 },
    { kind: 'wall', x: 195, y: 375, width: 245, height: 26 },
    { kind: 'wall', x: 195, y: 710, width: 245, height: 26 },
    { kind: 'crate', x: 140, y: 445, width: 44, height: 44 },
    { kind: 'barrel', x: 265, y: 605, width: 30, height: 30 },
    // Central courtyard cover
    { kind: 'wreck', x: 680, y: 525, width: 90, height: 52 },
    { kind: 'hedgehog', x: 525, y: 460, width: 42, height: 42 },
    { kind: 'hedgehog', x: 835, y: 460, width: 42, height: 42 },
    { kind: 'wire', x: 515, y: 625, width: 120, height: 36 },
    { kind: 'wire', x: 845, y: 625, width: 120, height: 36 },
    // East Motor Pool & watchtower
    { kind: 'wreck', x: 1140, y: 515, width: 88, height: 50 },
    { kind: 'sandbag', x: 1015, y: 575, width: 26, height: 96 },
    { kind: 'barrel', x: 1220, y: 665, width: 30, height: 30 },
    { kind: 'crate', x: 1065, y: 715, width: 44, height: 44 },
    // Inner Keep concentric walls with 3 breaches (W, N, E)
    { kind: 'wall', x: 550, y: 745, width: 120, height: 30 },
    { kind: 'wall', x: 810, y: 745, width: 120, height: 30 },
    { kind: 'wall', x: 485, y: 920, width: 30, height: 195 },
    { kind: 'wall', x: 875, y: 920, width: 30, height: 195 },
    { kind: 'wall', x: 680, y: 1015, width: 360, height: 30 },
    { kind: 'barrel', x: 590, y: 865, width: 30, height: 30 },
    // SE Officer Annex walls (HVT #2)
    { kind: 'wall', x: 1020, y: 970, width: 28, height: 165 },
    { kind: 'wall', x: 1165, y: 880, width: 220, height: 28 },
    { kind: 'barrel', x: 1085, y: 935, width: 30, height: 30 },
    // SW flank sandbags
    { kind: 'sandbag', x: 245, y: 905, width: 105, height: 26 },
  ],
  waves: [
    [
      {
        role: 'rifleman',
        x: 205,
        y: 445,
        facing: 0,
        patrol: [
          { x: 185, y: 445 },
          { x: 270, y: 445 },
        ],
      },
      { role: 'assault', x: 265, y: 650, facing: 0 },
      { role: 'rifleman', x: 465, y: 390, facing: -Math.PI / 2 },
      { role: 'rifleman', x: 895, y: 390, facing: -Math.PI / 2 },
      { role: 'sniper', x: 1190, y: 375, facing: Math.PI },
      {
        role: 'assault',
        x: 1140,
        y: 625,
        facing: Math.PI,
        patrol: [
          { x: 1075, y: 625 },
          { x: 1215, y: 625 },
        ],
      },
      { role: 'rifleman', x: 1200, y: 810, facing: Math.PI },
      { role: 'assault', x: 680, y: 785, facing: -Math.PI / 2 },
      // 3 fortress commander HVTs
      { role: 'heavy', x: 165, y: 545, hvt: true, facing: 0 },
      { role: 'heavy', x: 1175, y: 990, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 680, y: 925, hvt: true, facing: -Math.PI / 2 },
    ],
  ],
};
