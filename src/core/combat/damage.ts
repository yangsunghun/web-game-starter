export type CenterRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/**
 * Computes splash damage with linear falloff from maxDamage at center
 * down to 25% of maxDamage at the outer edge of radius.
 */
export function computeExplosionFalloff(
  distance: number,
  radius: number,
  maxDamage: number,
): number {
  if (radius <= 0 || maxDamage <= 0 || distance > radius) return 0;
  const clampedDist = Math.max(0, distance);
  return Math.round(maxDamage * (1 - 0.75 * (clampedDist / radius)));
}

/**
 * Advances a burn status effect timer and returns the damage accrued during dtMs.
 */
export function stepBurn(
  remainingMs: number,
  dps: number,
  dtMs: number,
): { damage: number; remainingMs: number } {
  if (remainingMs <= 0 || dps <= 0 || dtMs <= 0) {
    return { damage: 0, remainingMs: Math.max(0, remainingMs) };
  }
  const activeMs = Math.min(remainingMs, dtMs);
  return {
    damage: (dps * activeMs) / 1000,
    remainingMs: Math.max(0, remainingMs - dtMs),
  };
}

/**
 * Checks intersection between segment (x1, y1) -> (x2, y2) and a circle.
 * Returns normalized hit distance t in [0, 1] for nearest-first sorting.
 */
export function segmentCircleHit(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cx: number,
  cy: number,
  radius: number,
): { hit: boolean; t: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    const distSq = (cx - x1) * (cx - x1) + (cy - y1) * (cy - y1);
    return { hit: distSq <= radius * radius, t: 0 };
  }

  const fx = x1 - cx;
  const fy = y1 - cy;
  const a = lenSq;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - radius * radius;
  const discriminant = b * b - 4 * a * c;

  if (discriminant < 0) return { hit: false, t: 1 };

  const sqrtDisc = Math.sqrt(discriminant);
  const t1 = (-b - sqrtDisc) / (2 * a);
  const t2 = (-b + sqrtDisc) / (2 * a);

  if (t1 >= 0 && t1 <= 1) return { hit: true, t: t1 };
  if (t2 >= 0 && t2 <= 1) return { hit: true, t: 0 };
  return { hit: false, t: 1 };
}

/**
 * Checks intersection between segment (x1, y1) -> (x2, y2) and a center-based AABB.
 */
export function segmentIntersectsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  rect: CenterRect,
): boolean {
  const minX = rect.x - rect.width / 2;
  const maxX = rect.x + rect.width / 2;
  const minY = rect.y - rect.height / 2;
  const maxY = rect.y + rect.height / 2;

  const dx = x2 - x1;
  const dy = y2 - y1;

  let tMin = 0;
  let tMax = 1;

  if (dx === 0) {
    if (x1 < minX || x1 > maxX) return false;
  } else {
    const invDx = 1 / dx;
    let tx1 = (minX - x1) * invDx;
    let tx2 = (maxX - x1) * invDx;
    if (tx1 > tx2) [tx1, tx2] = [tx2, tx1];
    tMin = Math.max(tMin, tx1);
    tMax = Math.min(tMax, tx2);
    if (tMin > tMax) return false;
  }

  if (dy === 0) {
    if (y1 < minY || y1 > maxY) return false;
  } else {
    const invDy = 1 / dy;
    let ty1 = (minY - y1) * invDy;
    let ty2 = (maxY - y1) * invDy;
    if (ty1 > ty2) [ty1, ty2] = [ty2, ty1];
    tMin = Math.max(tMin, ty1);
    tMax = Math.min(tMax, ty2);
    if (tMin > tMax) return false;
  }

  return tMax >= tMin;
}

/**
 * Selects up to maxChains distinct targets hopping greedily to the nearest target within chainRange.
 */
export function findChainTargets(
  originId: number,
  originX: number,
  originY: number,
  candidates: readonly { id: number; x: number; y: number }[],
  maxChains: number,
  chainRange: number,
): { id: number; x: number; y: number }[] {
  if (maxChains <= 0 || chainRange <= 0) return [];
  const visited = new Set<number>([originId]);
  const result: { id: number; x: number; y: number }[] = [];
  let cx = originX;
  let cy = originY;

  for (let hop = 0; hop < maxChains; hop += 1) {
    let best: { id: number; x: number; y: number } | null = null;
    let bestDist = chainRange;
    for (const candidate of candidates) {
      if (visited.has(candidate.id)) continue;
      const dist = Math.hypot(candidate.x - cx, candidate.y - cy);
      if (dist <= bestDist) {
        bestDist = dist;
        best = candidate;
      }
    }
    if (!best) break;
    visited.add(best.id);
    result.push(best);
    cx = best.x;
    cy = best.y;
  }

  return result;
}

/**
 * Turns currentAngle toward (targetX, targetY) by at most maxTurnRad along the shortest arc.
 */
export function steerHomingAngle(
  currentAngle: number,
  x: number,
  y: number,
  targetX: number,
  targetY: number,
  maxTurnRad: number,
): number {
  const desired = Math.atan2(targetY - y, targetX - x);
  let diff = desired - currentAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const clamped = Math.max(-maxTurnRad, Math.min(maxTurnRad, diff));
  return currentAngle + clamped;
}
