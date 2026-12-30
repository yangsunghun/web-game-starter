const TAU = Math.PI * 2;

export const ENEMY_TURN_RATE_RAD_PER_SEC = 5.8;
export const ENEMY_FLYING_TURN_RATE_RAD_PER_SEC = 8.2;
export const ENEMY_FIRE_FACING_TOLERANCE_RAD = 0.26;

export function normalizeAngle(angle: number): number {
  let next = angle % TAU;
  if (next > Math.PI) next -= TAU;
  if (next < -Math.PI) next += TAU;
  return next;
}

export function shortestAngleDelta(from: number, to: number): number {
  return normalizeAngle(to - from);
}

export function rotateToward(current: number, target: number, maxDelta: number): number {
  const delta = shortestAngleDelta(current, target);
  const limit = Math.max(0, maxDelta);
  if (Math.abs(delta) <= limit) return normalizeAngle(target);
  return normalizeAngle(current + Math.sign(delta) * limit);
}

export function isFacingToward(current: number, target: number, toleranceRad: number): boolean {
  return Math.abs(shortestAngleDelta(current, target)) <= Math.max(0, toleranceRad);
}

export function turnRateForRole(flying: boolean | undefined): number {
  return flying ? ENEMY_FLYING_TURN_RATE_RAD_PER_SEC : ENEMY_TURN_RATE_RAD_PER_SEC;
}
