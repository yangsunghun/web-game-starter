type Cell = { column: number; row: number };

export function parseTileMap(rows: readonly string[]) {
  const columns = rows[0]?.length ?? 0;
  if (!columns || rows.some((row) => row.length !== columns)) {
    throw new Error('맵은 모든 줄의 길이가 같은 직사각형이어야 합니다.');
  }

  const starts: Cell[] = [];
  const walls: Cell[] = [];
  const crystals: Cell[] = [];

  rows.forEach((line, row) => {
    Array.from(line).forEach((symbol, column) => {
      const cell = { column, row };
      switch (symbol) {
        case '@':
          starts.push(cell);
          break;
        case '#':
          walls.push(cell);
          break;
        case '*':
          crystals.push(cell);
          break;
        case '.':
          break;
        default:
          throw new Error(`맵 ${row + 1}행 ${column + 1}열의 기호를 확인하세요: ${symbol}`);
      }
    });
  });

  if (starts.length !== 1 || crystals.length === 0) {
    throw new Error('맵에는 시작점(@) 1개와 결정(*) 1개 이상이 필요합니다.');
  }

  const start = starts[0]!;
  const visited = new Set([`${start.column},${start.row}`]);
  const queue = [start];
  for (let index = 0; index < queue.length; index += 1) {
    const cell = queue[index]!;
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ] as const) {
      const column = cell.column + dx;
      const row = cell.row + dy;
      const key = `${column},${row}`;
      if (
        column < 0 ||
        column >= columns ||
        row < 0 ||
        row >= rows.length ||
        rows[row]![column] === '#' ||
        visited.has(key)
      )
        continue;
      visited.add(key);
      queue.push({ column, row });
    }
  }
  if (crystals.some(({ column, row }) => !visited.has(`${column},${row}`))) {
    throw new Error('시작점에서 도달할 수 없는 결정(*)이 있습니다. 벽과 통로를 확인하세요.');
  }

  return { columns, rows: rows.length, start, walls, crystals };
}

export type TileMap = ReturnType<typeof parseTileMap>;
