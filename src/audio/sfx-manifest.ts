import alertUrl from '../assets/audio/alert.wav';
import bodyFallUrl from '../assets/audio/body_fall.wav';
import briefingTypeUrl from '../assets/audio/briefing_type.wav';
import deathMale1Url from '../assets/audio/death_male_1.wav';
import deathMale2Url from '../assets/audio/death_male_2.wav';
import dryfireUrl from '../assets/audio/dryfire.wav';
import empUrl from '../assets/audio/emp.wav';
import explosionCrunchUrl from '../assets/audio/explosion_crunch.wav';
import explosionMiniUrl from '../assets/audio/explosion_mini.wav';
import explosionUrl from '../assets/audio/explosion.wav';
import flamethrowerUrl from '../assets/audio/flamethrower.wav';
import grenadeBounceUrl from '../assets/audio/grenade_bounce.wav';
import hitAllyUrl from '../assets/audio/hit_ally.wav';
import hitCoverUrl from '../assets/audio/hit_cover.wav';
import hitEnemyUrl from '../assets/audio/hit_enemy.wav';
import hurtMaleUrl from '../assets/audio/hurt_male.wav';
import launcherUrl from '../assets/audio/launcher.wav';
import lobbyBgmUrl from '../assets/audio/lobby_bgm.mp3';
import meleeUrl from '../assets/audio/melee.wav';
import mgUrl from '../assets/audio/mg.wav';
import missionDefeatUrl from '../assets/audio/mission_defeat.wav';
import missionVictoryUrl from '../assets/audio/mission_victory.wav';
import pistolUrl from '../assets/audio/pistol.wav';
import plasmaUrl from '../assets/audio/plasma.wav';
import railgunUrl from '../assets/audio/railgun.wav';
import reloadCliploadUrl from '../assets/audio/reload_clipload.wav';
import reloadUrl from '../assets/audio/reload.wav';
import ricochetUrl from '../assets/audio/ricochet.wav';
import rifleUrl from '../assets/audio/rifle.wav';
import shotgunCockUrl from '../assets/audio/shotgun_cock.wav';
import shotgunUrl from '../assets/audio/shotgun.wav';
import uiConfirmUrl from '../assets/audio/ui_confirm.wav';
import uiTickUrl from '../assets/audio/ui_tick.wav';
import warCryUrl from '../assets/audio/war_cry.wav';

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
  | 'hit_ally'
  | 'body_fall'
  | 'hurt_male'
  | 'death_male_1'
  | 'death_male_2'
  | 'war_cry'
  | 'melee'
  | 'alert'
  | 'briefing_type'
  | 'dryfire'
  | 'ui_tick'
  | 'ui_confirm'
  | 'mission_victory'
  | 'mission_defeat';

export const LOBBY_BGM_URL = lobbyBgmUrl;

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
  hit_ally: hitAllyUrl,
  body_fall: bodyFallUrl,
  hurt_male: hurtMaleUrl,
  death_male_1: deathMale1Url,
  death_male_2: deathMale2Url,
  war_cry: warCryUrl,
  melee: meleeUrl,
  alert: alertUrl,
  briefing_type: briefingTypeUrl,
  dryfire: dryfireUrl,
  ui_tick: uiTickUrl,
  ui_confirm: uiConfirmUrl,
  mission_victory: missionVictoryUrl,
  mission_defeat: missionDefeatUrl,
};
