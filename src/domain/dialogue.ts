import type { EraId, StageId } from './types';

export type NpcId = 'elena' | 'marco' | 'kaito' | 'vera' | 'aria';

export type NpcExpression = 'neutral' | 'serious' | 'smile' | 'alert';

export type NpcProfile = {
  id: NpcId;
  name: string;
  rank: string;
  callsign: string;
  affiliation: string;
  era: EraId | 'all';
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
    affiliation: '합동작전사령부 작전참모',
    era: 'all',
    bio: '전 시대 캠페인과 특수 작전의 지휘 계통을 총괄하는 작전 참모. 침묵과 정밀 타격, 신속한 철수를 최우선 교리로 삼는다.',
    accentColor: '#d9b56c',
  },
  marco: {
    id: 'marco',
    name: '마르코 벨리니',
    rank: '상사',
    callsign: 'ANVIL',
    affiliation: '병기창 수석 정비담당',
    era: 'all',
    bio: '2차 대전 볼트액션 소총부터 근미래 레일건까지 모든 화기의 정비를 책임진다. 장비 관리 상태를 병사의 생존율과 직결해 평가한다.',
    accentColor: '#c9884e',
  },
  kaito: {
    id: 'kaito',
    name: '카이토 사토',
    rank: '소위',
    callsign: 'RONIN',
    affiliation: '태평양 정찰 연락관',
    era: 'ww2',
    bio: '남방 밀림과 북부 설원 전선의 적 배치를 추적하는 정찰 장교. 발도 돌격병의 기습 패턴과 야간 기습로를 누구보다 정확히 파악하고 있다.',
    accentColor: '#a3b87a',
  },
  vera: {
    id: 'vera',
    name: '베라 코발스키',
    rank: '소령',
    callsign: 'SPECTRE',
    affiliation: '현대 정보부 대테러장교',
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
  // STAGE / ERA BRIEFINGS
  // ========================
  {
    id: 'brief-ww2-1',
    title: '작전 브리핑: 1-1 참호 벙커',
    subtitle: '엘레나 로스 대위',
    category: 'briefing',
    era: 'ww2',
    backdrop: 'ww2',
    npcId: 'elena',
    stageId: 'ww2-1',
    nodes: [
      {
        id: 'n1',
        speaker: 'elena',
        expression: 'serious',
        leftNpc: { id: 'elena', expression: 'serious' },
        activeSide: 'left',
        text: '상황을 전파한다. 1944년 서부 전선 참호 구역에 적 지휘관들이 집결했다. 전면전은 불가능하다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'elena',
        expression: 'neutral',
        leftNpc: { id: 'elena', expression: 'neutral' },
        activeSide: 'left',
        text: '소음기 권총과 근접 제압으로 고가치 표적(HVT)을 제거하라. 모든 표적을 처리하면 탈출 지점(EXFIL) 신호가 활성화된다.',
        choices: [
          {
            id: 'c1',
            label: '무경보 유령 침투를 우선하겠다.',
            nextNodeId: 'n3a',
            trustDelta: { elena: 15 },
            setFlag: 'doctrine_ghost',
          },
          {
            id: 'c2',
            label: '필요 시 엄폐물과 화력으로 돌파하겠다.',
            nextNodeId: 'n3b',
            trustDelta: { elena: 10 },
          },
        ],
      },
      {
        id: 'n3a',
        speaker: 'elena',
        expression: 'smile',
        leftNpc: { id: 'elena', expression: 'smile' },
        activeSide: 'left',
        text: '정확한 판단이다. 적은 시야선이 뚫리기 전까지 너를 인지하지 못한다. 사각을 파고들어 신속히 정리하라.',
        nextNodeId: 'n4',
      },
      {
        id: 'n3b',
        speaker: 'elena',
        expression: 'serious',
        leftNpc: { id: 'elena', expression: 'serious' },
        activeSide: 'left',
        text: '생환이 우선이니 유연한 판단은 허용한다. 다만 총성이 퍼지면 경계병 전체가 집중 사격을 가한다. 주의하라.',
        nextNodeId: 'n4',
      },
      {
        id: 'n4',
        speaker: 'elena',
        expression: 'serious',
        leftNpc: { id: 'elena', expression: 'serious' },
        activeSide: 'left',
        text: '통신 종료. 작전 성공을 빈다.',
      },
    ],
  },
  {
    id: 'brief-ww2-3',
    title: '작전 브리핑: 1-3 남방 대나무 신사',
    subtitle: '카이토 사토 소위',
    category: 'briefing',
    era: 'ww2',
    backdrop: 'ww2',
    npcId: 'kaito',
    stageId: 'ww2-3',
    nodes: [
      {
        id: 'n1',
        speaker: 'kaito',
        expression: 'alert',
        rightNpc: { id: 'kaito', expression: 'alert' },
        activeSide: 'right',
        text: '정찰 보고다. 신사 경내에 발도 돌격병이 잠복 중이다. 소총 거리를 허용하면 단숨에 거리를 좁혀온다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'kaito',
        expression: 'serious',
        rightNpc: { id: 'kaito', expression: 'serious' },
        activeSide: 'right',
        text: '고함 소리가 들린 직후가 가장 위험하다. 엄폐 모서리에서 시야선을 끊거나 산탄과 근접 제압으로 먼저 차단하라.',
      },
    ],
  },
  {
    id: 'brief-ww2-6',
    title: '작전 브리핑: 1-6 설원 장갑열차',
    subtitle: '카이토 사토 소위',
    category: 'briefing',
    era: 'ww2',
    backdrop: 'ww2',
    npcId: 'kaito',
    stageId: 'ww2-6',
    nodes: [
      {
        id: 'n1',
        speaker: 'kaito',
        expression: 'serious',
        leftNpc: { id: 'kaito', expression: 'serious' },
        activeSide: 'left',
        text: '북부 화물역의 장갑열차는 연료 드럼통이 다수 배치돼 있다. 적 화염방사병의 유폭 범위를 역이용할 수 있다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'kaito',
        expression: 'neutral',
        leftNpc: { id: 'kaito', expression: 'neutral' },
        activeSide: 'left',
        text: '눈보라로 시야는 좁지만 적 경비망은 촘촘하다. 각 객차 사이 통로를 이용해 순차적으로 제거하라.',
      },
    ],
  },
  {
    id: 'brief-ww2-10',
    title: '작전 브리핑: 1-10 사령관 요새',
    subtitle: '엘레나 로스 대위',
    category: 'briefing',
    era: 'ww2',
    backdrop: 'ww2',
    npcId: 'elena',
    stageId: 'ww2-10',
    nodes: [
      {
        id: 'n1',
        speaker: 'elena',
        expression: 'serious',
        leftNpc: { id: 'elena', expression: 'serious' },
        rightNpc: { id: 'kaito', expression: 'serious' },
        activeSide: 'left',
        text: '2차 대전 전선의 최종 표적이다. 요새 내부에는 정예 병력과 중화기 진지가 겹겹이 배치되어 있다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'kaito',
        expression: 'neutral',
        leftNpc: { id: 'elena', expression: 'neutral' },
        rightNpc: { id: 'kaito', expression: 'neutral' },
        activeSide: 'right',
        text: '외곽 통로로 침투하면 포화 사각을 확보할 수 있다. 이 작전만 넘기면 현대전 투입 승인이 떨어진다.',
      },
    ],
  },
  {
    id: 'brief-mod-1',
    title: '작전 브리핑: 2-1 교량 검문소',
    subtitle: '베라 코발스키 소령',
    category: 'briefing',
    era: 'modern',
    backdrop: 'modern',
    npcId: 'vera',
    stageId: 'mod-1',
    nodes: [
      {
        id: 'n1',
        speaker: 'vera',
        expression: 'serious',
        leftNpc: { id: 'vera', expression: 'serious' },
        activeSide: 'left',
        text: '현대 특수 작전 구역 진입을 확인했다. 지금부터는 소총과 지정사수 화기가 주력이다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'vera',
        expression: 'neutral',
        leftNpc: { id: 'vera', expression: 'neutral' },
        activeSide: 'left',
        text: '교량 검문소는 개활지가 길다. 차량 잔해와 방호벽을 끼고 시야를 통제한 채 표적만 정확히 제거하라.',
        choices: [
          {
            id: 'c1',
            label: '원거리 정밀 사격으로 시야 밖에서 정리하겠다.',
            nextNodeId: 'n3',
            trustDelta: { vera: 15 },
          },
          {
            id: 'c2',
            label: '신속히 전진해 검문소 중앙을 장악하겠다.',
            nextNodeId: 'n3',
            trustDelta: { vera: 10 },
          },
        ],
      },
      {
        id: 'n3',
        speaker: 'vera',
        expression: 'smile',
        leftNpc: { id: 'vera', expression: 'smile' },
        activeSide: 'left',
        text: '기대하겠다. 생존 보고를 올리기 전까지는 방심을 허락하지 않는다.',
      },
    ],
  },
  {
    id: 'brief-mod-3',
    title: '작전 브리핑: 2-3 지하철 환승역',
    subtitle: '베라 코발스키 소령',
    category: 'briefing',
    era: 'modern',
    backdrop: 'modern',
    npcId: 'vera',
    stageId: 'mod-3',
    nodes: [
      {
        id: 'n1',
        speaker: 'vera',
        expression: 'alert',
        rightNpc: { id: 'vera', expression: 'alert' },
        activeSide: 'right',
        text: '경고한다. 환승역 승강장에 진압 방패병이 전개되었다. 정면 소총탄은 전부 도탄된다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'vera',
        expression: 'serious',
        rightNpc: { id: 'vera', expression: 'serious' },
        activeSide: 'right',
        text: '기둥을 끼고 측면이나 배후를 노려라. 섬광탄이나 폭발물, 근접 제압은 방패를 무력화할 수 있다.',
      },
    ],
  },
  {
    id: 'brief-mod-5',
    title: '작전 브리핑: 2-5 컨테이너 화물선',
    subtitle: '베라 코발스키 소령',
    category: 'briefing',
    era: 'modern',
    backdrop: 'modern',
    npcId: 'vera',
    stageId: 'mod-5',
    nodes: [
      {
        id: 'n1',
        speaker: 'vera',
        expression: 'alert',
        leftNpc: { id: 'vera', expression: 'alert' },
        activeSide: 'left',
        text: '화물선 갑판에 레이저 저격수가 배치됐다. 붉은 조준선이 몸에 고정되는 순간 즉시 엄폐하라.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'vera',
        expression: 'serious',
        leftNpc: { id: 'vera', expression: 'serious' },
        activeSide: 'left',
        text: '컨테이너 사이 사각은 넓다. 조준 타이밍을 읽고 역추적해 저격수부터 침묵시켜라.',
      },
    ],
  },
  {
    id: 'brief-fut-1',
    title: '작전 브리핑: 3-1 격벽 연구소',
    subtitle: '아리아 9 전술 오퍼레이터',
    category: 'briefing',
    era: 'future',
    backdrop: 'future',
    npcId: 'aria',
    stageId: 'fut-1',
    nodes: [
      {
        id: 'n1',
        speaker: 'aria',
        expression: 'neutral',
        leftNpc: { id: 'aria', expression: 'neutral' },
        activeSide: 'left',
        text: '동기화 완료. 2089년 오메가 연구소 침투 작전을 개시합니다. 이 구역의 방벽은 에너지 재생 구조를 갖습니다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'aria',
        expression: 'serious',
        leftNpc: { id: 'aria', expression: 'serious' },
        activeSide: 'left',
        text: '지급된 EMP 투척기는 보안 포탑과 에너지 방벽, 무인 드론을 일시에 무력화합니다. 효율적 운용을 권장합니다.',
        choices: [
          {
            id: 'c1',
            label: 'EMP 교란으로 전자 병기를 먼저 제압하겠다.',
            nextNodeId: 'n3',
            trustDelta: { aria: 15 },
          },
          {
            id: 'c2',
            label: '화기 출력으로 정면에서 신속히 처리하겠다.',
            nextNodeId: 'n3',
            trustDelta: { aria: 10 },
          },
        ],
      },
      {
        id: 'n3',
        speaker: 'aria',
        expression: 'smile',
        leftNpc: { id: 'aria', expression: 'smile' },
        activeSide: 'left',
        text: '전술 경로를 계산했습니다. 생환 확률을 갱신하겠습니다. 출격하십시오.',
      },
    ],
  },
  {
    id: 'brief-fut-3',
    title: '작전 브리핑: 3-3 궤도 보안 돔',
    subtitle: '아리아 9 전술 오퍼레이터',
    category: 'briefing',
    era: 'future',
    backdrop: 'future',
    npcId: 'aria',
    stageId: 'fut-3',
    nodes: [
      {
        id: 'n1',
        speaker: 'aria',
        expression: 'alert',
        rightNpc: { id: 'aria', expression: 'alert' },
        activeSide: 'right',
        text: '이상 신호 탐지. 은신 장치를 탑재한 사이버 블레이드 개체가 돔 내부에 전개되어 있습니다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'aria',
        expression: 'serious',
        rightNpc: { id: 'aria', expression: 'serious' },
        activeSide: 'right',
        text: 'EMP 폭발은 은신장을 강제로 해제합니다. 근접 돌진에 대비해 퇴로를 항상 확보하십시오.',
      },
    ],
  },
  {
    id: 'brief-fut-5',
    title: '작전 브리핑: 3-5 지하 드론 공장',
    subtitle: '아리아 9 전술 오퍼레이터',
    category: 'briefing',
    era: 'future',
    backdrop: 'future',
    npcId: 'aria',
    stageId: 'fut-5',
    nodes: [
      {
        id: 'n1',
        speaker: 'aria',
        expression: 'alert',
        leftNpc: { id: 'aria', expression: 'alert' },
        activeSide: 'left',
        text: '생산 라인이 가동 중입니다. 자폭 드론과 스파이더 봇이 접근 시 폭발하므로 거리 유지가 필수적입니다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'aria',
        expression: 'neutral',
        leftNpc: { id: 'aria', expression: 'neutral' },
        activeSide: 'left',
        text: '연쇄 폭발로 인근 표적을 동시에 제거하면 탄약 소모를 38% 절감할 수 있습니다.',
      },
    ],
  },
  {
    id: 'brief-fut-10',
    title: '작전 브리핑: 3-10 오메가 코어',
    subtitle: '전 지휘부 합동 브리핑',
    category: 'briefing',
    era: 'future',
    backdrop: 'future',
    npcId: 'aria',
    stageId: 'fut-10',
    nodes: [
      {
        id: 'n1',
        speaker: 'elena',
        expression: 'serious',
        leftNpc: { id: 'elena', expression: 'serious' },
        rightNpc: { id: 'aria', expression: 'serious' },
        activeSide: 'left',
        text: '마지막 거점 점령전이다. 오메가 코어를 장악하면 세 시대에 걸친 위협이 완전히 종결된다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'aria',
        expression: 'neutral',
        leftNpc: { id: 'elena', expression: 'neutral' },
        rightNpc: { id: 'aria', expression: 'neutral' },
        activeSide: 'right',
        text: '모든 지원 채널을 개방했습니다. A, B, C 거점을 동시에 통제하십시오. 귀환을 기다리겠습니다.',
      },
    ],
  },
  {
    id: 'brief-event',
    title: '특수 작전 브리핑: EVENT OPS',
    subtitle: '엘레나 로스 대위',
    category: 'briefing',
    era: 'ww2',
    backdrop: 'command',
    npcId: 'elena',
    stageId: 'ev-beach',
    nodes: [
      {
        id: 'n1',
        speaker: 'elena',
        expression: 'serious',
        leftNpc: { id: 'elena', expression: 'serious' },
        activeSide: 'left',
        text: '특수 이벤트 작전은 캠페인 진행도와 무관하게 상시 개방된다. 대규모 상륙전과 사방 방어전이 준비되어 있다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'elena',
        expression: 'neutral',
        leftNpc: { id: 'elena', expression: 'neutral' },
        activeSide: 'left',
        text: '디펜스 작전에서는 자원을 배분해 포탑과 화력을 강화하라. 본부가 무너지면 즉시 작전 실패다.',
      },
    ],
  },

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
    subtitle: '아리아 9 전술 오퍼레이터',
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
    id: 'debrief-event',
    title: '작전 보고: 특수 이벤트',
    subtitle: '마르코 벨리니 상사',
    category: 'debrief',
    era: 'ww2',
    backdrop: 'command',
    npcId: 'marco',
    nodes: [
      {
        id: 'n1',
        speaker: 'marco',
        expression: 'smile',
        leftNpc: { id: 'marco', expression: 'smile' },
        activeSide: 'left',
        text: '고생 많았다. 전면전 격전지를 뚫고 온 셈이니 훈장 기록에 올릴 만하군.',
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

  // ========================
  // COMMAND ROOM LOUNGE & TRUST EPISODES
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
        text: '시간이 잠깐 있나. 지금까지의 전과를 검토했다. 자네는 지휘부가 가장 신뢰하는 단독 침투 요원이다.',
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
    title: '비공개 전황 기록',
    subtitle: '신뢰도 Lv.2 전용',
    category: 'trust',
    era: 'ww2',
    backdrop: 'command',
    npcId: 'elena',
    requiredTrustLevel: 2,
    nodes: [
      {
        id: 'n1',
        speaker: 'elena',
        expression: 'serious',
        leftNpc: { id: 'elena', expression: 'serious' },
        activeSide: 'left',
        text: '이 파일은 상위 인가자만 열람할 수 있다. 1944년부터 2089년까지 이어진 세 번의 분쟁은 같은 설계망 아래 움직였다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'elena',
        expression: 'neutral',
        leftNpc: { id: 'elena', expression: 'neutral' },
        activeSide: 'left',
        text: '진실을 알게 된 이상, 자네의 어깨가 더 무거워졌다. 그래도 끝까지 함께 가겠는가?',
        choices: [
          {
            id: 'c1',
            label: '끝까지 임무를 수행하겠다.',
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
        text: '고맙다. 사령부의 모든 자원을 자네에게 최우선 배정하겠다.',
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
        text: '병기창에 온 걸 환영한다. 자네가 현장에서 굴린 총기 상태를 보니 아주 험하게도 썼더군.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'marco',
        expression: 'serious',
        leftNpc: { id: 'marco', expression: 'serious' },
        activeSide: 'left',
        text: '다음 개량 방향을 잡으려 한다. 현장에서 가장 믿음직한 화기 특성은 무엇인가?',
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
    title: '특제 시제품 이야기',
    subtitle: '신뢰도 Lv.2 전용',
    category: 'trust',
    era: 'future',
    backdrop: 'command',
    npcId: 'marco',
    requiredTrustLevel: 2,
    nodes: [
      {
        id: 'n1',
        speaker: 'marco',
        expression: 'neutral',
        leftNpc: { id: 'marco', expression: 'neutral' },
        activeSide: 'left',
        text: '볼트액션에서 레일건까지 전부 만져봤지만, 결국 중요한 건 방아쇠를 당기는 손의 침착함이다.',
        nextNodeId: 'n2',
      },
      {
        id: 'n2',
        speaker: 'marco',
        expression: 'smile',
        leftNpc: { id: 'marco', expression: 'smile' },
        activeSide: 'left',
        text: '자네라면 16종 병기를 전부 손에 익혀도 남을 재목이다. 끝까지 지원하겠다.',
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
        text: '말은 잘하는군. 살아 돌아와서 술이나 한잔 사라.',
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
];

export function getDialogueById(id: string): DialogueSceneSpec | undefined {
  return DIALOGUE_SCENES.find((s) => s.id === id);
}

export function getBriefingForStage(stageId: StageId): DialogueSceneSpec | undefined {
  const exact = DIALOGUE_SCENES.find((s) => s.category === 'briefing' && s.stageId === stageId);
  if (exact) return exact;
  if (stageId.startsWith('ev-')) return getDialogueById('brief-event');
  if (stageId.startsWith('ww2-')) return getDialogueById('brief-ww2-1');
  if (stageId.startsWith('mod-')) return getDialogueById('brief-mod-1');
  if (stageId.startsWith('fut-')) return getDialogueById('brief-fut-1');
  return getDialogueById('brief-ww2-1');
}

export function getDebriefForStage(stageId: StageId): DialogueSceneSpec | undefined {
  if (stageId.startsWith('ev-')) return getDialogueById('debrief-event');
  if (stageId.startsWith('ww2-')) return getDialogueById('debrief-ww2');
  if (stageId.startsWith('mod-')) return getDialogueById('debrief-modern');
  if (stageId.startsWith('fut-')) return getDialogueById('debrief-future');
  return getDialogueById('debrief-ww2');
}

export function getDialoguesForNpc(npcId: NpcId): DialogueSceneSpec[] {
  return DIALOGUE_SCENES.filter((s) => s.npcId === npcId);
}
