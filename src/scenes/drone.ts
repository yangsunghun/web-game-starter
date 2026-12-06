import Phaser from 'phaser';
import { predictDroneTarget, type Cell } from '../drone-navigation';
import { stationFrame, stationTexture } from './station-art';

export type DroneConfig = {
  start: Cell;
  speed: number;
  activationMs: number;
  patrol?: Cell;
  leadTiles?: number;
};

const directions = [
  { column: 1, row: 0 },
  { column: 0, row: 1 },
  { column: -1, row: 0 },
  { column: 0, row: -1 },
];

export function nextDroneStep(map: readonly string[], from: Cell, target: Cell) {
  const key = ({ column, row }: Cell) => `${column},${row}`;
  const targetKey = key(target);
  const seen = new Set([key(from)]);
  const queue: { cell: Cell; firstStep?: Cell }[] = [{ cell: from }];

  for (const { cell, firstStep } of queue) {
    if (key(cell) === targetKey) return firstStep;
    for (const direction of directions) {
      const next = { column: cell.column + direction.column, row: cell.row + direction.row };
      const tile = map[next.row]?.[next.column];
      const nextKey = key(next);
      if (tile === undefined || tile === '#' || seen.has(nextKey)) continue;
      seen.add(nextKey);
      queue.push({ cell: next, firstStep: firstStep ?? next });
    }
  }
}

export class Drone {
  private readonly sprite: Phaser.GameObjects.Image;
  private cell: Cell;
  private next?: Cell;
  private patrolReturning = false;

  constructor(
    scene: Phaser.Scene,
    private readonly map: readonly string[],
    private readonly tileSize: number,
    private readonly config: DroneConfig,
  ) {
    this.cell = config.start;
    this.sprite = scene.add
      .image(
        this.center(this.cell.column),
        this.center(this.cell.row),
        stationTexture,
        config.patrol ? stationFrame.patrol : stationFrame.hunter,
      )
      .setDisplaySize(tileSize * 0.9, tileSize * 0.9)
      .setDepth(3)
      .setAlpha(0.48);
    if (config.leadTiles) this.sprite.setTint(0xb5b4ff);
  }

  advance(
    delta: number,
    elapsed: number,
    player: { x: number; y: number },
    movement: { x: number; y: number },
  ) {
    if (elapsed < this.config.activationMs) return false;
    this.sprite.setAlpha(1);
    const { patrol, start, speed } = this.config;
    const stride = Math.floor(elapsed / 125) % 2;
    const frame = patrol
      ? stride
        ? stationFrame.patrolStride
        : stationFrame.patrol
      : stride
        ? stationFrame.hunterStride
        : stationFrame.hunter;
    this.sprite.setFrame(frame, false, false);
    const playerCell = {
      column: Math.floor(player.x / this.tileSize),
      row: Math.floor(player.y / this.tileSize),
    };

    if (!this.next) {
      if (patrol && this.cell.column === patrol.column && this.cell.row === patrol.row) {
        this.patrolReturning = true;
      }
      if (patrol && this.cell.column === start.column && this.cell.row === start.row) {
        this.patrolReturning = false;
      }
      const target = patrol
        ? this.patrolReturning
          ? start
          : patrol
        : predictDroneTarget(this.map, playerCell, movement, this.config.leadTiles ?? 0);
      this.next = nextDroneStep(this.map, this.cell, target);
    }

    if (this.next) {
      const x = this.center(this.next.column);
      const y = this.center(this.next.row);
      const dx = x - this.sprite.x;
      const dy = y - this.sprite.y;
      const distance = Math.hypot(dx, dy);
      const step = (speed * delta) / 1000;
      if (distance <= step) {
        this.sprite.setPosition(x, y);
        this.cell = this.next;
        this.next = undefined;
      } else {
        this.sprite.setPosition(
          this.sprite.x + (dx / distance) * step,
          this.sprite.y + (dy / distance) * step,
        );
        if (dx !== 0) this.sprite.setFlipX(dx < 0);
      }
    }

    return Math.hypot(player.x - this.sprite.x, player.y - this.sprite.y) < this.tileSize * 0.48;
  }

  private center(index: number) {
    return (index + 0.5) * this.tileSize;
  }
}
