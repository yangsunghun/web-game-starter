import Phaser from 'phaser';
import type { DirectionInput } from '../core/direction-input';
import type { Stage } from '../stages';
import { Drone } from './drone';
import { stationFrame, stationTexture, stationTile } from './station-art';

type PlaySceneOptions = {
  getStage: () => Stage;
  input: DirectionInput;
  onReady: () => void;
  onLoadError: () => void;
  onProgress: (score: number, collected: number) => void;
  onTime: (seconds: number) => void;
  onTimeout: () => void;
  onCaught: () => void;
  onComplete: (score: number) => void;
};

export class PlayScene extends Phaser.Scene {
  private player?: Phaser.Physics.Arcade.Image;
  private collected = 0;
  private completed = false;
  private remaining = 0;
  private clockStarted = false;
  private drones: Drone[] = [];
  private exitHatch?: Phaser.GameObjects.Image;
  private exitStatus?: Phaser.GameObjects.Text;
  private level: Stage;

  constructor(private readonly options: PlaySceneOptions) {
    super('play');
    this.level = options.getStage();
  }

  preload() {
    if (!this.textures.exists(stationTexture)) {
      this.load.spritesheet(stationTexture, this.options.getStage().config.player.image, {
        frameWidth: stationTile,
        frameHeight: stationTile,
      });
    }
  }

  create() {
    this.level = this.options.getStage();
    this.player = undefined;
    this.collected = 0;
    this.completed = false;
    this.remaining = this.level.config.roundSeconds * 1000;
    this.clockStarted = false;
    this.drones = [];

    if (!this.textures.exists(stationTexture)) {
      this.options.onLoadError();
      return;
    }

    const { map, config } = this.level;
    const tileSize = config.tileSize;
    const center = (index: number) => (index + 0.5) * tileSize;
    this.drawStation();

    const player = this.physics.add.image(
      center(map.start.column),
      center(map.start.row),
      stationTexture,
      stationFrame.diver,
    );
    player
      .setDisplaySize(tileSize * 0.73, tileSize * 0.73)
      .setDepth(2)
      .setCollideWorldBounds(true);
    player.setBodySize(player.width * 0.68, player.height * 0.68);
    this.player = player;

    const walls = this.physics.add.staticGroup();
    for (const { column, row } of map.walls) {
      const x = center(column);
      const y = center(row);
      const block = this.add.zone(x, y, tileSize, tileSize);
      walls.add(block);
    }
    this.physics.add.collider(player, walls);

    for (const { column, row } of map.crystals) {
      const x = center(column);
      const y = center(row);
      const signal = this.add
        .image(x, y, stationTexture, stationFrame.signal)
        .setDisplaySize(tileSize * 0.72, tileSize * 0.72);
      const crystal = this.add.zone(x, y, tileSize * 0.29, tileSize * 0.29);
      this.physics.add.existing(crystal, true);
      const collider = this.physics.add.overlap(player, crystal, () => {
        if (!crystal.active || this.completed) return;
        collider.destroy();
        crystal.destroy();
        signal.destroy();
        this.collectCrystal();
      });
    }

    const exitX = center(config.exit.column);
    const exitY = center(config.exit.row);
    this.exitHatch = this.add
      .image(exitX, exitY, stationTexture, stationFrame.hatch)
      .setDisplaySize(tileSize * 0.94, tileSize * 0.94);
    const rightEdge = config.exit.column === map.columns - 2;
    this.exitStatus = this.add
      .text(exitX + ((rightEdge ? -1 : 1) * tileSize) / 2, exitY, 'EXIT', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#efba80',
      })
      .setOrigin(rightEdge ? 1 : 0, 0.5);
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
    const movement = this.options.input.read();
    const { x, y } = movement;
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
    const { player, roundSeconds } = this.level.config;
    const elapsed = roundSeconds * 1000 - this.remaining;
    if (this.drones.some((drone) => drone.advance(delta, elapsed, avatar, movement))) {
      this.finish();
      this.options.onCaught();
      return;
    }
    const scale = x && y ? Math.SQRT1_2 : 1;
    avatar.setVelocity(x * player.speed * scale, y * player.speed * scale);
    if (x !== 0) avatar.setFlipX(x < 0);
    const stride = (x || y) && Math.floor(elapsed / 120) % 2;
    avatar.setFrame(stride ? stationFrame.diverStride : stationFrame.diver, false, false);
  }

  private collectCrystal() {
    this.collected += 1;
    const score = this.collected * this.level.config.pointsPerCrystal;
    this.options.onProgress(score, this.collected);
    if (this.collected === this.level.map.crystals.length) {
      this.exitHatch?.setFrame(stationFrame.hatchOpen, false, false);
      this.exitStatus?.setColor('#a8ffed');
    }
  }

  private finish() {
    this.completed = true;
    this.player?.setVelocity(0, 0);
  }

  private drawStation() {
    const { map, config } = this.level;
    const key = 'station-layout';
    const existing = this.textures.get(key);
    const layout =
      existing instanceof Phaser.Textures.CanvasTexture
        ? existing
        : this.textures.createCanvas(key, map.columns * stationTile, map.rows * stationTile);
    if (!layout) throw new Error('중계소 타일을 그릴 수 없습니다.');
    for (let row = 0; row < map.rows; row += 1) {
      for (let column = 0; column < map.columns; column += 1) {
        const pattern = (row * 11 + column * 7) % 29;
        const floor =
          pattern === 0
            ? stationFrame.grate
            : pattern % 2
              ? stationFrame.floor
              : stationFrame.floorAlt;
        const frame = config.map[row]?.[column] === '#' ? stationFrame.wall : floor;
        layout.drawFrame(stationTexture, frame, column * stationTile, row * stationTile, false);
      }
    }
    layout.refresh();
    this.add
      .image(0, 0, key)
      .setOrigin(0)
      .setDisplaySize(map.columns * config.tileSize, map.rows * config.tileSize);
  }
}
