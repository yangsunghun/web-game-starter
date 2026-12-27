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
  | 'silenced_smg';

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
  | 'mod-1'
  | 'mod-2'
  | 'mod-3'
  | 'fut-1'
  | 'fut-2'
  | 'fut-3'
  | 'ev-beach'
  | 'ev-defense';

export type UnitRole = 'rifleman' | 'assault' | 'sniper' | 'heavy';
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

export type GameModeId = 'stealth' | 'assault' | 'defense' | 'domination';
export type PointOwner = 'neutral' | 'ally' | 'enemy';

export type BattleTheater =
  | 'beach'
  | 'bunker'
  | 'artillery'
  | 'fortress'
  | 'outpost'
  | 'bridge'
  | 'urban_specops'
  | 'crossroad'
  | 'lab'
  | 'reactor'
  | 'omega';
