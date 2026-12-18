import { SoundFX } from '../../audio.js';
import { generateLetterQuestion } from './data.js';
import { drawMeadowScene } from './renderer.js';

const ALWAYS_HAPPY_KEY = 'lernwelt_buchstaben_always_happy_v1';

export function mountBuchstabenGame(container, { initialMode = 'initial', onBack, onStarsUpdated }) {
  let mode = initialMode === 'case' ? 'case' : 'initial';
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

  let currentQ = generateLetterQuestion(mode);
  const recentKeys = [currentQ.key];
  let inputLocked = false;
  let solved = false;
  let mood = 'normal';
  let moodTimer = 0;
  let nextTimeout = null;
  let time = 0;
  const particles = [];

  container.innerHTML = `
    <div class="game-shell">
      <div class="game-screen game-screen--meadow">
        <header class="game-hud">
          <div class="hud-group">
            <button type="button" class="hud-btn" id="abcBackBtn" aria-label="Zurück">←</button>
            <div class="hud-pill"><span>⭐</span><span id="abcScoreVal">0</span></div>
            <div class="hud-pill hud-pill--streak"><span>🔥</span><span id="abcStreakVal">0</span></div>
          </div>
          <div class="hud-group">
            <button type="button" class="hud-btn" id="abcMuteBtn" aria-label="Ton"></button>
            <button type="button" class="hud-btn" id="abcSettingsBtn" aria-label="Einstellungen">⚙️</button>
          </div>
        </header>

        <div class="task-banner-wrap">
          <div class="task-card" id="abcTaskCard">
            <span class="task-card__mode-tag" id="abcModeTag">Anfang</span>
            <div class="task-card__text" id="abcTaskText">Womit beginnt Apfel?</div>
            <button type="button" class="task-card__speak" id="abcSpeakBtn" aria-label="Vorlesen">🔊</button>
          </div>
        </div>

        <div class="split-body">
          <div class="canvas-wrap" id="abcCanvasWrap">
            <canvas id="abcCanvas" class="game-canvas"></canvas>
          </div>

          <div class="clock-footer">
            <div class="choice-grid-2" id="abcChoices">
              <button type="button" class="choice-tile-btn" data-abc-idx="0"></button>
              <button type="button" class="choice-tile-btn" data-abc-idx="1"></button>
              <button type="button" class="choice-tile-btn" data-abc-idx="2"></button>
              <button type="button" class="choice-tile-btn" data-abc-idx="3"></button>
            </div>
          </div>
        </div>

        <div class="game-modal" id="abcModal" role="dialog" aria-modal="true" aria-labelledby="abcModalTitle">
          <div class="modal-card">
            <div class="modal-header">
              <div>
                <h2 class="modal-title" id="abcModalTitle">Buchstaben-Wiese 🔤🦋</h2>
                <p class="modal-subtitle">Finde den passenden Buchstaben auf der Blumenwiese!</p>
              </div>
            </div>

            <div class="setting-group">
              <span class="setting-label">Spielmodus</span>
              <div class="segmented">
                <button type="button" class="seg-btn" data-abc-mode="initial">🅰️ Anfangsbuchstabe</button>
                <button type="button" class="seg-btn" data-abc-mode="case">🔠 Groß &amp; Klein</button>
              </div>
            </div>

            <div class="toggle-row">
              <span>😊 Schmetterling freut sich immer</span>
              <button type="button" class="toggle-switch" id="abcAlwaysHappyBtn">Aus</button>
            </div>

            <div class="toggle-row">
              <span>🔊 Wörter automatisch vorlesen</span>
              <button type="button" class="toggle-switch" id="abcAutoSpeakBtn">Aus</button>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-primary" id="abcPlayBtn">Los geht's! 🦋</button>
              <button type="button" class="btn-secondary" id="abcRestartBtn" hidden>Neue Runde starten</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const backBtn = container.querySelector('#abcBackBtn');
  const muteBtn = container.querySelector('#abcMuteBtn');
  const settingsBtn = container.querySelector('#abcSettingsBtn');
  const scoreValEl = container.querySelector('#abcScoreVal');
  const streakValEl = container.querySelector('#abcStreakVal');
  const taskCardEl = container.querySelector('#abcTaskCard');
  const modeTagEl = container.querySelector('#abcModeTag');
  const taskTextEl = container.querySelector('#abcTaskText');
  const speakBtn = container.querySelector('#abcSpeakBtn');
  const canvasWrap = container.querySelector('#abcCanvasWrap');
  const canvas = container.querySelector('#abcCanvas');
  const choiceBtns = Array.from(container.querySelectorAll('.choice-tile-btn'));
  const modal = container.querySelector('#abcModal');
  const alwaysHappyBtn = container.querySelector('#abcAlwaysHappyBtn');
  const autoSpeakBtn = container.querySelector('#abcAutoSpeakBtn');
  const playBtn = container.querySelector('#abcPlayBtn');
  const restartBtn = container.querySelector('#abcRestartBtn');
  const ctx = canvas.getContext('2d');

  let viewW = 360;
  let viewH = 340;

  function syncMuteIcon() {
    muteBtn.textContent = SoundFX.isMuted() ? '🔇' : '🔊';
  }

  function syncHud() {
    scoreValEl.textContent = String(score);
    streakValEl.textContent = String(streak);
    modeTagEl.textContent = mode === 'case' ? 'Groß & Klein' : 'Anfang';
  }

  function syncChoices() {
    choiceBtns.forEach((btn, idx) => {
      btn.textContent = currentQ.options[idx];
      btn.disabled = inputLocked;
    });
  }

  function syncModalControls() {
    container.querySelectorAll('[data-abc-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.abcMode === mode);
    });
    alwaysHappyBtn.classList.toggle('is-on', alwaysHappy);
    alwaysHappyBtn.textContent = alwaysHappy ? 'An' : 'Aus';
    autoSpeakBtn.classList.toggle('is-on', autoSpeak);
    autoSpeakBtn.textContent = autoSpeak ? 'An' : 'Aus';
    playBtn.textContent = hasStartedOnce ? 'Weiterspielen! 🦋' : "Los geht's! 🦋";
    restartBtn.hidden = !hasStartedOnce;
  }

  function popTask() {
    taskCardEl.classList.remove('task-card--pop');
    void taskCardEl.offsetWidth;
    taskCardEl.classList.add('task-card--pop');
  }

  function spawnConfetti() {
    const colors = ['#ffd95a', '#ff8fb0', '#6fd082', '#7bc4f2', '#d2a8ff'];
    for (let i = 0; i < 20; i++) {
      const a = (Math.PI * 2 * i) / 20;
      const spd = 70 + Math.random() * 130;
      particles.push({
        x: viewW * 0.5,
        y: viewH * 0.48,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 50,
        size: 5 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6,
        color: colors[i % colors.length],
        life: 0.9 + Math.random() * 0.35,
        maxLife: 1.25
      });
    }
  }

  function loadNextQuestion() {
    clearTimeout(nextTimeout);
    inputLocked = false;
    solved = false;
    choiceBtns.forEach((b) => b.classList.remove('is-correct', 'is-wrong', 'is-gentle'));
    currentQ = generateLetterQuestion(mode, recentKeys);
    recentKeys.push(currentQ.key);
    if (recentKeys.length > 10) recentKeys.shift();

    taskTextEl.textContent = currentQ.promptText;
    popTask();
    syncHud();
    syncChoices();

    if (autoSpeak) {
      SoundFX.speakGerman(currentQ.speakText);
    }
  }

  function handleChoice(idx) {
    if (!running || inputLocked) return;
    SoundFX.unlock();
    inputLocked = true;
    const isCorrect = idx === currentQ.correctIndex;

    if (isCorrect) {
      solved = true;
      score += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      choiceBtns[idx].classList.add('is-correct');
      mood = 'happy';
      moodTimer = 1.3;
      SoundFX.playCorrect(streak);
      spawnConfetti();
      if (onStarsUpdated) {
        onStarsUpdated({ deltaStars: 1, score, mode, streak, bestStreak, solvedDelta: 1 });
      }
    } else {
      streak = 0;
      choiceBtns[idx].classList.add(alwaysHappy ? 'is-gentle' : 'is-wrong');
      choiceBtns[currentQ.correctIndex].classList.add('is-correct');
      if (alwaysHappy) {
        mood = 'happy';
        moodTimer = 1.3;
        SoundFX.playCorrect(1);
        spawnConfetti();
      } else {
        mood = 'sad';
        moodTimer = 1.3;
        SoundFX.playWrong();
      }
    }

    syncHud();
    syncChoices();
    nextTimeout = setTimeout(() => {
      if (running) loadNextQuestion();
    }, isCorrect ? 1250 : 1550);
  }

  let openedMode = mode;

  function openModal() {
    running = false;
    openedMode = mode;
    clearTimeout(nextTimeout);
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
      score = 0;
      streak = 0;
      particles.length = 0;
      loadNextQuestion();
    } else if (mode !== openedMode || inputLocked) {
      loadNextQuestion();
    } else {
      syncHud();
      syncChoices();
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
  speakBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.speakGerman(currentQ.speakText);
  });
  choiceBtns.forEach((btn, idx) => btn.addEventListener('click', () => handleChoice(idx)));
  container.querySelectorAll('[data-abc-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      mode = btn.dataset.abcMode === 'case' ? 'case' : 'initial';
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
    if (!running || inputLocked) return;
    const idx = Number(ev.key) - 1;
    if (idx >= 0 && idx < 4) {
      ev.preventDefault();
      handleChoice(idx);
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

    if (moodTimer > 0) {
      moodTimer -= dt;
      if (moodTimer <= 0) mood = 'normal';
    }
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
      p.vy += 150 * dt;
    }

    ctx.clearRect(0, 0, viewW, viewH);
    drawMeadowScene(ctx, viewW, viewH, time, { question: currentQ, solved, mood, particles });
    rafId = requestAnimationFrame(tick);
  }

  syncMuteIcon();
  syncHud();
  syncChoices();
  syncModalControls();
  rafId = requestAnimationFrame(tick);

  return function destroy() {
    clearTimeout(nextTimeout);
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    window.removeEventListener('keydown', handleKeyDown);
  };
}
