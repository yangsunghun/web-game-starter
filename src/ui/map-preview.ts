import type { StageSpec } from '../core/campaign/progression';
import { COVER_STATS } from '../core/cover/cover-system';
import {
  PROP_SPRITE_URLS,
  UNIT_SPRITE_URLS,
  type PropSpriteKey,
  type UnitSpriteKey,
} from '../domain/art-assets';
import type { BattlefieldConfig } from '../domain/maps';
import type { CoverKind, EraId, UnitRole } from '../domain/types';
import { drawCoverToContext } from '../game/renderers/cover-textures';
import { createGroundCanvas, paintBattlefieldMarkings } from '../game/renderers/ground-textures';
import { getUnitDisplaySize, resolveUnitSpriteKey } from '../game/renderers/soldier-textures';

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
  infected: '감염체',
  infected_runner: '질주 감염체',
  infected_bloater: '거구 감염체',
  infected_boss: '감염 폭군',
};

const imageCache = new Map<string, HTMLImageElement>();
let imageLoadPromise: Promise<void> | null = null;
let previewToken = 0;

function loadImage(url: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(url);
  if (cached?.complete && cached.naturalWidth > 0) return Promise.resolve(cached);

  return new Promise((resolve, reject) => {
    const img = cached ?? new Image();
    imageCache.set(url, img);
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`미리보기 이미지를 불러오지 못했습니다: ${url}`));
    if (!cached) img.src = url;
  });
}

function ensurePreviewImages(): Promise<void> {
  if (!imageLoadPromise) {
    const urls = [...Object.values(UNIT_SPRITE_URLS), ...Object.values(PROP_SPRITE_URLS)];
    imageLoadPromise = Promise.all(urls.map((url) => loadImage(url).catch(() => null))).then(
      () => undefined,
    );
  }
  return imageLoadPromise;
}

function getLoadedImage(url: string): HTMLImageElement | null {
  const img = imageCache.get(url);
  return img?.complete && img.naturalWidth > 0 ? img : null;
}

function getPropImages(): Map<string, CanvasImageSource> {
  const images = new Map<string, CanvasImageSource>();
  for (const [key, url] of Object.entries(PROP_SPRITE_URLS) as [PropSpriteKey, string][]) {
    const img = getLoadedImage(url);
    if (img) images.set(`prop-${key}`, img);
  }
  return images;
}

function resolvePreviewCoverKind(kind: CoverKind, era: EraId): CoverKind {
  return era === 'future' && kind === 'sandbag' ? 'energy_barrier' : kind;
}

function drawUnitSprite(
  ctx: CanvasRenderingContext2D,
  era: EraId,
  team: 'ally' | 'enemy',
  role: UnitRole,
  x: number,
  y: number,
  facing: number,
  isPlayer: boolean,
): void {
  const spriteKey = resolveUnitSpriteKey(era, team, role);
  const img = getLoadedImage(UNIT_SPRITE_URLS[spriteKey as UnitSpriteKey]);
  const size = getUnitDisplaySize(role, isPlayer) * 1.08;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(facing);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(2, 4, size * 0.34, size * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  if (img) {
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
  }
  ctx.restore();
}

function drawSoftMarker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  label?: string,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.82;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  if (label) {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = color;
    ctx.font = '700 13px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y);
  }
  ctx.restore();
}

function paintPreview(canvas: HTMLCanvasElement, map: BattlefieldConfig, era: EraId): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.max(1, Math.round(map.width * dpr));
  canvas.height = Math.max(1, Math.round(map.height * dpr));
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const propImages = getPropImages();
  paintBattlefieldMarkings(ctx, map, era, createGroundCanvas(era), 1, undefined, propImages);

  map.covers.forEach((cover, index) => {
    if (cover.kind === 'water_block') return;
    const kind = resolvePreviewCoverKind(cover.kind, era);
    const baked =
      !COVER_STATS[kind].destructible || (map.mode === 'defense' && cover.kind === 'sandbag');
    if (baked) return;
    drawCoverToContext(
      ctx,
      kind,
      era,
      cover.x - cover.width / 2,
      cover.y - cover.height / 2,
      cover.width,
      cover.height,
      (index % 3) + 1,
      undefined,
      propImages,
    );
  });

  if (map.hq) {
    const hq = map.hq;
    drawCoverToContext(
      ctx,
      'sandbag',
      era,
      hq.x - hq.width / 2,
      hq.y - hq.height / 2,
      hq.width,
      hq.height,
      2,
      undefined,
      propImages,
    );
  }

  for (const turret of map.enemyTurrets ?? []) {
    ctx.save();
    ctx.translate(turret.x, turret.y);
    ctx.rotate(turret.baseAngle);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(-12, -8, 26, 18);
    ctx.fillStyle = turret.kind === 'mg42_nest' ? '#5c584c' : '#2a2420';
    ctx.fillRect(-14, -10, 24, 18);
    ctx.fillStyle = '#1c1c1a';
    ctx.fillRect(6, -2.5, 18, 5);
    ctx.restore();
  }

  for (const enemy of map.waves[0] ?? []) {
    drawUnitSprite(ctx, era, 'enemy', enemy.role, enemy.x, enemy.y, enemy.facing ?? Math.PI, false);
    if (enemy.hvt) {
      drawSoftMarker(ctx, enemy.x, enemy.y, 22, 'rgba(255, 210, 77, 0.95)');
    }
  }
  for (const ally of map.allies) {
    drawUnitSprite(ctx, era, 'ally', ally.role, ally.x, ally.y, ally.facing ?? 0, false);
  }
  drawUnitSprite(ctx, era, 'ally', 'rifleman', map.playerSpawn.x, map.playerSpawn.y, 0, true);
  drawSoftMarker(ctx, map.playerSpawn.x, map.playerSpawn.y, 26, 'rgba(240, 201, 110, 0.9)');

  if (map.extractionZone) {
    drawSoftMarker(
      ctx,
      map.extractionZone.x,
      map.extractionZone.y,
      map.extractionZone.radius,
      'rgba(92, 255, 154, 0.9)',
      'EXFIL',
    );
  }
  if (map.captureZone) {
    drawSoftMarker(
      ctx,
      map.captureZone.x,
      map.captureZone.y,
      map.captureZone.radius,
      'rgba(98, 242, 255, 0.9)',
      'OBJ',
    );
  }
  if (map.dominationPoints) {
    for (const point of map.dominationPoints) {
      drawSoftMarker(ctx, point.x, point.y, point.radius, 'rgba(240, 201, 110, 0.9)', point.label);
    }
  }
}

export function renderMapPreview(container: HTMLElement, map: BattlefieldConfig, era: EraId): void {
  const canvas = document.createElement('canvas');
  canvas.className = 'map-preview-canvas';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', '작전 지도 미리보기');
  const token = ++previewToken;
  try {
    paintPreview(canvas, map, era);
    container.replaceChildren(canvas);
  } catch {
    container.replaceChildren();
    return;
  }

  void ensurePreviewImages().then(() => {
    if (token !== previewToken) return;
    try {
      paintPreview(canvas, map, era);
    } catch {
      // Keep the last successful preview frame if sprite reload fails.
    }
  });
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
  } else if (stage.mode === 'survival') {
    sentences.push('자동 사격으로 몰려오는 감염 무리를 막고, 경험치로 강화하며 5분을 버티십시오.');
  } else if (stage.mode === 'domination') {
    sentences.push('A, B, C 3개 거점을 장악해 300점을 먼저 확보하십시오.');
  } else {
    sentences.push('적 방어선을 돌파하고 목표 거점을 점령하십시오.');
  }

  const allEnemies = map.waves.flat();
  if (stage.mode === 'stealth') {
    const hvtCount = allEnemies.filter((e) => e.hvt).length;
    sentences.push(`배치 병력 ${allEnemies.length}명(핵심 표적 ${hvtCount}명).`);
  } else if (stage.mode === 'survival') {
    sentences.push('감염체는 시간이 지날수록 더 빠르고 많이 몰려옵니다.');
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
