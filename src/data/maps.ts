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

// ==================== 1-1: WWII NORMANDY BEACH LANDING (Vertical S -> N) ====================

export const MAP_WW2_1_BEACH: BattlefieldConfig = {
  mode: 'assault',
  theater: 'beach',
  width: 1080,
  height: 1460,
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

// ==================== 1-2: WWII OFFICER BUNKER SPEC-OPS (Fixed 960x580) ====================

export const MAP_WW2_2_BUNKER_STEALTH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'bunker',
  stealthMode: true,
  fixedCamera: true,
  width: 960,
  height: 580,
  objectiveHint: 'SPEC-OPS · 고정 화면 요새 — 엄폐물로 사선을 끊고 HVT 2명을 제거하세요',
  playerSpawn: { x: 76, y: 290, hp: 120, speed: 138 },
  allies: [],
  zones: [
    // Left staging trench
    { kind: 'trench', x: 80, y: 290, width: 110, height: 340 },
    // Flanking mud trenches
    { kind: 'trench', x: 440, y: 110, width: 320, height: 76 },
    { kind: 'trench', x: 440, y: 470, width: 320, height: 76 },
    // Shell craters
    { kind: 'crater', x: 420, y: 290, width: 88, height: 72 },
    { kind: 'crater', x: 615, y: 290, width: 76, height: 64 },
    // NE & SE officer bunkers
    { kind: 'indoor', x: 830, y: 110, width: 200, height: 150 },
    { kind: 'indoor', x: 830, y: 470, width: 200, height: 150 },
  ],
  covers: [
    // Full LOS baffle sealing (76,290) on frame 0 while leaving North/South trench flanks
    { kind: 'wall', x: 210, y: 290, width: 36, height: 190 },
    { kind: 'wall', x: 300, y: 120, width: 34, height: 220 },
    { kind: 'wall', x: 300, y: 460, width: 34, height: 220 },
    // Mid-yard bunker divider & wreck
    { kind: 'wreck', x: 520, y: 290, width: 76, height: 46 },
    { kind: 'wire', x: 390, y: 110, width: 34, height: 92 },
    { kind: 'wire', x: 390, y: 470, width: 34, height: 92 },
    // Officer bunker walls
    { kind: 'wall', x: 725, y: 120, width: 26, height: 120 },
    { kind: 'wall', x: 825, y: 190, width: 170, height: 24 },
    { kind: 'wall', x: 725, y: 460, width: 26, height: 120 },
    { kind: 'wall', x: 825, y: 390, width: 170, height: 24 },
    // Tactical crates & barrels
    { kind: 'sandbag', x: 470, y: 195, width: 76, height: 22 },
    { kind: 'sandbag', x: 470, y: 385, width: 76, height: 22 },
    { kind: 'crate', x: 645, y: 110, width: 38, height: 38 },
    { kind: 'crate', x: 645, y: 470, width: 38, height: 38 },
    { kind: 'barrel', x: 770, y: 100, width: 28, height: 28 },
    { kind: 'barrel', x: 770, y: 480, width: 28, height: 28 },
  ],
  waves: [
    [
      {
        role: 'rifleman',
        x: 495,
        y: 95,
        facing: Math.PI,
        patrol: [
          { x: 455, y: 95 },
          { x: 590, y: 95 },
        ],
      },
      {
        role: 'rifleman',
        x: 495,
        y: 485,
        facing: Math.PI,
        patrol: [
          { x: 455, y: 485 },
          { x: 590, y: 485 },
        ],
      },
      { role: 'assault', x: 675, y: 245, facing: Math.PI },
      { role: 'assault', x: 675, y: 335, facing: Math.PI },
      { role: 'sniper', x: 845, y: 290, facing: Math.PI },
      // 2 HVTs inside NE & SE officer bunkers
      { role: 'heavy', x: 865, y: 105, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 865, y: 475, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 1-2: WWII ARTILLERY BATTERY SPEC-OPS (1440x960) ====================

export const MAP_WW2_2_ARTILLERY_STEALTH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'artillery',
  stealthMode: true,
  width: 1440,
  height: 960,
  objectiveHint: 'SPEC-OPS · 포병 진지 참호를 우회해 장교 HVT 2명을 암살하세요',
  playerSpawn: { x: 110, y: 480, hp: 125, speed: 138 },
  allies: [],
  zones: [
    // Entry staging trench & connecting artillery mud trenches
    { kind: 'trench', x: 115, y: 480, width: 130, height: 520 },
    { kind: 'trench', x: 640, y: 210, width: 520, height: 110 },
    { kind: 'trench', x: 640, y: 750, width: 520, height: 110 },
    // Shell craters across no-man's-land
    { kind: 'crater', x: 660, y: 480, width: 140, height: 120 },
    { kind: 'crater', x: 960, y: 480, width: 125, height: 105 },
    { kind: 'crater', x: 520, y: 400, width: 100, height: 85 },
    // NE & SE ammunition bunker interiors
    { kind: 'indoor', x: 1240, y: 220, width: 280, height: 220 },
    { kind: 'indoor', x: 1240, y: 740, width: 280, height: 220 },
  ],
  covers: [
    // Trench baffle walls sealing spawn (110, 480) on frame 0
    { kind: 'wall', x: 290, y: 480, width: 38, height: 360 },
    { kind: 'wall', x: 430, y: 185, width: 36, height: 320 },
    { kind: 'wall', x: 430, y: 775, width: 36, height: 320 },
    // Mid-field wrecked armor & gun pits
    { kind: 'wreck', x: 780, y: 480, width: 86, height: 52 },
    { kind: 'hedgehog', x: 580, y: 480, width: 42, height: 42 },
    { kind: 'wire', x: 640, y: 310, width: 140, height: 40 },
    { kind: 'wire', x: 640, y: 650, width: 140, height: 40 },
    { kind: 'sandbag', x: 830, y: 210, width: 28, height: 96 },
    { kind: 'sandbag', x: 830, y: 750, width: 28, height: 96 },
    { kind: 'sandbag', x: 960, y: 360, width: 92, height: 26 },
    { kind: 'sandbag', x: 960, y: 600, width: 92, height: 26 },
    // Ammo bunker walls & explosive shells
    { kind: 'wall', x: 1100, y: 245, width: 30, height: 170 },
    { kind: 'wall', x: 1240, y: 330, width: 240, height: 28 },
    { kind: 'wall', x: 1100, y: 715, width: 30, height: 170 },
    { kind: 'wall', x: 1240, y: 630, width: 240, height: 28 },
    { kind: 'crate', x: 730, y: 195, width: 44, height: 44 },
    { kind: 'crate', x: 730, y: 765, width: 44, height: 44 },
    { kind: 'barrel', x: 1185, y: 195, width: 30, height: 30 },
    { kind: 'barrel', x: 1185, y: 765, width: 30, height: 30 },
    { kind: 'barrel', x: 880, y: 480, width: 30, height: 30 },
  ],
  waves: [
    [
      {
        role: 'rifleman',
        x: 680,
        y: 210,
        facing: Math.PI,
        patrol: [
          { x: 600, y: 210 },
          { x: 780, y: 210 },
        ],
      },
      {
        role: 'rifleman',
        x: 680,
        y: 750,
        facing: Math.PI,
        patrol: [
          { x: 600, y: 750 },
          { x: 780, y: 750 },
        ],
      },
      { role: 'assault', x: 960, y: 230, facing: Math.PI },
      { role: 'assault', x: 960, y: 730, facing: Math.PI },
      { role: 'sniper', x: 1120, y: 480, facing: Math.PI },
      { role: 'rifleman', x: 1320, y: 480, facing: Math.PI },
      // 2 artillery officer HVTs
      { role: 'heavy', x: 1280, y: 210, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1280, y: 750, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 1-3: WWII COMMAND FORTRESS SPEC-OPS (1560x980) ====================

export const MAP_WW2_3_FORTRESS_STEALTH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'fortress',
  stealthMode: true,
  width: 1560,
  height: 980,
  objectiveHint: 'SPEC-OPS · 철조망 요새를 뚫고 사령관 HVT 3명을 모두 암살하세요',
  playerSpawn: { x: 110, y: 490, hp: 130, speed: 138 },
  allies: [],
  zones: [
    // Approach road to central fortress courtyard
    { kind: 'road_h', x: 480, y: 490, width: 680, height: 140 },
    // Fortified central courtyard plaza
    { kind: 'plaza', x: 920, y: 490, width: 420, height: 360 },
    // 3 officer quarter interiors (North, East, South)
    { kind: 'indoor', x: 1260, y: 185, width: 320, height: 220 },
    { kind: 'indoor', x: 1370, y: 490, width: 240, height: 230 },
    { kind: 'indoor', x: 1260, y: 795, width: 320, height: 220 },
    // Outer siege craters
    { kind: 'crater', x: 600, y: 220, width: 120, height: 100 },
    { kind: 'crater', x: 600, y: 760, width: 120, height: 100 },
  ],
  covers: [
    // Outer bastion walls sealing spawn (110, 490) on frame 0
    { kind: 'wall', x: 310, y: 490, width: 40, height: 360 },
    { kind: 'wall', x: 450, y: 180, width: 36, height: 310 },
    { kind: 'wall', x: 450, y: 800, width: 36, height: 310 },
    // Barbed wire perimeter belts
    { kind: 'wire', x: 630, y: 340, width: 42, height: 150 },
    { kind: 'wire', x: 630, y: 640, width: 42, height: 150 },
    // Fortress courtyard cover
    { kind: 'wreck', x: 890, y: 490, width: 88, height: 52 },
    { kind: 'hedgehog', x: 740, y: 490, width: 42, height: 42 },
    { kind: 'sandbag', x: 760, y: 260, width: 100, height: 26 },
    { kind: 'sandbag', x: 760, y: 720, width: 100, height: 26 },
    // 3 fortified officer quarter walls
    { kind: 'wall', x: 1100, y: 185, width: 30, height: 165 },
    { kind: 'wall', x: 1270, y: 295, width: 250, height: 28 },
    { kind: 'wall', x: 1100, y: 795, width: 30, height: 165 },
    { kind: 'wall', x: 1270, y: 685, width: 250, height: 28 },
    { kind: 'wall', x: 1250, y: 420, width: 28, height: 90 },
    { kind: 'wall', x: 1250, y: 560, width: 28, height: 90 },
    // Crates & explosive barrels
    { kind: 'crate', x: 960, y: 350, width: 46, height: 46 },
    { kind: 'crate', x: 960, y: 630, width: 46, height: 46 },
    { kind: 'barrel', x: 1185, y: 180, width: 30, height: 30 },
    { kind: 'barrel', x: 1185, y: 800, width: 30, height: 30 },
    { kind: 'barrel', x: 1320, y: 490, width: 30, height: 30 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 780,
        y: 350,
        facing: Math.PI,
        patrol: [
          { x: 750, y: 340 },
          { x: 920, y: 340 },
        ],
      },
      {
        role: 'assault',
        x: 780,
        y: 630,
        facing: Math.PI,
        patrol: [
          { x: 750, y: 640 },
          { x: 920, y: 640 },
        ],
      },
      { role: 'rifleman', x: 1050, y: 380, facing: Math.PI },
      { role: 'rifleman', x: 1050, y: 600, facing: Math.PI },
      { role: 'sniper', x: 1170, y: 490, facing: Math.PI },
      // 3 fortress commander HVTs
      { role: 'heavy', x: 1310, y: 175, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1390, y: 490, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1310, y: 805, hvt: true, facing: Math.PI },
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

// ==================== 2-1: MODERN RIVER BRIDGE ASSASSINATION (Horizontal 1760x940) ====================

export const MAP_MOD_1_BRIDGE_PUSH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'bridge',
  stealthMode: true,
  width: 1760,
  height: 940,
  objectiveHint: 'SPEC-OPS · 강 교량을 건너 동쪽 교두보 지휘관 HVT 2명을 암살하세요',
  playerSpawn: { x: 145, y: 470, hp: 145, speed: 142 },
  allies: [],
  zones: [
    // River splitting map vertically
    { kind: 'water', x: 880, y: 470, width: 180, height: 940 },
    // Horizontal avenue approaches & East plaza
    { kind: 'road_h', x: 420, y: 260, width: 760, height: 112 },
    { kind: 'road_h', x: 420, y: 680, width: 760, height: 112 },
    { kind: 'road_h', x: 1280, y: 260, width: 620, height: 112 },
    { kind: 'road_h', x: 1280, y: 680, width: 620, height: 112 },
    { kind: 'plaza', x: 1490, y: 470, width: 360, height: 340 },
    // Twin asphalt bridges crossing river
    { kind: 'bridge', x: 880, y: 260, width: 224, height: 128 },
    { kind: 'bridge', x: 880, y: 680, width: 224, height: 128 },
    // West flank urban checkpoints
    { kind: 'indoor', x: 520, y: 470, width: 240, height: 180 },
  ],
  covers: [
    // River water blockers (bullets pass across!)
    { kind: 'water_block', x: 880, y: 97, width: 180, height: 194 },
    { kind: 'water_block', x: 880, y: 470, width: 180, height: 290 },
    { kind: 'water_block', x: 880, y: 843, width: 180, height: 194 },
    // West bank checkpoint walls sealing frame-0 LOS from (145, 470)
    { kind: 'wall', x: 400, y: 470, width: 34, height: 340 },
    { kind: 'wall', x: 540, y: 195, width: 32, height: 280 },
    { kind: 'wall', x: 540, y: 745, width: 32, height: 280 },
    { kind: 'wall', x: 640, y: 470, width: 32, height: 110 },
    // Explosive parked cars on bridges & approaches
    { kind: 'car', x: 860, y: 245, width: 88, height: 44 },
    { kind: 'car', x: 900, y: 695, width: 88, height: 44 },
    { kind: 'car', x: 380, y: 265, width: 88, height: 44 },
    { kind: 'car', x: 1190, y: 470, width: 88, height: 44 },
    { kind: 'wreck', x: 1220, y: 260, width: 86, height: 50 },
    // Jersey barriers
    { kind: 'sandbag', x: 295, y: 380, width: 26, height: 84 },
    { kind: 'sandbag', x: 295, y: 560, width: 26, height: 84 },
    { kind: 'sandbag', x: 705, y: 260, width: 26, height: 78 },
    { kind: 'sandbag', x: 705, y: 680, width: 26, height: 78 },
    { kind: 'sandbag', x: 1065, y: 260, width: 26, height: 84 },
    { kind: 'sandbag', x: 1065, y: 680, width: 26, height: 84 },
    { kind: 'sandbag', x: 1360, y: 470, width: 28, height: 108 },
    // Urban crates & drums
    { kind: 'crate', x: 520, y: 470, width: 46, height: 46 },
    { kind: 'crate', x: 1410, y: 280, width: 44, height: 44 },
    { kind: 'crate', x: 1410, y: 660, width: 44, height: 44 },
    { kind: 'barrel', x: 990, y: 225, width: 32, height: 32 },
    { kind: 'barrel', x: 990, y: 715, width: 32, height: 32 },
    { kind: 'barrel', x: 1310, y: 470, width: 32, height: 32 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 685,
        y: 230,
        facing: Math.PI,
        patrol: [
          { x: 650, y: 230 },
          { x: 755, y: 230 },
        ],
      },
      {
        role: 'assault',
        x: 685,
        y: 710,
        facing: Math.PI,
        patrol: [
          { x: 650, y: 710 },
          { x: 755, y: 710 },
        ],
      },
      { role: 'rifleman', x: 1110, y: 230, facing: Math.PI },
      { role: 'rifleman', x: 1110, y: 710, facing: Math.PI },
      { role: 'assault', x: 1295, y: 380, facing: Math.PI },
      { role: 'assault', x: 1295, y: 560, facing: Math.PI },
      { role: 'sniper', x: 1460, y: 470, facing: Math.PI },
      // 2 East bridgehead commander HVTs
      { role: 'heavy', x: 1560, y: 360, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1560, y: 580, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 2-2: MODERN SAFEHOUSE CQB SPEC-OPS (1480x980) ====================

export const MAP_MOD_2_SAFEHOUSE_STEALTH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'urban_specops',
  stealthMode: true,
  width: 1480,
  height: 980,
  objectiveHint: 'SPEC-OPS · 시가전 건물 실내를 침투해 은신처 HVT 2명을 제거하세요',
  playerSpawn: { x: 120, y: 490, hp: 125, speed: 142 },
  allies: [],
  zones: [
    // Urban crossroad streets
    { kind: 'road_h', x: 740, y: 490, width: 1480, height: 150 },
    { kind: 'road_v', x: 960, y: 490, width: 130, height: 980 },
    // Enterable Building 1: NW Office Wing
    { kind: 'indoor', x: 560, y: 215, width: 380, height: 240 },
    // Enterable Building 2: SW Warehouse
    { kind: 'indoor', x: 560, y: 765, width: 380, height: 240 },
    // Enterable Building 3: East Command Safehouse
    { kind: 'indoor', x: 1250, y: 490, width: 350, height: 680 },
  ],
  covers: [
    // Street LOS shield wall blocking straight center-street spawn view
    { kind: 'car', x: 320, y: 490, width: 92, height: 48 },
    { kind: 'wall', x: 455, y: 490, width: 34, height: 150 },
    // Building 1: NW Office Wing (doorways left/bottom/right)
    { kind: 'wall', x: 375, y: 120, width: 28, height: 90 },
    { kind: 'wall', x: 375, y: 285, width: 28, height: 100 },
    { kind: 'wall', x: 560, y: 330, width: 170, height: 26 },
    { kind: 'wall', x: 745, y: 120, width: 28, height: 90 },
    { kind: 'wall', x: 745, y: 285, width: 28, height: 100 },
    { kind: 'wall', x: 560, y: 175, width: 24, height: 105 },
    // Building 2: SW Warehouse
    { kind: 'wall', x: 375, y: 695, width: 28, height: 100 },
    { kind: 'wall', x: 375, y: 860, width: 28, height: 90 },
    { kind: 'wall', x: 560, y: 650, width: 170, height: 26 },
    { kind: 'wall', x: 745, y: 695, width: 28, height: 100 },
    { kind: 'wall', x: 745, y: 860, width: 28, height: 90 },
    { kind: 'crate', x: 525, y: 810, width: 46, height: 46 },
    { kind: 'crate', x: 575, y: 810, width: 46, height: 46 },
    // Building 3: East Command Safehouse
    { kind: 'wall', x: 1080, y: 250, width: 32, height: 185 },
    { kind: 'wall', x: 1080, y: 730, width: 32, height: 185 },
    { kind: 'wall', x: 1255, y: 155, width: 340, height: 30 },
    { kind: 'wall', x: 1255, y: 825, width: 340, height: 30 },
    { kind: 'wall', x: 1265, y: 490, width: 26, height: 190 },
    // Street parked cars & cover
    { kind: 'car', x: 860, y: 485, width: 92, height: 46 },
    { kind: 'car', x: 960, y: 230, width: 46, height: 92 },
    { kind: 'sandbag', x: 250, y: 390, width: 26, height: 74 },
    { kind: 'sandbag', x: 250, y: 590, width: 26, height: 74 },
    { kind: 'barrel', x: 1170, y: 290, width: 30, height: 30 },
    { kind: 'barrel', x: 1170, y: 690, width: 30, height: 30 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 470,
        y: 215,
        facing: Math.PI,
        patrol: [
          { x: 440, y: 215 },
          { x: 510, y: 260 },
        ],
      },
      { role: 'rifleman', x: 660, y: 205, facing: Math.PI * 0.6 },
      {
        role: 'assault',
        x: 500,
        y: 740,
        facing: Math.PI,
        patrol: [
          { x: 455, y: 740 },
          { x: 675, y: 740 },
        ],
      },
      { role: 'rifleman', x: 730, y: 490, facing: Math.PI },
      {
        role: 'sniper',
        x: 960,
        y: 350,
        facing: Math.PI,
        patrol: [
          { x: 960, y: 330 },
          { x: 960, y: 440 },
        ],
      },
      { role: 'assault', x: 1175, y: 490, facing: Math.PI },
      { role: 'rifleman', x: 1350, y: 490, facing: Math.PI },
      // 2 HVTs inside East Safehouse rooms
      { role: 'heavy', x: 1365, y: 270, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1365, y: 710, hvt: true, facing: Math.PI },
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

// ==================== 3-1: FUTURE BULKHEAD LAB SPEC-OPS (Fixed 960x580) ====================

export const MAP_FUT_1_LAB_STEALTH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'lab',
  stealthMode: true,
  fixedCamera: true,
  width: 960,
  height: 580,
  objectiveHint: 'SPEC-OPS · EMP로 에너지 격벽을 해제하고 터렛을 우회해 HVT를 제거하세요',
  playerSpawn: { x: 74, y: 290, hp: 130, speed: 146 },
  allies: [],
  enemyTurrets: [
    { x: 470, y: 110, baseAngle: Math.PI, sweepRad: 0.75, range: 270 },
    { x: 470, y: 470, baseAngle: Math.PI, sweepRad: 0.75, range: 270 },
  ],
  zones: [
    // Entire interior lab deck
    { kind: 'indoor', x: 480, y: 290, width: 936, height: 556 },
    // Central glowing coolant trench
    { kind: 'coolant', x: 520, y: 290, width: 120, height: 190 },
    // East vault bay floor
    { kind: 'plaza', x: 840, y: 290, width: 190, height: 480 },
  ],
  covers: [
    // Full-height bulkhead + EMP energy barrier seal at x=215 (0 frame-0 LOS!)
    { kind: 'wall', x: 215, y: 78, width: 32, height: 156 },
    { kind: 'energy_barrier', x: 215, y: 210, width: 22, height: 108 },
    { kind: 'wall', x: 215, y: 290, width: 32, height: 56 },
    { kind: 'energy_barrier', x: 215, y: 370, width: 22, height: 108 },
    { kind: 'wall', x: 215, y: 502, width: 32, height: 156 },
    // Central coolant blocker & reactor core
    { kind: 'water_block', x: 520, y: 290, width: 120, height: 190 },
    { kind: 'reactor', x: 520, y: 290, width: 68, height: 68 },
    // East vault partitions
    { kind: 'wall', x: 720, y: 145, width: 28, height: 145 },
    { kind: 'energy_barrier', x: 720, y: 290, width: 22, height: 140 },
    { kind: 'wall', x: 720, y: 435, width: 28, height: 145 },
    // Lab pylons & plasma canisters
    { kind: 'crate', x: 355, y: 205, width: 42, height: 42 },
    { kind: 'crate', x: 355, y: 375, width: 42, height: 42 },
    { kind: 'barrel', x: 645, y: 120, width: 28, height: 28 },
    { kind: 'barrel', x: 645, y: 460, width: 28, height: 28 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 385,
        y: 125,
        facing: Math.PI,
        patrol: [
          { x: 325, y: 125 },
          { x: 425, y: 125 },
        ],
      },
      {
        role: 'assault',
        x: 385,
        y: 455,
        facing: Math.PI,
        patrol: [
          { x: 325, y: 455 },
          { x: 425, y: 455 },
        ],
      },
      { role: 'rifleman', x: 645, y: 215, facing: Math.PI },
      { role: 'rifleman', x: 645, y: 365, facing: Math.PI },
      { role: 'sniper', x: 830, y: 290, facing: Math.PI },
      // 2 HVTs in East Vault
      { role: 'heavy', x: 855, y: 125, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 855, y: 455, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 3-2: FUTURE COOLANT POWER PLANT ASSASSINATION (1760x960) ====================

export const MAP_FUT_2_REACTOR_PUSH: BattlefieldConfig = {
  mode: 'stealth',
  theater: 'reactor',
  stealthMode: true,
  width: 1760,
  height: 960,
  objectiveHint: 'SPEC-OPS · 원자로 냉각수를 우회해 제어실 감독관 HVT 2명을 제거하세요',
  playerSpawn: { x: 150, y: 480, hp: 150, speed: 146 },
  allies: [],
  enemyTurrets: [
    { x: 1180, y: 210, baseAngle: Math.PI, sweepRad: 0.85, range: 360 },
    { x: 1180, y: 750, baseAngle: Math.PI, sweepRad: 0.85, range: 360 },
  ],
  zones: [
    // Massive central coolant basin
    { kind: 'coolant', x: 880, y: 480, width: 280, height: 470 },
    // Upper & lower walkway bridges flanking reactor
    { kind: 'bridge', x: 880, y: 155, width: 320, height: 150 },
    { kind: 'bridge', x: 880, y: 805, width: 320, height: 150 },
    { kind: 'road_h', x: 400, y: 155, width: 640, height: 110 },
    { kind: 'road_h', x: 400, y: 805, width: 640, height: 110 },
    // East control deck interior
    { kind: 'indoor', x: 1470, y: 480, width: 420, height: 680 },
  ],
  covers: [
    // Full-height entry bulkhead sealing (150, 480) on frame 0
    { kind: 'wall', x: 330, y: 115, width: 36, height: 230 },
    { kind: 'energy_barrier', x: 330, y: 305, width: 24, height: 150 },
    { kind: 'wall', x: 330, y: 480, width: 36, height: 200 },
    { kind: 'energy_barrier', x: 330, y: 655, width: 24, height: 150 },
    { kind: 'wall', x: 330, y: 845, width: 36, height: 230 },
    // Coolant basin water blocker & central reactor core
    { kind: 'water_block', x: 880, y: 480, width: 280, height: 470 },
    { kind: 'reactor', x: 880, y: 480, width: 96, height: 96 },
    // Structural bulkheads & EMP barriers
    { kind: 'wall', x: 480, y: 310, width: 42, height: 140 },
    { kind: 'wall', x: 480, y: 650, width: 42, height: 140 },
    { kind: 'energy_barrier', x: 480, y: 480, width: 26, height: 150 },
    { kind: 'energy_barrier', x: 1090, y: 155, width: 26, height: 120 },
    { kind: 'energy_barrier', x: 1090, y: 805, width: 26, height: 120 },
    { kind: 'wall', x: 1280, y: 320, width: 42, height: 140 },
    { kind: 'wall', x: 1280, y: 640, width: 42, height: 140 },
    { kind: 'energy_barrier', x: 1280, y: 480, width: 26, height: 150 },
    // Crates & plasma canisters
    { kind: 'crate', x: 640, y: 200, width: 44, height: 44 },
    { kind: 'crate', x: 640, y: 760, width: 44, height: 44 },
    { kind: 'barrel', x: 695, y: 390, width: 32, height: 32 },
    { kind: 'barrel', x: 695, y: 570, width: 32, height: 32 },
    { kind: 'barrel', x: 1365, y: 480, width: 32, height: 32 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 640,
        y: 155,
        facing: Math.PI,
        patrol: [
          { x: 580, y: 155 },
          { x: 740, y: 155 },
        ],
      },
      {
        role: 'assault',
        x: 640,
        y: 805,
        facing: Math.PI,
        patrol: [
          { x: 580, y: 805 },
          { x: 740, y: 805 },
        ],
      },
      { role: 'sniper', x: 1180, y: 350, facing: Math.PI },
      { role: 'sniper', x: 1180, y: 610, facing: Math.PI },
      { role: 'rifleman', x: 1400, y: 340, facing: Math.PI },
      { role: 'rifleman', x: 1400, y: 620, facing: Math.PI },
      // 2 control deck overseer HVTs
      { role: 'heavy', x: 1545, y: 310, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1545, y: 650, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== 3-3: FUTURE OMEGA CORE ARENA DOMINATION (1360x1040) ====================

export const MAP_FUT_3_OMEGA_ARENA: BattlefieldConfig = {
  mode: 'domination',
  theater: 'omega',
  width: 1360,
  height: 1040,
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
