import type { SquadOrder } from '../core/ai/squad-ai';
import type { GameModeId } from '../core/modes/mode-engine';
import type { ThrowableId, WeaponId, WeaponSpec } from '../data/weapons';

const WEAPON_PATHS: Record<WeaponId, string> = {
  rifle:
    '<path d="M4 15l10-3h20l2-2h4v2h19v2H38v2H22l-4 3H7z" fill="currentColor"/><rect x="27" y="9" width="7" height="2" fill="currentColor" opacity=".7"/>',
  smg: '<path d="M8 10h28v3h14v2H36v2h-6l-2 6h-4l1-6h-6v3h-5v-3H8z" fill="currentColor"/><rect x="19" y="13" width="3" height="8" rx="1" fill="currentColor" opacity=".75"/>',
  mg42: '<path d="M4 14l9-3h26v1h19v2H39v2h-7l-2 5h-3l1-5H17l-3 3H6z" fill="currentColor"/><path d="M45 15l3 6M48 15l-2 6" stroke="currentColor" stroke-width="1.6"/>',
  shotgun:
    '<path d="M5 15l10-3h28v2h14v2H35v2H20l-4 3H7z" fill="currentColor"/><rect x="33" y="14" width="12" height="3.5" rx="1" fill="currentColor" opacity=".75"/>',
  sniper:
    '<path d="M3 15l10-3h21v1h27v1.8H35v2H20l-4 3H5z" fill="currentColor"/><rect x="19" y="6.5" width="14" height="3.2" rx="1" fill="currentColor" opacity=".85"/>',
  flamethrower:
    '<path d="M7 11h34v2h12v2H41v2H22l-3 4h-4l1-4H7z" fill="currentColor"/><rect x="12" y="6" width="14" height="4.5" rx="2" fill="currentColor" opacity=".7"/><circle cx="56" cy="14" r="2.6" fill="#ff9036"/>',
  bazooka:
    '<path d="M5 9h5l2 2h38l4-1.5v7L50 15H12l-2 2H5z" fill="currentColor"/><rect x="26" y="15" width="5" height="5" fill="currentColor" opacity=".8"/>',
  assault_rifle:
    '<path d="M6 10h10v2h22v1h19v2H38v2h-9l-2 5h-3.5l1-5h-7v3h-4v-3H6z" fill="currentColor"/><path d="M27 16l2.5 5H26l-2-5z" fill="currentColor" opacity=".75"/>',
  dmr: '<path d="M4 14l10-2h22v1h24v1.8H36v2H22l-2 4h-3l1-4h-4v2H6z" fill="currentColor"/><rect x="20" y="7" width="12" height="3" rx="1" fill="currentColor" opacity=".82"/>',
  grenade_launcher:
    '<path d="M6 12h12l2-3h15l2 3h16v4H37l-2 3h-5l-1 4h-4l1-4H16l-3 2H6z" fill="currentColor"/><circle cx="27" cy="13.5" r="4.5" fill="currentColor" opacity=".72"/>',
  plasma_rifle:
    '<path d="M7 10h24l3 2h18l4 1v3l-4 1H34l-3 2H20l-2 3h-4l1-3H7z" fill="currentColor"/><rect x="22" y="12.5" width="24" height="3" rx="1" fill="#62f2ff"/>',
  arc_cannon:
    '<path d="M7 10h25l3 1.5h10V9l12 2.5h-9v2h9l-12 2.5v-2.5H35l-3 1.5H19l-2 3.5h-4l1-3.5H7z" fill="currentColor"/><path d="M47 12l4-2 2 2 4-1" stroke="#92f7ff" stroke-width="1.5" fill="none"/>',
  smart_launcher:
    '<rect x="6" y="7" width="44" height="10" rx="2" fill="currentColor"/><rect x="50" y="8" width="6" height="8" rx="1" fill="#ff7ef5"/><rect x="19" y="17" width="6" height="5" fill="currentColor" opacity=".8"/>',
  railgun:
    '<path d="M5 10h20l3 1h30v2H28v2h30v2H28l-3 1H14l-2 3H8l1-3H5z" fill="currentColor"/><rect x="26" y="12.8" width="32" height="2.4" fill="#62f2ff"/>',
  silenced_pistol:
    '<path d="M12 10h19v2h21v3H31v1h-6l-2 6h-5l1.5-6H12z" fill="currentColor"/><rect x="33" y="11.5" width="18" height="4" rx="1" fill="currentColor" opacity=".78"/>',
  silenced_smg:
    '<path d="M7 10h25v2h24v3H32v2h-6l-2 5h-4l1-5h-6v3h-4v-3H7z" fill="currentColor"/><rect x="34" y="11.5" width="21" height="4" rx="1" fill="currentColor" opacity=".82"/>',
};

const THROWABLE_PATHS: Record<ThrowableId, string> = {
  frag: '<rect x="9" y="3" width="6" height="4" rx="1" fill="currentColor"/><circle cx="12" cy="14" r="6.5" fill="currentColor"/><path d="M12 7.5v13M5.5 14h13" stroke="#182012" stroke-width="1.4"/>',
  flashbang:
    '<rect x="8.5" y="4" width="7" height="16" rx="2.5" fill="currentColor"/><path d="M12 2l2 2M18 9l3-1M18 14l3 1M6 9L3 8" stroke="#fff4a8" stroke-width="1.6"/>',
  emp: '<circle cx="12" cy="13" r="6.5" fill="currentColor"/><circle cx="12" cy="13" r="3" fill="#62f2ff"/><path d="M12 2v4M5 6l2.5 2.5M19 6l-2.5 2.5" stroke="#62f2ff" stroke-width="1.6"/>',
};

const MODE_PATHS: Record<GameModeId, string> = {
  stealth:
    '<path d="M5 19l11-11 2-4-4 2L3 17l2 2z" fill="currentColor"/><circle cx="15" cy="15" r="5.5" stroke="currentColor" stroke-width="1.6" fill="none" opacity=".75"/>',
  assault:
    '<path d="M3 16h12V8h11l-3 4 3 4H15v6H3z" fill="currentColor" opacity=".25"/><path d="M4 18V5l14 4-14 4M18 19l4-4-4-4M13 15h9" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="square"/>',
  defense:
    '<path d="M12 2.5L4 6v6.2c0 5 3.4 8.7 8 10.3 4.6-1.6 8-5.3 8-10.3V6l-8-3.5z" fill="currentColor" opacity=".22"/><path d="M12 2.5L4 6v6.2c0 5 3.4 8.7 8 10.3 4.6-1.6 8-5.3 8-10.3V6l-8-3.5z" stroke="currentColor" stroke-width="1.9" fill="none"/><path d="M9 11h6v5H9zM11 8h2v3h-2z" fill="currentColor"/>',
  domination:
    '<polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" fill="currentColor" opacity=".2" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="8" r="2.2" fill="currentColor"/><circle cx="8" cy="15" r="2.2" fill="currentColor"/><circle cx="16" cy="15" r="2.2" fill="currentColor"/>',
};

const ORDER_PATHS: Record<SquadOrder, string> = {
  follow:
    '<path d="M4 14l4-4 4 4M12 10l4-4 4 4M12 17l4-4 4 4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="square"/>',
  charge:
    '<path d="M4 6l6 6-6 6M12 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="square"/>',
  hold: '<circle cx="12" cy="12" r="7" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/>',
};

export type HudIconKind =
  | 'hp'
  | 'wave'
  | 'enemy'
  | 'ally'
  | 'kill'
  | 'score'
  | 'best'
  | 'gold'
  | 'hq'
  | 'sound_on'
  | 'sound_off'
  | 'melee'
  | 'lock'
  | 'check';

const HUD_PATHS: Record<HudIconKind, string> = {
  hp: '<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z" fill="currentColor"/>',
  wave: '<path d="M3 16c3-6 6-6 9 0s6 6 9 0M3 9c3-4 6-4 9 0s6 4 9 0" stroke="currentColor" stroke-width="2.2" fill="none"/>',
  enemy:
    '<circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/>',
  ally: '<circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4.5 20c.5-4.5 3.8-7 7.5-7s7 2.5 7.5 7z" fill="currentColor"/>',
  kill: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.8" stroke-linecap="square"/>',
  score:
    '<polygon points="12,3 15,9 21.5,9.8 16.5,14.2 18,21 12,17.5 6,21 7.5,14.2 2.5,9.8 9,9" fill="currentColor"/>',
  best: '<path d="M7 4h10v5a5 5 0 01-10 0V4zM5 6h2v3a3 3 0 01-2-3zm12 0h2a3 3 0 01-2 3V6zM11 14h2v4h-2zm-3 4h8v2H8z" fill="currentColor"/>',
  gold: '<polygon points="12,2.5 20.5,8.5 17.5,20.5 6.5,20.5 3.5,8.5" fill="currentColor" opacity=".88"/><circle cx="12" cy="12" r="3" fill="#181c14"/>',
  hq: '<path d="M4 20V8l8-4 8 4v12h-5v-5H9v5z" fill="currentColor"/>',
  sound_on:
    '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" stroke-width="1.8" fill="none"/>',
  sound_off:
    '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2"/>',
  melee:
    '<path d="M5 19l11-11 3-4-4 3L4 18z" fill="currentColor"/><path d="M10 14l4 4" stroke="currentColor" stroke-width="2"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10.5" rx="1.5" fill="currentColor"/><path d="M8 10.5V7.5a4 4 0 018 0v3" stroke="currentColor" stroke-width="2.1" fill="none"/><circle cx="12" cy="15.5" r="1.6" fill="#11150f"/>',
  check:
    '<path d="M4.5 12.5l5 5L19.5 6.5" stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="square"/>',
};

export function getWeaponIconSvg(id: WeaponId): string {
  return `<svg class="weapon-svg" viewBox="0 0 64 24" aria-hidden="true">${WEAPON_PATHS[id]}</svg>`;
}

export function getThrowableIconSvg(id: ThrowableId): string {
  return `<svg class="throwable-svg" viewBox="0 0 24 24" aria-hidden="true">${THROWABLE_PATHS[id]}</svg>`;
}

export function getModeIconSvg(mode: GameModeId): string {
  return `<svg class="mode-svg" viewBox="0 0 24 24" aria-hidden="true">${MODE_PATHS[mode]}</svg>`;
}

export function getOrderIconSvg(order: SquadOrder): string {
  return `<svg class="order-svg" viewBox="0 0 24 24" aria-hidden="true">${ORDER_PATHS[order]}</svg>`;
}

export function getHudIconSvg(kind: HudIconKind): string {
  return `<svg class="hud-svg" viewBox="0 0 24 24" aria-hidden="true">${HUD_PATHS[kind]}</svg>`;
}

export function getWeaponStatBars(weapon: WeaponSpec): {
  power: number;
  rate: number;
  range: number;
} {
  const burstDamage = weapon.damage * Math.max(1, weapon.pellets);
  const power = Math.round(Math.min(100, Math.max(12, (burstDamage / 135) * 100)));
  const rps = 1000 / Math.max(45, weapon.fireIntervalMs);
  const rate = Math.round(Math.min(100, Math.max(10, (Math.log2(rps + 1) / Math.log2(19)) * 100)));
  const range = Math.round(Math.min(100, Math.max(14, (weapon.range / 1300) * 100)));
  return { power, rate, range };
}
