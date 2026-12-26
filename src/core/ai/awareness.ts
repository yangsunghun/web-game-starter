export type AlertState = 'unaware' | 'suspicious' | 'alert';

export type AwarenessConfig = {
  visionRange: number;
  visionHalfAngleRad: number;
  detectionRatePerSec: number;
  decayRatePerSec: number;
};

export const DEFAULT_AWARENESS_CONFIG: AwarenessConfig = {
  visionRange: 340,
  visionHalfAngleRad: (36 * Math.PI) / 180,
  detectionRatePerSec: 1.45,
  decayRatePerSec: 0.28,
};

export type AwarenessState = {
  state: AlertState;
  suspicion: number; // 0..1
  investigateX: number;
  investigateY: number;
  investigateTimerMs: number;
  patrolPoints: readonly { x: number; y: number }[];
  patrolIndex: number;
  patrolWaitMs: number;
  baseFacing: number;
};

export function createAwarenessState(
  initialAlert: AlertState,
  baseFacing = Math.PI,
  patrolPoints: readonly { x: number; y: number }[] = [],
): AwarenessState {
  return {
    state: initialAlert,
    suspicion: initialAlert === 'alert' ? 1 : initialAlert === 'suspicious' ? 0.5 : 0,
    investigateX: 0,
    investigateY: 0,
    investigateTimerMs: 0,
    patrolPoints,
    patrolIndex: 0,
    patrolWaitMs: 0,
    baseFacing,
  };
}

function normalizeAngleDiff(a: number, b: number): number {
  let diff = a - b;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function isPointInVisionCone(
  ox: number,
  oy: number,
  facingRad: number,
  halfAngleRad: number,
  range: number,
  tx: number,
  ty: number,
): boolean {
  const dx = tx - ox;
  const dy = ty - oy;
  const dist = Math.hypot(dx, dy);
  if (dist > range) return false;
  if (dist < 1) return true;
  const angleToTarget = Math.atan2(dy, dx);
  return Math.abs(normalizeAngleDiff(angleToTarget, facingRad)) <= halfAngleRad;
}

export function stepUnitAwareness(
  current: AwarenessState,
  ux: number,
  uy: number,
  facingRad: number,
  target: { x: number; y: number } | null,
  hasLos: boolean,
  dtMs: number,
  config: AwarenessConfig = DEFAULT_AWARENESS_CONFIG,
): AwarenessState {
  if (current.state === 'alert') {
    if (target && hasLos) {
      return {
        ...current,
        suspicion: 1,
        investigateX: target.x,
        investigateY: target.y,
        investigateTimerMs: 6500,
      };
    }
    return current;
  }

  const dtSec = Math.max(0, dtMs) / 1000;
  let seesTarget = false;
  let dist = Number.POSITIVE_INFINITY;

  if (target && hasLos) {
    dist = Math.hypot(target.x - ux, target.y - uy);
    seesTarget = isPointInVisionCone(
      ux,
      uy,
      facingRad,
      config.visionHalfAngleRad,
      config.visionRange,
      target.x,
      target.y,
    );
    // Immediate close-range bump sense (within 34px even from flank)
    if (!seesTarget && dist <= 34) {
      seesTarget = true;
    }
  }

  if (seesTarget && target) {
    const proximityBoost = 1 + Math.max(0, 1 - dist / config.visionRange) * 1.4;
    const suspicion = Math.min(
      1,
      current.suspicion + config.detectionRatePerSec * proximityBoost * dtSec,
    );
    const nextState: AlertState =
      suspicion >= 1 ? 'alert' : suspicion >= 0.35 ? 'suspicious' : current.state;
    return {
      ...current,
      state: nextState,
      suspicion,
      investigateX: target.x,
      investigateY: target.y,
      investigateTimerMs: 4800,
    };
  }

  // Not currently seeing target
  if (current.state === 'suspicious') {
    const remaining = Math.max(0, current.investigateTimerMs - dtMs);
    if (remaining > 0) {
      return {
        ...current,
        investigateTimerMs: remaining,
      };
    }
    const suspicion = Math.max(0, current.suspicion - config.decayRatePerSec * dtSec);
    return {
      ...current,
      state: suspicion <= 0.05 ? 'unaware' : 'suspicious',
      suspicion,
      investigateTimerMs: 0,
    };
  }

  if (current.suspicion > 0) {
    const suspicion = Math.max(0, current.suspicion - config.decayRatePerSec * dtSec);
    return { ...current, suspicion };
  }

  return current;
}

export function applySoundStimulus(
  current: AwarenessState,
  ux: number,
  uy: number,
  sx: number,
  sy: number,
  noiseRadius: number,
): AwarenessState {
  if (noiseRadius <= 0) return current;
  const dist = Math.hypot(sx - ux, sy - uy);
  if (dist > noiseRadius) return current;

  if (dist <= noiseRadius * 0.42) {
    return {
      ...current,
      state: 'alert',
      suspicion: 1,
      investigateX: sx,
      investigateY: sy,
      investigateTimerMs: 6500,
    };
  }

  if (current.state !== 'alert') {
    return {
      ...current,
      state: 'suspicious',
      suspicion: Math.max(current.suspicion, 0.55),
      investigateX: sx,
      investigateY: sy,
      investigateTimerMs: 4800,
    };
  }

  return current;
}

export function computeStealthDamage(
  baseDamage: number,
  targetState: AlertState,
): { damage: number; isAmbush: boolean } {
  if (targetState === 'unaware') {
    return { damage: Math.round(baseDamage * 2.0), isAmbush: true };
  }
  if (targetState === 'suspicious') {
    return { damage: Math.round(baseDamage * 1.35), isAmbush: false };
  }
  return { damage: Math.round(baseDamage), isAmbush: false };
}
