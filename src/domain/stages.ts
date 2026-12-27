import type {
  CampaignId,
  CampaignTabId,
  EraId,
  GameModeId,
  StageId,
  ThrowableId,
  WeaponId,
} from './types';
import { STEALTH_KITS } from './weapons';

export type { CampaignId, CampaignTabId, StageId };

export type CampaignSpec = {
  id: CampaignId;
  roman: string;
  year: string;
  title: string;
  subtitle: string;
};

export type StageSpec = {
  id: StageId;
  campaignId: CampaignId;
  code: string;
  title: string;
  subtitle: string;
  mode: GameModeId;
  era: EraId;
  isEvent?: boolean;
  fixedKit?: { weapons: readonly WeaponId[]; throwable: ThrowableId };
  rewardWeapons: readonly WeaponId[];
  rewardThrowables: readonly ThrowableId[];
};

export const STARTER_WEAPONS: readonly WeaponId[] = ['silenced_pistol', 'rifle'];
export const STARTER_THROWABLES: readonly ThrowableId[] = ['frag'];

export const CAMPAIGNS: readonly CampaignSpec[] = [
  {
    id: 'ww2',
    roman: 'I',
    year: '1944',
    title: 'WWII FRONT',
    subtitle: '2차 세계대전 전선 (10)',
  },
  {
    id: 'modern',
    roman: 'II',
    year: '2024',
    title: 'MODERN OPS',
    subtitle: '현대 특수 작전 (10)',
  },
  {
    id: 'future',
    roman: 'III',
    year: '2089',
    title: 'FUTURE WAR',
    subtitle: '근미래 SF 전장 (10)',
  },
];

export const STAGES: readonly StageSpec[] = [
  // WWII (1-1..1-10)
  {
    id: 'ww2-1',
    campaignId: 'ww2',
    code: '1-1',
    title: '참호 벙커 잠입 암살',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['smg'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-2',
    campaignId: 'ww2',
    code: '1-2',
    title: '포병 진지 침투 암살',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['shotgun'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-3',
    campaignId: 'ww2',
    code: '1-3',
    title: '남방 대나무 신사 매복전',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ww2-4',
    campaignId: 'ww2',
    code: '1-4',
    title: '정글 감시탑 잠입',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['sniper'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-5',
    campaignId: 'ww2',
    code: '1-5',
    title: '야간 해안 포대 기습',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ww2-6',
    campaignId: 'ww2',
    code: '1-6',
    title: '설원 장갑열차 화물역',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['flamethrower'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-7',
    campaignId: 'ww2',
    code: '1-7',
    title: '설원 무선 기지 탈취',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ww2-8',
    campaignId: 'ww2',
    code: '1-8',
    title: '폐허 수도원 암살',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['mg42'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-9',
    campaignId: 'ww2',
    code: '1-9',
    title: '지하 탄약고 폭파 침투',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['bazooka'],
    rewardThrowables: [],
  },
  {
    id: 'ww2-10',
    campaignId: 'ww2',
    code: '1-10',
    title: '사령관 요새 암살',
    subtitle: '',
    mode: 'stealth',
    era: 'ww2',
    rewardWeapons: ['assault_rifle'],
    rewardThrowables: [],
  },
  // MODERN (2-1..2-10)
  {
    id: 'mod-1',
    campaignId: 'modern',
    code: '2-1',
    title: '교량 검문소 암살',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'mod-2',
    campaignId: 'modern',
    code: '2-2',
    title: '은신처 고위표적 제거',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    fixedKit: STEALTH_KITS.modern,
    rewardWeapons: [],
    rewardThrowables: ['flashbang'],
  },
  {
    id: 'mod-3',
    campaignId: 'modern',
    code: '2-3',
    title: '지하철 환승역 야간 소탕',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: ['silenced_smg'],
    rewardThrowables: [],
  },
  {
    id: 'mod-4',
    campaignId: 'modern',
    code: '2-4',
    title: '지하 주차장 제압',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'mod-5',
    campaignId: 'modern',
    code: '2-5',
    title: '폭풍 속 컨테이너 화물선',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: ['dmr'],
    rewardThrowables: [],
  },
  {
    id: 'mod-6',
    campaignId: 'modern',
    code: '2-6',
    title: '해상 시추선 잠입',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'mod-7',
    campaignId: 'modern',
    code: '2-7',
    title: '고가도로 봉쇄선 돌파',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: ['grenade_launcher'],
    rewardThrowables: [],
  },
  {
    id: 'mod-8',
    campaignId: 'modern',
    code: '2-8',
    title: '대사관 구출 작전',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'mod-9',
    campaignId: 'modern',
    code: '2-9',
    title: '공군 기지 활주로 침투',
    subtitle: '',
    mode: 'stealth',
    era: 'modern',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'mod-10',
    campaignId: 'modern',
    code: '2-10',
    title: '도심 십자 교차로',
    subtitle: '',
    mode: 'domination',
    era: 'modern',
    rewardWeapons: ['plasma_rifle'],
    rewardThrowables: [],
  },
  // FUTURE (3-1..3-10)
  {
    id: 'fut-1',
    campaignId: 'future',
    code: '3-1',
    title: '격벽 연구소 침투',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    fixedKit: STEALTH_KITS.future,
    rewardWeapons: [],
    rewardThrowables: ['emp'],
  },
  {
    id: 'fut-2',
    campaignId: 'future',
    code: '3-2',
    title: '냉각수 발전소 암살',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'fut-3',
    campaignId: 'future',
    code: '3-3',
    title: '궤도 엘리베이터 보안 돔',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: ['arc_cannon'],
    rewardThrowables: [],
  },
  {
    id: 'fut-4',
    campaignId: 'future',
    code: '3-4',
    title: '사이버 금고 해킹 침투',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'fut-5',
    campaignId: 'future',
    code: '3-5',
    title: '지하 자동화 드론 공장',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: ['smart_launcher'],
    rewardThrowables: [],
  },
  {
    id: 'fut-6',
    campaignId: 'future',
    code: '3-6',
    title: '핵융합 도관 침투',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'fut-7',
    campaignId: 'future',
    code: '3-7',
    title: '궤도 첨탑 저격전',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'fut-8',
    campaignId: 'future',
    code: '3-8',
    title: '메카 격납고 강습',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: ['railgun'],
    rewardThrowables: [],
  },
  {
    id: 'fut-9',
    campaignId: 'future',
    code: '3-9',
    title: '오메가 외곽 방어선',
    subtitle: '',
    mode: 'stealth',
    era: 'future',
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'fut-10',
    campaignId: 'future',
    code: '3-10',
    title: '오메가 코어 전면전',
    subtitle: '',
    mode: 'domination',
    era: 'future',
    rewardWeapons: [],
    rewardThrowables: [],
  },
];

export const EVENT_STAGES: readonly StageSpec[] = [
  {
    id: 'ev-beach',
    campaignId: 'ww2',
    code: 'EV-1',
    title: '노르망디 해변 상륙',
    subtitle: '',
    mode: 'assault',
    era: 'ww2',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ev-defense',
    campaignId: 'ww2',
    code: 'EV-2',
    title: '전초기지 방어전',
    subtitle: '',
    mode: 'defense',
    era: 'ww2',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ev-shrine',
    campaignId: 'ww2',
    code: 'EV-3',
    title: '붉은 신사 결사 항전',
    subtitle: '',
    mode: 'defense',
    era: 'ww2',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ev-metro',
    campaignId: 'modern',
    code: 'EV-4',
    title: '지하철 중앙역 방어전',
    subtitle: '',
    mode: 'defense',
    era: 'modern',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ev-convoy',
    campaignId: 'modern',
    code: 'EV-5',
    title: '컨테이너 부두 강습',
    subtitle: '',
    mode: 'assault',
    era: 'modern',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
  {
    id: 'ev-omega',
    campaignId: 'future',
    code: 'EV-6',
    title: '오메가 보안 프로토콜 돌파',
    subtitle: '',
    mode: 'assault',
    era: 'future',
    isEvent: true,
    rewardWeapons: [],
    rewardThrowables: [],
  },
];

export const ALL_STAGES: readonly StageSpec[] = [...STAGES, ...EVENT_STAGES];

export function getStageById(id: StageId): StageSpec {
  const found = ALL_STAGES.find((s) => s.id === id);
  if (!found) throw new Error(`알 수 없는 스테이지 ID: ${id}`);
  return found;
}

export function getStagesByCampaign(campaignId: CampaignId): StageSpec[] {
  return STAGES.filter((s) => s.campaignId === campaignId);
}

export function getStagesByTab(tabId: CampaignTabId): StageSpec[] {
  if (tabId === 'event') return [...EVENT_STAGES];
  return getStagesByCampaign(tabId);
}
