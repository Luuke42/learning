import { SoundFX } from '../../audio.js';
import {
  DIRECTIONS,
  generateTurtlePuzzle,
  simulateTurtlePath
} from './data.js';
import { drawTurtleBoard } from './renderer.js';

const ALWAYS_HAPPY_KEY = 'lernwelt_turtle_always_happy_v1';

export function mountSchildkroeteGame(container, { initialMode = 'step', onBack, onStarsUpdated }) {
  let mode = initialMode === 'plan' ? 'plan' : 'step';
  let gridSize = 4;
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

  let puzzle = generateTurtlePuzzle(gridSize, 2);
  let turtleX = puzzle.start.x;
  let turtleY = puzzle.start.y;
  let displayX = puzzle.start.x;
  let displayY = puzzle.start.y;
  let turtleDir = 'right';
  let bonusCollected = false;

  let queuedDirs = [];
  let runningPlan = false;
  let inputLocked = false;
  let planTimers = [];
  let nextTimeout = null;

  let mood = 'normal';
  let moodTimer = 0;
  let time = 0;
  let blinkTimer = 2.4;
  let blinkActive = 0;
  const particles = [];

  container.innerHTML = `
    <div class="game-shell">
      <div class="game-screen game-screen--meadow">
        <header class="game-hud">
          <div class="hud-group">
            <button type="button" class="hud-btn" id="turtleBackBtn" aria-label="Zurück">←</button>
            <div class="hud-pill"><span>⭐</span><span id="turtleScoreVal">0</span></div>
            <div class="hud-pill hud-pill--streak"><span>🔥</span><span id="turtleStreakVal">0</span></div>
          </div>
          <div class="hud-group">
            <button type="button" class="hud-btn" id="turtleMuteBtn" aria-label="Ton"></button>
            <button type="button" class="hud-btn" id="turtleSettingsBtn" aria-label="Einstellungen">⚙️</button>
          </div>
        </header>

        <div class="task-banner-wrap">
          <div class="task-card" id="turtleTaskCard">
            <span class="task-card__mode-tag" id="turtleModeTag">Direkt</span>
            <span class="task-card__speed-tag" id="turtleGridTag">4×4</span>
            <div class="task-card__text" id="turtleTaskText">Führe die Schildkröte zum Ziel!</div>
          </div>
        </div>

        <div class="split-body">
          <div class="canvas-wrap" id="turtleCanvasWrap">
            <canvas id="turtleCanvas" class="game-canvas"></canvas>
          </div>

          <div class="clock-footer">
            <div class="plan-queue" id="turtlePlanQueue" hidden></div>

            <div class="dpad-grid" id="turtleDpad">
              <div class="dpad-spacer"></div>
              <button type="button" class="dpad-btn" data-dir="up">⬆️ Oben</button>
              <div class="dpad-spacer"></div>
              <button type="button" class="dpad-btn" data-dir="left">⬅️ Links</button>
              <button type="button" class="dpad-btn" data-dir="down">⬇️ Unten</button>
              <button type="button" class="dpad-btn" data-dir="right">➡️ Rechts</button>
            </div>

            <div id="turtlePlanControls" hidden style="margin-top:8px;">
              <div class="clock-nudge-row">
                <button type="button" class="clock-nudge-btn clock-nudge-btn--min" id="turtleUndoBtn">↩️ Zurück</button>
                <button type="button" class="clock-nudge-btn clock-nudge-btn--hour" id="turtleClearBtn">🗑️ Leeren</button>
              </div>
              <button type="button" class="clock-check-btn" id="turtleRunBtn" style="margin-top:8px;">Loslaufen! ▶️</button>
            </div>
          </div>
        </div>

        <div class="game-modal" id="turtleModal" role="dialog" aria-modal="true" aria-labelledby="turtleModalTitle">
          <div class="modal-card">
            <div class="modal-header">
              <div>
                <h2 class="modal-title" id="turtleModalTitle">Wege-Schildkröte 🐢🥬</h2>
                <p class="modal-subtitle">Steuere die Schildkröte sicher um Steine und Pfützen herum!</p>
              </div>
            </div>

            <div class="setting-group">
              <span class="setting-label">Spielmodus</span>
              <div class="segmented">
                <button type="button" class="seg-btn" data-turtle-mode="step">🥬 Direkt führen</button>
                <button type="button" class="seg-btn" data-turtle-mode="plan">🧭 Weg planen</button>
              </div>
            </div>

            <div class="setting-group">
              <span class="setting-label">Wiesengröße</span>
              <div class="segmented">
                <button type="button" class="seg-btn" data-turtle-size="4">4×4 Leicht</button>
                <button type="button" class="seg-btn" data-turtle-size="5">5×5 Groß</button>
              </div>
            </div>

            <div class="toggle-row">
              <span>😊 Schildkröte freut sich immer</span>
              <button type="button" class="toggle-switch" id="turtleAlwaysHappyBtn">Aus</button>
            </div>

            <div class="toggle-row">
              <span>🔊 Richtungen vorlesen</span>
              <button type="button" class="toggle-switch" id="turtleAutoSpeakBtn">Aus</button>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-primary" id="turtlePlayBtn">Loskrabbeln! 🐢</button>
              <button type="button" class="btn-secondary" id="turtleRestartBtn" hidden>Neue Runde starten</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const backBtn = container.querySelector('#turtleBackBtn');
  const muteBtn = container.querySelector('#turtleMuteBtn');
  const settingsBtn = container.querySelector('#turtleSettingsBtn');
  const scoreValEl = container.querySelector('#turtleScoreVal');
  const streakValEl = container.querySelector('#turtleStreakVal');
  const taskCardEl = container.querySelector('#turtleTaskCard');
  const modeTagEl = container.querySelector('#turtleModeTag');
  const gridTagEl = container.querySelector('#turtleGridTag');
  const taskTextEl = container.querySelector('#turtleTaskText');
  const canvasWrap = container.querySelector('#turtleCanvasWrap');
  const canvas = container.querySelector('#turtleCanvas');
  const planQueueEl = container.querySelector('#turtlePlanQueue');
  const dpadBtns = Array.from(container.querySelectorAll('[data-dir]'));
  const planControlsEl = container.querySelector('#turtlePlanControls');
  const undoBtn = container.querySelector('#turtleUndoBtn');
  const clearBtn = container.querySelector('#turtleClearBtn');
  const runBtn = container.querySelector('#turtleRunBtn');
  const modal = container.querySelector('#turtleModal');
  const alwaysHappyBtn = container.querySelector('#turtleAlwaysHappyBtn');
  const autoSpeakBtn = container.querySelector('#turtleAutoSpeakBtn');
  const playBtn = container.querySelector('#turtlePlayBtn');
  const restartBtn = container.querySelector('#turtleRestartBtn');
  const ctx = canvas.getContext('2d');

  let viewW = 360;
  let viewH = 340;

  function clearAllTimers() {
    clearTimeout(nextTimeout);
    planTimers.forEach((id) => clearTimeout(id));
    planTimers = [];
  }

  function syncMuteIcon() {
    muteBtn.textContent = SoundFX.isMuted() ? '🔇' : '🔊';
  }

  function popTask() {
    taskCardEl.classList.remove('task-card--pop');
    void taskCardEl.offsetWidth;
    taskCardEl.classList.add('task-card--pop');
  }

  function syncHud() {
    scoreValEl.textContent = String(score);
    streakValEl.textContent = String(streak);
    modeTagEl.textContent = mode === 'plan' ? 'Weg planen' : 'Direkt';
    gridTagEl.textContent = `${gridSize}×${gridSize}`;
  }

  function syncPlanQueue() {
    planQueueEl.hidden = mode !== 'plan';
    planControlsEl.hidden = mode !== 'plan';
    if (mode !== 'plan') return;

    if (queuedDirs.length === 0) {
      planQueueEl.innerHTML = '<span class="plan-queue__empty">Tippe Pfeile für den Weg!</span>';
    } else {
      planQueueEl.innerHTML = queuedDirs
        .map((id) => `<span class="plan-chip">${DIRECTIONS[id].arrow}</span>`)
        .join('');
    }
    const disabled = inputLocked || runningPlan;
    dpadBtns.forEach((b) => (b.disabled = disabled));
    undoBtn.disabled = disabled || queuedDirs.length === 0;
    clearBtn.disabled = disabled || queuedDirs.length === 0;
    runBtn.disabled = disabled || queuedDirs.length === 0;
  }

  function syncModalControls() {
    container.querySelectorAll('[data-turtle-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.turtleMode === mode);
    });
    container.querySelectorAll('[data-turtle-size]').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.turtleSize) === gridSize);
    });
    alwaysHappyBtn.classList.toggle('is-on', alwaysHappy);
    alwaysHappyBtn.textContent = alwaysHappy ? 'An' : 'Aus';
    autoSpeakBtn.classList.toggle('is-on', autoSpeak);
    autoSpeakBtn.textContent = autoSpeak ? 'An' : 'Aus';
    playBtn.textContent = hasStartedOnce ? 'Weiterkrabbeln! 🐢' : 'Loskrabbeln! 🐢';
    restartBtn.hidden = !hasStartedOnce;
  }

  function spawnConfetti() {
    const colors = ['#ffd95a', '#70d080', '#ff94a8', '#7ac7f6'];
    for (let i = 0; i < 20; i++) {
      const a = (Math.PI * 2 * i) / 20;
      const spd = 65 + Math.random() * 125;
      particles.push({
        x: viewW * 0.5,
        y: viewH * 0.5,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        size: 4 + Math.random() * 4,
        color: colors[i % colors.length],
        life: 0.9 + Math.random() * 0.35,
        maxLife: 1.25
      });
    }
  }

  function loadNextPuzzle() {
    clearAllTimers();
    inputLocked = false;
    runningPlan = false;
    queuedDirs = [];
    const obstaclesCount = gridSize === 5 ? 4 : 2;
    puzzle = generateTurtlePuzzle(gridSize, obstaclesCount);
    turtleX = puzzle.start.x;
    turtleY = puzzle.start.y;
    displayX = turtleX;
    displayY = turtleY;
    turtleDir = 'right';
    bonusCollected = false;

    taskTextEl.textContent = `Führe die Schildkröte zu ${puzzle.goalEmoji}!`;
    popTask();
    syncHud();
    syncPlanQueue();
    dpadBtns.forEach((b) => (b.disabled = false));
  }

  function celebrateGoal(extraBonus = false) {
    inputLocked = true;
    const gain = extraBonus ? 2 : 1;
    score += gain;
    streak += 1;
    if (streak > bestStreak) bestStreak = streak;
    mood = 'happy';
    moodTimer = 1.35;
    taskTextEl.textContent = extraBonus ? 'Lecker + Blume! +2 ⭐' : 'Geschafft! Lecker! ⭐';
    SoundFX.playCorrect(streak);
    spawnConfetti();
    syncHud();
    if (onStarsUpdated) {
      onStarsUpdated({ deltaStars: gain, score, mode, streak, bestStreak, solvedDelta: 1 });
    }
    nextTimeout = setTimeout(() => {
      if (running) loadNextPuzzle();
    }, 1300);
  }

  function handleBump() {
    streak = 0;
    syncHud();
    if (alwaysHappy) {
      mood = 'happy';
      moodTimer = 1.1;
      taskTextEl.textContent = 'Hoppla, anderer Weg!';
      SoundFX.playCorrect(1);
    } else {
      mood = 'sad';
      moodTimer = 1.1;
      taskTextEl.textContent = 'Oh, da ist ein Hindernis!';
      SoundFX.playWrong();
    }
  }

  function handleDirTap(dirId) {
    if (!running || inputLocked || runningPlan) return;
    SoundFX.unlock();
    const d = DIRECTIONS[dirId];
    if (!d) return;

    if (autoSpeak) {
      SoundFX.speakGerman(d.label);
    }

    if (mode === 'plan') {
      if (queuedDirs.length >= 12) return;
      queuedDirs.push(dirId);
      SoundFX.playClick();
      syncPlanQueue();
      return;
    }

    turtleDir = dirId;
    const nx = turtleX + d.dx;
    const ny = turtleY + d.dy;
    const hitObstacle = puzzle.obstacles.some((o) => o.x === nx && o.y === ny);
    if (nx < 0 || nx >= puzzle.size || ny < 0 || ny >= puzzle.size || hitObstacle) {
      handleBump();
      return;
    }

    turtleX = nx;
    turtleY = ny;
    SoundFX.playSwipe();

    if (puzzle.bonus && !bonusCollected && turtleX === puzzle.bonus.x && turtleY === puzzle.bonus.y) {
      bonusCollected = true;
      SoundFX.playBonus();
      spawnConfetti();
    }

    if (turtleX === puzzle.goal.x && turtleY === puzzle.goal.y) {
      celebrateGoal(bonusCollected);
    }
  }

  function handleRunPlan() {
    if (!running || inputLocked || runningPlan || queuedDirs.length === 0) return;
    SoundFX.unlock();
    runningPlan = true;
    syncPlanQueue();

    const sim = simulateTurtlePath(puzzle, queuedDirs);
    const steps = sim.states.slice(1);

    steps.forEach((st, idx) => {
      const id = setTimeout(() => {
        if (!running) return;
        turtleX = st.x;
        turtleY = st.y;
        turtleDir = st.dir;
        SoundFX.playSwipe();
        if (puzzle.bonus && !bonusCollected && turtleX === puzzle.bonus.x && turtleY === puzzle.bonus.y) {
          bonusCollected = true;
          SoundFX.playBonus();
        }
      }, 220 + idx * 360);
      planTimers.push(id);
    });

    const endDelay = 220 + steps.length * 360 + 180;
    const endId = setTimeout(() => {
      if (!running) return;
      runningPlan = false;
      if (sim.reachedGoal) {
        celebrateGoal(sim.collectedBonus);
      } else {
        handleBump();
        const resetId = setTimeout(() => {
          if (!running) return;
          turtleX = puzzle.start.x;
          turtleY = puzzle.start.y;
          turtleDir = 'right';
          bonusCollected = false;
          taskTextEl.textContent = `Führe die Schildkröte zu ${puzzle.goalEmoji}!`;
          syncPlanQueue();
        }, 900);
        planTimers.push(resetId);
      }
    }, endDelay);
    planTimers.push(endId);
  }

  let openedMode = mode;
  let openedSize = gridSize;

  function openModal() {
    running = false;
    openedMode = mode;
    openedSize = gridSize;
    clearAllTimers();
    syncModalControls();
    modal.classList.remove('game-modal--hidden');
  }

  function resetRound() {
    score = 0;
    streak = 0;
    mood = 'normal';
    particles.length = 0;
    loadNextPuzzle();
  }

  function closeModalAndStart({ forceReset = false } = {}) {
    SoundFX.unlock();
    SoundFX.playClick();
    modal.classList.add('game-modal--hidden');
    running = true;

    if (!hasStartedOnce || forceReset) {
      hasStartedOnce = true;
      resetRound();
    } else if (mode !== openedMode || gridSize !== openedSize || inputLocked) {
      loadNextPuzzle();
    } else {
      syncHud();
      syncPlanQueue();
    }
  }

  backBtn.addEventListener('click', () => {
    SoundFX.playClick();
    if (onBack) onBack();
  });
  muteBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.toggleMute();
    syncMuteIcon();
    if (!SoundFX.isMuted()) SoundFX.playClick();
  });
  settingsBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.playClick();
    openModal();
  });

  dpadBtns.forEach((btn) => btn.addEventListener('click', () => handleDirTap(btn.dataset.dir)));
  undoBtn.addEventListener('click', () => {
    if (!running || inputLocked || runningPlan || queuedDirs.length === 0) return;
    SoundFX.unlock();
    queuedDirs.pop();
    SoundFX.playClick();
    syncPlanQueue();
  });
  clearBtn.addEventListener('click', () => {
    if (!running || inputLocked || runningPlan || queuedDirs.length === 0) return;
    SoundFX.unlock();
    queuedDirs = [];
    SoundFX.playClick();
    syncPlanQueue();
  });
  runBtn.addEventListener('click', handleRunPlan);

  container.querySelectorAll('[data-turtle-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      mode = btn.dataset.turtleMode === 'plan' ? 'plan' : 'step';
      syncModalControls();
    });
  });
  container.querySelectorAll('[data-turtle-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      gridSize = Number(btn.dataset.turtleSize) === 5 ? 5 : 4;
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

  function handleKeyDown(ev) {
    if (ev.key === 'Escape' || ev.key === 'p' || ev.key === 'P') {
      if (running) openModal();
      else if (!modal.classList.contains('game-modal--hidden') && hasStartedOnce) {
        closeModalAndStart({ forceReset: false });
      }
      return;
    }
    if (!running || inputLocked || runningPlan) return;
    if (ev.key === 'ArrowUp' || ev.key === 'w') {
      ev.preventDefault();
      handleDirTap('up');
    } else if (ev.key === 'ArrowDown' || ev.key === 's') {
      ev.preventDefault();
      handleDirTap('down');
    } else if (ev.key === 'ArrowLeft' || ev.key === 'a') {
      ev.preventDefault();
      handleDirTap('left');
    } else if (ev.key === 'ArrowRight' || ev.key === 'd') {
      ev.preventDefault();
      handleDirTap('right');
    } else if (ev.key === 'Enter' && mode === 'plan') {
      ev.preventDefault();
      handleRunPlan();
    }
  }
  window.addEventListener('keydown', handleKeyDown);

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

  let rafId = 0;
  let lastNow = performance.now();

  function tick(now) {
    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    time += dt;

    blinkTimer -= dt;
    if (blinkTimer <= 0) {
      blinkActive = 0.14;
      blinkTimer = 2.2 + Math.random() * 2.5;
    }
    if (blinkActive > 0) blinkActive = Math.max(0, blinkActive - dt);

    if (moodTimer > 0) {
      moodTimer -= dt;
      if (moodTimer <= 0) mood = 'normal';
    }

    displayX += (turtleX - displayX) * Math.min(1, dt * 16);
    displayY += (turtleY - displayY) * Math.min(1, dt * 16);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 150 * dt;
    }

    ctx.clearRect(0, 0, viewW, viewH);
    drawTurtleBoard(ctx, viewW, viewH, time, {
      puzzle,
      turtleX: displayX,
      turtleY: displayY,
      turtleDir,
      queuedDirs: mode === 'plan' ? queuedDirs : [],
      bonusCollected,
      mood,
      blink: blinkActive > 0 ? 1 : 0,
      particles
    });
    rafId = requestAnimationFrame(tick);
  }

  syncMuteIcon();
  syncHud();
  syncPlanQueue();
  syncModalControls();
  rafId = requestAnimationFrame(tick);

  return function destroy() {
    clearAllTimers();
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    window.removeEventListener('keydown', handleKeyDown);
  };
}
