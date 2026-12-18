const INK = '#4a3228';
const FUR = '#b8b5b2';
const FUR_DARK = '#9b9794';
const CREAM = '#f7f4ec';
const SHIRT = '#ebbac2';
const SHIRT_FLOWER = '#d98998';
const BOW = '#f2b8c6';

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

export function drawDonkeyStage(ctx, w, h, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#fdeaf0');
  grad.addColorStop(0.58, '#fff8e9');
  grad.addColorStop(1, '#d9f0c8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft pastel storybook bunting flags across the top
  const count = Math.max(6, Math.floor(w / 54));
  const step = w / count;
  const flagColors = ['#fce38a', '#f7b2c4', '#bce0fb', '#b8e8c8', '#dfc8fa'];
  ctx.strokeStyle = 'rgba(74, 50, 40, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.quadraticCurveTo(w * 0.5, 28, w, 12);
  ctx.stroke();

  for (let i = 0; i < count; i++) {
    const fx = step * (i + 0.5);
    const sag = 12 + Math.sin(((i + 0.5) / count) * Math.PI) * 9;
    const sway = Math.sin(time * 2.5 + i) * 2;
    ctx.fillStyle = flagColors[i % flagColors.length];
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(fx - 10, sag);
    ctx.lineTo(fx + 10, sag);
    ctx.lineTo(fx + sway, sag + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Soft nursery play mat rug under donkey
  ctx.fillStyle = '#fbe3eb';
  ctx.strokeStyle = 'rgba(74, 50, 40, 0.2)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.78, Math.min(w * 0.42, 165), Math.min(h * 0.12, 42), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawPlushEar(ctx, side, angle, showBow) {
  ctx.save();
  ctx.translate(side * 28, -42);
  ctx.rotate(angle);

  // Outer grey plush ear (wide & floppy)
  ctx.fillStyle = FUR;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.quadraticCurveTo(side * 34, -22, side * 64, -8);
  ctx.quadraticCurveTo(side * 72, 14, side * 42, 22);
  ctx.quadraticCurveTo(side * 16, 22, 0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream-white inner ear plush
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.ellipse(side * 36, 4, 21, 9.5, side * -0.05, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Pastel pink bow tucked at base of viewer's right ear
  if (showBow) {
    ctx.save();
    ctx.translate(side * 27, -42);
    ctx.rotate(0.28);
    ctx.fillStyle = BOW;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-15, -11, -13, 3);
    ctx.quadraticCurveTo(-14, 14, 0, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(15, -11, 13, 3);
    ctx.quadraticCurveTo(14, 14, 0, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e598ab';
    ctx.beginPath();
    ctx.arc(0, 1, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

export function drawPlushDonkey(ctx, x, y, scale = 1, state = {}) {
  const {
    time = 0,
    action = 'idle',
    actionProgress = 0,
    mood = 'normal',
    blink = 0
  } = state;

  const p = Math.max(0, Math.min(1, actionProgress));
  let jumpY = 0;
  let spinScaleX = 1;
  let tilt = 0;
  let earWiggleL = 0;
  let earWiggleR = 0;
  let armLeftAngle = 0.25;
  let armRightAngle = -0.25;
  let clapOffset = 0;

  if (action === 'jump') {
    jumpY = -Math.sin(p * Math.PI) * 44;
    earWiggleL = -Math.sin(p * Math.PI) * 0.25;
    earWiggleR = Math.sin(p * Math.PI) * 0.25;
    armLeftAngle = 0.9;
    armRightAngle = -0.9;
  } else if (action === 'ears') {
    const wave = Math.sin(p * Math.PI * 4);
    earWiggleL = wave * 0.35;
    earWiggleR = -wave * 0.35;
  } else if (action === 'clap') {
    clapOffset = Math.abs(Math.sin(p * Math.PI * 3));
    armLeftAngle = -0.55 * clapOffset;
    armRightAngle = 0.55 * clapOffset;
  } else if (action === 'wave') {
    armRightAngle = -1.7 + Math.sin(p * Math.PI * 4) * 0.45;
  } else if (action === 'spin') {
    spinScaleX = Math.cos(p * Math.PI * 2);
    if (Math.abs(spinScaleX) < 0.14) {
      spinScaleX = spinScaleX >= 0 ? 0.14 : -0.14;
    }
    jumpY = -Math.sin(p * Math.PI) * 14;
    tilt = Math.sin(p * Math.PI * 2) * 0.12;
  } else {
    jumpY = Math.sin(time * 2.8) * 1.8;
    earWiggleL = Math.sin(time * 2.2) * 0.04;
    earWiggleR = -Math.sin(time * 2.2) * 0.04;
  }

  // Ground shadow
  const shadowScale = Math.max(0.55, 1 + jumpY / 90);
  ctx.save();
  ctx.fillStyle = 'rgba(74, 50, 40, 0.16)';
  ctx.beginPath();
  ctx.ellipse(x, y + 66 * scale, 56 * scale * shadowScale, 12 * scale * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(x, y + jumpY * scale);
  ctx.scale(scale * spinScaleX, scale);
  ctx.rotate(tilt);

  // Back plush legs & big cream paw pads
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 44, 42);
    ctx.fillStyle = FUR;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 27, side * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.ellipse(side * 2, 2, 13, 18, side * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Blush-pink floral muslin short-sleeve shirt
  ctx.fillStyle = SHIRT;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-32, -8);
  ctx.quadraticCurveTo(-48, 8, -42, 34);
  ctx.quadraticCurveTo(0, 44, 42, 34);
  ctx.quadraticCurveTo(48, 8, 32, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Delicate floral print accents on pink muslin
  ctx.fillStyle = SHIRT_FLOWER;
  const blossoms = [
    [-16, 10],
    [14, 8],
    [0, 22],
    [-22, 25],
    [20, 24]
  ];
  for (const [bx, by] of blossoms) {
    ctx.beginPath();
    ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Seated front plush arms
  for (const side of [-1, 1]) {
    const armAngle = side === -1 ? armLeftAngle : armRightAngle;
    ctx.save();
    ctx.translate(side * 28, 8);
    ctx.rotate(armAngle);
    ctx.fillStyle = FUR;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    drawRoundedRectPath(ctx, -11, 0, 22, 46, 11);
    ctx.fill();
    ctx.stroke();

    // Cream paw tip
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.ellipse(0, 39, 8.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Clap sparkle lines when clapping
  if (action === 'clap' && clapOffset > 0.65) {
    ctx.strokeStyle = '#e69d22';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 12, 18);
      ctx.lineTo(side * 22, 10);
      ctx.moveTo(side * 14, 28);
      ctx.lineTo(side * 24, 30);
      ctx.stroke();
    }
  }

  // Cute round plush ears (wide horizontal with cream inner plush) + pink bow on right ear
  const earDroop = mood === 'sad' ? 0.42 : 0;
  drawPlushEar(ctx, -1, -0.08 - earDroop + earWiggleL, false);
  drawPlushEar(ctx, 1, 0.08 + earDroop + earWiggleR, true);

  // Vertical grey-brown felt mane spikes on top of head
  ctx.fillStyle = '#857f7a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  const spikes = [-7, 0, 7];
  spikes.forEach((sx, idx) => {
    const hSpike = idx === 1 ? 20 : 16;
    drawRoundedRectPath(ctx, sx - 3.5, -62 - hSpike * 0.45, 7, hSpike, 3.5);
    ctx.fill();
    ctx.stroke();
  });

  // Round dove-grey plush head
  ctx.fillStyle = FUR;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, -32, 34, 29, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft grey forehead shading
  ctx.fillStyle = FUR_DARK;
  ctx.globalAlpha = 0.16;
  ctx.beginPath();
  ctx.ellipse(0, -48, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Glossy black button eyes
  if (mood === 'happy' || mood === 'giggle') {
    ctx.fillStyle = 'rgba(244, 145, 172, 0.52)';
    ctx.beginPath();
    ctx.ellipse(-20, -29, 5.5, 3.5, 0, 0, Math.PI * 2);
    ctx.ellipse(20, -29, 5.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-13, -36, 5.2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(13, -36, 5.2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (blink > 0.5) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-18, -36);
    ctx.lineTo(-9, -36);
    ctx.moveTo(9, -36);
    ctx.lineTo(18, -36);
    ctx.stroke();
  } else {
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#1f1c1a';
      ctx.beginPath();
      ctx.arc(side * 13.5, -36, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(side * 13.5 + 1.4, -37.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (mood === 'sad') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-18, -42);
      ctx.lineTo(-8, -44);
      ctx.moveTo(8, -44);
      ctx.lineTo(18, -42);
      ctx.stroke();
    }
  }

  // Big fluffy cream-white snout
  ctx.fillStyle = CREAM;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, -19, 27, 17.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute black nostrils
  ctx.fillStyle = '#241e1c';
  ctx.beginPath();
  ctx.ellipse(-5.5, -24.5, 2, 2.8, 0.2, 0, Math.PI * 2);
  ctx.ellipse(5.5, -24.5, 2, 2.8, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Sweet stitched smile
  ctx.strokeStyle = '#241e1c';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  if (mood === 'sad') {
    ctx.beginPath();
    ctx.arc(0, -10.5, 7.5, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  } else if (mood === 'happy' || mood === 'giggle') {
    ctx.fillStyle = '#e57b88';
    ctx.beginPath();
    ctx.arc(0, -16, 10.5, 0.15, Math.PI - 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -18.5, 9.5, 0.22, Math.PI - 0.22);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawPlushDonkeyPreview(ctx, w, h, time, blink = 0) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#fbe3eb';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.84, w * 0.36, h * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();

  const scale = Math.min(w / 185, h / 145);
  const waveCycle = Math.sin(time * 1.1);
  drawPlushDonkey(ctx, w * 0.5, h * 0.56, scale, {
    time,
    action: waveCycle > 0.35 ? 'wave' : 'idle',
    actionProgress: (time * 0.8) % 1,
    mood: waveCycle > 0.35 ? 'happy' : 'normal',
    blink
  });
}

export function drawDonkeyParticles(ctx, particles) {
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

export function drawDonkeyBubble(ctx, canvasWidth, x, y, text, mood, alpha = 1) {
  if (!text || alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = "700 15px 'Fredoka', 'Nunito', sans-serif";
  const textW = ctx.measureText(text).width;
  const boxW = Math.max(92, textW + 24);
  const boxH = 34;

  const bx = Math.max(boxW * 0.5 + 10, Math.min(canvasWidth - boxW * 0.5 - 10, x));
  const by = Math.max(46, y);

  ctx.fillStyle = 'rgba(74, 50, 40, 0.14)';
  drawRoundedRectPath(ctx, bx - boxW * 0.5, by - boxH * 0.5 + 3, boxW, boxH, 14);
  ctx.fill();

  ctx.fillStyle = mood === 'happy' || mood === 'giggle' ? '#fff9d6' : '#fffdf7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  drawRoundedRectPath(ctx, bx - boxW * 0.5, by - boxH * 0.5, boxW, boxH, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx, by + 1);
  ctx.restore();
}
