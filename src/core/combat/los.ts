import { segmentIntersectsRect } from './damage';

export type LosBlocker = {
  x: number;
  y: number;
  width: number;
  height: number;
  blocksBullets: boolean;
  destroyed?: boolean;
};

export function hasLineOfSight(
  blockers: readonly LosBlocker[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): boolean {
  for (const b of blockers) {
    if (b.destroyed || !b.blocksBullets) continue;
    if (segmentIntersectsRect(x1, y1, x2, y2, b)) return false;
  }
  return true;
}
