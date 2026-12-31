import type { GameModeId, SquadOrder, ThrowableId } from '../domain/types';
import type { WeaponSpec } from '../domain/weapons';

const THROWABLE_PATHS: Record<ThrowableId, string> = {
  frag: '<rect x="9" y="3" width="6" height="4.2" rx=".8" fill="#8b9485"/><path d="M15 4.2l3.2 4.5-1.4 1.2-2.8-4z" fill="#b8b59a"/><circle cx="7.5" cy="5.5" r="2" stroke="#e3b854" stroke-width="1.4" fill="none"/><circle cx="12" cy="14.2" r="6.8" fill="currentColor"/><path d="M12 7.5v13.4M5.4 14.2h13.2M7.2 9.8h9.6M7.2 18.6h9.6" stroke="#182012" stroke-width="1.2"/><rect x="7" y="12.8" width="10" height="2.4" fill="#e3b854" opacity=".6"/>',
  flashbang:
    '<rect x="8.2" y="4" width="7.6" height="16.2" rx="2.2" fill="currentColor"/><rect x="8.2" y="9.2" width="7.6" height="3.2" fill="#f2d257"/><circle cx="12" cy="15.2" r="1.2" fill="#182012"/><circle cx="12" cy="7.2" r="1.1" fill="#182012"/><path d="M12 2l2.2 2M18 9.2l3.2-1.2M18 14.2l3.2 1.2M6 9.2L2.8 8" stroke="#fff4a8" stroke-width="1.6"/>',
  emp: '<circle cx="12" cy="13.2" r="6.8" fill="currentColor"/><circle cx="12" cy="13.2" r="4.2" fill="#102938"/><circle cx="12" cy="13.2" r="2.6" fill="#62f2ff"/><path d="M12 2.2v3.6M4.8 6l2.5 2.5M19.2 6l-2.5 2.5M2.6 13.2h2.2M19.2 13.2h2.2" stroke="#62f2ff" stroke-width="1.6"/>',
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
  survival:
    '<circle cx="12" cy="12" r="7.2" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 7.2v5.2l3.2 2" stroke="currentColor" stroke-width="1.8" fill="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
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
  | 'check'
  | 'armory'
  | 'comms'
  | 'medal'
  | 'settings';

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
  armory:
    '<path d="M2 10h14l2-2h4v3h-2l-1 1h-3v4h-3v-3H9l-1.5 3H5l1-4H2z" fill="currentColor"/><rect x="12" y="13" width="2" height="4" fill="#11150f"/>',
  comms:
    '<path d="M6 10h12v10H6z" fill="currentColor" opacity=".25"/><rect x="6" y="10" width="12" height="10" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M9 10V4M15 10l3-5M9 14h6M9 17h4" stroke="currentColor" stroke-width="1.8" fill="none"/>',
  medal:
    '<path d="M7 3h4l1 5h-4zM17 3h-4l-1 5h4z" fill="currentColor" opacity=".75"/><circle cx="12" cy="14.5" r="6" stroke="currentColor" stroke-width="1.9" fill="none"/><polygon points="12,10.5 13.3,13.2 16.2,13.5 14,15.4 14.7,18.2 12,16.7 9.3,18.2 10,15.4 7.8,13.5 10.7,13.2" fill="currentColor"/>',
  settings:
    '<circle cx="12" cy="12" r="3.1" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/>',
};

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
