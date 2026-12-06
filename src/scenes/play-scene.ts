import Phaser from 'phaser';
import type { DirectionInput } from '../core/direction-input';
import type { TileMap } from '../core/tile-map';
import type { GameSettings } from '../core/game-settings';

type PlaySceneOptions = {
  config: GameSettings;
  map: TileMap;
  input: DirectionInput;
  onReady: () => void;
  onLoadError: () => void;
  onProgress: (score: number, collected: number) => void;
  onComplete: (score: number) => void;
};

const playerTexture = 'starter-player';

export class PlayScene extends Phaser.Scene {
  private player?: Phaser.Physics.Arcade.Image;
  private collected = 0;
  private completed = false;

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

    const walls = this.physics.add.staticGroup();
    for (const { column, row } of map.walls) {
      const block = this.add.rectangle(center(column), center(row), tileSize, tileSize, 0x213847);
      block.setStrokeStyle(1, 0x3a5363);
      walls.add(block);
    }
    this.physics.add.collider(player, walls);

    for (const { column, row } of map.crystals) {
      const x = center(column);
      const y = center(row);
      const halo = this.add.circle(x, y, tileSize * 0.34, 0xffd585, 0.12);
      const crystal = this.add.rectangle(x, y, tileSize * 0.29, tileSize * 0.29, 0xffd585);
      crystal.setAngle(45).setStrokeStyle(2, 0xffedbd);
      this.physics.add.existing(crystal, true);
      const collider = this.physics.add.overlap(player, crystal, () => {
        if (!crystal.active || this.completed) return;
        collider.destroy();
        crystal.destroy();
        halo.destroy();
        this.collectCrystal();
      });
    }

    this.options.onReady();
  }

  update() {
    if (!this.player || this.completed) return;
    const { x, y } = this.options.input.read();
    const speed = this.options.config.player.speed;
    const scale = x && y ? Math.SQRT1_2 : 1;
    this.player.setVelocity(x * speed * scale, y * speed * scale);
  }

  private collectCrystal() {
    this.collected += 1;
    const score = this.collected * this.options.config.pointsPerCrystal;
    this.options.onProgress(score, this.collected);
    if (this.collected === this.options.map.crystals.length) {
      this.completed = true;
      this.player?.setVelocity(0, 0);
      this.options.onComplete(score);
    }
  }

  private drawFloor() {
    const { map, config } = this.options;
    const tileSize = config.tileSize;
    const floor = this.add.graphics();

    for (let row = 0; row < map.rows; row += 1) {
      for (let column = 0; column < map.columns; column += 1) {
        const x = column * tileSize;
        const y = row * tileSize;
        floor.fillStyle((row + column) % 2 ? 0x13232d : 0x172a35);
        floor.fillRect(x, y, tileSize, tileSize);
        floor.fillStyle(0x38515e, 0.55);
        floor.fillRect(x + 3, y + 3, 2, 2);
      }
    }
  }
}
