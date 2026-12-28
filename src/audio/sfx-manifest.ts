import alertUrl from '../assets/audio/alert.wav';
import battleBgmUrl from '../assets/audio/battle_bgm.mp3';
import briefingTypeUrl from '../assets/audio/briefing_type.wav';
import dryfireUrl from '../assets/audio/dryfire.wav';
import empUrl from '../assets/audio/emp.wav';
import explosionCrunchUrl from '../assets/audio/explosion_crunch.wav';
import explosionMiniUrl from '../assets/audio/explosion_mini.wav';
import explosionUrl from '../assets/audio/explosion.wav';
import flamethrowerUrl from '../assets/audio/flamethrower.wav';
import grenadeBounceUrl from '../assets/audio/grenade_bounce.wav';
import hitCoverUrl from '../assets/audio/hit_cover.wav';
import hitEnemyUrl from '../assets/audio/hit_enemy.wav';
import launcherUrl from '../assets/audio/launcher.wav';
import lobbyBgmUrl from '../assets/audio/lobby_bgm.mp3';
import meleeUrl from '../assets/audio/melee.wav';
import mgUrl from '../assets/audio/mg.wav';
import pistolUrl from '../assets/audio/pistol.wav';
import plasmaUrl from '../assets/audio/plasma.wav';
import railgunUrl from '../assets/audio/railgun.wav';
import reloadCliploadUrl from '../assets/audio/reload_clipload.wav';
import reloadUrl from '../assets/audio/reload.wav';
import ricochetUrl from '../assets/audio/ricochet.wav';
import shotgunCockUrl from '../assets/audio/shotgun_cock.wav';
import shotgunUrl from '../assets/audio/shotgun.wav';
import rifleUrl from '../assets/audio/rifle.wav';

export type SfxKey =
  | 'rifle'
  | 'pistol'
  | 'mg'
  | 'shotgun'
  | 'explosion'
  | 'explosion_mini'
  | 'explosion_crunch'
  | 'reload'
  | 'reload_clipload'
  | 'shotgun_cock'
  | 'plasma'
  | 'railgun'
  | 'emp'
  | 'launcher'
  | 'flamethrower'
  | 'ricochet'
  | 'grenade_bounce'
  | 'hit_cover'
  | 'hit_enemy'
  | 'melee'
  | 'alert'
  | 'briefing_type'
  | 'dryfire';

export const LOBBY_BGM_URL = lobbyBgmUrl;
export const BATTLE_BGM_URL = battleBgmUrl;

export const SFX_URLS: Record<SfxKey, string> = {
  rifle: rifleUrl,
  pistol: pistolUrl,
  mg: mgUrl,
  shotgun: shotgunUrl,
  explosion: explosionUrl,
  explosion_mini: explosionMiniUrl,
  explosion_crunch: explosionCrunchUrl,
  reload: reloadUrl,
  reload_clipload: reloadCliploadUrl,
  shotgun_cock: shotgunCockUrl,
  plasma: plasmaUrl,
  railgun: railgunUrl,
  emp: empUrl,
  launcher: launcherUrl,
  flamethrower: flamethrowerUrl,
  ricochet: ricochetUrl,
  grenade_bounce: grenadeBounceUrl,
  hit_cover: hitCoverUrl,
  hit_enemy: hitEnemyUrl,
  melee: meleeUrl,
  alert: alertUrl,
  briefing_type: briefingTypeUrl,
  dryfire: dryfireUrl,
};
