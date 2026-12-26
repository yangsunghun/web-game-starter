import type { UnitRole } from '../core/ai/squad-ai';
import type { CoverKind } from '../core/cover/cover-system';
import type { GameModeId } from '../core/modes/mode-engine';
import type { EraId } from './weapons';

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

export type BattlefieldConfig = {
  mode: GameModeId;
  width: number;
  height: number;
  playerSpawn: { x: number; y: number; hp: number; speed: number };
  allies: readonly UnitSpawn[];
  covers: readonly CoverPlacement[];
  waves: readonly (readonly UnitSpawn[])[];
  captureZone?: CaptureZoneConfig;
  hq?: HqConfig;
  turretPads?: readonly TurretPad[];
  enemyTurrets?: readonly EnemyTurretConfig[];
  dominationPoints?: readonly DominationPointConfig[];
  stealthMode?: boolean;
};

// ==================== STEALTH (SPEC-OPS) MAPS — 3 DISTINCT ERAS ====================

export const STEALTH_WW2_MAP: BattlefieldConfig = {
  mode: 'stealth',
  stealthMode: true,
  width: 1800,
  height: 1040,
  playerSpawn: { x: 145, y: 520, hp: 120, speed: 138 },
  allies: [],
  covers: [
    // Zig-zag trench pillbox walls
    { kind: 'wall', x: 430, y: 200, width: 42, height: 220 },
    { kind: 'wall', x: 430, y: 840, width: 42, height: 220 },
    { kind: 'wall', x: 760, y: 520, width: 46, height: 260 },
    { kind: 'wall', x: 1080, y: 190, width: 44, height: 200 },
    { kind: 'wall', x: 1080, y: 850, width: 44, height: 200 },
    // NE & SE Officer Bunkers
    { kind: 'wall', x: 1440, y: 290, width: 220, height: 34 },
    { kind: 'wall', x: 1340, y: 160, width: 34, height: 150 },
    { kind: 'wall', x: 1440, y: 750, width: 220, height: 34 },
    { kind: 'wall', x: 1340, y: 880, width: 34, height: 150 },

    // Barbed wire chokes (slow movement!)
    { kind: 'wire', x: 430, y: 520, width: 52, height: 140 },
    { kind: 'wire', x: 920, y: 270, width: 120, height: 42 },
    { kind: 'wire', x: 920, y: 770, width: 120, height: 42 },

    // Sandbags, crates & barrels
    { kind: 'sandbag', x: 290, y: 400, width: 28, height: 92 },
    { kind: 'sandbag', x: 290, y: 640, width: 28, height: 92 },
    { kind: 'sandbag', x: 600, y: 310, width: 96, height: 28 },
    { kind: 'sandbag', x: 600, y: 730, width: 96, height: 28 },
    { kind: 'sandbag', x: 1210, y: 450, width: 28, height: 92 },
    { kind: 'sandbag', x: 1210, y: 590, width: 28, height: 92 },
    { kind: 'crate', x: 540, y: 520, width: 46, height: 46 },
    { kind: 'crate', x: 930, y: 520, width: 46, height: 46 },
    { kind: 'crate', x: 1540, y: 520, width: 48, height: 48 },
    { kind: 'barrel', x: 660, y: 290, width: 32, height: 32 },
    { kind: 'barrel', x: 660, y: 750, width: 32, height: 32 },
    { kind: 'barrel', x: 1430, y: 170, width: 32, height: 32 },
    { kind: 'barrel', x: 1430, y: 870, width: 32, height: 32 },
  ],
  waves: [
    [
      {
        role: 'rifleman',
        x: 610,
        y: 230,
        facing: Math.PI,
        patrol: [
          { x: 560, y: 210 },
          { x: 760, y: 210 },
        ],
      },
      {
        role: 'rifleman',
        x: 610,
        y: 810,
        facing: Math.PI,
        patrol: [
          { x: 560, y: 830 },
          { x: 760, y: 830 },
        ],
      },
      { role: 'rifleman', x: 890, y: 410, facing: Math.PI },
      { role: 'rifleman', x: 890, y: 630, facing: Math.PI },
      {
        role: 'assault',
        x: 1200,
        y: 340,
        facing: Math.PI,
        patrol: [
          { x: 1180, y: 260 },
          { x: 1180, y: 520 },
        ],
      },
      {
        role: 'assault',
        x: 1200,
        y: 700,
        facing: Math.PI,
        patrol: [
          { x: 1180, y: 780 },
          { x: 1180, y: 520 },
        ],
      },
      { role: 'sniper', x: 1620, y: 520, facing: Math.PI },
      // 2 HVTs inside fortified bunkers
      { role: 'heavy', x: 1560, y: 160, hvt: true, facing: Math.PI * 0.75 },
      { role: 'heavy', x: 1560, y: 880, hvt: true, facing: -Math.PI * 0.75 },
    ],
  ],
};

export const STEALTH_MODERN_MAP: BattlefieldConfig = {
  mode: 'stealth',
  stealthMode: true,
  width: 1800,
  height: 1040,
  playerSpawn: { x: 145, y: 520, hp: 125, speed: 142 },
  allies: [],
  covers: [
    // Enterable Building 1: North Office Wing (doorways left, bottom, right)
    { kind: 'wall', x: 520, y: 120, width: 32, height: 110 },
    { kind: 'wall', x: 520, y: 310, width: 32, height: 70 },
    { kind: 'wall', x: 760, y: 340, width: 170, height: 28 },
    { kind: 'wall', x: 960, y: 120, width: 32, height: 110 },
    { kind: 'wall', x: 960, y: 310, width: 32, height: 70 },
    { kind: 'wall', x: 740, y: 170, width: 26, height: 110 },

    // Enterable Building 2: South Warehouse
    { kind: 'wall', x: 520, y: 730, width: 32, height: 70 },
    { kind: 'wall', x: 520, y: 920, width: 32, height: 110 },
    { kind: 'wall', x: 760, y: 700, width: 170, height: 28 },
    { kind: 'wall', x: 960, y: 730, width: 32, height: 70 },
    { kind: 'wall', x: 960, y: 920, width: 32, height: 110 },
    { kind: 'crate', x: 720, y: 860, width: 48, height: 48 },
    { kind: 'crate', x: 775, y: 860, width: 48, height: 48 },

    // Enterable Building 3: East Command Safehouse
    { kind: 'wall', x: 1260, y: 270, width: 34, height: 190 },
    { kind: 'wall', x: 1260, y: 770, width: 34, height: 190 },
    { kind: 'wall', x: 1470, y: 190, width: 380, height: 32 },
    { kind: 'wall', x: 1470, y: 850, width: 380, height: 32 },
    { kind: 'wall', x: 1490, y: 520, width: 28, height: 190 },

    // Central urban street: explosive parked cars & Jersey barriers
    { kind: 'car', x: 430, y: 500, width: 92, height: 46 },
    { kind: 'car', x: 830, y: 530, width: 92, height: 46 },
    { kind: 'car', x: 1120, y: 455, width: 92, height: 46 },
    { kind: 'sandbag', x: 300, y: 430, width: 26, height: 78 },
    { kind: 'sandbag', x: 300, y: 610, width: 26, height: 78 },
    { kind: 'sandbag', x: 1090, y: 610, width: 80, height: 26 },
    { kind: 'barrel', x: 1380, y: 310, width: 32, height: 32 },
    { kind: 'barrel', x: 1380, y: 730, width: 32, height: 32 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 640,
        y: 220,
        facing: Math.PI,
        patrol: [
          { x: 600, y: 220 },
          { x: 690, y: 280 },
        ],
      },
      { role: 'rifleman', x: 860, y: 210, facing: Math.PI * 0.6 },
      {
        role: 'assault',
        x: 660,
        y: 830,
        facing: Math.PI,
        patrol: [
          { x: 600, y: 780 },
          { x: 870, y: 780 },
        ],
      },
      { role: 'rifleman', x: 960, y: 520, facing: Math.PI },
      {
        role: 'sniper',
        x: 1140,
        y: 260,
        facing: Math.PI,
        patrol: [
          { x: 1130, y: 220 },
          { x: 1130, y: 360 },
        ],
      },
      { role: 'assault', x: 1370, y: 520, facing: Math.PI },
      { role: 'rifleman', x: 1580, y: 520, facing: Math.PI },
      // 2 HVTs inside East Safehouse rooms
      { role: 'heavy', x: 1620, y: 310, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1620, y: 730, hvt: true, facing: Math.PI },
    ],
  ],
};

export const STEALTH_FUTURE_MAP: BattlefieldConfig = {
  mode: 'stealth',
  stealthMode: true,
  width: 1800,
  height: 1040,
  playerSpawn: { x: 145, y: 520, hp: 130, speed: 146 },
  allies: [],
  enemyTurrets: [
    { x: 680, y: 250, baseAngle: Math.PI, sweepRad: 0.75, range: 350 },
    { x: 680, y: 790, baseAngle: Math.PI, sweepRad: 0.75, range: 350 },
    { x: 1210, y: 520, baseAngle: Math.PI, sweepRad: 0.95, range: 380 },
  ],
  covers: [
    // Bulkhead chamber walls
    { kind: 'wall', x: 480, y: 150, width: 44, height: 190 },
    { kind: 'wall', x: 480, y: 520, width: 44, height: 180 },
    { kind: 'wall', x: 480, y: 890, width: 44, height: 190 },
    { kind: 'wall', x: 960, y: 300, width: 48, height: 220 },
    { kind: 'wall', x: 960, y: 740, width: 48, height: 220 },
    { kind: 'wall', x: 1420, y: 240, width: 44, height: 200 },
    { kind: 'wall', x: 1420, y: 800, width: 44, height: 200 },

    // Energy barrier security gates (EMP disables immediately!)
    { kind: 'energy_barrier', x: 480, y: 335, width: 26, height: 120 },
    { kind: 'energy_barrier', x: 480, y: 705, width: 26, height: 120 },
    { kind: 'energy_barrier', x: 960, y: 520, width: 26, height: 145 },
    { kind: 'energy_barrier', x: 1420, y: 520, width: 26, height: 170 },

    // Plasma canisters & tactical pylons
    { kind: 'crate', x: 300, y: 340, width: 46, height: 46 },
    { kind: 'crate', x: 300, y: 700, width: 46, height: 46 },
    { kind: 'crate', x: 760, y: 520, width: 52, height: 52 },
    { kind: 'barrel', x: 820, y: 280, width: 32, height: 32 },
    { kind: 'barrel', x: 820, y: 760, width: 32, height: 32 },
    { kind: 'barrel', x: 1560, y: 400, width: 32, height: 32 },
    { kind: 'barrel', x: 1560, y: 640, width: 32, height: 32 },
  ],
  waves: [
    [
      {
        role: 'assault',
        x: 780,
        y: 350,
        facing: Math.PI,
        patrol: [
          { x: 720, y: 370 },
          { x: 880, y: 370 },
        ],
      },
      {
        role: 'assault',
        x: 780,
        y: 690,
        facing: Math.PI,
        patrol: [
          { x: 720, y: 670 },
          { x: 880, y: 670 },
        ],
      },
      { role: 'sniper', x: 1120, y: 220, facing: Math.PI },
      { role: 'sniper', x: 1120, y: 820, facing: Math.PI },
      { role: 'rifleman', x: 1320, y: 380, facing: Math.PI },
      { role: 'rifleman', x: 1320, y: 660, facing: Math.PI },
      // 2 HVTs inside East Vault
      { role: 'heavy', x: 1620, y: 330, hvt: true, facing: Math.PI },
      { role: 'heavy', x: 1620, y: 710, hvt: true, facing: Math.PI },
    ],
  ],
};

// ==================== ERA-DISTINCT ASSAULT MAPS ====================

export const ASSAULT_WW2_MAP: BattlefieldConfig = {
  mode: 'assault',
  width: 1800,
  height: 960,
  playerSpawn: { x: 180, y: 480, hp: 140, speed: 138 },
  allies: [
    { role: 'rifleman', x: 150, y: 390 },
    { role: 'rifleman', x: 150, y: 570 },
    { role: 'assault', x: 240, y: 480 },
  ],
  captureZone: { x: 1520, y: 480, radius: 92 },
  covers: [
    { kind: 'wall', x: 520, y: 180, width: 44, height: 150 },
    { kind: 'wall', x: 520, y: 780, width: 44, height: 150 },
    { kind: 'wall', x: 1080, y: 190, width: 48, height: 140 },
    { kind: 'wall', x: 1080, y: 770, width: 48, height: 140 },
    { kind: 'wall', x: 800, y: 480, width: 64, height: 64 },

    // Barbed wire trench barriers
    { kind: 'wire', x: 640, y: 480, width: 46, height: 130 },
    { kind: 'wire', x: 930, y: 260, width: 120, height: 42 },
    { kind: 'wire', x: 930, y: 700, width: 120, height: 42 },

    { kind: 'sandbag', x: 310, y: 340, width: 28, height: 96 },
    { kind: 'sandbag', x: 310, y: 620, width: 28, height: 96 },
    { kind: 'crate', x: 270, y: 210, width: 44, height: 44 },
    { kind: 'crate', x: 270, y: 750, width: 44, height: 44 },
    { kind: 'sandbag', x: 650, y: 310, width: 30, height: 84 },
    { kind: 'sandbag', x: 650, y: 650, width: 30, height: 84 },
    { kind: 'crate', x: 740, y: 240, width: 46, height: 46 },
    { kind: 'crate', x: 740, y: 720, width: 46, height: 46 },
    { kind: 'barrel', x: 700, y: 390, width: 32, height: 32 },
    { kind: 'barrel', x: 700, y: 570, width: 32, height: 32 },
    { kind: 'barrel', x: 865, y: 480, width: 32, height: 32 },
    { kind: 'sandbag', x: 980, y: 390, width: 30, height: 100 },
    { kind: 'sandbag', x: 980, y: 570, width: 30, height: 100 },
    { kind: 'sandbag', x: 1240, y: 280, width: 30, height: 96 },
    { kind: 'sandbag', x: 1240, y: 480, width: 30, height: 104 },
    { kind: 'sandbag', x: 1240, y: 680, width: 30, height: 96 },
    { kind: 'barrel', x: 1030, y: 400, width: 32, height: 32 },
    { kind: 'barrel', x: 1030, y: 560, width: 32, height: 32 },
    { kind: 'barrel', x: 1300, y: 480, width: 32, height: 32 },
    { kind: 'sandbag', x: 1410, y: 480, width: 26, height: 100 },
  ],
  waves: [
    [
      { role: 'assault', x: 760, y: 330, facing: Math.PI },
      { role: 'assault', x: 760, y: 630, facing: Math.PI },
      { role: 'rifleman', x: 930, y: 220, facing: Math.PI },
      { role: 'rifleman', x: 1045, y: 380, facing: Math.PI },
      { role: 'rifleman', x: 1045, y: 580, facing: Math.PI },
      { role: 'rifleman', x: 930, y: 740, facing: Math.PI },
      { role: 'sniper', x: 1340, y: 260, facing: Math.PI },
      { role: 'sniper', x: 1340, y: 700, facing: Math.PI },
    ],
    [
      { role: 'heavy', x: 1520, y: 480, facing: Math.PI },
      { role: 'assault', x: 1460, y: 210, facing: Math.PI },
      { role: 'assault', x: 1460, y: 750, facing: Math.PI },
      { role: 'rifleman', x: 1620, y: 340, facing: Math.PI },
      { role: 'rifleman', x: 1620, y: 620, facing: Math.PI },
      { role: 'sniper', x: 1660, y: 480, facing: Math.PI },
    ],
  ],
};

export const ASSAULT_MODERN_MAP: BattlefieldConfig = {
  mode: 'assault',
  width: 1800,
  height: 960,
  playerSpawn: { x: 180, y: 480, hp: 145, speed: 142 },
  allies: [
    { role: 'assault', x: 150, y: 390 },
    { role: 'rifleman', x: 150, y: 570 },
    { role: 'assault', x: 245, y: 480 },
  ],
  captureZone: { x: 1530, y: 480, radius: 92 },
  covers: [
    // Urban flank buildings with doorways
    { kind: 'wall', x: 640, y: 120, width: 280, height: 34 },
    { kind: 'wall', x: 520, y: 260, width: 34, height: 110 },
    { kind: 'wall', x: 760, y: 260, width: 34, height: 110 },
    { kind: 'wall', x: 640, y: 840, width: 280, height: 34 },
    { kind: 'wall', x: 520, y: 700, width: 34, height: 110 },
    { kind: 'wall', x: 760, y: 700, width: 34, height: 110 },

    // Explosive parked vehicles down the main boulevard
    { kind: 'car', x: 430, y: 470, width: 92, height: 46 },
    { kind: 'car', x: 840, y: 520, width: 92, height: 46 },
    { kind: 'car', x: 1160, y: 420, width: 92, height: 46 },
    { kind: 'car', x: 1160, y: 580, width: 92, height: 46 },

    // Concrete Jersey barriers
    { kind: 'sandbag', x: 310, y: 340, width: 28, height: 92 },
    { kind: 'sandbag', x: 310, y: 620, width: 28, height: 92 },
    { kind: 'sandbag', x: 980, y: 340, width: 28, height: 92 },
    { kind: 'sandbag', x: 980, y: 620, width: 28, height: 92 },
    { kind: 'sandbag', x: 1350, y: 310, width: 28, height: 100 },
    { kind: 'sandbag', x: 1350, y: 650, width: 28, height: 100 },
    { kind: 'crate', x: 640, y: 240, width: 46, height: 46 },
    { kind: 'crate', x: 640, y: 720, width: 46, height: 46 },
    { kind: 'barrel', x: 1250, y: 480, width: 32, height: 32 },
  ],
  waves: [
    [
      { role: 'assault', x: 680, y: 230, facing: Math.PI },
      { role: 'assault', x: 680, y: 730, facing: Math.PI },
      { role: 'rifleman', x: 920, y: 430, facing: Math.PI },
      { role: 'rifleman', x: 920, y: 540, facing: Math.PI },
      { role: 'assault', x: 1210, y: 350, facing: Math.PI },
      { role: 'assault', x: 1210, y: 610, facing: Math.PI },
      { role: 'sniper', x: 1410, y: 240, facing: Math.PI },
      { role: 'sniper', x: 1410, y: 720, facing: Math.PI },
    ],
    [
      { role: 'heavy', x: 1520, y: 480, facing: Math.PI },
      { role: 'assault', x: 1460, y: 210, facing: Math.PI },
      { role: 'assault', x: 1460, y: 750, facing: Math.PI },
      { role: 'rifleman', x: 1620, y: 360, facing: Math.PI },
      { role: 'rifleman', x: 1620, y: 600, facing: Math.PI },
    ],
  ],
};

export const ASSAULT_FUTURE_MAP: BattlefieldConfig = {
  mode: 'assault',
  width: 1800,
  height: 960,
  playerSpawn: { x: 180, y: 480, hp: 150, speed: 146 },
  allies: [
    { role: 'assault', x: 150, y: 390 },
    { role: 'assault', x: 150, y: 570 },
    { role: 'rifleman', x: 245, y: 480 },
  ],
  captureZone: { x: 1540, y: 480, radius: 92 },
  enemyTurrets: [
    { x: 1090, y: 300, baseAngle: Math.PI, sweepRad: 0.85, range: 380 },
    { x: 1090, y: 660, baseAngle: Math.PI, sweepRad: 0.85, range: 380 },
  ],
  covers: [
    { kind: 'wall', x: 520, y: 240, width: 46, height: 150 },
    { kind: 'wall', x: 520, y: 720, width: 46, height: 150 },
    { kind: 'wall', x: 960, y: 480, width: 52, height: 170 },
    { kind: 'wall', x: 1320, y: 220, width: 48, height: 140 },
    { kind: 'wall', x: 1320, y: 740, width: 48, height: 140 },

    { kind: 'energy_barrier', x: 520, y: 480, width: 26, height: 150 },
    { kind: 'energy_barrier', x: 960, y: 240, width: 26, height: 130 },
    { kind: 'energy_barrier', x: 960, y: 720, width: 26, height: 130 },
    { kind: 'energy_barrier', x: 1360, y: 480, width: 26, height: 160 },

    { kind: 'barrel', x: 740, y: 380, width: 32, height: 32 },
    { kind: 'barrel', x: 740, y: 580, width: 32, height: 32 },
    { kind: 'barrel', x: 1180, y: 480, width: 32, height: 32 },
    { kind: 'crate', x: 340, y: 480, width: 48, height: 48 },
    { kind: 'crate', x: 780, y: 200, width: 46, height: 46 },
    { kind: 'crate', x: 780, y: 760, width: 46, height: 46 },
  ],
  waves: [
    [
      { role: 'assault', x: 780, y: 340, facing: Math.PI },
      { role: 'assault', x: 780, y: 620, facing: Math.PI },
      { role: 'sniper', x: 1210, y: 260, facing: Math.PI },
      { role: 'sniper', x: 1210, y: 700, facing: Math.PI },
      { role: 'rifleman', x: 1420, y: 400, facing: Math.PI },
      { role: 'rifleman', x: 1420, y: 560, facing: Math.PI },
    ],
    [
      { role: 'heavy', x: 1520, y: 480, facing: Math.PI },
      { role: 'assault', x: 1480, y: 230, facing: Math.PI },
      { role: 'assault', x: 1480, y: 730, facing: Math.PI },
      { role: 'sniper', x: 1650, y: 480, facing: Math.PI },
    ],
  ],
};

// ==================== DEFENSE & DOMINATION MAPS ====================

export const DEFENSE_MAP: BattlefieldConfig = {
  mode: 'defense',
  width: 1440,
  height: 960,
  hq: { x: 150, y: 480, width: 88, height: 136, maxHp: 450 },
  turretPads: [
    { x: 355, y: 250 },
    { x: 405, y: 480 },
    { x: 355, y: 710 },
  ],
  playerSpawn: { x: 285, y: 480, hp: 150, speed: 138 },
  allies: [
    { role: 'rifleman', x: 270, y: 340 },
    { role: 'rifleman', x: 270, y: 620 },
    { role: 'assault', x: 340, y: 480 },
  ],
  covers: [
    { kind: 'sandbag', x: 470, y: 290, width: 30, height: 100 },
    { kind: 'sandbag', x: 500, y: 480, width: 30, height: 112 },
    { kind: 'sandbag', x: 470, y: 670, width: 30, height: 100 },
    { kind: 'wall', x: 295, y: 130, width: 44, height: 120 },
    { kind: 'wall', x: 295, y: 830, width: 44, height: 120 },
    { kind: 'crate', x: 740, y: 230, width: 48, height: 48 },
    { kind: 'crate', x: 740, y: 730, width: 48, height: 48 },
    { kind: 'sandbag', x: 820, y: 480, width: 32, height: 110 },
    { kind: 'barrel', x: 790, y: 310, width: 32, height: 32 },
    { kind: 'barrel', x: 790, y: 650, width: 32, height: 32 },
    { kind: 'barrel', x: 870, y: 480, width: 32, height: 32 },
    { kind: 'wall', x: 960, y: 280, width: 44, height: 110 },
    { kind: 'wall', x: 960, y: 680, width: 44, height: 110 },
    { kind: 'crate', x: 1120, y: 380, width: 46, height: 46 },
    { kind: 'crate', x: 1120, y: 580, width: 46, height: 46 },
    { kind: 'barrel', x: 1170, y: 480, width: 32, height: 32 },
  ],
  waves: [
    [
      { role: 'rifleman', x: 1320, y: 240 },
      { role: 'rifleman', x: 1350, y: 380 },
      { role: 'assault', x: 1320, y: 480 },
      { role: 'rifleman', x: 1350, y: 580 },
      { role: 'rifleman', x: 1320, y: 720 },
      { role: 'assault', x: 1380, y: 430 },
    ],
    [
      { role: 'assault', x: 1330, y: 200 },
      { role: 'rifleman', x: 1360, y: 320 },
      { role: 'assault', x: 1320, y: 460 },
      { role: 'sniper', x: 1390, y: 480 },
      { role: 'rifleman', x: 1360, y: 640 },
      { role: 'assault', x: 1330, y: 760 },
      { role: 'rifleman', x: 1380, y: 540 },
    ],
    [
      { role: 'heavy', x: 1360, y: 480 },
      { role: 'assault', x: 1320, y: 220 },
      { role: 'assault', x: 1320, y: 740 },
      { role: 'rifleman', x: 1380, y: 320 },
      { role: 'rifleman', x: 1380, y: 640 },
      { role: 'sniper', x: 1390, y: 180 },
      { role: 'sniper', x: 1390, y: 780 },
      { role: 'assault', x: 1340, y: 400 },
    ],
    [
      { role: 'heavy', x: 1350, y: 420 },
      { role: 'sniper', x: 1390, y: 240 },
      { role: 'sniper', x: 1390, y: 720 },
      { role: 'assault', x: 1320, y: 180 },
      { role: 'assault', x: 1320, y: 360 },
      { role: 'assault', x: 1320, y: 600 },
      { role: 'assault', x: 1320, y: 780 },
      { role: 'rifleman', x: 1370, y: 520 },
      { role: 'rifleman', x: 1370, y: 680 },
    ],
    [
      { role: 'heavy', x: 1350, y: 340 },
      { role: 'heavy', x: 1350, y: 620 },
      { role: 'sniper', x: 1395, y: 200 },
      { role: 'sniper', x: 1395, y: 480 },
      { role: 'sniper', x: 1395, y: 760 },
      { role: 'assault', x: 1315, y: 240 },
      { role: 'assault', x: 1315, y: 420 },
      { role: 'assault', x: 1315, y: 540 },
      { role: 'assault', x: 1315, y: 720 },
      { role: 'rifleman', x: 1380, y: 480 },
    ],
  ],
};

export const DOMINATION_MAP: BattlefieldConfig = {
  mode: 'domination',
  width: 1800,
  height: 1040,
  playerSpawn: { x: 180, y: 520, hp: 150, speed: 142 },
  allies: [
    { role: 'rifleman', x: 170, y: 390 },
    { role: 'rifleman', x: 170, y: 650 },
    { role: 'assault', x: 255, y: 520 },
  ],
  dominationPoints: [
    { id: 'A', label: 'A', x: 900, y: 220, radius: 84 },
    { id: 'B', label: 'B', x: 900, y: 520, radius: 92 },
    { id: 'C', label: 'C', x: 900, y: 820, radius: 84 },
  ],
  covers: [
    { kind: 'wall', x: 560, y: 350, width: 44, height: 120 },
    { kind: 'wall', x: 560, y: 690, width: 44, height: 120 },
    { kind: 'wall', x: 1240, y: 350, width: 44, height: 120 },
    { kind: 'wall', x: 1240, y: 690, width: 44, height: 120 },
    { kind: 'sandbag', x: 420, y: 220, width: 28, height: 96 },
    { kind: 'sandbag', x: 420, y: 520, width: 28, height: 96 },
    { kind: 'sandbag', x: 420, y: 820, width: 28, height: 96 },
    { kind: 'sandbag', x: 750, y: 220, width: 28, height: 84 },
    { kind: 'sandbag', x: 1050, y: 220, width: 28, height: 84 },
    { kind: 'sandbag', x: 740, y: 520, width: 28, height: 96 },
    { kind: 'sandbag', x: 1060, y: 520, width: 28, height: 96 },
    { kind: 'sandbag', x: 750, y: 820, width: 28, height: 84 },
    { kind: 'sandbag', x: 1050, y: 820, width: 28, height: 84 },
    { kind: 'sandbag', x: 1380, y: 220, width: 28, height: 96 },
    { kind: 'sandbag', x: 1380, y: 520, width: 28, height: 96 },
    { kind: 'sandbag', x: 1380, y: 820, width: 28, height: 96 },
    { kind: 'crate', x: 660, y: 390, width: 44, height: 44 },
    { kind: 'crate', x: 1140, y: 390, width: 44, height: 44 },
    { kind: 'crate', x: 660, y: 650, width: 44, height: 44 },
    { kind: 'crate', x: 1140, y: 650, width: 44, height: 44 },
    { kind: 'barrel', x: 825, y: 280, width: 32, height: 32 },
    { kind: 'barrel', x: 975, y: 460, width: 32, height: 32 },
    { kind: 'barrel', x: 825, y: 580, width: 32, height: 32 },
    { kind: 'barrel', x: 975, y: 760, width: 32, height: 32 },
  ],
  waves: [
    [
      { role: 'assault', x: 1560, y: 220 },
      { role: 'assault', x: 1560, y: 520 },
      { role: 'assault', x: 1560, y: 820 },
      { role: 'rifleman', x: 1460, y: 360 },
      { role: 'sniper', x: 1620, y: 660 },
    ],
  ],
};

export const ASSAULT_MAP = ASSAULT_WW2_MAP;

export function getMapForMode(mode: GameModeId, era: EraId = 'ww2'): BattlefieldConfig {
  if (mode === 'stealth') {
    if (era === 'modern') return STEALTH_MODERN_MAP;
    if (era === 'future') return STEALTH_FUTURE_MAP;
    return STEALTH_WW2_MAP;
  }
  if (mode === 'assault') {
    if (era === 'modern') return ASSAULT_MODERN_MAP;
    if (era === 'future') return ASSAULT_FUTURE_MAP;
    return ASSAULT_WW2_MAP;
  }
  if (mode === 'defense') return DEFENSE_MAP;
  return DOMINATION_MAP;
}
