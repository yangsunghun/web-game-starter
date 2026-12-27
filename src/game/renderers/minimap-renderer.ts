import type Phaser from 'phaser';
import type { DominationState } from '../../core/modes/mode-engine';
import type { BattlefieldConfig } from '../../domain/maps';
import type { CoverRecord, EnemyTurretActor, TurretActor, UnitActor } from '../types';

export type MinimapCorner = 'tr' | 'br' | 'bl' | 'hidden';

const MINIMAP_WIDTH = 168;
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
};

export function renderMinimap(
  g: Phaser.GameObjects.Graphics,
  input: MinimapRenderInput,
): MinimapCorner {
  g.clear();
  const { mapConfig } = input;
  if (mapConfig.fixedCamera) return 'hidden';

  const maxH = 112;
  const scale = Math.min(MINIMAP_WIDTH / mapConfig.width, maxH / mapConfig.height);
  const mw = Math.round(mapConfig.width * scale);
  const mh = Math.round(mapConfig.height * scale);

  const playerScreenX = input.playerUnit ? input.playerUnit.zone.x - input.cameraScrollX : -9999;
  const playerScreenY = input.playerUnit ? input.playerUnit.zone.y - input.cameraScrollY : -9999;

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

  g.fillStyle(0x0c110b, 0.78);
  g.fillRoundedRect(mx, my, mw, mh, 6);
  g.lineStyle(1.5, 0x4b5741, 0.95);
  g.strokeRoundedRect(mx, my, mw, mh, 6);

  for (const z of mapConfig.zones ?? []) {
    if (z.kind !== 'water' && z.kind !== 'coolant') continue;
    g.fillStyle(z.kind === 'coolant' ? 0x1b6d8a : 0x1b4254, 0.82);
    g.fillRect(
      mx + (z.x - z.width / 2) * sx,
      my + (z.y - z.height / 2) * sy,
      Math.max(2, z.width * sx),
      Math.max(2, z.height * sy),
    );
  }

  for (const record of input.coverRecords) {
    const c = record.entity;
    if (c.destroyed || c.kind === 'water_block') continue;
    if (c.kind === 'barrel') {
      g.fillStyle(0xff6b4a, 0.9);
      g.fillCircle(mx + c.x * sx, my + c.y * sy, 2.2);
    } else {
      g.fillStyle(
        c.kind === 'energy_barrier' || c.kind === 'reactor'
          ? 0x62f2ff
          : c.kind === 'wall' || c.kind === 'wreck'
            ? 0x868c8f
            : 0x9b8a62,
        0.7,
      );
      g.fillRect(
        mx + (c.x - c.width / 2) * sx,
        my + (c.y - c.height / 2) * sy,
        Math.max(2, c.width * sx),
        Math.max(2, c.height * sy),
      );
    }
  }

  if (mapConfig.captureZone) {
    const cz = mapConfig.captureZone;
    g.lineStyle(1.5, input.captureActive ? 0x62f2ff : 0x7ea3ac, 0.9);
    g.strokeCircle(mx + cz.x * sx, my + cz.y * sy, cz.radius * sx);
  }
  if (mapConfig.extractionZone) {
    const ez = mapConfig.extractionZone;
    g.fillStyle(0x5cff9a, input.extractionActive ? 0.55 : 0.22);
    g.fillCircle(mx + ez.x * sx, my + ez.y * sy, Math.max(3.5, ez.radius * sx));
    g.lineStyle(input.extractionActive ? 2.2 : 1.2, 0x5cff9a, input.extractionActive ? 1 : 0.55);
    g.strokeCircle(mx + ez.x * sx, my + ez.y * sy, Math.max(4, ez.radius * sx));
  }
  if (input.dominationState) {
    for (const pt of input.dominationState.points) {
      const col = pt.owner === 'ally' ? 0x72df96 : pt.owner === 'enemy' ? 0xff6255 : 0xd9e0de;
      g.lineStyle(1.8, col, 0.95);
      g.strokeCircle(mx + pt.x * sx, my + pt.y * sy, Math.max(4, pt.radius * sx));
    }
  }
  if (mapConfig.hq) {
    const hq = mapConfig.hq;
    g.fillStyle(0xf0c96e, 0.95);
    g.fillRect(
      mx + (hq.x - hq.width / 2) * sx,
      my + (hq.y - hq.height / 2) * sy,
      Math.max(4, hq.width * sx),
      Math.max(6, hq.height * sy),
    );
  }

  for (const t of input.turrets) {
    g.fillStyle(0x62f2ff, 1);
    g.fillCircle(mx + t.x * sx, my + t.y * sy, 3);
  }
  for (const et of input.enemyTurrets) {
    if (!et.alive) continue;
    g.fillStyle(0xff4a3a, 1);
    g.fillRect(mx + et.x * sx - 2.5, my + et.y * sy - 2.5, 5, 5);
  }

  for (const u of input.units) {
    if (!u.alive) continue;
    if (u.isPlayer) {
      g.fillStyle(0xffdf91, 1);
      g.fillCircle(mx + u.zone.x * sx, my + u.zone.y * sy, 3.6);
    } else if (u.hvt) {
      g.fillStyle(0xffd24d, 1);
      g.fillTriangle(
        mx + u.zone.x * sx,
        my + u.zone.y * sy - 4.5,
        mx + u.zone.x * sx - 3.8,
        my + u.zone.y * sy + 3.2,
        mx + u.zone.x * sx + 3.8,
        my + u.zone.y * sy + 3.2,
      );
    } else {
      g.fillStyle(u.team === 'ally' ? 0x72df96 : 0xff5a4a, 0.95);
      g.fillCircle(mx + u.zone.x * sx, my + u.zone.y * sy, 2.5);
    }
  }

  const view = input.worldView;
  g.lineStyle(1, 0xffffff, 0.45);
  g.strokeRect(
    mx + view.x * sx,
    my + view.y * sy,
    Math.min(mw, view.width * sx),
    Math.min(mh, view.height * sy),
  );

  return placement.corner;
}
