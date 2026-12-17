const INK = '#4a3228';

export function computeRoadLayout(w, h) {
  const skyHeight = Math.round(Math.min(Math.max(h * 0.12, 34), 84));
  const roadWidth = Math.min(w * 0.86, 560);
  const roadLeft = (w - roadWidth) * 0.5;
  const roadRight = roadLeft + roadWidth;
  const laneWidth = roadWidth / 3;
  const laneCenters = [
    roadLeft + laneWidth * 0.5,
    roadLeft + laneWidth * 1.5,
    roadLeft + laneWidth * 2.5
  ];
  const carScale = Math.max(0.56, Math.min(w / 400, h / 560, 1.32));
  const carY = Math.max(skyHeight + 62 * carScale, Math.round(h * 0.28));

  return {
    w,
    h,
    skyHeight,
    roadWidth,
    roadLeft,
    roadRight,
    laneWidth,
    laneCenters,
    carScale,
    carY
  };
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

function drawWildflower(ctx, x, y, size, type) {
  ctx.save();
  ctx.translate(x, y);
  const colors = ['#ffffff', '#ff8f4d', '#b48cf2', '#7bc4f2'];
  const centers = ['#ffd95a', '#4a3228', '#ffe175', '#fff4a8'];
  const petalColor = colors[type % colors.length];
  const centerColor = centers[type % centers.length];

  ctx.fillStyle = '#5da444';
  ctx.beginPath();
  ctx.ellipse(-size * 0.45, size * 0.35, size * 0.38, size * 0.18, -0.5, 0, Math.PI * 2);
  ctx.fill();

  const petals = type % 4 === 1 ? 5 : 6;
  ctx.fillStyle = petalColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2;
    const px = Math.cos(angle) * size * 0.48;
    const py = Math.sin(angle) * size * 0.48;
    ctx.beginPath();
    ctx.arc(px, py, size * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawStorybookTree(ctx, x, y, scale, variant) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Trunk
  ctx.fillStyle = '#8b5e3c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-6, 16);
  ctx.lineTo(-4, -8);
  ctx.lineTo(4, -8);
  ctx.lineTo(6, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Watercolor leafy canopy
  const leafPalette = variant % 2 === 0 ? ['#68b853', '#84cf69'] : ['#59a94c', '#74c25e'];
  ctx.fillStyle = leafPalette[0];
  ctx.beginPath();
  ctx.arc(-10, -14, 15, 0, Math.PI * 2);
  ctx.arc(10, -14, 15, 0, Math.PI * 2);
  ctx.arc(0, -25, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = leafPalette[1];
  ctx.beginPath();
  ctx.arc(-4, -22, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCloud(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath();
  ctx.arc(-20, 4, 14, 0, Math.PI * 2);
  ctx.arc(0, -2, 18, 0, Math.PI * 2);
  ctx.arc(20, 5, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWorld(ctx, w, h, state) {
  const layout = computeRoadLayout(w, h);
  const { skyHeight, roadLeft, roadRight, roadWidth, laneWidth } = layout;
  const scrollOffset = state.scrollOffset || 0;
  const time = state.time || 0;

  // Sky wash
  const skyGrad = ctx.createLinearGradient(0, 0, 0, skyHeight + 18);
  skyGrad.addColorStop(0, '#9bd9f2');
  skyGrad.addColorStop(1, '#dff4fc');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, skyHeight + 18);

  // Sunny corner & clouds
  ctx.save();
  ctx.fillStyle = '#ffe175';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(w - 42, Math.max(24, skyHeight * 0.45), 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const cloudX1 = ((time * 8) % (w + 120)) - 60;
  const cloudX2 = ((time * 5 + w * 0.52) % (w + 120)) - 60;
  drawCloud(ctx, cloudX1, skyHeight * 0.42, 0.85);
  drawCloud(ctx, cloudX2, skyHeight * 0.34, 0.72);

  // Rolling hills horizon
  ctx.fillStyle = '#b4df89';
  ctx.beginPath();
  ctx.moveTo(0, skyHeight + 6);
  ctx.quadraticCurveTo(w * 0.24, skyHeight - 18, w * 0.5, skyHeight + 2);
  ctx.quadraticCurveTo(w * 0.78, skyHeight - 16, w, skyHeight + 4);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Lush meadow background below horizon
  const meadowGrad = ctx.createLinearGradient(0, skyHeight, 0, h);
  meadowGrad.addColorStop(0, '#97cf73');
  meadowGrad.addColorStop(1, '#7fbc5b');
  ctx.fillStyle = meadowGrad;
  ctx.fillRect(0, skyHeight, w, h - skyHeight);

  // Horizon ink line
  ctx.strokeStyle = 'rgba(74, 50, 40, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, skyHeight);
  ctx.lineTo(w, skyHeight);
  ctx.stroke();

  // Sandy country road
  const roadGrad = ctx.createLinearGradient(roadLeft, 0, roadRight, 0);
  roadGrad.addColorStop(0, '#dfc38d');
  roadGrad.addColorStop(0.08, '#f1dbb0');
  roadGrad.addColorStop(0.5, '#f6e4be');
  roadGrad.addColorStop(0.92, '#f1dbb0');
  roadGrad.addColorStop(1, '#dfc38d');
  ctx.fillStyle = roadGrad;
  ctx.fillRect(roadLeft, skyHeight, roadWidth, h - skyHeight);

  // Soft active-lane highlight so the child always sees their current lane
  if (typeof state.activeLane === 'number') {
    const lx = roadLeft + state.activeLane * laneWidth;
    ctx.fillStyle = 'rgba(255, 232, 140, 0.25)';
    ctx.fillRect(lx + 2, skyHeight, laneWidth - 4, h - skyHeight);
  }

  // Road borders (hand-drawn shoulder lines)
  ctx.strokeStyle = '#6f513c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(roadLeft, skyHeight);
  ctx.lineTo(roadLeft, h);
  ctx.moveTo(roadRight, skyHeight);
  ctx.lineTo(roadRight, h);
  ctx.stroke();

  // Scrolling dashed lane dividers (moving upward as Zesel drives downward)
  const dashStep = 56;
  const dashOffset = scrollOffset % dashStep;
  ctx.save();
  ctx.beginPath();
  ctx.rect(roadLeft, skyHeight, roadWidth, h - skyHeight);
  ctx.clip();

  ctx.strokeStyle = 'rgba(255, 253, 245, 0.85)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let d = 1; d <= 2; d++) {
    const x = roadLeft + d * laneWidth;
    for (let y = h + dashStep - dashOffset; y > skyHeight - dashStep; y -= dashStep) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 24);
      ctx.stroke();
    }
  }

  // Subtle sand pebbles scrolling upward
  const pebbleStep = 84;
  const pebbleOffset = scrollOffset % pebbleStep;
  ctx.fillStyle = 'rgba(176, 141, 86, 0.35)';
  for (let idx = 0; idx < 10; idx++) {
    const py = h + pebbleStep - ((pebbleOffset + idx * 49) % (h - skyHeight + pebbleStep));
    if (py < skyHeight || py > h) continue;
    const px = roadLeft + ((idx * 137) % Math.max(40, roadWidth - 24)) + 12;
    ctx.beginPath();
    ctx.ellipse(px, py, 4, 2.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Roadside wildflowers, grass tufts, and trees scrolling upward
  const roadsideLoop = Math.max(360, h - skyHeight + 140);
  const sideWidth = roadLeft;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, skyHeight, w, h - skyHeight);
  ctx.clip();

  const itemCount = 12;
  for (let i = 0; i < itemCount; i++) {
    const rawY = ((i * (roadsideLoop / itemCount)) - scrollOffset) % roadsideLoop;
    const y = skyHeight - 40 + (rawY < 0 ? rawY + roadsideLoop : rawY);

    // Left meadow items
    if (sideWidth > 14) {
      const lx = Math.max(12, roadLeft - 14 - ((i * 19) % Math.max(12, sideWidth - 18)));
      if (i % 3 === 0 && sideWidth > 28) {
        drawStorybookTree(ctx, Math.max(18, roadLeft - 24), y, 0.72, i);
      } else {
        drawWildflower(ctx, lx, y, 7.5, i);
      }
    }

    // Right meadow items
    if (w - roadRight > 14) {
      const rx = Math.min(w - 12, roadRight + 14 + (((i + 5) * 23) % Math.max(12, w - roadRight - 18)));
      if (i % 3 === 1 && w - roadRight > 28) {
        drawStorybookTree(ctx, Math.min(w - 18, roadRight + 24), y, 0.72, i + 1);
      } else {
        drawWildflower(ctx, rx, y, 7.5, i + 2);
      }
    }
  }
  ctx.restore();
}

function drawZebraEar(ctx, side, pivotX, pivotY, angle, stripeSign) {
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(angle);

  ctx.beginPath();
  ctx.moveTo(-7, 4);
  ctx.quadraticCurveTo(-13 * side, -24, -4 * side, -42);
  ctx.quadraticCurveTo(6 * side, -46, 8 * side, -20);
  ctx.quadraticCurveTo(9, -4, 6, 4);
  ctx.closePath();

  ctx.fillStyle = '#ebe7e0';
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#2b2524';
  const stripes = [-11, -21, -31, -39];
  for (const sy of stripes) {
    ctx.beginPath();
    ctx.ellipse(0, sy, 15, 3.2, stripeSign * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.restore();
}

export function drawZeselCar(ctx, x, y, scale = 1, state = {}) {
  const {
    time = 0,
    mood = 'normal',
    tilt = 0,
    bounceY = 0,
    blink = 0,
    wheelPhase = 0
  } = state;

  ctx.save();
  ctx.translate(x, y + bounceY);
  ctx.scale(scale, scale);
  ctx.rotate(tilt * 0.11);

  // Soft shadow underneath the car
  ctx.fillStyle = 'rgba(74, 50, 40, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 46, 72, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chunky dark tires with slight engine wobble
  const tireBobL = Math.sin(wheelPhase) * 1.4;
  const tireBobR = Math.sin(wheelPhase + Math.PI) * 1.4;
  ctx.fillStyle = '#3d3735';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, -64, 16 + tireBobL, 22, 32, 9);
  ctx.fill();
  ctx.stroke();
  drawRoundedRectPath(ctx, 42, 16 + tireBobR, 22, 32, 9);
  ctx.fill();
  ctx.stroke();

  // Little wooden pennant flag on roof (nod to reference image)
  const flagWave = Math.sin(time * 7 + tilt * 3) * 4;
  ctx.save();
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-22, -48);
  ctx.lineTo(-10, -88);
  ctx.stroke();

  ctx.fillStyle = '#fffdf7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -88);
  ctx.quadraticCurveTo(6, -92 + flagWave * 0.5, 16, -82 + flagWave);
  ctx.quadraticCurveTo(4, -75 + flagWave * 0.5, -13, -76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Open convertible windshield frame
  ctx.fillStyle = 'rgba(220, 244, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(-54, -4);
  ctx.lineTo(-42, -52);
  ctx.quadraticCurveTo(-39, -62, -26, -62);
  ctx.lineTo(26, -62);
  ctx.quadraticCurveTo(39, -62, 42, -52);
  ctx.lineTo(54, -4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#e54f3d';
  ctx.lineWidth = 8.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-54, -4);
  ctx.lineTo(-42, -52);
  ctx.quadraticCurveTo(-39, -62, -26, -62);
  ctx.lineTo(26, -62);
  ctx.quadraticCurveTo(39, -62, 42, -52);
  ctx.lineTo(54, -4);
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Cute fluttering pink polka-dot curtains on both sides of the windshield
  const flutter = Math.sin(time * 6.5) * 4 - tilt * 12;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(side * 40, -56);
    ctx.quadraticCurveTo(side * 58 + flutter * 0.4, -48, side * 72 + flutter, -30);
    ctx.quadraticCurveTo(side * 56 + flutter * 0.3, -24, side * 44, -34);
    ctx.closePath();
    ctx.fillStyle = '#f7a8be';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Polka dots
    ctx.fillStyle = '#de678c';
    ctx.beginPath();
    ctx.arc(side * 52 + flutter * 0.2, -45, 2.3, 0, Math.PI * 2);
    ctx.arc(side * 60 + flutter * 0.5, -36, 2.1, 0, Math.PI * 2);
    ctx.arc(side * 48 + flutter * 0.15, -37, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Cozy blue seat back behind the Zesel
  ctx.fillStyle = '#4f8bc9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  drawRoundedRectPath(ctx, -28, -28, 56, 32, 14);
  ctx.fill();
  ctx.stroke();

  // --- THE ZESEL ---
  const happyJump = mood === 'happy' ? Math.abs(Math.sin(time * 12)) * -5 : 0;
  const sadSlump = mood === 'sad' ? 4 : 0;
  ctx.save();
  ctx.translate(0, happyJump + sadSlump);

  // Body & shoulders
  ctx.fillStyle = '#ebe7e0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, -10, 21, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Zebra-striped ears
  let earLeftAngle = -0.22 + Math.sin(time * 4) * 0.04;
  let earRightAngle = 0.22 - Math.sin(time * 4) * 0.04;
  if (mood === 'happy') {
    earLeftAngle = -0.18 + Math.sin(time * 14) * 0.16;
    earRightAngle = 0.18 - Math.sin(time * 14) * 0.16;
  } else if (mood === 'sad') {
    earLeftAngle = -1.18 + Math.sin(time * 5) * 0.04;
    earRightAngle = 1.18 - Math.sin(time * 5) * 0.04;
  }

  drawZebraEar(ctx, -1, -13, -50, earLeftAngle, -1);
  drawZebraEar(ctx, 1, 13, -50, earRightAngle, 1);

  // Fluffy spiky black hair tuft
  ctx.fillStyle = '#2b2524';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -46);
  ctx.lineTo(-21, -58);
  ctx.lineTo(-10, -53);
  ctx.lineTo(-5, -67);
  ctx.lineTo(2, -55);
  ctx.lineTo(12, -64);
  ctx.lineTo(11, -52);
  ctx.lineTo(21, -55);
  ctx.lineTo(15, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Zesel head
  ctx.fillStyle = '#ebe7e0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.7;
  ctx.beginPath();
  ctx.ellipse(0, -34, 21, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes
  if (mood === 'happy') {
    // Cheerful laughing crescent eyes + rosy cheeks
    ctx.fillStyle = 'rgba(244, 130, 155, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-14, -30, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(14, -30, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-8.5, -36, 4.8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(8.5, -36, 4.8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (blink > 0.5) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-13, -37);
    ctx.lineTo(-4, -37);
    ctx.moveTo(4, -37);
    ctx.lineTo(13, -37);
    ctx.stroke();
  } else {
    const lookX = tilt * 1.6;
    for (const side of [-1, 1]) {
      const ex = side * 8.5;
      const ey = -37;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 4.8, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#2b2524';
      ctx.beginPath();
      ctx.arc(ex + lookX, ey + (mood === 'sad' ? 1.2 : 0), 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + lookX + 0.9, ey - 1.2, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    if (mood === 'sad') {
      // Worried eyebrows + teardrop
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-13, -44);
      ctx.lineTo(-4, -46.5);
      ctx.moveTo(4, -46.5);
      ctx.lineTo(13, -44);
      ctx.stroke();

      const tearDropY = -28 + ((time * 16) % 8);
      ctx.fillStyle = '#6cc6f2';
      ctx.beginPath();
      ctx.arc(11.5, tearDropY, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Peachy-pink snout
  ctx.fillStyle = '#f3c6b9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.ellipse(0, -24, 14, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Nostrils
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-5, -27, 1.5, 0, Math.PI * 2);
  ctx.arc(5, -27, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Mouth expression
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.lineCap = 'round';
  if (mood === 'happy') {
    ctx.fillStyle = '#e56c78';
    ctx.beginPath();
    ctx.arc(0, -22, 8, 0.1, Math.PI - 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mood === 'sad') {
    ctx.beginPath();
    ctx.arc(0, -16.5, 6.2, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -23.5, 7, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  // Steering wheel turning with tilt
  ctx.save();
  ctx.translate(0, -2);
  ctx.rotate(tilt * 0.45);
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 7.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  ctx.restore(); // End Zesel group

  // Rounded tomato-red car hood & fenders
  const hoodGrad = ctx.createLinearGradient(0, -8, 0, 42);
  hoodGrad.addColorStop(0, '#f57662');
  hoodGrad.addColorStop(0.5, '#e8533f');
  hoodGrad.addColorStop(1, '#c83c2a');

  ctx.fillStyle = hoodGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-72, 16);
  ctx.quadraticCurveTo(-72, -6, -48, -8);
  ctx.quadraticCurveTo(0, -14, 48, -8);
  ctx.quadraticCurveTo(72, -6, 72, 16);
  ctx.quadraticCurveTo(73, 38, 48, 41);
  ctx.quadraticCurveTo(0, 46, -48, 41);
  ctx.quadraticCurveTo(-73, 38, -72, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Watercolor hood highlight
  ctx.strokeStyle = 'rgba(255, 194, 178, 0.72)';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-46, -1);
  ctx.quadraticCurveTo(0, -5, 46, -1);
  ctx.stroke();

  // Cream oval headlights
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#fce494';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(side * 51, 18, 8.5, 12.5, side * -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(side * 51 - 2, 14, 2.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // White front license plate reading ZESEL
  ctx.fillStyle = '#fffdf7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  drawRoundedRectPath(ctx, -26, 17, 52, 18, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.font = "800 11px 'Nunito', 'Fredoka', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ZESEL', 0, 26.5);

  ctx.restore();
}

export function drawAnswerWave(ctx, layout, wave, time) {
  const cardW = Math.min(layout.laneWidth - 12, 162);
  const cardH =
    wave.mode === 'words'
      ? Math.max(66, Math.min(108, layout.h * 0.165))
      : Math.max(60, Math.min(98, layout.h * 0.15));
  const alpha = wave.alpha !== undefined ? wave.alpha : 1;

  ctx.save();
  ctx.globalAlpha = alpha;

  for (let i = 0; i < 3; i++) {
    const cx = layout.laneCenters[i];
    const bob = wave.resolved ? 0 : Math.sin(time * 4.5 + i * 1.1) * 2.5;
    let shakeX = 0;
    let scale = 1;

    let fill = '#fffdf7';
    let border = INK;
    let ribbon = i === 0 ? '#fce38a' : i === 1 ? '#b8e8c8' : '#bce0fb';

    if (wave.resolved) {
      if (i === wave.chosenIndex && wave.isCorrect) {
        fill = '#e6f8ea';
        border = '#3ea152';
        ribbon = '#84d894';
        scale = 1.07;
      } else if (i === wave.chosenIndex && !wave.isCorrect) {
        if (wave.alwaysHappy) {
          fill = '#fff8dc';
          border = '#e6b422';
          ribbon = '#ffe27a';
        } else {
          fill = '#fde8e6';
          border = '#de5b4f';
          ribbon = '#f5a198';
          shakeX = Math.sin(time * 38) * 4 * Math.max(0, 1 - wave.resolvedAge * 1.8);
        }
      } else if (i === wave.correctIndex && !wave.isCorrect) {
        fill = '#eefbf0';
        border = '#3ea152';
        ribbon = '#84d894';
        scale = 1.03 + Math.sin(time * 10) * 0.025;
      }
    }

    ctx.save();
    ctx.translate(cx + shakeX, wave.y + bob);
    ctx.scale(scale, scale);

    // Shadow under card
    ctx.fillStyle = 'rgba(74, 50, 40, 0.16)';
    drawRoundedRectPath(ctx, -cardW * 0.5, -cardH * 0.5 + 5, cardW, cardH, 20);
    ctx.fill();

    // Card body
    ctx.fillStyle = fill;
    ctx.strokeStyle = border;
    ctx.lineWidth = wave.resolved && i === wave.correctIndex ? 4 : 3;
    drawRoundedRectPath(ctx, -cardW * 0.5, -cardH * 0.5, cardW, cardH, 20);
    ctx.fill();
    ctx.stroke();

    // Top pastel ribbon stripe inside card
    ctx.save();
    ctx.clip();
    ctx.fillStyle = ribbon;
    ctx.fillRect(-cardW * 0.5, -cardH * 0.5, cardW, 13);
    ctx.restore();

    // Re-stroke cleanly over ribbon
    ctx.strokeStyle = border;
    ctx.lineWidth = wave.resolved && i === wave.correctIndex ? 4 : 3;
    drawRoundedRectPath(ctx, -cardW * 0.5, -cardH * 0.5, cardW, cardH, 20);
    ctx.stroke();

    // Value (math answer or big colorful emoji)
    const value = wave.options[i];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (wave.mode === 'words') {
      const emojiSize = Math.round(Math.min(62, cardW * 0.48, cardH * 0.62));
      ctx.font = `${emojiSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.fillText(value, 0, 5);
    } else {
      const len = String(value).length;
      const baseSize = len >= 3 ? 34 : 44;
      const fontSize = Math.round(Math.min(baseSize, cardW * 0.34, cardH * 0.52));
      ctx.fillStyle = INK;
      ctx.font = `700 ${fontSize}px 'Fredoka', 'Nunito', 'Segoe UI Rounded', sans-serif`;
      ctx.fillText(value, 0, 5);
    }

    // Checkmark badge on resolved correct option
    if (wave.resolved && i === wave.correctIndex) {
      ctx.fillStyle = '#43a858';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cardW * 0.5 - 8, -cardH * 0.5 + 8, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = "800 14px 'Nunito', sans-serif";
      ctx.fillText('✓', cardW * 0.5 - 8, -cardH * 0.5 + 9);
    }

    ctx.restore();
  }

  ctx.restore();
}

export function drawBonusItem(ctx, layout, bonus, time) {
  if (!bonus || bonus.collected) return;
  const cx = layout.laneCenters[bonus.lane];
  const bob = Math.sin(time * 6) * 4;
  const pulse = 1 + Math.sin(time * 8) * 0.08;

  ctx.save();
  ctx.translate(cx, bonus.y + bob);
  ctx.scale(pulse, pulse);

  ctx.fillStyle = 'rgba(255, 224, 102, 0.36)';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '32px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(bonus.emoji, 0, 1);
  ctx.restore();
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

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot || 0);

    if (p.kind === 'dust') {
      ctx.fillStyle = 'rgba(232, 206, 155, 0.72)';
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'star') {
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

export function drawSpeechBubble(ctx, canvasWidth, x, y, text, mood, alpha = 1) {
  if (!text || alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = "700 16px 'Fredoka', 'Nunito', sans-serif";
  const textW = ctx.measureText(text).width;
  const padX = 14;
  const boxW = Math.max(76, textW + padX * 2);
  const boxH = 36;

  // Place above/beside the Zesel while staying cleanly inside the canvas
  let bx = x + 64;
  if (bx + boxW * 0.5 > canvasWidth - 10) {
    bx = x - 64;
  }
  bx = Math.max(boxW * 0.5 + 10, Math.min(canvasWidth - boxW * 0.5 - 10, bx));
  const by = Math.max(26, y - 58);

  const bg = mood === 'happy' ? '#fff9d6' : '#fffdf7';
  ctx.fillStyle = 'rgba(74, 50, 40, 0.14)';
  drawRoundedRectPath(ctx, bx - boxW * 0.5, by - boxH * 0.5 + 3, boxW, boxH, 16);
  ctx.fill();

  ctx.fillStyle = bg;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  drawRoundedRectPath(ctx, bx - boxW * 0.5, by - boxH * 0.5, boxW, boxH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx, by + 1);
  ctx.restore();
}
