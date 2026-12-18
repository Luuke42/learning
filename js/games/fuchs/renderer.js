const INK = '#4a3228';

function drawFox(ctx, x, y, scale, state = {}) {
  const { time = 0, mood = 'normal', blink = 0, playingBar = -1 } = state;
  const bounce =
    mood === 'happy'
      ? Math.abs(Math.sin(time * 11)) * -6
      : playingBar >= 0
      ? -4
      : Math.sin(time * 3) * 1.5;

  ctx.save();
  ctx.translate(x, y + bounce);
  ctx.scale(scale, scale);

  // Fluffy curved orange fox tail with white tip
  const tailWag = Math.sin(time * (mood === 'happy' ? 10 : 3.5)) * 0.14;
  ctx.save();
  ctx.translate(28, 28);
  ctx.rotate(tailWag);
  ctx.fillStyle = '#eb7538';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-6, 6);
  ctx.quadraticCurveTo(38, 12, 40, -18);
  ctx.quadraticCurveTo(22, -24, 6, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff9ec';
  ctx.beginPath();
  ctx.ellipse(34, -14, 9, 10, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Body
  ctx.fillStyle = '#eb7538';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, 22, 27, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream chest
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath();
  ctx.ellipse(0, 25, 16, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pointed ears
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#eb7538';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(side * 10, -24);
    ctx.lineTo(side * 28, -50);
    ctx.lineTo(side * 30, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe5cc';
    ctx.beginPath();
    ctx.moveTo(side * 15, -24);
    ctx.lineTo(side * 25, -40);
    ctx.lineTo(side * 26, -18);
    ctx.closePath();
    ctx.fill();
  }

  // Head
  ctx.fillStyle = '#eb7538';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, -12, 31, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // White cheek fur
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath();
  ctx.moveTo(-29, -8);
  ctx.quadraticCurveTo(-14, -4, 0, 8);
  ctx.quadraticCurveTo(14, -4, 29, -8);
  ctx.quadraticCurveTo(25, 12, 0, 12);
  ctx.quadraticCurveTo(-25, 12, -29, -8);
  ctx.closePath();
  ctx.fill();

  // Eyes
  if (mood === 'happy') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-12, -16, 4.8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(12, -16, 4.8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (blink > 0.5) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-16, -16);
    ctx.lineTo(-8, -16);
    ctx.moveTo(8, -16);
    ctx.lineTo(16, -16);
    ctx.stroke();
  } else {
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#241e1c';
      ctx.beginPath();
      ctx.arc(side * 12, -16, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(side * 12 + 1.2, -17.3, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Little black nose & happy smile
  ctx.fillStyle = '#241e1c';
  ctx.beginPath();
  ctx.arc(0, -3, 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (mood === 'sad') {
    ctx.arc(0, 7, 4.8, Math.PI * 1.2, Math.PI * 1.8);
  } else {
    ctx.arc(0, 2, 6, 0.2, Math.PI - 0.2);
  }
  ctx.stroke();

  ctx.restore();
}

export function drawFoxScene(ctx, w, h, time, state = {}) {
  const { mood = 'normal', blink = 0, playingBar = -1, notes = [] } = state;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#fff2d8');
  grad.addColorStop(0.62, '#fbe7f3');
  grad.addColorStop(0.63, '#b5df8f');
  grad.addColorStop(1, '#8ec669');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft stage mat
  ctx.fillStyle = '#fff5d6';
  ctx.strokeStyle = 'rgba(74, 50, 40, 0.2)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.76, Math.min(w * 0.4, 155), Math.min(h * 0.11, 36), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const scale = Math.max(0.7, Math.min(w / 320, h / 250, 1.35));
  drawFox(ctx, w * 0.5, h * 0.54, scale, { time, mood, blink, playingBar });

  // Floating musical notes
  for (const n of notes) {
    const alpha = Math.max(0, Math.min(1, n.life / n.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = n.color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.font = `800 ${Math.round(n.size)}px 'Fredoka', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(n.glyph, n.x, n.y);
    ctx.fillText(n.glyph, n.x, n.y);
    ctx.restore();
  }
}

export function drawFoxPreview(ctx, w, h, time, blink = 0) {
  ctx.clearRect(0, 0, w, h);
  drawFox(ctx, w * 0.44, h * 0.58, Math.min(w / 180, h / 145), {
    time,
    mood: Math.sin(time * 0.9) > 0.45 ? 'happy' : 'normal',
    blink
  });

  // Cute mini floating musical note
  ctx.fillStyle = '#ff8274';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.font = `800 ${Math.round(h * 0.24)}px 'Fredoka', sans-serif`;
  const ny = h * 0.34 + Math.sin(time * 3) * 5;
  ctx.strokeText('♫', w * 0.72, ny);
  ctx.fillText('♫', w * 0.72, ny);
}
