import Phaser from 'phaser';
import { createCoverEntity, stepCoverRegen } from '../core/cover/cover-system';
import { DEFAULT_LOADOUT, validateLoadout } from '../core/loadout/loadout';
import type { UpgradeId } from '../core/modes/defense-economy';
import { UNIT_SPRITE_URLS, type UnitSpriteKey } from '../domain/art-assets';
import type { SquadOrder } from '../domain/types';
import { getWeaponById } from '../domain/weapons';
import { buildHudState as buildHudSnapshot } from './hud-builder';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '../core/render-scale';
import { drawTacticalCover } from './renderers/cover-renderer';
import { ensureCoverTexture } from './renderers/cover-textures';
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
import {
  drawSoldierOverlay,
  drawSoldierUnderlay,
  type SoldierRenderInput,
} from './renderers/soldier-renderer';
import {
  ensureDroppedWeaponTexture,
  ensureSoldierTexture,
  getUnitDisplaySize,
  getUnitTextureKey,
  resolveUnitSpriteKey,
  SOLDIER_TEX_SCALE,
} from './renderers/soldier-textures';
import { updateVisualEffects } from './systems/fx-system';
import { finishBattle, updateModeState } from './systems/mode-system';
import {
  handlePlayerShot,
  triggerExplosion as triggerExplosionAction,
  tryThrowGrenade,
  updateGrenades,
  updateProjectiles,
} from './systems/projectile-system';
import { updateTurrets } from './systems/turret-system';
import {
  buyUpgrade as buyUpgradeAction,
  setSquadOrder as setSquadOrderAction,
  spawnUnit,
  spawnWave,
  triggerMelee as triggerMeleeAction,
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
  private coverGfx!: Phaser.GameObjects.Graphics;
  private unitsGfx!: Phaser.GameObjects.Graphics;
  private unitOverlayGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private unitSprites = new Map<number, Phaser.GameObjects.Image>();
  private dropSprites = new Map<number, Phaser.GameObjects.Image>();
  private crosshairGfx!: Phaser.GameObjects.Graphics;
  private minimapGfx!: Phaser.GameObjects.Graphics;
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;
  private waveBannerText?: Phaser.GameObjects.Text;
  private countdownGfx!: Phaser.GameObjects.Graphics;
  private countdownText!: Phaser.GameObjects.Text;
  private countdownSubText!: Phaser.GameObjects.Text;
  private spawnFocusLabel!: Phaser.GameObjects.Text;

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

  preload(): void {
    for (const [key, url] of Object.entries(UNIT_SPRITE_URLS) as [UnitSpriteKey, string][]) {
      const texKey = getUnitTextureKey(key);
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
    this.physics.world.setBounds(0, 0, width, height);
    this.cameras.main.setBounds(0, 0, width, height);
    this.cameras.main.setZoom(renderScale);
    this.cameras.main.centerOn(this.world.camTargetX, this.world.camTargetY);

    this.input.mouse?.disableContextMenu();
    this.input.setDefaultCursor('crosshair');

    drawBattlefieldMarkings(this, this.world.mapConfig, this.startConfig.era, renderScale);
    this.decalGfx = this.add.graphics().setDepth(1);
    this.objectiveGfx = this.add.graphics().setDepth(2);
    this.coverGfx = this.add.graphics().setDepth(3.2);
    this.unitsGfx = this.add.graphics().setDepth(4.8);
    this.unitOverlayGfx = this.add.graphics().setDepth(5.4);
    this.fxGfx = this.add.graphics().setDepth(7);
    this.unitSprites.clear();
    this.dropSprites.clear();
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

    this.physics.add.collider(this.unitGroup, this.coverGroup);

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
      shakeCamera: (durationMs, intensity) => this.cameras.main.shake(durationMs, intensity),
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
      this.add
        .text(hq.x, hq.y - hq.height / 2 - 22, '본부 HQ', {
          fontFamily: 'Pretendard, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#ffe09c',
          backgroundColor: '#141a13cc',
          padding: { x: 6, y: 2 },
          resolution: textRes,
        })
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

    for (const et of this.world.mapConfig.enemyTurrets ?? []) {
      const turretHp = this.world.difficulty.turretHp ?? 95;
      this.world.enemyTurrets.push({
        id: this.world.nextId++,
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

  private getCameraViewOrigin(): { x: number; y: number } {
    const cam = this.cameras.main;
    return {
      x: cam.scrollX + (cam.width * (cam.zoom - 1)) / (2 * cam.zoom),
      y: cam.scrollY + (cam.height * (cam.zoom - 1)) / (2 * cam.zoom),
    };
  }

  private bindInputListeners(): void {
    this.cleanupListeners();

    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    this.input.on('wheel', this.handleWheel, this);

    this.keydownHandler = (event: KeyboardEvent) => {
      if (this.world.ended || !this.scene.isActive()) return;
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
        if (num >= 1 && num <= this.world.activeWeapons.length) {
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
        case 'KeyQ':
          event.preventDefault();
          this.dropActiveWeapon();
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
    this.world.hasPointerMoved = true;
    this.world.pointerScreenX = pointer.x;
    this.world.pointerScreenY = pointer.y;
    this.syncAimWorldPoint();
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    this.options.sound.unlock();
    this.world.hasPointerMoved = true;
    this.world.pointerScreenX = pointer.x;
    this.world.pointerScreenY = pointer.y;
    this.syncAimWorldPoint();

    if (this.world.ended) return;
    if (pointer.rightButtonDown() || pointer.button === 2) {
      this.world.grenadeRequested = true;
    } else if (pointer.button === 0) {
      this.world.fireHeld = true;
      this.world.fireJustPressed = true;
    }
  }

  private handlePointerUp(pointer: Phaser.Input.Pointer): void {
    if (pointer.button === 0) {
      this.world.fireHeld = false;
      this.world.fireJustReleased = true;
    }
  }

  private handleWheel(
    _pointer: Phaser.Input.Pointer,
    _gameObjects: Phaser.GameObjects.GameObject[],
    _deltaX: number,
    deltaY: number,
  ): void {
    if (this.world.ended || deltaY === 0) return;
    const step = deltaY > 0 ? 1 : -1;
    if (this.world.weaponController.cycle(step)) {
      this.emitHud();
    }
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

    w.runStats.elapsedMs += dtMs;
    if (w.hqHitFlashMs > 0) w.hqHitFlashMs = Math.max(0, w.hqHitFlashMs - dtMs);
    this.syncAimWorldPoint();

    for (const record of w.coverRecords) {
      if (stepCoverRegen(record.entity, dtMs)) w.coverDirty = true;
    }

    if (w.meleeCooldownMs > 0) w.meleeCooldownMs = Math.max(0, w.meleeCooldownMs - dtMs);
    const move = this.options.input.read();
    const moveLen = Math.hypot(move.x, move.y);
    const wireMult = isInBarbedWire(w, player.zone.x, player.zone.y) ? 0.52 : 1;
    const speed = w.mapConfig.playerSpawn.speed * wireMult;
    if (moveLen > 0) {
      player.body.setVelocity((move.x / moveLen) * speed, (move.y / moveLen) * speed);
    } else {
      player.body.setVelocity(0, 0);
    }

    player.facing = Math.atan2(w.aimWorldY - player.zone.y, w.aimWorldX - player.zone.x);

    // Tick ground weapon lock timers & bare-handed automatic pickup
    for (const drop of w.droppedWeapons) {
      if (drop.pickupLockMs > 0) drop.pickupLockMs = Math.max(0, drop.pickupLockMs - dtMs);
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
    const shot = w.weaponController.step(dtMs, player.facing, {
      held: w.fireHeld,
      justPressed: w.fireJustPressed,
      justReleased: w.fireJustReleased,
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
    updateModeState(w, this.ctx, dtMs);

    if (!w.mapConfig.fixedCamera) {
      const lookX = Phaser.Math.Clamp((w.aimWorldX - player.zone.x) * 0.16, -78, 78);
      const lookY = Phaser.Math.Clamp((w.aimWorldY - player.zone.y) * 0.16, -54, 54);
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
  }

  private renderUnits(): void {
    const g = this.unitsGfx;
    const og = this.unitOverlayGfx;
    g.clear();
    og.clear();

    const w = this.world;
    const activeSlot = w.weaponController.getActiveState();
    const activeWeapon = activeSlot.weapon;
    const chargeRatio = activeWeapon?.chargeMs ? activeSlot.chargeMs / activeWeapon.chargeMs : 0;
    const timeMs = this.time.now;
    const emptyHand = activeWeapon === null;

    // Draw dropped enemy/player weapons with cached 2x Canvas2D sprites
    const liveDropIds = new Set<number>();
    for (const drop of w.droppedWeapons) {
      liveDropIds.add(drop.id);
      const pulse = 0.5 + 0.5 * Math.sin(timeMs * 0.008 + drop.id);
      g.fillStyle(0x060805, 0.38);
      g.fillEllipse(drop.x + 2, drop.y + 3, 24, 10);
      g.lineStyle(
        emptyHand ? 2 : 1.1,
        emptyHand ? 0x92f7b0 : 0xf0c96e,
        emptyHand ? 0.48 + pulse * 0.45 : 0.24 + pulse * 0.18,
      );
      g.strokeCircle(drop.x, drop.y, emptyHand ? 15 + pulse * 3 : 12);

      let ds = this.dropSprites.get(drop.id);
      if (!ds) {
        const key = ensureDroppedWeaponTexture(this, drop.weaponId);
        if (key) {
          ds = this.add.image(drop.x, drop.y, key).setOrigin(0.5, 0.5).setScale(0.5).setDepth(3.8);
          this.dropSprites.set(drop.id, ds);
          this.uiCamera.ignore(ds);
        }
      }
      if (ds) {
        ds.setPosition(drop.x, drop.y).setRotation(drop.angle);
      }
    }
    for (const [id, sprite] of this.dropSprites) {
      if (!liveDropIds.has(id)) {
        sprite.destroy();
        this.dropSprites.delete(id);
      }
    }

    // Draw soldiers using cached 2x Canvas2D miniatures + animated underlay/overlay
    const liveUnitIds = new Set<number>();
    for (const unit of w.units) {
      if (!unit.alive) continue;
      liveUnitIds.add(unit.id);

      const weaponId = unit.isPlayer ? (activeWeapon?.id ?? null) : unit.weaponId;
      const hover = unit.role === 'drone' ? Math.sin(timeMs * 0.012 + unit.zone.x * 0.1) * 2.5 : 0;
      const kick = unit.recoilOffset * 4.0;
      const sway = Math.cos(unit.walkPhase) * 0.85 * unit.walkIntensity;
      const cos = Math.cos(unit.facing);
      const sin = Math.sin(unit.facing);

      const renderInput: SoldierRenderInput = {
        x: unit.zone.x,
        y: unit.zone.y,
        radius: unit.radius,
        facing: unit.facing,
        team: unit.team,
        role: unit.role,
        isPlayer: unit.isPlayer,
        era: this.startConfig.era,
        theater: w.mapConfig.theater,
        hvt: unit.hvt,
        weaponId,
        walkPhase: unit.walkPhase,
        walkIntensity: unit.walkIntensity,
        recoilOffset: unit.recoilOffset,
        isReloading: unit.isPlayer && activeSlot.reloadingMs > 0,
        chargeRatio: unit.isPlayer ? chargeRatio : 0,
        hitFlash: unit.hitFlashMs > 0,
        burning: unit.burnRemainingMs > 0,
        stunned: unit.stunRemainingMs > 0,
        hpRatio: unit.maxHp > 0 ? unit.hp / unit.maxHp : 0,
        shieldRatio: unit.maxShieldHp > 0 ? unit.shieldHp / unit.maxShieldHp : 0,
        cloaked: unit.cloaked,
        showHpBar:
          unit.hp < unit.maxHp ||
          unit.shieldHp > 0 ||
          unit.role === 'heavy' ||
          unit.role === 'shield_heavy',
        timeMs,
      };

      drawSoldierUnderlay(g, renderInput);

      const usePainted = weaponId !== null;
      const paintedKey = usePainted
        ? getUnitTextureKey(resolveUnitSpriteKey(this.startConfig.era, unit.team, unit.role))
        : null;
      const hasPainted = Boolean(paintedKey && this.textures.exists(paintedKey));
      const texKey = hasPainted
        ? paintedKey
        : ensureSoldierTexture(this, {
            era: this.startConfig.era,
            team: unit.team,
            role: unit.role,
            theater: w.mapConfig.theater,
            hvt: unit.hvt,
            isPlayer: unit.isPlayer,
            weaponId,
          });
      const displaySize = getUnitDisplaySize(unit.role, unit.isPlayer);

      let sprite = this.unitSprites.get(unit.id);
      if (!sprite && texKey) {
        sprite = this.add.image(unit.zone.x, unit.zone.y, texKey).setOrigin(0.5, 0.5).setDepth(5);
        if (hasPainted) sprite.setDisplaySize(displaySize, displaySize);
        else sprite.setScale(1 / SOLDIER_TEX_SCALE);
        this.unitSprites.set(unit.id, sprite);
        this.uiCamera.ignore(sprite);
      }
      if (sprite && texKey) {
        if (sprite.texture.key !== texKey) sprite.setTexture(texKey);
        if (hasPainted) sprite.setDisplaySize(displaySize, displaySize);
        else sprite.setScale(1 / SOLDIER_TEX_SCALE);
        const sx = unit.zone.x - cos * kick - sin * sway;
        const sy = unit.zone.y + hover - sin * kick + cos * sway;
        sprite.setPosition(sx, sy).setRotation(unit.facing);
        sprite.setAlpha(unit.cloaked && unit.hitFlashMs <= 0 ? 0.28 : 1);
        if (unit.hitFlashMs > 0) sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
        else sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }

      drawSoldierOverlay(og, renderInput);
    }

    for (const [id, sprite] of this.unitSprites) {
      if (!liveUnitIds.has(id)) {
        sprite.destroy();
        this.unitSprites.delete(id);
      }
    }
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
    const view = this.getCameraViewOrigin();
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
      playerScreenX: player ? player.zone.x - view.x : undefined,
      playerScreenY: player ? player.zone.y - view.y : undefined,
      playerRadius: player?.radius,
      waveBanner: w.waveBanner,
    });
  }

  private renderMinimap(): void {
    const w = this.world;
    const view = this.getCameraViewOrigin();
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
      worldView: { x: view.x, y: view.y, width: LOGICAL_WIDTH, height: LOGICAL_HEIGHT },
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
      nearbyDropName,
      hasSquadAllies: w.mapConfig.allies.length > 0,
    });
  }
}
