import type { StageSpec } from '../core/campaign/progression';
import type { BattlefieldConfig } from '../domain/maps';
import type { CoverKind, EraId, UnitRole } from '../domain/types';

const BG_COLORS: Record<EraId, string> = {
  ww2: '#070906',
  modern: '#060a0f',
  future: '#040b12',
};

const GRID_COLORS: Record<EraId, string> = {
  ww2: '#2d3726',
  modern: '#223344',
  future: '#133a4f',
};

const SPECIAL_ROLE_LABELS: Partial<Record<UnitRole, string>> = {
  katana_rusher: '발도 돌격병',
  flamer: '화염방사병',
  grenadier: '유탄수',
  riot_shield: '진압 방패병',
  laser_sniper: '레이저 저격수',
  drone: '자폭 드론',
  cyber_blade: '사이버 블레이드',
  shield_heavy: '중장갑 방패병',
  spider_bot: '스파이더 봇',
};

function getZoneFill(kind: string): { fill: string; opacity: number } {
  switch (kind) {
    case 'water':
      return { fill: '#194559', opacity: 0.72 };
    case 'coolant':
      return { fill: '#166a85', opacity: 0.7 };
    case 'sand':
      return { fill: '#7e6c45', opacity: 0.45 };
    case 'snow':
      return { fill: '#5d6b73', opacity: 0.35 };
    case 'road_h':
    case 'road_v':
      return { fill: '#353830', opacity: 0.55 };
    case 'trench':
      return { fill: '#2a241b', opacity: 0.78 };
    case 'indoor':
      return { fill: '#1a201b', opacity: 0.72 };
    case 'plaza':
      return { fill: '#2d342b', opacity: 0.56 };
    case 'shrine_floor':
      return { fill: '#4f2822', opacity: 0.52 };
    case 'bamboo':
      return { fill: '#223820', opacity: 0.6 };
    case 'subway_track':
      return { fill: '#1c242c', opacity: 0.72 };
    case 'ship_deck':
      return { fill: '#2b323a', opacity: 0.68 };
    case 'conveyor':
      return { fill: '#2a3742', opacity: 0.6 };
    case 'crater':
      return { fill: '#1a1712', opacity: 0.72 };
    default:
      return { fill: '#262d24', opacity: 0.45 };
  }
}

function getCoverStyle(kind: CoverKind): { fill: string; stroke: string } | null {
  switch (kind) {
    case 'water_block':
      return null;
    case 'barrel':
      return { fill: '#ff6442', stroke: '#ffd1a6' };
    case 'energy_barrier':
      return { fill: '#35b7cc', stroke: '#a6f7ff' };
    case 'reactor':
      return { fill: '#1e6e8a', stroke: '#62f2ff' };
    case 'wire':
      return { fill: '#4d4638', stroke: '#9c9278' };
    case 'wall':
    case 'wreck':
      return { fill: '#5b615d', stroke: '#9ca39e' };
    case 'car':
      return { fill: '#4b5563', stroke: '#9ca3af' };
    case 'hedgehog':
      return { fill: '#756f60', stroke: '#c7beaa' };
    default:
      return { fill: '#8a7950', stroke: '#d8c592' };
  }
}

export function renderMapPreviewSvg(map: BattlefieldConfig, era: EraId): string {
  const { width, height } = map;
  const bg = BG_COLORS[era];
  const grid = GRID_COLORS[era];
  const parts: string[] = [];

  parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="${bg}" />`);

  // Subtle tactical coordinate grid
  const step = Math.max(80, Math.round(Math.max(width, height) / 14));
  for (let x = step; x < width; x += step) {
    parts.push(
      `<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="${grid}" stroke-width="1.5" opacity="0.48" />`,
    );
  }
  for (let y = step; y < height; y += step) {
    parts.push(
      `<line x1="0" y1="${y}" x2="${width}" y2="${y}" stroke="${grid}" stroke-width="1.5" opacity="0.48" />`,
    );
  }

  // Terrain zones
  for (const z of map.zones ?? []) {
    const st = getZoneFill(z.kind);
    parts.push(
      `<rect x="${Math.round(z.x - z.width / 2)}" y="${Math.round(z.y - z.height / 2)}" width="${Math.round(z.width)}" height="${Math.round(z.height)}" fill="${st.fill}" fill-opacity="${st.opacity}" />`,
    );
  }

  // Covers
  for (const c of map.covers) {
    const st = getCoverStyle(c.kind);
    if (!st) continue;
    if (c.kind === 'barrel') {
      parts.push(
        `<circle cx="${c.x}" cy="${c.y}" r="${Math.max(11, c.width * 0.42)}" fill="${st.fill}" stroke="${st.stroke}" stroke-width="2.5" />`,
      );
    } else {
      parts.push(
        `<rect x="${Math.round(c.x - c.width / 2)}" y="${Math.round(c.y - c.height / 2)}" width="${Math.round(c.width)}" height="${Math.round(c.height)}" fill="${st.fill}" stroke="${st.stroke}" stroke-width="1.5" />`,
      );
    }
  }

  // Capture / Extraction / Domination / HQ objectives
  if (map.captureZone) {
    const cz = map.captureZone;
    parts.push(
      `<circle cx="${cz.x}" cy="${cz.y}" r="${cz.radius}" fill="#62f2ff" fill-opacity="0.14" stroke="#62f2ff" stroke-width="4" stroke-dasharray="14 8" />`,
      `<text x="${cz.x}" y="${cz.y + 8}" text-anchor="middle" fill="#b4f9ff" font-size="26" font-weight="900">OBJ</text>`,
    );
  }
  if (map.extractionZone) {
    const ez = map.extractionZone;
    parts.push(
      `<circle cx="${ez.x}" cy="${ez.y}" r="${ez.radius}" fill="#5cff9a" fill-opacity="0.14" stroke="#5cff9a" stroke-width="4" stroke-dasharray="12 8" />`,
      `<text x="${ez.x}" y="${ez.y + 8}" text-anchor="middle" fill="#9effc2" font-size="24" font-weight="900">EXFIL</text>`,
    );
  }
  if (map.dominationPoints) {
    for (const pt of map.dominationPoints) {
      parts.push(
        `<circle cx="${pt.x}" cy="${pt.y}" r="${pt.radius}" fill="#f0c96e" fill-opacity="0.12" stroke="#f0c96e" stroke-width="4" />`,
        `<text x="${pt.x}" y="${pt.y + 10}" text-anchor="middle" fill="#fff0b8" font-size="30" font-weight="900">${pt.label}</text>`,
      );
    }
  }
  if (map.hq) {
    const hq = map.hq;
    parts.push(
      `<rect x="${hq.x - hq.width / 2}" y="${hq.y - hq.height / 2}" width="${hq.width}" height="${hq.height}" fill="#e8be63" fill-opacity="0.28" stroke="#f5d27a" stroke-width="4" />`,
      `<text x="${hq.x}" y="${hq.y + 8}" text-anchor="middle" fill="#fff4d1" font-size="24" font-weight="900">HQ</text>`,
    );
  }

  // Enemy turrets
  for (const t of map.enemyTurrets ?? []) {
    parts.push(
      `<rect x="${t.x - 14}" y="${t.y - 14}" width="28" height="28" fill="#ff4d3d" stroke="#ffd2cc" stroke-width="2.5" />`,
    );
  }

  // Wave 0 enemies (show HVTs as gold triangles)
  for (const e of map.waves[0] ?? []) {
    if (e.hvt) {
      parts.push(
        `<polygon points="${e.x},${e.y - 20} ${e.x - 17},${e.y + 14} ${e.x + 17},${e.y + 14}" fill="#ffd24d" stroke="#241a08" stroke-width="3" />`,
      );
    } else {
      parts.push(
        `<circle cx="${e.x}" cy="${e.y}" r="11" fill="#ff5c4d" stroke="#260c09" stroke-width="2.5" />`,
      );
    }
  }

  // Allies
  for (const a of map.allies) {
    parts.push(
      `<circle cx="${a.x}" cy="${a.y}" r="11" fill="#72df96" stroke="#0b1f12" stroke-width="2.5" />`,
    );
  }

  // Player spawn diamond + halo
  const ps = map.playerSpawn;
  parts.push(
    `<circle cx="${ps.x}" cy="${ps.y}" r="28" fill="#f5d27a" fill-opacity="0.16" stroke="#f5d27a" stroke-width="3" />`,
    `<polygon points="${ps.x},${ps.y - 16} ${ps.x + 16},${ps.y} ${ps.x},${ps.y + 16} ${ps.x - 16},${ps.y}" fill="#fff0b8" stroke="#181308" stroke-width="3" />`,
  );

  // Outer border frame
  parts.push(
    `<rect x="2" y="2" width="${width - 4}" height="${height - 4}" fill="none" stroke="${grid}" stroke-width="4" />`,
  );

  return `<svg class="map-preview-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="작전 지도 미리보기">${parts.join('')}</svg>`;
}

export function buildStageTacticalSummary(stage: StageSpec, map: BattlefieldConfig): string {
  const sentences: string[] = [];

  if (map.objectiveHint) {
    sentences.push(map.objectiveHint.replace(/^WAVE\s+\d+(?:\s*\/\s*\d+)?:\s*/i, '').trim());
  } else if (stage.mode === 'stealth') {
    sentences.push(
      '엄폐물로 적 시야를 차단하고 모든 고가치 표적(HVT)을 제거한 뒤 탈출 지점(EXFIL)으로 이동하십시오.',
    );
  } else if (stage.mode === 'defense') {
    sentences.push('서쪽 HQ 방어선을 사수하며 동쪽에서 밀려오는 5웨이브 공세를 저지하십시오.');
  } else if (stage.mode === 'domination') {
    sentences.push('A, B, C 3개 거점을 장악해 300점을 먼저 확보하십시오.');
  } else {
    sentences.push('적 방어선을 돌파하고 목표 거점을 점령하십시오.');
  }

  const allEnemies = map.waves.flat();
  if (stage.mode === 'stealth') {
    const hvtCount = allEnemies.filter((e) => e.hvt).length;
    sentences.push(`배치 병력 ${allEnemies.length}명(핵심 표적 ${hvtCount}명).`);
  } else {
    sentences.push(`총 ${map.waves.length}개 웨이브, 식별 병력 ${allEnemies.length}명.`);
  }

  const specialRoles = new Set<string>();
  for (const e of allEnemies) {
    const label = SPECIAL_ROLE_LABELS[e.role];
    if (label) specialRoles.add(label);
  }
  if (specialRoles.size > 0) {
    sentences.push(`특수 위협: ${Array.from(specialRoles).join(', ')}.`);
  }

  if (stage.fixedKit) {
    sentences.push('특수 작전 고정 무장(SPEC-OPS KIT)으로 투입됩니다.');
  }

  return sentences.join(' ');
}
