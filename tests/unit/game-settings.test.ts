import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_GAME_SETTINGS,
  LEGACY_AUDIO_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
  dialogueAutoDelayMs,
  dialogueTypeIntervalMs,
  loadGameSettings,
  normalizeGameSettings,
  saveGameSettings,
} from '../../src/core/settings/game-settings';

describe('game settings', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('잘못된 값은 기본값과 허용 범위로 보정한다', () => {
    expect(
      normalizeGameSettings({
        masterVolume: 4,
        sfxVolume: -1,
        bgmVolume: Number.NaN,
        sfxMuted: 'yes',
        dialogueSpeed: 'turbo',
      }),
    ).toEqual({
      ...DEFAULT_GAME_SETTINGS,
      masterVolume: 1,
      sfxVolume: 0,
    });
  });

  it('저장한 설정을 다시 불러온다', () => {
    saveGameSettings({
      ...DEFAULT_GAME_SETTINGS,
      masterVolume: 0.4,
      sfxMuted: true,
      screenShake: false,
      dialogueSpeed: 'fast',
    });

    expect(loadGameSettings()).toMatchObject({
      masterVolume: 0.4,
      sfxMuted: true,
      screenShake: false,
      dialogueSpeed: 'fast',
    });
    expect(window.localStorage.getItem(SETTINGS_STORAGE_KEY)).toContain('"masterVolume":0.4');
  });

  it('이전 오디오 음소거 값을 새 설정으로 이어받는다', () => {
    window.localStorage.setItem(
      LEGACY_AUDIO_STORAGE_KEY,
      JSON.stringify({ sfxMuted: true, bgmMuted: false }),
    );

    expect(loadGameSettings()).toMatchObject({
      sfxMuted: true,
      bgmMuted: false,
      masterVolume: 1,
    });
  });

  it('대화 속도에 따라 타자 간격과 자동 진행 지연이 달라진다', () => {
    expect(dialogueTypeIntervalMs('slow')).toBeGreaterThan(dialogueTypeIntervalMs('normal'));
    expect(dialogueTypeIntervalMs('fast')).toBeLessThan(dialogueTypeIntervalMs('normal'));
    expect(dialogueAutoDelayMs('slow')).toBeGreaterThan(dialogueAutoDelayMs('fast'));
  });
});
