import { FUTURE_BRIEFING_SCENES } from './dialogues/future-briefings';
import { MODERN_BRIEFING_SCENES } from './dialogues/modern-briefings';
import { WW2_BRIEFING_SCENES } from './dialogues/ww2-briefings';
import type { EraId, StageId } from './types';

export type NpcId = 'elena' | 'marco' | 'kaito' | 'vera' | 'aria';

export type NpcExpression = 'neutral' | 'serious' | 'smile' | 'alert';

export type NpcProfile = {
  id: NpcId;
  name: string;
  rank: string;
  callsign: string;
  affiliation: string;
  era: EraId;
  bio: string;
  accentColor: string;
};

export type DialogueChoice = {
  id: string;
  label: string;
  nextNodeId: string;
  trustDelta?: Partial<Record<NpcId, number>>;
  setFlag?: string;
};

export type DialogueNode = {
  id: string;
  speaker: NpcId | 'narrator' | 'player';
  speakerName?: string;
  speakerRank?: string;
  expression?: NpcExpression;
  leftNpc?: { id: NpcId; expression: NpcExpression };
  rightNpc?: { id: NpcId; expression: NpcExpression };
  activeSide?: 'left' | 'right' | 'none';
  text: string;
  nextNodeId?: string;
  choices?: readonly DialogueChoice[];
};

export type DialogueSceneSpec = {
  id: string;
  title: string;
  subtitle: string;
  category: 'briefing' | 'debrief' | 'lounge' | 'trust';
  era: EraId;
  backdrop: 'command' | 'ww2' | 'modern' | 'future';
  npcId: NpcId;
  stageId?: StageId;
  requiredTrustLevel?: number;
  requiredClearedStages?: readonly StageId[];
  nodes: readonly DialogueNode[];
};

export const NPC_IDS: readonly NpcId[] = ['elena', 'marco', 'kaito', 'vera', 'aria'];

export const NPC_PROFILES: Record<NpcId, NpcProfile> = {
  elena: {
    id: 'elena',
    name: '엘레나 로스',
    rank: '대위',
    callsign: 'OVERLORD',
    affiliation: '1944 유럽 전선 작전참모',
    era: 'ww2',
    bio: '1944년 서부 및 유럽 전선의 침투 작전을 총괄하는 작전 참모. 침묵과 정밀 타격, 신속한 철수를 최우선 교리로 삼는다.',
    accentColor: '#d9b56c',
  },
  marco: {
    id: 'marco',
    name: '마르코 벨리니',
    rank: '상사',
    callsign: 'ANVIL',
    affiliation: '1944 연합군 병기창 수석 정비담당',
    era: 'ww2',
    bio: '볼트액션 소총부터 기관단총, 화염방사기, 바주카까지 2차 대전 병기 정비를 책임진다. 장비 관리 상태를 병사의 생존율과 직결해 평가한다.',
    accentColor: '#c9884e',
  },
  kaito: {
    id: 'kaito',
    name: '카이토 사토',
    rank: '소위',
    callsign: 'RONIN',
    affiliation: '1944 태평양 정찰 연락관',
    era: 'ww2',
    bio: '남방 밀림과 북부 설원 전선의 적 배치를 추적하는 정찰 장교. 발도 돌격병의 기습 패턴과 야간 기습로를 누구보다 정확히 파악하고 있다.',
    accentColor: '#a3b87a',
  },
  vera: {
    id: 'vera',
    name: '베라 코발스키',
    rank: '소령',
    callsign: 'SPECTRE',
    affiliation: '2024 현대 정보부 대테러장교',
    era: 'modern',
    bio: '도심 시가전과 해상 침투 작전을 지휘하는 정보장교. 진압 방패병과 레이저 저격수 대응 교리에 능통하며 과도한 교전을 경계한다.',
    accentColor: '#7eb2c9',
  },
  aria: {
    id: 'aria',
    name: '아리아 9',
    rank: '전술AI',
    callsign: 'AEGIS',
    affiliation: '2089 오메가 대응 사령부',
    era: 'future',
    bio: '근미래 보안망과 무인 병기 체계를 분석하는 전술 오퍼레이터. 냉정한 확률 계산 속에서 요원의 생환 확률을 최우선으로 보정한다.',
    accentColor: '#62f2ff',
  },
};

export const DIALOGUE_SCENES: readonly DialogueSceneSpec[] = [
  // ========================
  // 40 UNIQUE STAGE BRIEFINGS (ZERO CHOICES, ERA-MATCHED)
  // ========================
  ...WW2_BRIEFING_SCENES,
  ...MODERN_BRIEFING_SCENES,
  ...FUTURE_BRIEFING_SCENES,

  // ========================
  // AFTER-ACTION DEBRIEFS
  // ========================
  {
    id: 'debrief-ww2',
    title: '작전 보고: 2차 대전 전선',
    subtitle: '엘레나 로스 대위',
    category: 'debrief',
    era: 'ww2',
    backdrop: 'ww2',
    npcId: 'elena',
    nodes: [
      {
        id: 'n1',
        speaker: 'elena',
        expression: 'smile',
        leftNpc: { id: 'elena', expression: 'smile' },
        activeSide: 'left',
        text: '작전 완수를 확인했다. 적 지휘망이 흔들리고 있다. 무기고에서 신규 해금된 화기를 반드시 점검하라.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'elena',
        expression: 'neutral',
        leftNpc: { id: 'elena', expression: 'neutral' },
        activeSide: 'left',
        text: '휴식은 짧다. 다음 표적 좌표를 곧 전파하겠다.',
      },
    ],
  },
  {
    id: 'debrief-modern',
    title: '작전 보고: 현대 특수 작전',
    subtitle: '베라 코발스키 소령',
    category: 'debrief',
    era: 'modern',
    backdrop: 'modern',
    npcId: 'vera',
    nodes: [
      {
        id: 'n1',
        speaker: 'vera',
        expression: 'smile',
        leftNpc: { id: 'vera', expression: 'smile' },
        activeSide: 'left',
        text: '깔끔한 처리였다. 위성 정찰상 잔여 병력의 지휘 통신이 완전히 두절됐다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'vera',
        expression: 'serious',
        leftNpc: { id: 'vera', expression: 'serious' },
        activeSide: 'left',
        text: '방심하지 마라. 다음 구역은 화력과 방호 모두 한 단계 높다.',
      },
    ],
  },
  {
    id: 'debrief-future',
    title: '작전 보고: 근미래 SF 전장',
    subtitle: '아리아 9 전술AI',
    category: 'debrief',
    era: 'future',
    backdrop: 'future',
    npcId: 'aria',
    nodes: [
      {
        id: 'n1',
        speaker: 'aria',
        expression: 'smile',
        leftNpc: { id: 'aria', expression: 'smile' },
        activeSide: 'left',
        text: '구역 장악을 기록했습니다. 예측 대비 손실률이 크게 낮아졌습니다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'aria',
        expression: 'neutral',
        leftNpc: { id: 'aria', expression: 'neutral' },
        activeSide: 'left',
        text: '다음 오메가 방어선 데이터를 갱신합니다. 준비가 되면 출격하십시오.',
      },
    ],
  },
  {
    id: 'debrief-event-ww2',
    title: '작전 보고: 1944 특수 작전',
    subtitle: '마르코 벨리니 상사',
    category: 'debrief',
    era: 'ww2',
    backdrop: 'ww2',
    npcId: 'marco',
    nodes: [
      {
        id: 'n1',
        speaker: 'marco',
        expression: 'smile',
        leftNpc: { id: 'marco', expression: 'smile' },
        activeSide: 'left',
        text: '고생 많았다. 1944년 최대 격전지를 뚫고 온 셈이니 훈장 기록에 올릴 만하군.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'marco',
        expression: 'neutral',
        leftNpc: { id: 'marco', expression: 'neutral' },
        activeSide: 'left',
        text: '총기 과열과 약실 탄매는 내가 바로 정비해 두겠다. 다음 작전에서도 살아 돌아와라.',
      },
    ],
  },
  {
    id: 'debrief-event-modern',
    title: '작전 보고: 2024 특수 작전',
    subtitle: '베라 코발스키 소령',
    category: 'debrief',
    era: 'modern',
    backdrop: 'modern',
    npcId: 'vera',
    nodes: [
      {
        id: 'n1',
        speaker: 'vera',
        expression: 'smile',
        leftNpc: { id: 'vera', expression: 'smile' },
        activeSide: 'left',
        text: '위험 구역 통제를 확인했다. 방패병과 드론의 협동 공세를 단독으로 꺾은 전과다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'vera',
        expression: 'neutral',
        leftNpc: { id: 'vera', expression: 'neutral' },
        activeSide: 'left',
        text: '탄약과 섬광탄을 재보급하고 다음 작전 명령을 대기하라.',
      },
    ],
  },
  {
    id: 'debrief-event-future',
    title: '작전 보고: 2089 특수 작전',
    subtitle: '아리아 9 전술AI',
    category: 'debrief',
    era: 'future',
    backdrop: 'future',
    npcId: 'aria',
    nodes: [
      {
        id: 'n1',
        speaker: 'aria',
        expression: 'smile',
        leftNpc: { id: 'aria', expression: 'smile' },
        activeSide: 'left',
        text: '보안 프로토콜 돌파 완료를 기록했습니다. 병기 손실률은 기준치 미만입니다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'aria',
        expression: 'neutral',
        leftNpc: { id: 'aria', expression: 'neutral' },
        activeSide: 'left',
        text: '전투 데이터를 오메가 대응 모델에 반영했습니다. 수고하셨습니다.',
      },
    ],
  },

  // ========================
  // COMMAND ROOM LOUNGE & TRUST EPISODES (MEANINGFUL CHOICES)
  // ========================
  {
    id: 'lounge-elena-1',
    title: '작전 철학 점검',
    subtitle: '지휘부 면담',
    category: 'lounge',
    era: 'ww2',
    backdrop: 'command',
    npcId: 'elena',
    nodes: [
      {
        id: 'n1',
        speaker: 'elena',
        expression: 'neutral',
        leftNpc: { id: 'elena', expression: 'neutral' },
        activeSide: 'left',
        text: '시간이 잠깐 있나. 지금까지의 전과를 검토했다. 자네는 서부 전선 지휘부가 가장 신뢰하는 단독 침투 요원이다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'elena',
        expression: 'serious',
        leftNpc: { id: 'elena', expression: 'serious' },
        activeSide: 'left',
        text: '앞으로의 교전 원칙을 재확인하고 싶다. 위기 상황에서 자네는 무엇을 최우선으로 삼는가?',
        choices: [
          {
            id: 'c1',
            label: '임무 완수와 정확한 표적 제거가 우선이다.',
            nextNodeId: 'n3a',
            trustDelta: { elena: 20 },
            setFlag: 'elena_mission_first',
          },
          {
            id: 'c2',
            label: '아군과 내 생환을 지켜 다음 작전으로 잇는다.',
            nextNodeId: 'n3b',
            trustDelta: { elena: 25 },
            setFlag: 'elena_survival_first',
          },
        ],
      },
      {
        id: 'n3a',
        speaker: 'elena',
        expression: 'serious',
        leftNpc: { id: 'elena', expression: 'serious' },
        activeSide: 'left',
        text: '단호한 답이군. 덕분에 전선 전체가 움직이고 있다. 다만 무리한 돌파는 금물이다.',
      },
      {
        id: 'n3b',
        speaker: 'elena',
        expression: 'smile',
        leftNpc: { id: 'elena', expression: 'smile' },
        activeSide: 'left',
        text: '가장 값진 답이다. 죽은 영웅보다 살아서 다음 전선을 여는 군인이 필요하다. 자네를 믿는다.',
      },
    ],
  },
  {
    id: 'trust-elena-2',
    title: '비공개 벙커 전황 기록',
    subtitle: '신뢰도 Lv.2 전용',
    category: 'trust',
    era: 'ww2',
    backdrop: 'ww2',
    npcId: 'elena',
    requiredTrustLevel: 2,
    nodes: [
      {
        id: 'n1',
        speaker: 'elena',
        expression: 'serious',
        leftNpc: { id: 'elena', expression: 'serious' },
        activeSide: 'left',
        text: '이 파일은 사령부 상위 인가자만 열람할 수 있다. 1944년 해안 포대와 요새를 잇는 비밀 보급선 지도다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'elena',
        expression: 'neutral',
        leftNpc: { id: 'elena', expression: 'neutral' },
        activeSide: 'left',
        text: '선봉 침투 조가 이 보급선을 끊어주지 못하면 본대의 상륙 피해가 두 배로 늘어난다. 끝까지 맡아줄 수 있겠는가?',
        choices: [
          {
            id: 'c1',
            label: '전선 돌파의 마지막까지 임무를 수행하겠다.',
            nextNodeId: 'n3',
            trustDelta: { elena: 30 },
            setFlag: 'elena_oath',
          },
        ],
      },
      {
        id: 'n3',
        speaker: 'elena',
        expression: 'smile',
        leftNpc: { id: 'elena', expression: 'smile' },
        activeSide: 'left',
        text: '고맙다. 사령부의 정찰 정보와 보급 자원을 자네에게 최우선 배정하겠다.',
      },
    ],
  },
  {
    id: 'lounge-marco-1',
    title: '화기 정비 및 취향 보고',
    subtitle: '병기창 대화',
    category: 'lounge',
    era: 'ww2',
    backdrop: 'command',
    npcId: 'marco',
    nodes: [
      {
        id: 'n1',
        speaker: 'marco',
        expression: 'neutral',
        leftNpc: { id: 'marco', expression: 'neutral' },
        activeSide: 'left',
        text: '병기창에 온 걸 환영한다. 자네가 참호에서 굴린 총기 상태를 보니 아주 험하게도 썼더군.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'marco',
        expression: 'serious',
        leftNpc: { id: 'marco', expression: 'serious' },
        activeSide: 'left',
        text: '다음 현장 조정을 잡으려 한다. 1944년 전선에서 가장 믿음직한 화기 특성은 무엇인가?',
        choices: [
          {
            id: 'c1',
            label: '소음기와 단발 정밀도다.',
            nextNodeId: 'n3a',
            trustDelta: { marco: 20 },
          },
          {
            id: 'c2',
            label: '강력한 저지력과 연사 화력이다.',
            nextNodeId: 'n3b',
            trustDelta: { marco: 25 },
          },
        ],
      },
      {
        id: 'n3a',
        speaker: 'marco',
        expression: 'smile',
        leftNpc: { id: 'marco', expression: 'smile' },
        activeSide: 'left',
        text: '정석적인 암살자군. 총열 내부와 소음기 배플은 내가 늘 새것처럼 맞춰 두겠다.',
      },
      {
        id: 'n3b',
        speaker: 'marco',
        expression: 'smile',
        leftNpc: { id: 'marco', expression: 'smile' },
        activeSide: 'left',
        text: '역시 내 취향과 맞군. 반동 제어 스프링까지 손봐 둘 테니 마음껏 쏴대라고.',
      },
    ],
  },
  {
    id: 'trust-marco-2',
    title: '특제 개량탄 시험 보고',
    subtitle: '신뢰도 Lv.2 전용',
    category: 'trust',
    era: 'ww2',
    backdrop: 'ww2',
    npcId: 'marco',
    requiredTrustLevel: 2,
    nodes: [
      {
        id: 'n1',
        speaker: 'marco',
        expression: 'neutral',
        leftNpc: { id: 'marco', expression: 'neutral' },
        activeSide: 'left',
        text: '볼트액션에서 MG42, 바주카까지 전부 만져봤지만, 결국 중요한 건 방아쇠를 당기는 손의 침착함이다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'marco',
        expression: 'smile',
        leftNpc: { id: 'marco', expression: 'smile' },
        activeSide: 'left',
        text: '자네 몫으로 벙커 철갑용 특제 탄두와 예비 부품을 따로 빼 두었다. 끝까지 살아 돌아올 자신 있나?',
        choices: [
          {
            id: 'c1',
            label: '늘 완벽한 정비에 감사한다, 상사.',
            nextNodeId: 'n3',
            trustDelta: { marco: 30 },
          },
        ],
      },
      {
        id: 'n3',
        speaker: 'marco',
        expression: 'smile',
        leftNpc: { id: 'marco', expression: 'smile' },
        activeSide: 'left',
        text: '말은 잘하는군. 전선 정리하고 돌아오면 술이나 한잔 사라.',
      },
    ],
  },
  {
    id: 'lounge-kaito-1',
    title: '밀림과 설원의 생존 수칙',
    subtitle: '정찰 교신',
    category: 'lounge',
    era: 'ww2',
    backdrop: 'ww2',
    npcId: 'kaito',
    nodes: [
      {
        id: 'n1',
        speaker: 'kaito',
        expression: 'neutral',
        leftNpc: { id: 'kaito', expression: 'neutral' },
        activeSide: 'left',
        text: '남방 신사의 돌격병은 두려움이 없다. 그들은 소리를 듣고 곧장 직선으로 달려든다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'kaito',
        expression: 'serious',
        leftNpc: { id: 'kaito', expression: 'serious' },
        activeSide: 'left',
        text: '그들과 정면으로 마주했을 때 어떻게 대처하는 편인가?',
        choices: [
          {
            id: 'c1',
            label: '총성을 억제해 먼저 발견되지 않게 움직인다.',
            nextNodeId: 'n3',
            trustDelta: { kaito: 25 },
          },
          {
            id: 'c2',
            label: '좁은 통로로 유인해 단숨에 제압한다.',
            nextNodeId: 'n3',
            trustDelta: { kaito: 20 },
          },
        ],
      },
      {
        id: 'n3',
        speaker: 'kaito',
        expression: 'smile',
        leftNpc: { id: 'kaito', expression: 'smile' },
        activeSide: 'left',
        text: '냉정하군. 그 태도라면 설원 화물역에서도 흔들리지 않을 것이다.',
      },
    ],
  },
  {
    id: 'trust-kaito-2',
    title: '북부 전선 정찰 일지',
    subtitle: '신뢰도 Lv.2 전용',
    category: 'trust',
    era: 'ww2',
    backdrop: 'ww2',
    npcId: 'kaito',
    requiredTrustLevel: 2,
    nodes: [
      {
        id: 'n1',
        speaker: 'kaito',
        expression: 'serious',
        leftNpc: { id: 'kaito', expression: 'serious' },
        activeSide: 'left',
        text: '내가 직접 작성한 야간 정찰 수첩이다. 발도 돌격병의 집결 위치와 설원 무선 기지의 교대 시간이 적혀 있다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'kaito',
        expression: 'neutral',
        leftNpc: { id: 'kaito', expression: 'neutral' },
        activeSide: 'left',
        text: '보급이 끊긴 전선에서도 살아남는 법은 적보다 먼저 보고 늦게 들키는 것뿐이다. 동의하는가?',
        choices: [
          {
            id: 'c1',
            label: '정찰 정보를 최우선으로 활용해 적의 사각을 치겠다.',
            nextNodeId: 'n3',
            trustDelta: { kaito: 30 },
          },
        ],
      },
      {
        id: 'n3',
        speaker: 'kaito',
        expression: 'smile',
        leftNpc: { id: 'kaito', expression: 'smile' },
        activeSide: 'left',
        text: '역시 자네에게 맡긴 건 틀리지 않았다. 다음 정찰 경로도 미리 확보해 두겠다.',
      },
    ],
  },
  {
    id: 'lounge-vera-1',
    title: '도심 침투 보고 검토',
    subtitle: '정보 분석실',
    category: 'lounge',
    era: 'modern',
    backdrop: 'modern',
    npcId: 'vera',
    nodes: [
      {
        id: 'n1',
        speaker: 'vera',
        expression: 'serious',
        leftNpc: { id: 'vera', expression: 'serious' },
        activeSide: 'left',
        text: '현대 전장은 총알보다 정보가 먼저 움직인다. 레이저 저격수의 조준선 하나가 분대 전체를 묶는다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'vera',
        expression: 'neutral',
        leftNpc: { id: 'vera', expression: 'neutral' },
        activeSide: 'left',
        text: '자네라면 지하철 방패병과 옥상 저격수 중 어느 위협부터 제거하겠는가?',
        choices: [
          {
            id: 'c1',
            label: '원거리에서 사선을 장악하는 저격수부터 제거한다.',
            nextNodeId: 'n3',
            trustDelta: { vera: 25 },
          },
          {
            id: 'c2',
            label: '측면에서 접근해 방패병을 먼저 무력화한다.',
            nextNodeId: 'n3',
            trustDelta: { vera: 20 },
          },
        ],
      },
      {
        id: 'n3',
        speaker: 'vera',
        expression: 'smile',
        leftNpc: { id: 'vera', expression: 'smile' },
        activeSide: 'left',
        text: '훌륭한 우선순위 판단이다. 다음 현대 작전의 선봉도 자네에게 맡기겠다.',
      },
    ],
  },
  {
    id: 'trust-vera-2',
    title: '암호화된 정보국 파일',
    subtitle: '신뢰도 Lv.2 전용',
    category: 'trust',
    era: 'modern',
    backdrop: 'modern',
    npcId: 'vera',
    requiredTrustLevel: 2,
    nodes: [
      {
        id: 'n1',
        speaker: 'vera',
        expression: 'serious',
        leftNpc: { id: 'vera', expression: 'serious' },
        activeSide: 'left',
        text: '보안 등급을 한 단계 높였다. 대사관과 해상 시추선에서 확보한 통신망은 모두 하나의 도심 조직으로 연결된다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'vera',
        expression: 'neutral',
        leftNpc: { id: 'vera', expression: 'neutral' },
        activeSide: 'left',
        text: '도심 십자 교차로 결전까지 실패는 허용되지 않는다. 계속 내 직속 명령으로 움직이겠는가?',
        choices: [
          {
            id: 'c1',
            label: '정보부의 눈과 검이 되어 끝까지 정리하겠다.',
            nextNodeId: 'n3',
            trustDelta: { vera: 30 },
          },
        ],
      },
      {
        id: 'n3',
        speaker: 'vera',
        expression: 'smile',
        leftNpc: { id: 'vera', expression: 'smile' },
        activeSide: 'left',
        text: '신뢰할 수 있는 요원이 있어 다행이다. 위성 감시 채널을 자네 전용으로 열어 두겠다.',
      },
    ],
  },
  {
    id: 'lounge-aria-1',
    title: '생환율 시뮬레이션',
    subtitle: '전술 연산실',
    category: 'lounge',
    era: 'future',
    backdrop: 'future',
    npcId: 'aria',
    nodes: [
      {
        id: 'n1',
        speaker: 'aria',
        expression: 'neutral',
        leftNpc: { id: 'aria', expression: 'neutral' },
        activeSide: 'left',
        text: '요원과의 전투 로그 1,042건을 분석했습니다. 귀하는 통계적 평균치를 지속해서 상회하고 있습니다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'aria',
        expression: 'serious',
        leftNpc: { id: 'aria', expression: 'serious' },
        activeSide: 'left',
        text: '질문입니다. 승률이 12%에 불과한 작전이 하달된다면 귀하는 어떤 변수에 집중하시겠습니까?',
        choices: [
          {
            id: 'c1',
            label: '지형과 엄폐물을 활용해 적 시야각을 분해한다.',
            nextNodeId: 'n3',
            trustDelta: { aria: 25 },
          },
          {
            id: 'c2',
            label: 'EMP와 폭발물로 전장의 규칙 자체를 바꾼다.',
            nextNodeId: 'n3',
            trustDelta: { aria: 20 },
          },
        ],
      },
      {
        id: 'n3',
        speaker: 'aria',
        expression: 'smile',
        leftNpc: { id: 'aria', expression: 'smile' },
        activeSide: 'left',
        text: '흥미로운 연산 결과입니다. 신뢰 프로토콜 수치를 상향 조정하겠습니다.',
      },
    ],
  },
  {
    id: 'trust-aria-2',
    title: '오메가 대응 예외 프로토콜',
    subtitle: '신뢰도 Lv.2 전용',
    category: 'trust',
    era: 'future',
    backdrop: 'future',
    npcId: 'aria',
    requiredTrustLevel: 2,
    nodes: [
      {
        id: 'n1',
        speaker: 'aria',
        expression: 'serious',
        leftNpc: { id: 'aria', expression: 'serious' },
        activeSide: 'left',
        text: '내부 권한 잠금을 해제합니다. 오메가 코어는 단순 방어 시스템이 아니라 인간의 전술 패턴을 실시간 학습하고 있습니다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'aria',
        expression: 'neutral',
        leftNpc: { id: 'aria', expression: 'neutral' },
        activeSide: 'left',
        text: '예측 불가능한 귀하의 행동만이 해당 모델을 교란할 수 있습니다. 최종 작전까지 연산 권한을 동기화하시겠습니까?',
        choices: [
          {
            id: 'c1',
            label: '동기화를 승인한다. 오메가를 함께 정지시키자.',
            nextNodeId: 'n3',
            trustDelta: { aria: 30 },
          },
        ],
      },
      {
        id: 'n3',
        speaker: 'aria',
        expression: 'smile',
        leftNpc: { id: 'aria', expression: 'smile' },
        activeSide: 'left',
        text: '권한 결합 완료. 이제부터 아리아 9의 모든 연산 자원은 귀하의 생환을 최우선 목표로 구동됩니다.',
      },
    ],
  },
];

export function getDialogueById(id: string): DialogueSceneSpec | undefined {
  return DIALOGUE_SCENES.find((s) => s.id === id);
}

export function getBriefingForStage(stageId: StageId): DialogueSceneSpec | undefined {
  return DIALOGUE_SCENES.find((s) => s.category === 'briefing' && s.stageId === stageId);
}

export function getDebriefForStage(stageId: StageId): DialogueSceneSpec | undefined {
  if (
    stageId === 'ev-beach' ||
    stageId === 'ev-defense' ||
    stageId === 'ev-shrine' ||
    stageId === 'ev-rhine'
  ) {
    return getDialogueById('debrief-event-ww2');
  }
  if (
    stageId === 'ev-metro' ||
    stageId === 'ev-convoy' ||
    stageId === 'ev-airfield' ||
    stageId === 'ev-outbreak'
  ) {
    return getDialogueById('debrief-event-modern');
  }
  if (stageId === 'ev-omega' || stageId === 'ev-canyon') {
    return getDialogueById('debrief-event-future');
  }
  if (stageId.startsWith('ww2-')) return getDialogueById('debrief-ww2');
  if (stageId.startsWith('mod-')) return getDialogueById('debrief-modern');
  if (stageId.startsWith('fut-')) return getDialogueById('debrief-future');
  return undefined;
}

export function getDialoguesForNpc(npcId: NpcId): DialogueSceneSpec[] {
  return DIALOGUE_SCENES.filter((s) => s.npcId === npcId);
}
