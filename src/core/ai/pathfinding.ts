export const NAV_CELL_SIZE = 20;
export const NAV_OBSTACLE_PAD = 15;
const MAX_ASTAR_EXPANSIONS = 4500;

export type NavObstacleRect = {
  x: number;
  y: number;
  width: number;
  height: number;
  kind: 'solid' | 'wire';
};

export type NavGrid = {
  cellSize: number;
  cols: number;
  rows: number;
  width: number;
  height: number;
  cells: Uint8Array;
};

export function buildNavGrid(
  width: number,
  height: number,
  obstacles: readonly NavObstacleRect[],
  cellSize = NAV_CELL_SIZE,
  pad = NAV_OBSTACLE_PAD,
): NavGrid {
  const cols = Math.max(1, Math.ceil(width / cellSize));
  const rows = Math.max(1, Math.ceil(height / cellSize));
  const cells = new Uint8Array(cols * rows);

  // Mark solid obstacles first using cell-center inclusion so wire never overwrites blocked cells.
  for (const obs of obstacles) {
    if (obs.kind !== 'solid') continue;
    const halfW = obs.width / 2 + pad;
    const halfH = obs.height / 2 + pad;
    const minC = Math.max(0, Math.floor((obs.x - halfW) / cellSize));
    const maxC = Math.min(cols - 1, Math.floor((obs.x + halfW) / cellSize));
    const minR = Math.max(0, Math.floor((obs.y - halfH) / cellSize));
    const maxR = Math.min(rows - 1, Math.floor((obs.y + halfH) / cellSize));
    for (let r = minR; r <= maxR; r += 1) {
      const cy = (r + 0.5) * cellSize;
      if (Math.abs(cy - obs.y) > halfH) continue;
      const rowOffset = r * cols;
      for (let c = minC; c <= maxC; c += 1) {
        const cx = (c + 0.5) * cellSize;
        if (Math.abs(cx - obs.x) <= halfW) {
          cells[rowOffset + c] = 1;
        }
      }
    }
  }

  for (const obs of obstacles) {
    if (obs.kind !== 'wire') continue;
    const halfW = obs.width / 2;
    const halfH = obs.height / 2;
    const minC = Math.max(0, Math.floor((obs.x - halfW) / cellSize));
    const maxC = Math.min(cols - 1, Math.floor((obs.x + halfW) / cellSize));
    const minR = Math.max(0, Math.floor((obs.y - halfH) / cellSize));
    const maxR = Math.min(rows - 1, Math.floor((obs.y + halfH) / cellSize));
    for (let r = minR; r <= maxR; r += 1) {
      const cy = (r + 0.5) * cellSize;
      if (Math.abs(cy - obs.y) > halfH) continue;
      const rowOffset = r * cols;
      for (let c = minC; c <= maxC; c += 1) {
        const cx = (c + 0.5) * cellSize;
        if (Math.abs(cx - obs.x) <= halfW && cells[rowOffset + c] === 0) {
          cells[rowOffset + c] = 2;
        }
      }
    }
  }

  return { cellSize, cols, rows, width, height, cells };
}

function worldToCell(grid: NavGrid, x: number, y: number): { c: number; r: number } {
  const c = Math.max(0, Math.min(grid.cols - 1, Math.floor(x / grid.cellSize)));
  const r = Math.max(0, Math.min(grid.rows - 1, Math.floor(y / grid.cellSize)));
  return { c, r };
}

function cellToWorld(grid: NavGrid, c: number, r: number): { x: number; y: number } {
  return {
    x: (c + 0.5) * grid.cellSize,
    y: (r + 0.5) * grid.cellSize,
  };
}

export function isCellWalkable(grid: NavGrid, c: number, r: number): boolean {
  if (c < 0 || r < 0 || c >= grid.cols || r >= grid.rows) return false;
  return grid.cells[r * grid.cols + c] !== 1;
}

export function isWorldPointWalkable(grid: NavGrid, x: number, y: number): boolean {
  const { c, r } = worldToCell(grid, x, y);
  return isCellWalkable(grid, c, r);
}

export function hasWalkableLine(
  grid: NavGrid,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): boolean {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  if (dist < 1) return isWorldPointWalkable(grid, x1, y1);
  const step = Math.max(6, grid.cellSize * 0.45);
  const steps = Math.ceil(dist / step);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t;
    if (!isWorldPointWalkable(grid, x, y)) return false;
  }
  return true;
}

export function snapToWalkable(
  grid: NavGrid,
  c: number,
  r: number,
  maxRadius = 3,
): { c: number; r: number } | null {
  if (isCellWalkable(grid, c, r)) return { c, r };
  let best: { c: number; r: number } | null = null;
  let bestDistSq = Number.POSITIVE_INFINITY;
  for (let dr = -maxRadius; dr <= maxRadius; dr += 1) {
    for (let dc = -maxRadius; dc <= maxRadius; dc += 1) {
      const nc = c + dc;
      const nr = r + dr;
      if (!isCellWalkable(grid, nc, nr)) continue;
      const distSq = dc * dc + dr * dr;
      if (distSq < bestDistSq) {
        bestDistSq = distSq;
        best = { c: nc, r: nr };
      }
    }
  }
  return best;
}

export function snapWorldToWalkable(grid: NavGrid, x: number, y: number): { x: number; y: number } {
  const { c, r } = worldToCell(grid, x, y);
  if (isCellWalkable(grid, c, r)) return { x, y };
  const snapped = snapToWalkable(grid, c, r, 4);
  return snapped ? cellToWorld(grid, snapped.c, snapped.r) : { x, y };
}

const DIRS: readonly [number, number, number][] = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, Math.SQRT2],
  [1, -1, Math.SQRT2],
  [-1, 1, Math.SQRT2],
  [-1, -1, Math.SQRT2],
];

function octileHeuristic(c1: number, r1: number, c2: number, r2: number): number {
  const dx = Math.abs(c1 - c2);
  const dy = Math.abs(r1 - r2);
  return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
}

export function findNextWaypoint(
  grid: NavGrid,
  startX: number,
  startY: number,
  goalX: number,
  goalY: number,
): { x: number; y: number } | null {
  if (hasWalkableLine(grid, startX, startY, goalX, goalY)) {
    return { x: goalX, y: goalY };
  }

  const rawStart = worldToCell(grid, startX, startY);
  const rawGoal = worldToCell(grid, goalX, goalY);
  const start = snapToWalkable(grid, rawStart.c, rawStart.r, 3);
  const goal = snapToWalkable(grid, rawGoal.c, rawGoal.r, 3);
  if (!start || !goal) return null;

  const total = grid.cols * grid.rows;
  const startIdx = start.r * grid.cols + start.c;
  const goalIdx = goal.r * grid.cols + goal.c;
  if (startIdx === goalIdx) return { x: goalX, y: goalY };

  const gScore = new Float32Array(total);
  gScore.fill(Number.POSITIVE_INFINITY);
  const cameFrom = new Int32Array(total);
  cameFrom.fill(-1);
  const closed = new Uint8Array(total);

  // Simple binary min-heap of [idx, fScore]
  const heapIdx: number[] = [];
  const heapF: number[] = [];
  const pushHeap = (idx: number, f: number) => {
    let i = heapIdx.length;
    heapIdx.push(idx);
    heapF.push(f);
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (heapF[parent]! <= heapF[i]!) break;
      [heapIdx[parent], heapIdx[i]] = [heapIdx[i]!, heapIdx[parent]!];
      [heapF[parent], heapF[i]] = [heapF[i]!, heapF[parent]!];
      i = parent;
    }
  };
  const popHeap = (): number => {
    const top = heapIdx[0]!;
    const lastIdx = heapIdx.pop()!;
    const lastF = heapF.pop()!;
    if (heapIdx.length > 0) {
      heapIdx[0] = lastIdx;
      heapF[0] = lastF;
      let i = 0;
      const len = heapIdx.length;
      while (true) {
        const left = i * 2 + 1;
        const right = left + 1;
        let smallest = i;
        if (left < len && heapF[left]! < heapF[smallest]!) smallest = left;
        if (right < len && heapF[right]! < heapF[smallest]!) smallest = right;
        if (smallest === i) break;
        [heapIdx[i], heapIdx[smallest]] = [heapIdx[smallest]!, heapIdx[i]!];
        [heapF[i], heapF[smallest]] = [heapF[smallest]!, heapF[i]!];
        i = smallest;
      }
    }
    return top;
  };

  gScore[startIdx] = 0;
  pushHeap(startIdx, octileHeuristic(start.c, start.r, goal.c, goal.r));

  let found = false;
  let expansions = 0;

  while (heapIdx.length > 0 && expansions < MAX_ASTAR_EXPANSIONS) {
    const current = popHeap();
    if (closed[current]) continue;
    closed[current] = 1;
    expansions += 1;

    if (current === goalIdx) {
      found = true;
      break;
    }

    const cr = Math.floor(current / grid.cols);
    const cc = current - cr * grid.cols;
    const baseG = gScore[current]!;

    for (const [dc, dr, stepCost] of DIRS) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (!isCellWalkable(grid, nc, nr)) continue;
      // Prevent diagonal corner cutting through solid walls or river banks.
      if (dc !== 0 && dr !== 0) {
        if (!isCellWalkable(grid, cc + dc, cr) || !isCellWalkable(grid, cc, cr + dr)) {
          continue;
        }
      }
      const nIdx = nr * grid.cols + nc;
      if (closed[nIdx]) continue;
      const wirePenalty = grid.cells[nIdx] === 2 ? 2.2 : 1;
      const tentativeG = baseG + stepCost * wirePenalty;
      if (tentativeG < gScore[nIdx]!) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        pushHeap(nIdx, tentativeG + octileHeuristic(nc, nr, goal.c, goal.r));
      }
    }
  }

  if (!found) return null;

  const path: { x: number; y: number }[] = [];
  let cursor = goalIdx;
  while (cursor !== -1 && cursor !== startIdx) {
    const r = Math.floor(cursor / grid.cols);
    const c = cursor - r * grid.cols;
    path.push(cellToWorld(grid, c, r));
    cursor = cameFrom[cursor]!;
  }
  path.reverse();
  if (path.length === 0) return { x: goalX, y: goalY };

  // String-pull to the furthest visible waypoint along the path for smooth cornering.
  for (let i = path.length - 1; i >= 0; i -= 1) {
    const pt = path[i]!;
    if (hasWalkableLine(grid, startX, startY, pt.x, pt.y)) {
      return pt;
    }
  }

  return path[0]!;
}
