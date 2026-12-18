import { SoundFX } from '../../audio.js';
import {
  MATH_LEVELS,
  WORD_TIERS,
  getWordPool,
  generateMathQuestion,
  generateWordQuestion,
  getWaveDurationSeconds,
  getProgressiveSpeedMultiplier
} from './data.js';
import {
  computeRoadLayout,
  drawWorld,
  drawZeselCar,
  drawAnswerWave,
  drawBonusItem,
  drawParticles,
  drawSpeechBubble
} from './renderer.js';

const ALWAYS_HAPPY_KEY = 'lernwelt_zesel_always_happy_v1';
const SEEN_WORDS_KEY = 'lernwelt_zesel_seen_words_v1';
const HAPPY_PHRASES = ['Juhu!', 'Super!', 'Klasse!', 'Prima!', 'Toll!'];
const SAD_PHRASES = ['Ups!', 'Oh nein!', 'Fast!', 'Nächstes Mal!'];

function loadSeenWords() {
  try {
    const raw = localStorage.getItem(SEEN_WORDS_KEY);
    if (!raw) return { easy: [], all: [] };
    const parsed = JSON.parse(raw);
    return {
      easy: Array.isArray(parsed.easy) ? parsed.easy : [],
      all: Array.isArray(parsed.all) ? parsed.all : []
    };
  } catch {
    return { easy: [], all: [] };
  }
}

function saveSeenWords(seenByTier) {
  try {
    localStorage.setItem(SEEN_WORDS_KEY, JSON.stringify(seenByTier));
  } catch {
    // Ignore storage errors in private mode
  }
}

export function mountZeselGame(container, { initialMode = 'math', onBack, onStarsUpdated }) {
  let mode = initialMode === 'words' ? 'words' : 'math';
  let mathLevel = 'easy';
  let wordTier = 'all';
  let speed = 'normal';
  let progressiveStep = 0;
  let currentDurationSec = getWaveDurationSeconds(speed, 0);
  let autoSpeakWords = false;
  let alwaysHappy = false;
  try {
    alwaysHappy = localStorage.getItem(ALWAYS_HAPPY_KEY) === '1';
  } catch {
    alwaysHappy = false;
  }

  let running = false;
  let hasStartedOnce = false;
  let score = 0;
  let streak = 0;
  let bestStreak = 0;

  let targetLane = 1;
  let carX = 0;
  let carVx = 0;
  let carTilt = 0;
  let carInitialized = false;

  let mood = 'normal';
  let moodTimer = 0;
  let bubbleText = '';
  let bubbleTimer = 0;
  let bubbleMood = 'normal';

  let time = 0;
  let scrollOffset = 0;
  let wheelPhase = 0;
  let blinkTimer = 2.6;
  let blinkActive = 0;
  let dustTimer = 0;
  let hasSwipedOnce = false;

  let currentWave = null;
  let nextWaveDelay = 0.6;
  let bonusItem = null;
  const seenByTier = loadSeenWords();
  let recentOptionEmojis = [];
  let lastCorrectLane = null;
  let sameLaneStreak = 0;

  const particles = [];

  container.innerHTML = `
    <div class="game-shell">
      <div class="game-screen">
        <header class="game-hud">
          <div class="hud-group">
            <button type="button" class="hud-btn" id="zeselBackBtn" aria-label="Zurück zur Startseite">←</button>
            <div class="hud-pill" aria-label="Gesammelte Sterne">
              <span>⭐</span>
              <span id="zeselScoreVal">0</span>
            </div>
            <div class="hud-pill hud-pill--streak" id="zeselStreakPill" aria-label="Serie">
              <span>🔥</span>
              <span id="zeselStreakVal">0</span>
            </div>
          </div>
          <div class="hud-group">
            <button type="button" class="hud-btn" id="zeselMuteBtn" aria-label="Ton an oder aus"></button>
            <button type="button" class="hud-btn" id="zeselSettingsBtn" aria-label="Modus und Tempo">⚙️</button>
          </div>
        </header>

        <div class="task-banner-wrap">
          <div class="task-card" id="zeselTaskCard">
            <span class="task-card__mode-tag" id="zeselModeTag">Rechnen</span>
            <span class="task-card__speed-tag" id="zeselSpeedTag" hidden>📈 1,0×</span>
            <div class="task-card__text" id="zeselTaskText">Zesel macht sich bereit!</div>
            <button type="button" class="task-card__speak" id="zeselSpeakBtn" aria-label="Wort vorlesen" hidden>🔊</button>
          </div>
        </div>

        <div class="canvas-wrap" id="zeselCanvasWrap">
          <canvas id="zeselCanvas"></canvas>
          <div class="swipe-hint" id="zeselSwipeHint">← Nach links oder rechts wischen →</div>
        </div>

        <div class="game-modal" id="zeselModal" role="dialog" aria-modal="true" aria-labelledby="zeselModalTitle">
          <div class="modal-card">
            <div class="modal-header">
              <div>
                <h2 class="modal-title" id="zeselModalTitle">Zesels Autofahrt 🐴🚗</h2>
                <p class="modal-subtitle">Wische nach links oder rechts in die richtige Spur!</p>
              </div>
            </div>

            <div class="setting-group">
              <span class="setting-label">Spielmodus</span>
              <div class="segmented" id="zeselModeGroup">
                <button type="button" class="seg-btn" data-mode="math">🔢 Rechenaufgaben</button>
                <button type="button" class="seg-btn" data-mode="words">🍌 Wörter &amp; Bilder</button>
              </div>
            </div>

            <div class="setting-group" id="zeselMathDiffGroup">
              <span class="setting-label">Rechen-Schwierigkeit</span>
              <div class="segmented">
                <button type="button" class="seg-btn" data-math-level="easy">${MATH_LEVELS.easy.label}</button>
                <button type="button" class="seg-btn" data-math-level="medium">${MATH_LEVELS.medium.label}</button>
                <button type="button" class="seg-btn" data-math-level="hard">${MATH_LEVELS.hard.label}</button>
              </div>
            </div>

            <div class="setting-group" id="zeselWordDiffGroup" hidden>
              <span class="setting-label">Wörter-Auswahl</span>
              <div class="segmented">
                <button type="button" class="seg-btn" data-word-tier="easy">${WORD_TIERS.easy.label} (${getWordPool('easy').length})</button>
                <button type="button" class="seg-btn" data-word-tier="all">${WORD_TIERS.all.label} (${getWordPool('all').length})</button>
              </div>
            </div>

            <div class="setting-group">
              <span class="setting-label">Fahrtempo</span>
              <div class="segmented segmented--grid2" id="zeselSpeedGroup">
                <button type="button" class="seg-btn" data-speed="verySlow">🐌 Sehr langsam</button>
                <button type="button" class="seg-btn" data-speed="slow">🐢 Langsam</button>
                <button type="button" class="seg-btn" data-speed="normal">🚗 Mittel</button>
                <button type="button" class="seg-btn" data-speed="fast">🚀 Schnell</button>
                <button type="button" class="seg-btn seg-btn--wide" data-speed="progressive">📈 Steigend (wird schneller)</button>
              </div>
            </div>

            <div class="toggle-row" id="zeselAlwaysHappyRow">
              <span>😊 Zesel freut sich immer</span>
              <button type="button" class="toggle-switch" id="zeselAlwaysHappyBtn">Aus</button>
            </div>

            <div class="toggle-row" id="zeselSpeakRow" hidden>
              <span>🔊 Wörter automatisch vorlesen</span>
              <button type="button" class="toggle-switch" id="zeselAutoSpeakBtn">Aus</button>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-primary" id="zeselPlayBtn">Losfahren! 🚗</button>
              <button type="button" class="btn-secondary" id="zeselRestartBtn" hidden>Neue Runde starten</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const backBtn = container.querySelector('#zeselBackBtn');
  const muteBtn = container.querySelector('#zeselMuteBtn');
  const settingsBtn = container.querySelector('#zeselSettingsBtn');
  const scoreValEl = container.querySelector('#zeselScoreVal');
  const streakValEl = container.querySelector('#zeselStreakVal');
  const taskCardEl = container.querySelector('#zeselTaskCard');
  const modeTagEl = container.querySelector('#zeselModeTag');
  const speedTagEl = container.querySelector('#zeselSpeedTag');
  const taskTextEl = container.querySelector('#zeselTaskText');
  const speakBtn = container.querySelector('#zeselSpeakBtn');
  const canvasWrap = container.querySelector('#zeselCanvasWrap');
  const canvas = container.querySelector('#zeselCanvas');
  const swipeHint = container.querySelector('#zeselSwipeHint');
  const modal = container.querySelector('#zeselModal');
  const playBtn = container.querySelector('#zeselPlayBtn');
  const restartBtn = container.querySelector('#zeselRestartBtn');
  const mathDiffGroup = container.querySelector('#zeselMathDiffGroup');
  const wordDiffGroup = container.querySelector('#zeselWordDiffGroup');
  const speakRow = container.querySelector('#zeselSpeakRow');
  const autoSpeakBtn = container.querySelector('#zeselAutoSpeakBtn');
  const alwaysHappyBtn = container.querySelector('#zeselAlwaysHappyBtn');
  const ctx = canvas.getContext('2d');

  let viewW = 360;
  let viewH = 520;

  function syncMuteIcon() {
    muteBtn.textContent = SoundFX.isMuted() ? '🔇' : '🔊';
  }

  function syncHud() {
    scoreValEl.textContent = String(score);
    streakValEl.textContent = String(streak);
    modeTagEl.textContent = mode === 'words' ? 'Wörter' : 'Rechnen';
    speakBtn.hidden = mode !== 'words';
    if (speed === 'progressive') {
      const mult = getProgressiveSpeedMultiplier(progressiveStep).toFixed(1).replace('.', ',');
      speedTagEl.textContent = `📈 ${mult}×`;
      speedTagEl.hidden = false;
    } else {
      speedTagEl.hidden = true;
    }
  }

  function syncModalControls() {
    container.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.mode === mode);
    });
    container.querySelectorAll('[data-math-level]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.mathLevel === mathLevel);
    });
    container.querySelectorAll('[data-word-tier]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.wordTier === wordTier);
    });
    container.querySelectorAll('[data-speed]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.speed === speed);
    });

    mathDiffGroup.hidden = mode !== 'math';
    wordDiffGroup.hidden = mode !== 'words';
    speakRow.hidden = mode !== 'words';

    alwaysHappyBtn.classList.toggle('is-on', alwaysHappy);
    alwaysHappyBtn.textContent = alwaysHappy ? 'An' : 'Aus';

    autoSpeakBtn.classList.toggle('is-on', autoSpeakWords);
    autoSpeakBtn.textContent = autoSpeakWords ? 'An' : 'Aus';

    playBtn.textContent = hasStartedOnce ? 'Weiterfahren! 🚗' : 'Losfahren! 🚗';
    restartBtn.hidden = !hasStartedOnce;
  }

  function setTaskBanner(text) {
    taskTextEl.textContent = text;
    taskCardEl.classList.remove('task-card--pop');
    void taskCardEl.offsetWidth;
    taskCardEl.classList.add('task-card--pop');
  }

  function resetRound() {
    score = 0;
    streak = 0;
    progressiveStep = 0;
    currentDurationSec = getWaveDurationSeconds(speed, 0);
    targetLane = 1;
    mood = 'normal';
    moodTimer = 0;
    bubbleText = '';
    bubbleTimer = 0;
    currentWave = null;
    bonusItem = null;
    nextWaveDelay = 0.35;
    particles.length = 0;
    lastCorrectLane = null;
    sameLaneStreak = 0;
    syncHud();
    setTaskBanner(mode === 'words' ? 'Gleich geht’s los!' : 'Mach dich bereit!');
  }

  function spawnCelebration(cx, cy) {
    const colors = ['#ffd95a', '#ff7c70', '#69c979', '#7ac7f6', '#f79ab8'];
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const spd = 75 + Math.random() * 145;
      particles.push({
        kind: i % 3 === 0 ? 'star' : 'petal',
        x: cx + (Math.random() - 0.5) * 28,
        y: cy + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 55,
        size: 5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 7,
        color: colors[i % colors.length],
        life: 0.9 + Math.random() * 0.45,
        maxLife: 1.35
      });
    }
  }

  function spawnRoadDust(cx, cy) {
    particles.push({
      kind: 'dust',
      x: cx + (Math.random() < 0.5 ? -44 : 44) * computeRoadLayout(viewW, viewH).carScale,
      y: cy - 8,
      vx: (Math.random() - 0.5) * 18,
      vy: -40 - Math.random() * 24,
      size: 4 + Math.random() * 4,
      rot: 0,
      vRot: 0,
      color: '#e8ce9b',
      life: 0.48,
      maxLife: 0.48
    });
  }

  function spawnNextWave() {
    const avoidLane = sameLaneStreak >= 2 ? lastCorrectLane : null;
    const seenList = seenByTier[wordTier] || [];
    const question =
      mode === 'words'
        ? generateWordQuestion(wordTier, seenList, avoidLane, recentOptionEmojis)
        : generateMathQuestion(mathLevel, avoidLane);

    if (question.word) {
      if (question.cycleReset) {
        const cooldown = Math.min(20, Math.floor(getWordPool(wordTier).length / 2));
        seenByTier[wordTier] = seenList.slice(-cooldown);
      }
      seenByTier[wordTier].push(question.word);
      saveSeenWords(seenByTier);
      recentOptionEmojis = [...recentOptionEmojis, ...question.options].slice(-6);
    }

    if (question.correctIndex === lastCorrectLane) {
      sameLaneStreak += 1;
    } else {
      lastCorrectLane = question.correctIndex;
      sameLaneStreak = 1;
    }

    currentWave = {
      mode,
      prompt: question.prompt,
      answer: question.answer,
      options: question.options,
      correctIndex: question.correctIndex,
      speakText: question.speakText,
      y: viewH + 44,
      resolved: false,
      chosenIndex: -1,
      isCorrect: false,
      resolvedAge: 0,
      alpha: 1
    };

    syncHud();
    setTaskBanner(question.prompt);
    if (mode === 'words' && autoSpeakWords) {
      SoundFX.speakGerman(question.speakText);
    }
  }

  function maybeSpawnBonus(correctLane) {
    if (bonusItem || Math.random() > 0.35) return;
    const lanes = [0, 1, 2].filter((l) => l !== correctLane);
    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    bonusItem = {
      lane,
      emoji: Math.random() < 0.65 ? '⭐' : '🥕',
      y: viewH + 20,
      collected: false
    };
  }

  function changeLane(delta) {
    if (!running) return;
    const next = Math.max(0, Math.min(2, targetLane + delta));
    if (next !== targetLane) {
      targetLane = next;
      SoundFX.playSwipe();
      if (!hasSwipedOnce) {
        hasSwipedOnce = true;
        swipeHint.classList.add('swipe-hint--hidden');
      }
    }
  }

  function setLaneDirect(lane) {
    if (!running) return;
    const clamped = Math.max(0, Math.min(2, lane));
    if (clamped !== targetLane) {
      targetLane = clamped;
      SoundFX.playSwipe();
      if (!hasSwipedOnce) {
        hasSwipedOnce = true;
        swipeHint.classList.add('swipe-hint--hidden');
      }
    }
  }

  function openModal() {
    running = false;
    syncModalControls();
    modal.classList.remove('game-modal--hidden');
  }

  function closeModalAndStart({ forceReset = false } = {}) {
    SoundFX.unlock();
    SoundFX.playClick();
    if (!hasStartedOnce || forceReset) {
      resetRound();
      hasStartedOnce = true;
    } else if (currentWave && currentWave.mode !== mode) {
      // If mode changed mid-run, replace upcoming wave cleanly
      currentWave = null;
      nextWaveDelay = 0.25;
      syncHud();
    }
    modal.classList.add('game-modal--hidden');
    running = true;
  }

  // --- Modal & HUD Button Wiring ---
  backBtn.addEventListener('click', () => {
    SoundFX.playClick();
    if (onBack) onBack();
  });

  muteBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.toggleMute();
    syncMuteIcon();
    if (!SoundFX.isMuted()) {
      SoundFX.playClick();
    }
  });

  settingsBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.playClick();
    openModal();
  });

  speakBtn.addEventListener('click', () => {
    SoundFX.unlock();
    if (currentWave && currentWave.speakText) {
      SoundFX.speakGerman(currentWave.speakText);
    } else if (taskTextEl.textContent) {
      SoundFX.speakGerman(taskTextEl.textContent);
    }
  });

  container.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      mode = btn.dataset.mode === 'words' ? 'words' : 'math';
      syncModalControls();
      syncHud();
    });
  });

  container.querySelectorAll('[data-math-level]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      mathLevel = btn.dataset.mathLevel;
      syncModalControls();
    });
  });

  container.querySelectorAll('[data-word-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      wordTier = btn.dataset.wordTier;
      syncModalControls();
    });
  });

  container.querySelectorAll('[data-speed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      const nextSpeed = btn.dataset.speed;
      if (nextSpeed === 'progressive' && speed !== 'progressive') {
        progressiveStep = 0;
      }
      speed = nextSpeed;
      syncModalControls();
      syncHud();
    });
  });

  alwaysHappyBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.playClick();
    alwaysHappy = !alwaysHappy;
    try {
      localStorage.setItem(ALWAYS_HAPPY_KEY, alwaysHappy ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
    syncModalControls();
  });

  autoSpeakBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.playClick();
    autoSpeakWords = !autoSpeakWords;
    syncModalControls();
  });

  playBtn.addEventListener('click', () => closeModalAndStart({ forceReset: false }));
  restartBtn.addEventListener('click', () => closeModalAndStart({ forceReset: true }));

  // --- Touch / Pointer Swipe & Tap-a-Lane Controls ---
  const pointer = {
    active: false,
    id: null,
    startX: 0,
    startY: 0,
    swiped: false
  };

  function handlePointerDown(ev) {
    if (!running) return;
    SoundFX.unlock();
    if (pointer.active) return;
    pointer.active = true;
    pointer.id = ev.pointerId;
    pointer.startX = ev.clientX;
    pointer.startY = ev.clientY;
    pointer.swiped = false;
    try {
      canvas.setPointerCapture(ev.pointerId);
    } catch {
      // Ignore capture errors on synthetic events
    }
  }

  function handlePointerMove(ev) {
    if (!pointer.active || ev.pointerId !== pointer.id) return;
    const dx = ev.clientX - pointer.startX;
    const dy = ev.clientY - pointer.startY;
    if (!pointer.swiped && Math.abs(dx) >= 24 && Math.abs(dx) > Math.abs(dy) * 0.75) {
      changeLane(dx < 0 ? -1 : 1);
      pointer.swiped = true;
    }
  }

  function handlePointerUp(ev) {
    if (!pointer.active || ev.pointerId !== pointer.id) return;
    const dx = ev.clientX - pointer.startX;
    const dy = ev.clientY - pointer.startY;
    const wasSwiped = pointer.swiped;
    pointer.active = false;
    pointer.id = null;

    // If it was a clean tap without swipe, steer directly to the tapped lane
    if (!wasSwiped && Math.hypot(dx, dy) < 18) {
      const rect = canvas.getBoundingClientRect();
      const localX = ev.clientX - rect.left;
      const layout = computeRoadLayout(viewW, viewH);
      let lane = 1;
      if (localX < layout.roadLeft + layout.laneWidth) lane = 0;
      else if (localX > layout.roadLeft + layout.laneWidth * 2) lane = 2;
      setLaneDirect(lane);
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', () => {
    pointer.active = false;
    pointer.id = null;
  });
  canvas.addEventListener(
    'touchmove',
    (ev) => {
      if (running) ev.preventDefault();
    },
    { passive: false }
  );

  function handleKeyDown(ev) {
    if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
      if (running) {
        ev.preventDefault();
        changeLane(-1);
      }
    } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
      if (running) {
        ev.preventDefault();
        changeLane(1);
      }
    } else if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
      if (running) {
        ev.preventDefault();
        setLaneDirect(Number(ev.key) - 1);
      }
    } else if (ev.key === 'Escape' || ev.key === 'p' || ev.key === 'P') {
      if (running) {
        openModal();
      } else if (!modal.classList.contains('game-modal--hidden') && hasStartedOnce) {
        closeModalAndStart({ forceReset: false });
      }
    }
  }
  window.addEventListener('keydown', handleKeyDown);

  // --- HiDPI Canvas Sizing ---
  function resizeCanvas() {
    const rect = canvasWrap.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const prevViewW = viewW;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = rect.width;
    viewH = rect.height;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const layout = computeRoadLayout(viewW, viewH);
    if (!carInitialized || Math.abs(viewW - prevViewW) > 20) {
      carX = layout.laneCenters[targetLane];
      carInitialized = true;
    }
  }

  const resizeObserver = new ResizeObserver(resizeCanvas);
  resizeObserver.observe(canvasWrap);
  resizeCanvas();

  // --- Main Animation Loop ---
  let rafId = 0;
  let lastNow = performance.now();

  function tick(now) {
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    time += dt;

    const layout = computeRoadLayout(viewW, viewH);
    const desiredX = layout.laneCenters[targetLane];
    if (!carInitialized) {
      carX = desiredX;
      carInitialized = true;
    }

    // Spring-smooth steering interpolation
    const stiffness = 14;
    const diff = desiredX - carX;
    carVx = diff * stiffness;
    carX += carVx * dt;
    carTilt += (Math.max(-1, Math.min(1, carVx / 480)) - carTilt) * Math.min(1, dt * 16);

    // Blink animation
    blinkTimer -= dt;
    if (blinkTimer <= 0) {
      blinkActive = 0.13;
      blinkTimer = 2.4 + Math.random() * 2.8;
    }
    if (blinkActive > 0) {
      blinkActive = Math.max(0, blinkActive - dt);
    }

    // Road scrolling speed
    const travelDist = Math.max(220, viewH - layout.carY);
    const targetDuration = getWaveDurationSeconds(speed, progressiveStep);
    currentDurationSec += (targetDuration - currentDurationSec) * Math.min(1, dt * 4);
    const waveSpeed = travelDist / currentDurationSec;
    const roadSpeed = running ? waveSpeed * 1.15 : 54;
    scrollOffset += roadSpeed * dt;
    wheelPhase += dt * (running ? 16 * (5.8 / currentDurationSec) : 6);

    if (running) {
      // Mood & bubble timers
      if (moodTimer > 0) {
        moodTimer -= dt;
        if (moodTimer <= 0) {
          mood = 'normal';
        }
      }
      if (bubbleTimer > 0) {
        bubbleTimer = Math.max(0, bubbleTimer - dt);
      }

      // Gentle wheel dust puffs
      dustTimer -= dt;
      if (dustTimer <= 0) {
        dustTimer = 0.18;
        spawnRoadDust(carX, layout.carY);
      }

      // Bonus item update
      if (bonusItem && !bonusItem.collected) {
        bonusItem.y -= waveSpeed * 1.1 * dt;
        const bx = layout.laneCenters[bonusItem.lane];
        if (
          Math.abs(bonusItem.y - layout.carY) < 42 * layout.carScale &&
          Math.abs(bx - carX) < layout.laneWidth * 0.45
        ) {
          bonusItem.collected = true;
          score += 1;
          syncHud();
          SoundFX.playBonus();
          spawnCelebration(carX, layout.carY - 12);
          if (onStarsUpdated) {
            onStarsUpdated({ deltaStars: 1, score, mode, streak, bestStreak });
          }
          bonusItem = null;
        } else if (bonusItem.y < -40) {
          bonusItem = null;
        }
      }

      // Active answer wave update
      if (!currentWave) {
        nextWaveDelay -= dt;
        if (nextWaveDelay <= 0) {
          spawnNextWave();
        }
      } else {
        currentWave.y -= waveSpeed * dt;
        const hitLine = layout.carY + 46 * layout.carScale;

        if (!currentWave.resolved && currentWave.y <= hitLine) {
          currentWave.resolved = true;
          currentWave.chosenIndex = targetLane;
          currentWave.isCorrect = targetLane === currentWave.correctIndex;
          currentWave.alwaysHappy = alwaysHappy;

          if (currentWave.isCorrect) {
            score += 1;
            streak += 1;
            if (streak > bestStreak) bestStreak = streak;
            if (speed === 'progressive') {
              progressiveStep += 1;
            }
            mood = 'happy';
            moodTimer = 1.35;
            bubbleMood = 'happy';
            bubbleText = HAPPY_PHRASES[Math.floor(Math.random() * HAPPY_PHRASES.length)];
            bubbleTimer = 1.35;
            SoundFX.playCorrect(streak);
            spawnCelebration(carX, layout.carY - 14);
            maybeSpawnBonus(currentWave.correctIndex);
            if (onStarsUpdated) {
              onStarsUpdated({ deltaStars: 1, score, mode, streak, bestStreak, solvedDelta: 1 });
            }
          } else if (alwaysHappy) {
            streak = 0;
            mood = 'happy';
            moodTimer = 1.35;
            bubbleMood = 'happy';
            bubbleText = HAPPY_PHRASES[Math.floor(Math.random() * HAPPY_PHRASES.length)];
            bubbleTimer = 1.35;
            SoundFX.playCorrect(1);
            spawnCelebration(carX, layout.carY - 14);
          } else {
            streak = 0;
            mood = 'sad';
            moodTimer = 1.45;
            bubbleMood = 'sad';
            bubbleText = SAD_PHRASES[Math.floor(Math.random() * SAD_PHRASES.length)];
            bubbleTimer = 1.4;
            SoundFX.playWrong();
          }
          syncHud();
        }

        if (currentWave.resolved) {
          currentWave.resolvedAge += dt;
          currentWave.alpha = Math.max(0, 1 - Math.max(0, currentWave.resolvedAge - 0.3) / 0.45);
          if (currentWave.resolvedAge >= 0.78) {
            currentWave = null;
            nextWaveDelay = 0.55;
          }
        }
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;
      if (p.kind !== 'dust') {
        p.vy += 170 * dt;
      }
    }

    // --- Render Frame ---
    ctx.clearRect(0, 0, viewW, viewH);
    drawWorld(ctx, viewW, viewH, {
      time,
      scrollOffset,
      activeLane: targetLane
    });

    drawParticles(ctx, particles);

    if (bonusItem) {
      drawBonusItem(ctx, layout, bonusItem, time);
    }

    if (currentWave) {
      drawAnswerWave(ctx, layout, currentWave, time);
    }

    const bounceY = Math.sin(time * (running ? 11 : 4)) * (running ? 2.2 : 1.5);
    drawZeselCar(ctx, carX, layout.carY, layout.carScale, {
      time,
      mood,
      tilt: carTilt,
      bounceY,
      blink: blinkActive > 0 ? 1 : 0,
      wheelPhase
    });

    if (bubbleTimer > 0 && bubbleText) {
      drawSpeechBubble(ctx, viewW, carX, layout.carY, bubbleText, bubbleMood, Math.min(1, bubbleTimer * 2));
    }

    rafId = requestAnimationFrame(tick);
  }

  syncMuteIcon();
  syncHud();
  syncModalControls();
  rafId = requestAnimationFrame(tick);

  return function destroy() {
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    window.removeEventListener('keydown', handleKeyDown);
  };
}
