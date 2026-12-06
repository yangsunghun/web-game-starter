import playerImage from './assets/player.png';
import type { GameSettings } from './core/game-settings';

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
} satisfies GameSettings & {
  roundSeconds: number;
  exit: { column: number; row: number };
};
