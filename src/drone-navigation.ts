export type Cell = { column: number; row: number };

export function predictDroneTarget(
  map: readonly string[],
  player: Cell,
  movement: { x: number; y: number },
  leadTiles: number,
) {
  // A diagonal input uses the horizontal corridor if it is open, then tries vertical.
  const directions = [
    { column: movement.x, row: 0 },
    { column: 0, row: movement.y },
  ];
  for (const step of directions) {
    if (!step.column && !step.row) continue;
    let target = player;
    for (let index = 0; index < leadTiles; index += 1) {
      const column = target.column + step.column;
      const row = target.row + step.row;
      const tile = map[row]?.[column];
      if (tile === undefined || tile === '#') break;
      target = { column, row };
    }
    if (target !== player) return target;
  }
  return player;
}
