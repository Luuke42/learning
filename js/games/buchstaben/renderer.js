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

function drawButterfly(ctx, x, y, scale, time, excited) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const flap = Math.sin(time * (excited ? 18 : 7)) * 0.35;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(1 - Math.abs(flap) * 0.45, 1);
    ctx.fillStyle = excited ? '#ff9fb8' : '#ffb668';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(side * 12, -5, 12, 10, side * -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe175';
    ctx.beginPath();
    ctx.ellipse(side * 10, 8, 9, 7, side * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Body & antennae
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(0, 2, 3.2, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-1, -9);
  ctx.quadraticCurveTo(-7, -19, -10, -17);
  ctx.moveTo(1, -9);
  ctx.quadraticCurveTo(7, -19, 10, -17);
  ctx.stroke();
  ctx.restore();
}

function drawFlower(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe175';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawMeadowScene(ctx, w, h, time, state = {}) {
  const {
    question = null,
    solved = false,
    mood = 'normal',
    particles = []
  } = state;

  // Sky & sunny meadow backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#a4def4');
  grad.addColorStop(0.55, '#e0f6fc');
  grad.addColorStop(0.56, '#a7db7d');
  grad.addColorStop(1, '#7fc258');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Rolling hills & daisies
  ctx.fillStyle = '#92cc6c';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.62);
  ctx.quadraticCurveTo(w * 0.3, h * 0.5, w * 0.62, h * 0.6);
  ctx.quadraticCurveTo(w * 0.85, h * 0.67, w, h * 0.58);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  drawFlower(ctx, w * 0.12, h * 0.86, 10, '#ffffff');
  drawFlower(ctx, w * 0.87, h * 0.84, 11, '#ff9f84');
  drawFlower(ctx, w * 0.24, h * 0.91, 8, '#c8a6ff');
  drawFlower(ctx, w * 0.74, h * 0.91, 9, '#ffffff');

  // Wooden garden signpost in center
  const signW = Math.min(w * 0.8, 310);
  const signH = Math.min(h * 0.64, 210);
  const sx = (w - signW) * 0.5;
  const sy = Math.max(20, (h - signH) * 0.44);

  // Wooden posts
  ctx.fillStyle = '#9e693b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  drawRoundedRectPath(ctx, w * 0.5 - signW * 0.26, sy + signH - 8, 16, h - (sy + signH) + 12, 6);
  ctx.fill();
  ctx.stroke();
  drawRoundedRectPath(ctx, w * 0.5 + signW * 0.26 - 16, sy + signH - 8, 16, h - (sy + signH) + 12, 6);
  ctx.fill();
  ctx.stroke();

  // Sign board shadow & body
  ctx.fillStyle = 'rgba(74, 50, 40, 0.18)';
  drawRoundedRectPath(ctx, sx, sy + 6, signW, signH, 26);
  ctx.fill();

  ctx.fillStyle = solved ? '#e8f9eb' : '#fffdf7';
  ctx.strokeStyle = solved ? '#3ea152' : INK;
  ctx.lineWidth = 3.5;
  drawRoundedRectPath(ctx, sx, sy, signW, signH, 26);
  ctx.fill();
  ctx.stroke();

  if (question) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (question.mode === 'initial') {
      const emojiSize = Math.round(Math.min(76, signH * 0.4));
      ctx.font = `${emojiSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.fillText(question.emoji, w * 0.5, sy + signH * 0.36);

      const displayWord = solved ? question.word : question.maskedWord;
      const wordFont = Math.round(Math.min(34, signW * 0.15));
      ctx.fillStyle = solved ? '#2e8b43' : INK;
      ctx.font = `700 ${wordFont}px 'Fredoka', 'Nunito', sans-serif`;
      ctx.fillText(displayWord, w * 0.5, sy + signH * 0.76);
    } else {
      const bigFont = Math.round(Math.min(92, signH * 0.52));
      ctx.fillStyle = solved ? '#2e8b43' : INK;
      ctx.font = `700 ${bigFont}px 'Fredoka', 'Nunito', sans-serif`;
      ctx.fillText(question.maskedWord, w * 0.5, sy + signH * 0.5);
    }
  }

  // Animated butterfly fluttering above/around signpost
  const bx = sx + signW - 14 + Math.sin(time * 2.2) * 14;
  const by = sy + 6 + Math.cos(time * 3.1) * 10;
  drawButterfly(ctx, bx, by, Math.min(1.15, w / 340), time, mood === 'happy');

  // Confetti particles
  for (const p of particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawLetterPreview(ctx, w, h, time) {
  ctx.clearRect(0, 0, w, h);

  // Mini wooden card + butterfly
  const cardW = w * 0.58;
  const cardH = h * 0.64;
  const cx = w * 0.5;
  const cy = h * 0.52;

  ctx.fillStyle = '#fffdf7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  drawRoundedRectPath(ctx, cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(cardH * 0.44)}px 'Fredoka', 'Nunito', sans-serif`;
  ctx.fillText('A B C', cx, cy + 2);

  drawButterfly(
    ctx,
    cx + cardW * 0.42 + Math.sin(time * 2.5) * 5,
    cy - cardH * 0.42 + Math.cos(time * 3) * 4,
    Math.min(0.95, w / 210),
    time,
    true
  );
}
