import playerImage from './assets/player.png';
import type { GameSettings } from './core/game-settings';

export const gameConfig = {
  title: '플레이 테스트',
  saveId: 'starter-playtest',
  tileSize: 40,
  player: {
    image: playerImage,
    speed: 175,
  },
  pointsPerCrystal: 100,
  map: [
    '################',
    '#@.............#',
    '#...###.....*..#',
    '#...#.....##...#',
    '#.*.#..*..#....#',
    '#...#..........#',
    '#..###..###....#',
    '#.......#....*.#',
    '#...*..........#',
    '################',
  ],
} satisfies GameSettings;
