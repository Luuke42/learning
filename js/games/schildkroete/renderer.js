import { DIRECTIONS } from './data.js';

const INK = '#4a3228';

function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width * 0.5, height * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function dirAngle(dirId) {
  if (dirId === 'up') return -Math.PI * 0.5;
  if (dirId === 'down') return Math.PI * 0.5;
  if (dirId === 'left') return Math.PI;
  return 0;
}

export function drawTurtle(ctx, x, y, cellSize, dirId = 'right', mood = 'normal', time = 0, blink = 0) {
  const r = cellSize * 0.36;
  const angle = dirAngle(dirId);
  const hop = mood === 'happy' ? Math.abs(Math.sin(time * 11)) * -4 : 0;

  ctx.save();
  ctx.translate(x, y + hop);
  ctx.rotate(angle);

  // Cute green flippers
  ctx.fillStyle = '#7cd168';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  const flippers = [
    [-r * 0.45, -r * 0.88, 0.4],
    [-r * 0.45, r * 0.88, -0.4],
    [r * 0.35, -r * 0.9, -0.35],
    [r * 0.35, r * 0.9, 0.35]
  ];
  for (const [fx, fy, rot] of flippers) {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.32, r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Little tail
  ctx.beginPath();
  ctx.moveTo(-r * 0.8, -r * 0.12);
  ctx.lineTo(-r * 1.15, 0);
  ctx.lineTo(-r * 0.8, r * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head pointing right (+x)
  ctx.fillStyle = '#7cd168';
  ctx.beginPath();
  ctx.ellipse(r * 0.96, 0, r * 0.42, r * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes on head
  if (blink > 0.5) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 0.92, -r * 0.2);
    ctx.lineTo(r * 1.12, -r * 0.2);
    ctx.moveTo(r * 0.92, r * 0.2);
    ctx.lineTo(r * 1.12, r * 0.2);
    ctx.stroke();
  } else {
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#241e1c';
      ctx.beginPath();
      ctx.arc(r * 1.04, side * r * 0.16, Math.max(2, r * 0.1), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(r * 1.08, side * r * 0.16 - 0.8, Math.max(1, r * 0.04), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cozy patterned turtle shell
  ctx.fillStyle = '#539e4c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(-r * 0.06, 0, r * 0.86, r * 0.76, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#9ee07c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-r * 0.06, 0, r * 0.42, r * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawTurtleBoard(ctx, w, h, time, state = {}) {
  const {
    puzzle = null,
    turtleX = 0,
    turtleY = 0,
    turtleDir = 'right',
    queuedDirs = [],
    bonusCollected = false,
    mood = 'normal',
    blink = 0,
    particles = []
  } = state;

  // Soft meadow background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#c2ead8');
  bg.addColorStop(1, '#9cd176');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (!puzzle) return;

  const size = puzzle.size;
  const pad = 14;
  const boardSize = Math.max(160, Math.min(w - pad * 2, h - pad * 2, 420));
  const cell = boardSize / size;
  const ox = (w - boardSize) * 0.5;
  const oy = (h - boardSize) * 0.5;

  // Board shadow & frame
  ctx.fillStyle = 'rgba(74, 50, 40, 0.16)';
  drawRoundedRectPath(ctx, ox - 5, oy, boardSize + 10, boardSize + 10, 22);
  ctx.fill();

  ctx.fillStyle = '#fffdf7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, ox - 4, oy - 4, boardSize + 8, boardSize + 8, 22);
  ctx.fill();
  ctx.stroke();

  // Checkered meadow cells
  ctx.save();
  drawRoundedRectPath(ctx, ox, oy, boardSize, boardSize, 18);
  ctx.clip();
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#e3f5cb' : '#d2ecaf';
      ctx.fillRect(ox + col * cell, oy + row * cell, cell, cell);
    }
  }
  ctx.strokeStyle = 'rgba(74, 50, 40, 0.14)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < size; i++) {
    ctx.beginPath();
    ctx.moveTo(ox + i * cell, oy);
    ctx.lineTo(ox + i * cell, oy + boardSize);
    ctx.moveTo(ox, oy + i * cell);
    ctx.lineTo(ox + boardSize, oy + i * cell);
    ctx.stroke();
  }
  ctx.restore();

  // Dotted planned path preview in plan mode
  if (queuedDirs.length > 0) {
    ctx.save();
    ctx.strokeStyle = '#e8533f';
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 7]);
    ctx.lineCap = 'round';
    let px = puzzle.start.x;
    let py = puzzle.start.y;
    ctx.beginPath();
    ctx.moveTo(ox + (px + 0.5) * cell, oy + (py + 0.5) * cell);
    for (const dId of queuedDirs) {
      const d = DIRECTIONS[dId];
      if (!d) break;
      px = Math.max(0, Math.min(size - 1, px + d.dx));
      py = Math.max(0, Math.min(size - 1, py + d.dy));
      ctx.lineTo(ox + (px + 0.5) * cell, oy + (py + 0.5) * cell);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Obstacles, bonus, goal
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const iconFont = `${Math.round(cell * 0.54)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.font = iconFont;

  for (const obs of puzzle.obstacles) {
    ctx.fillText(obs.emoji, ox + (obs.x + 0.5) * cell, oy + (obs.y + 0.5) * cell + 2);
  }

  if (puzzle.bonus && !bonusCollected) {
    const bob = Math.sin(time * 4) * 2.5;
    ctx.fillText(puzzle.bonus.emoji, ox + (puzzle.bonus.x + 0.5) * cell, oy + (puzzle.bonus.y + 0.5) * cell + bob);
  }

  // Goal with gentle pulse
  const pulse = 1 + Math.sin(time * 5) * 0.08;
  ctx.save();
  ctx.translate(ox + (puzzle.goal.x + 0.5) * cell, oy + (puzzle.goal.y + 0.5) * cell);
  ctx.scale(pulse, pulse);
  ctx.font = `${Math.round(cell * 0.6)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.fillText(puzzle.goalEmoji, 0, 2);
  ctx.restore();

  // Animated Turtle
  drawTurtle(
    ctx,
    ox + (turtleX + 0.5) * cell,
    oy + (turtleY + 0.5) * cell,
    cell,
    turtleDir,
    mood,
    time,
    blink
  );

  for (const p of particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawTurtlePreview(ctx, w, h, time, blink = 0) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#e3f5cb';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  drawRoundedRectPath(ctx, w * 0.14, h * 0.18, w * 0.72, h * 0.64, 16);
  ctx.fill();
  ctx.stroke();

  drawTurtle(ctx, w * 0.38, h * 0.5, Math.min(w, h) * 0.62, 'right', 'normal', time, blink);
  ctx.font = `${Math.round(Math.min(w, h) * 0.28)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🥬', w * 0.72, h * 0.52);
}
