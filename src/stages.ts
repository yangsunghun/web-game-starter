import { parseTileMap } from './core/tile-map';
import { gameConfig } from './game-config';

function stageRandom(seed: number, stage: number) {
  let state = seed ^ 0x811c9dc5;
  for (const digit of String(stage)) {
    state = Math.imul(state ^ digit.charCodeAt(0), 0x01000193);
  }
  return (limit: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 0x100000000) * limit);
  };
}

export function createStage(seed: number, number: number) {
  if (number === 1) return { config: gameConfig, map: parseTileMap(gameConfig.map) };

  const random = stageRandom(seed, number);
  const columns = 16;
  const rows = 10;
  const grid = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column): string =>
      row === 0 || row === rows - 1 || column === 0 || column === columns - 1 ? '#' : '.',
    ),
  );

  // Keep an outer circuit and a central cross passage. The openings in each
  // interior bulkhead change the shortcuts without isolating a room.
  for (const column of [3, 6, 9, 12]) {
    const upperOpening = 2 + random(3);
    const lowerOpening = 6 + random(2);
    for (const row of [2, 3, 4, 6, 7]) {
      if (row !== upperOpening && row !== lowerOpening) grid[row]![column] = '#';
    }
  }

  const corners = [
    { column: 1, row: 1 },
    { column: 14, row: 1 },
    { column: 14, row: 8 },
    { column: 1, row: 8 },
  ];
  const corner = random(corners.length);
  const start = corners[corner]!;
  const exit = corners[(corner + 1 + random(3)) % corners.length]!;
  grid[start.row]![start.column] = '@';

  const bands = [
    [1, 2, 5],
    [1, 8, 12],
    [8, 2, 6],
    [8, 9, 12],
    [5, 5, 10],
  ] as const;
  for (const [row, first, last] of bands) {
    grid[row]![first + random(last - first + 1)] = '*';
  }
  if (number >= 4) grid[2 + random(5)]![14] = '*';
  if (number >= 7) grid[2 + random(5)]![1] = '*';

  const difficulty = Math.min(number - 1, 10);
  const verticalPatrol = random(2) === 0;
  const patrolColumn = [2, 5, 8, 11][random(4)]!;
  const config: typeof gameConfig = {
    ...gameConfig,
    map: grid.map((row) => row.join('')),
    roundSeconds: Math.max(22, 30 - difficulty),
    exit,
    drones: [
      {
        start: { column: [5, 7, 10][random(3)]!, row: 3 },
        speed: 105 + difficulty * 4,
        activationMs: 2300 - difficulty * 100,
        leadTiles: number >= 10 ? 2 : number >= 4 ? 1 : 0,
      },
      {
        start: verticalPatrol ? { column: patrolColumn, row: 7 } : { column: 13, row: 5 },
        patrol: verticalPatrol ? { column: patrolColumn, row: 2 } : { column: 4, row: 5 },
        speed: 130 + difficulty * 2,
        activationMs: 800,
      },
    ],
  };
  if (number >= 7) {
    // The second patrol crosses the first one's lane at a different pace.
    config.drones.push({
      start: verticalPatrol ? { column: 4, row: 5 } : { column: patrolColumn, row: 2 },
      patrol: verticalPatrol ? { column: 13, row: 5 } : { column: patrolColumn, row: 7 },
      speed: 100 + difficulty * 3,
      activationMs: 1500,
    });
  }
  return { config, map: parseTileMap(config.map) };
}

export type Stage = ReturnType<typeof createStage>;
