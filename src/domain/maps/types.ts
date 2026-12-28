import type { BattleTheater, CoverKind, GameModeId, UnitRole } from '../types';

export type { BattleTheater };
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
  | 'plaza'
  | 'bamboo'
  | 'shrine_floor'
  | 'snow'
  | 'rail_track'
  | 'subway_track'
  | 'ship_deck'
  | 'conveyor';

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
  holdPosition?: boolean;
};

export type CaptureZoneConfig = {
  x: number;
  y: number;
  radius: number;
};

export type ExtractionZoneConfig = {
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
  kind?: 'security' | 'mg42_nest';
  hp?: number;
  damage?: number;
  fireIntervalMs?: number;
  burstCount?: number;
  burstCooldownMs?: number;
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
  extractionZone?: ExtractionZoneConfig;
  hq?: HqConfig;
  turretPads?: readonly TurretPad[];
  enemyTurrets?: readonly EnemyTurretConfig[];
  dominationPoints?: readonly DominationPointConfig[];
  allyReinforcePoints?: readonly { x: number; y: number }[];
  enemyReinforcePoints?: readonly { x: number; y: number }[];
  stealthMode?: boolean;
};
