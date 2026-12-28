import type Phaser from 'phaser';
import type { DominationState } from '../../core/modes/mode-engine';
import type { BattlefieldConfig } from '../../domain/maps';
import type { EraId } from '../../domain/types';
import type { CoverRecord, EnemyTurretActor, TurretActor, UnitActor } from '../types';

export type MinimapCorner = 'tr' | 'br' | 'bl' | 'hidden';

const MINIMAP_WIDTH = 182;
const MINIMAP_MARGIN = 12;
const MINIMAP_TOP = 54;
const AVOID_PAD = 46;
const RETURN_PAD = 60;

export type MinimapPlacementInput = {
  viewportWidth: number;
  viewportHeight: number;
  mw: number;
  mh: number;
  playerScreenX: number;
  playerScreenY: number;
  currentCorner: MinimapCorner;
};

function overlapsRect(
  px: number,
  py: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  pad: number,
): boolean {
  return px >= rx - pad && px <= rx + rw + pad && py >= ry - pad && py <= ry + rh + pad;
}

export function resolveMinimapPlacement(input: MinimapPlacementInput): {
  corner: MinimapCorner;
  x: number;
  y: number;
} {
  const { viewportWidth, viewportHeight, mw, mh, playerScreenX: px, playerScreenY: py } = input;
  const tr = { corner: 'tr' as const, x: viewportWidth - mw - MINIMAP_MARGIN, y: MINIMAP_TOP };
  const br = {
    corner: 'br' as const,
    x: viewportWidth - mw - MINIMAP_MARGIN,
    y: Math.max(MINIMAP_TOP, viewportHeight - mh - 96),
  };
  const bl = {
    corner: 'bl' as const,
    x: MINIMAP_MARGIN,
    y: Math.max(MINIMAP_TOP, viewportHeight - mh - 116),
  };

  // Use wider hysteresis margin before returning to top-right to prevent flicker.
  const trPad = input.currentCorner === 'tr' ? AVOID_PAD : RETURN_PAD;
  if (!overlapsRect(px, py, tr.x, tr.y, mw, mh, trPad)) {
    return tr;
  }
  if (!overlapsRect(px, py, br.x, br.y, mw, mh, AVOID_PAD)) {
    return br;
  }
  if (!overlapsRect(px, py, bl.x, bl.y, mw, mh, AVOID_PAD)) {
    return bl;
  }
  return { corner: 'hidden', x: tr.x, y: tr.y };
}

export type MinimapRenderInput = {
  mapConfig: BattlefieldConfig;
  coverRecords: readonly CoverRecord[];
  captureActive: boolean;
  extractionActive: boolean;
  dominationState: DominationState | null;
  turrets: readonly TurretActor[];
  enemyTurrets: readonly EnemyTurretActor[];
  units: readonly UnitActor[];
  playerUnit: UnitActor | undefined;
  viewportWidth: number;
  viewportHeight: number;
  cameraScrollX: number;
  cameraScrollY: number;
  currentCorner: MinimapCorner;
  worldView: { x: number; y: number; width: number; height: number };
  worldZoom?: number;
  era?: EraId;
  timeNowMs?: number;
};

function drawCornerBrackets(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  arm: number,
  color: number,
  alpha: number,
  thickness: number,
): void {
  g.lineStyle(thickness, color, alpha);
  g.lineBetween(x, y, x + arm, y);
  g.lineBetween(x, y, x, y + arm);
  g.lineBetween(x + w, y, x + w - arm, y);
  g.lineBetween(x + w, y, x + w, y + arm);
  g.lineBetween(x, y + h, x + arm, y + h);
  g.lineBetween(x, y + h, x, y + h - arm);
  g.lineBetween(x + w, y + h, x + w - arm, y + h);
  g.lineBetween(x + w, y + h, x + w, y + h - arm);
}

export function renderMinimap(
  g: Phaser.GameObjects.Graphics,
  input: MinimapRenderInput,
): MinimapCorner {
  g.clear();
  const { mapConfig } = input;
  if (mapConfig.fixedCamera) return 'hidden';

  const maxH = 118;
  const scale = Math.min(MINIMAP_WIDTH / mapConfig.width, maxH / mapConfig.height);
  const mw = Math.round(mapConfig.width * scale);
  const mh = Math.round(mapConfig.height * scale);

  const zoom = input.worldZoom ?? 1;
  const playerScreenX = input.playerUnit
    ? (input.playerUnit.zone.x - input.cameraScrollX) * zoom
    : -9999;
  const playerScreenY = input.playerUnit
    ? (input.playerUnit.zone.y - input.cameraScrollY) * zoom
    : -9999;

  const placement = resolveMinimapPlacement({
    viewportWidth: input.viewportWidth,
    viewportHeight: input.viewportHeight,
    mw,
    mh,
    playerScreenX,
    playerScreenY,
    currentCorner: input.currentCorner,
  });

  if (placement.corner === 'hidden') return 'hidden';

  const mx = placement.x;
  const my = placement.y;
  const sx = scale;
  const sy = scale;
  const era = input.era ?? 'ww2';
  const timeMs = input.timeNowMs ?? 0;

  const bgCol = era === 'future' ? 0x050d15 : era === 'modern' ? 0x070c12 : 0x080c07;
  const gridCol = era === 'future' ? 0x1a4b66 : era === 'modern' ? 0x24384c : 0x2c3a25;
  const accentCol = era === 'future' ? 0x62f2ff : 0xf0c96e;

  // Outer drop shadow & tactical bezel
  g.fillStyle(0x000000, 0.55);
  g.fillRect(mx - 2, my - 2, mw + 4, mh + 4);
  g.fillStyle(bgCol, 0.88);
  g.fillRect(mx, my, mw, mh);

  // Subtle sector grid (4x3)
  g.lineStyle(1, gridCol, 0.52);
  for (let i = 1; i < 4; i += 1) {
    const gx = mx + (mw * i) / 4;
    g.lineBetween(gx, my, gx, my + mh);
  }
  for (let j = 1; j < 3; j += 1) {
    const gy = my + (mh * j) / 3;
    g.lineBetween(mx, gy, mx + mw, gy);
  }

  // Slow subtle radar sweep bar across the minimap
  const sweepRatio = (timeMs * 0.00028) % 1;
  const sweepX = mx + sweepRatio * mw;
  g.fillStyle(accentCol, 0.07);
  g.fillRect(Math.max(mx, sweepX - 18), my, Math.min(18, sweepX - mx), mh);
  g.lineStyle(1, accentCol, 0.28);
  g.lineBetween(sweepX, my, sweepX, my + mh);

  // Terrain zones
  for (const z of mapConfig.zones ?? []) {
    const zx = mx + (z.x - z.width / 2) * sx;
    const zy = my + (z.y - z.height / 2) * sy;
    const zw = Math.max(2, z.width * sx);
    const zh = Math.max(2, z.height * sy);
    if (z.kind === 'water' || z.kind === 'coolant') {
      g.fillStyle(z.kind === 'coolant' ? 0x166480 : 0x163d52, 0.88);
      g.fillRect(zx, zy, zw, zh);
      g.lineStyle(1, z.kind === 'coolant' ? 0x62f2ff : 0x5ba8bf, 0.45);
      g.strokeRect(zx, zy, zw, zh);
    } else if (z.kind === 'road_h' || z.kind === 'road_v' || z.kind === 'subway_track') {
      g.fillStyle(z.kind === 'subway_track' ? 0x18212b : 0x2c3028, 0.65);
      g.fillRect(zx, zy, zw, zh);
    } else if (z.kind === 'indoor' || z.kind === 'ship_deck') {
      g.fillStyle(0x1f2822, 0.55);
      g.fillRect(zx, zy, zw, zh);
      g.lineStyle(1, 0x4f6152, 0.42);
      g.strokeRect(zx, zy, zw, zh);
    } else if (z.kind === 'trench') {
      g.fillStyle(0x261f16, 0.72);
      g.fillRect(zx, zy, zw, zh);
    }
  }

  // Cover footprints with shadow & stronger material separation
  const pulse = 0.5 + 0.5 * Math.sin(timeMs * 0.008);
  for (const record of input.coverRecords) {
    const c = record.entity;
    if (c.destroyed || c.kind === 'water_block') continue;
    const cx = mx + c.x * sx;
    const cy = my + c.y * sy;
    if (c.kind === 'barrel') {
      g.fillStyle(0xff5533, 0.25 + pulse * 0.2);
      g.fillCircle(cx, cy, 4);
      g.fillStyle(0xff6b4a, 0.98);
      g.fillCircle(cx, cy, 2.2);
    } else {
      const cw = Math.max(2.5, c.width * sx);
      const ch = Math.max(2.5, c.height * sy);
      const rx = cx - cw / 2;
      const ry = cy - ch / 2;
      g.fillStyle(0x000000, 0.45);
      g.fillRect(rx + 1, ry + 1, cw, ch);
      const fill =
        c.kind === 'energy_barrier' || c.kind === 'reactor'
          ? 0x4be0f5
          : c.kind === 'wall' || c.kind === 'wreck'
            ? 0x7c8780
            : c.kind === 'car'
              ? 0x627385
              : 0xb39b66;
      g.fillStyle(fill, c.kind === 'wall' ? 0.9 : 0.78);
      g.fillRect(rx, ry, cw, ch);
    }
  }

  // Objectives
  if (mapConfig.captureZone) {
    const cz = mapConfig.captureZone;
    const r = Math.max(5, cz.radius * sx);
    g.fillStyle(0x62f2ff, input.captureActive ? 0.22 : 0.1);
    g.fillCircle(mx + cz.x * sx, my + cz.y * sy, r);
    g.lineStyle(1.5, input.captureActive ? 0x62f2ff : 0x7ea3ac, 0.95);
    g.strokeCircle(mx + cz.x * sx, my + cz.y * sy, r);
  }
  if (mapConfig.extractionZone) {
    const ez = mapConfig.extractionZone;
    const r = Math.max(5, ez.radius * sx);
    g.fillStyle(0x5cff9a, input.extractionActive ? 0.36 + pulse * 0.2 : 0.16);
    g.fillCircle(mx + ez.x * sx, my + ez.y * sy, r);
    g.lineStyle(input.extractionActive ? 2 : 1.2, 0x5cff9a, input.extractionActive ? 1 : 0.65);
    g.strokeCircle(mx + ez.x * sx, my + ez.y * sy, r);
  }
  if (input.dominationState) {
    for (const pt of input.dominationState.points) {
      const col = pt.owner === 'ally' ? 0x72df96 : pt.owner === 'enemy' ? 0xff6255 : 0xd9e0de;
      g.fillStyle(col, 0.16);
      g.fillCircle(mx + pt.x * sx, my + pt.y * sy, Math.max(4.5, pt.radius * sx));
      g.lineStyle(1.6, col, 0.95);
      g.strokeCircle(mx + pt.x * sx, my + pt.y * sy, Math.max(4.5, pt.radius * sx));
    }
  }
  if (mapConfig.hq) {
    const hq = mapConfig.hq;
    const hw = Math.max(5, hq.width * sx);
    const hh = Math.max(7, hq.height * sy);
    g.fillStyle(0xf0c96e, 0.95);
    g.fillRect(mx + hq.x * sx - hw / 2, my + hq.y * sy - hh / 2, hw, hh);
  }

  // Allied turrets & enemy sweeping turrets with sightline ray
  for (const t of input.turrets) {
    g.fillStyle(0x62f2ff, 1);
    g.fillCircle(mx + t.x * sx, my + t.y * sy, 2.8);
  }
  for (const et of input.enemyTurrets) {
    if (!et.alive) continue;
    const tx = mx + et.x * sx;
    const ty = my + et.y * sy;
    const rayLen = Math.min(26, et.range * sx * 0.6);
    g.lineStyle(1, et.locked ? 0xff3b2f : 0xff705c, et.locked ? 0.95 : 0.45);
    g.lineBetween(tx, ty, tx + Math.cos(et.angle) * rayLen, ty + Math.sin(et.angle) * rayLen);
    g.fillStyle(0xff4a3a, 1);
    g.fillRect(tx - 2.6, ty - 2.6, 5.2, 5.2);
  }

  // Units (alert-aware enemies, gold HVT lock diamonds, directional player chevron)
  for (const u of input.units) {
    if (!u.alive || u.isPlayer) continue;
    const ux = mx + u.zone.x * sx;
    const uy = my + u.zone.y * sy;
    if (u.hvt) {
      g.lineStyle(1, 0xffd24d, 0.65);
      g.strokeCircle(ux, uy, 5.2);
      g.fillStyle(0xffd24d, 1);
      g.fillTriangle(ux, uy - 3.6, ux + 3.6, uy, ux, uy + 3.6);
      g.fillTriangle(ux, uy - 3.6, ux - 3.6, uy, ux, uy + 3.6);
    } else if (u.team === 'ally') {
      g.fillStyle(0x72df96, 0.95);
      g.fillCircle(ux, uy, 2.4);
    } else {
      const col =
        u.awareness.state === 'alert'
          ? 0xff3b2f
          : u.awareness.state === 'suspicious'
            ? 0xffb347
            : 0xd96157;
      g.fillStyle(col, u.awareness.state === 'alert' ? 1 : 0.85);
      g.fillTriangle(ux, uy - 2.8, ux + 2.8, uy, ux, uy + 2.8);
      g.fillTriangle(ux, uy - 2.8, ux - 2.8, uy, ux, uy + 2.8);
    }
  }

  // Camera worldView corner-bracket frame
  const view = input.worldView;
  const vx = Math.max(mx, mx + view.x * sx);
  const vy = Math.max(my, my + view.y * sy);
  const vw = Math.min(mw - (vx - mx), view.width * sx);
  const vh = Math.min(mh - (vy - my), view.height * sy);
  drawCornerBrackets(g, vx, vy, vw, vh, Math.min(8, vw * 0.25, vh * 0.25), 0xffffff, 0.58, 1.2);

  // Player directional chevron + short aim wedge (drawn last so always readable)
  if (input.playerUnit?.alive) {
    const p = input.playerUnit;
    const px = mx + p.zone.x * sx;
    const py = my + p.zone.y * sy;
    const a = p.facing;
    g.fillStyle(accentCol, 0.22);
    g.fillTriangle(
      px,
      py,
      px + Math.cos(a - 0.38) * 16,
      py + Math.sin(a - 0.38) * 16,
      px + Math.cos(a + 0.38) * 16,
      py + Math.sin(a + 0.38) * 16,
    );
    g.fillStyle(0xfff4d1, 1);
    g.fillTriangle(
      px + Math.cos(a) * 5.2,
      py + Math.sin(a) * 5.2,
      px + Math.cos(a + 2.45) * 4.4,
      py + Math.sin(a + 2.45) * 4.4,
      px + Math.cos(a - 2.45) * 4.4,
      py + Math.sin(a - 2.45) * 4.4,
    );
  }

  // Double outer bezel + crisp corner L-brackets
  g.lineStyle(1, gridCol, 0.95);
  g.strokeRect(mx, my, mw, mh);
  drawCornerBrackets(g, mx - 1, my - 1, mw + 2, mh + 2, 10, accentCol, 0.92, 1.8);

  return placement.corner;
}
