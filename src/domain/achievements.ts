export type AchievementCategory = 'campaign' | 'tactics' | 'arsenal' | 'event' | 'command';

export type AchievementIcon =
  'medal' | 'star' | 'ghost' | 'blade' | 'shield' | 'blast' | 'emp' | 'arsenal' | 'comms' | 'crown';

export type AchievementSpec = {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  icon: AchievementIcon;
  hidden?: boolean;
  target?: number;
};

export const ACHIEVEMENT_CATEGORIES: readonly { id: 'all' | AchievementCategory; label: string }[] =
  [
    { id: 'all', label: '전체' },
    { id: 'campaign', label: '작전' },
    { id: 'tactics', label: '전술' },
    { id: 'arsenal', label: '화력' },
    { id: 'event', label: '이벤트' },
    { id: 'command', label: '지휘부' },
  ];

export const ACHIEVEMENTS: readonly AchievementSpec[] = [
  {
    id: 'first_clear',
    title: '첫 임무 완수',
    description: '최초의 작전 스테이지를 완수하십시오.',
    category: 'campaign',
    icon: 'medal',
  },
  {
    id: 'ww2_front_clear',
    title: '서부 전선 제압',
    description: '2차 세계대전 캠페인 10개 스테이지를 모두 완수하십시오.',
    category: 'campaign',
    icon: 'medal',
    target: 10,
  },
  {
    id: 'modern_ops_clear',
    title: '현대전 작전 완료',
    description: '현대 특수 작전 10개 스테이지를 모두 완수하십시오.',
    category: 'campaign',
    icon: 'medal',
    target: 10,
  },
  {
    id: 'future_war_clear',
    title: '오메가 종결',
    description: '근미래 SF 전장 10개 스테이지를 모두 완수하십시오.',
    category: 'campaign',
    icon: 'crown',
    target: 10,
  },
  {
    id: 'star_collector_30',
    title: '전술 훈장 30개',
    description: '스테이지 임무 별을 누적 30개 확보하십시오.',
    category: 'campaign',
    icon: 'star',
    target: 30,
  },
  {
    id: 'star_collector_75',
    title: '최정예 작전관',
    description: '스테이지 임무 별을 누적 75개 확보하십시오.',
    category: 'campaign',
    icon: 'crown',
    target: 75,
  },
  {
    id: 'ghost_agent',
    title: '유령 요원',
    description: '경보 0회로 잠입 암살 스테이지를 완수하십시오.',
    category: 'tactics',
    icon: 'ghost',
  },
  {
    id: 'silent_blade',
    title: '침묵의 칼날',
    description: '누적 근접 암살 처치 15회를 기록하십시오.',
    category: 'tactics',
    icon: 'blade',
    target: 15,
  },
  {
    id: 'katana_counter',
    title: '발도 저지선',
    description: '발도 돌격병을 처치하고 피격 0회로 스테이지를 완수하십시오.',
    category: 'tactics',
    icon: 'blade',
  },
  {
    id: 'shield_breaker',
    title: '방패 파쇄기',
    description: '진압 방패병 또는 중장갑 방패병을 누적 10명 처치하십시오.',
    category: 'tactics',
    icon: 'shield',
    target: 10,
  },
  {
    id: 'blast_specialist',
    title: '화력 통제관',
    description: '폭발 또는 드럼통 연쇄 처치를 누적 20회 달성하십시오.',
    category: 'tactics',
    icon: 'blast',
    target: 20,
  },
  {
    id: 'emp_disruptor',
    title: '전자전 교란관',
    description: 'EMP로 포탑 또는 드론을 누적 5회 무력화하십시오.',
    category: 'tactics',
    icon: 'emp',
    target: 5,
  },
  {
    id: 'flawless_op',
    title: '무결점 작전',
    description: '단 한 번의 피해도 입지 않고 스테이지를 완수하십시오.',
    category: 'tactics',
    icon: 'star',
  },
  {
    id: 'arsenal_half',
    title: '병기 확보',
    description: '무기고 화기 8종을 해금하십시오.',
    category: 'arsenal',
    icon: 'arsenal',
    target: 8,
  },
  {
    id: 'arsenal_complete',
    title: '병기창 완비',
    description: '무기고 화기 16종 전체를 해금하십시오.',
    category: 'arsenal',
    icon: 'crown',
    target: 16,
  },
  {
    id: 'event_normandy',
    title: '노르망디 선봉대',
    description: 'EV-1 노르망디 해변 상륙 작전을 완수하십시오.',
    category: 'event',
    icon: 'medal',
  },
  {
    id: 'event_fortress',
    title: '난공불락',
    description: '디펜스 이벤트 작전을 본부 내구도 80% 이상으로 완수하십시오.',
    category: 'event',
    icon: 'shield',
  },
  {
    id: 'event_all_clear',
    title: '특수 작전 정복',
    description: '이벤트 작전 6종을 모두 완수하십시오.',
    category: 'event',
    icon: 'crown',
    target: 6,
  },
  {
    id: 'command_briefing',
    title: '작전실 첫 보고',
    description: '작전실 또는 브리핑에서 NPC와 첫 대화를 완료하십시오.',
    category: 'command',
    icon: 'comms',
  },
  {
    id: 'command_trust_max',
    title: '지휘부의 전폭적 신임',
    description: '신뢰도 Lv.3에 도달한 지휘부 요원이 존재합니다.',
    category: 'command',
    icon: 'crown',
    hidden: true,
  },
];

export function getAchievementById(id: string): AchievementSpec | undefined {
  return ACHIEVEMENTS.find((item) => item.id === id);
}
