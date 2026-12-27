import type { WeaponId } from '../domain/types';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private noiseBuffer: AudioBuffer | null = null;

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  unlock(): void {
    if (this.muted) return;
    const context = this.ensureContext();
    if (context && context.state === 'suspended') {
      void context.resume().catch(() => {
        // Ignore autoplay rejection errors gracefully.
      });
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
      } catch {
        return null;
      }
    }
    return this.ctx;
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
    src.connect(filter).connect(gain).connect(ctx.destination);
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
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playWeaponFire(weaponId: WeaponId): void {
    if (this.muted) return;
    switch (weaponId) {
      case 'rifle':
        this.playNoiseBurst(0.14, 0.16, 'bandpass', 1900, 320);
        this.playTone('triangle', 220, 65, 0.12, 0.14);
        break;
      case 'smg':
        this.playNoiseBurst(0.055, 0.09, 'highpass', 1300, 460);
        this.playTone('square', 280, 95, 0.045, 0.05);
        break;
      case 'mg42':
        this.playNoiseBurst(0.06, 0.1, 'bandpass', 1650, 420);
        this.playTone('sawtooth', 240, 82, 0.045, 0.06);
        break;
      case 'sniper':
        this.playNoiseBurst(0.24, 0.24, 'bandpass', 2200, 260);
        this.playTone('triangle', 190, 45, 0.22, 0.18);
        break;
      case 'assault_rifle':
        this.playNoiseBurst(0.08, 0.11, 'bandpass', 1500, 380);
        this.playTone('triangle', 240, 78, 0.065, 0.08);
        break;
      case 'dmr':
        this.playNoiseBurst(0.16, 0.17, 'bandpass', 2000, 300);
        this.playTone('triangle', 210, 58, 0.14, 0.13);
        break;
      case 'grenade_launcher':
        this.playNoiseBurst(0.19, 0.16, 'lowpass', 720, 140);
        this.playTone('sine', 150, 48, 0.18, 0.16);
        break;
      case 'plasma_rifle':
        this.playTone('sawtooth', 720, 210, 0.09, 0.085);
        this.playTone('sine', 1100, 420, 0.07, 0.05);
        break;
      case 'arc_cannon':
        this.playNoiseBurst(0.18, 0.15, 'highpass', 3200, 820);
        this.playTone('sawtooth', 1200, 180, 0.16, 0.11);
        break;
      case 'smart_launcher':
        this.playNoiseBurst(0.22, 0.14, 'bandpass', 1200, 420);
        this.playTone('triangle', 480, 180, 0.2, 0.09);
        break;
      case 'silenced_pistol':
        this.playNoiseBurst(0.055, 0.075, 'bandpass', 950, 260);
        this.playTone('sine', 260, 88, 0.05, 0.055);
        break;
      case 'silenced_smg':
        this.playNoiseBurst(0.04, 0.055, 'bandpass', 1050, 310);
        this.playTone('triangle', 220, 90, 0.035, 0.035);
        break;
      case 'shotgun':
        this.playNoiseBurst(0.22, 0.22, 'lowpass', 2400, 180);
        this.playTone('sawtooth', 160, 42, 0.18, 0.16);
        break;
      case 'flamethrower':
        this.playNoiseBurst(0.08, 0.055, 'bandpass', 620, 260);
        break;
      case 'bazooka':
        this.playNoiseBurst(0.28, 0.18, 'bandpass', 850, 210);
        this.playTone('sawtooth', 130, 52, 0.25, 0.12);
        break;
      case 'railgun':
        this.playTone('sawtooth', 980, 110, 0.28, 0.16);
        this.playTone('sine', 1650, 320, 0.24, 0.1);
        this.playNoiseBurst(0.16, 0.1, 'highpass', 2600, 700);
        break;
    }
  }

  playExplosion(scale = 1): void {
    if (this.muted) return;
    const clamped = Math.max(0.5, Math.min(1.5, scale));
    this.playNoiseBurst(0.45 * clamped, 0.26, 'lowpass', 920, 95);
    this.playTone('sine', 120, 28, 0.36 * clamped, 0.24);
  }

  playHit(isCover = false): void {
    if (this.muted) return;
    if (isCover) {
      this.playNoiseBurst(0.045, 0.06, 'bandpass', 1100, 420);
    } else {
      this.playTone('triangle', 420, 180, 0.04, 0.05);
    }
  }

  playReload(): void {
    if (this.muted) return;
    this.playTone('square', 320, 480, 0.07, 0.05);
  }

  playGrenadeBounce(): void {
    if (this.muted) return;
    this.playTone('triangle', 360, 210, 0.05, 0.05);
  }

  playPurchase(): void {
    if (this.muted) return;
    this.playTone('triangle', 520, 680, 0.09, 0.09);
    setTimeout(() => this.playTone('triangle', 680, 920, 0.12, 0.09), 75);
  }

  playTurretFire(): void {
    if (this.muted) return;
    this.playNoiseBurst(0.04, 0.045, 'highpass', 1800, 600);
    this.playTone('square', 340, 120, 0.035, 0.03);
  }

  playEmp(): void {
    if (this.muted) return;
    this.playTone('sine', 1400, 95, 0.42, 0.18);
    this.playNoiseBurst(0.32, 0.14, 'bandpass', 2400, 320);
  }

  playFlashbang(): void {
    if (this.muted) return;
    this.playNoiseBurst(0.26, 0.2, 'highpass', 2200, 600);
    this.playTone('sine', 1900, 1200, 0.24, 0.09);
  }

  playMelee(): void {
    if (this.muted) return;
    this.playNoiseBurst(0.09, 0.13, 'bandpass', 2400, 520);
    this.playTone('triangle', 360, 120, 0.07, 0.07);
  }

  playWarCry(): void {
    if (this.muted) return;
    this.playTone('sawtooth', 320, 520, 0.16, 0.085);
    this.playNoiseBurst(0.14, 0.07, 'bandpass', 980, 460);
  }

  playLaserLock(): void {
    if (this.muted) return;
    this.playTone('sine', 1320, 1760, 0.11, 0.06);
  }

  playShieldRicochet(): void {
    if (this.muted) return;
    this.playTone('triangle', 1480, 620, 0.08, 0.075);
    this.playNoiseBurst(0.05, 0.06, 'highpass', 2600, 1200);
  }

  playAlert(): void {
    if (this.muted) return;
    this.playTone('sawtooth', 520, 820, 0.14, 0.09);
    setTimeout(() => this.playTone('sawtooth', 780, 980, 0.16, 0.08), 110);
  }

  playAmbush(): void {
    if (this.muted) return;
    this.playTone('triangle', 680, 1140, 0.09, 0.09);
  }

  playCountdownTick(step: number): void {
    if (this.muted) return;
    const freq = step === 1 ? 720 : step === 2 ? 620 : 540;
    this.playTone('triangle', freq, freq * 0.92, 0.09, 0.09);
  }

  playCountdownGo(): void {
    if (this.muted) return;
    this.playTone('triangle', 860, 1120, 0.18, 0.11);
    setTimeout(() => this.playTone('triangle', 1180, 1420, 0.2, 0.1), 80);
  }

  playVictory(): void {
    if (this.muted) return;
    this.playTone('triangle', 440, 660, 0.22, 0.1);
    setTimeout(() => this.playTone('triangle', 660, 880, 0.32, 0.12), 140);
  }

  playDefeat(): void {
    if (this.muted) return;
    this.playTone('sawtooth', 260, 130, 0.28, 0.1);
    setTimeout(() => this.playTone('sawtooth', 180, 82, 0.42, 0.12), 170);
  }
}
