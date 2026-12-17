import { SoundFX } from '../../audio.js';
import {
  CLOCK_LEVELS,
  stepClockTime,
  formatGermanTime,
  generateClockQuestion
} from './data.js';
import {
  computeClockLayout,
  drawOwlBackdrop,
  drawOwl,
  drawClock,
  drawClockParticles,
  drawOwlBubble
} from './renderer.js';

const ALWAYS_HAPPY_KEY = 'lernwelt_owl_always_happy_v1';
const HAPPY_PHRASES = ['Schuhu! Super!', 'Genau richtig!', 'Prima!', 'Klasse!', 'Toll gemacht!'];
const SAD_PHRASES = ['Schau genau hin!', 'Fast richtig!', 'Nächste Uhr!'];

export function mountUhrzeitGame(container, { initialMode = 'read', onBack, onStarsUpdated }) {
  let mode = initialMode === 'set' ? 'set' : 'read';
  let level = 'full';
  let autoSpeak = false;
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

  let currentQ = generateClockQuestion(level);
  const recentKeys = [currentQ.target.key];

  // User-adjustable clock state in "set" mode
  let setHour = 12;
  let setMinute = 0;

  // Smooth animated hand position (total minutes in 0..719)
  let displayTotalMin = 0;

  let inputLocked = false;
  let questionTimeout = null;
  let feedbackState = 'none';

  let mood = 'normal';
  let moodTimer = 0;
  let bubbleText = '';
  let bubbleTimer = 0;
  let bubbleMood = 'normal';

  let time = 0;
  let blinkTimer = 2.5;
  let blinkActive = 0;
  let draggingHand = null;
  let dragPointerId = null;

  const particles = [];

  container.innerHTML = `
    <div class="game-shell">
      <div class="game-screen game-screen--owl">
        <header class="game-hud">
          <div class="hud-group">
            <button type="button" class="hud-btn" id="owlBackBtn" aria-label="Zurück zur Startseite">←</button>
            <div class="hud-pill" aria-label="Gesammelte Sterne">
              <span>⭐</span>
              <span id="owlScoreVal">0</span>
            </div>
            <div class="hud-pill hud-pill--streak" aria-label="Serie">
              <span>🔥</span>
              <span id="owlStreakVal">0</span>
            </div>
          </div>
          <div class="hud-group">
            <button type="button" class="hud-btn" id="owlMuteBtn" aria-label="Ton an oder aus"></button>
            <button type="button" class="hud-btn" id="owlSettingsBtn" aria-label="Einstellungen">⚙️</button>
          </div>
        </header>

        <div class="task-banner-wrap">
          <div class="task-card" id="owlTaskCard">
            <span class="task-card__mode-tag" id="owlModeTag">Ablesen</span>
            <span class="task-card__speed-tag" id="owlLevelTag">Volle Std.</span>
            <div class="task-card__text" id="owlTaskText">Wie spät ist es?</div>
            <button type="button" class="task-card__speak" id="owlSpeakBtn" aria-label="Uhrzeit vorlesen">🔊</button>
          </div>
        </div>

        <div class="owl-body">
          <div class="canvas-wrap" id="owlCanvasWrap">
            <canvas id="owlCanvas"></canvas>
          </div>

          <div class="clock-footer">
            <div class="clock-choices" id="owlChoices">
              <button type="button" class="clock-choice-btn" data-choice-idx="0"></button>
              <button type="button" class="clock-choice-btn" data-choice-idx="1"></button>
              <button type="button" class="clock-choice-btn" data-choice-idx="2"></button>
            </div>

            <div class="clock-set-controls" id="owlSetControls" hidden>
              <div class="clock-nudge-row">
                <button type="button" class="clock-nudge-btn clock-nudge-btn--hour" id="owlHourMinusBtn">− 1 Std</button>
                <button type="button" class="clock-nudge-btn clock-nudge-btn--hour" id="owlHourPlusBtn">+ 1 Std</button>
                <button type="button" class="clock-nudge-btn clock-nudge-btn--min" id="owlMinMinusBtn">− Min</button>
                <button type="button" class="clock-nudge-btn clock-nudge-btn--min" id="owlMinPlusBtn">+ Min</button>
              </div>
              <button type="button" class="clock-check-btn" id="owlCheckBtn">Prüfen! ✓</button>
            </div>
          </div>
        </div>

        <div class="game-modal" id="owlModal" role="dialog" aria-modal="true" aria-labelledby="owlModalTitle">
          <div class="modal-card">
            <div class="modal-header">
              <div>
                <h2 class="modal-title" id="owlModalTitle">Die Uhrzeit-Eule 🦉🕐</h2>
                <p class="modal-subtitle">Lerne mit der weisen Eule die Uhr zu lesen und zu stellen!</p>
              </div>
            </div>

            <div class="setting-group">
              <span class="setting-label">Spielmodus</span>
              <div class="segmented">
                <button type="button" class="seg-btn" data-owl-mode="read">🕐 Uhr ablesen</button>
                <button type="button" class="seg-btn" data-owl-mode="set">✋ Uhr stellen</button>
              </div>
            </div>

            <div class="setting-group">
              <span class="setting-label">Schwierigkeit</span>
              <div class="segmented segmented--grid2">
                <button type="button" class="seg-btn" data-owl-level="full">${CLOCK_LEVELS.full.label}</button>
                <button type="button" class="seg-btn" data-owl-level="half">${CLOCK_LEVELS.half.label}</button>
                <button type="button" class="seg-btn" data-owl-level="quarter">${CLOCK_LEVELS.quarter.label}</button>
                <button type="button" class="seg-btn" data-owl-level="five">${CLOCK_LEVELS.five.label}</button>
              </div>
            </div>

            <div class="toggle-row">
              <span>😊 Eule freut sich immer</span>
              <button type="button" class="toggle-switch" id="owlAlwaysHappyBtn">Aus</button>
            </div>

            <div class="toggle-row">
              <span>🔊 Zeit automatisch vorlesen</span>
              <button type="button" class="toggle-switch" id="owlAutoSpeakBtn">Aus</button>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-primary" id="owlPlayBtn">Los geht's! 🦉</button>
              <button type="button" class="btn-secondary" id="owlRestartBtn" hidden>Neue Runde starten</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const backBtn = container.querySelector('#owlBackBtn');
  const muteBtn = container.querySelector('#owlMuteBtn');
  const settingsBtn = container.querySelector('#owlSettingsBtn');
  const scoreValEl = container.querySelector('#owlScoreVal');
  const streakValEl = container.querySelector('#owlStreakVal');
  const taskCardEl = container.querySelector('#owlTaskCard');
  const modeTagEl = container.querySelector('#owlModeTag');
  const levelTagEl = container.querySelector('#owlLevelTag');
  const taskTextEl = container.querySelector('#owlTaskText');
  const speakBtn = container.querySelector('#owlSpeakBtn');
  const canvasWrap = container.querySelector('#owlCanvasWrap');
  const canvas = container.querySelector('#owlCanvas');
  const choicesWrap = container.querySelector('#owlChoices');
  const choiceBtns = Array.from(container.querySelectorAll('.clock-choice-btn'));
  const setControlsWrap = container.querySelector('#owlSetControls');
  const hourMinusBtn = container.querySelector('#owlHourMinusBtn');
  const hourPlusBtn = container.querySelector('#owlHourPlusBtn');
  const minMinusBtn = container.querySelector('#owlMinMinusBtn');
  const minPlusBtn = container.querySelector('#owlMinPlusBtn');
  const checkBtn = container.querySelector('#owlCheckBtn');
  const modal = container.querySelector('#owlModal');
  const alwaysHappyBtn = container.querySelector('#owlAlwaysHappyBtn');
  const autoSpeakBtn = container.querySelector('#owlAutoSpeakBtn');
  const playBtn = container.querySelector('#owlPlayBtn');
  const restartBtn = container.querySelector('#owlRestartBtn');
  const ctx = canvas.getContext('2d');

  let viewW = 360;
  let viewH = 340;

  function syncMuteIcon() {
    muteBtn.textContent = SoundFX.isMuted() ? '🔇' : '🔊';
  }

  function popTaskBanner() {
    taskCardEl.classList.remove('task-card--pop');
    void taskCardEl.offsetWidth;
    taskCardEl.classList.add('task-card--pop');
  }

  function syncHud() {
    scoreValEl.textContent = String(score);
    streakValEl.textContent = String(streak);
    modeTagEl.textContent = mode === 'set' ? 'Stellen' : 'Ablesen';
    levelTagEl.textContent = CLOCK_LEVELS[level].label;
  }

  function syncFooterControls() {
    choicesWrap.hidden = mode !== 'read';
    setControlsWrap.hidden = mode !== 'set';

    if (mode === 'read') {
      choiceBtns.forEach((btn, idx) => {
        const opt = currentQ.options[idx];
        btn.disabled = inputLocked;
        btn.innerHTML = `
          <span class="clock-choice-btn__spoken">${opt.spoken}</span>
          <span class="clock-choice-btn__digital">${opt.digital}</span>
        `;
      });
    } else {
      const stepMin = CLOCK_LEVELS[level].stepMinutes;
      const showMin = level !== 'full';
      minMinusBtn.hidden = !showMin;
      minPlusBtn.hidden = !showMin;
      if (showMin) {
        minMinusBtn.textContent = `− ${stepMin} Min`;
        minPlusBtn.textContent = `+ ${stepMin} Min`;
      }
      checkBtn.disabled = inputLocked;
    }
  }

  function syncModalControls() {
    container.querySelectorAll('[data-owl-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.owlMode === mode);
    });
    container.querySelectorAll('[data-owl-level]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.owlLevel === level);
    });

    alwaysHappyBtn.classList.toggle('is-on', alwaysHappy);
    alwaysHappyBtn.textContent = alwaysHappy ? 'An' : 'Aus';

    autoSpeakBtn.classList.toggle('is-on', autoSpeak);
    autoSpeakBtn.textContent = autoSpeak ? 'An' : 'Aus';

    playBtn.textContent = hasStartedOnce ? 'Weiterlernen! 🦉' : "Los geht's! 🦉";
    restartBtn.hidden = !hasStartedOnce;
  }

  function clearChoiceClasses() {
    choiceBtns.forEach((btn) => {
      btn.classList.remove('is-correct', 'is-wrong', 'is-gentle');
    });
  }

  function pickStartingSetHands(target) {
    // Start a few steps away from target so the child always gets to turn the hands
    const delta = level === 'full' ? 180 : CLOCK_LEVELS[level].stepMinutes * 3;
    const shifted = stepClockTime(target.hour, target.minute, delta);
    setHour = shifted.hour;
    setMinute = shifted.minute;
  }

  function loadNextQuestion({ resetDisplay = false } = {}) {
    clearTimeout(questionTimeout);
    inputLocked = false;
    feedbackState = 'none';
    clearChoiceClasses();

    currentQ = generateClockQuestion(level, recentKeys);
    recentKeys.push(currentQ.target.key);
    if (recentKeys.length > 10) recentKeys.shift();

    if (mode === 'set') {
      pickStartingSetHands(currentQ.target);
      if (resetDisplay) {
        displayTotalMin = (setHour % 12) * 60 + setMinute;
      }
      taskTextEl.textContent = `Stelle ein: ${currentQ.target.spoken} (${currentQ.target.digital})`;
    } else {
      if (resetDisplay) {
        displayTotalMin = (currentQ.target.hour % 12) * 60 + currentQ.target.minute;
      }
      taskTextEl.textContent = 'Wie spät ist es?';
    }

    popTaskBanner();
    syncHud();
    syncFooterControls();

    if (autoSpeak) {
      if (mode === 'set') {
        SoundFX.speakGerman(`Stelle ${currentQ.target.speakText} ein`);
      } else {
        SoundFX.speakGerman('Wie spät ist es?');
      }
    }
  }

  function resetRound() {
    score = 0;
    streak = 0;
    mood = 'normal';
    moodTimer = 0;
    bubbleText = '';
    bubbleTimer = 0;
    particles.length = 0;
    loadNextQuestion({ resetDisplay: true });
  }

  function spawnCelebration(cx, cy) {
    const colors = ['#ffd95a', '#ff7c70', '#69c979', '#7ac7f6', '#f79ab8'];
    for (let i = 0; i < 22; i++) {
      const angle = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.25;
      const spd = 70 + Math.random() * 140;
      particles.push({
        kind: i % 2 === 0 ? 'star' : 'petal',
        x: cx + (Math.random() - 0.5) * 26,
        y: cy + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 55,
        size: 5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 7,
        color: colors[i % colors.length],
        life: 0.9 + Math.random() * 0.4,
        maxLife: 1.3
      });
    }
  }

  function celebrateSuccess() {
    const layout = computeClockLayout(viewW, viewH);
    score += 1;
    streak += 1;
    if (streak > bestStreak) bestStreak = streak;
    feedbackState = 'correct';
    mood = 'happy';
    moodTimer = 1.4;
    bubbleMood = 'happy';
    bubbleText = HAPPY_PHRASES[Math.floor(Math.random() * HAPPY_PHRASES.length)];
    bubbleTimer = 1.4;
    SoundFX.playCorrect(streak);
    spawnCelebration(layout.owlX, layout.owlY);
    spawnCelebration(layout.cx, layout.cy - layout.radius * 0.2);
    syncHud();
    if (onStarsUpdated) {
      onStarsUpdated({ deltaStars: 1, score, mode, streak, bestStreak, solvedDelta: 1 });
    }
  }

  function handleReadChoice(chosenIdx) {
    if (!running || inputLocked) return;
    SoundFX.unlock();
    inputLocked = true;
    const isCorrect = chosenIdx === currentQ.correctIndex;

    if (isCorrect) {
      choiceBtns[chosenIdx].classList.add('is-correct');
      celebrateSuccess();
    } else {
      streak = 0;
      choiceBtns[chosenIdx].classList.add(alwaysHappy ? 'is-gentle' : 'is-wrong');
      choiceBtns[currentQ.correctIndex].classList.add('is-correct');
      if (alwaysHappy) {
        const layout = computeClockLayout(viewW, viewH);
        mood = 'happy';
        moodTimer = 1.45;
        bubbleMood = 'happy';
        bubbleText = HAPPY_PHRASES[Math.floor(Math.random() * HAPPY_PHRASES.length)];
        bubbleTimer = 1.45;
        SoundFX.playCorrect(1);
        spawnCelebration(layout.owlX, layout.owlY);
      } else {
        mood = 'sad';
        moodTimer = 1.5;
        bubbleMood = 'sad';
        bubbleText = `${currentQ.target.spoken}!`;
        bubbleTimer = 1.5;
        SoundFX.playWrong();
      }
      syncHud();
    }

    syncFooterControls();
    questionTimeout = setTimeout(() => {
      if (running) {
        loadNextQuestion();
      }
    }, isCorrect ? 1350 : 1650);
  }

  function handleSetCheck() {
    if (!running || inputLocked || mode !== 'set') return;
    SoundFX.unlock();

    const isCorrect = setHour === currentQ.target.hour && setMinute === currentQ.target.minute;
    if (isCorrect) {
      inputLocked = true;
      celebrateSuccess();
      syncFooterControls();
      questionTimeout = setTimeout(() => {
        if (running) {
          loadNextQuestion();
        }
      }, 1450);
      return;
    }

    const currentFormatted = formatGermanTime(setHour, setMinute);
    streak = 0;
    syncHud();

    if (alwaysHappy) {
      const layout = computeClockLayout(viewW, viewH);
      mood = 'happy';
      moodTimer = 1.45;
      bubbleMood = 'happy';
      bubbleText = `Das ist ${currentFormatted.spoken} -- weiter!`;
      bubbleTimer = 1.8;
      SoundFX.playCorrect(1);
      spawnCelebration(layout.owlX, layout.owlY);
    } else {
      mood = 'sad';
      moodTimer = 1.5;
      bubbleMood = 'sad';
      bubbleText = `Das ist ${currentFormatted.spoken}!`;
      bubbleTimer = 1.85;
      SoundFX.playWrong();
    }
  }

  function nudgeHands(deltaMinutes) {
    if (!running || inputLocked || mode !== 'set') return;
    SoundFX.unlock();
    const next = stepClockTime(setHour, setMinute, deltaMinutes);
    setHour = next.hour;
    setMinute = next.minute;
    SoundFX.playClick();
  }

  let openedMode = mode;
  let openedLevel = level;

  function openModal() {
    running = false;
    openedMode = mode;
    openedLevel = level;
    clearTimeout(questionTimeout);
    syncModalControls();
    modal.classList.remove('game-modal--hidden');
  }

  function closeModalAndStart({ forceReset = false } = {}) {
    SoundFX.unlock();
    SoundFX.playClick();
    modal.classList.add('game-modal--hidden');
    running = true;

    if (!hasStartedOnce || forceReset) {
      hasStartedOnce = true;
      resetRound();
    } else if (mode !== openedMode || level !== openedLevel || inputLocked) {
      loadNextQuestion({ resetDisplay: true });
    } else {
      if (mode === 'set') {
        taskTextEl.textContent = `Stelle ein: ${currentQ.target.spoken} (${currentQ.target.digital})`;
      } else {
        taskTextEl.textContent = 'Wie spät ist es?';
      }
      syncHud();
      syncFooterControls();
    }
  }

  // --- HUD & Modal Listeners ---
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
    if (mode === 'set') {
      SoundFX.speakGerman(`Stelle ${currentQ.target.speakText} ein`);
    } else {
      SoundFX.speakGerman('Wie spät ist es?');
    }
  });

  choiceBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => handleReadChoice(idx));
  });

  hourMinusBtn.addEventListener('click', () => nudgeHands(-60));
  hourPlusBtn.addEventListener('click', () => nudgeHands(60));
  minMinusBtn.addEventListener('click', () => nudgeHands(-CLOCK_LEVELS[level].stepMinutes));
  minPlusBtn.addEventListener('click', () => nudgeHands(CLOCK_LEVELS[level].stepMinutes));
  checkBtn.addEventListener('click', handleSetCheck);

  container.querySelectorAll('[data-owl-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      mode = btn.dataset.owlMode === 'set' ? 'set' : 'read';
      syncModalControls();
    });
  });

  container.querySelectorAll('[data-owl-level]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      level = btn.dataset.owlLevel;
      const step = CLOCK_LEVELS[level].stepMinutes;
      setMinute = level === 'full' ? 0 : Math.floor(setMinute / step) * step;
      syncModalControls();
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
    autoSpeak = !autoSpeak;
    syncModalControls();
  });

  playBtn.addEventListener('click', () => closeModalAndStart({ forceReset: false }));
  restartBtn.addEventListener('click', () => closeModalAndStart({ forceReset: true }));

  // --- Direct Touch/Pointer Clock Hand Dragging in "set" mode ---
  function updateHandFromPointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const layout = computeClockLayout(viewW, viewH);
    const dx = clientX - rect.left - layout.cx;
    const dy = clientY - rect.top - layout.cy;

    let angle = Math.atan2(dy, dx) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;

    if (draggingHand === 'hour') {
      let snappedHour = Math.round((angle / (Math.PI * 2)) * 12) % 12;
      if (snappedHour === 0) snappedHour = 12;
      if (snappedHour !== setHour) {
        setHour = snappedHour;
        SoundFX.playClick();
      }
      return;
    }

    if (draggingHand === 'minute') {
      const step = CLOCK_LEVELS[level].stepMinutes;
      if (step >= 60) return;
      const totalSteps = 60 / step;
      const rawStep = Math.round((angle / (Math.PI * 2)) * totalSteps) % totalSteps;
      const nextMin = (rawStep * step) % 60;
      if (nextMin !== setMinute) {
        const prevMin = setMinute;
        if (step === 30) {
          if (prevMin === 30 && nextMin === 0 && angle > Math.PI) {
            setHour = (setHour % 12) + 1;
          } else if (prevMin === 0 && nextMin === 30 && angle > Math.PI) {
            setHour = setHour === 1 ? 12 : setHour - 1;
          }
        } else {
          if (prevMin - nextMin > 30) {
            setHour = (setHour % 12) + 1;
          } else if (nextMin - prevMin > 30) {
            setHour = setHour === 1 ? 12 : setHour - 1;
          }
        }
        setMinute = nextMin;
        SoundFX.playClick();
      }
    }
  }

  canvas.addEventListener('pointerdown', (ev) => {
    if (!running || inputLocked || mode !== 'set') return;
    SoundFX.unlock();
    const rect = canvas.getBoundingClientRect();
    const layout = computeClockLayout(viewW, viewH);
    const dx = ev.clientX - rect.left - layout.cx;
    const dy = ev.clientY - rect.top - layout.cy;
    const dist = Math.hypot(dx, dy);

    if (dist <= layout.radius * 1.35) {
      draggingHand = level === 'full' || dist < layout.radius * 0.56 ? 'hour' : 'minute';
      dragPointerId = ev.pointerId;
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch {
        // Ignore synthetic capture errors
      }
      updateHandFromPointer(ev.clientX, ev.clientY);
    }
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (!draggingHand || ev.pointerId !== dragPointerId) return;
    updateHandFromPointer(ev.clientX, ev.clientY);
  });

  canvas.addEventListener(
    'touchmove',
    (ev) => {
      if (draggingHand) ev.preventDefault();
    },
    { passive: false }
  );

  function stopDrag(ev) {
    if (ev.pointerId === dragPointerId) {
      draggingHand = null;
      dragPointerId = null;
    }
  }
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);

  function handleKeyDown(ev) {
    if (ev.key === 'Escape' || ev.key === 'p' || ev.key === 'P') {
      if (running) {
        openModal();
      } else if (!modal.classList.contains('game-modal--hidden') && hasStartedOnce) {
        closeModalAndStart({ forceReset: false });
      }
      return;
    }
    if (!running || inputLocked) return;

    if (mode === 'read') {
      if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
        ev.preventDefault();
        handleReadChoice(Number(ev.key) - 1);
      }
    } else if (mode === 'set') {
      const minStep = CLOCK_LEVELS[level].stepMinutes;
      if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        nudgeHands(-minStep);
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        nudgeHands(minStep);
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        nudgeHands(60);
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        nudgeHands(-60);
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        handleSetCheck();
      }
    }
  }
  window.addEventListener('keydown', handleKeyDown);

  // --- HiDPI Canvas Sizing ---
  function resizeCanvas() {
    const rect = canvasWrap.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = rect.width;
    viewH = rect.height;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const resizeObserver = new ResizeObserver(resizeCanvas);
  resizeObserver.observe(canvasWrap);
  resizeCanvas();

  // --- Animation Loop ---
  let rafId = 0;
  let lastNow = performance.now();

  function tick(now) {
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    time += dt;

    blinkTimer -= dt;
    if (blinkTimer <= 0) {
      blinkActive = 0.14;
      blinkTimer = 2.4 + Math.random() * 2.8;
    }
    if (blinkActive > 0) {
      blinkActive = Math.max(0, blinkActive - dt);
    }

    if (moodTimer > 0) {
      moodTimer -= dt;
      if (moodTimer <= 0) {
        mood = 'normal';
      }
    }
    if (bubbleTimer > 0) {
      bubbleTimer = Math.max(0, bubbleTimer - dt);
    }

    // Target hand position
    const targetH = mode === 'set' ? setHour : currentQ.target.hour;
    const targetM = mode === 'set' ? setMinute : currentQ.target.minute;
    const targetTotalMin = (targetH % 12) * 60 + targetM;
    let diff = targetTotalMin - displayTotalMin;
    while (diff > 360) diff -= 720;
    while (diff < -360) diff += 720;
    const interpSpeed = draggingHand ? 28 : mode === 'set' ? 20 : 12;
    displayTotalMin += diff * Math.min(1, dt * interpSpeed);
    const normMin = ((displayTotalMin % 720) + 720) % 720;
    const dispHour = Math.floor(normMin / 60) || 12;
    const dispMinute = normMin % 60;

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
      p.vy += 160 * dt;
    }

    const layout = computeClockLayout(viewW, viewH);
    ctx.clearRect(0, 0, viewW, viewH);
    drawOwlBackdrop(ctx, viewW, viewH, time, layout);

    const hopY = mood === 'happy' ? Math.abs(Math.sin(time * 10)) * -6 : Math.sin(time * 2.5) * 1.2;
    drawOwl(ctx, layout.owlX, layout.owlY, layout.owlScale, {
      time,
      mood,
      blink: blinkActive > 0 ? 1 : 0,
      hopY
    });

    drawClock(ctx, layout.cx, layout.cy, layout.radius, {
      hour: dispHour,
      minute: dispMinute,
      showFiveHelpers: level === 'quarter' || level === 'five',
      interactive: mode === 'set',
      activeHintHand: level === 'full' ? 'hour' : 'minute',
      draggingHand,
      feedback: feedbackState,
      time
    });

    drawClockParticles(ctx, particles);

    if (bubbleTimer > 0 && bubbleText) {
      drawOwlBubble(ctx, viewW, layout.owlX, layout.owlY, bubbleText, bubbleMood, Math.min(1, bubbleTimer * 2));
    }

    rafId = requestAnimationFrame(tick);
  }

  syncMuteIcon();
  syncHud();
  syncFooterControls();
  syncModalControls();
  displayTotalMin = (currentQ.target.hour % 12) * 60 + currentQ.target.minute;
  rafId = requestAnimationFrame(tick);

  return function destroy() {
    clearTimeout(questionTimeout);
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    window.removeEventListener('keydown', handleKeyDown);
  };
}
