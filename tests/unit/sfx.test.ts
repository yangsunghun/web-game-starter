import { afterEach, describe, expect, it, vi } from 'vitest';
import { SoundEngine } from '../../src/audio/sfx';
import { LOBBY_BGM_URL, SFX_URLS } from '../../src/audio/sfx-manifest';

const originalAudioContext = (globalThis as { AudioContext?: unknown }).AudioContext;
const originalAudio = (globalThis as { Audio?: unknown }).Audio;
const originalFetch = globalThis.fetch;

afterEach(() => {
  if (originalAudioContext === undefined) {
    delete (globalThis as { AudioContext?: unknown }).AudioContext;
  } else {
    (globalThis as { AudioContext?: unknown }).AudioContext = originalAudioContext;
  }
  if (originalAudio === undefined) {
    delete (globalThis as { Audio?: unknown }).Audio;
  } else {
    (globalThis as { Audio?: unknown }).Audio = originalAudio;
  }
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe('SoundEngine and SFX manifest', () => {
  it('모든 효과음 키에 비어 있지 않은 URL이 매핑되어 있다', () => {
    const entries = Object.entries(SFX_URLS);
    expect(entries.length).toBeGreaterThanOrEqual(20);
    expect(typeof LOBBY_BGM_URL).toBe('string');
    expect(LOBBY_BGM_URL.length).toBeGreaterThan(0);
    expect(typeof SFX_URLS.briefing_type).toBe('string');
    expect(SFX_URLS.briefing_type.length).toBeGreaterThan(0);
    expect(typeof SFX_URLS.dryfire).toBe('string');
    expect(SFX_URLS.dryfire.length).toBeGreaterThan(0);
    for (const key of [
      'hit_ally',
      'body_fall',
      'war_cry',
      'ui_tick',
      'ui_confirm',
      'mission_victory',
      'mission_defeat',
    ] as const) {
      expect(typeof SFX_URLS[key], key).toBe('string');
      expect(SFX_URLS[key].length, key).toBeGreaterThan(0);
    }
    for (const [key, url] of entries) {
      expect(key.length).toBeGreaterThan(0);
      expect(typeof url).toBe('string');
      expect(url.length).toBeGreaterThan(0);
    }
  });

  it('AudioContext가 없는 환경에서도 음소거와 모든 효과음 메서드가 안전하게 동작한다', () => {
    delete (globalThis as { AudioContext?: unknown }).AudioContext;
    const engine = new SoundEngine();

    expect(engine.isMuted()).toBe(false);
    engine.setMuted(true);
    expect(engine.isMuted()).toBe(true);
    engine.setMuted(false);

    expect(() => {
      engine.unlock();
      engine.playWeaponFire('rifle');
      engine.playWeaponFire('shotgun');
      engine.playWeaponFire('plasma_rifle');
      engine.playExplosion(1.2);
      engine.playHit(true);
      engine.playHit(false);
      engine.playAllyHit(true);
      engine.playAllyHit(false);
      engine.playUnitDeath(false, false);
      engine.playUnitDeath(false, true);
      engine.playUnitDeath(true, false);
      engine.playReload();
      engine.playGrenadeBounce();
      engine.playPurchase();
      engine.playTurretFire();
      engine.playEmp();
      engine.playFlashbang();
      engine.playMelee();
      engine.playWarCry();
      engine.playLaserLock();
      engine.playShieldRicochet();
      engine.playAlert();
      engine.playAmbush();
      engine.playCountdownTick(3);
      engine.playCountdownGo();
      engine.playVictory();
      engine.playDefeat();
      engine.playBriefingType('aria');
      engine.playBriefingType('elena');
      engine.playBriefingType('marco');
      engine.playBriefingType('narrator');
      engine.playDryFire();
      engine.setLobbyBgmActive(true);
      engine.setLobbyBgmActive(false);
      engine.setPageHidden(true);
      engine.destroy();
    }).not.toThrow();
  });

  it('로비 배경음악은 활성 상태, 음소거, 탭 숨김 및 정리 시점에 맞춰 재생과 일시정지를 제어한다', async () => {
    const play = vi.fn().mockResolvedValue(undefined);
    const pause = vi.fn();
    let created = 0;

    class MockAudio {
      loop = false;
      preload = 'none';
      volume = 1;
      paused = true;
      constructor(_url: string) {
        created += 1;
      }
      play() {
        this.paused = false;
        return play();
      }
      pause() {
        this.paused = true;
        pause();
      }
    }

    (globalThis as { Audio?: unknown }).Audio = MockAudio;
    const engine = new SoundEngine();

    engine.setLobbyBgmActive(true);
    expect(created).toBe(1);
    expect(play).toHaveBeenCalledTimes(1);

    engine.setMuted(true);
    expect(pause).toHaveBeenCalledTimes(1);

    engine.setMuted(false);
    expect(play).toHaveBeenCalledTimes(2);

    engine.setPageHidden(true);
    expect(pause).toHaveBeenCalledTimes(2);

    engine.setPageHidden(false);
    expect(play).toHaveBeenCalledTimes(3);

    engine.destroy();
    expect(pause).toHaveBeenCalledTimes(3);
  });

  it('SFX와 BGM 음소거가 독립적으로 동작하고 로비 BGM 전용 재생 및 localStorage 저장을 지원한다', () => {
    window.localStorage.removeItem('web-game:endless-war:audio:v1');
    window.localStorage.removeItem('web-game:endless-war:settings:v1');
    const play = vi.fn().mockResolvedValue(undefined);
    const pause = vi.fn();
    const createdUrls: string[] = [];

    class MockAudio {
      loop = false;
      preload = 'none';
      volume = 1;
      paused = true;
      constructor(url: string) {
        createdUrls.push(url);
      }
      play() {
        this.paused = false;
        return play();
      }
      pause() {
        this.paused = true;
        pause();
      }
    }

    (globalThis as { Audio?: unknown }).Audio = MockAudio;
    const engine = new SoundEngine();
    engine.setLobbyBgmActive(false);
    expect(createdUrls).toHaveLength(0);

    engine.setLobbyBgmActive(true);
    engine.setLobbyBgmActive(false);
    expect(createdUrls).toEqual([LOBBY_BGM_URL]);

    engine.setSfxMuted(true);
    expect(engine.isSfxMuted()).toBe(true);
    expect(engine.isBgmMuted()).toBe(false);
    expect(engine.isMuted()).toBe(false);

    engine.setBgmMuted(true);
    expect(engine.isBgmMuted()).toBe(true);
    expect(engine.isMuted()).toBe(true);

    const restored = new SoundEngine();
    expect(restored.isSfxMuted()).toBe(true);
    expect(restored.isBgmMuted()).toBe(true);
    engine.destroy();
    restored.destroy();
    window.localStorage.removeItem('web-game:endless-war:audio:v1');
    window.localStorage.removeItem('web-game:endless-war:settings:v1');
  });

  it('디코딩된 샘플이 준비되면 버퍼 소스를 재생하고 음소거 및 쓰로틀을 준수한다', async () => {
    const started: string[] = [];
    const mockNode = {
      connect() {
        return mockNode;
      },
      gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      threshold: { setValueAtTime: vi.fn() },
      knee: { setValueAtTime: vi.fn() },
      ratio: { setValueAtTime: vi.fn() },
      attack: { setValueAtTime: vi.fn() },
      release: { setValueAtTime: vi.fn() },
      frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      type: 'lowpass',
    };

    class MockAudioContext {
      state = 'running';
      currentTime = 0;
      sampleRate = 22050;
      destination = mockNode;
      createDynamicsCompressor = () => mockNode;
      createGain = () => mockNode;
      createBiquadFilter = () => mockNode;
      createBufferSource = () => ({
        buffer: null as unknown,
        playbackRate: { setValueAtTime: vi.fn() },
        onended: null as (() => void) | null,
        connect: () => mockNode,
        start: () => {
          started.push('sample');
        },
        stop: vi.fn(),
      });
      createOscillator = () => ({
        ...mockNode,
        start: vi.fn(),
        stop: vi.fn(),
      });
      createBuffer = () => ({ getChannelData: () => new Float32Array(10) });
      resume = () => Promise.resolve();
      decodeAudioData = () => Promise.resolve({ duration: 0.2 } as AudioBuffer);
    }

    (globalThis as { AudioContext?: unknown }).AudioContext = MockAudioContext;
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)),
    }) as unknown as typeof fetch;

    const engine = new SoundEngine();
    engine.unlock();
    await new Promise((r) => setTimeout(r, 20));

    engine.playWeaponFire('mg42');
    engine.playWeaponFire('mg42'); // throttled within 30ms
    expect(started.length).toBe(1);

    engine.setMuted(true);
    engine.playWeaponFire('rifle');
    expect(started.length).toBe(1);
  });
});
