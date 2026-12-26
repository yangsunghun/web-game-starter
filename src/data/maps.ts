import type { UnitRole } from '../core/ai/squad-ai';
import type { CoverKind } from '../core/cover/cover-system';
import type { GameModeId } from '../core/modes/mode-engine';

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
  dominationPoints?: readonly DominationPointConfig[];
};

export const ASSAULT_MAP: BattlefieldConfig = {
  mode: 'assault',
  width: 1800,
  height: 960,
  playerSpawn: { x: 180, y: 480, hp: 140, speed: 205 },
  allies: [
    { role: 'rifleman', x: 150, y: 390 },
    { role: 'rifleman', x: 150, y: 570 },
    { role: 'assault', x: 240, y: 480 },
  ],
  captureZone: { x: 1520, y: 480, radius: 92 },
  covers: [
    // Concrete bunker lane dividers (indestructible)
    { kind: 'wall', x: 520, y: 180, width: 44, height: 150 },
    { kind: 'wall', x: 520, y: 780, width: 44, height: 150 },
    { kind: 'wall', x: 1080, y: 190, width: 48, height: 140 },
    { kind: 'wall', x: 1080, y: 770, width: 48, height: 140 },
    { kind: 'wall', x: 800, y: 480, width: 64, height: 64 },

    // West allied trench sandbags
    { kind: 'sandbag', x: 310, y: 340, width: 28, height: 96 },
    { kind: 'sandbag', x: 310, y: 620, width: 28, height: 96 },
    { kind: 'crate', x: 270, y: 210, width: 44, height: 44 },
    { kind: 'crate', x: 270, y: 750, width: 44, height: 44 },

    // Midfield contested cover & explosive barrels
    { kind: 'sandbag', x: 650, y: 370, width: 30, height: 92 },
    { kind: 'sandbag', x: 650, y: 590, width: 30, height: 92 },
    { kind: 'crate', x: 740, y: 240, width: 46, height: 46 },
    { kind: 'crate', x: 788, y: 240, width: 46, height: 46 },
    { kind: 'crate', x: 740, y: 720, width: 46, height: 46 },
    { kind: 'crate', x: 788, y: 720, width: 46, height: 46 },
    { kind: 'barrel', x: 700, y: 390, width: 32, height: 32 },
    { kind: 'barrel', x: 700, y: 570, width: 32, height: 32 },
    { kind: 'barrel', x: 865, y: 480, width: 32, height: 32 },

    // East enemy fortification line
    { kind: 'sandbag', x: 980, y: 390, width: 30, height: 100 },
    { kind: 'sandbag', x: 980, y: 570, width: 30, height: 100 },
    { kind: 'sandbag', x: 1240, y: 280, width: 30, height: 96 },
    { kind: 'sandbag', x: 1240, y: 480, width: 30, height: 104 },
    { kind: 'sandbag', x: 1240, y: 680, width: 30, height: 96 },
    { kind: 'crate', x: 1140, y: 420, width: 44, height: 44 },
    { kind: 'crate', x: 1140, y: 540, width: 44, height: 44 },
    { kind: 'barrel', x: 1030, y: 400, width: 32, height: 32 },
    { kind: 'barrel', x: 1030, y: 560, width: 32, height: 32 },
    { kind: 'barrel', x: 1300, y: 480, width: 32, height: 32 },
    { kind: 'crate', x: 1380, y: 220, width: 46, height: 46 },
    { kind: 'crate', x: 1380, y: 740, width: 46, height: 46 },
    { kind: 'sandbag', x: 1410, y: 480, width: 26, height: 100 },
  ],
  waves: [
    [
      { role: 'assault', x: 760, y: 330 },
      { role: 'assault', x: 760, y: 630 },
      { role: 'rifleman', x: 930, y: 220 },
      { role: 'rifleman', x: 1045, y: 380 },
      { role: 'rifleman', x: 1045, y: 580 },
      { role: 'rifleman', x: 930, y: 740 },
      { role: 'sniper', x: 1340, y: 260 },
      { role: 'sniper', x: 1340, y: 700 },
    ],
    [
      { role: 'heavy', x: 1520, y: 480 },
      { role: 'assault', x: 1460, y: 210 },
      { role: 'assault', x: 1460, y: 750 },
      { role: 'rifleman', x: 1620, y: 340 },
      { role: 'rifleman', x: 1620, y: 620 },
      { role: 'sniper', x: 1660, y: 480 },
      { role: 'rifleman', x: 1560, y: 150 },
    ],
  ],
};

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
  playerSpawn: { x: 285, y: 480, hp: 150, speed: 205 },
  allies: [
    { role: 'rifleman', x: 270, y: 340 },
    { role: 'rifleman', x: 270, y: 620 },
    { role: 'assault', x: 340, y: 480 },
  ],
  covers: [
    // Defensive sandbag semicircle around HQ
    { kind: 'sandbag', x: 470, y: 290, width: 30, height: 100 },
    { kind: 'sandbag', x: 500, y: 480, width: 30, height: 112 },
    { kind: 'sandbag', x: 470, y: 670, width: 30, height: 100 },
    { kind: 'wall', x: 295, y: 130, width: 44, height: 120 },
    { kind: 'wall', x: 295, y: 830, width: 44, height: 120 },

    // Forward cover & explosive traps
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
  playerSpawn: { x: 180, y: 520, hp: 150, speed: 210 },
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

export function getMapForMode(mode: GameModeId): BattlefieldConfig {
  if (mode === 'defense') return DEFENSE_MAP;
  if (mode === 'domination') return DOMINATION_MAP;
  return ASSAULT_MAP;
}
