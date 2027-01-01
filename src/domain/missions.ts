import type { StageId, UnitRole } from './types';

export type BattleRunStats = {
  elapsedMs: number;
  alertCount: number;
  damageTaken: number;
  hpRemaining: number;
  maxHp: number;
  kills: number;
  meleeKills: number;
  ambushKills: number;
  explosionKills: number;
  barrelKills: number;
  throwableKills: number;
  empDisables: number;
  killsByRole: Partial<Record<UnitRole, number>>;
  hitsByRole: Partial<Record<UnitRole, number>>;
  hqHpRatio: number;
  score: number;
  victory: boolean;
};

export type MissionRule =
  | { kind: 'clear' }
  | { kind: 'ghost' }
  | { kind: 'max_alerts'; max: number }
  | { kind: 'min_hp_ratio'; ratio: number }
  | { kind: 'max_time_sec'; sec: number }
  | { kind: 'min_melee_kills'; count: number }
  | { kind: 'min_ambush_kills'; count: number }
  | { kind: 'min_explosion_kills'; count: number }
  | { kind: 'zero_hits_from_role'; role: UnitRole }
  | { kind: 'min_hq_ratio'; ratio: number }
  | { kind: 'min_score'; score: number }
  | { kind: 'min_kills'; count: number };

export type StageMissionSpec = {
  id: string;
  label: string;
  rule: MissionRule;
};

export function createEmptyRunStats(): BattleRunStats {
  return {
    elapsedMs: 0,
    alertCount: 0,
    damageTaken: 0,
    hpRemaining: 0,
    maxHp: 0,
    kills: 0,
    meleeKills: 0,
    ambushKills: 0,
    explosionKills: 0,
    barrelKills: 0,
    throwableKills: 0,
    empDisables: 0,
    killsByRole: {},
    hitsByRole: {},
    hqHpRatio: 1,
    score: 0,
    victory: false,
  };
}

const ROLE_LABELS: Record<UnitRole, string> = {
  rifleman: '소총수',
  assault: '돌격병',
  sniper: '저격수',
  heavy: '중화기병',
  mg_gunner: 'MG42 기관총수',
  katana_rusher: '발도 돌격병',
  flamer: '화염방사병',
  grenadier: '유탄수',
  riot_shield: '진압 방패병',
  laser_sniper: '레이저 저격수',
  drone: '자폭 드론',
  cyber_blade: '사이버 블레이드',
  shield_heavy: '중장갑 방패병',
  spider_bot: '스파이더 봇',
  infected: '감염체',
  infected_runner: '질주 감염체',
  infected_bloater: '거구 감염체',
  infected_boss: '감염 폭군',
};

function m(id: string, label: string, rule: MissionRule): StageMissionSpec {
  return { id, label, rule };
}

function stealthTriplet(
  tactical: StageMissionSpec,
  mastery: StageMissionSpec,
): readonly [StageMissionSpec, StageMissionSpec, StageMissionSpec] {
  return [m('m1', '작전 완수 및 탈출', { kind: 'clear' }), tactical, mastery];
}

function clearTriplet(
  tactical: StageMissionSpec,
  mastery: StageMissionSpec,
): readonly [StageMissionSpec, StageMissionSpec, StageMissionSpec] {
  return [m('m1', '작전 완수', { kind: 'clear' }), tactical, mastery];
}

const STAGE_MISSIONS: Record<
  StageId,
  readonly [StageMissionSpec, StageMissionSpec, StageMissionSpec]
> = {
  // WWII (1-1..1-10)
  'ww2-1': stealthTriplet(
    m('m2', '경보 0회 유령 침투', { kind: 'ghost' }),
    m('m3', '근접 처치 1회 이상', { kind: 'min_melee_kills', count: 1 }),
  ),
  'ww2-2': stealthTriplet(
    m('m2', '경보 0회 유령 침투', { kind: 'ghost' }),
    m('m3', '체력 70% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.7 }),
  ),
  'ww2-3': stealthTriplet(
    m('m2', `${ROLE_LABELS.katana_rusher} 피격 0회`, {
      kind: 'zero_hits_from_role',
      role: 'katana_rusher',
    }),
    m('m3', '90초 이내 완수', { kind: 'max_time_sec', sec: 90 }),
  ),
  'ww2-4': stealthTriplet(
    m('m2', '경보 1회 이하 유지', { kind: 'max_alerts', max: 1 }),
    m('m3', '체력 75% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.75 }),
  ),
  'ww2-5': stealthTriplet(
    m('m2', '기습 처치 2회 이상', { kind: 'min_ambush_kills', count: 2 }),
    m('m3', '100초 이내 완수', { kind: 'max_time_sec', sec: 100 }),
  ),
  'ww2-6': stealthTriplet(
    m('m2', '폭발 처치 1회 이상', { kind: 'min_explosion_kills', count: 1 }),
    m('m3', '체력 70% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.7 }),
  ),
  'ww2-7': stealthTriplet(
    m('m2', '경보 0회 유령 침투', { kind: 'ghost' }),
    m('m3', '110초 이내 완수', { kind: 'max_time_sec', sec: 110 }),
  ),
  'ww2-8': stealthTriplet(
    m('m2', '근접 처치 2회 이상', { kind: 'min_melee_kills', count: 2 }),
    m('m3', '체력 75% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.75 }),
  ),
  'ww2-9': stealthTriplet(
    m('m2', '폭발 처치 2회 이상', { kind: 'min_explosion_kills', count: 2 }),
    m('m3', '점수 2,200점 이상', { kind: 'min_score', score: 2200 }),
  ),
  'ww2-10': stealthTriplet(
    m('m2', '경보 1회 이하 유지', { kind: 'max_alerts', max: 1 }),
    m('m3', '체력 65% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.65 }),
  ),

  // MODERN (2-1..2-10)
  'mod-1': stealthTriplet(
    m('m2', '경보 0회 유령 침투', { kind: 'ghost' }),
    m('m3', '90초 이내 완수', { kind: 'max_time_sec', sec: 90 }),
  ),
  'mod-2': stealthTriplet(
    m('m2', '경보 0회 유령 침투', { kind: 'ghost' }),
    m('m3', '기습 처치 2회 이상', { kind: 'min_ambush_kills', count: 2 }),
  ),
  'mod-3': stealthTriplet(
    m('m2', `${ROLE_LABELS.riot_shield} 피격 0회`, {
      kind: 'zero_hits_from_role',
      role: 'riot_shield',
    }),
    m('m3', '체력 70% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.7 }),
  ),
  'mod-4': stealthTriplet(
    m('m2', '경보 1회 이하 유지', { kind: 'max_alerts', max: 1 }),
    m('m3', '100초 이내 완수', { kind: 'max_time_sec', sec: 100 }),
  ),
  'mod-5': stealthTriplet(
    m('m2', `${ROLE_LABELS.laser_sniper} 피격 0회`, {
      kind: 'zero_hits_from_role',
      role: 'laser_sniper',
    }),
    m('m3', '체력 70% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.7 }),
  ),
  'mod-6': stealthTriplet(
    m('m2', '폭발 처치 1회 이상', { kind: 'min_explosion_kills', count: 1 }),
    m('m3', '110초 이내 완수', { kind: 'max_time_sec', sec: 110 }),
  ),
  'mod-7': stealthTriplet(
    m('m2', '적 8명 이상 제압', { kind: 'min_kills', count: 8 }),
    m('m3', '점수 2,600점 이상', { kind: 'min_score', score: 2600 }),
  ),
  'mod-8': stealthTriplet(
    m('m2', '경보 0회 유령 침투', { kind: 'ghost' }),
    m('m3', '체력 75% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.75 }),
  ),
  'mod-9': stealthTriplet(
    m('m2', '120초 이내 완수', { kind: 'max_time_sec', sec: 120 }),
    m('m3', '기습 처치 3회 이상', { kind: 'min_ambush_kills', count: 3 }),
  ),
  'mod-10': clearTriplet(
    m('m2', '적 12명 이상 제압', { kind: 'min_kills', count: 12 }),
    m('m3', '체력 60% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.6 }),
  ),

  // FUTURE (3-1..3-10)
  'fut-1': stealthTriplet(
    m('m2', '경보 0회 유령 침투', { kind: 'ghost' }),
    m('m3', '체력 75% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.75 }),
  ),
  'fut-2': stealthTriplet(
    m('m2', `${ROLE_LABELS.drone} 피격 0회`, {
      kind: 'zero_hits_from_role',
      role: 'drone',
    }),
    m('m3', '100초 이내 완수', { kind: 'max_time_sec', sec: 100 }),
  ),
  'fut-3': stealthTriplet(
    m('m2', `${ROLE_LABELS.cyber_blade} 피격 0회`, {
      kind: 'zero_hits_from_role',
      role: 'cyber_blade',
    }),
    m('m3', '체력 70% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.7 }),
  ),
  'fut-4': stealthTriplet(
    m('m2', '경보 1회 이하 유지', { kind: 'max_alerts', max: 1 }),
    m('m3', '110초 이내 완수', { kind: 'max_time_sec', sec: 110 }),
  ),
  'fut-5': stealthTriplet(
    m('m2', '폭발 처치 2회 이상', { kind: 'min_explosion_kills', count: 2 }),
    m('m3', '적 10명 이상 제압', { kind: 'min_kills', count: 10 }),
  ),
  'fut-6': stealthTriplet(
    m('m2', `${ROLE_LABELS.spider_bot} 피격 0회`, {
      kind: 'zero_hits_from_role',
      role: 'spider_bot',
    }),
    m('m3', '체력 65% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.65 }),
  ),
  'fut-7': stealthTriplet(
    m('m2', `${ROLE_LABELS.laser_sniper} 피격 0회`, {
      kind: 'zero_hits_from_role',
      role: 'laser_sniper',
    }),
    m('m3', '120초 이내 완수', { kind: 'max_time_sec', sec: 120 }),
  ),
  'fut-8': stealthTriplet(
    m('m2', `${ROLE_LABELS.shield_heavy} 피격 0회`, {
      kind: 'zero_hits_from_role',
      role: 'shield_heavy',
    }),
    m('m3', '점수 3,000점 이상', { kind: 'min_score', score: 3000 }),
  ),
  'fut-9': stealthTriplet(
    m('m2', '경보 1회 이하 유지', { kind: 'max_alerts', max: 1 }),
    m('m3', '체력 65% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.65 }),
  ),
  'fut-10': clearTriplet(
    m('m2', '적 14명 이상 제압', { kind: 'min_kills', count: 14 }),
    m('m3', '체력 55% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.55 }),
  ),

  // EVENT OPS (EV-1..EV-9)
  'ev-beach': clearTriplet(
    m('m2', '120초 이내 상륙 완료', { kind: 'max_time_sec', sec: 120 }),
    m('m3', '체력 60% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.6 }),
  ),
  'ev-defense': clearTriplet(
    m('m2', '본부 내구도 70% 이상 유지', { kind: 'min_hq_ratio', ratio: 0.7 }),
    m('m3', '적 15명 이상 제압', { kind: 'min_kills', count: 15 }),
  ),
  'ev-shrine': clearTriplet(
    m('m2', '본부 내구도 75% 이상 유지', { kind: 'min_hq_ratio', ratio: 0.75 }),
    m('m3', `${ROLE_LABELS.katana_rusher} 피격 0회`, {
      kind: 'zero_hits_from_role',
      role: 'katana_rusher',
    }),
  ),
  'ev-metro': clearTriplet(
    m('m2', '본부 내구도 70% 이상 유지', { kind: 'min_hq_ratio', ratio: 0.7 }),
    m('m3', '폭발 처치 2회 이상', { kind: 'min_explosion_kills', count: 2 }),
  ),
  'ev-convoy': clearTriplet(
    m('m2', '120초 이내 돌파', { kind: 'max_time_sec', sec: 120 }),
    m('m3', '적 12명 이상 제압', { kind: 'min_kills', count: 12 }),
  ),
  'ev-omega': clearTriplet(
    m('m2', '130초 이내 돌파', { kind: 'max_time_sec', sec: 130 }),
    m('m3', '체력 60% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.6 }),
  ),
  'ev-rhine': clearTriplet(
    m('m2', '140초 이내 기관차 점령', { kind: 'max_time_sec', sec: 140 }),
    m('m3', '체력 55% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.55 }),
  ),
  'ev-airfield': clearTriplet(
    m('m2', '150초 이내 거점 장악', { kind: 'max_time_sec', sec: 150 }),
    m('m3', '적 16명 이상 제압', { kind: 'min_kills', count: 16 }),
  ),
  'ev-canyon': clearTriplet(
    m('m2', '140초 이내 코어 탈취', { kind: 'max_time_sec', sec: 140 }),
    m('m3', '체력 55% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.55 }),
  ),
  'ev-outbreak': clearTriplet(
    m('m2', '감염체 80명 이상 제압', { kind: 'min_kills', count: 80 }),
    m('m3', '체력 40% 이상 유지', { kind: 'min_hp_ratio', ratio: 0.4 }),
  ),
};

export function getStageMissions(
  stageId: StageId,
): readonly [StageMissionSpec, StageMissionSpec, StageMissionSpec] {
  return STAGE_MISSIONS[stageId];
}
