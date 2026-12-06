import Phaser from 'phaser';
import type { DirectionInput } from '../core/direction-input';
import type { TileMap } from '../core/tile-map';
import type { gameConfig } from '../game-config';
import { Drone } from './drone';

type PlaySceneOptions = {
  config: typeof gameConfig;
  map: TileMap;
  input: DirectionInput;
  onReady: () => void;
  onLoadError: () => void;
  onProgress: (score: number, collected: number) => void;
  onTime: (seconds: number) => void;
  onTimeout: () => void;
  onCaught: () => void;
  onComplete: (score: number) => void;
};

const playerTexture = 'starter-player';

export class PlayScene extends Phaser.Scene {
  private player?: Phaser.Physics.Arcade.Image;
  private collected = 0;
  private completed = false;
  private remaining = 0;
  private clockStarted = false;
  private drones: Drone[] = [];
  private exitHalo?: Phaser.GameObjects.Arc;
  private exitLabel?: Phaser.GameObjects.Text;
  private exitStatus?: Phaser.GameObjects.Text;

  constructor(private readonly options: PlaySceneOptions) {
    super('play');
  }

  preload() {
    if (!this.textures.exists(playerTexture)) {
      this.load.image(playerTexture, this.options.config.player.image);
    }
  }

  create() {
    this.player = undefined;
    this.collected = 0;
    this.completed = false;
    this.remaining = this.options.config.roundSeconds * 1000;
    this.clockStarted = false;
    this.drones = [];

    if (!this.textures.exists(playerTexture)) {
      this.options.onLoadError();
      return;
    }

    const { map, config } = this.options;
    const tileSize = config.tileSize;
    const center = (index: number) => (index + 0.5) * tileSize;
    this.drawFloor();

    const player = this.physics.add.image(
      center(map.start.column),
      center(map.start.row),
      playerTexture,
    );
    player
      .setDisplaySize(tileSize * 0.73, tileSize * 0.73)
      .setDepth(2)
      .setCollideWorldBounds(true);
    player.setBodySize(player.width * 0.68, player.height * 0.68);
    this.player = player;
    player.setTint(0xcaffff);

    const walls = this.physics.add.staticGroup();
    for (const { column, row } of map.walls) {
      const block = this.add.rectangle(center(column), center(row), tileSize, tileSize, 0x142c42);
      block.setStrokeStyle(1, 0x284965);
      walls.add(block);
    }
    this.physics.add.collider(player, walls);

    for (const { column, row } of map.crystals) {
      const x = center(column);
      const y = center(row);
      const halo = this.add.circle(x, y, tileSize * 0.34, 0x5fffe1, 0.2);
      const crystal = this.add.rectangle(x, y, tileSize * 0.29, tileSize * 0.29, 0x61ffe0);
      crystal.setAngle(45).setStrokeStyle(2, 0xcbfff5);
      this.physics.add.existing(crystal, true);
      const collider = this.physics.add.overlap(player, crystal, () => {
        if (!crystal.active || this.completed) return;
        collider.destroy();
        crystal.destroy();
        halo.destroy();
        this.collectCrystal();
      });
    }

    const exitX = center(config.exit.column);
    const exitY = center(config.exit.row);
    this.exitHalo = this.add.circle(exitX, exitY, tileSize * 0.39, 0x4c2946, 0.65);
    this.exitHalo.setStrokeStyle(2, 0xff91bc);
    this.exitLabel = this.add
      .text(exitX, exitY, '×', {
        fontFamily: 'monospace',
        fontSize: '19px',
        color: '#ffd1e5',
      })
      .setOrigin(0.5);
    this.exitStatus = this.add
      .text(exitX + tileSize / 2, exitY, 'EXIT', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#ffabd0',
      })
      .setOrigin(0, 0.5);
    const exit = this.add.zone(exitX, exitY, tileSize * 0.7, tileSize * 0.7);
    this.physics.add.existing(exit, true);
    this.physics.add.overlap(player, exit, () => {
      if (this.completed || this.collected !== map.crystals.length) return;
      this.finish();
      this.options.onComplete(
        this.collected * config.pointsPerCrystal + Math.ceil(this.remaining / 1000) * 10,
      );
    });

    this.drones = config.drones.map((drone) => new Drone(this, config.map, tileSize, drone));
    this.options.onReady();
    this.options.onTime(config.roundSeconds);
  }

  update(_time: number, delta: number) {
    const avatar = this.player;
    if (!avatar || this.completed) return;
    const { x, y } = this.options.input.read();
    if (x || y) this.clockStarted = true;
    if (!this.clockStarted) return;
    const previousSecond = Math.ceil(this.remaining / 1000);
    this.remaining = Math.max(0, this.remaining - delta);
    const seconds = Math.ceil(this.remaining / 1000);
    if (seconds !== previousSecond) this.options.onTime(seconds);
    if (this.remaining === 0) {
      this.finish();
      this.options.onTimeout();
      return;
    }
    const { player, roundSeconds } = this.options.config;
    const elapsed = roundSeconds * 1000 - this.remaining;
    if (this.drones.some((drone) => drone.advance(delta, elapsed, avatar))) {
      this.finish();
      this.options.onCaught();
      return;
    }
    const scale = x && y ? Math.SQRT1_2 : 1;
    avatar.setVelocity(x * player.speed * scale, y * player.speed * scale);
  }

  private collectCrystal() {
    this.collected += 1;
    const score = this.collected * this.options.config.pointsPerCrystal;
    this.options.onProgress(score, this.collected);
    if (this.collected === this.options.map.crystals.length) {
      this.exitHalo?.setFillStyle(0x156855, 0.8).setStrokeStyle(2, 0x69ffe1);
      this.exitLabel?.setText('↓').setColor('#a8ffed');
      this.exitStatus?.setColor('#a8ffed');
    }
  }

  private finish() {
    this.completed = true;
    this.player?.setVelocity(0, 0);
  }

  private drawFloor() {
    const { map, config } = this.options;
    const tileSize = config.tileSize;
    const floor = this.add.graphics();

    for (let row = 0; row < map.rows; row += 1) {
      for (let column = 0; column < map.columns; column += 1) {
        const x = column * tileSize;
        const y = row * tileSize;
        floor.fillStyle((row + column) % 2 ? 0x0a1626 : 0x0e1d2f);
        floor.fillRect(x, y, tileSize, tileSize);
        floor.fillStyle(0x3c6489, 0.5);
        floor.fillRect(x + 3, y + 3, 2, 2);
      }
    }
  }
}
