import { describe, expect, it } from 'vitest';
import { validateGameSettings, type GameSettings } from '../../src/core/game-settings';

const valid: GameSettings = {
  title: 'Test',
  saveId: 'test-1',
  tileSize: 40,
  player: { image: '/player.png', speed: 175 },
  pointsPerCrystal: 100,
  map: ['@*'],
};

describe('게임 설정', () => {
  it('정상 설정을 허용한다', () => {
    expect(() => validateGameSettings(valid, 5)).not.toThrow();
  });
  it.each([
    { title: ' ' },
    { saveId: 'a:b' },
    { tileSize: NaN },
    { tileSize: 0 },
    { player: { image: '', speed: 175 } },
    { player: { image: '/player.png', speed: Infinity } },
    { player: { image: '/player.png', speed: 0 } },
    { player: { image: '/player.png', speed: 1201 } },
    { pointsPerCrystal: -1 },
    { pointsPerCrystal: 0.5 },
    { pointsPerCrystal: Number.MAX_SAFE_INTEGER },
  ])('잘못된 설정을 거절한다: %j', (override) => {
    expect(() => validateGameSettings({ ...valid, ...override }, 5)).toThrow();
  });
});
