import type { DialogueSpeed, GameSettings } from '../core/settings/game-settings';
import type { UiElements } from './dom';

function volumeToSlider(value: number): string {
  return String(Math.round(value * 100));
}

function sliderToVolume(value: string): number {
  return Math.min(1, Math.max(0, Number(value) / 100));
}

export function renderSettingsView(ui: UiElements, settings: GameSettings): void {
  ui.settingsMasterVolume.value = volumeToSlider(settings.masterVolume);
  ui.settingsSfxVolume.value = volumeToSlider(settings.sfxVolume);
  ui.settingsBgmVolume.value = volumeToSlider(settings.bgmVolume);
  ui.settingsMasterVolumeValue.textContent = volumeToSlider(settings.masterVolume);
  ui.settingsSfxVolumeValue.textContent = volumeToSlider(settings.sfxVolume);
  ui.settingsBgmVolumeValue.textContent = volumeToSlider(settings.bgmVolume);
  ui.settingsSfxMuted.checked = settings.sfxMuted;
  ui.settingsBgmMuted.checked = settings.bgmMuted;
  ui.settingsScreenShake.checked = settings.screenShake;
  ui.settingsShowMinimap.checked = settings.showMinimap;
  ui.settingsDialogueAuto.checked = settings.dialogueAuto;
  for (const input of ui.settingsDialogueSpeed) {
    input.checked = input.value === settings.dialogueSpeed;
  }
}

export function readSettingsForm(ui: UiElements, current: GameSettings): GameSettings {
  const speedInput = ui.settingsDialogueSpeed.find((input) => input.checked);
  const dialogueSpeed = (speedInput?.value ?? current.dialogueSpeed) as DialogueSpeed;
  return {
    ...current,
    masterVolume: sliderToVolume(ui.settingsMasterVolume.value),
    sfxVolume: sliderToVolume(ui.settingsSfxVolume.value),
    bgmVolume: sliderToVolume(ui.settingsBgmVolume.value),
    sfxMuted: ui.settingsSfxMuted.checked,
    bgmMuted: ui.settingsBgmMuted.checked,
    screenShake: ui.settingsScreenShake.checked,
    showMinimap: ui.settingsShowMinimap.checked,
    dialogueAuto: ui.settingsDialogueAuto.checked,
    dialogueSpeed,
  };
}
