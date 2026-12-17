const INK = '#4a3228';

export function computeClockLayout(w, h) {
  if (w / Math.max(1, h) >= 1.2) {
    const owlScale = Math.max(0.55, Math.min(w / 460, h / 310, 1.15));
    const owlX = Math.max(46, Math.round(w * 0.16));
    const owlY = Math.round(h * 0.48);
    const cx = Math.round(w * 0.61);
    const cy = Math.round(h * 0.52);
    const maxRLeft = cx - (owlX + 46 * owlScale);
    const radius = Math.max(60, Math.min(w - cx - 16, maxRLeft, h * 0.44, 195));
    return { w, h, cx, cy, radius, owlX, owlY, owlScale };
  }

  const owlScale = Math.max(0.58, Math.min(w / 430, h / 430, 1.15));
  const radius = Math.max(66, Math.min(w * 0.38, h * 0.35, 192));
  const cx = Math.round(w * 0.52);
  const cy = Math.round(Math.min(h - radius - 14, Math.max(radius + 68 * owlScale, h * 0.58)));
  const owlX = Math.max(48, Math.round(cx - radius * 0.96));
  const owlY = Math.max(46, Math.round(cy - radius * 0.88));

  return { w, h, cx, cy, radius, owlX, owlY, owlScale };
}

function drawCloud(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
  ctx.beginPath();
  ctx.arc(-18, 4, 13, 0, Math.PI * 2);
  ctx.arc(0, -2, 17, 0, Math.PI * 2);
  ctx.arc(19, 5, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLeaf(ctx, x, y, angle, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#74be58';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.55, -size * 0.5, size, 0);
  ctx.quadraticCurveTo(size * 0.55, size * 0.5, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawOwlBackdrop(ctx, w, h, time, layout) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, '#9bd6f0');
  skyGrad.addColorStop(0.55, '#daf1fa');
  skyGrad.addColorStop(1, '#f7edd3');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Warm sun / morning moon glow in top-right corner
  ctx.save();
  ctx.fillStyle = 'rgba(255, 232, 138, 0.42)';
  ctx.beginPath();
  ctx.arc(w - 48, 48, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe175';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(w - 48, 48, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Gentle drifting clouds
  const c1 = ((time * 7) % (w + 130)) - 65;
  const c2 = ((time * 4.5 + w * 0.45) % (w + 130)) - 65;
  drawCloud(ctx, c1, Math.min(48, h * 0.14), 0.9);
  drawCloud(ctx, c2, Math.min(82, h * 0.24), 0.72);

  // Soft distant storybook meadow hills at bottom
  ctx.fillStyle = '#bce298';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.84);
  ctx.quadraticCurveTo(w * 0.28, h * 0.76, w * 0.56, h * 0.84);
  ctx.quadraticCurveTo(w * 0.8, h * 0.9, w, h * 0.81);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#92cc70';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.9);
  ctx.quadraticCurveTo(w * 0.4, h * 0.85, w * 0.75, h * 0.91);
  ctx.quadraticCurveTo(w * 0.9, h * 0.93, w, h * 0.89);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Curved oak branch behind the owl
  const perchY = layout.owlY + 34 * layout.owlScale;
  const branchEndX = layout.owlX + 54 * layout.owlScale;
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14 * layout.owlScale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, perchY + 14);
  ctx.quadraticCurveTo(layout.owlX * 0.48, perchY + 2, branchEndX, perchY - 4);
  ctx.stroke();

  ctx.strokeStyle = '#8b5e3c';
  ctx.lineWidth = 9.5 * layout.owlScale;
  ctx.beginPath();
  ctx.moveTo(-14, perchY + 14);
  ctx.quadraticCurveTo(layout.owlX * 0.48, perchY + 2, branchEndX, perchY - 4);
  ctx.stroke();

  drawLeaf(ctx, branchEndX - 6, perchY - 6, -0.45, 20 * layout.owlScale);
  drawLeaf(ctx, branchEndX - 2, perchY - 2, 0.38, 17 * layout.owlScale);
  drawLeaf(ctx, Math.max(12, layout.owlX - 38 * layout.owlScale), perchY + 6, -2.3, 18 * layout.owlScale);
  ctx.restore();
}

export function drawOwl(ctx, x, y, scale = 1, state = {}) {
  const { time = 0, mood = 'normal', blink = 0, hopY = 0 } = state;

  ctx.save();
  ctx.translate(x, y + hopY);
  ctx.scale(scale, scale);

  // Wings (flap happily when celebrating!)
  const wingFlap = mood === 'happy' ? Math.sin(time * 16) * 0.45 - 0.55 : Math.sin(time * 3) * 0.04;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 27, 4);
    ctx.rotate(side * wingFlap);
    ctx.fillStyle = '#875534';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 6, 11, 20, side * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Plump chestnut body
  ctx.fillStyle = '#a87046';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 8, 30, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Creamy scalloped belly
  ctx.fillStyle = '#f8ecd2';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 14, 20, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute feather U-marks on belly
  ctx.strokeStyle = '#c49b6c';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  const marks = [
    [-8, 9],
    [8, 9],
    [0, 17],
    [-9, 22],
    [9, 22]
  ];
  for (const [mx, my] of marks) {
    ctx.beginPath();
    ctx.arc(mx, my, 3.6, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  // Tufted owl ears
  const earDroop = mood === 'sad' ? 0.35 : mood === 'happy' ? -0.15 : 0;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 19, -24);
    ctx.rotate(side * earDroop);
    ctx.fillStyle = '#875534';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-7 * side, 4);
    ctx.quadraticCurveTo(side * 4, -15, side * 11, -13);
    ctx.quadraticCurveTo(side * 8, -2, side * 4, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Head
  ctx.fillStyle = '#b47b4e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -14, 27, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream facial discs around eyes
  ctx.fillStyle = '#fbf0d9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * 11, -15, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Eyes
  if (mood === 'happy') {
    // Rosy happy cheeks + laughing eyes
    ctx.fillStyle = 'rgba(244, 130, 155, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-17, -9, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(17, -9, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-11, -14, 5.2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(11, -14, 5.2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (blink > 0.5) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-16, -15);
    ctx.lineTo(-6, -15);
    ctx.moveTo(6, -15);
    ctx.lineTo(16, -15);
    ctx.stroke();
  } else {
    for (const side of [-1, 1]) {
      const ex = side * 11;
      const ey = -15;
      ctx.fillStyle = '#ffd55e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ex, ey, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#2b2524';
      ctx.beginPath();
      ctx.arc(ex + 1, ey + (mood === 'sad' ? 1 : 0), 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 2.2, ey - 1.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    if (mood === 'sad') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-16, -24);
      ctx.lineTo(-6, -27);
      ctx.moveTo(6, -27);
      ctx.lineTo(16, -24);
      ctx.stroke();
    }
  }

  // Warm yellow beak
  ctx.fillStyle = '#f7c547';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-4.5, -12);
  ctx.lineTo(4.5, -12);
  ctx.lineTo(0, -4.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cute golden owl feet gripping the branch
  ctx.fillStyle = '#f7c547';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 10 - 3, 36, 3.2, 4.5, 0.2, 0, Math.PI * 2);
    ctx.ellipse(side * 10 + 3, 36, 3.2, 4.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawClock(ctx, cx, cy, radius, state = {}) {
  const {
    hour = 12,
    minute = 0,
    showFiveHelpers = false,
    interactive = false,
    activeHintHand = 'minute',
    draggingHand = null,
    feedback = 'none',
    time = 0
  } = state;

  ctx.save();
  ctx.translate(cx, cy);

  // Soft shadow underneath clock
  ctx.fillStyle = 'rgba(74, 50, 40, 0.2)';
  ctx.beginPath();
  ctx.ellipse(0, radius * 0.08, radius * 1.03, radius * 1.03, 0, 0, Math.PI * 2);
  ctx.fill();

  // Celebratory halo when correct
  if (feedback === 'correct') {
    const pulse = 1.09 + Math.sin(time * 10) * 0.025;
    ctx.fillStyle = 'rgba(82, 183, 101, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, radius * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm wooden outer frame
  const rimGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
  rimGrad.addColorStop(0, '#e3ae70');
  rimGrad.addColorStop(0.5, '#c88848');
  rimGrad.addColorStop(1, '#a96b34');
  ctx.fillStyle = rimGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream parchment dial face
  const faceR = radius * 0.87;
  ctx.fillStyle = feedback === 'correct' ? '#effcf1' : '#fffdf7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 0, faceR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 60 minute tick marks
  for (let m = 0; m < 60; m++) {
    const angle = (m / 60) * Math.PI * 2 - Math.PI / 2;
    const isHourTick = m % 5 === 0;
    const inner = faceR * (isHourTick ? 0.85 : 0.91);
    const outer = faceR * 0.96;
    ctx.strokeStyle = isHourTick ? INK : 'rgba(74, 50, 40, 0.45)';
    ctx.lineWidth = isHourTick ? 3 : 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.stroke();
  }

  // Helper 5-minute labels around outer wooden rim when practicing minutes
  if (showFiveHelpers) {
    const helperFont = Math.max(9, Math.round(radius * 0.088));
    ctx.font = `800 ${helperFont}px 'Nunito', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let m = 5; m <= 55; m += 5) {
      const angle = (m / 60) * Math.PI * 2 - Math.PI / 2;
      const hr = radius * 0.935;
      const hx = Math.cos(angle) * hr;
      const hy = Math.sin(angle) * hr;
      ctx.fillStyle = '#fffdf7';
      ctx.beginPath();
      ctx.arc(hx, hy, helperFont * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2c6fb8';
      ctx.fillText(String(m), hx, hy + 0.5);
    }
  }

  // Big bold numerals 1..12
  const numFont = Math.max(15, Math.round(radius * 0.165));
  ctx.fillStyle = INK;
  ctx.font = `700 ${numFont}px 'Fredoka', 'Nunito', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numR = faceR * 0.69;
  for (let n = 1; n <= 12; n++) {
    const angle = (n / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(n), Math.cos(angle) * numR, Math.sin(angle) * numR + 1);
  }

  // Angles
  const hourAngle = (((hour % 12) + minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minAngle = (minute / 60) * Math.PI * 2 - Math.PI / 2;

  const knobR = Math.max(8, radius * 0.075);

  // Hour hand (short, warm red)
  const hourLen = faceR * 0.49;
  ctx.save();
  ctx.rotate(hourAngle);
  ctx.fillStyle = '#e54f3d';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -5);
  ctx.lineTo(hourLen - 8, -4.5);
  ctx.lineTo(hourLen + 5, 0);
  ctx.lineTo(hourLen - 8, 4.5);
  ctx.lineTo(-10, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (interactive && (activeHintHand === 'hour' || draggingHand === 'hour')) {
    ctx.fillStyle = '#ffd95a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(hourLen * 0.85, 0, knobR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Minute hand (long, clear blue)
  const minLen = faceR * 0.78;
  ctx.save();
  ctx.rotate(minAngle);
  ctx.fillStyle = '#3c89d6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -3.5);
  ctx.lineTo(minLen - 9, -3);
  ctx.lineTo(minLen + 5, 0);
  ctx.lineTo(minLen - 9, 3);
  ctx.lineTo(-12, 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (interactive && (activeHintHand === 'minute' || draggingHand === 'minute')) {
    ctx.fillStyle = '#ffd95a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(minLen * 0.86, 0, knobR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Center golden brass pin
  ctx.fillStyle = '#ffd95a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(6, radius * 0.065), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawOwlPreview(ctx, w, h, time, blink = 0) {
  ctx.clearRect(0, 0, w, h);

  // Branch across bottom-left
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, h * 0.84);
  ctx.quadraticCurveTo(w * 0.25, h * 0.77, w * 0.48, h * 0.76);
  ctx.stroke();
  ctx.strokeStyle = '#8b5e3c';
  ctx.lineWidth = 6.5;
  ctx.stroke();
  drawLeaf(ctx, w * 0.47, h * 0.75, -0.4, 14);
  ctx.restore();

  const owlScale = Math.min(w / 225, h / 170);
  drawOwl(ctx, w * 0.28, h * 0.56, owlScale, {
    time,
    mood: Math.sin(time * 0.9) > 0.5 ? 'happy' : 'normal',
    blink,
    hopY: Math.sin(time * 3.5) * 1.6
  });

  const clockR = Math.min(w * 0.24, h * 0.34, 46);
  const demoMinute = Math.floor((time * 4) % 12) * 5;
  drawClock(ctx, w * 0.71, h * 0.5, clockR, {
    hour: 3,
    minute: demoMinute,
    time
  });
}

function drawStarShape(ctx, radius) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.48;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawClockParticles(ctx, particles) {
  for (const p of particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);

    if (p.kind === 'star') {
      ctx.fillStyle = p.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      drawStarShape(ctx, p.size);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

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

export function drawOwlBubble(ctx, canvasWidth, x, y, text, mood, alpha = 1) {
  if (!text || alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = "700 15px 'Fredoka', 'Nunito', sans-serif";
  const textW = ctx.measureText(text).width;
  const boxW = Math.max(84, textW + 24);
  const boxH = 34;

  let bx = x + 64;
  if (bx + boxW * 0.5 > canvasWidth - 10) {
    bx = canvasWidth - boxW * 0.5 - 10;
  }
  bx = Math.max(boxW * 0.5 + 10, bx);
  const by = Math.max(24, y - 34);

  const r = 14;
  ctx.fillStyle = 'rgba(74, 50, 40, 0.14)';
  drawRoundedRectPath(ctx, bx - boxW * 0.5, by - boxH * 0.5 + 3, boxW, boxH, r);
  ctx.fill();

  ctx.fillStyle = mood === 'happy' ? '#fff9d6' : '#fffdf7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  drawRoundedRectPath(ctx, bx - boxW * 0.5, by - boxH * 0.5, boxW, boxH, r);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx, by + 1);
  ctx.restore();
}
