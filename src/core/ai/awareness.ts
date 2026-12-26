export type AlertState = 'unaware' | 'suspicious' | 'alert';

export type AwarenessConfig = {
  detectRange: number;
  memoryDurationMs: number;
  investigateDurationMs: number;
};

export const DEFAULT_AWARENESS_CONFIG: AwarenessConfig = {
  detectRange: 520,
  memoryDurationMs: 4200,
  investigateDurationMs: 4500,
};

export function getRoleDetectRange(preferredRange: number): number {
  return preferredRange + 220;
}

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

export function canUnitSeeTarget(
  ux: number,
  uy: number,
  target: { x: number; y: number } | null,
  hasLos: boolean,
  detectRange: number,
): boolean {
  if (!target || !hasLos) return false;
  return Math.hypot(target.x - ux, target.y - uy) <= detectRange;
}

export function stepUnitAwareness(
  current: AwarenessState,
  ux: number,
  uy: number,
  target: { x: number; y: number } | null,
  hasLos: boolean,
  dtMs: number,
  config: AwarenessConfig = DEFAULT_AWARENESS_CONFIG,
): AwarenessState {
  const safeDt = Math.max(0, dtMs);

  if (canUnitSeeTarget(ux, uy, target, hasLos, config.detectRange) && target) {
    return {
      ...current,
      state: 'alert',
      suspicion: 1,
      investigateX: target.x,
      investigateY: target.y,
      investigateTimerMs: config.memoryDurationMs,
    };
  }

  // Blocked by obstacle, out of attack range, or no target
  if (current.state === 'alert') {
    const remaining = Math.max(0, current.investigateTimerMs - safeDt);
    if (remaining > 0) {
      return {
        ...current,
        investigateTimerMs: remaining,
      };
    }
    return {
      ...current,
      state: 'suspicious',
      suspicion: 0.5,
      investigateTimerMs: config.investigateDurationMs,
    };
  }

  if (current.state === 'suspicious') {
    const remaining = Math.max(0, current.investigateTimerMs - safeDt);
    if (remaining > 0) {
      return {
        ...current,
        investigateTimerMs: remaining,
      };
    }
    return {
      ...current,
      state: 'unaware',
      suspicion: 0,
      investigateTimerMs: 0,
    };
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
