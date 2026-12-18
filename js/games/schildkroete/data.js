export const DIRECTIONS = {
  up: { id: 'up', dx: 0, dy: -1, arrow: '⬆️', label: 'Oben' },
  left: { id: 'left', dx: -1, dy: 0, arrow: '⬅️', label: 'Links' },
  right: { id: 'right', dx: 1, dy: 0, arrow: '➡️', label: 'Rechts' },
  down: { id: 'down', dx: 0, dy: 1, arrow: '⬇️', label: 'Unten' }
};

function keyOf(x, y) {
  return `${x},${y}`;
}

function findShortestPathLen(size, start, goal, obstacleSet) {
  const queue = [{ x: start.x, y: start.y, dist: 0 }];
  const visited = new Set([keyOf(start.x, start.y)]);
  const dirs = Object.values(DIRECTIONS);

  while (queue.length > 0) {
    const cur = queue.shift();
    if (cur.x === goal.x && cur.y === goal.y) {
      return cur.dist;
    }
    for (const d of dirs) {
      const nx = cur.x + d.dx;
      const ny = cur.y + d.dy;
      if (nx < 0 || nx >= size || ny < 0 || ny >= size) continue;
      const k = keyOf(nx, ny);
      if (obstacleSet.has(k) || visited.has(k)) continue;
      visited.add(k);
      queue.push({ x: nx, y: ny, dist: cur.dist + 1 });
    }
  }
  return -1;
}

export function generateTurtlePuzzle(size = 4, obstacleCount = 2) {
  const safeSize = Math.max(3, Math.min(6, size));
  const goalEmoji = Math.random() < 0.65 ? '🥬' : '🍓';

  for (let attempt = 0; attempt < 80; attempt++) {
    const start = {
      x: Math.floor(Math.random() * safeSize),
      y: Math.floor(Math.random() * safeSize)
    };
    const goal = {
      x: Math.floor(Math.random() * safeSize),
      y: Math.floor(Math.random() * safeSize)
    };
    if (start.x === goal.x && start.y === goal.y) continue;

    const obstacles = [];
    const obstacleSet = new Set();
    let tries = 0;
    while (obstacles.length < obstacleCount && tries < 30) {
      tries++;
      const ox = Math.floor(Math.random() * safeSize);
      const oy = Math.floor(Math.random() * safeSize);
      const k = keyOf(ox, oy);
      if ((ox === start.x && oy === start.y) || (ox === goal.x && oy === goal.y)) continue;
      if (obstacleSet.has(k)) continue;
      obstacleSet.add(k);
      obstacles.push({ x: ox, y: oy, emoji: obstacles.length % 2 === 0 ? '🪨' : '💧' });
    }

    const dist = findShortestPathLen(safeSize, start, goal, obstacleSet);
    if (dist >= 2) {
      let bonus = null;
      for (let b = 0; b < 15; b++) {
        const bx = Math.floor(Math.random() * safeSize);
        const by = Math.floor(Math.random() * safeSize);
        const bk = keyOf(bx, by);
        if ((bx === start.x && by === start.y) || (bx === goal.x && by === goal.y) || obstacleSet.has(bk)) {
          continue;
        }
        bonus = { x: bx, y: by, emoji: '🌸' };
        break;
      }

      return {
        size: safeSize,
        start,
        goal,
        goalEmoji,
        obstacles,
        bonus,
        shortestDist: dist
      };
    }
  }

  return {
    size: safeSize,
    start: { x: 0, y: safeSize - 1 },
    goal: { x: safeSize - 1, y: 0 },
    goalEmoji,
    obstacles: [{ x: 1, y: 1, emoji: '🪨' }],
    bonus: null,
    shortestDist: (safeSize - 1) * 2
  };
}

export function simulateTurtlePath(puzzle, dirIds = []) {
  const obstacleSet = new Set((puzzle.obstacles || []).map((o) => keyOf(o.x, o.y)));
  let cx = puzzle.start.x;
  let cy = puzzle.start.y;
  const states = [{ x: cx, y: cy, dir: 'right' }];
  let reachedGoal = false;
  let blockedAt = -1;
  let collectedBonus = false;

  for (let i = 0; i < dirIds.length; i++) {
    const d = DIRECTIONS[dirIds[i]];
    if (!d) {
      blockedAt = i;
      break;
    }
    const nx = cx + d.dx;
    const ny = cy + d.dy;
    if (nx < 0 || nx >= puzzle.size || ny < 0 || ny >= puzzle.size || obstacleSet.has(keyOf(nx, ny))) {
      blockedAt = i;
      break;
    }
    cx = nx;
    cy = ny;
    states.push({ x: cx, y: cy, dir: d.id });
    if (puzzle.bonus && cx === puzzle.bonus.x && cy === puzzle.bonus.y) {
      collectedBonus = true;
    }
    if (cx === puzzle.goal.x && cy === puzzle.goal.y) {
      reachedGoal = true;
      break;
    }
  }

  return {
    states,
    reachedGoal,
    blockedAt,
    collectedBonus
  };
}
