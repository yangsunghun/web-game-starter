import {
  loadGameSettings,
  saveGameSettings,
  type GameSettings,
} from '../core/settings/game-settings';
import type { WeaponId } from '../domain/types';
import { LOBBY_BGM_URL, SFX_URLS, type SfxKey } from './sfx-manifest';

type SampleOptions = {
  volume?: number;
  rate?: number;
  rateJitter?: number;
  filterType?: BiquadFilterType;
  filterFreq?: number;
  minIntervalMs?: number;
};

const MAX_ACTIVE_VOICES = 20;
const LOBBY_BGM_TARGET_VOLUME = 0.24;
const SFX_MASTER_GAIN = 0.85;

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private sfxMuted = false;
  private bgmMuted = false;
  private masterVolume = 1;
  private sfxVolume = 1;
  private bgmVolume = 1;
  private noiseBuffer: AudioBuffer | null = null;
  private readonly buffers = new Map<SfxKey, AudioBuffer>();
  private readonly lastPlayedMs = new Map<SfxKey, number>();
  private preloadStarted = false;
  private activeVoices = 0;

  private lobbyBgm: HTMLAudioElement | null = null;
  private lobbyBgmActive = false;
  private pageHidden = false;
  private lobbyBgmFadeTimer: number | null = null;

  constructor() {
    this.loadPreferences();
  }

  private get muted(): boolean {
    return this.sfxMuted;
  }

  private loadPreferences(): void {
    if (typeof window === 'undefined') return;
    this.applyAudioSettings(loadGameSettings());
  }

  private savePreferences(): void {
    if (typeof window === 'undefined') return;
    const current = loadGameSettings();
    saveGameSettings({
      ...current,
      masterVolume: this.masterVolume,
      sfxVolume: this.sfxVolume,
      bgmVolume: this.bgmVolume,
      sfxMuted: this.sfxMuted,
      bgmMuted: this.bgmMuted,
    });
  }

  private applyAudioSettings(settings: GameSettings): void {
    this.masterVolume = settings.masterVolume;
    this.sfxVolume = settings.sfxVolume;
    this.bgmVolume = settings.bgmVolume;
    this.sfxMuted = settings.sfxMuted;
    this.bgmMuted = settings.bgmMuted;
  }

  private sfxGainValue(): number {
    return this.sfxMuted ? 0 : SFX_MASTER_GAIN * this.masterVolume * this.sfxVolume;
  }

  private bgmGainValue(): number {
    return this.bgmMuted ? 0 : LOBBY_BGM_TARGET_VOLUME * this.masterVolume * this.bgmVolume;
  }

  private syncSfxGain(): void {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.sfxGainValue(), this.ctx.currentTime);
    }
  }

  isMuted(): boolean {
    return this.sfxMuted && this.bgmMuted;
  }

  isSfxMuted(): boolean {
    return this.sfxMuted;
  }

  isBgmMuted(): boolean {
    return this.bgmMuted;
  }

  setMuted(muted: boolean): void {
    this.sfxMuted = muted;
    this.bgmMuted = muted;
    this.savePreferences();
    this.syncSfxGain();
    this.syncBgm();
  }

  setSfxMuted(muted: boolean): void {
    this.sfxMuted = muted;
    this.savePreferences();
    this.syncSfxGain();
  }

  setBgmMuted(muted: boolean): void {
    this.bgmMuted = muted;
    this.savePreferences();
    this.syncBgm();
  }

  getMasterVolume(): number {
    return this.masterVolume;
  }

  getSfxVolume(): number {
    return this.sfxVolume;
  }

  getBgmVolume(): number {
    return this.bgmVolume;
  }

  setMasterVolume(volume: number): void {
    this.masterVolume = Math.min(1, Math.max(0, volume));
    this.savePreferences();
    this.syncSfxGain();
    this.syncBgm();
  }

  setSfxVolume(volume: number): void {
    this.sfxVolume = Math.min(1, Math.max(0, volume));
    this.savePreferences();
    this.syncSfxGain();
  }

  setBgmVolume(volume: number): void {
    this.bgmVolume = Math.min(1, Math.max(0, volume));
    this.savePreferences();
    this.syncBgm();
  }

  applySettings(settings: GameSettings): void {
    this.applyAudioSettings(settings);
    this.savePreferences();
    this.syncSfxGain();
    this.syncBgm();
  }

  setLobbyBgmActive(active: boolean): void {
    this.lobbyBgmActive = active;
    this.syncBgm();
  }

  setPageHidden(hidden: boolean): void {
    this.pageHidden = hidden;
    this.syncBgm();
  }

  destroy(): void {
    this.clearLobbyBgmFade();
    if (this.lobbyBgm) {
      try {
        this.lobbyBgm.pause();
      } catch {
        // Ignore teardown errors.
      }
    }
    this.lobbyBgm = null;
  }

  unlock(): void {
    if (!this.sfxMuted) {
      const context = this.ensureContext();
      if (context) {
        if (context.state === 'suspended') {
          void context.resume().catch(() => {
            // Ignore autoplay rejection errors gracefully.
          });
        }
        this.preloadSamples(context);
      }
    }
    this.syncBgm();
  }

  private clearLobbyBgmFade(): void {
    if (this.lobbyBgmFadeTimer !== null) {
      window.clearInterval(this.lobbyBgmFadeTimer);
      this.lobbyBgmFadeTimer = null;
    }
  }

  private ensureLobbyBgm(): HTMLAudioElement | null {
    if (typeof Audio === 'undefined') return null;
    if (this.lobbyBgm) return this.lobbyBgm;
    try {
      const audio = new Audio(LOBBY_BGM_URL);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      this.lobbyBgm = audio;
      return audio;
    } catch {
      return null;
    }
  }

  private fadeLobbyBgm(
    audio: HTMLAudioElement,
    target: number,
    durationMs: number,
    pauseAtZero: boolean,
  ): void {
    if (typeof window === 'undefined') return;
    this.clearLobbyBgmFade();
    const startVol = audio.volume;
    const delta = target - startVol;
    if (Math.abs(delta) < 0.005) {
      audio.volume = target;
      if (pauseAtZero && target === 0) audio.pause();
      return;
    }
    const stepMs = 30;
    const steps = Math.max(1, Math.round(durationMs / stepMs));
    let current = 0;
    this.lobbyBgmFadeTimer = window.setInterval(() => {
      current += 1;
      const ratio = Math.min(1, current / steps);
      audio.volume = Math.max(0, Math.min(1, startVol + delta * ratio));
      if (ratio >= 1) {
        this.clearLobbyBgmFade();
        if (pauseAtZero && target === 0) {
          audio.pause();
        }
      }
    }, stepMs);
  }

  private syncBgm(): void {
    const shouldPlay = this.lobbyBgmActive && !this.bgmMuted && !this.pageHidden;
    if (shouldPlay) {
      const audio = this.ensureLobbyBgm();
      if (!audio) return;
      if (audio.paused) {
        const playResult = audio.play();
        if (playResult && typeof playResult.catch === 'function') {
          void playResult
            .then(() => {
              if (this.lobbyBgmActive && !this.bgmMuted && !this.pageHidden) {
                this.fadeLobbyBgm(audio, this.bgmGainValue(), 380, false);
              }
            })
            .catch(() => {
              // Autoplay blocked until the next user interaction.
            });
          return;
        }
      }
      this.fadeLobbyBgm(audio, this.bgmGainValue(), 380, false);
    } else {
      const audio = this.lobbyBgm;
      if (!audio) return;
      if (this.bgmMuted || this.pageHidden) {
        this.clearLobbyBgmFade();
        audio.volume = 0;
        audio.pause();
      } else {
        this.fadeLobbyBgm(audio, 0, 280, true);
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      try {
        this.ctx = new AudioCtor();
        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
        compressor.knee.setValueAtTime(16, this.ctx.currentTime);
        compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
        compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
        compressor.release.setValueAtTime(0.14, this.ctx.currentTime);
        const master = this.ctx.createGain();
        master.gain.setValueAtTime(this.sfxGainValue(), this.ctx.currentTime);
        compressor.connect(master).connect(this.ctx.destination);
        this.compressor = compressor;
        this.masterGain = master;
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  private getOutputNode(ctx: AudioContext): AudioNode {
    return this.compressor ?? ctx.destination;
  }

  private preloadSamples(ctx: AudioContext): void {
    if (this.preloadStarted || typeof fetch !== 'function') return;
    this.preloadStarted = true;
    const entries = Object.entries(SFX_URLS) as [SfxKey, string][];
    for (const [key, url] of entries) {
      void fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => (buf ? ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        })
        .catch(() => {
          // Gracefully fall back to procedural synthesis if a sample cannot decode.
        });
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const length = Math.floor(ctx.sampleRate * 0.8);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private playSample(key: SfxKey, opts: SampleOptions = {}): boolean {
    if (this.muted) return false;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;
    const buffer = this.buffers.get(key);
    if (!buffer) return false;

    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const minInterval = opts.minIntervalMs ?? 0;
    if (minInterval > 0) {
      const prev = this.lastPlayedMs.get(key) ?? -Infinity;
      if (nowMs - prev < minInterval) return true;
    }
    if (this.activeVoices >= MAX_ACTIVE_VOICES) return true;

    this.lastPlayedMs.set(key, nowMs);
    this.activeVoices += 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const jitter = opts.rateJitter ? (Math.random() * 2 - 1) * opts.rateJitter : 0;
    src.playbackRate.setValueAtTime(Math.max(0.3, (opts.rate ?? 1) + jitter), ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(opts.volume ?? 0.5, ctx.currentTime);

    const dest = this.getOutputNode(ctx);
    if (opts.filterFreq && opts.filterType) {
      const filter = ctx.createBiquadFilter();
      filter.type = opts.filterType;
      filter.frequency.setValueAtTime(opts.filterFreq, ctx.currentTime);
      src.connect(filter).connect(gain).connect(dest);
    } else {
      src.connect(gain).connect(dest);
    }

    src.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    };
    try {
      src.start(ctx.currentTime);
      return true;
    } catch {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      return false;
    }
  }

  private playNoiseBurst(
    durationSec: number,
    volume: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freqStart, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    src.connect(filter).connect(gain).connect(this.getOutputNode(ctx));
    src.start(now);
    src.stop(now + durationSec + 0.02);
  }

  private playTone(
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    volume: number,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + durationSec);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    osc.connect(gain).connect(this.getOutputNode(ctx));
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playWeaponFire(weaponId: WeaponId): void {
    if (this.muted) return;
    switch (weaponId) {
      case 'rifle':
      case 'kar98k':
        if (
          this.playSample('rifle', {
            volume: 0.44,
            rate: weaponId === 'kar98k' ? 0.94 : 1.0,
            rateJitter: 0.05,
          })
        ) {
          return;
        }
        this.playNoiseBurst(0.14, 0.16, 'bandpass', 1900, 320);
        this.playTone('triangle', 220, 65, 0.12, 0.14);
        break;
      case 'smg':
      case 'mp40':
        if (
          this.playSample('mg', {
            volume: 0.28,
            rate: weaponId === 'mp40' ? 1.08 : 1.18,
            rateJitter: 0.06,
            filterType: 'highpass',
            filterFreq: 380,
            minIntervalMs: 32,
          })
        ) {
          return;
        }
        this.playNoiseBurst(0.055, 0.09, 'highpass', 1300, 460);
        this.playTone('square', 280, 95, 0.045, 0.05);
        break;
      case 'mg42':
        if (
          this.playSample('mg', {
            volume: 0.34,
            rate: 0.94,
            rateJitter: 0.05,
            minIntervalMs: 30,
          })
        ) {
          return;
        }
        this.playNoiseBurst(0.06, 0.1, 'bandpass', 1650, 420);
        this.playTone('sawtooth', 240, 82, 0.045, 0.06);
        break;
      case 'sniper':
      case 'kar98k_sniper':
        if (
          this.playSample('rifle', {
            volume: 0.56,
            rate: weaponId === 'kar98k_sniper' ? 0.78 : 0.82,
            rateJitter: 0.03,
            filterType: 'lowpass',
            filterFreq: 4200,
          })
        ) {
          return;
        }
        this.playNoiseBurst(0.24, 0.24, 'bandpass', 2200, 260);
        this.playTone('triangle', 190, 45, 0.22, 0.18);
        break;
      case 'assault_rifle':
      case 'ak74m':
        if (
          this.playSample('rifle', {
            volume: 0.36,
            rate: weaponId === 'ak74m' ? 1.02 : 1.15,
            rateJitter: 0.05,
            minIntervalMs: 36,
          })
        ) {
          return;
        }
        this.playNoiseBurst(0.08, 0.11, 'bandpass', 1500, 380);
        this.playTone('triangle', 240, 78, 0.065, 0.08);
        break;
      case 'dmr':
        if (this.playSample('rifle', { volume: 0.48, rate: 0.93, rateJitter: 0.035 })) return;
        this.playNoiseBurst(0.16, 0.17, 'bandpass', 2000, 300);
        this.playTone('triangle', 210, 58, 0.14, 0.13);
        break;
      case 'grenade_launcher':
        if (
          this.playSample('launcher', {
            volume: 0.48,
            rate: 1.05,
            rateJitter: 0.04,
            filterType: 'lowpass',
            filterFreq: 1100,
          })
        ) {
          return;
        }
        this.playNoiseBurst(0.19, 0.16, 'lowpass', 720, 140);
        this.playTone('sine', 150, 48, 0.18, 0.16);
        break;
      case 'plasma_rifle':
        if (
          this.playSample('plasma', {
            volume: 0.34,
            rate: 1.0,
            rateJitter: 0.06,
            minIntervalMs: 40,
          })
        ) {
          return;
        }
        this.playTone('sawtooth', 720, 210, 0.09, 0.085);
        this.playTone('sine', 1100, 420, 0.07, 0.05);
        break;
      case 'arc_cannon':
        if (
          this.playSample('emp', {
            volume: 0.38,
            rate: 1.48,
            rateJitter: 0.07,
            filterType: 'highpass',
            filterFreq: 680,
          })
        ) {
          return;
        }
        this.playNoiseBurst(0.18, 0.15, 'highpass', 3200, 820);
        this.playTone('sawtooth', 1200, 180, 0.16, 0.11);
        break;
      case 'smart_launcher':
        if (this.playSample('launcher', { volume: 0.44, rate: 1.25, rateJitter: 0.05 })) return;
        this.playNoiseBurst(0.22, 0.14, 'bandpass', 1200, 420);
        this.playTone('triangle', 480, 180, 0.2, 0.09);
        break;
      case 'silenced_pistol':
        if (
          this.playSample('pistol', {
            volume: 0.2,
            rate: 1.22,
            rateJitter: 0.05,
            filterType: 'lowpass',
            filterFreq: 950,
          })
        ) {
          return;
        }
        this.playNoiseBurst(0.055, 0.075, 'bandpass', 950, 260);
        this.playTone('sine', 260, 88, 0.05, 0.055);
        break;
      case 'silenced_smg':
        if (
          this.playSample('pistol', {
            volume: 0.18,
            rate: 1.38,
            rateJitter: 0.06,
            filterType: 'lowpass',
            filterFreq: 1050,
            minIntervalMs: 36,
          })
        ) {
          return;
        }
        this.playNoiseBurst(0.04, 0.055, 'bandpass', 1050, 310);
        this.playTone('triangle', 220, 90, 0.035, 0.035);
        break;
      case 'shotgun':
        if (this.playSample('shotgun', { volume: 0.56, rate: 1.0, rateJitter: 0.04 })) {
          setTimeout(() => {
            this.playSample('shotgun_cock', { volume: 0.22, rate: 1.05, rateJitter: 0.03 });
          }, 190);
          return;
        }
        this.playNoiseBurst(0.22, 0.22, 'lowpass', 2400, 180);
        this.playTone('sawtooth', 160, 42, 0.18, 0.16);
        break;
      case 'flamethrower':
      case 'flammenwerfer':
        if (
          this.playSample('flamethrower', {
            volume: 0.18,
            rate: weaponId === 'flammenwerfer' ? 0.96 : 1.05,
            rateJitter: 0.08,
            minIntervalMs: 55,
          })
        ) {
          return;
        }
        this.playNoiseBurst(0.08, 0.055, 'bandpass', 620, 260);
        break;
      case 'bazooka':
      case 'panzerschreck':
      case 'rpg7':
        if (
          this.playSample('launcher', {
            volume: 0.58,
            rate: weaponId === 'rpg7' ? 0.84 : weaponId === 'panzerschreck' ? 0.72 : 0.78,
            rateJitter: 0.04,
          })
        ) {
          return;
        }
        this.playNoiseBurst(0.28, 0.18, 'bandpass', 850, 210);
        this.playTone('sawtooth', 130, 52, 0.25, 0.12);
        break;
      case 'railgun':
        if (this.playSample('railgun', { volume: 0.52, rate: 0.96, rateJitter: 0.03 })) return;
        this.playTone('sawtooth', 980, 110, 0.28, 0.16);
        this.playTone('sine', 1650, 320, 0.24, 0.1);
        this.playNoiseBurst(0.16, 0.1, 'highpass', 2600, 700);
        break;
    }
  }

  playExplosion(scale = 1): void {
    if (this.muted) return;
    const clamped = Math.max(0.5, Math.min(1.5, scale));
    const key: SfxKey = clamped < 0.85 ? 'explosion_mini' : 'explosion';
    const rate = Math.max(0.68, Math.min(1.22, 1.15 - clamped * 0.22));
    if (this.playSample(key, { volume: 0.62, rate, rateJitter: 0.05, minIntervalMs: 45 })) {
      this.playSample('explosion_crunch', {
        volume: 0.28,
        rate: rate * 0.95,
        rateJitter: 0.06,
        minIntervalMs: 55,
      });
      return;
    }
    this.playNoiseBurst(0.45 * clamped, 0.26, 'lowpass', 920, 95);
    this.playTone('sine', 120, 28, 0.36 * clamped, 0.24);
  }

  playHit(isCover = false): void {
    if (this.muted) return;
    if (isCover) {
      if (
        this.playSample('hit_cover', {
          volume: 0.24,
          rate: 1.0,
          rateJitter: 0.1,
          minIntervalMs: 35,
        })
      ) {
        return;
      }
      this.playNoiseBurst(0.045, 0.06, 'bandpass', 1100, 420);
    } else {
      if (
        this.playSample('hit_enemy', {
          volume: 0.28,
          rate: 1.0,
          rateJitter: 0.1,
          minIntervalMs: 35,
        })
      ) {
        return;
      }
      this.playTone('triangle', 420, 180, 0.04, 0.05);
    }
  }

  playAllyHit(isPlayer = false): void {
    if (this.muted) return;
    if (
      this.playSample('hit_ally', {
        volume: isPlayer ? 0.44 : 0.22,
        rate: isPlayer ? 0.96 : 1.05,
        rateJitter: 0.08,
        minIntervalMs: isPlayer ? 90 : 140,
      })
    ) {
      return;
    }
    this.playNoiseBurst(0.06, isPlayer ? 0.1 : 0.05, 'lowpass', 620, 200);
  }

  playUnitDeath(isRobot = false, isAlly = false): void {
    if (this.muted) return;
    if (isRobot) {
      const crunch = this.playSample('explosion_crunch', {
        volume: 0.32,
        rate: 1.25,
        rateJitter: 0.08,
        minIntervalMs: 80,
      });
      const spark = this.playSample('ricochet', {
        volume: 0.24,
        rate: 1.45,
        rateJitter: 0.12,
        minIntervalMs: 80,
      });
      if (!crunch && !spark) {
        this.playNoiseBurst(0.18, 0.14, 'bandpass', 1400, 260);
      }
      return;
    }
    const thud = this.playSample('body_fall', {
      volume: isAlly ? 0.24 : 0.34,
      rate: 0.98,
      rateJitter: 0.12,
      minIntervalMs: 110,
    });
    this.playSample('hit_cover', {
      volume: 0.14,
      rate: 0.82,
      rateJitter: 0.1,
      minIntervalMs: 110,
    });
    if (!thud) {
      this.playNoiseBurst(0.12, 0.08, 'lowpass', 480, 140);
    }
  }

  playReload(): void {
    if (this.muted) return;
    if (
      this.playSample('reload', { volume: 0.36, rate: 1.0, rateJitter: 0.04, minIntervalMs: 80 })
    ) {
      return;
    }
    if (this.playSample('reload_clipload', { volume: 0.34, rate: 1.0, rateJitter: 0.04 })) return;
    this.playTone('square', 320, 480, 0.07, 0.05);
  }

  playGrenadeBounce(): void {
    if (this.muted) return;
    if (
      this.playSample('grenade_bounce', {
        volume: 0.24,
        rate: 1.15,
        rateJitter: 0.12,
        minIntervalMs: 45,
      })
    ) {
      return;
    }
    this.playTone('triangle', 360, 210, 0.05, 0.05);
  }

  playPurchase(): void {
    if (this.muted) return;
    const loaded = this.playSample('reload_clipload', { volume: 0.24, rate: 1.25 });
    const confirmed = this.playSample('ui_confirm', { volume: 0.24, rate: 1.2 });
    if (!loaded && !confirmed) {
      this.playTone('triangle', 520, 680, 0.09, 0.08);
      setTimeout(() => this.playTone('triangle', 680, 920, 0.12, 0.08), 75);
    }
  }

  playTurretFire(): void {
    if (this.muted) return;
    if (
      this.playSample('mg', {
        volume: 0.16,
        rate: 1.35,
        rateJitter: 0.06,
        filterType: 'highpass',
        filterFreq: 520,
        minIntervalMs: 45,
      })
    ) {
      return;
    }
    this.playNoiseBurst(0.04, 0.045, 'highpass', 1800, 600);
    this.playTone('square', 340, 120, 0.035, 0.03);
  }

  playEmp(): void {
    if (this.muted) return;
    if (this.playSample('emp', { volume: 0.54, rate: 0.88, rateJitter: 0.03 })) return;
    this.playTone('sine', 1400, 95, 0.42, 0.18);
    this.playNoiseBurst(0.32, 0.14, 'bandpass', 2400, 320);
  }

  playFlashbang(): void {
    if (this.muted) return;
    if (
      this.playSample('explosion_crunch', {
        volume: 0.44,
        rate: 1.4,
        filterType: 'highpass',
        filterFreq: 950,
      })
    ) {
      this.playTone('sine', 2100, 1400, 0.28, 0.06);
      return;
    }
    this.playNoiseBurst(0.26, 0.2, 'highpass', 2200, 600);
    this.playTone('sine', 1900, 1200, 0.24, 0.09);
  }

  playMelee(): void {
    if (this.muted) return;
    if (
      this.playSample('melee', { volume: 0.42, rate: 1.0, rateJitter: 0.08, minIntervalMs: 60 })
    ) {
      return;
    }
    this.playNoiseBurst(0.09, 0.13, 'bandpass', 2400, 520);
    this.playTone('triangle', 360, 120, 0.07, 0.07);
  }

  playWarCry(): void {
    if (this.muted) return;
    if (
      this.playSample('war_cry', {
        volume: 0.34,
        rate: 1.02,
        rateJitter: 0.07,
        minIntervalMs: 280,
      })
    ) {
      return;
    }
    this.playTone('sawtooth', 320, 520, 0.16, 0.085);
    this.playNoiseBurst(0.14, 0.07, 'bandpass', 980, 460);
  }

  playLaserLock(): void {
    if (this.muted) return;
    if (this.playSample('alert', { volume: 0.22, rate: 1.35, minIntervalMs: 120 })) return;
    this.playTone('sine', 1320, 1760, 0.11, 0.06);
  }

  playShieldRicochet(): void {
    if (this.muted) return;
    if (
      this.playSample('ricochet', {
        volume: 0.34,
        rate: 1.12,
        rateJitter: 0.12,
        minIntervalMs: 35,
      })
    ) {
      return;
    }
    this.playTone('triangle', 1480, 620, 0.08, 0.075);
    this.playNoiseBurst(0.05, 0.06, 'highpass', 2600, 1200);
  }

  playAlert(): void {
    if (this.muted) return;
    if (this.playSample('alert', { volume: 0.32, rate: 0.95, minIntervalMs: 140 })) return;
    this.playTone('sawtooth', 520, 820, 0.14, 0.09);
    setTimeout(() => this.playTone('sawtooth', 780, 980, 0.16, 0.08), 110);
  }

  playAmbush(): void {
    if (this.muted) return;
    const hit = this.playSample('melee', { volume: 0.22, rate: 1.18, minIntervalMs: 80 });
    const confirm = this.playSample('ui_confirm', { volume: 0.22, rate: 1.35, minIntervalMs: 80 });
    if (!hit && !confirm) {
      this.playTone('triangle', 680, 1140, 0.09, 0.09);
    }
  }

  playCountdownTick(step: number): void {
    if (this.muted) return;
    const rate = step === 1 ? 1.18 : step === 2 ? 1.06 : 0.96;
    if (this.playSample('ui_tick', { volume: 0.32, rate, minIntervalMs: 90 })) return;
    const freq = step === 1 ? 720 : step === 2 ? 620 : 540;
    this.playTone('triangle', freq, freq * 0.92, 0.09, 0.09);
  }

  playCountdownGo(): void {
    if (this.muted) return;
    if (this.playSample('ui_confirm', { volume: 0.38, rate: 1.12 })) return;
    this.playTone('triangle', 860, 1120, 0.18, 0.11);
    setTimeout(() => this.playTone('triangle', 1180, 1420, 0.2, 0.1), 80);
  }

  playVictory(): void {
    if (this.muted) return;
    if (this.playSample('mission_victory', { volume: 0.42, rate: 1.0 })) return;
    this.playTone('triangle', 440, 660, 0.22, 0.1);
    setTimeout(() => this.playTone('triangle', 660, 880, 0.32, 0.12), 140);
  }

  playBriefingType(speaker?: string): void {
    if (this.muted) return;
    const rate =
      speaker === 'aria'
        ? 1.28
        : speaker === 'elena' || speaker === 'vera'
          ? 1.14
          : speaker === 'marco' || speaker === 'kaito'
            ? 0.94
            : 1.04;
    if (
      this.playSample('briefing_type', {
        volume: 0.14,
        rate,
        rateJitter: 0.04,
        minIntervalMs: 42,
      })
    ) {
      return;
    }
    const baseFreq = Math.round(620 * rate);
    this.playTone('triangle', baseFreq, baseFreq * 0.88, 0.024, 0.032);
  }

  playDryFire(): void {
    if (this.muted) return;
    if (
      this.playSample('dryfire', {
        volume: 0.28,
        rate: 1.0,
        rateJitter: 0.05,
        minIntervalMs: 240,
      })
    ) {
      return;
    }
    this.playTone('square', 920, 420, 0.032, 0.04);
  }

  playDefeat(): void {
    if (this.muted) return;
    if (this.playSample('mission_defeat', { volume: 0.4, rate: 0.92 })) return;
    this.playTone('sawtooth', 260, 130, 0.28, 0.1);
    setTimeout(() => this.playTone('sawtooth', 180, 82, 0.42, 0.12), 170);
  }
}
