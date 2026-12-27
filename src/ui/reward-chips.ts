import { WEAPON_ART_URLS } from '../domain/art-assets';
import type { ThrowableId, WeaponId } from '../domain/types';
import { getThrowableById, getWeaponById } from '../domain/weapons';
import { getThrowableIconSvg } from './icons';

export function getWeaponArtImg(id: WeaponId): string {
  return `<img class="weapon-art" src="${WEAPON_ART_URLS[id]}" alt="" />`;
}

export function renderRewardChips(
  container: HTMLElement,
  rewardWeapons: readonly WeaponId[],
  rewardThrowables: readonly ThrowableId[],
) {
  container.innerHTML = '';
  for (const wid of rewardWeapons) {
    const w = getWeaponById(wid);
    const chip = document.createElement('span');
    chip.className = 'reward-chip';
    chip.innerHTML = `${getWeaponArtImg(wid)}<span>${w.shortName}</span>`;
    container.appendChild(chip);
  }
  for (const tid of rewardThrowables) {
    const t = getThrowableById(tid);
    const chip = document.createElement('span');
    chip.className = 'reward-chip';
    chip.innerHTML = `${getThrowableIconSvg(tid)}<span>${t.shortName}</span>`;
    container.appendChild(chip);
  }
}
