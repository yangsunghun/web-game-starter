import type { EraId, GameModeId, StageId } from '../types';
import {
  MAP_EV_3_SHRINE_SIEGE,
  MAP_EV_4_OMEGA_BREACH,
  MAP_WW2_1_BEACH,
  MAP_WW2_3_SIEGE_DEFENSE,
} from './events';
import {
  MAP_FUT_1_LAB_STEALTH,
  MAP_FUT_2_REACTOR_PUSH,
  MAP_FUT_3_OMEGA_ARENA,
  MAP_FUT_3_ORBITAL_DOME,
  MAP_FUT_4_DRONE_FACTORY,
} from './future';
import {
  MAP_MOD_1_BRIDGE_PUSH,
  MAP_MOD_2_SAFEHOUSE_STEALTH,
  MAP_MOD_3_CROSSROAD_DOM,
  MAP_MOD_3_SUBWAY_STATION,
  MAP_MOD_4_CARGO_SHIP,
} from './modern';
import type { BattlefieldConfig } from './types';
import {
  MAP_WW2_2_ARTILLERY_STEALTH,
  MAP_WW2_2_BUNKER_STEALTH,
  MAP_WW2_3_BAMBOO_SHRINE,
  MAP_WW2_3_FORTRESS_STEALTH,
  MAP_WW2_4_SNOW_RAILWAY,
} from './ww2';

export * from './types';
export {
  MAP_EV_3_SHRINE_SIEGE,
  MAP_EV_4_OMEGA_BREACH,
  MAP_FUT_1_LAB_STEALTH,
  MAP_FUT_2_REACTOR_PUSH,
  MAP_FUT_3_OMEGA_ARENA,
  MAP_FUT_3_ORBITAL_DOME,
  MAP_FUT_4_DRONE_FACTORY,
  MAP_MOD_1_BRIDGE_PUSH,
  MAP_MOD_2_SAFEHOUSE_STEALTH,
  MAP_MOD_3_CROSSROAD_DOM,
  MAP_MOD_3_SUBWAY_STATION,
  MAP_MOD_4_CARGO_SHIP,
  MAP_WW2_1_BEACH,
  MAP_WW2_2_ARTILLERY_STEALTH,
  MAP_WW2_2_BUNKER_STEALTH,
  MAP_WW2_3_BAMBOO_SHRINE,
  MAP_WW2_3_FORTRESS_STEALTH,
  MAP_WW2_3_SIEGE_DEFENSE,
  MAP_WW2_4_SNOW_RAILWAY,
};

export const STAGE_MAPS: Record<StageId, BattlefieldConfig> = {
  'ww2-1': MAP_WW2_2_BUNKER_STEALTH,
  'ww2-2': MAP_WW2_2_ARTILLERY_STEALTH,
  'ww2-3': MAP_WW2_3_BAMBOO_SHRINE,
  'ww2-4': MAP_WW2_4_SNOW_RAILWAY,
  'ww2-5': MAP_WW2_3_FORTRESS_STEALTH,
  'mod-1': MAP_MOD_1_BRIDGE_PUSH,
  'mod-2': MAP_MOD_2_SAFEHOUSE_STEALTH,
  'mod-3': MAP_MOD_3_SUBWAY_STATION,
  'mod-4': MAP_MOD_4_CARGO_SHIP,
  'mod-5': MAP_MOD_3_CROSSROAD_DOM,
  'fut-1': MAP_FUT_1_LAB_STEALTH,
  'fut-2': MAP_FUT_2_REACTOR_PUSH,
  'fut-3': MAP_FUT_3_ORBITAL_DOME,
  'fut-4': MAP_FUT_4_DRONE_FACTORY,
  'fut-5': MAP_FUT_3_OMEGA_ARENA,
  'ev-beach': MAP_WW2_1_BEACH,
  'ev-defense': MAP_WW2_3_SIEGE_DEFENSE,
  'ev-shrine': MAP_EV_3_SHRINE_SIEGE,
  'ev-omega': MAP_EV_4_OMEGA_BREACH,
};

export function getMapForMode(mode: GameModeId, era: EraId = 'ww2'): BattlefieldConfig {
  if (mode === 'stealth') {
    if (era === 'modern') return MAP_MOD_2_SAFEHOUSE_STEALTH;
    if (era === 'future') return MAP_FUT_1_LAB_STEALTH;
    return MAP_WW2_2_BUNKER_STEALTH;
  }
  if (mode === 'assault') {
    if (era === 'modern') return MAP_MOD_1_BRIDGE_PUSH;
    if (era === 'future') return MAP_FUT_2_REACTOR_PUSH;
    return MAP_WW2_1_BEACH;
  }
  if (mode === 'defense') return MAP_WW2_3_SIEGE_DEFENSE;
  if (era === 'modern') return MAP_MOD_3_CROSSROAD_DOM;
  return MAP_FUT_3_OMEGA_ARENA;
}

export function getMapForStage(
  stageId: StageId | undefined,
  mode: GameModeId,
  era: EraId = 'ww2',
): BattlefieldConfig {
  if (stageId && stageId in STAGE_MAPS) {
    return STAGE_MAPS[stageId];
  }
  return getMapForMode(mode, era);
}
