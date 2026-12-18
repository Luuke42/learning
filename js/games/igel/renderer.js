import { COIN_META } from './data.js';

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

export function drawHedgehog(ctx, x, y, scale = 1, state = {}) {
  const { time = 0, mood = 'normal', blink = 0 } = state;
  const bounce = mood === 'happy' ? Math.abs(Math.sin(time * 11)) * -6 : Math.sin(time * 2.5) * 1.4;

  ctx.save();
  ctx.translate(x, y + bounce);
  ctx.scale(scale, scale);

  // Spiky brown hedgehog coat behind face
  ctx.fillStyle = '#7b5038';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  const spikes = 13;
  for (let i = 0; i <= spikes; i++) {
    const a = Math.PI * 0.92 + (i / spikes) * Math.PI * 1.16;
    const r = i % 2 === 0 ? 44 : 35;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r - 4;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm cream face & tummy
  ctx.fillStyle = '#f8e5c4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Little round ears
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#f3d2a3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(side * 22, -16, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Eyes
  if (mood === 'happy') {
    ctx.fillStyle = 'rgba(244, 130, 155, 0.52)';
    ctx.beginPath();
    ctx.ellipse(-15, 2, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(15, 2, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-10, -5, 4.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -5, 4.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (blink > 0.5) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-14, -5);
    ctx.lineTo(-6, -5);
    ctx.moveTo(6, -5);
    ctx.lineTo(14, -5);
    ctx.stroke();
  } else {
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#241e1c';
      ctx.beginPath();
      ctx.arc(side * 10, -5, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(side * 10 + 1.1, -6.2, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cute round button nose & smile
  ctx.fillStyle = '#3d2820';
  ctx.beginPath();
  ctx.arc(0, 4, 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  if (mood === 'sad') {
    ctx.beginPath();
    ctx.arc(0, 15, 5, Math.PI * 1.2, Math.PI * 1.8);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 9, 6.5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCoinBadge(ctx, x, y, cents, radius) {
  const meta = COIN_META[cents] || { label: `${cents}`, kind: 'brass' };
  ctx.save();
  ctx.translate(x, y);

  if (meta.kind === 'bill') {
    ctx.fillStyle = '#b9e3bc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, -radius * 1.4, -radius * 0.78, radius * 2.8, radius * 1.56, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = `800 ${Math.round(radius * 0.72)}px 'Nunito', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.label, 0, 1);
    ctx.restore();
    return;
  }

  if (meta.kind === 'bicolor' || meta.kind === 'bicolor2') {
    ctx.fillStyle = meta.kind === 'bicolor2' ? '#d9dde3' : '#f2ca52';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = meta.kind === 'bicolor2' ? '#f2ca52' : '#e6eaef';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.66, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#f2ca52';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = INK;
  ctx.font = `800 ${Math.round(radius * 0.6)}px 'Nunito', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(meta.label, 0, 1);
  ctx.restore();
}

export function drawMarketScene(ctx, w, h, time, state = {}) {
  const {
    task = null,
    basketCoins = [],
    mood = 'normal',
    blink = 0,
    particles = []
  } = state;

  // Sunny forest clearing sky + grass
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#bfe6f7');
  bg.addColorStop(0.54, '#e6f5fb');
  bg.addColorStop(0.55, '#9cd176');
  bg.addColorStop(1, '#7fbc5b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const stallW = Math.min(w * 0.9, 360);
  const stallX = (w - stallW) * 0.5;
  const counterY = Math.round(h * 0.61);

  // Market stall wooden posts
  ctx.fillStyle = '#9c6638';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  drawRoundedRectPath(ctx, stallX + 12, 22, 14, counterY - 12, 5);
  ctx.fill();
  ctx.stroke();
  drawRoundedRectPath(ctx, stallX + stallW - 26, 22, 14, counterY - 12, 5);
  ctx.fill();
  ctx.stroke();

  // Cute Hedgehog merchant behind the counter (left side)
  const hogScale = Math.max(0.65, Math.min(w / 370, h / 300, 1.05));
  drawHedgehog(ctx, stallX + stallW * 0.28, counterY - 26 * hogScale, hogScale, {
    time,
    mood,
    blink
  });

  // Red & cream striped awning at top
  const stripeCount = 8;
  const stripeW = stallW / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e8533f' : '#fffdf7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(stallX + i * stripeW, 14, stripeW, 24);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(stallX + (i + 0.5) * stripeW, 38, stripeW * 0.5, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  }

  // Item & Price tag on right side of stall counter
  if (task) {
    const itemX = stallX + stallW * 0.72;
    const itemY = counterY - 34;

    ctx.font = `${Math.round(Math.min(54, h * 0.17))}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(task.item.emoji, itemX, itemY - 14);

    // Price sticker
    ctx.fillStyle = '#fff3b0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    drawRoundedRectPath(ctx, itemX - 42, itemY + 14, 84, 28, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = "800 15px 'Fredoka', 'Nunito', sans-serif";
    ctx.fillText(task.priceLabel, itemX, itemY + 29);
  }

  // Wooden counter plank
  ctx.fillStyle = '#c8884b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, stallX, counterY, stallW, 18, 8);
  ctx.fill();
  ctx.stroke();

  // Market apron / lower wooden panel
  ctx.fillStyle = '#e7c18d';
  drawRoundedRectPath(ctx, stallX + 10, counterY + 18, stallW - 20, Math.max(48, h - counterY - 26), 12);
  ctx.fill();
  ctx.stroke();

  // Wooden coin tray showing dropped coins
  const trayW = stallW - 36;
  const trayH = Math.max(40, Math.min(58, h - counterY - 36));
  const trayX = stallX + 18;
  const trayY = counterY + 26;

  ctx.fillStyle = '#fffdf7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  drawRoundedRectPath(ctx, trayX, trayY, trayW, trayH, 14);
  ctx.fill();
  ctx.stroke();

  if (basketCoins.length === 0) {
    ctx.fillStyle = '#9c8376';
    ctx.font = "700 13px 'Nunito', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Tippe unten auf Münzen!', w * 0.5, trayY + trayH * 0.5);
  } else {
    const maxDraw = Math.min(basketCoins.length, 9);
    const step = Math.min(34, (trayW - 26) / Math.max(1, maxDraw));
    const startX = trayX + 20;
    for (let i = 0; i < maxDraw; i++) {
      drawCoinBadge(ctx, startX + i * step, trayY + trayH * 0.5, basketCoins[i], Math.min(15, trayH * 0.36));
    }
    if (basketCoins.length > maxDraw) {
      ctx.fillStyle = INK;
      ctx.font = "800 13px 'Nunito', sans-serif";
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`+${basketCoins.length - maxDraw}`, trayX + trayW - 10, trayY + trayH * 0.5);
    }
  }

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

export function drawHedgehogPreview(ctx, w, h, time, blink = 0) {
  ctx.clearRect(0, 0, w, h);
  const scale = Math.min(w / 180, h / 140);
  drawHedgehog(ctx, w * 0.36, h * 0.62, scale, {
    time,
    mood: Math.sin(time * 0.9) > 0.5 ? 'happy' : 'normal',
    blink
  });
  drawCoinBadge(ctx, w * 0.72, h * 0.44, 100, Math.min(18, h * 0.16));
  drawCoinBadge(ctx, w * 0.8, h * 0.68, 200, Math.min(18, h * 0.16));
}
