import coverArtUrl from '../assets/cover-art.jpg';
import eraFutureUrl from '../assets/era-future.jpg';
import eraModernUrl from '../assets/era-modern.jpg';
import eraWw2Url from '../assets/era-ww2.jpg';
import propCrateUrl from '../assets/props/prop_crate.png';
import propHedgehogUrl from '../assets/props/prop_hedgehog.png';
import propReactorUrl from '../assets/props/prop_reactor.png';
import propTankWreckUrl from '../assets/props/prop_tank_wreck.png';
import portraitAriaUrl from '../assets/portraits/aria.jpg';
import portraitAriaSmileUrl from '../assets/portraits/aria_smile.jpg';
import portraitElenaUrl from '../assets/portraits/elena.jpg';
import portraitElenaSmileUrl from '../assets/portraits/elena_smile.jpg';
import portraitKaitoUrl from '../assets/portraits/kaito.jpg';
import portraitMarcoUrl from '../assets/portraits/marco.jpg';
import portraitMarcoSmileUrl from '../assets/portraits/marco_smile.jpg';
import portraitVeraUrl from '../assets/portraits/vera.jpg';
import portraitVeraSmileUrl from '../assets/portraits/vera_smile.jpg';
import unitAllyFutureUrl from '../assets/units/ally_future.png';
import unitAllyFutureUnarmedUrl from '../assets/units/ally_future_unarmed.png';
import unitAllyModernUrl from '../assets/units/ally_modern.png';
import unitAllyModernUnarmedUrl from '../assets/units/ally_modern_unarmed.png';
import unitAllyWw2Url from '../assets/units/ally_ww2.png';
import unitAllyWw2UnarmedUrl from '../assets/units/ally_ww2_unarmed.png';
import unitEnemyCyberUrl from '../assets/units/enemy_cyber.png';
import unitEnemyDroneUrl from '../assets/units/enemy_drone.png';
import unitEnemyFutureUrl from '../assets/units/enemy_future.png';
import unitEnemyKatanaUrl from '../assets/units/enemy_katana.png';
import unitEnemyModernUrl from '../assets/units/enemy_modern.png';
import unitEnemyRiotUrl from '../assets/units/enemy_riot.png';
import unitEnemySpiderUrl from '../assets/units/enemy_spider.png';
import unitEnemyWw2HeavyUrl from '../assets/units/enemy_ww2_heavy.png';
import unitEnemyWw2Url from '../assets/units/enemy_ww2.png';
import unitEnemyInfectedUrl from '../assets/units/enemy_infected.png';
import unitEnemyInfectedRunnerUrl from '../assets/units/enemy_infected_runner.png';
import unitEnemyInfectedBloaterUrl from '../assets/units/enemy_infected_bloater.png';
import unitEnemyInfectedBossUrl from '../assets/units/enemy_infected_boss.png';
import arcCannonUrl from '../assets/weapons/arc_cannon.jpg';
import assaultRifleUrl from '../assets/weapons/assault_rifle.jpg';
import bazookaUrl from '../assets/weapons/bazooka.jpg';
import dmrUrl from '../assets/weapons/dmr.jpg';
import flamethrowerUrl from '../assets/weapons/flamethrower.jpg';
import grenadeLauncherUrl from '../assets/weapons/grenade_launcher.jpg';
import mg42Url from '../assets/weapons/mg42.jpg';
import plasmaRifleUrl from '../assets/weapons/plasma_rifle.jpg';
import railgunUrl from '../assets/weapons/railgun.jpg';
import rifleUrl from '../assets/weapons/rifle.jpg';
import shotgunUrl from '../assets/weapons/shotgun.jpg';
import silencedPistolUrl from '../assets/weapons/silenced_pistol.jpg';
import silencedSmgUrl from '../assets/weapons/silenced_smg.jpg';
import smartLauncherUrl from '../assets/weapons/smart_launcher.jpg';
import smgUrl from '../assets/weapons/smg.jpg';
import sniperUrl from '../assets/weapons/sniper.jpg';
import type { NpcExpression, NpcId } from './dialogue';
import type { EraId, WeaponId } from './types';

export const COVER_ART_URL = coverArtUrl;

export const ERA_ART_URLS: Record<EraId, string> = {
  ww2: eraWw2Url,
  modern: eraModernUrl,
  future: eraFutureUrl,
};

export const WEAPON_ART_URLS: Record<WeaponId, string> = {
  rifle: rifleUrl,
  smg: smgUrl,
  mg42: mg42Url,
  shotgun: shotgunUrl,
  sniper: sniperUrl,
  flamethrower: flamethrowerUrl,
  bazooka: bazookaUrl,
  assault_rifle: assaultRifleUrl,
  dmr: dmrUrl,
  grenade_launcher: grenadeLauncherUrl,
  plasma_rifle: plasmaRifleUrl,
  arc_cannon: arcCannonUrl,
  smart_launcher: smartLauncherUrl,
  railgun: railgunUrl,
  silenced_pistol: silencedPistolUrl,
  silenced_smg: silencedSmgUrl,
  kar98k: rifleUrl,
  mp40: smgUrl,
  kar98k_sniper: sniperUrl,
  panzerschreck: bazookaUrl,
  flammenwerfer: flamethrowerUrl,
  ak74m: assaultRifleUrl,
  rpg7: bazookaUrl,
};

export const PORTRAIT_ART_URLS: Record<NpcId, string> = {
  elena: portraitElenaUrl,
  marco: portraitMarcoUrl,
  kaito: portraitKaitoUrl,
  vera: portraitVeraUrl,
  aria: portraitAriaUrl,
};

export const PORTRAIT_EXPRESSION_URLS: Record<NpcId, Partial<Record<NpcExpression, string>>> = {
  elena: { smile: portraitElenaSmileUrl },
  marco: { smile: portraitMarcoSmileUrl },
  kaito: {},
  vera: { smile: portraitVeraSmileUrl },
  aria: { smile: portraitAriaSmileUrl },
};

export function getPortraitArtUrl(npcId: NpcId, expression: NpcExpression = 'neutral'): string {
  return PORTRAIT_EXPRESSION_URLS[npcId][expression] ?? PORTRAIT_ART_URLS[npcId];
}

export type UnitSpriteKey =
  | 'ally_ww2'
  | 'ally_ww2_unarmed'
  | 'ally_modern'
  | 'ally_modern_unarmed'
  | 'ally_future'
  | 'ally_future_unarmed'
  | 'enemy_ww2'
  | 'enemy_katana'
  | 'enemy_ww2_heavy'
  | 'enemy_modern'
  | 'enemy_riot'
  | 'enemy_future'
  | 'enemy_cyber'
  | 'enemy_drone'
  | 'enemy_spider'
  | 'enemy_infected'
  | 'enemy_infected_runner'
  | 'enemy_infected_bloater'
  | 'enemy_infected_boss';

export const UNIT_SPRITE_URLS: Record<UnitSpriteKey, string> = {
  ally_ww2: unitAllyWw2Url,
  ally_ww2_unarmed: unitAllyWw2UnarmedUrl,
  ally_modern: unitAllyModernUrl,
  ally_modern_unarmed: unitAllyModernUnarmedUrl,
  ally_future: unitAllyFutureUrl,
  ally_future_unarmed: unitAllyFutureUnarmedUrl,
  enemy_ww2: unitEnemyWw2Url,
  enemy_katana: unitEnemyKatanaUrl,
  enemy_ww2_heavy: unitEnemyWw2HeavyUrl,
  enemy_modern: unitEnemyModernUrl,
  enemy_riot: unitEnemyRiotUrl,
  enemy_future: unitEnemyFutureUrl,
  enemy_cyber: unitEnemyCyberUrl,
  enemy_drone: unitEnemyDroneUrl,
  enemy_spider: unitEnemySpiderUrl,
  enemy_infected: unitEnemyInfectedUrl,
  enemy_infected_runner: unitEnemyInfectedRunnerUrl,
  enemy_infected_bloater: unitEnemyInfectedBloaterUrl,
  enemy_infected_boss: unitEnemyInfectedBossUrl,
};

export type PropSpriteKey = 'tank_wreck' | 'hedgehog' | 'reactor' | 'crate';

export const PROP_SPRITE_URLS: Record<PropSpriteKey, string> = {
  tank_wreck: propTankWreckUrl,
  hedgehog: propHedgehogUrl,
  reactor: propReactorUrl,
  crate: propCrateUrl,
};
