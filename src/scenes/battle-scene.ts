import Phaser from 'phaser';
import type { SoundEngine } from '../audio/sfx';
import {
  computeUnitDecision,
  ROLE_STATS,
  type AITargetView,
  type SquadOrder,
  type UnitRole,
} from '../core/ai/squad-ai';
import {
  computeExplosionFalloff,
  segmentCircleHit,
  segmentIntersectsRect,
  stepBurn,
} from '../core/combat/damage';
import { createCoverEntity, damageCover, type CoverEntity } from '../core/cover/cover-system';
import type { DirectionInput } from '../core/direction-input';
import { WeaponController } from '../core/weapons/weapon-controller';
import { SANDBOX_MAP, type UnitSpawn } from '../data/sandbox-map';
import { GRENADE_SPEC, WEAPONS, type WeaponId, type WeaponSpec } from '../data/weapons';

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

export type BattleHudState = {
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
};

export type BattleSceneOptions = {
  input: DirectionInput;
  sound: SoundEngine;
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
  alive: boolean;
};

type CoverRecord = {
  entity: CoverEntity;
  zone: Phaser.GameObjects.Zone;
};

type Projectile = {
  team: 'ally' | 'enemy';
  kind: 'bullet' | 'pellet' | 'flame' | 'rocket';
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

type ExplosionEffect = {
  x: number;
  y: number;
  radius: number;
  lifeMs: number;
  maxLifeMs: number;
  color: number;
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

export class BattleScene extends Phaser.Scene {
  private readonly weaponController = new WeaponController(WEAPONS);
  private readonly totalWaves = SANDBOX_MAP.waves.length;

  private coverGroup!: Phaser.Physics.Arcade.StaticGroup;
  private unitGroup!: Phaser.Physics.Arcade.Group;
  private coverRecords: CoverRecord[] = [];
  private units: UnitActor[] = [];
  private playerUnit?: UnitActor;
  private projectiles: Projectile[] = [];
  private grenades: Grenade[] = [];
  private beams: BeamEffect[] = [];
  private explosions: ExplosionEffect[] = [];
  private particles: Particle[] = [];
  private muzzleFlashes: MuzzleFlash[] = [];

  private decalGfx!: Phaser.GameObjects.Graphics;
  private coverGfx!: Phaser.GameObjects.Graphics;
  private unitsGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private crosshairGfx!: Phaser.GameObjects.Graphics;
  private waveBannerText?: Phaser.GameObjects.Text;

  private coverDirty = true;
  private nextId = 1;
  private ended = false;
  private squadOrder: SquadOrder = 'follow';
  private grenadesLeft: number = GRENADE_SPEC.startCount;
  private grenadeCooldownMs = 0;
  private waveIndex = 0;
  private kills = 0;
  private score = 0;
  private waveBanner = '';
  private waveBannerTimerMs = 0;
  private waveTransitionTimerMs = 0;
  private hudEmitTimerMs = 0;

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
  }

  create() {
    this.coverRecords = [];
    this.units = [];
    this.projectiles = [];
    this.grenades = [];
    this.beams = [];
    this.explosions = [];
    this.particles = [];
    this.muzzleFlashes = [];
    this.weaponController.reset();

    this.nextId = 1;
    this.ended = false;
    this.squadOrder = 'follow';
    this.grenadesLeft = GRENADE_SPEC.startCount;
    this.grenadeCooldownMs = 0;
    this.waveIndex = 0;
    this.kills = 0;
    this.score = 0;
    this.waveBanner = 'WAVE 1 · 전선 돌파 시작';
    this.waveBannerTimerMs = 2600;
    this.waveTransitionTimerMs = 0;
    this.hudEmitTimerMs = 0;
    this.fireHeld = false;
    this.fireJustPressed = false;
    this.fireJustReleased = false;
    this.grenadeRequested = false;
    this.hasPointerMoved = false;

    const { width, height, playerSpawn } = SANDBOX_MAP;
    this.physics.world.setBounds(0, 0, width, height);
    this.cameras.main.setBounds(0, 0, width, height);
    this.cameras.main.centerOn(playerSpawn.x + 120, playerSpawn.y);
    this.camTargetX = playerSpawn.x + 120;
    this.camTargetY = playerSpawn.y;
    this.aimWorldX = playerSpawn.x + 260;
    this.aimWorldY = playerSpawn.y;

    this.input.mouse?.disableContextMenu();
    this.input.setDefaultCursor('crosshair');

    this.drawGround();
    this.decalGfx = this.add.graphics().setDepth(1);
    this.coverGfx = this.add.graphics().setDepth(3);
    this.unitsGfx = this.add.graphics().setDepth(5);
    this.fxGfx = this.add.graphics().setDepth(7);
    this.crosshairGfx = this.add.graphics().setDepth(9);

    this.coverGroup = this.physics.add.staticGroup();
    this.unitGroup = this.physics.add.group();

    for (const placement of SANDBOX_MAP.covers) {
      const entity = createCoverEntity(this.nextId++, placement);
      const zone = this.add.zone(entity.x, entity.y, entity.width, entity.height);
      this.physics.add.existing(zone, true);
      this.coverGroup.add(zone);
      this.coverRecords.push({ entity, zone });
    }
    this.coverDirty = true;

    this.playerUnit = this.spawnUnit('ally', 'rifleman', playerSpawn.x, playerSpawn.y, true);
    for (const ally of SANDBOX_MAP.allies) {
      this.spawnUnit('ally', ally.role, ally.x, ally.y, false);
    }
    this.spawnWave(0);

    this.physics.add.collider(this.unitGroup, this.coverGroup);

    this.waveBannerText = this.add
      .text(this.scale.width / 2, 46, this.waveBanner, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffe09c',
        backgroundColor: '#101815cc',
        padding: { x: 14, y: 6 },
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(12);

    this.bindInputListeners();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanupListeners());

    this.redrawCover();
    this.renderUnits();
    this.renderEffects();
    this.renderCrosshair();

    this.options.onReady(this.buildHudState());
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
        if (num >= 1 && num <= WEAPONS.length) {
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

  // Public hooks wired from DOM UI buttons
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

  private spawnUnit(
    team: 'ally' | 'enemy',
    role: UnitRole,
    x: number,
    y: number,
    isPlayer: boolean,
  ): UnitActor {
    const stats = ROLE_STATS[role];
    const radius = isPlayer ? 15 : role === 'heavy' ? 19 : 14;
    const maxHp = isPlayer ? SANDBOX_MAP.playerSpawn.hp : stats.maxHp;
    const zone = this.add.zone(x, y, radius * 2, radius * 2);
    this.unitGroup.add(zone);
    const body = zone.body as Phaser.Physics.Arcade.Body;
    body.setCircle(radius);
    body.setCollideWorldBounds(true);
    body.setBounce(0);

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
      facing: team === 'ally' ? 0 : Math.PI,
      holdX: x,
      holdY: y,
      fireCooldownMs: isPlayer ? 0 : 400 + Math.random() * 500,
      hitFlashMs: 0,
      burnRemainingMs: 0,
      burnDps: 0,
      burnEmberTimerMs: 0,
      alive: true,
    };
    this.units.push(actor);
    return actor;
  }

  private spawnWave(index: number): void {
    const spawns: readonly UnitSpawn[] | undefined = SANDBOX_MAP.waves[index];
    if (!spawns) return;
    for (const spawn of spawns) {
      this.spawnUnit('enemy', spawn.role, spawn.x, spawn.y, false);
    }
  }

  private drawGround(): void {
    const { width, height } = SANDBOX_MAP;
    const g = this.add.graphics().setDepth(0);

    // Warm military earthen base
    g.fillStyle(0x3a4031, 1);
    g.fillRect(0, 0, width, height);

    // Subtle tactical dirt patches
    g.fillStyle(0x333829, 0.65);
    for (let x = 0; x < width; x += 220) {
      for (let y = 0; y < height; y += 190) {
        const offset = ((x / 220 + y / 190) % 2) * 55;
        g.fillRoundedRect(x + offset, y + 20, 140, 100, 32);
      }
    }

    // Trench bands (west allied, midfield, east enemy)
    g.fillStyle(0x2d3225, 0.52);
    g.fillRect(80, 0, 160, height);
    g.fillRect(1170, 0, 180, height);

    // Subtle tactical grid
    g.lineStyle(1, 0xffffff, 0.045);
    for (let x = 0; x <= width; x += 80) {
      g.lineBetween(x, 0, x, height);
    }
    for (let y = 0; y <= height; y += 80) {
      g.lineBetween(0, y, width, y);
    }

    // Perimeter sandbag/wall border line
    g.lineStyle(6, 0x242920, 1);
    g.strokeRect(3, 3, width - 6, height - 6);

    // Center road lane strips
    g.fillStyle(0x4b4c3d, 0.5);
    g.fillRect(0, height / 2 - 72, width, 144);
    g.lineStyle(2, 0x9ca187, 0.16);
    g.lineBetween(0, height / 2 - 72, width, height / 2 - 72);
    g.lineBetween(0, height / 2 + 72, width, height / 2 + 72);
  }

  private redrawCover(): void {
    const g = this.coverGfx;
    g.clear();

    for (const record of this.coverRecords) {
      const c = record.entity;
      if (c.destroyed) continue;
      const left = c.x - c.width / 2;
      const top = c.y - c.height / 2;
      const damageRatio = c.stats.destructible ? Math.max(0, 1 - c.hp / c.maxHp) : 0;

      // Ground drop shadow
      g.fillStyle(0x0b0e08, 0.42);
      g.fillRect(left + 4, top + 5, c.width, c.height);

      if (c.kind === 'wall') {
        g.fillStyle(0x606669, 1);
        g.fillRect(left, top, c.width, c.height);
        g.lineStyle(2, 0x3b4042, 1);
        g.strokeRect(left, top, c.width, c.height);
        g.fillStyle(0x7c8386, 0.45);
        g.fillRect(left + 3, top + 3, c.width - 6, Math.min(10, c.height * 0.25));
      } else if (c.kind === 'sandbag') {
        g.fillStyle(0x9a8962, 1);
        g.fillRoundedRect(left, top, c.width, c.height, 6);
        g.lineStyle(2, 0x5c5035, 1);
        g.strokeRoundedRect(left, top, c.width, c.height, 6);
        const horizontal = c.width > c.height;
        const count = Math.max(2, Math.floor((horizontal ? c.width : c.height) / 24));
        g.lineStyle(1.5, 0x6f6041, 0.9);
        for (let i = 1; i < count; i += 1) {
          if (horizontal) {
            const sx = left + (c.width * i) / count;
            g.lineBetween(sx, top + 2, sx, top + c.height - 2);
          } else {
            const sy = top + (c.height * i) / count;
            g.lineBetween(left + 2, sy, left + c.width - 2, sy);
          }
        }
      } else if (c.kind === 'crate') {
        g.fillStyle(0x825e39, 1);
        g.fillRect(left, top, c.width, c.height);
        g.lineStyle(2, 0x4b331b, 1);
        g.strokeRect(left, top, c.width, c.height);
        g.lineBetween(left + 3, top + 3, left + c.width - 3, top + c.height - 3);
        g.lineBetween(left + c.width - 3, top + 3, left + 3, top + c.height - 3);
      } else if (c.kind === 'barrel') {
        const r = Math.min(c.width, c.height) * 0.48;
        g.fillStyle(0xb53328, 1);
        g.fillCircle(c.x, c.y, r);
        g.lineStyle(2, 0x5a1610, 1);
        g.strokeCircle(c.x, c.y, r);
        g.fillStyle(0xffd262, 0.95);
        g.fillRect(c.x - r * 0.65, c.y - 3, r * 1.3, 6);
        g.fillStyle(0x2a1412, 0.75);
        g.fillCircle(c.x + r * 0.35, c.y - r * 0.32, 2.5);
      }

      // Cracks / damage darkening
      if (damageRatio > 0.15) {
        g.fillStyle(0x1b1710, damageRatio * 0.35);
        g.fillRect(left, top, c.width, c.height);
        g.lineStyle(1.5, 0x1e1912, 0.85);
        g.lineBetween(c.x - c.width * 0.3, c.y - c.height * 0.25, c.x + 2, c.y + 4);
        if (damageRatio > 0.5) {
          g.lineBetween(c.x + 2, c.y + 4, c.x + c.width * 0.32, c.y + c.height * 0.22);
          g.lineBetween(c.x - 4, c.y + c.height * 0.28, c.x + c.width * 0.25, c.y - 6);
        }
      }
    }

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

    const player = this.playerUnit;
    if (!player || !player.alive) return;

    this.syncAimWorldPoint();

    // Movement
    const move = this.options.input.read();
    const moveLen = Math.hypot(move.x, move.y);
    const speed = SANDBOX_MAP.playerSpawn.speed;
    if (moveLen > 0) {
      player.body.setVelocity((move.x / moveLen) * speed, (move.y / moveLen) * speed);
    } else {
      player.body.setVelocity(0, 0);
    }

    player.facing = Math.atan2(this.aimWorldY - player.zone.y, this.aimWorldX - player.zone.x);

    // Weapon stepping
    const shot = this.weaponController.step(dtMs, player.facing, {
      held: this.fireHeld,
      justPressed: this.fireJustPressed,
      justReleased: this.fireJustReleased,
    });
    this.fireJustPressed = false;
    this.fireJustReleased = false;

    if (shot) {
      this.handlePlayerShot(player, shot.weapon, shot.anglesRad, shot.damageMultiplier);
    }

    // Grenade throwing
    if (this.grenadeCooldownMs > 0) {
      this.grenadeCooldownMs = Math.max(0, this.grenadeCooldownMs - dtMs);
    }
    if (this.grenadeRequested) {
      this.grenadeRequested = false;
      this.tryThrowGrenade(player);
    }

    // Update AI squads, burns, and hit flashes
    this.updateUnits(dtMs);

    // Update projectiles & grenades
    this.updateProjectiles(dtMs, dtSec);
    this.updateGrenades(dtMs, dtSec);
    this.updateVisualEffects(dtMs, dtSec);

    // Wave progression & end states
    this.updateWaveState(dtMs);

    // Smooth camera follow with mouse look-ahead
    const lookX = Phaser.Math.Clamp((this.aimWorldX - player.zone.x) * 0.16, -78, 78);
    const lookY = Phaser.Math.Clamp((this.aimWorldY - player.zone.y) * 0.16, -54, 54);
    const desiredCamX = player.zone.x + lookX;
    const desiredCamY = player.zone.y + lookY;
    const lerp = Math.min(1, dtSec * 8);
    this.camTargetX = Phaser.Math.Linear(this.camTargetX, desiredCamX, lerp);
    this.camTargetY = Phaser.Math.Linear(this.camTargetY, desiredCamY, lerp);
    this.cameras.main.centerOn(this.camTargetX, this.camTargetY);

    if (this.coverDirty) this.redrawCover();
    this.renderUnits();
    this.renderEffects();
    this.renderCrosshair();

    // Banner countdown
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

    // Throttled HUD updates (~15Hz)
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
  ): void {
    const muzzleDist = player.radius + weapon.barrelLength * 0.72;
    const mx = player.zone.x + Math.cos(player.facing) * muzzleDist;
    const my = player.zone.y + Math.sin(player.facing) * muzzleDist;

    this.options.sound.playWeaponFire(weapon.id);
    this.cameras.main.shake(
      weapon.id === 'bazooka' || weapon.id === 'railgun' ? 140 : 55,
      Math.min(0.012, weapon.recoilKick * 0.0011),
    );

    this.muzzleFlashes.push({
      x: mx,
      y: my,
      angle: player.facing,
      lifeMs: 65,
      maxLifeMs: 65,
      color: weapon.color,
      size:
        weapon.id === 'shotgun' || weapon.id === 'bazooka' ? 16 : weapon.id === 'railgun' ? 18 : 10,
    });

    if (weapon.projectileKind === 'rail') {
      const angle = anglesRad[0] ?? player.facing;
      this.fireRailgunBeam(mx, my, angle, weapon, damageMultiplier);
      this.emitHud();
      return;
    }

    for (const angle of anglesRad) {
      const speed = weapon.projectileSpeed;
      const radius =
        weapon.projectileKind === 'flame'
          ? 10
          : weapon.projectileKind === 'rocket'
            ? 7
            : weapon.projectileKind === 'pellet'
              ? 3
              : 3.5;

      this.projectiles.push({
        team: 'ally',
        kind: weapon.projectileKind,
        x: mx,
        y: my,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        damage: Math.round(weapon.damage * damageMultiplier),
        radius,
        color: weapon.color,
        distanceTraveled: 0,
        maxRange: weapon.range,
        pierceLeft: weapon.pierceCount,
        hitIds: new Set<number>(),
        coverDamageMultiplier: weapon.coverDamageMultiplier,
        ignoresCover: Boolean(weapon.ignoresCover),
        blastRadius: weapon.blastRadius ?? 0,
        burnDps: weapon.burnDps ?? 0,
        burnDurationMs: weapon.burnDurationMs ?? 0,
        knockback: weapon.knockback,
        trailTimerMs: 0,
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
      width: 6 + damageMultiplier * 5,
    });

    // Damage all enemies along ray, nearest first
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

    // Pierces cover while dealing heavy damage (stops only on indestructible walls? Plan says pierces thin cover, let's pierce destructible covers and damage them heavily)
    for (const record of this.coverRecords) {
      if (record.entity.destroyed) continue;
      if (segmentIntersectsRect(startX, startY, endX, endY, record.entity)) {
        this.applyCoverDamage(record, scaledDamage, weapon.coverDamageMultiplier);
        this.spawnSparks(record.entity.x, record.entity.y, 0x62f2ff, 5, 160);
      }
    }
  }

  private tryThrowGrenade(player: UnitActor): void {
    if (this.grenadesLeft <= 0 || this.grenadeCooldownMs > 0) return;
    this.grenadesLeft -= 1;
    this.grenadeCooldownMs = GRENADE_SPEC.cooldownMs;

    const dx = this.aimWorldX - player.zone.x;
    const dy = this.aimWorldY - player.zone.y;
    const dist = Math.hypot(dx, dy);
    const angle = dist > 4 ? Math.atan2(dy, dx) : player.facing;
    const speedFactor = Phaser.Math.Clamp(dist / 260, 0.45, 1.05);
    const speed = GRENADE_SPEC.throwSpeed * speedFactor;

    this.grenades.push({
      x: player.zone.x + Math.cos(angle) * 20,
      y: player.zone.y + Math.sin(angle) * 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      fuseMs: GRENADE_SPEC.fuseMs,
      maxFuseMs: GRENADE_SPEC.fuseMs,
      radius: 6,
    });

    this.options.sound.playReload();
    this.emitHud();
  }

  private hasLineOfSight(x1: number, y1: number, x2: number, y2: number): boolean {
    for (const record of this.coverRecords) {
      const c = record.entity;
      if (c.destroyed || !c.stats.blocksBullets) continue;
      if (segmentIntersectsRect(x1, y1, x2, y2, c)) return false;
    }
    return true;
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

    const player = this.playerUnit;
    const losFn = (x1: number, y1: number, x2: number, y2: number) =>
      this.hasLineOfSight(x1, y1, x2, y2);

    for (const unit of this.units) {
      if (!unit.alive) continue;

      if (unit.hitFlashMs > 0) unit.hitFlashMs = Math.max(0, unit.hitFlashMs - dtMs);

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
      const decision = computeUnitDecision(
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
          enemies: unit.team === 'ally' ? aliveEnemies : aliveAllies,
          allies: unit.team === 'ally' ? aliveAllies : aliveEnemies,
          hasLineOfSight: losFn,
        },
      );

      unit.facing = decision.aimAngle;
      unit.body.setVelocity(decision.moveX * stats.speed, decision.moveY * stats.speed);

      unit.fireCooldownMs -= dtMs;
      if (decision.shouldFire && unit.fireCooldownMs <= 0) {
        unit.fireCooldownMs = stats.fireIntervalMs * (0.88 + Math.random() * 0.24);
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
          damage: stats.damage,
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
    const { width, height } = SANDBOX_MAP;

    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const p = this.projectiles[i]!;
      const prevX = p.x;
      const prevY = p.y;
      p.x += p.vx * dtSec;
      p.y += p.vy * dtSec;
      p.distanceTraveled += Math.hypot(p.vx * dtSec, p.vy * dtSec);

      if (p.kind === 'rocket') {
        p.trailTimerMs -= dtMs;
        if (p.trailTimerMs <= 0) {
          p.trailTimerMs = 28;
          this.particles.push({
            x: p.x,
            y: p.y,
            vx: (Math.random() - 0.5) * 28,
            vy: (Math.random() - 0.5) * 28,
            size: 4 + Math.random() * 4,
            color: Math.random() > 0.4 ? 0xb5b8a8 : 0xff9a44,
            lifeMs: 260,
            maxLifeMs: 260,
            drag: 2.2,
          });
        }
      }

      if (p.x < 0 || p.x > width || p.y < 0 || p.y > height || p.distanceTraveled >= p.maxRange) {
        if (p.blastRadius > 0 && p.distanceTraveled < p.maxRange) {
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

      // Check cover collisions
      let consumed = false;
      for (const record of this.coverRecords) {
        const c = record.entity;
        if (c.destroyed) continue;
        const blocks = p.kind === 'flame' ? c.stats.blocksFlame : c.stats.blocksBullets;
        if (p.ignoresCover && !blocks) continue;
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
            this.spawnSparks(p.x, p.y, c.kind === 'crate' ? 0xb08452 : 0xd4c69c, 3, 120);
            consumed = true;
            break;
          }
        }
      }

      if (consumed) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Check unit hits
      const speed = Math.hypot(p.vx, p.vy) || 1;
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
          unit.team === 'enemy' ? 0xff9b7a : 0xffd67a,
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
    const { width, height } = SANDBOX_MAP;

    for (let i = this.grenades.length - 1; i >= 0; i -= 1) {
      const g = this.grenades[i]!;
      const prevX = g.x;
      const prevY = g.y;
      const dragFactor = Math.max(0, 1 - GRENADE_SPEC.drag * dtSec);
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
        this.triggerExplosion(
          g.x,
          g.y,
          GRENADE_SPEC.blastRadius,
          GRENADE_SPEC.maxDamage,
          GRENADE_SPEC.coverDamageMultiplier,
          GRENADE_SPEC.knockback,
          true,
        );
        this.grenades.splice(i, 1);
      }
    }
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
    this.cameras.main.shake(180, Math.min(0.018, (radius / 120) * 0.011));

    // Persistent scorch decal on ground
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
      color: 0xff8a30,
    });
    this.spawnSparks(x, y, 0xffc14d, 18, 280);
    this.spawnSparks(x, y, 0x3b352e, 10, 190);

    // Damage units with radial falloff & knockback
    for (const unit of this.units) {
      if (!unit.alive) continue;
      const dist = Math.hypot(unit.zone.x - x, unit.zone.y - y);
      if (dist > radius) continue;
      let dmg = computeExplosionFalloff(dist, radius, maxDamage);
      // Reduce friendly fire so grenades and barrels feel fun rather than frustrating.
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

    // Damage cover and trigger chain barrel explosions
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

    // Chain-detonate barrels after a brief delay for juicy cascade feel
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
    unit.hp -= damage;
    unit.hitFlashMs = 95;

    if (kbX !== 0 || kbY !== 0) {
      unit.zone.x = Phaser.Math.Clamp(
        unit.zone.x + kbX * 0.045,
        unit.radius,
        SANDBOX_MAP.width - unit.radius,
      );
      unit.zone.y = Phaser.Math.Clamp(
        unit.zone.y + kbY * 0.045,
        unit.radius,
        SANDBOX_MAP.height - unit.radius,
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
        this.score += unit.role === 'heavy' ? 300 : unit.role === 'sniper' ? 160 : 120;
        this.emitHud();
      } else if (unit.isPlayer) {
        this.finishBattle(false);
      }
    }
  }

  private updateWaveState(dtMs: number): void {
    const enemiesLeft = this.countAlive('enemy');
    if (enemiesLeft > 0) return;

    if (this.waveIndex + 1 < this.totalWaves) {
      if (this.waveTransitionTimerMs <= 0) {
        this.waveTransitionTimerMs = 1500;
        this.waveBanner = 'WAVE 1 클리어 · 적 증원 접근 중!';
        this.waveBannerTimerMs = 1500;
        this.options.onAnnounce('웨이브 1 클리어. 곧 적 증원군이 등장합니다.');
      } else {
        this.waveTransitionTimerMs -= dtMs;
        if (this.waveTransitionTimerMs <= 0) {
          this.waveIndex += 1;
          this.spawnWave(this.waveIndex);
          this.grenadesLeft = Math.min(GRENADE_SPEC.maxCount, this.grenadesLeft + 1);
          if (this.playerUnit && this.playerUnit.alive) {
            this.playerUnit.hp = Math.min(this.playerUnit.maxHp, this.playerUnit.hp + 25);
          }
          this.waveBanner = `WAVE ${this.waveIndex + 1} · 증원군 저지`;
          this.waveBannerTimerMs = 2400;
          this.options.onAnnounce(
            `웨이브 ${this.waveIndex + 1} 시작. 수류탄 1개와 체력이 보충되었습니다.`,
          );
          this.emitHud();
        }
      }
    } else {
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

    const activeWeapon = this.weaponController.getActiveState().weapon;

    for (const unit of this.units) {
      if (!unit.alive) continue;
      const x = unit.zone.x;
      const y = unit.zone.y;
      const cos = Math.cos(unit.facing);
      const sin = Math.sin(unit.facing);

      // Ground shadow
      g.fillStyle(0x0b0e08, 0.45);
      g.fillEllipse(x + 2, y + 5, unit.radius * 2.1, unit.radius * 1.45);

      // Player indicator ring
      if (unit.isPlayer) {
        g.lineStyle(2, 0xffdf91, 0.75);
        g.strokeCircle(x, y, unit.radius + 5);
      }

      // Shoulders / body
      const bodyColor =
        unit.hitFlashMs > 0
          ? 0xffffff
          : unit.isPlayer
            ? 0x456e57
            : unit.team === 'ally'
              ? 0x4d734b
              : unit.role === 'heavy'
                ? 0x6b302a
                : 0x5c3c39;
      g.fillStyle(bodyColor, 1);
      g.fillCircle(x, y, unit.radius);
      g.lineStyle(2, 0x161914, 0.9);
      g.strokeCircle(x, y, unit.radius);

      // Weapon barrel
      const barrelLen = unit.isPlayer
        ? activeWeapon.barrelLength
        : unit.role === 'sniper'
          ? 25
          : unit.role === 'heavy'
            ? 26
            : 19;
      const barrelColor = unit.isPlayer
        ? activeWeapon.color
        : unit.role === 'heavy'
          ? 0xd9614a
          : 0x262926;
      const startX = x + cos * (unit.radius * 0.35);
      const startY = y + sin * (unit.radius * 0.35);
      const endX = x + cos * (unit.radius + barrelLen * 0.65);
      const endY = y + sin * (unit.radius + barrelLen * 0.65);
      g.lineStyle(
        unit.isPlayer && activeWeapon.id === 'bazooka' ? 6 : unit.role === 'heavy' ? 5.5 : 4,
        barrelColor,
        1,
      );
      g.lineBetween(startX, startY, endX, endY);

      // Helmet
      const helmetColor =
        unit.hitFlashMs > 0
          ? 0xffffff
          : unit.isPlayer
            ? 0x77b08e
            : unit.team === 'ally'
              ? 0x6c9c6b
              : ROLE_STATS[unit.role].color;
      g.fillStyle(helmetColor, 1);
      g.fillCircle(x - cos * 1.5, y - sin * 1.5, unit.radius * 0.62);
      g.lineStyle(1.5, 0x1a1e18, 0.85);
      g.strokeCircle(x - cos * 1.5, y - sin * 1.5, unit.radius * 0.62);

      // Visor / facing highlight
      g.fillStyle(unit.team === 'ally' ? 0xffe49c : 0xff7060, 0.85);
      g.fillCircle(x + cos * (unit.radius * 0.42), y + sin * (unit.radius * 0.42), 2.6);

      // Health bar if damaged or heavy boss
      if (unit.hp < unit.maxHp || unit.role === 'heavy') {
        const bw = unit.isPlayer ? 34 : 28;
        const bh = 4;
        const bx = x - bw / 2;
        const by = y - unit.radius - 11;
        g.fillStyle(0x111512, 0.82);
        g.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
        const ratio = Math.max(0, unit.hp / unit.maxHp);
        g.fillStyle(unit.team === 'ally' ? 0x72df96 : 0xff6255, 1);
        g.fillRect(bx, by, bw * ratio, bh);
      }
    }
  }

  private renderEffects(): void {
    const g = this.fxGfx;
    g.clear();

    // Projectiles
    for (const p of this.projectiles) {
      const speed = Math.hypot(p.vx, p.vy) || 1;
      const nx = p.vx / speed;
      const ny = p.vy / speed;

      if (p.kind === 'flame') {
        const lifeRatio = Math.max(0.25, 1 - p.distanceTraveled / p.maxRange);
        g.fillStyle(Math.random() > 0.45 ? 0xff7a22 : 0xffd24d, 0.72 * lifeRatio);
        g.fillCircle(p.x, p.y, p.radius * (1.25 - 0.3 * lifeRatio));
      } else if (p.kind === 'rocket') {
        g.lineStyle(5, 0xffd480, 0.9);
        g.lineBetween(p.x - nx * 16, p.y - ny * 16, p.x, p.y);
        g.fillStyle(p.color, 1);
        g.fillCircle(p.x, p.y, p.radius);
      } else {
        const tailLen = p.kind === 'pellet' ? 9 : 16;
        g.lineStyle(p.kind === 'pellet' ? 2.2 : 2.8, p.color, 0.92);
        g.lineBetween(p.x - nx * tailLen, p.y - ny * tailLen, p.x, p.y);
        g.fillStyle(0xffffff, 0.95);
        g.fillCircle(p.x, p.y, p.radius * 0.65);
      }
    }

    // Railgun beams
    for (const b of this.beams) {
      const alpha = Math.max(0, b.lifeMs / b.maxLifeMs);
      g.lineStyle(b.width * 1.9 * alpha, b.color, 0.38 * alpha);
      g.lineBetween(b.x1, b.y1, b.x2, b.y2);
      g.lineStyle(Math.max(2, b.width * 0.65 * alpha), 0xe6ffff, 0.95 * alpha);
      g.lineBetween(b.x1, b.y1, b.x2, b.y2);
    }

    // Grenades
    for (const gr of this.grenades) {
      const urgency = 1 - Math.max(0, gr.fuseMs / gr.maxFuseMs);
      g.fillStyle(0x0b0e08, 0.4);
      g.fillCircle(gr.x + 2, gr.y + 3, gr.radius);
      g.fillStyle(0x3a4a38, 1);
      g.fillCircle(gr.x, gr.y, gr.radius);
      g.lineStyle(1.5, 0x161a14, 1);
      g.strokeCircle(gr.x, gr.y, gr.radius);
      const blink = Math.floor(gr.fuseMs / (urgency > 0.6 ? 65 : 140)) % 2 === 0;
      if (blink) {
        g.fillStyle(0xff4a3a, 1);
        g.fillCircle(gr.x, gr.y, 2.8);
      }
    }

    // Muzzle flashes
    for (const m of this.muzzleFlashes) {
      const alpha = Math.max(0, m.lifeMs / m.maxLifeMs);
      g.fillStyle(m.color, 0.78 * alpha);
      g.fillCircle(m.x, m.y, m.size * alpha);
      g.fillStyle(0xffffff, 0.9 * alpha);
      g.fillCircle(m.x, m.y, m.size * 0.45 * alpha);
    }

    // Explosions
    for (const e of this.explosions) {
      const progress = 1 - e.lifeMs / e.maxLifeMs;
      const curRadius = e.radius * (0.3 + progress * 0.85);
      const alpha = Math.max(0, 1 - progress);
      g.fillStyle(0xff7722, 0.36 * alpha);
      g.fillCircle(e.x, e.y, curRadius);
      g.fillStyle(0xffe17d, 0.65 * alpha);
      g.fillCircle(e.x, e.y, curRadius * 0.52);
      g.lineStyle(4 * alpha, 0xffd088, 0.8 * alpha);
      g.strokeCircle(e.x, e.y, curRadius * 1.04);
    }

    // Particles
    for (const p of this.particles) {
      const alpha = Math.max(0, p.lifeMs / p.maxLifeMs);
      g.fillStyle(p.color, alpha);
      g.fillCircle(p.x, p.y, p.size * (0.4 + 0.6 * alpha));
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

    const color = slot.overheatedMs > 0 ? 0xff5a4a : slot.isCharging ? 0x62f2ff : 0xffdf91;
    g.lineStyle(2, color, 0.92);
    g.lineBetween(x - spreadGap - 6, y, x - spreadGap, y);
    g.lineBetween(x + spreadGap, y, x + spreadGap + 6, y);
    g.lineBetween(x, y - spreadGap - 6, x, y - spreadGap);
    g.lineBetween(x, y + spreadGap, x, y + spreadGap + 6);
    g.fillStyle(color, 1);
    g.fillCircle(x, y, 2);

    // Reload arc
    if (slot.reloadingMs > 0 && slot.weapon.reloadMs > 0) {
      const progress = 1 - slot.reloadingMs / slot.weapon.reloadMs;
      g.lineStyle(2.5, 0xffc857, 0.9);
      g.beginPath();
      g.arc(x, y, 16, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
      g.strokePath();
    }

    // Charge ring for railgun
    if (slot.isCharging && slot.weapon.chargeMs) {
      const progress = Math.min(1, slot.chargeMs / slot.weapon.chargeMs);
      g.lineStyle(3, 0x62f2ff, 0.95);
      g.beginPath();
      g.arc(x, y, 18, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
      g.strokePath();
    }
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

  private buildHudState(): BattleHudState {
    const activeIndex = this.weaponController.getActiveIndex();
    const slots: BattleSlotHud[] = this.weaponController.getAllStates().map((s, idx) => ({
      slot: s.weapon.slot,
      id: s.weapon.id,
      name: s.weapon.name,
      shortName: s.weapon.shortName,
      ammo: s.ammo,
      magSize: s.weapon.magSize,
      reloading: s.reloadingMs > 0,
      reloadRatio: s.weapon.reloadMs > 0 ? Math.max(0, 1 - s.reloadingMs / s.weapon.reloadMs) : 1,
      useHeat: Boolean(s.weapon.useHeat),
      heatRatio: s.weapon.useHeat ? s.heat / (s.weapon.maxHeat ?? 100) : 0,
      overheated: s.overheatedMs > 0,
      chargeRatio: s.weapon.chargeMs ? s.chargeMs / s.weapon.chargeMs : 0,
      active: idx === activeIndex,
    }));

    const activeSlot = slots[activeIndex]!;
    const activeWeapon = this.weaponController.getActiveState().weapon;
    const player = this.playerUnit;

    return {
      hp: Math.round(player?.hp ?? 0),
      maxHp: player?.maxHp ?? SANDBOX_MAP.playerSpawn.hp,
      activeWeaponIndex: activeIndex,
      activeWeapon: activeSlot,
      weaponDescription: activeWeapon.description,
      slots,
      grenades: this.grenadesLeft,
      maxGrenades: GRENADE_SPEC.maxCount,
      squadOrder: this.squadOrder,
      wave: this.waveIndex + 1,
      totalWaves: this.totalWaves,
      enemiesRemaining: this.countAlive('enemy'),
      alliesAlive: this.countAlive('ally'),
      kills: this.kills,
      score: this.score,
      waveBanner: this.waveBanner,
    };
  }
}
