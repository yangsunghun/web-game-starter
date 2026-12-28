import type { StageSpec } from '../core/campaign/progression';
import type { BattlefieldConfig } from '../domain/maps';
import type { EraId, UnitRole } from '../domain/types';

type MapPalette = {
  bg: string;
  bgInner: string;
  gridMinor: string;
  gridMajor: string;
  label: string;
  contour: string;
  accent: string;
};

const PALETTES: Record<EraId, MapPalette> = {
  ww2: {
    bg: '#0a0d08',
    bgInner: '#131810',
    gridMinor: '#262f20',
    gridMajor: '#3f4d34',
    label: '#879678',
    contour: '#2b3424',
    accent: '#f0c96e',
  },
  modern: {
    bg: '#070b10',
    bgInner: '#101822',
    gridMinor: '#1b2836',
    gridMajor: '#30475e',
    label: '#7796b3',
    contour: '#1e2c3b',
    accent: '#f2b94b',
  },
  future: {
    bg: '#040a12',
    bgInner: '#091826',
    gridMinor: '#112f42',
    gridMajor: '#1e5270',
    label: '#5fb6cc',
    contour: '#14384f',
    accent: '#62f2ff',
  },
};

const SPECIAL_ROLE_LABELS: Partial<Record<UnitRole, string>> = {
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
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function renderZone(z: NonNullable<BattlefieldConfig['zones']>[number]): string {
  const x = Math.round(z.x - z.width / 2);
  const y = Math.round(z.y - z.height / 2);
  const w = Math.round(z.width);
  const h = Math.round(z.height);

  switch (z.kind) {
    case 'water':
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#12384a" />
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#mp-pat-water)" />
        <rect x="${x + 2}" y="${y + 2}" width="${Math.max(0, w - 4)}" height="${Math.max(0, h - 4)}" fill="none" stroke="#5fb4cc" stroke-width="2.5" stroke-opacity="0.45" />
      </g>`;
    case 'coolant':
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0c465c" />
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#mp-pat-water)" />
        <rect x="${x + 2}" y="${y + 2}" width="${Math.max(0, w - 4)}" height="${Math.max(0, h - 4)}" fill="none" stroke="#62f2ff" stroke-width="3" stroke-opacity="0.65" />
      </g>`;
    case 'sand':
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#6e5c38" fill-opacity="0.42" />
        <line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="#b8a170" stroke-width="2" stroke-opacity="0.4" />
      </g>`;
    case 'snow':
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#6f808a" fill-opacity="0.28" stroke="#9cb1bd" stroke-width="1.5" stroke-opacity="0.25" />`;
    case 'road_h':
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2b2e27" fill-opacity="0.72" />
        <line x1="${x}" y1="${y + 4}" x2="${x + w}" y2="${y + 4}" stroke="#7e8274" stroke-width="2" stroke-opacity="0.45" />
        <line x1="${x}" y1="${y + h - 4}" x2="${x + w}" y2="${y + h - 4}" stroke="#7e8274" stroke-width="2" stroke-opacity="0.45" />
        <line x1="${x}" y1="${Math.round(z.y)}" x2="${x + w}" y2="${Math.round(z.y)}" stroke="#d9c484" stroke-width="2.5" stroke-dasharray="22 16" stroke-opacity="0.38" />
      </g>`;
    case 'road_v':
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2b2e27" fill-opacity="0.72" />
        <line x1="${x + 4}" y1="${y}" x2="${x + 4}" y2="${y + h}" stroke="#7e8274" stroke-width="2" stroke-opacity="0.45" />
        <line x1="${x + w - 4}" y1="${y}" x2="${x + w - 4}" y2="${y + h}" stroke="#7e8274" stroke-width="2" stroke-opacity="0.45" />
        <line x1="${Math.round(z.x)}" y1="${y}" x2="${Math.round(z.x)}" y2="${y + h}" stroke="#d9c484" stroke-width="2.5" stroke-dasharray="22 16" stroke-opacity="0.38" />
      </g>`;
    case 'subway_track':
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#141a20" fill-opacity="0.9" />
        <line x1="${x}" y1="${Math.round(z.y - h * 0.24)}" x2="${x + w}" y2="${Math.round(z.y - h * 0.24)}" stroke="#6e7c8a" stroke-width="10" stroke-dasharray="6 14" stroke-opacity="0.55" />
        <line x1="${x}" y1="${Math.round(z.y - h * 0.24)}" x2="${x + w}" y2="${Math.round(z.y - h * 0.24)}" stroke="#aebbc7" stroke-width="2.5" stroke-opacity="0.7" />
        <line x1="${x}" y1="${Math.round(z.y + h * 0.24)}" x2="${x + w}" y2="${Math.round(z.y + h * 0.24)}" stroke="#6e7c8a" stroke-width="10" stroke-dasharray="6 14" stroke-opacity="0.55" />
        <line x1="${x}" y1="${Math.round(z.y + h * 0.24)}" x2="${x + w}" y2="${Math.round(z.y + h * 0.24)}" stroke="#aebbc7" stroke-width="2.5" stroke-opacity="0.7" />
      </g>`;
    case 'trench':
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1e1810" fill-opacity="0.9" stroke="#6b583c" stroke-width="3" />
        <rect x="${x + 6}" y="${y + 6}" width="${Math.max(0, w - 12)}" height="${Math.max(0, h - 12)}" fill="none" stroke="#3d3222" stroke-width="2" stroke-dasharray="10 6" />
      </g>`;
    case 'indoor':
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#171e18" fill-opacity="0.82" />
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#mp-pat-indoor)" />
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#4f5f4d" stroke-width="2.5" stroke-opacity="0.55" />
      </g>`;
    case 'plaza':
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2b3329" fill-opacity="0.58" stroke="#5e6b58" stroke-width="2" stroke-opacity="0.5" />`;
    case 'shrine_floor':
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#4d241e" fill-opacity="0.62" stroke="#9e5245" stroke-width="2.5" stroke-opacity="0.55" />`;
    case 'ship_deck':
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#232a32" fill-opacity="0.9" stroke="#6d7c8a" stroke-width="3" />
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#mp-pat-indoor)" />
      </g>`;
    case 'conveyor':
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1d2c38" fill-opacity="0.8" stroke="#4a708a" stroke-width="2" />
        <line x1="${x}" y1="${Math.round(z.y)}" x2="${x + w}" y2="${Math.round(z.y)}" stroke="#62f2ff" stroke-width="2" stroke-dasharray="10 12" stroke-opacity="0.35" />
      </g>`;
    case 'bamboo': {
      const rng = mulberry32(Math.round(z.x * 17 + z.y * 31));
      const nodes: string[] = [
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#192e18" fill-opacity="0.52" />`,
      ];
      const count = Math.max(6, Math.min(18, Math.round((w * h) / 4800)));
      for (let i = 0; i < count; i += 1) {
        const cx = Math.round(x + 14 + rng() * Math.max(8, w - 28));
        const cy = Math.round(y + 14 + rng() * Math.max(8, h - 28));
        const r = Math.round(12 + rng() * 14);
        nodes.push(
          `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2d4f28" fill-opacity="0.58" stroke="#538046" stroke-width="1.2" stroke-opacity="0.45" />`,
        );
      }
      return `<g>${nodes.join('')}</g>`;
    }
    case 'crater':
      return `<g>
        <ellipse cx="${z.x}" cy="${z.y}" rx="${Math.round(w / 2)}" ry="${Math.round(h / 2)}" fill="#16130f" fill-opacity="0.82" stroke="#4f4332" stroke-width="2" />
        <ellipse cx="${z.x}" cy="${z.y}" rx="${Math.round(w * 0.3)}" ry="${Math.round(h * 0.3)}" fill="#0c0a07" fill-opacity="0.85" />
      </g>`;
    default:
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#222a20" fill-opacity="0.45" />`;
  }
}

function renderCover(c: BattlefieldConfig['covers'][number]): string {
  if (c.kind === 'water_block') return '';
  const x = Math.round(c.x - c.width / 2);
  const y = Math.round(c.y - c.height / 2);
  const w = Math.round(c.width);
  const h = Math.round(c.height);

  switch (c.kind) {
    case 'wall':
      return `<g>
        <rect x="${x + 4}" y="${y + 5}" width="${w}" height="${h}" fill="#000" fill-opacity="0.55" />
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#59615b" stroke="#b5beb6" stroke-width="2" />
        <rect x="${x + 4}" y="${y + 4}" width="${Math.max(0, w - 8)}" height="${Math.max(0, h - 8)}" fill="#3d443f" />
      </g>`;
    case 'wreck':
      return `<g>
        <rect x="${x + 4}" y="${y + 5}" width="${w}" height="${h}" fill="#000" fill-opacity="0.55" />
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#4d443c" stroke="#9e8e7c" stroke-width="2.2" />
        <line x1="${x + 6}" y1="${y + 6}" x2="${x + w - 6}" y2="${y + h - 6}" stroke="#241e19" stroke-width="3" />
        <line x1="${x + w - 6}" y1="${y + 6}" x2="${x + 6}" y2="${y + h - 6}" stroke="#756556" stroke-width="2" />
      </g>`;
    case 'sandbag': {
      const horiz = w >= h;
      const segs = Math.max(2, Math.round((horiz ? w : h) / 22));
      const parts: string[] = [];
      for (let i = 0; i < segs; i += 1) {
        if (horiz) {
          const sw = w / segs;
          parts.push(
            `<rect x="${Math.round(x + i * sw + 1)}" y="${y}" width="${Math.max(4, Math.round(sw - 2))}" height="${h}" rx="${Math.min(8, Math.round(h / 2))}" fill="#9e8a5c" stroke="#e0cfa0" stroke-width="1.6" />`,
          );
        } else {
          const sh = h / segs;
          parts.push(
            `<rect x="${x}" y="${Math.round(y + i * sh + 1)}" width="${w}" height="${Math.max(4, Math.round(sh - 2))}" rx="${Math.min(8, Math.round(w / 2))}" fill="#9e8a5c" stroke="#e0cfa0" stroke-width="1.6" />`,
          );
        }
      }
      return `<g>${parts.join('')}</g>`;
    }
    case 'crate':
      return `<g>
        <rect x="${x + 3}" y="${y + 4}" width="${w}" height="${h}" fill="#000" fill-opacity="0.45" />
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#7d5d38" stroke="#c9a574" stroke-width="2" />
        <line x1="${x + 2}" y1="${y + 2}" x2="${x + w - 2}" y2="${y + h - 2}" stroke="#4a341c" stroke-width="2" />
        <line x1="${x + w - 2}" y1="${y + 2}" x2="${x + 2}" y2="${y + h - 2}" stroke="#4a341c" stroke-width="2" />
      </g>`;
    case 'car':
      return `<g>
        <rect x="${x + 4}" y="${y + 5}" width="${w}" height="${h}" rx="7" fill="#000" fill-opacity="0.55" />
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#465261" stroke="#a6b6c9" stroke-width="2" />
        <rect x="${Math.round(x + w * 0.22)}" y="${y + 5}" width="${Math.round(w * 0.56)}" height="${Math.max(6, h - 10)}" rx="3" fill="#232e3b" stroke="#7c96b0" stroke-width="1.4" />
      </g>`;
    case 'hedgehog': {
      const r = Math.min(w, h) * 0.48;
      return `<g stroke="#c7beaa" stroke-width="4" stroke-linecap="round">
        <line x1="${c.x - r}" y1="${c.y - r}" x2="${c.x + r}" y2="${c.y + r}" />
        <line x1="${c.x + r}" y1="${c.y - r}" x2="${c.x - r}" y2="${c.y + r}" />
        <circle cx="${c.x}" cy="${c.y}" r="4.5" fill="#756f60" stroke="#181713" stroke-width="1.5" />
      </g>`;
    }
    case 'wire':
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3a3326" fill-opacity="0.55" />
        <line x1="${x}" y1="${Math.round(c.y)}" x2="${x + w}" y2="${Math.round(c.y)}" stroke="#bdb092" stroke-width="2.2" stroke-dasharray="6 8" />
        <line x1="${x}" y1="${y + 5}" x2="${x + w}" y2="${y + h - 5}" stroke="#8c8064" stroke-width="1.5" stroke-dasharray="4 12" />
      </g>`;
    case 'reactor': {
      const r = Math.min(w, h) * 0.48;
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#0d2f42" stroke="#62f2ff" stroke-width="2.5" />
        <circle cx="${c.x}" cy="${c.y}" r="${Math.round(r * 0.72)}" fill="#1c7a99" fill-opacity="0.5" stroke="#62f2ff" stroke-width="2" />
        <circle cx="${c.x}" cy="${c.y}" r="${Math.round(r * 0.34)}" fill="#a6f9ff" />
      </g>`;
    }
    case 'energy_barrier': {
      const horiz = w >= h;
      const x1 = horiz ? x + 4 : c.x;
      const y1 = horiz ? c.y : y + 4;
      const x2 = horiz ? x + w - 4 : c.x;
      const y2 = horiz ? c.y : y + h - 4;
      return `<g>
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#62f2ff" stroke-width="9" stroke-opacity="0.28" />
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#9ffaff" stroke-width="3.5" />
        <circle cx="${x1}" cy="${y1}" r="6" fill="#0d2633" stroke="#62f2ff" stroke-width="2" />
        <circle cx="${x2}" cy="${y2}" r="6" fill="#0d2633" stroke="#62f2ff" stroke-width="2" />
      </g>`;
    }
    case 'barrel': {
      const r = Math.max(10, c.width * 0.4);
      return `<g>
        <circle cx="${c.x}" cy="${c.y}" r="${Math.round(r * 1.9)}" fill="#ff5533" fill-opacity="0.16" />
        <circle cx="${c.x}" cy="${c.y}" r="${Math.round(r)}" fill="#e64a2e" stroke="#ffd2a6" stroke-width="2.2" />
        <circle cx="${c.x}" cy="${c.y}" r="${Math.round(r * 0.4)}" fill="#fff0c4" />
      </g>`;
    }
  }
}

function sectorConePath(x: number, y: number, angle: number, spread: number, dist: number): string {
  const a1 = angle - spread / 2;
  const a2 = angle + spread / 2;
  const x1 = Math.round(x + Math.cos(a1) * dist);
  const y1 = Math.round(y + Math.sin(a1) * dist);
  const x2 = Math.round(x + Math.cos(a2) * dist);
  const y2 = Math.round(y + Math.sin(a2) * dist);
  const large = spread > Math.PI ? 1 : 0;
  return `M${x},${y} L${x1},${y1} A${dist},${dist} 0 ${large} 1 ${x2},${y2} Z`;
}

export function renderMapPreviewSvg(map: BattlefieldConfig, era: EraId): string {
  const { width, height } = map;
  const p = PALETTES[era];
  const parts: string[] = [];

  parts.push(`<defs>
    <radialGradient id="mp-bg" cx="50%" cy="45%" r="70%">
      <stop offset="0%" stop-color="${p.bgInner}" />
      <stop offset="100%" stop-color="${p.bg}" />
    </radialGradient>
    <pattern id="mp-pat-water" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2="0" y2="16" stroke="#62c4de" stroke-width="1.5" stroke-opacity="0.22" />
    </pattern>
    <pattern id="mp-pat-indoor" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M24 0 L0 0 0 24" fill="none" stroke="#859e83" stroke-width="1" stroke-opacity="0.14" />
    </pattern>
  </defs>`);

  // Base tactical surface
  parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="url(#mp-bg)" />`);

  // Organic faint topographic contour curves
  const rng = mulberry32(width * 7 + height * 13);
  for (let i = 0; i < 4; i += 1) {
    const cy = Math.round((height / 5) * (i + 1) + (rng() - 0.5) * 40);
    const c1 = Math.round(cy + (rng() - 0.5) * 90);
    const c2 = Math.round(cy + (rng() - 0.5) * 90);
    parts.push(
      `<path d="M0,${cy} C${Math.round(width * 0.3)},${c1} ${Math.round(width * 0.7)},${c2} ${width},${cy}" fill="none" stroke="${p.contour}" stroke-width="2" opacity="0.55" />`,
    );
  }

  // Dual-level coordinate grid + sector labels (A..F, 1..4)
  const majorCols = 5;
  const majorRows = 4;
  const colW = width / majorCols;
  const rowH = height / majorRows;
  for (let cx = colW / 2; cx < width; cx += colW / 2) {
    parts.push(
      `<line x1="${Math.round(cx)}" y1="0" x2="${Math.round(cx)}" y2="${height}" stroke="${p.gridMinor}" stroke-width="1" opacity="0.5" />`,
    );
  }
  for (let cy = rowH / 2; cy < height; cy += rowH / 2) {
    parts.push(
      `<line x1="0" y1="${Math.round(cy)}" x2="${width}" y2="${Math.round(cy)}" stroke="${p.gridMinor}" stroke-width="1" opacity="0.5" />`,
    );
  }
  for (let i = 1; i < majorCols; i += 1) {
    parts.push(
      `<line x1="${Math.round(i * colW)}" y1="0" x2="${Math.round(i * colW)}" y2="${height}" stroke="${p.gridMajor}" stroke-width="1.8" opacity="0.65" />`,
    );
  }
  for (let j = 1; j < majorRows; j += 1) {
    parts.push(
      `<line x1="0" y1="${Math.round(j * rowH)}" x2="${width}" y2="${Math.round(j * rowH)}" stroke="${p.gridMajor}" stroke-width="1.8" opacity="0.65" />`,
    );
  }
  const letters = 'ABCDEF';
  for (let i = 0; i < majorCols; i += 1) {
    parts.push(
      `<text x="${Math.round(i * colW + 10)}" y="22" fill="${p.label}" font-size="18" font-weight="800" opacity="0.72">${letters[i]}</text>`,
    );
  }
  for (let j = 1; j < majorRows; j += 1) {
    parts.push(
      `<text x="10" y="${Math.round(j * rowH + 22)}" fill="${p.label}" font-size="18" font-weight="800" opacity="0.72">${j + 1}</text>`,
    );
  }

  // Terrain zones
  for (const z of map.zones ?? []) {
    parts.push(renderZone(z));
  }

  // Covers
  for (const c of map.covers) {
    parts.push(renderCover(c));
  }

  // Enemy turret sweep arcs (under actors)
  for (const t of map.enemyTurrets ?? []) {
    const isMg42 = t.kind === 'mg42_nest';
    const arcColor = isMg42 ? '#ffb84d' : '#ff4d3d';
    const strokeColor = isMg42 ? '#ffc864' : '#ff5c4d';
    parts.push(
      `<path d="${sectorConePath(t.x, t.y, t.baseAngle, t.sweepRad * 2, Math.min(isMg42 ? 260 : 220, t.range * 0.72))}" fill="${arcColor}" fill-opacity="${isMg42 ? '0.16' : '0.14'}" stroke="${strokeColor}" stroke-width="1.8" stroke-dasharray="6 6" stroke-opacity="0.65" />`,
    );
  }

  // Enemy sight wedges (wave 0)
  for (const e of map.waves[0] ?? []) {
    if (e.facing === undefined) continue;
    parts.push(
      `<path d="${sectorConePath(e.x, e.y, e.facing, 0.78, 72)}" fill="${e.hvt ? '#ffd24d' : '#ff5c4d'}" fill-opacity="0.13" />`,
    );
  }

  // Objectives (double-ring stenciled markers)
  if (map.captureZone) {
    const cz = map.captureZone;
    parts.push(
      `<circle cx="${cz.x}" cy="${cz.y}" r="${cz.radius}" fill="#62f2ff" fill-opacity="0.12" stroke="#62f2ff" stroke-width="3.5" stroke-dasharray="14 8" />`,
      `<circle cx="${cz.x}" cy="${cz.y}" r="${Math.round(cz.radius * 0.7)}" fill="none" stroke="#62f2ff" stroke-width="1.6" stroke-opacity="0.55" />`,
      `<text x="${cz.x}" y="${cz.y + 8}" text-anchor="middle" fill="#c4fbff" font-size="24" font-weight="900">OBJ</text>`,
    );
  }
  if (map.extractionZone) {
    const ez = map.extractionZone;
    parts.push(
      `<circle cx="${ez.x}" cy="${ez.y}" r="${ez.radius}" fill="#5cff9a" fill-opacity="0.12" stroke="#5cff9a" stroke-width="3.5" stroke-dasharray="12 7" />`,
      `<circle cx="${ez.x}" cy="${ez.y}" r="${Math.round(ez.radius * 0.68)}" fill="none" stroke="#5cff9a" stroke-width="1.6" stroke-opacity="0.55" />`,
      `<text x="${ez.x}" y="${ez.y + 8}" text-anchor="middle" fill="#adffd0" font-size="21" font-weight="900">EXFIL</text>`,
    );
  }
  if (map.dominationPoints) {
    for (const pt of map.dominationPoints) {
      parts.push(
        `<circle cx="${pt.x}" cy="${pt.y}" r="${pt.radius}" fill="#f0c96e" fill-opacity="0.12" stroke="#f0c96e" stroke-width="3.5" />`,
        `<circle cx="${pt.x}" cy="${pt.y}" r="${Math.round(pt.radius * 0.72)}" fill="none" stroke="#f0c96e" stroke-width="1.5" stroke-dasharray="8 6" stroke-opacity="0.6" />`,
        `<text x="${pt.x}" y="${pt.y + 10}" text-anchor="middle" fill="#fff0b8" font-size="28" font-weight="900">${pt.label}</text>`,
      );
    }
  }
  if (map.hq) {
    const hq = map.hq;
    const hx = Math.round(hq.x - hq.width / 2);
    const hy = Math.round(hq.y - hq.height / 2);
    if (hq.height > hq.width * 2) {
      parts.push(
        `<rect x="${hx - 4}" y="${hy}" width="${hq.width + 8}" height="${hq.height}" fill="#e8be63" fill-opacity="0.14" />`,
        `<rect x="${hx}" y="${hy}" width="${hq.width}" height="${hq.height}" fill="#b3935c" fill-opacity="0.72" stroke="#fff0b8" stroke-width="2.5" />`,
        `<line x1="${hx + hq.width + 5}" y1="${hy + 6}" x2="${hx + hq.width + 5}" y2="${hy + hq.height - 6}" stroke="#d9d2be" stroke-width="2.5" stroke-dasharray="6 8" stroke-opacity="0.75" />`,
        `<text x="${hq.x}" y="${Math.max(24, hy + 26)}" text-anchor="middle" fill="#fff6dc" font-size="16" font-weight="900">LINE</text>`,
      );
    } else {
      parts.push(
        `<rect x="${hx - 8}" y="${hy - 8}" width="${hq.width + 16}" height="${hq.height + 16}" fill="#e8be63" fill-opacity="0.12" stroke="#f5d27a" stroke-width="2" stroke-dasharray="8 5" />`,
        `<rect x="${hx}" y="${hy}" width="${hq.width}" height="${hq.height}" fill="#e8be63" fill-opacity="0.32" stroke="#fff0b8" stroke-width="3" />`,
        `<text x="${hq.x}" y="${hq.y + 9}" text-anchor="middle" fill="#fff6dc" font-size="24" font-weight="900">HQ</text>`,
      );
    }
  }

  // Enemy turrets hubs
  for (const t of map.enemyTurrets ?? []) {
    if (t.kind === 'mg42_nest') {
      const bx = Math.round(t.x + Math.cos(t.baseAngle) * 22);
      const by = Math.round(t.y + Math.sin(t.baseAngle) * 22);
      parts.push(
        `<rect x="${t.x - 18}" y="${t.y - 16}" width="36" height="32" rx="6" fill="#585750" stroke="#ffb84d" stroke-width="2.6" />`,
        `<line x1="${t.x}" y1="${t.y}" x2="${bx}" y2="${by}" stroke="#1f2224" stroke-width="5" />`,
        `<circle cx="${t.x}" cy="${t.y}" r="5.5" fill="#ffd27a" />`,
      );
      continue;
    }
    parts.push(
      `<rect x="${t.x - 14}" y="${t.y - 14}" width="28" height="28" rx="4" fill="#2b0f0c" stroke="#ff5c4d" stroke-width="3" />`,
      `<circle cx="${t.x}" cy="${t.y}" r="6" fill="#ff968a" />`,
    );
  }

  // Wave 0 enemies (sharp NATO-style diamonds & HVT lock reticles)
  for (const e of map.waves[0] ?? []) {
    if (e.hvt) {
      parts.push(
        `<g>
          <circle cx="${e.x}" cy="${e.y}" r="24" fill="#ffd24d" fill-opacity="0.14" stroke="#ffd24d" stroke-width="2" stroke-dasharray="7 5" />
          <polygon points="${e.x},${e.y - 16} ${e.x + 15},${e.y} ${e.x},${e.y + 16} ${e.x - 15},${e.y}" fill="#ffd24d" stroke="#241905" stroke-width="2.5" />
          <circle cx="${e.x}" cy="${e.y}" r="4.5" fill="#241905" />
        </g>`,
      );
    } else {
      parts.push(
        `<polygon points="${e.x},${e.y - 12} ${e.x + 12},${e.y} ${e.x},${e.y + 12} ${e.x - 12},${e.y}" fill="#ff5445" stroke="#240806" stroke-width="2.4" />`,
      );
    }
  }

  // Allies (green chevron icons)
  for (const a of map.allies) {
    parts.push(
      `<polygon points="${a.x + 13},${a.y} ${a.x - 9},${a.y - 10} ${a.x - 4},${a.y} ${a.x - 9},${a.y + 10}" fill="#72df96" stroke="#091f10" stroke-width="2.2" />`,
    );
  }

  // Player spawn beacon
  const ps = map.playerSpawn;
  parts.push(
    `<g>
      <circle cx="${ps.x}" cy="${ps.y}" r="34" fill="${p.accent}" fill-opacity="0.12" stroke="${p.accent}" stroke-width="2" stroke-dasharray="10 6" />
      <circle cx="${ps.x}" cy="${ps.y}" r="21" fill="none" stroke="${p.accent}" stroke-width="2.5" />
      <polygon points="${ps.x},${ps.y - 13} ${ps.x + 13},${ps.y} ${ps.x},${ps.y + 13} ${ps.x - 13},${ps.y}" fill="#fff4d1" stroke="#181308" stroke-width="2.5" />
      <text x="${ps.x}" y="${ps.y + 50}" text-anchor="middle" fill="#fff0b8" font-size="16" font-weight="900">START</text>
    </g>`,
  );

  // North compass arrow (top-right) & scale stamp (bottom-right)
  parts.push(
    `<g transform="translate(${width - 42}, 42)">
      <circle cx="0" cy="0" r="22" fill="#050805" fill-opacity="0.72" stroke="${p.gridMajor}" stroke-width="2" />
      <polygon points="0,-16 7,4 0,-1 -7,4" fill="${p.accent}" />
      <text x="0" y="16" text-anchor="middle" fill="${p.label}" font-size="12" font-weight="900">N</text>
    </g>`,
    `<text x="${width - 14}" y="${height - 14}" text-anchor="end" fill="${p.label}" font-size="16" font-weight="800" opacity="0.72">${width}x${height}m</text>`,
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
