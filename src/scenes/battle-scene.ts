import Phaser from 'phaser';
import type { SoundEngine } from '../audio/sfx';
import {
  applySoundStimulus,
  computeStealthDamage,
  createAwarenessState,
  DEFAULT_AWARENESS_CONFIG,
  getRoleDetectRange,
  stepUnitAwareness,
  type AlertState,
  type AwarenessState,
} from '../core/ai/awareness';
import {
  computeUnitDecision,
  ROLE_STATS,
  type AITargetView,
  type SquadOrder,
  type UnitRole,
} from '../core/ai/squad-ai';
import {
  computeExplosionFalloff,
  findChainTargets,
  segmentCircleHit,
  segmentIntersectsRect,
  steerHomingAngle,
  stepBurn,
} from '../core/combat/damage';
import { hasLineOfSight as checkLineOfSight } from '../core/combat/los';
import {
  applyEmpToCover,
  createCoverEntity,
  damageCover,
  stepCoverRegen,
  type CoverEntity,
} from '../core/cover/cover-system';
import type { DirectionInput } from '../core/direction-input';
import { DEFAULT_LOADOUT, validateLoadout } from '../core/loadout/loadout';
import {
  canPurchaseUpgrade,
  createDefenseEconomy,
  getKillGold,
  getUpgradeCost,
  purchaseUpgrade,
  WAVE_CLEAR_BONUS_GOLD,
  type DefenseEconomyState,
  type UpgradeId,
} from '../core/modes/defense-economy';
import {
  createDominationState,
  stepCaptureZone,
  stepDominationState,
  type DominationState,
  type GameModeId,
  type PointOwner,
} from '../core/modes/mode-engine';
import { WeaponController } from '../core/weapons/weapon-controller';
import type { StageId } from '../core/campaign/progression';
import { ERA_THEMES, type EraTheme } from '../domain/eras';
import {
  DEFAULT_STAGE_DIFFICULTY,
  getMapForStage,
  type BattlefieldConfig,
  type StageDifficulty,
  type UnitSpawn,
} from '../domain/maps';
import {
  getThrowableById,
  getWeaponById,
  getWeaponNoiseRadius,
  MELEE_SPEC,
  type EraId,
  type ThrowableId,
  type ThrowableSpec,
  type WeaponId,
  type WeaponSpec,
} from '../domain/weapons';
import { drawTacticalCover } from './renderers/cover-renderer';
import { drawBattlefieldMarkings } from './renderers/ground-textures';
import { drawTacticalSoldier } from './renderers/soldier-renderer';

export type BattleStartConfig = {
  stageId?: StageId;
  mode: GameModeId;
  era: EraId;
  weaponIds: readonly WeaponId[];
  throwableId: ThrowableId;
};

export type BattleSlotHud = {
  slot: number;
  id: WeaponId;
  name: string;
  shortName: string;
  ammo: number;
  magSize: number;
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
  weaponDescription: string;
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
  stealthAlert: AlertState;
  meleeReady: boolean;
  meleeInRange: boolean;
  isFixedLoadout: boolean;
};

export type BattleSceneOptions = {
  input: DirectionInput;
  sound: SoundEngine;
  initialConfig?: BattleStartConfig;
  onCountdown?: (hud: BattleHudState) => void;
  onReady: (hud: BattleHudState) => void;
  onHudUpdate: (hud: BattleHudState) => void;
  onVictory: (hud: BattleHudState) => void;
  onDefeat: (hud: BattleHudState) => void;
  onAnnounce: (text: string) => void;
};

type UnitActor = {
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
};

type EnemyTurretActor = {
  id: number;
  x: number;
  y: number;
  baseAngle: number;
  angle: number;
  sweepRad: number;
  sweepDir: number;
  range: number;
  hp: number;
  maxHp: number;
  cooldownMs: number;
  flashMs: number;
  locked: boolean;
  alive: boolean;
};

type NoiseRing = {
  x: number;
  y: number;
  maxRadius: number;
  lifeMs: number;
  maxLifeMs: number;
  color: number;
};

type MeleeSlash = {
  x: number;
  y: number;
  angle: number;
  lifeMs: number;
  maxLifeMs: number;
};

type TurretActor = {
  id: number;
  x: number;
  y: number;
  angle: number;
  cooldownMs: number;
  range: number;
  damage: number;
  flashMs: number;
};

type CoverRecord = {
  entity: CoverEntity;
  zone: Phaser.GameObjects.Zone;
};

type Projectile = {
  team: 'ally' | 'enemy';
  kind: 'bullet' | 'pellet' | 'flame' | 'rocket' | 'arc_grenade' | 'homing';
  x: number;
  y: number;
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
};

type Grenade = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fuseMs: number;
  maxFuseMs: number;
  radius: number;
};

type BeamEffect = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: number;
  lifeMs: number;
  maxLifeMs: number;
  width: number;
};

type LightningBolt = {
  points: { x: number; y: number }[];
  color: number;
  lifeMs: number;
  maxLifeMs: number;
};

type ExplosionEffect = {
  x: number;
  y: number;
  radius: number;
  lifeMs: number;
  maxLifeMs: number;
  color: number;
  ringOnly?: boolean;
};

type Particle = {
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

type MuzzleFlash = {
  x: number;
  y: number;
  angle: number;
  lifeMs: number;
  maxLifeMs: number;
  color: number;
  size: number;
};

type ShellCasing = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  lifeMs: number;
  maxLifeMs: number;
};

const MINIMAP_WIDTH = 168;
const MINIMAP_MARGIN = 12;
const MINIMAP_TOP = 54;

export class BattleScene extends Phaser.Scene {
  private startConfig: BattleStartConfig;
  private theme!: EraTheme;
  private throwableSpec!: ThrowableSpec;
  private mapConfig!: BattlefieldConfig;
  private difficulty: StageDifficulty = DEFAULT_STAGE_DIFFICULTY;
  private weaponController!: WeaponController;
  private activeWeapons: WeaponSpec[] = [];
  private economy: DefenseEconomyState = createDefenseEconomy();
  private dominationState: DominationState | null = null;

  private coverGroup!: Phaser.Physics.Arcade.StaticGroup;
  private unitGroup!: Phaser.Physics.Arcade.Group;
  private hqZone?: Phaser.GameObjects.Zone;
  private coverRecords: CoverRecord[] = [];
  private units: UnitActor[] = [];
  private turrets: TurretActor[] = [];
  private enemyTurrets: EnemyTurretActor[] = [];
  private playerUnit?: UnitActor;
  private projectiles: Projectile[] = [];
  private grenades: Grenade[] = [];
  private beams: BeamEffect[] = [];
  private lightningBolts: LightningBolt[] = [];
  private explosions: ExplosionEffect[] = [];
  private particles: Particle[] = [];
  private muzzleFlashes: MuzzleFlash[] = [];
  private shellCasings: ShellCasing[] = [];
  private noiseRings: NoiseRing[] = [];
  private meleeSlashes: MeleeSlash[] = [];
  private meleeCooldownMs = 0;
  private hvtTotal = 0;
  private alertCount = 0;

  private decalGfx!: Phaser.GameObjects.Graphics;
  private objectiveGfx!: Phaser.GameObjects.Graphics;
  private coverGfx!: Phaser.GameObjects.Graphics;
  private unitsGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private crosshairGfx!: Phaser.GameObjects.Graphics;
  private minimapGfx!: Phaser.GameObjects.Graphics;
  private waveBannerText?: Phaser.GameObjects.Text;
  private countdownGfx!: Phaser.GameObjects.Graphics;
  private countdownText!: Phaser.GameObjects.Text;
  private countdownSubText!: Phaser.GameObjects.Text;

  private coverDirty = true;
  private nextId = 1;
  private ended = false;
  private countdownRemainingMs = 0;
  private lastCountdownInt = 0;
  private goBannerTimerMs = 0;
  private squadOrder: SquadOrder = 'follow';
  private grenadesLeft = 4;
  private grenadeCooldownMs = 0;
  private waveIndex = 0;
  private kills = 0;
  private score = 0;
  private waveBanner = '';
  private waveBannerTimerMs = 0;
  private waveTransitionTimerMs = 0;
  private allyReinforceTimerMs = 7000;
  private enemyReinforceTimerMs = 6500;
  private hudEmitTimerMs = 0;

  private captureProgress = 0;
  private captureActive = false;
  private captureContested = false;
  private hqHp = 0;
  private hqMaxHp = 0;
  private hqHitFlashMs = 0;

  private fireHeld = false;
  private fireJustPressed = false;
  private fireJustReleased = false;
  private grenadeRequested = false;
  private hasPointerMoved = false;
  private pointerScreenX = 0;
  private pointerScreenY = 0;
  private aimWorldX = 400;
  private aimWorldY = 480;
  private camTargetX = 240;
  private camTargetY = 480;
  private keydownHandler?: (event: KeyboardEvent) => void;
  private readonly tempWorldPoint = new Phaser.Math.Vector2();

  constructor(private readonly options: BattleSceneOptions) {
    super('battle');
    this.startConfig = options.initialConfig ?? {
      mode: 'assault',
      era: 'ww2',
      weaponIds: DEFAULT_LOADOUT,
      throwableId: 'frag',
    };
  }

  startBattle(config: BattleStartConfig): void {
    this.startConfig = {
      stageId: config.stageId,
      mode: config.mode,
      era: config.era,
      weaponIds: validateLoadout(config.weaponIds),
      throwableId: config.throwableId,
    };
    if (this.scene.isPaused()) {
      this.scene.resume();
    }
    this.scene.restart();
  }

  create() {
    this.theme = ERA_THEMES[this.startConfig.era];
    this.throwableSpec = getThrowableById(this.startConfig.throwableId);
    this.mapConfig = getMapForStage(
      this.startConfig.stageId,
      this.startConfig.mode,
      this.startConfig.era,
    );
    this.difficulty = this.mapConfig.difficulty ?? DEFAULT_STAGE_DIFFICULTY;
    const validatedIds = validateLoadout(this.startConfig.weaponIds);
    this.activeWeapons = validatedIds.map(getWeaponById);
    this.weaponController = new WeaponController(this.activeWeapons);
    this.economy = createDefenseEconomy(120);
    this.dominationState = this.mapConfig.dominationPoints
      ? createDominationState(this.mapConfig.dominationPoints, 300)
      : null;

    this.coverRecords = [];
    this.units = [];
    this.turrets = [];
    this.enemyTurrets = [];
    this.projectiles = [];
    this.grenades = [];
    this.beams = [];
    this.lightningBolts = [];
    this.explosions = [];
    this.particles = [];
    this.muzzleFlashes = [];
    this.shellCasings = [];
    this.noiseRings = [];
    this.meleeSlashes = [];
    this.meleeCooldownMs = 0;
    this.hvtTotal = 0;
    this.alertCount = 0;
    this.hqZone = undefined;

    this.nextId = 1;
    this.ended = false;
    this.squadOrder = 'follow';
    this.grenadesLeft = this.throwableSpec.startCount;
    this.grenadeCooldownMs = 0;
    this.waveIndex = 0;
    this.kills = 0;
    this.score = 0;
    this.captureProgress = 0;
    this.captureActive = false;
    this.captureContested = false;
    this.hqHp = this.mapConfig.hq?.maxHp ?? 0;
    this.hqMaxHp = this.mapConfig.hq?.maxHp ?? 0;
    this.hqHitFlashMs = 0;
    this.allyReinforceTimerMs = 7000;
    this.enemyReinforceTimerMs = 6500;

    this.waveBanner =
      this.mapConfig.objectiveHint ??
      (this.startConfig.mode === 'stealth'
        ? 'SPEC-OPS: 엄폐물로 사선을 차단하고 HVT를 제거하세요'
        : this.startConfig.mode === 'defense'
          ? `WAVE 1 / ${this.mapConfig.waves.length}: 본부 방어 시작`
          : this.startConfig.mode === 'domination'
            ? 'A, B, C 거점을 점령해 300점을 선취하세요'
            : 'WAVE 1: 동쪽 방어선 돌파');
    this.waveBannerTimerMs = 2800;
    this.waveTransitionTimerMs = 0;
    this.hudEmitTimerMs = 0;
    this.fireHeld = false;
    this.fireJustPressed = false;
    this.fireJustReleased = false;
    this.grenadeRequested = false;
    this.hasPointerMoved = false;

    const { width, height, playerSpawn } = this.mapConfig;
    this.physics.world.setBounds(0, 0, width, height);
    this.cameras.main.setBounds(0, 0, width, height);
    if (this.mapConfig.fixedCamera) {
      this.camTargetX = width / 2;
      this.camTargetY = height / 2;
    } else {
      this.camTargetX = playerSpawn.x;
      this.camTargetY = playerSpawn.y;
    }
    this.cameras.main.centerOn(this.camTargetX, this.camTargetY);
    this.aimWorldX = Math.min(width - 40, playerSpawn.x + 180);
    this.aimWorldY = playerSpawn.y;

    this.input.mouse?.disableContextMenu();
    this.input.setDefaultCursor('crosshair');

    this.drawGround();
    this.decalGfx = this.add.graphics().setDepth(1);
    this.objectiveGfx = this.add.graphics().setDepth(2);
    this.coverGfx = this.add.graphics().setDepth(3);
    this.unitsGfx = this.add.graphics().setDepth(5);
    this.fxGfx = this.add.graphics().setDepth(7);
    this.crosshairGfx = this.add.graphics().setDepth(9);
    this.minimapGfx = this.add.graphics().setScrollFactor(0).setDepth(14);

    this.coverGroup = this.physics.add.staticGroup();
    this.unitGroup = this.physics.add.group();

    if (this.mapConfig.hq) {
      const hq = this.mapConfig.hq;
      const hqZone = this.add.zone(hq.x, hq.y, hq.width, hq.height);
      this.physics.add.existing(hqZone, true);
      this.coverGroup.add(hqZone);
      this.hqZone = hqZone;
      this.add
        .text(hq.x, hq.y - hq.height / 2 - 22, '본부 HQ', {
          fontFamily: 'Pretendard, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#ffe09c',
          backgroundColor: '#141a13cc',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setDepth(6);
    } else if (this.mapConfig.captureZone) {
      const cz = this.mapConfig.captureZone;
      this.add
        .text(cz.x, cz.y - cz.radius - 16, '지휘 거점', {
          fontFamily: 'Pretendard, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#7ee6ff',
          backgroundColor: '#101c22cc',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setDepth(6);
    } else if (this.mapConfig.dominationPoints) {
      for (const pt of this.mapConfig.dominationPoints) {
        this.add
          .text(pt.x, pt.y - pt.radius - 14, pt.label, {
            fontFamily: 'Pretendard, sans-serif',
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#f5f2dc',
            backgroundColor: '#101815cc',
            padding: { x: 8, y: 2 },
          })
          .setOrigin(0.5, 0.5)
          .setDepth(6);
      }
    }

    for (const placement of this.mapConfig.covers) {
      // Upgrade sandbags to EMP-vulnerable regenerating energy barriers in Future era.
      const kind =
        this.startConfig.era === 'future' && placement.kind === 'sandbag'
          ? 'energy_barrier'
          : placement.kind;
      const entity = createCoverEntity(this.nextId++, { ...placement, kind });
      const zone = this.add.zone(entity.x, entity.y, entity.width, entity.height);
      if (entity.stats.blocksMovement) {
        this.physics.add.existing(zone, true);
        this.coverGroup.add(zone);
      }
      this.coverRecords.push({ entity, zone });
    }
    this.coverDirty = true;

    for (const et of this.mapConfig.enemyTurrets ?? []) {
      const turretHp = this.difficulty.turretHp ?? 95;
      this.enemyTurrets.push({
        id: this.nextId++,
        x: et.x,
        y: et.y,
        baseAngle: et.baseAngle,
        angle: et.baseAngle,
        sweepRad: et.sweepRad,
        sweepDir: 1,
        range: et.range,
        hp: turretHp,
        maxHp: turretHp,
        cooldownMs: 300,
        flashMs: 0,
        locked: false,
        alive: true,
      });
    }

    this.playerUnit = this.spawnUnit('ally', 'rifleman', playerSpawn.x, playerSpawn.y, true);
    for (const ally of this.mapConfig.allies) {
      this.spawnUnit('ally', ally.role, ally.x, ally.y, false);
    }
    this.spawnWave(0);

    this.physics.add.collider(this.unitGroup, this.coverGroup);

    this.waveBannerText = this.add
      .text(this.scale.width / 2 - 50, 18, this.waveBanner, {
        fontFamily: 'Pretendard, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: this.startConfig.era === 'future' ? '#92f7ff' : '#ffe09c',
        backgroundColor: '#101815cc',
        padding: { x: 12, y: 5 },
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(12);

    this.countdownGfx = this.add.graphics().setScrollFactor(0).setDepth(20);
    this.countdownText = this.add
      .text(this.scale.width / 2, this.scale.height / 2 - 12, '3', {
        fontFamily: 'Pretendard, sans-serif',
        fontSize: '72px',
        fontStyle: 'bold',
        color: this.startConfig.era === 'future' ? '#62f2ff' : '#fff0b8',
        stroke: '#0b0e0a',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(21);
    this.countdownSubText = this.add
      .text(this.scale.width / 2, this.scale.height / 2 + 48, this.waveBanner, {
        fontFamily: 'Pretendard, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ebe8d8',
        backgroundColor: '#0e130dcc',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(21);

    this.countdownRemainingMs = 1350;
    this.lastCountdownInt = 3;
    this.goBannerTimerMs = 0;

    this.bindInputListeners();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanupListeners());

    this.redrawCover();
    this.renderObjectives();
    this.renderUnits();
    this.renderEffects();
    this.renderCrosshair();
    this.renderMinimap();
    this.renderCountdownOverlay();

    this.options.sound.playCountdownTick(3);
    if (this.options.onCountdown) {
      this.options.onCountdown(this.buildHudState());
    } else {
      this.options.onReady(this.buildHudState());
    }
  }

  private bindInputListeners(): void {
    this.cleanupListeners();

    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    this.input.on('wheel', this.handleWheel, this);

    this.keydownHandler = (event: KeyboardEvent) => {
      if (this.ended || !this.scene.isActive()) return;
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')
      ) {
        return;
      }

      if (event.code.startsWith('Digit')) {
        const num = Number(event.code.replace('Digit', ''));
        if (num >= 1 && num <= this.activeWeapons.length) {
          event.preventDefault();
          this.selectWeapon(num - 1);
        }
        return;
      }

      if (event.repeat) return;
      switch (event.code) {
        case 'KeyR':
          event.preventDefault();
          this.triggerReload();
          break;
        case 'KeyG':
          event.preventDefault();
          this.throwGrenade();
          break;
        case 'KeyF':
        case 'Space':
          event.preventDefault();
          this.triggerMelee();
          break;
        case 'KeyZ':
          event.preventDefault();
          this.setSquadOrder('follow');
          break;
        case 'KeyX':
          event.preventDefault();
          this.setSquadOrder('charge');
          break;
        case 'KeyC':
          event.preventDefault();
          this.setSquadOrder('hold');
          break;
      }
    };
    window.addEventListener('keydown', this.keydownHandler);
  }

  private cleanupListeners(): void {
    this.input.off('pointermove', this.handlePointerMove, this);
    this.input.off('pointerdown', this.handlePointerDown, this);
    this.input.off('pointerup', this.handlePointerUp, this);
    this.input.off('wheel', this.handleWheel, this);
    if (this.keydownHandler) {
      window.removeEventListener('keydown', this.keydownHandler);
      this.keydownHandler = undefined;
    }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    this.hasPointerMoved = true;
    this.pointerScreenX = pointer.x;
    this.pointerScreenY = pointer.y;
    this.syncAimWorldPoint();
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    this.options.sound.unlock();
    this.hasPointerMoved = true;
    this.pointerScreenX = pointer.x;
    this.pointerScreenY = pointer.y;
    this.syncAimWorldPoint();

    if (this.ended) return;
    if (pointer.rightButtonDown() || pointer.button === 2) {
      this.grenadeRequested = true;
    } else if (pointer.button === 0) {
      this.fireHeld = true;
      this.fireJustPressed = true;
    }
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    if (pointer.button === 0) {
      this.fireHeld = false;
      this.fireJustReleased = true;
    }
  }

  private handleWheel(
    _pointer: Phaser.Input.Pointer,
    _gameObjects: Phaser.GameObjects.GameObject[],
    _deltaX: number,
    deltaY: number,
  ): void {
    if (this.ended || deltaY === 0) return;
    const step = deltaY > 0 ? 1 : -1;
    if (this.weaponController.cycle(step)) {
      this.emitHud();
    }
  }

  private syncAimWorldPoint(): void {
    if (!this.hasPointerMoved) return;
    this.cameras.main.getWorldPoint(this.pointerScreenX, this.pointerScreenY, this.tempWorldPoint);
    this.aimWorldX = this.tempWorldPoint.x;
    this.aimWorldY = this.tempWorldPoint.y;
  }

  selectWeapon(index: number): void {
    this.options.sound.unlock();
    if (this.weaponController.switchTo(index)) {
      const weapon = this.weaponController.getActiveState().weapon;
      this.options.onAnnounce(`${weapon.name} 장착`);
      this.emitHud();
    }
  }

  triggerReload(): void {
    this.options.sound.unlock();
    if (this.weaponController.requestReload()) {
      this.options.sound.playReload();
      this.emitHud();
    }
  }

  throwGrenade(): void {
    this.options.sound.unlock();
    if (this.ended) return;
    this.grenadeRequested = true;
  }

  triggerMelee(): void {
    this.options.sound.unlock();
    if (this.ended || this.meleeCooldownMs > 0 || !this.playerUnit || !this.playerUnit.alive) {
      return;
    }
    const player = this.playerUnit;
    this.meleeCooldownMs = MELEE_SPEC.cooldownMs;
    this.options.sound.playMelee();
    this.meleeSlashes.push({
      x: player.zone.x,
      y: player.zone.y,
      angle: player.facing,
      lifeMs: 170,
      maxLifeMs: 170,
    });
    this.emitNoise(player.zone.x, player.zone.y, MELEE_SPEC.noiseRadius, 0xd9e8c8);

    // Hit closest enemy in melee range
    let best: UnitActor | null = null;
    let bestDist: number = MELEE_SPEC.range;
    for (const unit of this.units) {
      if (!unit.alive || unit.team !== 'enemy') continue;
      const d = Math.hypot(unit.zone.x - player.zone.x, unit.zone.y - player.zone.y);
      if (d <= bestDist + unit.radius) {
        bestDist = d;
        best = unit;
      }
    }
    if (best) {
      this.applyUnitDamage(
        best,
        MELEE_SPEC.damage,
        Math.cos(player.facing) * 140,
        Math.sin(player.facing) * 140,
        true,
      );
      this.spawnSparks(best.zone.x, best.zone.y, 0xffe49c, 10, 210);
      this.cameras.main.shake(90, 0.007);
    }
    this.emitHud();
  }

  private emitNoise(x: number, y: number, radius: number, color = 0xffd27a): void {
    if (radius <= 0) return;
    if (this.startConfig.mode === 'stealth' || this.startConfig.mode === 'assault') {
      this.noiseRings.push({
        x,
        y,
        maxRadius: Math.min(280, radius * 0.52),
        lifeMs: 360,
        maxLifeMs: 360,
        color,
      });
    }
    for (const unit of this.units) {
      if (!unit.alive || unit.team !== 'enemy') continue;
      const prev = unit.awareness.state;
      unit.awareness = applySoundStimulus(unit.awareness, unit.zone.x, unit.zone.y, x, y, radius);
      if (prev !== 'alert' && unit.awareness.state === 'alert') {
        this.alertCount += 1;
        this.options.sound.playAlert();
        unit.facing = Math.atan2(y - unit.zone.y, x - unit.zone.x);
        const reactionMs = Math.max(120, Math.round(250 / this.difficulty.enemyFireRateMult));
        unit.fireCooldownMs = Math.max(unit.fireCooldownMs, reactionMs);
      }
    }
  }

  private isInBarbedWire(x: number, y: number): boolean {
    for (const record of this.coverRecords) {
      const c = record.entity;
      if (c.destroyed || !c.stats.slowsMovement) continue;
      if (
        x >= c.x - c.width / 2 &&
        x <= c.x + c.width / 2 &&
        y >= c.y - c.height / 2 &&
        y <= c.y + c.height / 2
      ) {
        return true;
      }
    }
    return false;
  }

  private findClosestMeleeTarget(): UnitActor | null {
    const player = this.playerUnit;
    if (!player || !player.alive) return null;
    let best: UnitActor | null = null;
    let bestDist: number = MELEE_SPEC.range;
    for (const unit of this.units) {
      if (!unit.alive || unit.team !== 'enemy') continue;
      const d = Math.hypot(unit.zone.x - player.zone.x, unit.zone.y - player.zone.y);
      if (d <= bestDist + unit.radius) {
        bestDist = d;
        best = unit;
      }
    }
    return best;
  }

  setSquadOrder(order: SquadOrder): void {
    this.options.sound.unlock();
    if (this.squadOrder === order) return;
    this.squadOrder = order;
    if (order === 'hold') {
      for (const unit of this.units) {
        if (unit.alive && unit.team === 'ally' && !unit.isPlayer) {
          unit.holdX = unit.zone.x;
          unit.holdY = unit.zone.y;
        }
      }
    }
    const labels: Record<SquadOrder, string> = {
      follow: '분대 명령: 따라와',
      charge: '분대 명령: 돌격',
      hold: '분대 명령: 위치 사수',
    };
    this.options.onAnnounce(labels[order]);
    this.emitHud();
  }

  buyUpgrade(id: UpgradeId): boolean {
    this.options.sound.unlock();
    if (this.ended || this.startConfig.mode !== 'defense') return false;
    const aliveAllies = this.countAlive('ally');
    const result = purchaseUpgrade(this.economy, id, aliveAllies);
    if (!result.ok) return false;

    this.economy = result.next;
    this.options.sound.playPurchase();

    switch (id) {
      case 'reinforce': {
        const hq = this.mapConfig.hq ?? { x: 180, y: 480 };
        const role: UnitRole = Math.random() > 0.45 ? 'assault' : 'rifleman';
        const offsetY = (Math.random() - 0.5) * 200;
        this.spawnUnit(
          'ally',
          role,
          hq.x + 110,
          Phaser.Math.Clamp(hq.y + offsetY, 120, 840),
          false,
        );
        this.options.onAnnounce('아군 증원 병력이 본부 앞에 배치되었습니다.');
        break;
      }
      case 'turret': {
        const pads = this.mapConfig.turretPads ?? [];
        const pad = pads[this.economy.turretsBuilt - 1];
        if (pad) {
          this.turrets.push({
            id: this.nextId++,
            x: pad.x,
            y: pad.y,
            angle: 0,
            cooldownMs: 220,
            range: 440,
            damage: 14,
            flashMs: 0,
          });
          this.spawnSparks(pad.x, pad.y, 0x62f2ff, 12, 160);
        }
        this.options.onAnnounce(`자동 포탑 ${this.economy.turretsBuilt}호기가 가동되었습니다.`);
        break;
      }
      case 'firepower': {
        const lvl = this.economy.weaponLevel;
        this.weaponController.setModifiers({
          damageMultiplier: 1 + 0.18 * lvl,
          reloadSpeedMultiplier: 1 + 0.14 * lvl,
        });
        this.options.onAnnounce(`화력 강화 Lv.${lvl} 적용!`);
        break;
      }
      case 'supply': {
        if (this.playerUnit && this.playerUnit.alive) {
          this.playerUnit.hp = Math.min(this.playerUnit.maxHp, this.playerUnit.hp + 60);
        }
        if (this.hqMaxHp > 0) {
          this.hqHp = Math.min(this.hqMaxHp, this.hqHp + 120);
        }
        this.grenadesLeft = Math.min(this.throwableSpec.maxCount, this.grenadesLeft + 2);
        this.options.onAnnounce('체력, 본부 내구도 및 투척 무기가 보급되었습니다.');
        break;
      }
    }

    this.emitHud();
    return true;
  }

  private spawnUnit(
    team: 'ally' | 'enemy',
    role: UnitRole,
    x: number,
    y: number,
    isPlayer: boolean,
    opts?: { hvt?: boolean; facing?: number; patrol?: readonly { x: number; y: number }[] },
  ): UnitActor {
    const stats = ROLE_STATS[role];
    const radius = isPlayer ? 15 : role === 'heavy' ? 19 : 14;
    const baseMaxHp = isPlayer
      ? this.mapConfig.playerSpawn.hp
      : opts?.hvt
        ? Math.round(stats.maxHp * 0.85)
        : stats.maxHp;
    const maxHp =
      team === 'enemy' ? Math.round(baseMaxHp * this.difficulty.enemyHpMult) : baseMaxHp;
    const zone = this.add.zone(x, y, radius * 2, radius * 2);
    this.unitGroup.add(zone);
    const body = zone.body as Phaser.Physics.Arcade.Body;
    body.setCircle(radius);
    body.setCollideWorldBounds(true);
    body.setBounce(0);

    const initialAlert: AlertState =
      team === 'enemy' &&
      (this.startConfig.mode === 'stealth' || this.startConfig.mode === 'assault')
        ? 'unaware'
        : 'alert';
    const baseFacing = opts?.facing ?? (team === 'ally' ? 0 : Math.PI);

    const actor: UnitActor = {
      id: this.nextId++,
      team,
      role,
      isPlayer,
      zone,
      body,
      radius,
      hp: maxHp,
      maxHp,
      facing: baseFacing,
      holdX: x,
      holdY: y,
      fireCooldownMs: isPlayer ? 0 : 400 + Math.random() * 500,
      hitFlashMs: 0,
      burnRemainingMs: 0,
      burnDps: 0,
      burnEmberTimerMs: 0,
      stunRemainingMs: 0,
      walkPhase: Math.random() * Math.PI * 2,
      walkIntensity: 0,
      recoilOffset: 0,
      weaponId: this.resolveUnitWeapon(role),
      hvt: Boolean(opts?.hvt),
      awareness: createAwarenessState(initialAlert, baseFacing, opts?.patrol ?? []),
      alive: true,
    };
    this.units.push(actor);
    return actor;
  }

  private resolveUnitWeapon(role: UnitRole): WeaponId {
    if (role === 'heavy') return 'bazooka';
    if (role === 'sniper') return this.startConfig.era === 'ww2' ? 'sniper' : 'dmr';
    if (role === 'assault') {
      return this.startConfig.era === 'future'
        ? 'plasma_rifle'
        : this.startConfig.era === 'modern'
          ? 'assault_rifle'
          : 'smg';
    }
    return this.startConfig.era === 'future'
      ? 'plasma_rifle'
      : this.startConfig.era === 'modern'
        ? 'assault_rifle'
        : 'rifle';
  }

  private spawnWave(index: number): void {
    const spawns: readonly UnitSpawn[] | undefined = this.mapConfig.waves[index];
    if (!spawns) return;
    for (const spawn of spawns) {
      if (spawn.hvt) this.hvtTotal += 1;
      this.spawnUnit('enemy', spawn.role, spawn.x, spawn.y, false, {
        hvt: spawn.hvt,
        facing: spawn.facing,
        patrol: spawn.patrol,
      });
    }
  }

  private drawGround(): void {
    drawBattlefieldMarkings(this, this.mapConfig, this.startConfig.era);
  }

  private renderObjectives(): void {
    const g = this.objectiveGfx;
    g.clear();

    if (this.mapConfig.captureZone) {
      const cz = this.mapConfig.captureZone;
      const baseColor = this.captureContested ? 0xffb347 : this.captureActive ? 0x62f2ff : 0x7a969e;
      g.fillStyle(baseColor, this.captureActive ? 0.14 : 0.06);
      g.fillCircle(cz.x, cz.y, cz.radius);
      g.lineStyle(3, baseColor, this.captureActive ? 0.85 : 0.42);
      g.strokeCircle(cz.x, cz.y, cz.radius);

      g.lineStyle(3, 0xeef3ee, 0.9);
      g.lineBetween(cz.x, cz.y + 18, cz.x, cz.y - 26);
      g.fillStyle(this.captureProgress >= 1 ? 0x72df96 : baseColor, 0.92);
      g.fillTriangle(cz.x, cz.y - 26, cz.x + 24, cz.y - 17, cz.x, cz.y - 8);

      if (this.captureProgress > 0) {
        g.lineStyle(6, this.captureContested ? 0xffb347 : 0x72df96, 0.95);
        g.beginPath();
        g.arc(
          cz.x,
          cz.y,
          cz.radius + 7,
          -Math.PI / 2,
          -Math.PI / 2 + this.captureProgress * Math.PI * 2,
        );
        g.strokePath();
      }
    }

    if (this.dominationState) {
      for (const pt of this.dominationState.points) {
        const color = pt.contested
          ? 0xffb347
          : pt.owner === 'ally'
            ? 0x72df96
            : pt.owner === 'enemy'
              ? 0xff6255
              : 0xbac4c7;
        g.fillStyle(color, pt.owner === 'neutral' ? 0.09 : 0.18);
        g.fillCircle(pt.x, pt.y, pt.radius);
        g.lineStyle(3, color, 0.82);
        g.strokeCircle(pt.x, pt.y, pt.radius);

        // Control arc (magnitude of control -1..1)
        const absCtrl = Math.abs(pt.control);
        if (absCtrl > 0.02) {
          g.lineStyle(6, pt.control >= 0 ? 0x72df96 : 0xff6255, 0.95);
          g.beginPath();
          g.arc(pt.x, pt.y, pt.radius + 6, -Math.PI / 2, -Math.PI / 2 + absCtrl * Math.PI * 2);
          g.strokePath();
        }
      }
    }

    if (this.mapConfig.hq) {
      const hq = this.mapConfig.hq;
      const left = hq.x - hq.width / 2;
      const top = hq.y - hq.height / 2;
      g.fillStyle(0x0b0e08, 0.48);
      g.fillRect(left + 6, top + 7, hq.width, hq.height);
      g.fillStyle(this.hqHitFlashMs > 0 ? 0xffffff : 0x4b5c49, 1);
      g.fillRoundedRect(left, top, hq.width, hq.height, 8);
      g.lineStyle(3, 0x263124, 1);
      g.strokeRoundedRect(left, top, hq.width, hq.height, 8);
      g.fillStyle(this.theme.accentColor, 0.92);
      g.fillCircle(hq.x, hq.y, 18);
      g.fillStyle(0x232d21, 1);
      g.fillRect(hq.x - 10, hq.y - 3, 20, 6);
      g.fillRect(hq.x - 3, hq.y - 10, 6, 20);

      const bw = hq.width;
      const bh = 8;
      const bx = left;
      const by = top - 14;
      g.fillStyle(0x111512, 0.85);
      g.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      const ratio = this.hqMaxHp > 0 ? Math.max(0, this.hqHp / this.hqMaxHp) : 0;
      g.fillStyle(ratio > 0.35 ? 0x72df96 : 0xff6255, 1);
      g.fillRect(bx, by, bw * ratio, bh);
    }

    for (let i = 0; i < (this.mapConfig.turretPads?.length ?? 0); i += 1) {
      const pad = this.mapConfig.turretPads![i]!;
      g.fillStyle(0x232a24, 0.72);
      g.fillCircle(pad.x, pad.y, 20);
      g.lineStyle(2, 0x62f2ff, 0.38);
      g.strokeCircle(pad.x, pad.y, 20);
    }

    for (const turret of this.turrets) {
      g.fillStyle(0x3a4d54, 1);
      g.fillCircle(turret.x, turret.y, 16);
      g.lineStyle(2, 0x62f2ff, 0.85);
      g.strokeCircle(turret.x, turret.y, 16);
      const cos = Math.cos(turret.angle);
      const sin = Math.sin(turret.angle);
      const px = -sin * 4;
      const py = cos * 4;
      g.lineStyle(3.5, turret.flashMs > 0 ? 0xffffff : 0xbdefff, 1);
      g.lineBetween(
        turret.x + px,
        turret.y + py,
        turret.x + px + cos * 22,
        turret.y + py + sin * 22,
      );
      g.lineBetween(
        turret.x - px,
        turret.y - py,
        turret.x - px + cos * 22,
        turret.y - py + sin * 22,
      );
      g.fillStyle(0x62f2ff, 1);
      g.fillCircle(turret.x, turret.y, 6);
    }

    // HVT target markers & alert badges (no floor vision cones, authentic Endless War LOS)
    for (const unit of this.units) {
      if (!unit.alive || unit.team !== 'enemy') continue;

      // Pulsing gold HVT target marker
      if (unit.hvt) {
        const pulse = 0.5 + 0.5 * Math.sin(this.time.now * 0.008);
        const hr = unit.radius + 9 + pulse * 3;
        g.lineStyle(2.4, 0xffd24d, 0.78 + pulse * 0.22);
        g.strokeCircle(unit.zone.x, unit.zone.y, hr);
        g.fillStyle(0xffd24d, 1);
        g.fillTriangle(
          unit.zone.x,
          unit.zone.y - hr - 8,
          unit.zone.x - 5,
          unit.zone.y - hr - 15,
          unit.zone.x + 5,
          unit.zone.y - hr - 15,
        );
      }

      // Alertness badge above head
      if (unit.awareness.state === 'suspicious') {
        g.fillStyle(0xffb347, 0.92);
        g.fillCircle(unit.zone.x, unit.zone.y - unit.radius - 20, 6);
      } else if (unit.awareness.state === 'alert' && this.startConfig.mode === 'stealth') {
        g.fillStyle(0xff5a4a, 0.95);
        g.fillTriangle(
          unit.zone.x,
          unit.zone.y - unit.radius - 27,
          unit.zone.x - 6,
          unit.zone.y - unit.radius - 16,
          unit.zone.x + 6,
          unit.zone.y - unit.radius - 16,
        );
      }
    }

    // Melee takedown range hint ring
    const meleeTarget = this.findClosestMeleeTarget();
    if (meleeTarget && this.meleeCooldownMs <= 0) {
      g.lineStyle(2.5, 0x72df96, 0.92);
      g.strokeCircle(meleeTarget.zone.x, meleeTarget.zone.y, meleeTarget.radius + 8);
    }

    // Enemy sweeping security turrets (Future maps)
    for (const et of this.enemyTurrets) {
      if (!et.alive) continue;
      // Thin targeting laser when locked on unobstructed player
      if (et.locked && this.playerUnit?.alive) {
        g.lineStyle(1.4, 0xff4a3a, 0.55);
        g.lineBetween(et.x, et.y, this.playerUnit.zone.x, this.playerUnit.zone.y);
      }

      // Turret body
      g.fillStyle(et.flashMs > 0 ? 0xffffff : 0x3f2d34, 1);
      g.fillCircle(et.x, et.y, 17);
      g.lineStyle(2.2, 0xff5a4a, 0.92);
      g.strokeCircle(et.x, et.y, 17);
      g.lineStyle(4, 0xff9a8a, 1);
      g.lineBetween(et.x, et.y, et.x + Math.cos(et.angle) * 23, et.y + Math.sin(et.angle) * 23);
      g.fillStyle(0xff4a3a, 1);
      g.fillCircle(et.x, et.y, 5);
    }
  }

  private redrawCover(): void {
    drawTacticalCover(this.coverGfx, this.coverRecords, this.theme, this.startConfig.era);
    this.coverDirty = false;
  }

  update(_time: number, rawDelta: number): void {
    const dtMs = Math.min(50, Math.max(0, rawDelta));
    const dtSec = dtMs / 1000;

    if (this.ended) {
      this.updateVisualEffects(dtMs, dtSec);
      this.renderEffects();
      return;
    }

    if (this.countdownRemainingMs > 0) {
      this.countdownRemainingMs = Math.max(0, this.countdownRemainingMs - dtMs);
      const step = Math.ceil(this.countdownRemainingMs / 450);
      if (step > 0 && step < this.lastCountdownInt) {
        this.lastCountdownInt = step;
        this.options.sound.playCountdownTick(step);
      }
      this.renderObjectives();
      this.renderUnits();
      this.renderMinimap();
      this.renderCountdownOverlay();

      if (this.countdownRemainingMs <= 0) {
        this.goBannerTimerMs = 520;
        this.options.sound.playCountdownGo();
        this.renderCountdownOverlay();
        this.options.onReady(this.buildHudState());
      }
      return;
    }

    if (this.goBannerTimerMs > 0) {
      this.goBannerTimerMs = Math.max(0, this.goBannerTimerMs - dtMs);
      this.renderCountdownOverlay();
    }

    const player = this.playerUnit;
    if (!player || !player.alive) return;

    if (this.hqHitFlashMs > 0) this.hqHitFlashMs = Math.max(0, this.hqHitFlashMs - dtMs);
    this.syncAimWorldPoint();

    // Regenerate energy barriers
    for (const record of this.coverRecords) {
      if (stepCoverRegen(record.entity, dtMs)) {
        this.coverDirty = true;
      }
    }

    // Movement (slowed by barbed wire!)
    if (this.meleeCooldownMs > 0) this.meleeCooldownMs = Math.max(0, this.meleeCooldownMs - dtMs);
    const move = this.options.input.read();
    const moveLen = Math.hypot(move.x, move.y);
    const wireMult = this.isInBarbedWire(player.zone.x, player.zone.y) ? 0.52 : 1;
    const speed = this.mapConfig.playerSpawn.speed * wireMult;
    if (moveLen > 0) {
      player.body.setVelocity((move.x / moveLen) * speed, (move.y / moveLen) * speed);
    } else {
      player.body.setVelocity(0, 0);
    }

    player.facing = Math.atan2(this.aimWorldY - player.zone.y, this.aimWorldX - player.zone.x);

    const shot = this.weaponController.step(dtMs, player.facing, {
      held: this.fireHeld,
      justPressed: this.fireJustPressed,
      justReleased: this.fireJustReleased,
    });
    this.fireJustPressed = false;
    this.fireJustReleased = false;

    if (shot) {
      this.handlePlayerShot(
        player,
        shot.weapon,
        shot.anglesRad,
        shot.damageMultiplier,
        shot.overclocked,
      );
    }

    if (this.grenadeCooldownMs > 0) {
      this.grenadeCooldownMs = Math.max(0, this.grenadeCooldownMs - dtMs);
    }
    if (this.grenadeRequested) {
      this.grenadeRequested = false;
      this.tryThrowGrenade(player);
    }

    this.updateUnits(dtMs);
    this.updateTurrets(dtMs);
    this.updateProjectiles(dtMs, dtSec);
    this.updateGrenades(dtMs, dtSec);
    this.updateVisualEffects(dtMs, dtSec);
    this.updateModeState(dtMs);

    if (!this.mapConfig.fixedCamera) {
      const lookX = Phaser.Math.Clamp((this.aimWorldX - player.zone.x) * 0.16, -78, 78);
      const lookY = Phaser.Math.Clamp((this.aimWorldY - player.zone.y) * 0.16, -54, 54);
      const lerp = Math.min(1, dtSec * 8);
      this.camTargetX = Phaser.Math.Linear(this.camTargetX, player.zone.x + lookX, lerp);
      this.camTargetY = Phaser.Math.Linear(this.camTargetY, player.zone.y + lookY, lerp);
      this.cameras.main.centerOn(this.camTargetX, this.camTargetY);
    }

    if (this.coverDirty) this.redrawCover();
    this.renderObjectives();
    this.renderUnits();
    this.renderEffects();
    this.renderCrosshair();
    this.renderMinimap();

    if (this.waveBannerTimerMs > 0) {
      this.waveBannerTimerMs = Math.max(0, this.waveBannerTimerMs - dtMs);
      if (this.waveBannerText) {
        this.waveBannerText.setVisible(this.waveBannerTimerMs > 0);
        this.waveBannerText.setText(this.waveBanner);
        this.waveBannerText.setAlpha(Math.min(1, this.waveBannerTimerMs / 450));
      }
    } else if (this.waveBannerText) {
      this.waveBannerText.setVisible(false);
    }

    this.hudEmitTimerMs += dtMs;
    if (this.hudEmitTimerMs >= 65) {
      this.hudEmitTimerMs = 0;
      this.emitHud();
    }
  }

  private handlePlayerShot(
    player: UnitActor,
    weapon: WeaponSpec,
    anglesRad: number[],
    damageMultiplier: number,
    overclocked: boolean,
  ): void {
    const muzzleDist = player.radius + weapon.barrelLength * 0.72;
    const mx = player.zone.x + Math.cos(player.facing) * muzzleDist;
    const my = player.zone.y + Math.sin(player.facing) * muzzleDist;

    this.options.sound.playWeaponFire(weapon.id);
    this.emitNoise(
      player.zone.x,
      player.zone.y,
      getWeaponNoiseRadius(weapon),
      weapon.suppressed ? 0xcfe8c8 : 0xffb36b,
    );
    player.recoilOffset = 1;
    if (weapon.projectileKind === 'bullet' || weapon.projectileKind === 'pellet') {
      const ejectAngle = player.facing + Math.PI / 2 + (Math.random() - 0.5) * 0.45;
      const ejectSpeed = 65 + Math.random() * 55;
      this.shellCasings.push({
        x: player.zone.x + Math.cos(player.facing) * 8,
        y: player.zone.y + Math.sin(player.facing) * 8,
        vx: Math.cos(ejectAngle) * ejectSpeed,
        vy: Math.sin(ejectAngle) * ejectSpeed,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 16,
        lifeMs: 2600,
        maxLifeMs: 2600,
      });
      if (this.shellCasings.length > 45) this.shellCasings.shift();
    }
    this.cameras.main.shake(
      weapon.id === 'bazooka' || weapon.id === 'railgun' || weapon.id === 'sniper' ? 130 : 52,
      Math.min(0.012, weapon.recoilKick * 0.0011),
    );

    this.muzzleFlashes.push({
      x: mx,
      y: my,
      angle: player.facing,
      lifeMs: 65,
      maxLifeMs: 65,
      color: overclocked ? 0xffffff : weapon.color,
      size:
        weapon.id === 'shotgun' || weapon.id === 'bazooka' || weapon.id === 'railgun'
          ? 16
          : weapon.id === 'sniper'
            ? 14
            : 10,
    });

    if (weapon.projectileKind === 'rail') {
      this.fireRailgunBeam(mx, my, anglesRad[0] ?? player.facing, weapon, damageMultiplier);
      this.emitHud();
      return;
    }

    if (weapon.projectileKind === 'arc') {
      this.fireArcCannon(mx, my, anglesRad[0] ?? player.facing, weapon, damageMultiplier);
      this.emitHud();
      return;
    }

    const aimDist = Math.hypot(this.aimWorldX - mx, this.aimWorldY - my);

    for (const angle of anglesRad) {
      const speed = weapon.projectileSpeed;
      const radius =
        weapon.projectileKind === 'flame'
          ? 10
          : weapon.projectileKind === 'rocket' || weapon.projectileKind === 'arc_grenade'
            ? 7
            : weapon.projectileKind === 'homing'
              ? 5.5
              : weapon.projectileKind === 'pellet'
                ? 3
                : overclocked
                  ? 5
                  : 3.5;

      const maxRange =
        weapon.projectileKind === 'arc_grenade'
          ? Phaser.Math.Clamp(aimDist, 140, weapon.range)
          : weapon.range;

      this.projectiles.push({
        team: 'ally',
        kind: weapon.projectileKind,
        x: mx,
        y: my,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        damage: Math.round(weapon.damage * damageMultiplier),
        radius,
        color: overclocked ? 0xffffff : weapon.color,
        distanceTraveled: 0,
        maxRange,
        pierceLeft: weapon.pierceCount,
        hitIds: new Set<number>(),
        coverDamageMultiplier: weapon.coverDamageMultiplier,
        ignoresCover: Boolean(weapon.ignoresCover),
        blastRadius: weapon.blastRadius ?? 0,
        burnDps: weapon.burnDps ?? 0,
        burnDurationMs: weapon.burnDurationMs ?? 0,
        knockback: weapon.knockback,
        trailTimerMs: 0,
        homingTurnRate: weapon.homingTurnRate ?? 0,
        overclocked,
      });
    }

    this.emitHud();
  }

  private fireRailgunBeam(
    startX: number,
    startY: number,
    angle: number,
    weapon: WeaponSpec,
    damageMultiplier: number,
  ): void {
    const endX = startX + Math.cos(angle) * weapon.range;
    const endY = startY + Math.sin(angle) * weapon.range;
    const scaledDamage = Math.round(weapon.damage * damageMultiplier);

    this.beams.push({
      x1: startX,
      y1: startY,
      x2: endX,
      y2: endY,
      color: weapon.color,
      lifeMs: 280,
      maxLifeMs: 280,
      width: 6 + Math.min(1.4, damageMultiplier) * 5,
    });

    const hits: { unit: UnitActor; t: number }[] = [];
    for (const unit of this.units) {
      if (!unit.alive || unit.team !== 'enemy') continue;
      const result = segmentCircleHit(
        startX,
        startY,
        endX,
        endY,
        unit.zone.x,
        unit.zone.y,
        unit.radius + 5,
      );
      if (result.hit) hits.push({ unit, t: result.t });
    }
    hits.sort((a, b) => a.t - b.t);
    for (const { unit } of hits) {
      this.applyUnitDamage(
        unit,
        scaledDamage,
        Math.cos(angle) * weapon.knockback,
        Math.sin(angle) * weapon.knockback,
        true,
      );
      this.spawnSparks(unit.zone.x, unit.zone.y, 0x62f2ff, 8, 220);
    }

    for (const record of this.coverRecords) {
      if (record.entity.destroyed) continue;
      if (segmentIntersectsRect(startX, startY, endX, endY, record.entity)) {
        this.applyCoverDamage(record, scaledDamage, weapon.coverDamageMultiplier);
        this.spawnSparks(record.entity.x, record.entity.y, 0x62f2ff, 5, 160);
      }
    }
  }

  private fireArcCannon(
    startX: number,
    startY: number,
    angle: number,
    weapon: WeaponSpec,
    damageMultiplier: number,
  ): void {
    const endX = startX + Math.cos(angle) * weapon.range;
    const endY = startY + Math.sin(angle) * weapon.range;
    const scaledDamage = Math.round(weapon.damage * damageMultiplier);

    let firstHit: { unit: UnitActor; t: number } | null = null;
    for (const unit of this.units) {
      if (!unit.alive || unit.team !== 'enemy') continue;
      const res = segmentCircleHit(
        startX,
        startY,
        endX,
        endY,
        unit.zone.x,
        unit.zone.y,
        unit.radius + 14,
      );
      if (res.hit && (!firstHit || res.t < firstHit.t)) {
        firstHit = { unit, t: res.t };
      }
    }

    if (!firstHit) {
      this.pushLightningBolt(startX, startY, endX, endY, weapon.color);
      return;
    }

    const origin = firstHit.unit;
    this.pushLightningBolt(startX, startY, origin.zone.x, origin.zone.y, weapon.color);
    this.applyUnitDamage(
      origin,
      scaledDamage,
      Math.cos(angle) * weapon.knockback,
      Math.sin(angle) * weapon.knockback,
      true,
    );
    this.spawnSparks(origin.zone.x, origin.zone.y, weapon.color, 7, 190);

    const candidates = this.units
      .filter((u) => u.alive && u.team === 'enemy')
      .map((u) => ({ id: u.id, x: u.zone.x, y: u.zone.y }));
    const chains = findChainTargets(
      origin.id,
      origin.zone.x,
      origin.zone.y,
      candidates,
      weapon.chainCount ?? 3,
      weapon.chainRange ?? 175,
    );

    let prevX = origin.zone.x;
    let prevY = origin.zone.y;
    for (const target of chains) {
      const unit = this.units.find((u) => u.id === target.id && u.alive);
      if (!unit) continue;
      this.pushLightningBolt(prevX, prevY, unit.zone.x, unit.zone.y, weapon.color);
      this.applyUnitDamage(unit, Math.round(scaledDamage * 0.78), 0, 0, true);
      this.spawnSparks(unit.zone.x, unit.zone.y, weapon.color, 6, 175);
      prevX = unit.zone.x;
      prevY = unit.zone.y;
    }
  }

  private pushLightningBolt(x1: number, y1: number, x2: number, y2: number, color: number): void {
    const segments = 5;
    const points: { x: number; y: number }[] = [{ x: x1, y: y1 }];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    for (let i = 1; i < segments; i += 1) {
      const t = i / segments;
      const jitter = (Math.random() - 0.5) * 20;
      points.push({
        x: x1 + dx * t + nx * jitter,
        y: y1 + dy * t + ny * jitter,
      });
    }
    points.push({ x: x2, y: y2 });
    this.lightningBolts.push({ points, color, lifeMs: 190, maxLifeMs: 190 });
  }

  private tryThrowGrenade(player: UnitActor): void {
    if (this.grenadesLeft <= 0 || this.grenadeCooldownMs > 0) return;
    this.grenadesLeft -= 1;
    this.grenadeCooldownMs = this.throwableSpec.cooldownMs;

    const dx = this.aimWorldX - player.zone.x;
    const dy = this.aimWorldY - player.zone.y;
    const dist = Math.hypot(dx, dy);
    const angle = dist > 4 ? Math.atan2(dy, dx) : player.facing;
    const speedFactor = Phaser.Math.Clamp(dist / 260, 0.45, 1.05);
    const speed = this.throwableSpec.throwSpeed * speedFactor;

    this.grenades.push({
      x: player.zone.x + Math.cos(angle) * 20,
      y: player.zone.y + Math.sin(angle) * 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      fuseMs: this.throwableSpec.fuseMs,
      maxFuseMs: this.throwableSpec.fuseMs,
      radius: 6,
    });

    this.options.sound.playReload();
    this.emitHud();
  }

  private hasLineOfSight(x1: number, y1: number, x2: number, y2: number): boolean {
    return checkLineOfSight(
      this.coverRecords.map((r) => ({
        x: r.entity.x,
        y: r.entity.y,
        width: r.entity.width,
        height: r.entity.height,
        blocksBullets: r.entity.stats.blocksBullets,
        destroyed: r.entity.destroyed,
      })),
      x1,
      y1,
      x2,
      y2,
    );
  }

  private updateTurrets(dtMs: number): void {
    for (const turret of this.turrets) {
      if (turret.flashMs > 0) turret.flashMs = Math.max(0, turret.flashMs - dtMs);
      turret.cooldownMs -= dtMs;

      let bestEnemy: UnitActor | null = null;
      let bestDist = turret.range;
      for (const unit of this.units) {
        if (!unit.alive || unit.team !== 'enemy') continue;
        const d = Math.hypot(unit.zone.x - turret.x, unit.zone.y - turret.y);
        if (d < bestDist && this.hasLineOfSight(turret.x, turret.y, unit.zone.x, unit.zone.y)) {
          bestDist = d;
          bestEnemy = unit;
        }
      }

      if (!bestEnemy) continue;
      turret.angle = Math.atan2(bestEnemy.zone.y - turret.y, bestEnemy.zone.x - turret.x);
      if (turret.cooldownMs <= 0) {
        turret.cooldownMs = 290;
        turret.flashMs = 55;
        const mx = turret.x + Math.cos(turret.angle) * 22;
        const my = turret.y + Math.sin(turret.angle) * 22;
        this.options.sound.playTurretFire();
        this.projectiles.push({
          team: 'ally',
          kind: 'bullet',
          x: mx,
          y: my,
          vx: Math.cos(turret.angle) * 500,
          vy: Math.sin(turret.angle) * 500,
          damage: turret.damage,
          radius: 3,
          color: 0x62f2ff,
          distanceTraveled: 0,
          maxRange: turret.range + 60,
          pierceLeft: 0,
          hitIds: new Set<number>(),
          coverDamageMultiplier: 0.7,
          ignoresCover: false,
          blastRadius: 0,
          burnDps: 0,
          burnDurationMs: 0,
          knockback: 28,
          trailTimerMs: 0,
          homingTurnRate: 0,
          overclocked: false,
        });
      }
    }

    // Update enemy sweeping security turrets (Future maps)
    const player = this.playerUnit;
    for (const et of this.enemyTurrets) {
      if (!et.alive) continue;
      if (et.flashMs > 0) et.flashMs = Math.max(0, et.flashMs - dtMs);
      et.cooldownMs -= dtMs;

      let target: UnitActor | null = null;
      if (player && player.alive) {
        const sees =
          Math.hypot(player.zone.x - et.x, player.zone.y - et.y) <= et.range &&
          this.hasLineOfSight(et.x, et.y, player.zone.x, player.zone.y);
        if (sees) target = player;
      }
      et.locked = Boolean(target);

      if (target) {
        et.angle = Math.atan2(target.zone.y - et.y, target.zone.x - et.x);
        if (et.cooldownMs <= 0) {
          et.cooldownMs = this.difficulty.turretFireIntervalMs ?? 360;
          et.flashMs = 60;
          const mx = et.x + Math.cos(et.angle) * 20;
          const my = et.y + Math.sin(et.angle) * 20;
          this.options.sound.playTurretFire();
          this.projectiles.push({
            team: 'enemy',
            kind: 'bullet',
            x: mx,
            y: my,
            vx: Math.cos(et.angle) * 460,
            vy: Math.sin(et.angle) * 460,
            damage: this.difficulty.turretDamage ?? 11,
            radius: 3.5,
            color: 0xff5a4a,
            distanceTraveled: 0,
            maxRange: et.range + 60,
            pierceLeft: 0,
            hitIds: new Set<number>(),
            coverDamageMultiplier: 0.5,
            ignoresCover: false,
            blastRadius: 0,
            burnDps: 0,
            burnDurationMs: 0,
            knockback: 24,
            trailTimerMs: 0,
            homingTurnRate: 0,
            overclocked: false,
          });
        }
      } else {
        // Gentle radar sweep
        et.angle += et.sweepDir * 0.55 * (dtMs / 1000);
        if (et.angle > et.baseAngle + et.sweepRad) {
          et.angle = et.baseAngle + et.sweepRad;
          et.sweepDir = -1;
        } else if (et.angle < et.baseAngle - et.sweepRad) {
          et.angle = et.baseAngle - et.sweepRad;
          et.sweepDir = 1;
        }
      }
    }
  }

  private updateUnits(dtMs: number): void {
    const aliveAllies: AITargetView[] = [];
    const aliveEnemies: AITargetView[] = [];

    for (const unit of this.units) {
      if (!unit.alive) continue;
      const view = { id: unit.id, x: unit.zone.x, y: unit.zone.y };
      if (unit.team === 'ally') aliveAllies.push(view);
      else aliveEnemies.push(view);
    }

    const enemyTargets: AITargetView[] = [...aliveAllies];
    if (this.mapConfig.hq && this.hqHp > 0) {
      enemyTargets.push({ id: -999, x: this.mapConfig.hq.x, y: this.mapConfig.hq.y });
    }

    const player = this.playerUnit;
    const losFn = (x1: number, y1: number, x2: number, y2: number) =>
      this.hasLineOfSight(x1, y1, x2, y2);

    for (const unit of this.units) {
      if (!unit.alive) continue;

      if (unit.hitFlashMs > 0) unit.hitFlashMs = Math.max(0, unit.hitFlashMs - dtMs);
      if (unit.recoilOffset > 0) {
        unit.recoilOffset = Math.max(0, unit.recoilOffset - dtMs / 145);
      }
      const speedMag = Math.hypot(unit.body.velocity.x, unit.body.velocity.y);
      const targetIntensity = speedMag > 14 ? 1 : 0;
      unit.walkIntensity = Phaser.Math.Linear(
        unit.walkIntensity,
        targetIntensity,
        Math.min(1, dtMs * 0.012),
      );
      if (speedMag > 14) {
        unit.walkPhase += (speedMag * dtMs * 0.088) / 1000;
      }

      if (unit.stunRemainingMs > 0) {
        unit.stunRemainingMs = Math.max(0, unit.stunRemainingMs - dtMs);
        if (!unit.isPlayer) unit.body.setVelocity(0, 0);
        continue;
      }

      if (unit.burnRemainingMs > 0) {
        const tick = stepBurn(unit.burnRemainingMs, unit.burnDps, dtMs);
        unit.burnRemainingMs = tick.remainingMs;
        if (tick.damage > 0) {
          this.applyUnitDamage(unit, tick.damage, 0, 0, unit.team === 'enemy');
        }
        unit.burnEmberTimerMs -= dtMs;
        if (unit.burnEmberTimerMs <= 0 && unit.alive) {
          unit.burnEmberTimerMs = 85;
          this.particles.push({
            x: unit.zone.x + (Math.random() - 0.5) * 14,
            y: unit.zone.y + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.5) * 35,
            vy: -25 - Math.random() * 35,
            size: 3 + Math.random() * 3,
            color: Math.random() > 0.4 ? 0xff7b29 : 0xffd24d,
            lifeMs: 280,
            maxLifeMs: 280,
            drag: 1.5,
          });
        }
        if (!unit.alive) continue;
      }

      if (unit.isPlayer || !player) continue;

      const stats = ROLE_STATS[unit.role];
      const wireSlow = this.isInBarbedWire(unit.zone.x, unit.zone.y) ? 0.52 : 1;
      const speedMult = unit.team === 'enemy' ? this.difficulty.enemySpeedMult : 1;

      // Enemy awareness & patrol/investigate loop (stealth & assault modes)
      if (
        unit.team === 'enemy' &&
        (this.startConfig.mode === 'stealth' || this.startConfig.mode === 'assault')
      ) {
        const detectRange = Math.round(
          getRoleDetectRange(stats.preferredRange) * this.difficulty.enemyDetectMult,
        );
        const memoryDurationMs = Math.round(
          DEFAULT_AWARENESS_CONFIG.memoryDurationMs * this.difficulty.enemyDetectMult,
        );
        const investigateDurationMs = Math.round(
          DEFAULT_AWARENESS_CONFIG.investigateDurationMs * this.difficulty.enemyDetectMult,
        );
        let visibleTarget: AITargetView | null = null;
        let visibleDist = Number.POSITIVE_INFINITY;
        for (const t of enemyTargets) {
          const d = Math.hypot(t.x - unit.zone.x, t.y - unit.zone.y);
          if (d < visibleDist && losFn(unit.zone.x, unit.zone.y, t.x, t.y)) {
            visibleDist = d;
            visibleTarget = t;
          }
        }

        const prevState = unit.awareness.state;
        const nextAwareness = stepUnitAwareness(
          unit.awareness,
          unit.zone.x,
          unit.zone.y,
          visibleTarget,
          Boolean(visibleTarget),
          dtMs,
          { detectRange, memoryDurationMs, investigateDurationMs },
        );
        unit.awareness = nextAwareness;
        if (prevState !== 'alert' && nextAwareness.state === 'alert') {
          this.alertCount += 1;
          this.options.sound.playAlert();
          if (visibleTarget) {
            unit.facing = Math.atan2(visibleTarget.y - unit.zone.y, visibleTarget.x - unit.zone.x);
          }
          const reactionMs = Math.max(120, Math.round(250 / this.difficulty.enemyFireRateMult));
          unit.fireCooldownMs = Math.max(unit.fireCooldownMs, reactionMs);
        }

        if (unit.awareness.state === 'suspicious') {
          const dx = unit.awareness.investigateX - unit.zone.x;
          const dy = unit.awareness.investigateY - unit.zone.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 28) {
            unit.facing = Math.atan2(dy, dx);
            unit.body.setVelocity(
              (dx / dist) * stats.speed * speedMult * 0.6 * wireSlow,
              (dy / dist) * stats.speed * speedMult * 0.6 * wireSlow,
            );
          } else {
            unit.body.setVelocity(0, 0);
            unit.facing += Math.sin(this.time.now * 0.004 + unit.id) * 0.03;
          }
          continue;
        }

        if (unit.awareness.state === 'unaware') {
          const pts = unit.awareness.patrolPoints;
          if (pts.length > 0) {
            const targetPt = pts[unit.awareness.patrolIndex % pts.length]!;
            const dx = targetPt.x - unit.zone.x;
            const dy = targetPt.y - unit.zone.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 18) {
              unit.body.setVelocity(0, 0);
              unit.awareness.patrolWaitMs += dtMs;
              if (unit.awareness.patrolWaitMs >= 1600) {
                unit.awareness.patrolWaitMs = 0;
                unit.awareness.patrolIndex = (unit.awareness.patrolIndex + 1) % pts.length;
              }
            } else {
              unit.facing = Math.atan2(dy, dx);
              unit.body.setVelocity(
                (dx / dist) * stats.speed * speedMult * 0.45 * wireSlow,
                (dy / dist) * stats.speed * speedMult * 0.45 * wireSlow,
              );
            }
          } else {
            unit.body.setVelocity(0, 0);
          }
          continue;
        }

        const hasActiveVisual = Boolean(visibleTarget && visibleDist <= detectRange);
        if (this.startConfig.mode === 'stealth' && !hasActiveVisual) {
          const dx = unit.awareness.investigateX - unit.zone.x;
          const dy = unit.awareness.investigateY - unit.zone.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 28) {
            unit.facing = Math.atan2(dy, dx);
            unit.body.setVelocity(
              (dx / dist) * stats.speed * speedMult * 0.85 * wireSlow,
              (dy / dist) * stats.speed * speedMult * 0.85 * wireSlow,
            );
          } else {
            unit.body.setVelocity(0, 0);
            unit.facing += Math.sin(this.time.now * 0.005 + unit.id) * 0.04;
          }
          continue;
        }
      }

      let decision = computeUnitDecision(
        {
          id: unit.id,
          team: unit.team,
          role: unit.role,
          x: unit.zone.x,
          y: unit.zone.y,
          radius: unit.radius,
          facing: unit.facing,
          holdX: unit.holdX,
          holdY: unit.holdY,
        },
        {
          player: { x: player.zone.x, y: player.zone.y },
          order: this.squadOrder,
          enemies: unit.team === 'ally' ? aliveEnemies : enemyTargets,
          allies: unit.team === 'ally' ? aliveAllies : aliveEnemies,
          hasLineOfSight: losFn,
        },
      );

      // In Domination mode, steer idle/non-holding units toward uncaptured points.
      if (this.dominationState && (unit.team === 'enemy' || this.squadOrder === 'charge')) {
        const targetOwner: PointOwner = unit.team === 'ally' ? 'ally' : 'enemy';
        const pt = this.dominationState.points
          .filter((p) => p.owner !== targetOwner)
          .sort(
            (a, b) =>
              Math.hypot(a.x - unit.zone.x, a.y - unit.zone.y) -
              Math.hypot(b.x - unit.zone.x, b.y - unit.zone.y),
          )[0];
        if (pt && !decision.shouldFire) {
          const dx = pt.x - unit.zone.x;
          const dy = pt.y - unit.zone.y;
          const d = Math.hypot(dx, dy);
          if (d > 38) {
            decision = { ...decision, moveX: dx / d, moveY: dy / d };
          }
        }
      }

      unit.facing = decision.aimAngle;
      unit.body.setVelocity(
        decision.moveX * stats.speed * speedMult * wireSlow,
        decision.moveY * stats.speed * speedMult * wireSlow,
      );

      unit.fireCooldownMs -= dtMs;
      if (decision.shouldFire && unit.fireCooldownMs <= 0) {
        unit.recoilOffset = 0.85;
        const fireRateMult = unit.team === 'enemy' ? this.difficulty.enemyFireRateMult : 1;
        const dmgMult = unit.team === 'enemy' ? this.difficulty.enemyDamageMult : 1;
        unit.fireCooldownMs = (stats.fireIntervalMs / fireRateMult) * (0.88 + Math.random() * 0.24);
        const jitter = ((Math.random() - 0.5) * stats.spreadDeg * Math.PI) / 180;
        const angle = unit.facing + jitter;
        const mx = unit.zone.x + Math.cos(angle) * (unit.radius + 14);
        const my = unit.zone.y + Math.sin(angle) * (unit.radius + 14);

        this.projectiles.push({
          team: unit.team,
          kind: unit.role === 'heavy' ? 'rocket' : 'bullet',
          x: mx,
          y: my,
          vx: Math.cos(angle) * stats.bulletSpeed,
          vy: Math.sin(angle) * stats.bulletSpeed,
          damage: Math.round(stats.damage * dmgMult),
          radius: unit.role === 'heavy' ? 6 : 3,
          color: unit.team === 'ally' ? 0xffe08a : unit.role === 'heavy' ? 0xff5a45 : 0xff9a8a,
          distanceTraveled: 0,
          maxRange: stats.preferredRange + 260,
          pierceLeft: 0,
          hitIds: new Set<number>(),
          coverDamageMultiplier: unit.role === 'heavy' ? 2.2 : 0.75,
          ignoresCover: false,
          blastRadius: stats.blastRadius ?? 0,
          burnDps: 0,
          burnDurationMs: 0,
          knockback: unit.role === 'heavy' ? 180 : 30,
          trailTimerMs: 0,
          homingTurnRate: 0,
          overclocked: false,
        });

        this.muzzleFlashes.push({
          x: mx,
          y: my,
          angle,
          lifeMs: 48,
          maxLifeMs: 48,
          color: unit.team === 'ally' ? 0xffdf91 : 0xff9e7d,
          size: unit.role === 'heavy' ? 13 : 8,
        });
      }
    }
  }

  private updateProjectiles(dtMs: number, dtSec: number): void {
    const { width, height } = this.mapConfig;

    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i]!;

      // Homing missile steering
      if (p.kind === 'homing' && p.homingTurnRate > 0) {
        let bestEnemy: UnitActor | null = null;
        let bestDist = 620;
        for (const u of this.units) {
          if (!u.alive || u.team === p.team) continue;
          const d = Math.hypot(u.zone.x - p.x, u.zone.y - p.y);
          if (d < bestDist) {
            bestDist = d;
            bestEnemy = u;
          }
        }
        if (bestEnemy) {
          const speed = Math.hypot(p.vx, p.vy);
          const curAngle = Math.atan2(p.vy, p.vx);
          const nextAngle = steerHomingAngle(
            curAngle,
            p.x,
            p.y,
            bestEnemy.zone.x,
            bestEnemy.zone.y,
            p.homingTurnRate * dtSec,
          );
          p.vx = Math.cos(nextAngle) * speed;
          p.vy = Math.sin(nextAngle) * speed;
        }
      }

      const prevX = p.x;
      const prevY = p.y;
      p.x += p.vx * dtSec;
      p.y += p.vy * dtSec;
      p.distanceTraveled += Math.hypot(p.vx * dtSec, p.vy * dtSec);

      if (p.kind === 'rocket' || p.kind === 'homing') {
        p.trailTimerMs -= dtMs;
        if (p.trailTimerMs <= 0) {
          p.trailTimerMs = 28;
          this.particles.push({
            x: p.x,
            y: p.y,
            vx: (Math.random() - 0.5) * 24,
            vy: (Math.random() - 0.5) * 24,
            size: p.kind === 'homing' ? 3.5 : 4 + Math.random() * 4,
            color: p.kind === 'homing' ? 0xff92f8 : Math.random() > 0.4 ? 0xb5b8a8 : 0xff9a44,
            lifeMs: 240,
            maxLifeMs: 240,
            drag: 2.2,
          });
        }
      }

      if (p.x < 0 || p.x > width || p.y < 0 || p.y > height || p.distanceTraveled >= p.maxRange) {
        if (p.blastRadius > 0) {
          this.triggerExplosion(
            p.x,
            p.y,
            p.blastRadius,
            p.damage,
            p.coverDamageMultiplier,
            p.knockback,
            p.team === 'ally',
          );
        }
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.team === 'enemy' && this.mapConfig.hq && this.hqHp > 0) {
        if (segmentIntersectsRect(prevX, prevY, p.x, p.y, this.mapConfig.hq)) {
          this.applyHqDamage(p.damage);
          if (p.blastRadius > 0) {
            this.triggerExplosion(
              p.x,
              p.y,
              p.blastRadius,
              p.damage,
              p.coverDamageMultiplier,
              p.knockback,
              false,
            );
          } else {
            this.spawnSparks(p.x, p.y, 0xffd262, 4, 130);
          }
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      let consumed = false;
      for (const record of this.coverRecords) {
        const c = record.entity;
        if (c.destroyed) continue;
        // Arc grenades fly over low cover (sandbags/crates) and only stop on solid walls.
        if (p.kind === 'arc_grenade' && c.kind !== 'wall') continue;
        const blocks = p.kind === 'flame' ? c.stats.blocksFlame : c.stats.blocksBullets;
        if (!blocks) continue;

        if (segmentIntersectsRect(prevX, prevY, p.x, p.y, c)) {
          if (p.blastRadius > 0) {
            this.triggerExplosion(
              p.x,
              p.y,
              p.blastRadius,
              p.damage,
              p.coverDamageMultiplier,
              p.knockback,
              p.team === 'ally',
            );
            consumed = true;
            break;
          }
          if (!p.ignoresCover) {
            this.applyCoverDamage(record, p.damage, p.coverDamageMultiplier);
            this.options.sound.playHit(true);
            this.spawnSparks(
              p.x,
              p.y,
              c.kind === 'energy_barrier' ? 0x62f2ff : c.kind === 'crate' ? 0xb08452 : 0xd4c69c,
              3,
              120,
            );
            consumed = true;
            break;
          }
        }
      }

      if (consumed) {
        this.projectiles.splice(i, 1);
        continue;
      }

      const speed = Math.hypot(p.vx, p.vy) || 1;
      if (p.team === 'ally') {
        let hitTurret = false;
        for (const et of this.enemyTurrets) {
          if (!et.alive) continue;
          const thit = segmentCircleHit(prevX, prevY, p.x, p.y, et.x, et.y, 18 + p.radius);
          if (!thit.hit) continue;
          et.hp -= p.damage;
          et.flashMs = 80;
          this.spawnSparks(et.x, et.y, 0x62f2ff, 5, 160);
          this.options.sound.playHit(true);
          if (et.hp <= 0) {
            et.alive = false;
            this.kills += 1;
            this.score += 180;
            this.spawnSparks(et.x, et.y, 0xff9a33, 18, 250);
          }
          hitTurret = true;
          break;
        }
        if (hitTurret) {
          this.projectiles.splice(i, 1);
          continue;
        }
      }
      for (const unit of this.units) {
        if (!unit.alive || unit.team === p.team || p.hitIds.has(unit.id)) continue;
        const hit = segmentCircleHit(
          prevX,
          prevY,
          p.x,
          p.y,
          unit.zone.x,
          unit.zone.y,
          unit.radius + p.radius,
        );
        if (!hit.hit) continue;

        p.hitIds.add(unit.id);

        if (p.blastRadius > 0) {
          this.triggerExplosion(
            p.x,
            p.y,
            p.blastRadius,
            p.damage,
            p.coverDamageMultiplier,
            p.knockback,
            p.team === 'ally',
          );
          consumed = true;
          break;
        }

        const nx = p.vx / speed;
        const ny = p.vy / speed;
        this.applyUnitDamage(unit, p.damage, nx * p.knockback, ny * p.knockback, p.team === 'ally');
        if (p.burnDps > 0 && p.burnDurationMs > 0) {
          unit.burnDps = Math.max(unit.burnDps, p.burnDps);
          unit.burnRemainingMs = Math.max(unit.burnRemainingMs, p.burnDurationMs);
        }
        this.spawnSparks(
          unit.zone.x,
          unit.zone.y,
          p.overclocked ? 0x62f2ff : unit.team === 'enemy' ? 0xff9b7a : 0xffd67a,
          4,
          150,
        );

        if (p.pierceLeft > 0) {
          p.pierceLeft -= 1;
        } else {
          consumed = true;
          break;
        }
      }

      if (consumed) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateGrenades(dtMs: number, dtSec: number): void {
    const { width, height } = this.mapConfig;

    for (let i = this.grenades.length - 1; i >= 0; i -= 1) {
      const g = this.grenades[i]!;
      const prevX = g.x;
      const prevY = g.y;
      const dragFactor = Math.max(0, 1 - this.throwableSpec.drag * dtSec);
      g.vx *= dragFactor;
      g.vy *= dragFactor;
      g.x += g.vx * dtSec;
      g.y += g.vy * dtSec;
      g.fuseMs -= dtMs;

      if (g.x < g.radius) {
        g.x = g.radius;
        g.vx = Math.abs(g.vx) * 0.55;
        this.options.sound.playGrenadeBounce();
      } else if (g.x > width - g.radius) {
        g.x = width - g.radius;
        g.vx = -Math.abs(g.vx) * 0.55;
        this.options.sound.playGrenadeBounce();
      }
      if (g.y < g.radius) {
        g.y = g.radius;
        g.vy = Math.abs(g.vy) * 0.55;
        this.options.sound.playGrenadeBounce();
      } else if (g.y > height - g.radius) {
        g.y = height - g.radius;
        g.vy = -Math.abs(g.vy) * 0.55;
        this.options.sound.playGrenadeBounce();
      }

      for (const record of this.coverRecords) {
        const c = record.entity;
        if (c.destroyed) continue;
        if (segmentIntersectsRect(prevX, prevY, g.x, g.y, c)) {
          const dx = Math.abs(prevX - c.x) / (c.width / 2);
          const dy = Math.abs(prevY - c.y) / (c.height / 2);
          if (dx > dy) g.vx *= -0.5;
          else g.vy *= -0.5;
          g.x = prevX;
          g.y = prevY;
          this.options.sound.playGrenadeBounce();
          break;
        }
      }

      if (g.fuseMs <= 0) {
        this.detonateThrowable(g.x, g.y);
        this.grenades.splice(i, 1);
      }
    }
  }

  private detonateThrowable(x: number, y: number): void {
    const spec = this.throwableSpec;
    if (spec.emp) {
      this.options.sound.playEmp();
      this.cameras.main.shake(150, 0.009);
      this.explosions.push({
        x,
        y,
        radius: spec.blastRadius,
        lifeMs: 420,
        maxLifeMs: 420,
        color: 0x62f2ff,
        ringOnly: true,
      });
      this.spawnSparks(x, y, 0x62f2ff, 22, 270);

      for (const record of this.coverRecords) {
        const dist = Math.hypot(record.entity.x - x, record.entity.y - y);
        if (dist <= spec.blastRadius && applyEmpToCover(record.entity)) {
          this.removeCoverBody(record);
          this.spawnSparks(record.entity.x, record.entity.y, 0x92f7ff, 12, 200);
        }
      }
      for (const et of this.enemyTurrets) {
        if (!et.alive) continue;
        if (Math.hypot(et.x - x, et.y - y) <= spec.blastRadius) {
          et.alive = false;
          et.hp = 0;
          this.spawnSparks(et.x, et.y, 0x62f2ff, 16, 230);
        }
      }
      for (const unit of this.units) {
        if (!unit.alive || unit.team !== 'enemy') continue;
        const dist = Math.hypot(unit.zone.x - x, unit.zone.y - y);
        if (dist <= spec.blastRadius) {
          unit.stunRemainingMs = Math.max(unit.stunRemainingMs, spec.stunMs);
          this.applyUnitDamage(unit, spec.maxDamage, 0, 0, true);
        }
      }
      return;
    }

    if (spec.stunMs > 0) {
      this.options.sound.playFlashbang();
      this.cameras.main.shake(110, 0.007);
      this.explosions.push({
        x,
        y,
        radius: spec.blastRadius,
        lifeMs: 380,
        maxLifeMs: 380,
        color: 0xfff8c8,
        ringOnly: true,
      });
      this.spawnSparks(x, y, 0xffffff, 18, 250);
      for (const unit of this.units) {
        if (!unit.alive || unit.team !== 'enemy') continue;
        const dist = Math.hypot(unit.zone.x - x, unit.zone.y - y);
        if (dist <= spec.blastRadius) {
          unit.stunRemainingMs = Math.max(unit.stunRemainingMs, spec.stunMs);
          this.applyUnitDamage(unit, spec.maxDamage, 0, 0, true);
        }
      }
      return;
    }

    this.triggerExplosion(
      x,
      y,
      spec.blastRadius,
      spec.maxDamage,
      spec.coverDamageMultiplier,
      spec.knockback,
      true,
    );
  }

  private triggerExplosion(
    x: number,
    y: number,
    radius: number,
    maxDamage: number,
    coverMultiplier: number,
    knockback: number,
    fromPlayerOrAlly: boolean,
  ): void {
    this.options.sound.playExplosion(radius / 120);
    this.emitNoise(x, y, 720, 0xff8a30);
    this.cameras.main.shake(180, Math.min(0.018, (radius / 120) * 0.011));

    this.decalGfx.fillStyle(0x161411, 0.55);
    this.decalGfx.fillCircle(x, y, radius * 0.52);
    this.decalGfx.fillStyle(0x0c0b09, 0.65);
    this.decalGfx.fillCircle(x, y, radius * 0.28);

    this.explosions.push({
      x,
      y,
      radius,
      lifeMs: 360,
      maxLifeMs: 360,
      color: this.startConfig.era === 'future' ? 0x62f2ff : 0xff8a30,
    });
    this.spawnSparks(x, y, 0xffc14d, 18, 280);
    this.spawnSparks(x, y, 0x3b352e, 10, 190);

    for (const unit of this.units) {
      if (!unit.alive) continue;
      const dist = Math.hypot(unit.zone.x - x, unit.zone.y - y);
      if (dist > radius) continue;
      let dmg = computeExplosionFalloff(dist, radius, maxDamage);
      if (fromPlayerOrAlly && unit.team === 'ally') {
        dmg = Math.round(dmg * (unit.isPlayer ? 0.22 : 0.15));
      }
      const nx = dist > 0.1 ? (unit.zone.x - x) / dist : 1;
      const ny = dist > 0.1 ? (unit.zone.y - y) / dist : 0;
      const falloff = 1 - 0.6 * (dist / radius);
      this.applyUnitDamage(
        unit,
        dmg,
        nx * knockback * falloff,
        ny * knockback * falloff,
        fromPlayerOrAlly,
      );
    }

    if (!fromPlayerOrAlly && this.mapConfig.hq && this.hqHp > 0) {
      const dist = Math.hypot(this.mapConfig.hq.x - x, this.mapConfig.hq.y - y);
      if (dist <= radius + 48) {
        this.applyHqDamage(computeExplosionFalloff(dist, radius + 48, maxDamage));
      }
    }

    const pendingBarrels: CoverEntity[] = [];
    for (const record of this.coverRecords) {
      if (record.entity.destroyed) continue;
      const dist = Math.hypot(record.entity.x - x, record.entity.y - y);
      if (dist > radius + Math.max(record.entity.width, record.entity.height) * 0.4) continue;
      const dmg = computeExplosionFalloff(dist, radius + 24, maxDamage);
      if (dmg > 0) {
        const result = damageCover(record.entity, dmg, coverMultiplier);
        if (result.appliedDamage > 0) this.coverDirty = true;
        if (result.destroyed) {
          this.removeCoverBody(record);
          this.spawnSparks(record.entity.x, record.entity.y, 0x8f7349, 10, 180);
          if (result.triggeredExplosion) {
            pendingBarrels.push(record.entity);
          }
        }
      }
    }

    for (const barrel of pendingBarrels) {
      this.time.delayedCall(90, () => {
        if (!this.scene.isActive() || this.ended) return;
        this.triggerExplosion(
          barrel.x,
          barrel.y,
          barrel.stats.blastRadius,
          barrel.stats.blastDamage,
          2.6,
          260,
          true,
        );
      });
    }
  }

  private applyHqDamage(damage: number): void {
    if (this.ended || this.hqHp <= 0 || damage <= 0) return;
    this.hqHp = Math.max(0, this.hqHp - damage);
    this.hqHitFlashMs = 110;
    this.options.sound.playHit(true);
    if (this.hqHp <= 0) {
      if (this.hqZone) {
        this.spawnSparks(this.hqZone.x, this.hqZone.y, 0xff9a33, 24, 280);
      }
      this.finishBattle(false);
    }
  }

  private applyCoverDamage(record: CoverRecord, rawDamage: number, multiplier: number): void {
    const result = damageCover(record.entity, rawDamage, multiplier);
    if (result.appliedDamage > 0) this.coverDirty = true;
    if (!result.destroyed) return;

    this.removeCoverBody(record);
    this.spawnSparks(record.entity.x, record.entity.y, 0x9a7a4f, 10, 175);
    if (result.triggeredExplosion) {
      this.triggerExplosion(
        record.entity.x,
        record.entity.y,
        record.entity.stats.blastRadius,
        record.entity.stats.blastDamage,
        2.6,
        260,
        true,
      );
    }
  }

  private removeCoverBody(record: CoverRecord): void {
    this.coverGroup.remove(record.zone, true, true);
    this.coverDirty = true;
  }

  private applyUnitDamage(
    unit: UnitActor,
    damage: number,
    kbX: number,
    kbY: number,
    fromPlayerOrAlly: boolean,
  ): void {
    if (!unit.alive || damage <= 0) return;

    let finalDamage = damage;
    let isAmbush = false;
    if (unit.team === 'enemy' && fromPlayerOrAlly) {
      const stealth = computeStealthDamage(damage, unit.awareness.state);
      finalDamage = stealth.damage;
      isAmbush = stealth.isAmbush;
      if (unit.awareness.state !== 'alert') {
        unit.awareness = {
          ...unit.awareness,
          state: 'alert',
          suspicion: 1,
          investigateX: this.playerUnit?.zone.x ?? unit.zone.x,
          investigateY: this.playerUnit?.zone.y ?? unit.zone.y,
          investigateTimerMs: 6500,
        };
      }
    }

    unit.hp -= finalDamage;
    unit.hitFlashMs = 95;
    if (isAmbush) {
      this.options.sound.playAmbush();
      this.spawnSparks(unit.zone.x, unit.zone.y, 0xffe885, 8, 220);
    }

    if (kbX !== 0 || kbY !== 0) {
      unit.zone.x = Phaser.Math.Clamp(
        unit.zone.x + kbX * 0.045,
        unit.radius,
        this.mapConfig.width - unit.radius,
      );
      unit.zone.y = Phaser.Math.Clamp(
        unit.zone.y + kbY * 0.045,
        unit.radius,
        this.mapConfig.height - unit.radius,
      );
    }

    if (fromPlayerOrAlly && unit.team === 'enemy') {
      this.options.sound.playHit(false);
    }

    if (unit.hp <= 0) {
      unit.hp = 0;
      unit.alive = false;
      this.unitGroup.remove(unit.zone, true, true);
      this.spawnSparks(
        unit.zone.x,
        unit.zone.y,
        unit.team === 'enemy' ? 0xb3382c : 0x5c7c92,
        12,
        190,
      );
      this.decalGfx.fillStyle(unit.team === 'enemy' ? 0x5a1d19 : 0x26323a, 0.35);
      this.decalGfx.fillCircle(unit.zone.x, unit.zone.y, 12);

      if (unit.team === 'enemy') {
        this.kills += 1;
        this.score += unit.hvt
          ? 500
          : unit.role === 'heavy'
            ? 300
            : unit.role === 'sniper'
              ? 160
              : 120;
        if (this.startConfig.mode === 'defense') {
          this.economy = {
            ...this.economy,
            gold: this.economy.gold + getKillGold(unit.role),
          };
        }
        this.emitHud();
      } else if (unit.isPlayer) {
        this.finishBattle(false);
      }
    }
  }

  private updateModeState(dtMs: number): void {
    if (this.startConfig.mode === 'stealth') {
      const hvtLeft = this.countAliveHvts();
      if (hvtLeft === 0) {
        if (this.alertCount === 0) this.score += 600; // Ghost bonus!
        this.finishBattle(true);
      }
      return;
    }

    if (this.dominationState) {
      const occupancy = this.dominationState.points.map((pt) => {
        let allies = 0;
        let enemies = 0;
        for (const u of this.units) {
          if (!u.alive) continue;
          if (Math.hypot(u.zone.x - pt.x, u.zone.y - pt.y) <= pt.radius) {
            if (u.team === 'ally') allies += 1;
            else enemies += 1;
          }
        }
        return { allies, enemies };
      });
      const step = stepDominationState(this.dominationState, occupancy, dtMs);
      this.dominationState = step.next;

      // Reinforce both sides continuously
      this.allyReinforceTimerMs -= dtMs;
      if (this.allyReinforceTimerMs <= 0) {
        this.allyReinforceTimerMs = 7000;
        if (this.countAlive('ally') < 5) {
          const pts = this.mapConfig.allyReinforcePoints;
          const sp =
            pts && pts.length > 0
              ? pts[Math.floor(Math.random() * pts.length)]!
              : {
                  x: 150,
                  y: 80 + Math.random() * Math.max(120, this.mapConfig.height - 160),
                };
          this.spawnUnit('ally', Math.random() > 0.5 ? 'assault' : 'rifleman', sp.x, sp.y, false);
        }
      }
      this.enemyReinforceTimerMs -= dtMs;
      if (this.enemyReinforceTimerMs <= 0) {
        this.enemyReinforceTimerMs = 6500;
        if (this.countAlive('enemy') < 6) {
          const pts = this.mapConfig.enemyReinforcePoints;
          const sp =
            pts && pts.length > 0
              ? pts[Math.floor(Math.random() * pts.length)]!
              : {
                  x: this.mapConfig.width - 140,
                  y: 80 + Math.random() * Math.max(120, this.mapConfig.height - 160),
                };
          const r = Math.random();
          const role: UnitRole = r > 0.85 ? 'heavy' : r > 0.65 ? 'sniper' : 'assault';
          this.spawnUnit('enemy', role, sp.x, sp.y, false);
        }
      }

      if (step.winner === 'ally') {
        this.score += 400;
        this.finishBattle(true);
      } else if (step.winner === 'enemy') {
        this.finishBattle(false);
      }
      return;
    }

    const enemiesLeft = this.countAlive('enemy');
    const totalWaves = this.mapConfig.waves.length;

    if (enemiesLeft > 0) return;

    if (this.waveIndex + 1 < totalWaves) {
      if (this.waveTransitionTimerMs <= 0) {
        this.waveTransitionTimerMs = 1600;
        if (this.startConfig.mode === 'defense') {
          this.economy = {
            ...this.economy,
            gold: this.economy.gold + WAVE_CLEAR_BONUS_GOLD,
          };
          this.waveBanner = `WAVE ${this.waveIndex + 1} 방어 성공! +${WAVE_CLEAR_BONUS_GOLD} 골드`;
        } else {
          this.waveBanner = `WAVE ${this.waveIndex + 1} 클리어, 적 증원 접근 중!`;
        }
        this.waveBannerTimerMs = 1600;
        this.options.onAnnounce(this.waveBanner);
        this.emitHud();
      } else {
        this.waveTransitionTimerMs -= dtMs;
        if (this.waveTransitionTimerMs <= 0) {
          this.waveIndex += 1;
          this.spawnWave(this.waveIndex);
          this.grenadesLeft = Math.min(this.throwableSpec.maxCount, this.grenadesLeft + 1);
          if (this.playerUnit && this.playerUnit.alive) {
            this.playerUnit.hp = Math.min(this.playerUnit.maxHp, this.playerUnit.hp + 25);
          }
          this.waveBanner = `WAVE ${this.waveIndex + 1} / ${totalWaves}: 교전 개시`;
          this.waveBannerTimerMs = 2400;
          this.options.onAnnounce(`웨이브 ${this.waveIndex + 1} 시작.`);
          this.emitHud();
        }
      }
      return;
    }

    if (this.startConfig.mode === 'defense') {
      this.finishBattle(true);
      return;
    }

    const cz = this.mapConfig.captureZone;
    if (!cz) {
      this.finishBattle(true);
      return;
    }

    if (!this.captureActive) {
      this.captureActive = true;
      this.waveBanner = '적 전멸! 동쪽 지휘 거점을 점령하세요';
      this.waveBannerTimerMs = 3600;
      this.options.onAnnounce('적 전멸! 동쪽 지휘 거점으로 이동해 점령하세요.');
      this.emitHud();
    }

    let alliesInside = 0;
    let enemiesInside = 0;
    for (const unit of this.units) {
      if (!unit.alive) continue;
      if (Math.hypot(unit.zone.x - cz.x, unit.zone.y - cz.y) <= cz.radius) {
        if (unit.team === 'ally') alliesInside += 1;
        else enemiesInside += 1;
      }
    }

    const res = stepCaptureZone(this.captureProgress, alliesInside, enemiesInside, dtMs);
    this.captureProgress = res.progress;
    this.captureContested = res.contested;
    if (res.captured) {
      this.score += 300;
      this.finishBattle(true);
    }
  }

  private finishBattle(victory: boolean): void {
    if (this.ended) return;
    this.ended = true;
    this.fireHeld = false;
    for (const unit of this.units) {
      if (unit.alive) unit.body.setVelocity(0, 0);
    }
    if (victory) {
      this.score += this.countAlive('ally') * 150;
      if (this.startConfig.mode === 'defense') {
        this.score += Math.round(this.hqHp);
      }
      this.options.sound.playVictory();
      this.options.onVictory(this.buildHudState());
    } else {
      this.options.sound.playDefeat();
      this.options.onDefeat(this.buildHudState());
    }
  }

  private updateVisualEffects(dtMs: number, dtSec: number): void {
    for (let i = this.beams.length - 1; i >= 0; i -= 1) {
      const b = this.beams[i]!;
      b.lifeMs -= dtMs;
      if (b.lifeMs <= 0) this.beams.splice(i, 1);
    }
    for (let i = this.lightningBolts.length - 1; i >= 0; i -= 1) {
      const l = this.lightningBolts[i]!;
      l.lifeMs -= dtMs;
      if (l.lifeMs <= 0) this.lightningBolts.splice(i, 1);
    }
    for (let i = this.explosions.length - 1; i >= 0; i -= 1) {
      const e = this.explosions[i]!;
      e.lifeMs -= dtMs;
      if (e.lifeMs <= 0) this.explosions.splice(i, 1);
    }
    for (let i = this.muzzleFlashes.length - 1; i >= 0; i -= 1) {
      const m = this.muzzleFlashes[i]!;
      m.lifeMs -= dtMs;
      if (m.lifeMs <= 0) this.muzzleFlashes.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i]!;
      p.lifeMs -= dtMs;
      if (p.lifeMs <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      const drag = Math.max(0, 1 - p.drag * dtSec);
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dtSec;
      p.y += p.vy * dtSec;
    }
    for (let i = this.shellCasings.length - 1; i >= 0; i -= 1) {
      const s = this.shellCasings[i]!;
      s.lifeMs -= dtMs;
      if (s.lifeMs <= 0) {
        this.shellCasings.splice(i, 1);
        continue;
      }
      const drag = Math.max(0, 1 - 6.5 * dtSec);
      s.vx *= drag;
      s.vy *= drag;
      s.spin *= drag;
      s.x += s.vx * dtSec;
      s.y += s.vy * dtSec;
      s.angle += s.spin * dtSec;
    }
    for (let i = this.noiseRings.length - 1; i >= 0; i -= 1) {
      const r = this.noiseRings[i]!;
      r.lifeMs -= dtMs;
      if (r.lifeMs <= 0) this.noiseRings.splice(i, 1);
    }
    for (let i = this.meleeSlashes.length - 1; i >= 0; i -= 1) {
      const m = this.meleeSlashes[i]!;
      m.lifeMs -= dtMs;
      if (m.lifeMs <= 0) this.meleeSlashes.splice(i, 1);
    }
  }

  private spawnSparks(x: number, y: number, color: number, count: number, maxSpeed: number): void {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.25 + Math.random() * 0.75) * maxSpeed;
      const life = 180 + Math.random() * 220;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.2 + Math.random() * 3.2,
        color,
        lifeMs: life,
        maxLifeMs: life,
        drag: 3.2,
      });
    }
  }

  private renderUnits(): void {
    const g = this.unitsGfx;
    g.clear();

    const activeSlot = this.weaponController.getActiveState();
    const activeWeapon = activeSlot.weapon;
    const chargeRatio = activeWeapon.chargeMs ? activeSlot.chargeMs / activeWeapon.chargeMs : 0;
    const timeMs = this.time.now;

    for (const unit of this.units) {
      if (!unit.alive) continue;
      drawTacticalSoldier(g, {
        x: unit.zone.x,
        y: unit.zone.y,
        radius: unit.radius,
        facing: unit.facing,
        team: unit.team,
        role: unit.role,
        isPlayer: unit.isPlayer,
        era: this.startConfig.era,
        theater: this.mapConfig.theater,
        hvt: unit.hvt,
        weaponId: unit.isPlayer ? activeWeapon.id : unit.weaponId,
        walkPhase: unit.walkPhase,
        walkIntensity: unit.walkIntensity,
        recoilOffset: unit.recoilOffset,
        isReloading: unit.isPlayer && activeSlot.reloadingMs > 0,
        chargeRatio: unit.isPlayer ? chargeRatio : 0,
        hitFlash: unit.hitFlashMs > 0,
        burning: unit.burnRemainingMs > 0,
        stunned: unit.stunRemainingMs > 0,
        hpRatio: unit.maxHp > 0 ? unit.hp / unit.maxHp : 0,
        showHpBar: unit.hp < unit.maxHp || unit.role === 'heavy',
        timeMs,
      });
    }
  }

  private renderEffects(): void {
    const g = this.fxGfx;
    g.clear();

    for (const p of this.projectiles) {
      const speed = Math.hypot(p.vx, p.vy) || 1;
      const nx = p.vx / speed;
      const ny = p.vy / speed;

      if (p.kind === 'flame') {
        const lifeRatio = Math.max(0.25, 1 - p.distanceTraveled / p.maxRange);
        g.fillStyle(Math.random() > 0.45 ? 0xff7a22 : 0xffd24d, 0.72 * lifeRatio);
        g.fillCircle(p.x, p.y, p.radius * (1.25 - 0.3 * lifeRatio));
      } else if (p.kind === 'arc_grenade') {
        const t = Math.min(1, p.distanceTraveled / Math.max(1, p.maxRange));
        const lift = Math.sin(t * Math.PI) * 28;
        g.fillStyle(0x090b08, 0.35);
        g.fillCircle(p.x, p.y, 4.5);
        g.fillStyle(p.color, 1);
        g.fillCircle(p.x, p.y - lift, p.radius);
      } else if (p.kind === 'rocket' || p.kind === 'homing') {
        g.lineStyle(p.kind === 'homing' ? 4 : 5, p.kind === 'homing' ? 0xff9ef8 : 0xffd480, 0.9);
        g.lineBetween(p.x - nx * 16, p.y - ny * 16, p.x, p.y);
        g.fillStyle(p.color, 1);
        g.fillCircle(p.x, p.y, p.radius);
      } else {
        const tailLen = p.kind === 'pellet' ? 9 : p.overclocked ? 22 : 16;
        g.lineStyle(p.kind === 'pellet' ? 2.2 : p.overclocked ? 3.8 : 2.8, p.color, 0.94);
        g.lineBetween(p.x - nx * tailLen, p.y - ny * tailLen, p.x, p.y);
        g.fillStyle(0xffffff, 0.95);
        g.fillCircle(p.x, p.y, p.radius * 0.65);
      }
    }

    for (const b of this.beams) {
      const alpha = Math.max(0, b.lifeMs / b.maxLifeMs);
      g.lineStyle(b.width * 1.9 * alpha, b.color, 0.38 * alpha);
      g.lineBetween(b.x1, b.y1, b.x2, b.y2);
      g.lineStyle(Math.max(2, b.width * 0.65 * alpha), 0xe6ffff, 0.95 * alpha);
      g.lineBetween(b.x1, b.y1, b.x2, b.y2);
    }

    for (const bolt of this.lightningBolts) {
      const alpha = Math.max(0, bolt.lifeMs / bolt.maxLifeMs);
      g.lineStyle(6 * alpha, bolt.color, 0.42 * alpha);
      g.beginPath();
      bolt.points.forEach((pt, idx) => (idx === 0 ? g.moveTo(pt.x, pt.y) : g.lineTo(pt.x, pt.y)));
      g.strokePath();
      g.lineStyle(2.2 * alpha, 0xffffff, 0.98 * alpha);
      g.beginPath();
      bolt.points.forEach((pt, idx) => (idx === 0 ? g.moveTo(pt.x, pt.y) : g.lineTo(pt.x, pt.y)));
      g.strokePath();
    }

    for (const gr of this.grenades) {
      const urgency = 1 - Math.max(0, gr.fuseMs / gr.maxFuseMs);
      g.fillStyle(0x0b0e08, 0.4);
      g.fillCircle(gr.x + 2, gr.y + 3, gr.radius);
      g.fillStyle(this.throwableSpec.emp ? 0x21596e : 0x3a4a38, 1);
      g.fillCircle(gr.x, gr.y, gr.radius);
      g.lineStyle(1.5, 0x161a14, 1);
      g.strokeCircle(gr.x, gr.y, gr.radius);
      const blink = Math.floor(gr.fuseMs / (urgency > 0.6 ? 65 : 140)) % 2 === 0;
      if (blink) {
        g.fillStyle(this.throwableSpec.color, 1);
        g.fillCircle(gr.x, gr.y, 2.8);
      }
    }

    // Ejected brass shell casings
    for (const s of this.shellCasings) {
      const alpha = Math.min(0.9, (s.lifeMs / s.maxLifeMs) * 1.8);
      const dx = Math.cos(s.angle) * 2.5;
      const dy = Math.sin(s.angle) * 2.5;
      g.lineStyle(2, 0xe8c468, alpha);
      g.lineBetween(s.x - dx, s.y - dy, s.x + dx, s.y + dy);
    }

    for (const m of this.muzzleFlashes) {
      const alpha = Math.max(0, m.lifeMs / m.maxLifeMs);
      const cos = Math.cos(m.angle);
      const sin = Math.sin(m.angle);
      const px = -sin;
      const py = cos;
      g.fillStyle(m.color, 0.72 * alpha);
      g.fillTriangle(
        m.x + cos * m.size * 1.4,
        m.y + sin * m.size * 1.4,
        m.x + px * m.size * 0.55,
        m.y + py * m.size * 0.55,
        m.x - px * m.size * 0.55,
        m.y - py * m.size * 0.55,
      );
      g.fillStyle(0xffffff, 0.92 * alpha);
      g.fillCircle(m.x + cos * 2, m.y + sin * 2, m.size * 0.36 * alpha);
    }

    for (const e of this.explosions) {
      const progress = 1 - e.lifeMs / e.maxLifeMs;
      const curRadius = e.radius * (0.3 + progress * 0.85);
      const alpha = Math.max(0, 1 - progress);
      if (e.ringOnly) {
        g.fillStyle(e.color, 0.14 * alpha);
        g.fillCircle(e.x, e.y, curRadius);
        g.lineStyle(6 * alpha, e.color, 0.92 * alpha);
        g.strokeCircle(e.x, e.y, curRadius);
      } else {
        g.fillStyle(e.color, 0.36 * alpha);
        g.fillCircle(e.x, e.y, curRadius);
        g.fillStyle(0xffe17d, 0.65 * alpha);
        g.fillCircle(e.x, e.y, curRadius * 0.52);
        g.lineStyle(4 * alpha, 0xffd088, 0.8 * alpha);
        g.strokeCircle(e.x, e.y, curRadius * 1.04);
      }
    }

    for (const p of this.particles) {
      const alpha = Math.max(0, p.lifeMs / p.maxLifeMs);
      g.fillStyle(p.color, alpha);
      g.fillCircle(p.x, p.y, p.size * (0.4 + 0.6 * alpha));
    }

    // Gunfire / explosion sound rings
    for (const r of this.noiseRings) {
      const progress = 1 - r.lifeMs / r.maxLifeMs;
      const curR = 14 + progress * r.maxRadius;
      const alpha = Math.max(0, (1 - progress) * 0.55);
      g.lineStyle(2, r.color, alpha);
      g.strokeCircle(r.x, r.y, curR);
    }

    // Silent melee slash arc
    for (const m of this.meleeSlashes) {
      const alpha = Math.max(0, m.lifeMs / m.maxLifeMs);
      g.lineStyle(4.5 * alpha, 0xf2fff4, 0.95 * alpha);
      g.beginPath();
      g.arc(m.x, m.y, 34, m.angle - 1.05, m.angle + 1.05);
      g.strokePath();
    }
  }

  private renderCrosshair(): void {
    const g = this.crosshairGfx;
    g.clear();
    if (!this.hasPointerMoved || this.ended) return;

    const slot = this.weaponController.getActiveState();
    const spreadGap = 7 + slot.weapon.spreadDeg * 0.45 + slot.bloomDeg * 1.2;
    const x = this.aimWorldX;
    const y = this.aimWorldY;

    const color =
      slot.overheatedMs > 0
        ? 0xff5a4a
        : slot.isCharging || slot.weapon.useHeat
          ? 0x62f2ff
          : 0xffdf91;
    g.lineStyle(2, color, 0.92);
    g.lineBetween(x - spreadGap - 6, y, x - spreadGap, y);
    g.lineBetween(x + spreadGap, y, x + spreadGap + 6, y);
    g.lineBetween(x, y - spreadGap - 6, x, y - spreadGap);
    g.lineBetween(x, y + spreadGap, x, y + spreadGap + 6);
    g.fillStyle(color, 1);
    g.fillCircle(x, y, 2);

    if (slot.reloadingMs > 0 && slot.weapon.reloadMs > 0) {
      const totalReload = Math.max(
        250,
        Math.round(
          slot.weapon.reloadMs / this.weaponController.getModifiers().reloadSpeedMultiplier,
        ),
      );
      const progress = Math.min(1, 1 - slot.reloadingMs / totalReload);
      g.lineStyle(2.5, 0xffc857, 0.9);
      g.beginPath();
      g.arc(x, y, 16, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
      g.strokePath();
    }

    if (slot.isCharging && slot.weapon.chargeMs) {
      const progress = Math.min(1, slot.chargeMs / slot.weapon.chargeMs);
      g.lineStyle(3, 0x62f2ff, 0.95);
      g.beginPath();
      g.arc(x, y, 18, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
      g.strokePath();
    }
  }

  private renderCountdownOverlay(): void {
    const g = this.countdownGfx;
    g.clear();

    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2 - 12;

    if (this.countdownRemainingMs > 0) {
      const step = Math.max(1, Math.ceil(this.countdownRemainingMs / 450));
      const frac = (this.countdownRemainingMs % 450) / 450;
      const pulse = step === 3 && this.countdownRemainingMs >= 1350 ? 1 : frac;
      const accent = this.startConfig.era === 'future' ? 0x62f2ff : 0xf0c96e;

      g.fillStyle(0x090c08, 0.34);
      g.fillRect(0, 0, this.scale.width, this.scale.height);

      // Pulsing tactical reticle ring
      g.lineStyle(4, accent, 0.85);
      g.beginPath();
      g.arc(cx, cy, 56 + pulse * 10, -Math.PI / 2, -Math.PI / 2 + pulse * Math.PI * 2);
      g.strokePath();
      g.lineStyle(1.8, 0xffffff, 0.25);
      g.strokeCircle(cx, cy, 56);

      this.countdownText.setVisible(true);
      this.countdownText.setText(String(step));
      this.countdownText.setScale(0.95 + pulse * 0.28);
      this.countdownText.setAlpha(1);
      this.countdownText.setColor(this.startConfig.era === 'future' ? '#62f2ff' : '#fff0b8');

      this.countdownSubText.setVisible(true);
      this.countdownSubText.setText(this.waveBanner);
      this.countdownSubText.setAlpha(0.96);
      return;
    }

    if (this.goBannerTimerMs > 0) {
      const alpha = Math.min(1, this.goBannerTimerMs / 360);
      const expand = 1 - this.goBannerTimerMs / 520;
      g.lineStyle(5 * alpha, 0x72df96, alpha * 0.85);
      g.strokeCircle(cx, cy, 58 + expand * 52);

      this.countdownText.setVisible(true);
      this.countdownText.setText('GO!');
      this.countdownText.setScale(1.0 + expand * 0.32);
      this.countdownText.setAlpha(alpha);
      this.countdownText.setColor('#72df96');

      this.countdownSubText.setVisible(false);
      return;
    }

    this.countdownText.setVisible(false);
    this.countdownSubText.setVisible(false);
  }

  private renderMinimap(): void {
    const g = this.minimapGfx;
    g.clear();
    if (this.mapConfig.fixedCamera) return;

    const maxH = 112;
    const scale = Math.min(MINIMAP_WIDTH / this.mapConfig.width, maxH / this.mapConfig.height);
    const mw = Math.round(this.mapConfig.width * scale);
    const mh = Math.round(this.mapConfig.height * scale);
    const mx = this.scale.width - mw - MINIMAP_MARGIN;
    const my = MINIMAP_TOP;
    const sx = scale;
    const sy = scale;

    g.fillStyle(0x0c110b, 0.78);
    g.fillRoundedRect(mx, my, mw, mh, 6);
    g.lineStyle(1.5, 0x4b5741, 0.95);
    g.strokeRoundedRect(mx, my, mw, mh, 6);

    for (const z of this.mapConfig.zones ?? []) {
      if (z.kind !== 'water' && z.kind !== 'coolant') continue;
      g.fillStyle(z.kind === 'coolant' ? 0x1b6d8a : 0x1b4254, 0.82);
      g.fillRect(
        mx + (z.x - z.width / 2) * sx,
        my + (z.y - z.height / 2) * sy,
        Math.max(2, z.width * sx),
        Math.max(2, z.height * sy),
      );
    }

    for (const record of this.coverRecords) {
      const c = record.entity;
      if (c.destroyed || c.kind === 'water_block') continue;
      if (c.kind === 'barrel') {
        g.fillStyle(0xff6b4a, 0.9);
        g.fillCircle(mx + c.x * sx, my + c.y * sy, 2.2);
      } else {
        g.fillStyle(
          c.kind === 'energy_barrier' || c.kind === 'reactor'
            ? 0x62f2ff
            : c.kind === 'wall' || c.kind === 'wreck'
              ? 0x868c8f
              : 0x9b8a62,
          0.7,
        );
        g.fillRect(
          mx + (c.x - c.width / 2) * sx,
          my + (c.y - c.height / 2) * sy,
          Math.max(2, c.width * sx),
          Math.max(2, c.height * sy),
        );
      }
    }

    if (this.mapConfig.captureZone) {
      const cz = this.mapConfig.captureZone;
      g.lineStyle(1.5, this.captureActive ? 0x62f2ff : 0x7ea3ac, 0.9);
      g.strokeCircle(mx + cz.x * sx, my + cz.y * sy, cz.radius * sx);
    }
    if (this.dominationState) {
      for (const pt of this.dominationState.points) {
        const col = pt.owner === 'ally' ? 0x72df96 : pt.owner === 'enemy' ? 0xff6255 : 0xd9e0de;
        g.lineStyle(1.8, col, 0.95);
        g.strokeCircle(mx + pt.x * sx, my + pt.y * sy, Math.max(4, pt.radius * sx));
      }
    }
    if (this.mapConfig.hq) {
      const hq = this.mapConfig.hq;
      g.fillStyle(0xf0c96e, 0.95);
      g.fillRect(
        mx + (hq.x - hq.width / 2) * sx,
        my + (hq.y - hq.height / 2) * sy,
        Math.max(4, hq.width * sx),
        Math.max(6, hq.height * sy),
      );
    }

    for (const t of this.turrets) {
      g.fillStyle(0x62f2ff, 1);
      g.fillCircle(mx + t.x * sx, my + t.y * sy, 3);
    }
    for (const et of this.enemyTurrets) {
      if (!et.alive) continue;
      g.fillStyle(0xff4a3a, 1);
      g.fillRect(mx + et.x * sx - 2.5, my + et.y * sy - 2.5, 5, 5);
    }

    for (const u of this.units) {
      if (!u.alive) continue;
      if (u.isPlayer) {
        g.fillStyle(0xffdf91, 1);
        g.fillCircle(mx + u.zone.x * sx, my + u.zone.y * sy, 3.6);
      } else if (u.hvt) {
        g.fillStyle(0xffd24d, 1);
        g.fillTriangle(
          mx + u.zone.x * sx,
          my + u.zone.y * sy - 4.5,
          mx + u.zone.x * sx - 3.8,
          my + u.zone.y * sy + 3.2,
          mx + u.zone.x * sx + 3.8,
          my + u.zone.y * sy + 3.2,
        );
      } else {
        g.fillStyle(u.team === 'ally' ? 0x72df96 : 0xff5a4a, 0.95);
        g.fillCircle(mx + u.zone.x * sx, my + u.zone.y * sy, 2.5);
      }
    }

    const view = this.cameras.main.worldView;
    g.lineStyle(1, 0xffffff, 0.45);
    g.strokeRect(
      mx + view.x * sx,
      my + view.y * sy,
      Math.min(mw, view.width * sx),
      Math.min(mh, view.height * sy),
    );
  }

  private countAliveHvts(): number {
    let total = 0;
    for (const unit of this.units) {
      if (unit.alive && unit.team === 'enemy' && unit.hvt) total += 1;
    }
    return total;
  }

  private getHighestAlertState(): AlertState {
    let highest: AlertState = 'unaware';
    for (const unit of this.units) {
      if (!unit.alive || unit.team !== 'enemy') continue;
      if (unit.awareness.state === 'alert') return 'alert';
      if (unit.awareness.state === 'suspicious') highest = 'suspicious';
    }
    return highest;
  }

  private countAlive(team: 'ally' | 'enemy'): number {
    let total = 0;
    for (const unit of this.units) {
      if (unit.alive && unit.team === team) total += 1;
    }
    return total;
  }

  private emitHud(): void {
    this.options.onHudUpdate(this.buildHudState());
  }

  private buildUpgradesHud(alliesAlive: number): UpgradeHud[] {
    if (this.startConfig.mode !== 'defense') return [];
    const e = this.economy;
    return [
      {
        id: 'reinforce',
        label: '분대 증원',
        cost: getUpgradeCost(e, 'reinforce'),
        enabled: canPurchaseUpgrade(e, 'reinforce', alliesAlive),
        detail: `${alliesAlive}/${e.maxAllies}`,
      },
      {
        id: 'turret',
        label: '자동 포탑',
        cost: getUpgradeCost(e, 'turret'),
        enabled: canPurchaseUpgrade(e, 'turret', alliesAlive),
        detail: `${e.turretsBuilt}/${e.maxTurrets}`,
      },
      {
        id: 'firepower',
        label: '화력 강화',
        cost: getUpgradeCost(e, 'firepower'),
        enabled: canPurchaseUpgrade(e, 'firepower', alliesAlive),
        detail: `Lv.${e.weaponLevel}/${e.maxWeaponLevel}`,
      },
      {
        id: 'supply',
        label: '응급 보급',
        cost: getUpgradeCost(e, 'supply'),
        enabled: canPurchaseUpgrade(e, 'supply', alliesAlive),
        detail: 'HP+60 / HQ+120',
      },
    ];
  }

  private buildHudState(): BattleHudState {
    const activeIndex = this.weaponController.getActiveIndex();
    const reloadMult = this.weaponController.getModifiers().reloadSpeedMultiplier;
    const slots: BattleSlotHud[] = this.weaponController.getAllStates().map((s, idx) => {
      const effectiveReloadMs =
        s.weapon.reloadMs > 0 ? Math.max(250, Math.round(s.weapon.reloadMs / reloadMult)) : 0;
      return {
        slot: idx + 1,
        id: s.weapon.id,
        name: s.weapon.name,
        shortName: s.weapon.shortName,
        ammo: s.ammo,
        magSize: s.weapon.magSize,
        reloading: s.reloadingMs > 0,
        reloadRatio: effectiveReloadMs > 0 ? Math.max(0, 1 - s.reloadingMs / effectiveReloadMs) : 1,
        useHeat: Boolean(s.weapon.useHeat),
        heatRatio: s.weapon.useHeat ? s.heat / (s.weapon.maxHeat ?? 100) : 0,
        overheated: s.overheatedMs > 0,
        chargeRatio: s.weapon.chargeMs ? s.chargeMs / s.weapon.chargeMs : 0,
        active: idx === activeIndex,
      };
    });

    const activeSlot = slots[activeIndex]!;
    const activeWeapon = this.weaponController.getActiveState().weapon;
    const player = this.playerUnit;
    const alliesAlive = this.countAlive('ally');

    return {
      mode: this.startConfig.mode,
      era: this.startConfig.era,
      throwableId: this.startConfig.throwableId,
      throwableName: this.throwableSpec.name,
      hp: Math.round(player?.hp ?? 0),
      maxHp: player?.maxHp ?? this.mapConfig.playerSpawn.hp,
      activeWeaponIndex: activeIndex,
      activeWeapon: activeSlot,
      weaponDescription: activeWeapon.description,
      slots,
      grenades: this.grenadesLeft,
      maxGrenades: this.throwableSpec.maxCount,
      squadOrder: this.squadOrder,
      wave: this.waveIndex + 1,
      totalWaves: this.mapConfig.waves.length,
      enemiesRemaining: this.countAlive('enemy'),
      alliesAlive,
      kills: this.kills,
      score: this.score,
      waveBanner: this.waveBanner,
      captureProgress: this.captureProgress,
      captureActive: this.captureActive,
      captureContested: this.captureContested,
      hqHp: Math.round(this.hqHp),
      hqMaxHp: this.hqMaxHp,
      gold: this.economy.gold,
      weaponLevel: this.economy.weaponLevel,
      turretsBuilt: this.economy.turretsBuilt,
      maxTurrets: this.economy.maxTurrets,
      upgrades: this.buildUpgradesHud(alliesAlive),
      domination: this.dominationState
        ? {
            allyScore: Math.round(this.dominationState.allyScore),
            enemyScore: Math.round(this.dominationState.enemyScore),
            targetScore: this.dominationState.targetScore,
            points: this.dominationState.points.map((pt) => ({
              id: pt.id,
              label: pt.label,
              owner: pt.owner,
              contested: pt.contested,
            })),
          }
        : null,
      hvtRemaining: this.countAliveHvts(),
      hvtTotal: this.hvtTotal,
      stealthAlert: this.getHighestAlertState(),
      meleeReady: this.meleeCooldownMs <= 0,
      meleeInRange: Boolean(this.findClosestMeleeTarget()),
      isFixedLoadout: this.startConfig.mode === 'stealth',
    };
  }
}
