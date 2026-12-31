export type DialogueSpeed = 'slow' | 'normal' | 'fast';

export type GameSettings = {
  masterVolume: number;
  sfxVolume: number;
  bgmVolume: number;
  sfxMuted: boolean;
  bgmMuted: boolean;
  screenShake: boolean;
  showMinimap: boolean;
  dialogueAuto: boolean;
  dialogueSpeed: DialogueSpeed;
};

export const SETTINGS_STORAGE_KEY = 'web-game:endless-war:settings:v1';
export const LEGACY_AUDIO_STORAGE_KEY = 'web-game:endless-war:audio:v1';

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  masterVolume: 1,
  sfxVolume: 1,
  bgmVolume: 1,
  sfxMuted: false,
  bgmMuted: false,
  screenShake: true,
  showMinimap: true,
  dialogueAuto: false,
  dialogueSpeed: 'normal',
};

export function clampVolume(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(1, Math.max(0, value));
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function asDialogueSpeed(value: unknown): DialogueSpeed {
  return value === 'slow' || value === 'fast' || value === 'normal' ? value : 'normal';
}

export function normalizeGameSettings(input: unknown): GameSettings {
  const raw = input && typeof input === 'object' ? (input as Partial<GameSettings>) : {};
  return {
    masterVolume: clampVolume(raw.masterVolume, DEFAULT_GAME_SETTINGS.masterVolume),
    sfxVolume: clampVolume(raw.sfxVolume, DEFAULT_GAME_SETTINGS.sfxVolume),
    bgmVolume: clampVolume(raw.bgmVolume, DEFAULT_GAME_SETTINGS.bgmVolume),
    sfxMuted: asBoolean(raw.sfxMuted, DEFAULT_GAME_SETTINGS.sfxMuted),
    bgmMuted: asBoolean(raw.bgmMuted, DEFAULT_GAME_SETTINGS.bgmMuted),
    screenShake: asBoolean(raw.screenShake, DEFAULT_GAME_SETTINGS.screenShake),
    showMinimap: asBoolean(raw.showMinimap, DEFAULT_GAME_SETTINGS.showMinimap),
    dialogueAuto: asBoolean(raw.dialogueAuto, DEFAULT_GAME_SETTINGS.dialogueAuto),
    dialogueSpeed: asDialogueSpeed(raw.dialogueSpeed),
  };
}

function readLegacyAudioMute(storage: Storage): Partial<GameSettings> {
  try {
    const raw = storage.getItem(LEGACY_AUDIO_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as { sfxMuted?: unknown; bgmMuted?: unknown };
    return {
      sfxMuted: parsed.sfxMuted === true,
      bgmMuted: parsed.bgmMuted === true,
    };
  } catch {
    return {};
  }
}

export function loadGameSettings(storage: Storage = window.localStorage): GameSettings {
  try {
    const raw = storage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) return normalizeGameSettings(JSON.parse(raw));
    return normalizeGameSettings({
      ...DEFAULT_GAME_SETTINGS,
      ...readLegacyAudioMute(storage),
    });
  } catch {
    return { ...DEFAULT_GAME_SETTINGS };
  }
}

export function saveGameSettings(
  settings: GameSettings,
  storage: Storage = window.localStorage,
): GameSettings {
  const next = normalizeGameSettings(settings);
  try {
    storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or sandbox restrictions.
  }
  return next;
}

export function dialogueTypeIntervalMs(speed: DialogueSpeed): number {
  if (speed === 'slow') return 36;
  if (speed === 'fast') return 12;
  return 22;
}

export function dialogueAutoDelayMs(speed: DialogueSpeed): number {
  if (speed === 'slow') return 2600;
  if (speed === 'fast') return 1100;
  return 1800;
}
