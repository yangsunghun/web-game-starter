import type { UnitRole } from '../core/ai/squad-ai';
import type { StageId } from '../core/campaign/progression';
import type { CoverKind } from '../core/cover/cover-system';
import type { GameModeId } from '../core/modes/mode-engine';
import type { EraId } from './weapons';

export type TerrainZoneKind =
  | 'water'
  | 'sand'
  | 'bridge'
  | 'road_h'
  | 'road_v'
  | 'indoor'
  | 'trench'
  | 'crater'
  | 'coolant'
  | 'plaza';

export type TerrainZone = {
  kind: TerrainZoneKind;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type CoverPlacement = {
  kind: CoverKind;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type UnitSpawn = {
  role: UnitRole;
  x: number;
  y: number;
  hvt?: boolean;
  facing?: number;
  patrol?: readonly { x: number; y: number }[];
};

export type CaptureZoneConfig = {
  x: number;
  y: number;
  radius: number;
};

export type HqConfig = {
  x: number;
  y: number;
  width: number;
  height: number;
  maxHp: number;
};

export type TurretPad = {
  x: number;
  y: number;
};

export type EnemyTurretConfig = {
  x: number;
  y: number;
  baseAngle: number;
  sweepRad: number;
  range: number;
};

export type DominationPointConfig = {
  id: string;
  label: string;
  x: number;
  y: number;
  radius: number;
};

export type StageDifficulty = {
  tier: 1 | 2 | 3 | 4 | 5;
  label: string;
  enemyHpMult: number;
  enemyDamageMult: number;
  enemyFireRateMult: number;
  enemySpeedMult: number;
  enemyDetectMult: number;
  turretHp?: number;
  turretDamage?: number;
  turretFireIntervalMs?: number;
};

export const DEFAULT_STAGE_DIFFICULTY: StageDifficulty = {
  tier: 2,
  label: 'TACTICAL',
  enemyHpMult: 1.0,
  enemyDamageMult: 1.0,
  enemyFireRateMult: 1.0,
  enemySpeedMult: 1.0,
  enemyDetectMult: 1.0,
};

export type BattleTheater =
  | 'beach'
  | 'bunker'
  | 'artillery'
  | 'fortress'
  | 'outpost'
  | 'bridge'
  | 'urban_specops'
  | 'crossroad'
  | 'lab'
  | 'reactor'
  | 'omega';

export type BattlefieldConfig = {
  mode: GameModeId;
  theater: BattleTheater;
  width: number;
  height: number;
  fixedCamera?: boolean;
  difficulty?: StageDifficulty;
  objectiveHint?: string;
  playerSpawn: { x: number; y: number; hp: number; speed: number };
  allies: readonly UnitSpawn[];
  zones?: readonly TerrainZone[];
  covers: readonly CoverPlacement[];
  waves: readonly (readonly UnitSpawn[])[];
  captureZone?: CaptureZoneConfig;
  hq?: HqConfig;
  turretPads?: readonly TurretPad[];
  enemyTurrets?: readonly EnemyTurretConfig[];
  dominationPoints?: readonly DominationPointConfig[];
  allyReinforcePoints?: readonly { x: number; y: number }[];
  enemyReinforcePoints?: readonly { x: number; y: number }[];
  stealthMode?: boolean;
};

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
  objectiveHint: 'WAVE 1 · 남쪽 해변 상륙 — 북쪽 벙커 거점을 돌파하세요',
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
  objectiveHint: 'SPEC-OPS · 남서 참호 돌파 — 지그재그 진지를 우회해 HVT 2명을 제거하세요',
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
  objectiveHint: 'SPEC-OPS · 남동→북서 계단식 포병 진지 — 장교 HVT 2명을 제거하세요',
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
  objectiveHint: 'SPEC-OPS · 북문 돌파 성채 — 외곽과 내성을 우회해 사령관 HVT 3명을 제거하세요',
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
  objectiveHint: 'WAVE 1 / 5 · 사방에서 몰려오는 공세로부터 중앙 HQ를 사수하세요',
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
    enemyHpMult: 1.18,
    enemyDamageMult: 1.18,
    enemyFireRateMult: 1.14,
    enemySpeedMult: 1.08,
    enemyDetectMult: 1.1,
  },
  objectiveHint: 'SPEC-OPS · 비대칭 운하 교량과 컨테이너 부두를 돌파해 HVT 2명을 제거하세요',
  playerSpawn: { x: 120, y: 155, hp: 125, speed: 142 },
  allies: [],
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
      { role: 'sniper', x: 1185, y: 465, facing: Math.PI },
      { role: 'assault', x: 1195, y: 275, facing: Math.PI },
      { role: 'assault', x: 1265, y: 650, facing: Math.PI },
      { role: 'rifleman', x: 1435, y: 495, facing: Math.PI },
      // 2 dockyard HVTs
      { role: 'heavy', x: 1580, y: 185, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1570, y: 810, hvt: true, facing: Math.PI },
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
    tier: 4,
    label: 'ELITE',
    enemyHpMult: 1.24,
    enemyDamageMult: 1.24,
    enemyFireRateMult: 1.18,
    enemySpeedMult: 1.1,
    enemyDetectMult: 1.14,
  },
  objectiveHint: 'SPEC-OPS · 시가 4개 건물 침투 — 고정 키트로 HVT 3명을 제거하세요',
  playerSpawn: { x: 110, y: 1005, hp: 125, speed: 142 },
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
      { role: 'sniper', x: 790, y: 175, facing: Math.PI / 2 },
      { role: 'assault', x: 1045, y: 175, facing: Math.PI },
      { role: 'rifleman', x: 1095, y: 445, facing: Math.PI },
      { role: 'assault', x: 1085, y: 625, facing: Math.PI },
      { role: 'rifleman', x: 1055, y: 775, facing: Math.PI },
      // 3 urban safehouse HVTs
      { role: 'heavy', x: 265, y: 215, hvt: true, facing: 0 },
      { role: 'heavy', x: 1215, y: 195, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1245, y: 895, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 2-3: MODERN CROSSROAD PLAZA DOMINATION (Fixed 960x580) ====================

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
  objectiveHint: '고정 화면 4거리 · A · B · C 거점을 점령해 300점을 선취하세요',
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
      { role: 'rifleman', x: 790, y: 210 },
      { role: 'sniper', x: 890, y: 370 },
    ],
  ],
};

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
  objectiveHint: 'SPEC-OPS · 남동 에어록(우→좌) — EMP로 격벽을 해제하고 터렛을 우회하세요',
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
  objectiveHint: 'SPEC-OPS · 북동 도킹 베이→남서 제어실 — 3개 냉각수 섬과 터렛 3기를 돌파하세요',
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
  objectiveHint: '오메가 코어 아레나 · 중앙 코어(B)와 발전 베이(A·C)를 점령하세요',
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

// ==================== 1:1 STAGE MAP REGISTRY & HELPERS ====================

export const STAGE_MAPS: Record<StageId, BattlefieldConfig> = {
  'ww2-1': MAP_WW2_2_BUNKER_STEALTH,
  'ww2-2': MAP_WW2_2_ARTILLERY_STEALTH,
  'ww2-3': MAP_WW2_3_FORTRESS_STEALTH,
  'mod-1': MAP_MOD_1_BRIDGE_PUSH,
  'mod-2': MAP_MOD_2_SAFEHOUSE_STEALTH,
  'mod-3': MAP_MOD_3_CROSSROAD_DOM,
  'fut-1': MAP_FUT_1_LAB_STEALTH,
  'fut-2': MAP_FUT_2_REACTOR_PUSH,
  'fut-3': MAP_FUT_3_OMEGA_ARENA,
  'ev-beach': MAP_WW2_1_BEACH,
  'ev-defense': MAP_WW2_3_SIEGE_DEFENSE,
};

// Backward-compatible aliases
export const ASSAULT_MAP = MAP_WW2_1_BEACH;
export const STEALTH_WW2_MAP = MAP_WW2_2_BUNKER_STEALTH;
export const STEALTH_MODERN_MAP = MAP_MOD_2_SAFEHOUSE_STEALTH;
export const STEALTH_FUTURE_MAP = MAP_FUT_1_LAB_STEALTH;
export const ASSAULT_WW2_MAP = MAP_WW2_1_BEACH;
export const ASSAULT_MODERN_MAP = MAP_MOD_1_BRIDGE_PUSH;
export const ASSAULT_FUTURE_MAP = MAP_FUT_2_REACTOR_PUSH;
export const DEFENSE_MAP = MAP_WW2_3_SIEGE_DEFENSE;
export const DOMINATION_MAP = MAP_FUT_3_OMEGA_ARENA;

export function getMapForMode(mode: GameModeId, era: EraId = 'ww2'): BattlefieldConfig {
  if (mode === 'stealth') {
    if (era === 'modern') return MAP_MOD_2_SAFEHOUSE_STEALTH;
    if (era === 'future') return MAP_FUT_1_LAB_STEALTH;
    return MAP_WW2_2_BUNKER_STEALTH;
  }
  if (mode === 'assault') {
    if (era === 'modern') return MAP_MOD_1_BRIDGE_PUSH;
    if (era === 'future') return MAP_FUT_2_REACTOR_PUSH;
    return MAP_WW2_1_BEACH;
  }
  if (mode === 'defense') return MAP_WW2_3_SIEGE_DEFENSE;
  if (era === 'modern') return MAP_MOD_3_CROSSROAD_DOM;
  return MAP_FUT_3_OMEGA_ARENA;
}

export function getMapForStage(
  stageId: StageId | undefined,
  mode: GameModeId,
  era: EraId = 'ww2',
): BattlefieldConfig {
  if (stageId && stageId in STAGE_MAPS) {
    return STAGE_MAPS[stageId];
  }
  return getMapForMode(mode, era);
}
