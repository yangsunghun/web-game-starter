import type { UnitRole } from '../core/ai/squad-ai';
import type { CoverKind } from '../core/cover/cover-system';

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

export type BattlefieldConfig = {
  width: number;
  height: number;
  playerSpawn: { x: number; y: number; hp: number; speed: number };
  allies: readonly UnitSpawn[];
  covers: readonly CoverPlacement[];
  waves: readonly (readonly UnitSpawn[])[];
};

export const SANDBOX_MAP: BattlefieldConfig = {
  width: 1600,
  height: 960,
  playerSpawn: { x: 180, y: 480, hp: 140, speed: 205 },
  allies: [
    { role: 'rifleman', x: 150, y: 390 },
    { role: 'rifleman', x: 150, y: 570 },
    { role: 'assault', x: 240, y: 480 },
  ],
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
    { kind: 'sandbag', x: 1210, y: 280, width: 30, height: 96 },
    { kind: 'sandbag', x: 1210, y: 480, width: 30, height: 104 },
    { kind: 'sandbag', x: 1210, y: 680, width: 30, height: 96 },
    { kind: 'crate', x: 1140, y: 420, width: 44, height: 44 },
    { kind: 'crate', x: 1140, y: 540, width: 44, height: 44 },
    { kind: 'barrel', x: 1030, y: 400, width: 32, height: 32 },
    { kind: 'barrel', x: 1030, y: 560, width: 32, height: 32 },
    { kind: 'barrel', x: 1265, y: 480, width: 32, height: 32 },
    { kind: 'crate', x: 1360, y: 220, width: 46, height: 46 },
    { kind: 'crate', x: 1360, y: 740, width: 46, height: 46 },
  ],
  waves: [
    [
      { role: 'assault', x: 760, y: 330 },
      { role: 'assault', x: 760, y: 630 },
      { role: 'rifleman', x: 930, y: 220 },
      { role: 'rifleman', x: 1045, y: 380 },
      { role: 'rifleman', x: 1045, y: 580 },
      { role: 'rifleman', x: 930, y: 740 },
      { role: 'sniper', x: 1300, y: 260 },
      { role: 'sniper', x: 1300, y: 700 },
    ],
    [
      { role: 'heavy', x: 1410, y: 480 },
      { role: 'assault', x: 1350, y: 180 },
      { role: 'assault', x: 1350, y: 780 },
      { role: 'rifleman', x: 1460, y: 340 },
      { role: 'rifleman', x: 1460, y: 620 },
      { role: 'sniper', x: 1500, y: 480 },
    ],
  ],
};
