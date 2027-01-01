export type EraId = 'ww2' | 'modern' | 'future';

export type WeaponId =
  | 'rifle'
  | 'smg'
  | 'mg42'
  | 'shotgun'
  | 'sniper'
  | 'flamethrower'
  | 'bazooka'
  | 'assault_rifle'
  | 'dmr'
  | 'grenade_launcher'
  | 'plasma_rifle'
  | 'arc_cannon'
  | 'smart_launcher'
  | 'railgun'
  | 'silenced_pistol'
  | 'silenced_smg'
  | 'kar98k'
  | 'mp40'
  | 'kar98k_sniper'
  | 'panzerschreck'
  | 'flammenwerfer'
  | 'ak74m'
  | 'rpg7';

export type ThrowableId = 'frag' | 'flashbang' | 'emp';
export type FireMode = 'semi' | 'auto' | 'stream' | 'charge';
export type ProjectileKind =
  'bullet' | 'pellet' | 'flame' | 'rocket' | 'rail' | 'arc_grenade' | 'arc' | 'homing';

export type CampaignId = EraId;
export type CampaignTabId = CampaignId | 'event';

export type StageId =
  | 'ww2-1'
  | 'ww2-2'
  | 'ww2-3'
  | 'ww2-4'
  | 'ww2-5'
  | 'ww2-6'
  | 'ww2-7'
  | 'ww2-8'
  | 'ww2-9'
  | 'ww2-10'
  | 'mod-1'
  | 'mod-2'
  | 'mod-3'
  | 'mod-4'
  | 'mod-5'
  | 'mod-6'
  | 'mod-7'
  | 'mod-8'
  | 'mod-9'
  | 'mod-10'
  | 'fut-1'
  | 'fut-2'
  | 'fut-3'
  | 'fut-4'
  | 'fut-5'
  | 'fut-6'
  | 'fut-7'
  | 'fut-8'
  | 'fut-9'
  | 'fut-10'
  | 'ev-beach'
  | 'ev-defense'
  | 'ev-shrine'
  | 'ev-metro'
  | 'ev-convoy'
  | 'ev-omega'
  | 'ev-rhine'
  | 'ev-airfield'
  | 'ev-canyon'
  | 'ev-outbreak';

export type UnitRole =
  | 'rifleman'
  | 'assault'
  | 'sniper'
  | 'heavy'
  | 'mg_gunner'
  | 'katana_rusher'
  | 'flamer'
  | 'grenadier'
  | 'riot_shield'
  | 'laser_sniper'
  | 'drone'
  | 'cyber_blade'
  | 'shield_heavy'
  | 'spider_bot'
  | 'infected'
  | 'infected_runner'
  | 'infected_bloater'
  | 'infected_boss';
export type SquadOrder = 'follow' | 'charge' | 'hold';

export type CoverKind =
  | 'sandbag'
  | 'crate'
  | 'barrel'
  | 'wall'
  | 'energy_barrier'
  | 'wire'
  | 'car'
  | 'water_block'
  | 'hedgehog'
  | 'wreck'
  | 'reactor';

export type GameModeId = 'stealth' | 'assault' | 'defense' | 'domination' | 'survival';
export type PointOwner = 'neutral' | 'ally' | 'enemy';

export type BattleTheater =
  | 'beach'
  | 'bunker'
  | 'artillery'
  | 'bamboo_shrine'
  | 'snow_railway'
  | 'fortress'
  | 'outpost'
  | 'shrine_siege'
  | 'bridge'
  | 'urban_specops'
  | 'subway_station'
  | 'cargo_ship'
  | 'crossroad'
  | 'lab'
  | 'reactor'
  | 'orbital_dome'
  | 'drone_factory'
  | 'omega'
  | 'omega_breach';
