import Phaser from 'phaser';
import { createCoverEntity, stepCoverRegen } from '../core/cover/cover-system';
import { DEFAULT_LOADOUT, validateLoadout } from '../core/loadout/loadout';
import type { UpgradeId } from '../core/modes/defense-economy';
import {
  PROP_SPRITE_URLS,
  UNIT_SPRITE_URLS,
  type PropSpriteKey,
  type UnitSpriteKey,
} from '../domain/art-assets';
import type { SquadOrder } from '../domain/types';
import { AMMO_PICKUP_RADIUS, SURVIVAL_AMMO_PACK_RATIO } from '../core/modes/survival-ammo';
import { getWeaponById, MELEE_SPEC } from '../domain/weapons';
import { bindBattleInput } from './battle-input';
import { buildHudState as buildHudSnapshot } from './hud-builder';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH, resolveTacticalZoom } from '../core/render-scale';
import { drawTacticalCover } from './renderers/cover-renderer';
import {
  ensureBarricadeTexture,
  ensureCoverTexture,
  ensureMgEmplacementTexture,
} from './renderers/cover-textures';
import {
  renderCrosshair as drawCrosshair,
  renderEffects as drawEffects,
} from './renderers/effects-renderer';
import { drawBattlefieldMarkings } from './renderers/ground-textures';
import { renderMinimap as drawMinimap } from './renderers/minimap-renderer';
import {
  renderCountdownOverlay as drawCountdownOverlay,
  renderObjectives as drawObjectives,
} from './renderers/objective-renderer';
import { getUnitTextureKey } from './renderers/soldier-textures';
import { syncBattleUnitSprites } from './renderers/unit-sprite-renderer';
import { updateVisualEffects } from './systems/fx-system';
import { finishBattle, updateModeState } from './systems/mode-system';
import {
  chooseSurvivalUpgrade as chooseSurvivalUpgradeAction,
  findNearestEnemy,
  updateVampireSurvival,
} from './systems/survival-system';
import type { SurvivalUpgradeId } from '../core/modes/vampire-survival';
import { handlePlayerShot, updateProjectiles } from './systems/projectile-system';
import {
  triggerExplosion as triggerExplosionAction,
  tryThrowGrenade,
  updateGrenades,
} from './systems/throwable-system';
import { updateTurrets } from './systems/turret-system';
import {
  setSquadOrder as setSquadOrderAction,
  triggerMelee as triggerMeleeAction,
} from './systems/unit-combat-system';
import {
  buyUpgrade as buyUpgradeAction,
  spawnUnit,
  spawnWave,
  updateUnits,
} from './systems/unit-system';
import type { BattleHudState, BattleSceneOptions, BattleStartConfig } from './types';
import {
  countAlive,
  countAliveHvts,
  createWorldState,
  findClosestMeleeTarget,
  getHighestAlertState,
  isInBarbedWire,
  type BattleSystemContext,
  type BattleWorldState,
} from './world-state';

export type { BattleHudState, BattleSceneOptions, BattleStartConfig } from './types';

export class BattleScene extends Phaser.Scene {
  private startConfig: BattleStartConfig;
  private world!: BattleWorldState;
  private ctx!: BattleSystemContext;

  private coverGroup!: Phaser.Physics.Arcade.StaticGroup;
  private unitGroup!: Phaser.Physics.Arcade.Group;

  private decalGfx!: Phaser.GameObjects.Graphics;
  private objectiveGfx!: Phaser.GameObjects.Graphics;
  private corpsesGfx!: Phaser.GameObjects.Graphics;
  private coverGfx!: Phaser.GameObjects.Graphics;
  private unitsGfx!: Phaser.GameObjects.Graphics;
  private unitOverlayGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private corpseStandSprites = new Map<number, Phaser.GameObjects.Image>();
  private corpseSprites = new Map<number, Phaser.GameObjects.Image>();
  private unitSprites = new Map<number, Phaser.GameObjects.Image>();
  private dropSprites = new Map<number, Phaser.GameObjects.Image>();
  private turretSprites = new Map<number, Phaser.GameObjects.Image>();
  private barricadeSprite?: Phaser.GameObjects.Image;
  private barricadeDamageStage: 0 | 1 | 2 = 0;
  private floatingTextPool: Phaser.GameObjects.Text[] = [];
  private crosshairGfx!: Phaser.GameObjects.Graphics;
  private minimapGfx!: Phaser.GameObjects.Graphics;
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;
  private waveBannerText?: Phaser.GameObjects.Text;
  private countdownGfx!: Phaser.GameObjects.Graphics;
  private countdownText!: Phaser.GameObjects.Text;
  private countdownSubText!: Phaser.GameObjects.Text;
  private spawnFocusLabel!: Phaser.GameObjects.Text;

  private cleanupInput?: () => void;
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

  preload(): void {
    for (const [key, url] of Object.entries(UNIT_SPRITE_URLS) as [UnitSpriteKey, string][]) {
      const texKey = getUnitTextureKey(key);
      if (!this.textures.exists(texKey)) {
        this.load.image(texKey, url);
      }
    }
    for (const [key, url] of Object.entries(PROP_SPRITE_URLS) as [PropSpriteKey, string][]) {
      const texKey = `prop-${key}`;
      if (!this.textures.exists(texKey)) {
        this.load.image(texKey, url);
      }
    }
  }

  create(): void {
    this.world = createWorldState(this.startConfig);
    this.ctx = this.createSystemContext();

    const { width, height } = this.world.mapConfig;
    const renderScale = this.getRenderScale();
    const worldZoom = this.getWorldZoom();
    this.physics.world.setBounds(0, 0, width, height);
    this.cameras.main.setBounds(0, 0, width, height);
    this.cameras.main.setZoom(renderScale * worldZoom);
    this.cameras.main.setBackgroundColor(0x0b0f0c);
    this.cameras.main.centerOn(this.world.camTargetX, this.world.camTargetY);

    this.input.mouse?.disableContextMenu();
    this.input.setDefaultCursor('crosshair');

    drawBattlefieldMarkings(this, this.world.mapConfig, this.startConfig.era, renderScale);
    this.decalGfx = this.add.graphics().setDepth(1);
    this.objectiveGfx = this.add.graphics().setDepth(2);
    this.corpsesGfx = this.add.graphics().setDepth(2.5);
    this.coverGfx = this.add.graphics().setDepth(3.2);
    this.unitsGfx = this.add.graphics().setDepth(4.8);
    this.unitOverlayGfx = this.add.graphics().setDepth(5.4);
    this.fxGfx = this.add.graphics().setDepth(7);
    this.corpseStandSprites.clear();
    this.corpseSprites.clear();
    this.unitSprites.clear();
    this.dropSprites.clear();
    this.turretSprites.clear();
    this.barricadeSprite = undefined;
    this.barricadeDamageStage = 0;
    this.floatingTextPool = [];
    this.crosshairGfx = this.add.graphics().setDepth(9);
    this.minimapGfx = this.add.graphics().setDepth(14);

    this.coverGroup = this.physics.add.staticGroup();
    this.unitGroup = this.physics.add.group();

    this.initObjectiveLabels();
    this.initCoverAndTurrets();

    const { playerSpawn } = this.world.mapConfig;
    this.world.playerUnit = spawnUnit(
      this.world,
      this.ctx,
      'ally',
      'rifleman',
      playerSpawn.x,
      playerSpawn.y,
      true,
    );
    for (const ally of this.world.mapConfig.allies) {
      spawnUnit(this.world, this.ctx, 'ally', ally.role, ally.x, ally.y, false);
    }
    spawnWave(this.world, this.ctx, 0);

    this.physics.add.collider(this.unitGroup, this.coverGroup, undefined, (objA, objB) => {
      if (this.startConfig.mode !== 'defense' || !this.world.hqZone || !this.world.playerUnit) {
        return true;
      }
      const pZone = this.world.playerUnit.zone;
      const hZone = this.world.hqZone;
      // Allow only the player to step through the barricade to scavenge dropped weapons
      if ((objA === pZone && objB === hZone) || (objA === hZone && objB === pZone)) {
        return false;
      }
      return true;
    });

    this.initOverlayTexts();
    this.setupUiCamera();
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

  private finalizeRunStats(victory: boolean) {
    const w = this.world;
    const hpRemaining = w.playerUnit ? Math.max(0, Math.round(w.playerUnit.hp)) : 0;
    const maxHp = w.playerUnit ? Math.round(w.playerUnit.maxHp) : 0;
    const hqHpRatio = w.hqMaxHp > 0 ? Math.max(0, Math.min(1, w.hqHp / w.hqMaxHp)) : 1;
    return {
      ...w.runStats,
      alertCount: w.alertCount,
      hpRemaining,
      maxHp,
      kills: w.kills,
      hqHpRatio,
      score: Math.round(w.score),
      victory,
      killsByRole: { ...w.runStats.killsByRole },
      hitsByRole: { ...w.runStats.hitsByRole },
    };
  }

  private createSystemContext(): BattleSystemContext {
    return {
      sound: this.options.sound,
      onAnnounce: (text) => this.options.onAnnounce(text),
      onVictory: () => this.options.onVictory(this.buildHudState(), this.finalizeRunStats(true)),
      onDefeat: () => this.options.onDefeat(this.buildHudState(), this.finalizeRunStats(false)),
      emitHud: () => this.emitHud(),
      finishBattle: (victory) => finishBattle(this.world, this.ctx, victory),
      triggerExplosion: (
        x,
        y,
        radius,
        maxDamage,
        coverMultiplier,
        knockback,
        fromPlayerOrAlly,
        damageSource,
      ) =>
        triggerExplosionAction(
          this.world,
          this.ctx,
          x,
          y,
          radius,
          maxDamage,
          coverMultiplier,
          knockback,
          fromPlayerOrAlly,
          damageSource,
        ),
      shakeCamera: (durationMs, intensity) => {
        if (this.options.getSettings?.().screenShake === false) return;
        this.cameras.main.shake(durationMs, intensity);
      },
      addScorchDecal: (x, y, radius) => {
        this.decalGfx.fillStyle(0x1e1812, 0.28);
        this.decalGfx.fillCircle(x, y, radius * 0.78);
        this.decalGfx.fillStyle(0x15110d, 0.42);
        this.decalGfx.fillCircle(x + 2, y + 1, radius * 0.54);
        this.decalGfx.fillCircle(x - radius * 0.24, y + radius * 0.14, radius * 0.34);
        this.decalGfx.fillCircle(x + radius * 0.2, y - radius * 0.18, radius * 0.32);
        this.decalGfx.fillStyle(0x0b0907, 0.62);
        this.decalGfx.fillCircle(x, y, radius * 0.28);
        for (let i = 0; i < 6; i += 1) {
          const ang = (i * Math.PI) / 3 + (x % 0.7);
          const dist = radius * (0.45 + ((i * 19) % 35) / 100);
          this.decalGfx.fillStyle(0x14110e, 0.5);
          this.decalGfx.fillCircle(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist, 2.2);
        }
      },
      addBloodDecal: (x, y, color, radius) => {
        this.decalGfx.fillStyle(color, 0.28);
        this.decalGfx.fillCircle(x, y, radius * 1.15);
        this.decalGfx.fillStyle(color, 0.42);
        this.decalGfx.fillCircle(x + 2, y + 1, radius * 0.72);
        for (let i = 0; i < 4; i += 1) {
          const ang = i * 1.7 + (x + y) * 0.05;
          const dist = radius * (0.7 + (i % 2) * 0.55);
          this.decalGfx.fillStyle(color, 0.36);
          this.decalGfx.fillCircle(
            x + Math.cos(ang) * dist,
            y + Math.sin(ang) * dist,
            Math.max(1.5, radius * 0.28),
          );
        }
      },
      createUnitZone: (x, y, radius) => {
        const zone = this.add.zone(x, y, radius * 2, radius * 2);
        this.unitGroup.add(zone);
        const body = zone.body as Phaser.Physics.Arcade.Body;
        body.setCircle(radius);
        body.setCollideWorldBounds(true);
        body.setBounce(0);
        return { zone, body };
      },
      removeUnitZone: (zone) => {
        this.unitGroup.remove(zone, true, true);
      },
      removeCoverZone: (zone) => {
        this.coverGroup.remove(zone, true, true);
      },
      delayCall: (delayMs, callback) => {
        this.time.delayedCall(delayMs, () => {
          if (!this.scene.isActive() || this.world.ended) return;
          callback();
        });
      },
      getTimeNowMs: () => this.time.now,
    };
  }

  private getRenderScale(): number {
    return this.scale.width / LOGICAL_WIDTH;
  }

  private getWorldZoom(): number {
    return resolveTacticalZoom(
      this.world.mapConfig.width,
      this.world.mapConfig.height,
      this.world.mapConfig.fixedCamera,
    );
  }

  private getTextResolution(): number {
    return Math.max(1, Math.ceil(this.getRenderScale()));
  }

  private initObjectiveLabels(): void {
    const mapConfig = this.world.mapConfig;
    const textRes = this.getTextResolution();
    if (mapConfig.hq) {
      const hq = mapConfig.hq;
      const hqZone = this.add.zone(hq.x, hq.y, hq.width, hq.height);
      this.physics.add.existing(hqZone, true);
      this.coverGroup.add(hqZone);
      this.world.hqZone = hqZone;
      const isBarricade = this.startConfig.mode === 'defense' && hq.height > hq.width * 2;
      if (isBarricade) {
        const bTex = ensureBarricadeTexture(this, this.startConfig.era, hq.width, hq.height, 0);
        if (bTex) {
          this.barricadeSprite = this.add
            .image(hq.x, hq.y, bTex.key)
            .setOrigin(0.5, 0.5)
            .setScale(1 / bTex.texScale)
            .setDepth(3.1);
        }
      }
      this.add
        .text(
          hq.x,
          isBarricade ? 18 : hq.y - hq.height / 2 - 22,
          isBarricade ? '방어 바리게이트' : '본부 HQ',
          {
            fontFamily: 'Pretendard, sans-serif',
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#ffe09c',
            backgroundColor: '#141a13cc',
            padding: { x: 6, y: 2 },
            resolution: textRes,
          },
        )
        .setOrigin(0.5, 0.5)
        .setDepth(6);
    } else if (mapConfig.captureZone) {
      const cz = mapConfig.captureZone;
      this.add
        .text(cz.x, cz.y - cz.radius - 16, '지휘 거점', {
          fontFamily: 'Pretendard, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#7ee6ff',
          backgroundColor: '#101c22cc',
          padding: { x: 6, y: 2 },
          resolution: textRes,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(6);
    } else if (mapConfig.extractionZone) {
      const ez = mapConfig.extractionZone;
      this.add
        .text(ez.x, ez.y - ez.radius - 16, 'EXFIL 탈출', {
          fontFamily: 'Pretendard, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#5cff9a',
          backgroundColor: '#0e1f16cc',
          padding: { x: 6, y: 2 },
          resolution: textRes,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(6);
    } else if (mapConfig.dominationPoints) {
      for (const pt of mapConfig.dominationPoints) {
        this.add
          .text(pt.x, pt.y - pt.radius - 14, pt.label, {
            fontFamily: 'Pretendard, sans-serif',
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#f5f2dc',
            backgroundColor: '#101815cc',
            padding: { x: 8, y: 2 },
            resolution: textRes,
          })
          .setOrigin(0.5, 0.5)
          .setDepth(6);
      }
    }
  }

  private initCoverAndTurrets(): void {
    for (const placement of this.world.mapConfig.covers) {
      // Upgrade sandbags to EMP-vulnerable regenerating energy barriers in Future era.
      const kind =
        this.startConfig.era === 'future' && placement.kind === 'sandbag'
          ? 'energy_barrier'
          : placement.kind;
      const isDefenseBarricade =
        this.startConfig.mode === 'defense' && placement.kind === 'sandbag';
      const entity = createCoverEntity(
        this.world.nextId++,
        { ...placement, kind },
        isDefenseBarricade ? { indestructible: true } : undefined,
      );
      const zone = this.add.zone(entity.x, entity.y, entity.width, entity.height);
      if (entity.stats.blocksMovement) {
        this.physics.add.existing(zone, true);
        this.coverGroup.add(zone);
      }
      const texInfo = entity.stats.destructible
        ? ensureCoverTexture(
            this,
            kind,
            this.startConfig.era,
            entity.width,
            entity.height,
            entity.id % 3,
          )
        : null;
      const sprite = texInfo
        ? this.add
            .image(entity.x, entity.y, texInfo.key)
            .setOrigin(0.5, 0.5)
            .setScale(1 / texInfo.texScale)
            .setDepth(3)
        : undefined;
      this.world.coverRecords.push({ entity, zone, sprite });
    }
    this.world.coverDirty = true;
    this.world.navGridDirty = true;

    for (const et of this.world.mapConfig.enemyTurrets ?? []) {
      const kind = et.kind ?? (this.startConfig.era === 'ww2' ? 'mg42_nest' : 'security');
      const isMg42 = kind === 'mg42_nest';
      const turretHp = et.hp ?? (isMg42 ? 145 : (this.world.difficulty.turretHp ?? 95));
      const damage = et.damage ?? (isMg42 ? 7 : (this.world.difficulty.turretDamage ?? 11));
      const fireIntervalMs =
        et.fireIntervalMs ?? (isMg42 ? 95 : (this.world.difficulty.turretFireIntervalMs ?? 360));
      const burstCount = et.burstCount ?? (isMg42 ? 9 : 0);
      const burstCooldownMs = et.burstCooldownMs ?? (isMg42 ? 1150 : 0);
      const spreadDeg = isMg42 ? 6.5 : 0;
      this.world.enemyTurrets.push({
        id: this.world.nextId++,
        kind,
        x: et.x,
        y: et.y,
        baseAngle: et.baseAngle,
        angle: et.baseAngle,
        sweepRad: et.sweepRad,
        sweepDir: 1,
        range: et.range,
        hp: turretHp,
        maxHp: turretHp,
        damage,
        fireIntervalMs,
        burstCount,
        burstShotsLeft: burstCount,
        burstCooldownMs,
        spreadDeg,
        cooldownMs: 300,
        flashMs: 0,
        locked: false,
        alive: true,
      });
    }
  }

  private initOverlayTexts(): void {
    const textRes = this.getTextResolution();
    this.waveBannerText = this.add
      .text(LOGICAL_WIDTH / 2 - 50, 18, this.world.waveBanner, {
        fontFamily: 'Pretendard, sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: this.startConfig.era === 'future' ? '#92f7ff' : '#ffe09c',
        backgroundColor: '#101815cc',
        padding: { x: 12, y: 5 },
        resolution: textRes,
      })
      .setOrigin(0.5, 0)
      .setDepth(12);

    this.countdownGfx = this.add.graphics().setDepth(20);
    this.countdownText = this.add
      .text(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 12, '3', {
        fontFamily: 'Pretendard, sans-serif',
        fontSize: '72px',
        fontStyle: 'bold',
        color: this.startConfig.era === 'future' ? '#62f2ff' : '#fff0b8',
        stroke: '#0b0e0a',
        strokeThickness: 6,
        resolution: textRes,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21);
    this.countdownSubText = this.add
      .text(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 + 48, this.world.waveBanner, {
        fontFamily: 'Pretendard, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ebe8d8',
        backgroundColor: '#0e130dcc',
        padding: { x: 10, y: 4 },
        resolution: textRes,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21);
    this.spawnFocusLabel = this.add
      .text(0, 0, 'YOU', {
        fontFamily: 'Pretendard, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: this.startConfig.era === 'future' ? '#62f2ff' : '#fff0b8',
        backgroundColor: '#0b0f0ae6',
        padding: { x: 6, y: 2 },
        resolution: textRes,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(22);
  }

  private setupUiCamera(): void {
    this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.uiCamera.setZoom(this.getRenderScale());
    this.uiCamera.centerOn(LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2);

    const uiObjects: Phaser.GameObjects.GameObject[] = [
      this.minimapGfx,
      this.countdownGfx,
      this.countdownText,
      this.countdownSubText,
      this.spawnFocusLabel,
    ];
    if (this.waveBannerText) uiObjects.push(this.waveBannerText);
    const uiSet = new Set(uiObjects);

    this.cameras.main.ignore(uiObjects);
    this.uiCamera.ignore(this.children.list.filter((obj) => !uiSet.has(obj)));
  }

  private getCameraWorldView(): {
    x: number;
    y: number;
    width: number;
    height: number;
    zoom: number;
  } {
    const cam = this.cameras.main;
    const worldZoom = this.getWorldZoom();
    return {
      x: cam.scrollX + (cam.width * (cam.zoom - 1)) / (2 * cam.zoom),
      y: cam.scrollY + (cam.height * (cam.zoom - 1)) / (2 * cam.zoom),
      width: LOGICAL_WIDTH / worldZoom,
      height: LOGICAL_HEIGHT / worldZoom,
      zoom: worldZoom,
    };
  }

  private bindInputListeners(): void {
    this.cleanupListeners();
    this.cleanupInput = bindBattleInput({
      scene: this,
      getWorld: () => this.world,
      unlockSound: () => this.options.sound.unlock(),
      syncAimWorldPoint: () => this.syncAimWorldPoint(),
      selectWeapon: (index) => this.selectWeapon(index),
      dropActiveWeapon: () => this.dropActiveWeapon(),
      triggerReload: () => this.triggerReload(),
      throwGrenade: () => this.throwGrenade(),
      triggerMelee: () => this.triggerMelee(),
      setSquadOrder: (order) => this.setSquadOrder(order),
      emitHud: () => this.emitHud(),
    });
  }

  private cleanupListeners(): void {
    this.cleanupInput?.();
    this.cleanupInput = undefined;
  }

  private syncAimWorldPoint(): void {
    if (!this.world.hasPointerMoved) return;
    this.cameras.main.getWorldPoint(
      this.world.pointerScreenX,
      this.world.pointerScreenY,
      this.tempWorldPoint,
    );
    this.world.aimWorldX = this.tempWorldPoint.x;
    this.world.aimWorldY = this.tempWorldPoint.y;
  }

  selectWeapon(index: number): void {
    this.options.sound.unlock();
    if (this.world.weaponController.switchTo(index)) {
      const weapon = this.world.weaponController.getActiveState().weapon;
      this.options.onAnnounce(weapon ? `${weapon.name} 장착` : '맨손 선택');
      this.emitHud();
    }
  }

  dropActiveWeapon(): void {
    this.options.sound.unlock();
    const w = this.world;
    if (w.ended || !w.playerUnit || !w.playerUnit.alive) return;
    const dropped = w.weaponController.dropActiveWeapon();
    if (!dropped) return;
    if (w.droppedWeapons.length >= 36) w.droppedWeapons.shift();
    const dropDist = 16;
    const dx = w.playerUnit.zone.x + Math.cos(w.playerUnit.facing) * dropDist;
    const dy = w.playerUnit.zone.y + Math.sin(w.playerUnit.facing) * dropDist;
    w.droppedWeapons.push({
      id: w.nextId++,
      weaponId: dropped.weapon.id,
      x: Phaser.Math.Clamp(dx, 24, w.mapConfig.width - 24),
      y: Phaser.Math.Clamp(dy, 24, w.mapConfig.height - 24),
      angle: w.playerUnit.facing,
      ammo: dropped.ammo,
      reserveAmmo: dropped.reserveAmmo,
      pickupLockMs: 900,
    });
    this.options.sound.playReload();
    this.options.onAnnounce(`${dropped.weapon.name} 버림 (맨손)`);
    this.emitHud();
  }

  triggerReload(): void {
    this.options.sound.unlock();
    if (this.world.weaponController.requestReload()) {
      this.options.sound.playReload();
      this.emitHud();
    }
  }

  throwGrenade(): void {
    this.options.sound.unlock();
    if (this.world.ended) return;
    this.world.grenadeRequested = true;
  }

  triggerMelee(): void {
    triggerMeleeAction(this.world, this.ctx);
  }

  setSquadOrder(order: SquadOrder): void {
    setSquadOrderAction(this.world, this.ctx, order);
  }

  buyUpgrade(id: UpgradeId): boolean {
    return buyUpgradeAction(this.world, this.ctx, id);
  }

  chooseSurvivalUpgrade(id: SurvivalUpgradeId): boolean {
    return chooseSurvivalUpgradeAction(this.world, this.ctx, id);
  }

  update(_time: number, rawDelta: number): void {
    const dtMs = Math.min(50, Math.max(0, rawDelta));
    const dtSec = dtMs / 1000;
    const w = this.world;

    if (w.ended) {
      updateVisualEffects(w, dtMs, dtSec);
      this.renderEffects();
      return;
    }

    if (w.countdownRemainingMs > 0) {
      w.countdownRemainingMs = Math.max(0, w.countdownRemainingMs - dtMs);
      const step = Math.ceil(w.countdownRemainingMs / 450);
      if (step > 0 && step < w.lastCountdownInt) {
        w.lastCountdownInt = step;
        this.options.sound.playCountdownTick(step);
      }
      this.renderObjectives();
      this.renderUnits();
      this.renderMinimap();
      this.renderCountdownOverlay();

      if (w.countdownRemainingMs <= 0) {
        w.goBannerTimerMs = 520;
        this.options.sound.playCountdownGo();
        this.renderCountdownOverlay();
        this.options.onReady(this.buildHudState());
      }
      return;
    }

    if (w.goBannerTimerMs > 0 || w.spawnFocusTimerMs > 0) {
      w.goBannerTimerMs = Math.max(0, w.goBannerTimerMs - dtMs);
      w.spawnFocusTimerMs = Math.max(0, w.spawnFocusTimerMs - dtMs);
      this.renderCountdownOverlay();
    }

    const player = w.playerUnit;
    if (!player || !player.alive) return;

    if (w.survival?.pendingChoices) {
      this.renderObjectives();
      this.renderUnits();
      this.renderEffects();
      this.renderMinimap();
      this.emitHud();
      return;
    }

    w.runStats.elapsedMs += dtMs;
    if (w.hqHitFlashMs > 0) w.hqHitFlashMs = Math.max(0, w.hqHitFlashMs - dtMs);
    if (this.barricadeSprite && w.mapConfig.hq && w.hqMaxHp > 0) {
      const ratio = w.hqHp / w.hqMaxHp;
      const nextStage: 0 | 1 | 2 = ratio <= 0.3 ? 2 : ratio <= 0.65 ? 1 : 0;
      if (nextStage !== this.barricadeDamageStage) {
        this.barricadeDamageStage = nextStage;
        const nextTex = ensureBarricadeTexture(
          this,
          this.startConfig.era,
          w.mapConfig.hq.width,
          w.mapConfig.hq.height,
          nextStage,
        );
        if (nextTex) {
          this.barricadeSprite.setTexture(nextTex.key);
        }
      }
      if (w.hqHitFlashMs > 0) {
        const shakeX = Math.sin(this.time.now * 0.14) * 2.2;
        this.barricadeSprite.setPosition(w.mapConfig.hq.x + shakeX, w.mapConfig.hq.y);
        this.barricadeSprite.setTint(0xffe8c2).setTintMode(Phaser.TintModes.FILL);
      } else {
        this.barricadeSprite.setPosition(w.mapConfig.hq.x, w.mapConfig.hq.y);
        this.barricadeSprite.clearTint();
      }
    }
    this.syncAimWorldPoint();

    for (const record of w.coverRecords) {
      if (stepCoverRegen(record.entity, dtMs)) {
        w.coverDirty = true;
        w.navGridDirty = true;
      }
    }

    if (w.meleeCooldownMs > 0) w.meleeCooldownMs = Math.max(0, w.meleeCooldownMs - dtMs);
    const move = this.options.input.read();
    const moveLen = Math.hypot(move.x, move.y);
    const wireMult = isInBarbedWire(w, player.zone.x, player.zone.y) ? 0.52 : 1;
    const speed = w.mapConfig.playerSpawn.speed * wireMult * (w.survival?.moveSpeedMult ?? 1);
    if (moveLen > 0) {
      player.body.setVelocity((move.x / moveLen) * speed, (move.y / moveLen) * speed);
    } else {
      player.body.setVelocity(0, 0);
    }

    if (w.survival) {
      const target = findNearestEnemy(w, player.zone.x, player.zone.y);
      if (target) {
        player.facing = Math.atan2(target.y - player.zone.y, target.x - player.zone.x);
      }
      w.weaponController.refillInfiniteAmmo();
    } else {
      player.facing = Math.atan2(w.aimWorldY - player.zone.y, w.aimWorldX - player.zone.x);
    }

    // Tick ground weapon lock timers & bare-handed automatic pickup
    for (const drop of w.droppedWeapons) {
      if (drop.pickupLockMs > 0) drop.pickupLockMs = Math.max(0, drop.pickupLockMs - dtMs);
    }
    for (const drop of w.ammoDrops) {
      if (drop.pickupLockMs > 0) drop.pickupLockMs = Math.max(0, drop.pickupLockMs - dtMs);
    }
    for (let i = w.ammoDrops.length - 1; i >= 0; i -= 1) {
      const drop = w.ammoDrops[i]!;
      if (drop.pickupLockMs > 0) continue;
      if (Math.hypot(drop.x - player.zone.x, drop.y - player.zone.y) > AMMO_PICKUP_RADIUS) continue;
      if (!w.weaponController.addAmmoPack(SURVIVAL_AMMO_PACK_RATIO)) continue;
      w.ammoDrops.splice(i, 1);
      this.options.sound.playPurchase();
      this.options.onAnnounce('탄약 보급');
      this.emitHud();
    }

    if (w.weaponController.isActiveSlotEmpty()) {
      let bestIdx = -1;
      let bestDist = 30;
      for (let i = 0; i < w.droppedWeapons.length; i += 1) {
        const drop = w.droppedWeapons[i]!;
        if (drop.pickupLockMs > 0) continue;
        const d = Math.hypot(drop.x - player.zone.x, drop.y - player.zone.y);
        if (d <= bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      if (bestIdx >= 0) {
        const drop = w.droppedWeapons[bestIdx]!;
        const spec = getWeaponById(drop.weaponId);
        if (w.weaponController.pickupIntoActiveSlot(spec, drop.ammo, drop.reserveAmmo)) {
          w.droppedWeapons.splice(bestIdx, 1);
          this.options.sound.playPurchase();
          this.options.onAnnounce(`${spec.name} 획득`);
          this.emitHud();
        }
      }
    }

    const wasEmptyHanded = w.weaponController.isActiveSlotEmpty();
    const clickPressed = w.fireJustPressed;
    const autoFire = Boolean(w.survival);
    const shot = w.weaponController.step(dtMs, player.facing, {
      held: autoFire || w.fireHeld,
      justPressed: autoFire || w.fireJustPressed,
      justReleased: autoFire ? false : w.fireJustReleased,
    });
    w.fireJustPressed = false;
    w.fireJustReleased = false;

    if (wasEmptyHanded && clickPressed) {
      triggerMeleeAction(w, this.ctx);
    } else if (shot) {
      handlePlayerShot(
        w,
        this.ctx,
        player,
        shot.weapon,
        shot.anglesRad,
        shot.damageMultiplier,
        shot.overclocked,
      );
      const extra = w.survival?.extraShots ?? 0;
      for (let i = 0; i < extra; i += 1) {
        const spread = (i + 1) * 0.16 * (i % 2 === 0 ? 1 : -1);
        handlePlayerShot(
          w,
          this.ctx,
          player,
          shot.weapon,
          shot.anglesRad.map((angle) => angle + spread),
          shot.damageMultiplier,
          shot.overclocked,
        );
      }
    } else if (!wasEmptyHanded && clickPressed) {
      const active = w.weaponController.getActiveState();
      if (
        active.weapon &&
        active.reloadingMs <= 0 &&
        active.ammo <= 0 &&
        (active.weapon.useHeat || active.reserveAmmo <= 0)
      ) {
        this.options.sound.playDryFire();
      }
    }

    if (w.grenadeCooldownMs > 0) w.grenadeCooldownMs = Math.max(0, w.grenadeCooldownMs - dtMs);
    if (w.grenadeRequested) {
      w.grenadeRequested = false;
      tryThrowGrenade(w, this.ctx, player);
    }

    updateUnits(w, this.ctx, dtMs);
    updateTurrets(w, this.ctx, dtMs);
    updateProjectiles(w, this.ctx, dtMs, dtSec);
    updateGrenades(w, this.ctx, dtMs, dtSec);
    updateVisualEffects(w, dtMs, dtSec);
    updateVampireSurvival(w, this.ctx, dtMs);
    updateModeState(w, this.ctx, dtMs);

    if (!w.mapConfig.fixedCamera) {
      const lookX = Phaser.Math.Clamp((w.aimWorldX - player.zone.x) * 0.22, -135, 135);
      const lookY = Phaser.Math.Clamp((w.aimWorldY - player.zone.y) * 0.22, -110, 110);
      const lerpFactor = Math.min(1, dtSec * 8);
      w.camTargetX = Phaser.Math.Linear(w.camTargetX, player.zone.x + lookX, lerpFactor);
      w.camTargetY = Phaser.Math.Linear(w.camTargetY, player.zone.y + lookY, lerpFactor);
      this.cameras.main.centerOn(w.camTargetX, w.camTargetY);
    }

    if (w.coverDirty) this.redrawCover();
    this.renderObjectives();
    this.renderUnits();
    this.renderEffects();
    this.renderCrosshair();
    this.renderMinimap();

    if (w.waveBannerTimerMs > 0) {
      w.waveBannerTimerMs = Math.max(0, w.waveBannerTimerMs - dtMs);
      if (this.waveBannerText) {
        this.waveBannerText.setVisible(w.waveBannerTimerMs > 0);
        this.waveBannerText.setText(w.waveBanner);
        this.waveBannerText.setAlpha(Math.min(1, w.waveBannerTimerMs / 450));
      }
    } else if (this.waveBannerText) {
      this.waveBannerText.setVisible(false);
    }

    w.hudEmitTimerMs += dtMs;
    if (w.hudEmitTimerMs >= 65) {
      w.hudEmitTimerMs = 0;
      this.emitHud();
    }
  }

  private redrawCover(): void {
    drawTacticalCover(
      this.coverGfx,
      this.world.coverRecords,
      this.world.theme,
      this.startConfig.era,
    );
    this.world.coverDirty = false;
  }

  private renderObjectives(): void {
    const w = this.world;
    drawObjectives(this.objectiveGfx, {
      mapConfig: w.mapConfig,
      theme: w.theme,
      mode: this.startConfig.mode,
      captureActive: w.captureActive,
      captureContested: w.captureContested,
      captureProgress: w.captureProgress,
      extractionActive: w.extractionActive,
      dominationState: w.dominationState,
      hqHp: w.hqHp,
      hqMaxHp: w.hqMaxHp,
      hqHitFlashMs: w.hqHitFlashMs,
      turrets: w.turrets,
      enemyTurrets: w.enemyTurrets,
      units: w.units,
      playerUnit: w.playerUnit,
      meleeTarget: findClosestMeleeTarget(w),
      meleeCooldownMs: w.meleeCooldownMs,
      timeNowMs: this.time.now,
    });

    // Sync mounted MG emplacement sprites (pivot-centered rotation + firing recoil)
    const liveTurretIds = new Set<number>();
    const mgTex =
      w.turrets.length > 0 ? ensureMgEmplacementTexture(this, this.startConfig.era) : null;
    for (const turret of w.turrets) {
      if (!mgTex) break;
      liveTurretIds.add(turret.id);
      let sprite = this.turretSprites.get(turret.id);
      if (!sprite) {
        sprite = this.add
          .image(turret.x, turret.y, mgTex.key)
          .setOrigin(0.42, 0.5)
          .setScale(1 / mgTex.texScale)
          .setDepth(4.5);
        this.turretSprites.set(turret.id, sprite);
        this.uiCamera.ignore(sprite);
      }
      const recoil = turret.recoilOffset * 3.5;
      sprite
        .setPosition(
          turret.x - Math.cos(turret.angle) * recoil,
          turret.y - Math.sin(turret.angle) * recoil,
        )
        .setRotation(turret.angle);
    }
    for (const [id, sprite] of this.turretSprites) {
      if (!liveTurretIds.has(id)) {
        sprite.destroy();
        this.turretSprites.delete(id);
      }
    }
  }

  private renderUnits(): void {
    syncBattleUnitSprites({
      scene: this,
      world: this.world,
      era: this.startConfig.era,
      timeMs: this.time.now,
      corpsesGfx: this.corpsesGfx,
      unitsGfx: this.unitsGfx,
      unitOverlayGfx: this.unitOverlayGfx,
      corpseStandSprites: this.corpseStandSprites,
      corpseSprites: this.corpseSprites,
      unitSprites: this.unitSprites,
      dropSprites: this.dropSprites,
      uiCamera: this.uiCamera,
    });
  }

  private renderEffects(): void {
    const w = this.world;
    drawEffects(this.fxGfx, {
      projectiles: w.projectiles,
      beams: w.beams,
      lightningBolts: w.lightningBolts,
      grenades: w.grenades,
      throwableSpec: w.throwableSpec,
      shellCasings: w.shellCasings,
      muzzleFlashes: w.muzzleFlashes,
      explosions: w.explosions,
      particles: w.particles,
      noiseRings: w.noiseRings,
      meleeSlashes: w.meleeSlashes,
    });
    this.renderFloatingTexts();
  }

  private renderFloatingTexts(): void {
    const texts = this.world.floatingTexts;
    while (this.floatingTextPool.length < texts.length) {
      const label = this.add
        .text(0, 0, '', {
          fontFamily: 'Pretendard, sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#fff4d6',
          stroke: '#0d100c',
          strokeThickness: 3,
          resolution: this.getTextResolution(),
        })
        .setOrigin(0.5, 0.5)
        .setDepth(8.5)
        .setVisible(false);
      this.uiCamera.ignore(label);
      this.floatingTextPool.push(label);
    }
    for (let i = 0; i < this.floatingTextPool.length; i += 1) {
      const label = this.floatingTextPool[i]!;
      const ft = texts[i];
      if (!ft) {
        if (label.visible) label.setVisible(false);
        continue;
      }
      const alpha = Math.max(0, Math.min(1, ft.lifeMs / (ft.maxLifeMs * 0.55)));
      label
        .setVisible(true)
        .setPosition(ft.x, ft.y)
        .setText(ft.text)
        .setColor(ft.color)
        .setScale(ft.scale)
        .setAlpha(alpha);
    }
  }

  private renderCrosshair(): void {
    const w = this.world;
    drawCrosshair(
      this.crosshairGfx,
      w.hasPointerMoved,
      w.ended,
      w.aimWorldX,
      w.aimWorldY,
      w.weaponController.getActiveState(),
      w.weaponController.getModifiers().reloadSpeedMultiplier,
    );
  }

  private renderCountdownOverlay(): void {
    const w = this.world;
    const player = w.playerUnit;
    const view = this.getCameraWorldView();
    drawCountdownOverlay({
      gfx: this.countdownGfx,
      countdownText: this.countdownText,
      countdownSubText: this.countdownSubText,
      spawnFocusLabel: this.spawnFocusLabel,
      width: LOGICAL_WIDTH,
      height: LOGICAL_HEIGHT,
      era: this.startConfig.era,
      countdownRemainingMs: w.countdownRemainingMs,
      goBannerTimerMs: w.goBannerTimerMs,
      spawnFocusTimerMs: w.spawnFocusTimerMs,
      timeNowMs: this.time.now,
      playerScreenX: player ? (player.zone.x - view.x) * view.zoom : undefined,
      playerScreenY: player ? (player.zone.y - view.y) * view.zoom : undefined,
      playerRadius: player ? player.radius * view.zoom : undefined,
      waveBanner: w.waveBanner,
    });
  }

  private renderMinimap(): void {
    if (this.options.getSettings?.().showMinimap === false) {
      this.minimapGfx.clear();
      return;
    }
    const w = this.world;
    const view = this.getCameraWorldView();
    w.minimapCorner = drawMinimap(this.minimapGfx, {
      mapConfig: w.mapConfig,
      coverRecords: w.coverRecords,
      captureActive: w.captureActive,
      extractionActive: w.extractionActive,
      dominationState: w.dominationState,
      turrets: w.turrets,
      enemyTurrets: w.enemyTurrets,
      units: w.units,
      playerUnit: w.playerUnit,
      viewportWidth: LOGICAL_WIDTH,
      viewportHeight: LOGICAL_HEIGHT,
      cameraScrollX: view.x,
      cameraScrollY: view.y,
      currentCorner: w.minimapCorner,
      worldView: { x: view.x, y: view.y, width: view.width, height: view.height },
      worldZoom: view.zoom,
      era: this.startConfig.era,
      timeNowMs: this.time.now,
    });
  }

  private emitHud(): void {
    this.options.onHudUpdate(this.buildHudState());
  }

  private buildHudState(): BattleHudState {
    const w = this.world;
    let nearbyDropName: string | null = null;
    if (w.playerUnit && w.playerUnit.alive) {
      let bestDist = 36;
      for (const drop of w.droppedWeapons) {
        const d = Math.hypot(drop.x - w.playerUnit.zone.x, drop.y - w.playerUnit.zone.y);
        if (d <= bestDist) {
          bestDist = d;
          nearbyDropName = getWeaponById(drop.weaponId).name;
        }
      }
      for (const drop of w.ammoDrops) {
        const d = Math.hypot(drop.x - w.playerUnit.zone.x, drop.y - w.playerUnit.zone.y);
        if (d <= bestDist) {
          bestDist = d;
          nearbyDropName = '탄약 상자';
        }
      }
    }
    return buildHudSnapshot({
      startConfig: this.startConfig,
      mapConfig: w.mapConfig,
      throwableSpec: w.throwableSpec,
      weaponController: w.weaponController,
      economy: w.economy,
      dominationState: w.dominationState,
      playerHp: w.playerUnit?.hp ?? 0,
      playerMaxHp: w.playerUnit?.maxHp ?? w.mapConfig.playerSpawn.hp,
      grenadesLeft: w.grenadesLeft,
      squadOrder: w.squadOrder,
      waveIndex: w.waveIndex,
      enemiesRemaining: countAlive(w, 'enemy'),
      alliesAlive: countAlive(w, 'ally'),
      kills: w.kills,
      score: w.score,
      waveBanner: w.waveBanner,
      captureProgress: w.captureProgress,
      captureActive: w.captureActive,
      captureContested: w.captureContested,
      hqHp: w.hqHp,
      hqMaxHp: w.hqMaxHp,
      hvtRemaining: countAliveHvts(w),
      hvtTotal: w.hvtTotal,
      extractionActive: w.extractionActive,
      stealthAlert: getHighestAlertState(w),
      meleeReady: w.meleeCooldownMs <= 0,
      meleeInRange: Boolean(findClosestMeleeTarget(w)),
      meleeCooldownRatio: Math.max(0, Math.min(1, w.meleeCooldownMs / MELEE_SPEC.cooldownMs)),
      grenadeCooldownRatio: Math.max(
        0,
        Math.min(1, w.grenadeCooldownMs / Math.max(1, w.throwableSpec.cooldownMs)),
      ),
      nearbyDropName,
      hasSquadAllies: w.mapConfig.allies.length > 0,
      survival: w.survival
        ? {
            remainingMs: Math.max(0, w.survival.durationMs - w.survival.elapsedMs),
            durationMs: w.survival.durationMs,
            level: w.survival.level,
            xp: w.survival.xp,
            xpToNext: w.survival.xpToNext,
            choices: w.survival.pendingChoices,
          }
        : null,
    });
  }
}
