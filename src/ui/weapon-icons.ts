import type { SquadOrder } from '../core/ai/squad-ai';
import type { GameModeId } from '../core/modes/mode-engine';
import type { ThrowableId, WeaponId, WeaponSpec } from '../data/weapons';

const WEAPON_PATHS: Record<WeaponId, string> = {
  rifle:
    '<path d="M3 16.5l10-4h16v3.5H19l-5 3H6z" fill="#9b6b3f"/><path d="M19 11.5h15l1.5-2h3.5v2h21v2.2H35v2H19z" fill="currentColor"/><rect x="23" y="10.2" width="12" height="1.4" fill="#d8dde0" opacity=".45"/><rect x="29" y="8.2" width="5" height="2" rx=".5" fill="#e3b854"/>',
  smg: '<path d="M6 10.5h29v3.2h15v2.2H35v2.2h-7l-2 5.2h-4l1-5.2h-5v3.2h-4.5v-3.2H6z" fill="currentColor"/><rect x="20" y="13.5" width="3.5" height="8.5" rx=".8" fill="#5b636b"/><rect x="8" y="11.5" width="11" height="1.4" fill="#9b6b3f" opacity=".8"/><rect x="35" y="11.2" width="14" height="1" fill="#ffffff" opacity=".28"/>',
  mg42: '<path d="M3 14.5l9-3.5h8v5.5h-7l-3 2.5H5z" fill="#9b6b3f"/><path d="M19 10.5h21v1.4h20v2.4H40v2.2h-8l-2 5.2h-3.4l1-5.2H19z" fill="currentColor"/><rect x="41" y="11.4" width="17" height="1.2" fill="#ffffff" opacity=".25"/><rect x="26" y="13.8" width="5" height="4.8" rx=".8" fill="#e3b854"/><path d="M46 15l3 6.5M49 15l-2.5 6.5" stroke="#8a9299" stroke-width="1.6"/>',
  shotgun:
    '<path d="M4 16l10-3.5h12v4H18l-4 2.8H6z" fill="#9b6b3f"/><path d="M22 11.5h14v1.8h22v2.2H36v2.2H22z" fill="currentColor"/><rect x="34" y="14.2" width="13" height="3.6" rx="1" fill="#7d512b"/><rect x="36" y="11.8" width="21" height="1.2" fill="#ffffff" opacity=".3"/><rect x="24" y="13.5" width="3.5" height="2" fill="#e0553e"/>',
  sniper:
    '<path d="M2 16l10-3.5h15v3.5H18l-4 2.8H4z" fill="#9b6b3f"/><path d="M22 11.5h14v1.4h26v1.8H36v2.2H22z" fill="currentColor"/><rect x="19" y="5.8" width="16" height="3.6" rx="1" fill="#2c3338"/><rect x="34" y="6.3" width="2" height="2.6" fill="#7be3f6"/><rect x="18" y="6.3" width="1.6" height="2.6" fill="#7be3f6"/><rect x="23" y="9.4" width="1.8" height="2.1" fill="#59626a"/><rect x="30" y="9.4" width="1.8" height="2.1" fill="#59626a"/><path d="M46 15l2 5M49 15l-1.5 5" stroke="#8a9299" stroke-width="1.3"/>',
  flamethrower:
    '<path d="M6 11.2h35v2.4h13v2.2H41v2.2H21l-2.8 4.2h-4l1-4.2H6z" fill="currentColor"/><rect x="11" y="5.2" width="16" height="5.2" rx="2.4" fill="#d95b2b"/><rect x="14" y="6.2" width="10" height="1.4" rx=".7" fill="#ffb37a" opacity=".7"/><rect x="29" y="7" width="8" height="3.5" rx="1" fill="#707880"/><circle cx="57" cy="14.6" r="3" fill="#ff9036"/><circle cx="57.5" cy="14.6" r="1.4" fill="#fff09c"/>',
  bazooka:
    '<path d="M4 9.5h5l2 2h38v6H11l-2 2H4z" fill="currentColor"/><rect x="11" y="12.2" width="38" height="1.5" fill="#ffffff" opacity=".2"/><path d="M49 10.5l9 4-9 4z" fill="#e0553e"/><rect x="25" y="17.5" width="5" height="4.8" fill="#5b636b"/><rect x="35" y="8" width="2.2" height="3.5" fill="#e3b854"/>',
  assault_rifle:
    '<path d="M5 10.5h9v2h24v1h19v2H38v2.2h-9l-2 5h-3.6l1-5h-7v3h-4v-3H5z" fill="currentColor"/><path d="M26 16.5l3 5.2h-3.8l-2.4-5.2z" fill="#b8a378"/><rect x="15" y="13.2" width="8" height="1.4" fill="#b8a378" opacity=".8"/><rect x="21" y="8.2" width="7" height="2.4" rx=".6" fill="#2c3338"/><circle cx="25" cy="9.2" r="1" fill="#ff5a4a"/><rect x="38" y="13.8" width="18" height="1" fill="#ffffff" opacity=".28"/>',
  dmr: '<path d="M3 14.5l10-2.2h14v4H18l-3 2.8H5z" fill="#b8a378"/><path d="M22 11.2h15v1.4h23v1.8H37v2.2H22z" fill="currentColor"/><rect x="19" y="6.2" width="15" height="3.4" rx="1" fill="#2c3338"/><rect x="33" y="6.7" width="1.8" height="2.4" fill="#7be3f6"/><rect x="27" y="16.4" width="3.8" height="4.4" fill="#59626a"/><rect x="37" y="13" width="22" height=".9" fill="#ffffff" opacity=".3"/>',
  grenade_launcher:
    '<path d="M5 12h12l2.2-3.5h16.5l2.2 3.5h16v4.4H38l-2.2 3.2h-5l-1 3.8h-4l1-3.8H16l-3 2H5z" fill="currentColor"/><circle cx="27.5" cy="14" r="5" fill="#464d54"/><circle cx="27.5" cy="14" r="3.4" fill="#e3b854" opacity=".85"/><circle cx="27.5" cy="14" r="1.4" fill="#1e2226"/><rect x="38" y="12.5" width="15" height="1.2" fill="#ffffff" opacity=".25"/>',
  plasma_rifle:
    '<path d="M6 10h24l3.5 2h19l4.5 1.2v3.6L52.5 18h-19L30 20H18l-2 2.8h-4l1-2.8H6z" fill="currentColor"/><rect x="21" y="12.6" width="25" height="3.6" rx="1.2" fill="#152b38"/><rect x="23" y="13.5" width="21" height="1.8" rx=".8" fill="#62f2ff"/><rect x="48" y="13.6" width="6" height="1.6" fill="#cfffff" opacity=".85"/><rect x="11" y="11" width="10" height="1.5" fill="#92f7ff" opacity=".6"/>',
  arc_cannon:
    '<path d="M6 9.8h24l3 1.6h12V8.8l13 2.8h-10v2.8h10L45 17.2v-2.6H33l-3 1.6H18l-2 3.6h-4l1-3.6H6z" fill="currentColor"/><rect x="18" y="11.6" width="12" height="2.6" rx="1" fill="#1a3444"/><rect x="20" y="12.3" width="8" height="1.2" fill="#62f2ff"/><path d="M47 13l4-2.2 2.2 2.2 4.3-1.2" stroke="#92f7ff" stroke-width="1.6" fill="none"/>',
  smart_launcher:
    '<rect x="5" y="7" width="46" height="10.4" rx="2" fill="currentColor"/><rect x="11" y="9" width="28" height="6.4" rx="1" fill="#2c2438"/><rect x="13" y="10.5" width="24" height="1.4" fill="#ff7ef5" opacity=".75"/><rect x="13" y="13" width="24" height="1.4" fill="#ff7ef5" opacity=".45"/><rect x="51" y="8" width="6.5" height="8.4" rx="1.2" fill="#ff7ef5"/><rect x="18" y="17.4" width="6.5" height="5" fill="#524663"/><rect x="33" y="5" width="5" height="2" rx=".6" fill="#62f2ff"/>',
  railgun:
    '<path d="M4 9.6h21l3 1.2h31v2.2H28v2h31v2.2H28l-3 1.2H14l-2 3H7.5l1-3H4z" fill="currentColor"/><rect x="26" y="12.9" width="33" height="2.2" fill="#62f2ff"/><rect x="26" y="13.5" width="33" height=".9" fill="#e6ffff"/><rect x="12" y="11.2" width="10" height="5.6" rx="1" fill="#1b3342"/><rect x="14" y="12.4" width="6" height="3.2" fill="#62f2ff" opacity=".8"/>',
  silenced_pistol:
    '<path d="M11 9.8h19v2.2h3v3.2h-3v1.2h-6l-2.2 6h-5.2l1.6-6H11z" fill="currentColor"/><rect x="33" y="11.4" width="21" height="4.2" rx="1.2" fill="#2d3438"/><path d="M38 11.4v4.2M43 11.4v4.2M48 11.4v4.2" stroke="#6d787f" stroke-width="1"/><rect x="13" y="10.8" width="14" height="1" fill="#ffffff" opacity=".28"/>',
  silenced_smg:
    '<path d="M6 10h26v2.2h3v3.2h-3v2.2h-6.5l-2 5h-4l1-5h-6v3.2h-4v-3.2H6z" fill="currentColor"/><rect x="35" y="11.4" width="22" height="4.2" rx="1.2" fill="#2d3438"/><path d="M40 11.4v4.2M45 11.4v4.2M50 11.4v4.2" stroke="#6d787f" stroke-width="1"/><rect x="19" y="13.6" width="3.2" height="7" rx=".6" fill="#59636b"/><rect x="12" y="8.2" width="7" height="2" rx=".5" fill="#7be3f6" opacity=".75"/>',
};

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
