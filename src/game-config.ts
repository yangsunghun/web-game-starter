import playerImage from './assets/player.png';
import type { GameSettings } from './core/game-settings';
import type { DroneConfig } from './scenes/drone';

export const gameConfig = {
  title: '시그널 런',
  saveId: 'signal-run',
  tileSize: 40,
  player: {
    image: playerImage,
    speed: 190,
  },
  pointsPerCrystal: 100,
  map: [
    '################',
    '#@...*......*..#',
    '#...###........#',
    '#...#.....##...#',
    '#...#.....#...*#',
    '#...#..........#',
    '#..###..###....#',
    '#.......#.....*#',
    '#.........*....#',
    '################',
  ],
  roundSeconds: 20,
  exit: { column: 1, row: 8 },
  drones: [
    { start: { column: 7, row: 4 }, speed: 105, activationMs: 2300, color: 0xff6589 },
    {
      start: { column: 13, row: 5 },
      patrol: { column: 5, row: 5 },
      speed: 130,
      activationMs: 800,
      color: 0xffba63,
    },
  ],
} satisfies GameSettings & {
  roundSeconds: number;
  exit: { column: number; row: number };
  drones: DroneConfig[];
};
