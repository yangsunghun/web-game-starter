import coverArtUrl from '../assets/cover-art.jpg';
import eraFutureUrl from '../assets/era-future.jpg';
import eraModernUrl from '../assets/era-modern.jpg';
import eraWw2Url from '../assets/era-ww2.jpg';
import portraitAriaUrl from '../assets/portraits/aria.jpg';
import portraitAriaSmileUrl from '../assets/portraits/aria_smile.jpg';
import portraitElenaUrl from '../assets/portraits/elena.jpg';
import portraitElenaSmileUrl from '../assets/portraits/elena_smile.jpg';
import portraitKaitoUrl from '../assets/portraits/kaito.jpg';
import portraitMarcoUrl from '../assets/portraits/marco.jpg';
import portraitVeraUrl from '../assets/portraits/vera.jpg';
import arcCannonUrl from '../assets/weapons/arc_cannon.svg';
import assaultRifleUrl from '../assets/weapons/assault_rifle.svg';
import bazookaUrl from '../assets/weapons/bazooka.jpg';
import dmrUrl from '../assets/weapons/dmr.jpg';
import flamethrowerUrl from '../assets/weapons/flamethrower.jpg';
import grenadeLauncherUrl from '../assets/weapons/grenade_launcher.svg';
import mg42Url from '../assets/weapons/mg42.jpg';
import plasmaRifleUrl from '../assets/weapons/plasma_rifle.svg';
import railgunUrl from '../assets/weapons/railgun.svg';
import rifleUrl from '../assets/weapons/rifle.jpg';
import shotgunUrl from '../assets/weapons/shotgun.jpg';
import silencedPistolUrl from '../assets/weapons/silenced_pistol.jpg';
import silencedSmgUrl from '../assets/weapons/silenced_smg.jpg';
import smartLauncherUrl from '../assets/weapons/smart_launcher.svg';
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
  marco: {},
  kaito: {},
  vera: {},
  aria: { smile: portraitAriaSmileUrl },
};

export function getPortraitArtUrl(npcId: NpcId, expression: NpcExpression = 'neutral'): string {
  return PORTRAIT_EXPRESSION_URLS[npcId][expression] ?? PORTRAIT_ART_URLS[npcId];
}
