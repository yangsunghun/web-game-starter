import Phaser from 'phaser';

type Cell = { column: number; row: number };

export type DroneConfig = {
  start: Cell;
  speed: number;
  activationMs: number;
  color: number;
  patrol?: Cell;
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
  private readonly sprite: Phaser.GameObjects.Container;
  private readonly eye: Phaser.GameObjects.Rectangle;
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
    const radius = tileSize * 0.32;
    const glow = scene.add.circle(0, 0, radius * 1.35, config.color, 0.22);
    const armor = scene.add
      .rectangle(0, 0, radius * 1.55, radius * 1.55, 0x321d35)
      .setAngle(45)
      .setStrokeStyle(2, config.color);
    this.eye = scene.add.rectangle(0, 0, radius, radius * 0.55, config.color);
    this.sprite = scene.add
      .container(this.center(this.cell.column), this.center(this.cell.row), [glow, armor, this.eye])
      .setDepth(3)
      .setAlpha(0.48);
  }

  advance(delta: number, elapsed: number, player: { x: number; y: number }) {
    if (elapsed < this.config.activationMs) return false;
    this.sprite.setAlpha(1);
    const { patrol, start, speed } = this.config;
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
      const target = patrol ? (this.patrolReturning ? start : patrol) : playerCell;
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
        this.eye.setPosition(Math.sign(dx) * 3, Math.sign(dy) * 3);
      }
    }

    return Math.hypot(player.x - this.sprite.x, player.y - this.sprite.y) < this.tileSize * 0.48;
  }

  private center(index: number) {
    return (index + 0.5) * this.tileSize;
  }
}
