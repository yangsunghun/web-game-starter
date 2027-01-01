import type Phaser from 'phaser';
import type { SoundEngine } from '../audio/sfx';
import type { AlertState, AwarenessState } from '../core/ai/awareness';
import type { CoverEntity } from '../core/cover/cover-system';
import type { DirectionInput } from '../core/direction-input';
import type { UpgradeId } from '../core/modes/defense-economy';
import type { GameSettings } from '../core/settings/game-settings';
import type { BattleRunStats } from '../domain/missions';
import type { UnitSpriteKey } from '../domain/art-assets';
import type {
  BattleTheater,
  EraId,
  GameModeId,
  PointOwner,
  SquadOrder,
  StageId,
  ThrowableId,
  UnitRole,
  WeaponId,
} from '../domain/types';

export type BattleStartConfig = {
  stageId?: StageId;
  mode: GameModeId;
  era: EraId;
  weaponIds: readonly WeaponId[];
  throwableId: ThrowableId;
};

export type BattleSlotHud = {
  slot: number;
  id: WeaponId | null;
  empty: boolean;
  name: string;
  shortName: string;
  ammo: number;
  magSize: number;
  reserveAmmo: number;
  maxReserveAmmo: number;
  reloading: boolean;
  reloadRatio: number;
  useHeat: boolean;
  heatRatio: number;
  overheated: boolean;
  chargeRatio: number;
  active: boolean;
};

export type UpgradeHud = {
  id: UpgradeId;
  label: string;
  cost: number;
  enabled: boolean;
  detail: string;
};

export type DominationHud = {
  allyScore: number;
  enemyScore: number;
  targetScore: number;
  points: { id: string; label: string; owner: PointOwner; contested: boolean }[];
};

export type BattleHudState = {
  mode: GameModeId;
  era: EraId;
  throwableId: ThrowableId;
  throwableName: string;
  hp: number;
  maxHp: number;
  activeWeaponIndex: number;
  activeWeapon: BattleSlotHud;
  slots: BattleSlotHud[];
  grenades: number;
  maxGrenades: number;
  squadOrder: SquadOrder;
  wave: number;
  totalWaves: number;
  enemiesRemaining: number;
  alliesAlive: number;
  kills: number;
  score: number;
  waveBanner: string;
  captureProgress: number;
  captureActive: boolean;
  captureContested: boolean;
  hqHp: number;
  hqMaxHp: number;
  gold: number;
  weaponLevel: number;
  turretsBuilt: number;
  maxTurrets: number;
  upgrades: UpgradeHud[];
  domination: DominationHud | null;
  hvtRemaining: number;
  hvtTotal: number;
  extractionActive: boolean;
  stealthAlert: AlertState;
  meleeReady: boolean;
  meleeInRange: boolean;
  meleeCooldownRatio: number;
  grenadeCooldownRatio: number;
  nearbyDropName: string | null;
  hasSquadAllies: boolean;
  survival: {
    remainingMs: number;
    durationMs: number;
    level: number;
    xp: number;
    xpToNext: number;
    choices: { id: string; name: string; detail: string; nextStacks: number }[] | null;
  } | null;
};

export type BattleSceneOptions = {
  input: DirectionInput;
  sound: SoundEngine;
  getSettings?: () => GameSettings;
  initialConfig?: BattleStartConfig;
  onCountdown?: (hud: BattleHudState) => void;
  onReady: (hud: BattleHudState) => void;
  onHudUpdate: (hud: BattleHudState) => void;
  onVictory: (hud: BattleHudState, stats: BattleRunStats) => void;
  onDefeat: (hud: BattleHudState, stats: BattleRunStats) => void;
  onAnnounce: (text: string) => void;
};

export type UnitActor = {
  id: number;
  team: 'ally' | 'enemy';
  role: UnitRole;
  isPlayer: boolean;
  zone: Phaser.GameObjects.Zone;
  body: Phaser.Physics.Arcade.Body;
  radius: number;
  hp: number;
  maxHp: number;
  facing: number;
  holdX: number;
  holdY: number;
  fireCooldownMs: number;
  hitFlashMs: number;
  burnRemainingMs: number;
  burnDps: number;
  burnEmberTimerMs: number;
  stunRemainingMs: number;
  walkPhase: number;
  walkIntensity: number;
  recoilOffset: number;
  weaponId: WeaponId;
  hvt: boolean;
  awareness: AwarenessState;
  alive: boolean;
  shieldHp: number;
  maxShieldHp: number;
  shieldRegenDelayMs: number;
  dashCooldownMs: number;
  dashRemainingMs: number;
  telegraphMs: number;
  telegraphTargetX: number;
  telegraphTargetY: number;
  cloaked: boolean;
  burstShotsLeft: number;
  navGoalX: number;
  navGoalY: number;
  navWaypointX: number;
  navWaypointY: number;
  navRefreshMs: number;
  holdPosition: boolean;
};

export type CorpseActor = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  fallAngle: number;
  spin: number;
  displaySize: number;
  spriteKey: UnitSpriteKey;
  era: EraId;
  team: 'ally' | 'enemy';
  role: UnitRole;
  isRobot: boolean;
  charred: boolean;
  ageMs: number;
  collapseMs: number;
  maxLifeMs: number;
  bloodPoolRadius: number;
  maxBloodPoolRadius: number;
  bloodSeed: number;
  smokeTimerMs: number;
};

export type EnemyTurretActor = {
  id: number;
  kind: 'security' | 'mg42_nest';
  x: number;
  y: number;
  baseAngle: number;
  angle: number;
  sweepRad: number;
  sweepDir: number;
  range: number;
  hp: number;
  maxHp: number;
  damage: number;
  fireIntervalMs: number;
  burstCount: number;
  burstShotsLeft: number;
  burstCooldownMs: number;
  spreadDeg: number;
  cooldownMs: number;
  flashMs: number;
  locked: boolean;
  alive: boolean;
};

export type NoiseRing = {
  x: number;
  y: number;
  maxRadius: number;
  lifeMs: number;
  maxLifeMs: number;
  color: number;
};

export type MeleeSlash = {
  x: number;
  y: number;
  angle: number;
  lifeMs: number;
  maxLifeMs: number;
  color?: number;
};

export type TurretActor = {
  id: number;
  x: number;
  y: number;
  angle: number;
  cooldownMs: number;
  range: number;
  damage: number;
  flashMs: number;
  burstShotsLeft: number;
  recoilOffset: number;
};

export type DroppedWeapon = {
  id: number;
  weaponId: WeaponId;
  x: number;
  y: number;
  angle: number;
  ammo: number;
  reserveAmmo: number;
  pickupLockMs: number;
};

export type AmmoDrop = {
  id: number;
  x: number;
  y: number;
  pickupLockMs: number;
};

export type XpGem = {
  id: number;
  x: number;
  y: number;
  value: number;
};

export type CoverRecord = {
  entity: CoverEntity;
  zone: Phaser.GameObjects.Zone;
  sprite?: Phaser.GameObjects.Image;
};

export type Projectile = {
  team: 'ally' | 'enemy';
  kind: 'bullet' | 'pellet' | 'flame' | 'rocket' | 'arc_grenade' | 'homing';
  x: number;
  y: number;
  originX?: number;
  originY?: number;
  vx: number;
  vy: number;
  damage: number;
  radius: number;
  color: number;
  distanceTraveled: number;
  maxRange: number;
  pierceLeft: number;
  hitIds: Set<number>;
  coverDamageMultiplier: number;
  ignoresCover: boolean;
  blastRadius: number;
  burnDps: number;
  burnDurationMs: number;
  knockback: number;
  trailTimerMs: number;
  homingTurnRate: number;
  overclocked: boolean;
  sourceRole?: UnitRole;
};

export type Grenade = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fuseMs: number;
  maxFuseMs: number;
  radius: number;
};

export type BeamEffect = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: number;
  lifeMs: number;
  maxLifeMs: number;
  width: number;
};

export type LightningBolt = {
  points: { x: number; y: number }[];
  color: number;
  lifeMs: number;
  maxLifeMs: number;
};

export type ExplosionEffect = {
  x: number;
  y: number;
  radius: number;
  lifeMs: number;
  maxLifeMs: number;
  color: number;
  ringOnly?: boolean;
};

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: number;
  lifeMs: number;
  maxLifeMs: number;
  drag: number;
};

export type MuzzleFlash = {
  x: number;
  y: number;
  angle: number;
  lifeMs: number;
  maxLifeMs: number;
  color: number;
  size: number;
};

export type ShellCasing = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  lifeMs: number;
  maxLifeMs: number;
};

export type FloatingText = {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  lifeMs: number;
  maxLifeMs: number;
  scale: number;
};

export type SoldierPaletteInput = {
  team: 'ally' | 'enemy';
  role: UnitRole;
  isPlayer: boolean;
  era: EraId;
  theater?: BattleTheater;
  hvt?: boolean;
  hitFlash: boolean;
};
