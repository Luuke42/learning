const INK = '#4a3228';

function drawBee(ctx, x, y, scale, time, mood, blink) {
  const hover = mood === 'happy' ? Math.abs(Math.sin(time * 12)) * -7 : Math.sin(time * 4.5) * 3;
  ctx.save();
  ctx.translate(x, y + hover);
  ctx.scale(scale, scale);

  // Fluttering translucent wings
  const wingFlap = Math.sin(time * 28) * 0.25;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 8, -14);
    ctx.rotate(side * (0.45 + wingFlap));
    ctx.fillStyle = 'rgba(235, 250, 255, 0.88)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(side * 8, -8, 11, 16, side * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Chubby yellow & brown striped body
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 20, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd95a';
  ctx.fill();
  ctx.clip();

  ctx.fillStyle = INK;
  ctx.fillRect(-10, -24, 6, 48);
  ctx.fillRect(3, -24, 6, 48);
  ctx.fillRect(16, -24, 8, 48);
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 20, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Antennae
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.quadraticCurveTo(-20, -28, -26, -25);
  ctx.moveTo(-6, -16);
  ctx.quadraticCurveTo(-9, -30, -14, -29);
  ctx.stroke();

  // Cute face on left side
  if (mood === 'happy') {
    ctx.fillStyle = 'rgba(244, 130, 155, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-18, 6, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-16, -2, 3.8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (blink > 0.5) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-19, -2);
    ctx.lineTo(-13, -2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#241e1c';
    ctx.beginPath();
    ctx.arc(-16, -2, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-15, -3.2, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (mood === 'sad') {
    ctx.arc(-15, 9, 4.2, Math.PI * 1.2, Math.PI * 1.8);
  } else {
    ctx.arc(-16, 4, 4.8, 0.2, Math.PI - 0.2);
  }
  ctx.stroke();

  ctx.restore();
}

function drawBigBlossom(ctx, x, y, radius, petalColor, emoji, label, solved) {
  ctx.save();
  ctx.translate(x, y);

  // Green stem downward
  ctx.strokeStyle = '#5ea844';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, radius * 0.6);
  ctx.lineTo(0, radius * 2.2);
  ctx.stroke();

  // Petals
  ctx.fillStyle = solved ? '#b8f0c0' : petalColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  const petals = 8;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * radius * 0.68, Math.sin(a) * radius * 0.68, radius * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Cream flower center
  ctx.fillStyle = '#fffdf7';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${Math.round(radius * 0.65)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.fillText(emoji, 0, label ? -radius * 0.1 : 2);

  if (label) {
    ctx.fillStyle = INK;
    ctx.font = `700 ${Math.max(14, Math.round(radius * 0.24))}px 'Fredoka', 'Nunito', sans-serif`;
    ctx.fillText(label, 0, radius * 0.36);
  }
  ctx.restore();
}

export function drawBeeScene(ctx, w, h, time, state = {}) {
  const { question = null, solved = false, mood = 'normal', blink = 0, particles = [] } = state;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#aae0f5');
  grad.addColorStop(0.58, '#e3f7fc');
  grad.addColorStop(0.59, '#9fd474');
  grad.addColorStop(1, '#7fc258');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const flowerR = Math.max(48, Math.min(w * 0.23, h * 0.3, 86));
  const fx = question && solved ? w * 0.34 : w * 0.5;
  const fy = h * 0.56;

  if (question) {
    drawBigBlossom(ctx, fx, fy, flowerR, '#ffe588', question.promptEmoji, question.promptWord, false);
    if (solved) {
      drawBigBlossom(ctx, w * 0.68, fy, flowerR * 0.92, '#b8f0c0', question.target.emoji, question.target.word, true);
    }
  }

  const beeX = solved ? w * 0.68 : fx + Math.sin(time * 1.8) * (flowerR * 0.8);
  const beeY = fy - flowerR * 0.95 + Math.cos(time * 2.4) * 8;
  drawBee(ctx, beeX, beeY, Math.max(0.7, Math.min(w / 360, h / 280, 1.1)), time, mood, blink);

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

export function drawBeePreview(ctx, w, h, time, blink = 0) {
  ctx.clearRect(0, 0, w, h);
  drawBigBlossom(ctx, w * 0.34, h * 0.62, Math.min(w, h) * 0.25, '#ffe588', '🏠', '', false);
  drawBee(ctx, w * 0.66, h * 0.44, Math.min(w / 185, h / 145), time, Math.sin(time) > 0.4 ? 'happy' : 'normal', blink);
}
