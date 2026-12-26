import type { EraId } from './weapons';

export type EraTheme = {
  id: EraId;
  name: string;
  badge: string;
  description: string;
  groundColor: number;
  patchColor: number;
  trenchColor: number;
  roadColor: number;
  roadStripeColor: number;
  roadStripeDashed: boolean;
  borderColor: number;
  accentColor: number;
  wallColor: number;
  wallBorderColor: number;
  wallHighlightColor: number;
  sandbagColor: number;
  sandbagBorderColor: number;
  crateColor: number;
  crateBorderColor: number;
};

export const ERA_THEMES: Record<EraId, EraTheme> = {
  ww2: {
    id: 'ww2',
    name: '2차 세계대전',
    badge: 'WWII',
    description: '참호와 모래주머니, 흙먼지 전선',
    groundColor: 0x3a4031,
    patchColor: 0x303627,
    trenchColor: 0x282d22,
    roadColor: 0x4b4c3d,
    roadStripeColor: 0x9ca187,
    roadStripeDashed: false,
    borderColor: 0x242920,
    accentColor: 0xf0c96e,
    wallColor: 0x606669,
    wallBorderColor: 0x3b4042,
    wallHighlightColor: 0x7c8386,
    sandbagColor: 0x9a8962,
    sandbagBorderColor: 0x5c5035,
    crateColor: 0x825e39,
    crateBorderColor: 0x4b331b,
  },
  modern: {
    id: 'modern',
    name: '현대전',
    badge: 'MODERN',
    description: '아스팔트 도심과 콘크리트 바리케이드',
    groundColor: 0x2f343a,
    patchColor: 0x262b30,
    trenchColor: 0x22262b,
    roadColor: 0x3d434a,
    roadStripeColor: 0xd9b84e,
    roadStripeDashed: true,
    borderColor: 0x1a1e22,
    accentColor: 0xe6c15a,
    wallColor: 0x5b6168,
    wallBorderColor: 0x34393e,
    wallHighlightColor: 0x828b94,
    sandbagColor: 0x7d8288,
    sandbagBorderColor: 0x43484e,
    crateColor: 0x5f6b56,
    crateBorderColor: 0x323b2c,
  },
  future: {
    id: 'future',
    name: '근미래 SF',
    badge: 'FUTURE',
    description: '금속 덱과 재생형 에너지 배리어 (EMP 취약)',
    groundColor: 0x1b2330,
    patchColor: 0x161d28,
    trenchColor: 0x131a24,
    roadColor: 0x243244,
    roadStripeColor: 0x62f2ff,
    roadStripeDashed: true,
    borderColor: 0x0f1520,
    accentColor: 0x62f2ff,
    wallColor: 0x354354,
    wallBorderColor: 0x1f2833,
    wallHighlightColor: 0x5c7c99,
    sandbagColor: 0x225a70,
    sandbagBorderColor: 0x62f2ff,
    crateColor: 0x364759,
    crateBorderColor: 0x233140,
  },
};

export const ERA_LIST: readonly EraTheme[] = [ERA_THEMES.ww2, ERA_THEMES.modern, ERA_THEMES.future];
