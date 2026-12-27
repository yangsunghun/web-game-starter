export const LOGICAL_WIDTH = 960;
export const LOGICAL_HEIGHT = 580;

export function resolveRenderScale(viewportWidth: number, dpr: number): number {
  const safeWidth = Math.max(320, Number.isFinite(viewportWidth) ? viewportWidth : LOGICAL_WIDTH);
  const safeDpr = Math.min(2, Math.max(1, Number.isFinite(dpr) ? dpr : 1));
  const raw = (safeWidth * safeDpr) / LOGICAL_WIDTH;
  const clamped = Math.min(2, Math.max(1, raw));
  return Math.min(2, Math.ceil(clamped * 4) / 4);
}
