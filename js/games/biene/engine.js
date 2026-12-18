import { SoundFX } from '../../audio.js';
import { generateRhymeQuestion } from './data.js';
import { drawBeeScene } from './renderer.js';

const ALWAYS_HAPPY_KEY = 'lernwelt_biene_always_happy_v1';

export function mountBieneGame(container, { initialMode = 'rhyme', onBack, onStarsUpdated }) {
  let mode = initialMode === 'listen' ? 'listen' : 'rhyme';
  let autoSpeak = mode === 'listen';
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

  let currentQ = generateRhymeQuestion();
  const recentWords = [currentQ.promptWord];
  let inputLocked = false;
  let solved = false;
  let mood = 'normal';
  let moodTimer = 0;
  let nextTimeout = null;
  let time = 0;
  let blinkTimer = 2.4;
  let blinkActive = 0;
  const particles = [];

  container.innerHTML = `
    <div class="game-shell">
      <div class="game-screen game-screen--meadow">
        <header class="game-hud">
          <div class="hud-group">
            <button type="button" class="hud-btn" id="beeBackBtn" aria-label="Zurück">←</button>
            <div class="hud-pill"><span>⭐</span><span id="beeScoreVal">0</span></div>
            <div class="hud-pill hud-pill--streak"><span>🔥</span><span id="beeStreakVal">0</span></div>
          </div>
          <div class="hud-group">
            <button type="button" class="hud-btn" id="beeMuteBtn" aria-label="Ton"></button>
            <button type="button" class="hud-btn" id="beeSettingsBtn" aria-label="Einstellungen">⚙️</button>
          </div>
        </header>

        <div class="task-banner-wrap">
          <div class="task-card" id="beeTaskCard">
            <span class="task-card__mode-tag" id="beeModeTag">Reimen</span>
            <div class="task-card__text" id="beeTaskText">Was reimt sich auf Haus?</div>
            <button type="button" class="task-card__speak" id="beeSpeakBtn" aria-label="Vorlesen">🔊</button>
          </div>
        </div>

        <div class="split-body">
          <div class="canvas-wrap" id="beeCanvasWrap">
            <canvas id="beeCanvas" class="game-canvas"></canvas>
          </div>

          <div class="clock-footer">
            <div class="clock-choices" id="beeChoices">
              <button type="button" class="clock-choice-btn" data-bee-idx="0"></button>
              <button type="button" class="clock-choice-btn" data-bee-idx="1"></button>
              <button type="button" class="clock-choice-btn" data-bee-idx="2"></button>
            </div>
          </div>
        </div>

        <div class="game-modal" id="beeModal" role="dialog" aria-modal="true" aria-labelledby="beeModalTitle">
          <div class="modal-card">
            <div class="modal-header">
              <div>
                <h2 class="modal-title" id="beeModalTitle">Reim-Biene 🐝🌸</h2>
                <p class="modal-subtitle">Finde das Wort, das sich reimt!</p>
              </div>
            </div>

            <div class="setting-group">
              <span class="setting-label">Spielmodus</span>
              <div class="segmented">
                <button type="button" class="seg-btn" data-bee-mode="rhyme">🐝 Lesen &amp; Reimen</button>
                <button type="button" class="seg-btn" data-bee-mode="listen">🔊 Hör-Reime</button>
              </div>
            </div>

            <div class="toggle-row">
              <span>😊 Biene freut sich immer</span>
              <button type="button" class="toggle-switch" id="beeAlwaysHappyBtn">Aus</button>
            </div>

            <div class="toggle-row">
              <span>🔊 Wörter automatisch vorlesen</span>
              <button type="button" class="toggle-switch" id="beeAutoSpeakBtn">Aus</button>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-primary" id="beePlayBtn">Losfliegen! 🐝</button>
              <button type="button" class="btn-secondary" id="beeRestartBtn" hidden>Neue Runde starten</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const backBtn = container.querySelector('#beeBackBtn');
  const muteBtn = container.querySelector('#beeMuteBtn');
  const settingsBtn = container.querySelector('#beeSettingsBtn');
  const scoreValEl = container.querySelector('#beeScoreVal');
  const streakValEl = container.querySelector('#beeStreakVal');
  const taskCardEl = container.querySelector('#beeTaskCard');
  const modeTagEl = container.querySelector('#beeModeTag');
  const taskTextEl = container.querySelector('#beeTaskText');
  const speakBtn = container.querySelector('#beeSpeakBtn');
  const canvasWrap = container.querySelector('#beeCanvasWrap');
  const canvas = container.querySelector('#beeCanvas');
  const choiceBtns = Array.from(container.querySelectorAll('[data-bee-idx]'));
  const modal = container.querySelector('#beeModal');
  const alwaysHappyBtn = container.querySelector('#beeAlwaysHappyBtn');
  const autoSpeakBtn = container.querySelector('#beeAutoSpeakBtn');
  const playBtn = container.querySelector('#beePlayBtn');
  const restartBtn = container.querySelector('#beeRestartBtn');
  const ctx = canvas.getContext('2d');

  let viewW = 360;
  let viewH = 340;

  function syncMuteIcon() {
    muteBtn.textContent = SoundFX.isMuted() ? '🔇' : '🔊';
  }

  function syncHud() {
    scoreValEl.textContent = String(score);
    streakValEl.textContent = String(streak);
    modeTagEl.textContent = mode === 'listen' ? 'Hör-Reime' : 'Reimen';
  }

  function syncChoices() {
    choiceBtns.forEach((btn, idx) => {
      const opt = currentQ.options[idx];
      btn.disabled = inputLocked;
      if (mode === 'listen') {
        btn.innerHTML = `
          <span style="font-size:1.55rem;line-height:1;">${opt.emoji}</span>
          <span class="choice-speak-chip" data-speak-opt="${idx}" role="button" tabindex="0" aria-label="${opt.word} anhören">🔊</span>
        `;
      } else {
        btn.innerHTML = `
          <span>${opt.emoji} ${opt.word}</span>
          <span class="choice-speak-chip" data-speak-opt="${idx}" role="button" tabindex="0" aria-label="${opt.word} anhören">🔊</span>
        `;
      }
    });
  }

  function syncModalControls() {
    container.querySelectorAll('[data-bee-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.beeMode === mode);
    });
    alwaysHappyBtn.classList.toggle('is-on', alwaysHappy);
    alwaysHappyBtn.textContent = alwaysHappy ? 'An' : 'Aus';
    autoSpeakBtn.classList.toggle('is-on', autoSpeak);
    autoSpeakBtn.textContent = autoSpeak ? 'An' : 'Aus';
    playBtn.textContent = hasStartedOnce ? 'Weiterfliegen! 🐝' : 'Losfliegen! 🐝';
    restartBtn.hidden = !hasStartedOnce;
  }

  function popTask() {
    taskCardEl.classList.remove('task-card--pop');
    void taskCardEl.offsetWidth;
    taskCardEl.classList.add('task-card--pop');
  }

  function spawnPollen() {
    const colors = ['#ffd95a', '#ff9db8', '#7dd88b', '#88cef5'];
    for (let i = 0; i < 18; i++) {
      const a = (Math.PI * 2 * i) / 18;
      const spd = 65 + Math.random() * 120;
      particles.push({
        x: viewW * 0.55,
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

  function loadNextQuestion() {
    clearTimeout(nextTimeout);
    inputLocked = false;
    solved = false;
    choiceBtns.forEach((b) => b.classList.remove('is-correct', 'is-wrong', 'is-gentle'));
    currentQ = generateRhymeQuestion(recentWords);
    recentWords.push(currentQ.promptWord);
    if (recentWords.length > 10) recentWords.shift();

    taskTextEl.textContent = `Reim auf: ${currentQ.promptWord}`;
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
      moodTimer = 1.4;
      SoundFX.playCorrect(streak);
      spawnPollen();
      if (onStarsUpdated) {
        onStarsUpdated({ deltaStars: 1, score, mode, streak, bestStreak, solvedDelta: 1 });
      }
    } else {
      streak = 0;
      choiceBtns[idx].classList.add(alwaysHappy ? 'is-gentle' : 'is-wrong');
      choiceBtns[currentQ.correctIndex].classList.add('is-correct');
      if (alwaysHappy) {
        mood = 'happy';
        moodTimer = 1.35;
        SoundFX.playCorrect(1);
        spawnPollen();
      } else {
        mood = 'sad';
        moodTimer = 1.4;
        SoundFX.playWrong();
      }
    }

    syncHud();
    syncChoices();
    nextTimeout = setTimeout(() => {
      if (running) loadNextQuestion();
    }, isCorrect ? 1300 : 1600);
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

  choiceBtns.forEach((btn, idx) => {
    btn.addEventListener('click', (ev) => {
      const speakChip = ev.target.closest('[data-speak-opt]');
      if (speakChip) {
        ev.stopPropagation();
        SoundFX.unlock();
        SoundFX.speakGerman(currentQ.options[idx].word);
        return;
      }
      handleChoice(idx);
    });
  });

  container.querySelectorAll('[data-bee-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      mode = btn.dataset.beeMode === 'listen' ? 'listen' : 'rhyme';
      if (mode === 'listen') autoSpeak = true;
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
    if (idx >= 0 && idx < 3) {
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

    blinkTimer -= dt;
    if (blinkTimer <= 0) {
      blinkActive = 0.14;
      blinkTimer = 2.2 + Math.random() * 2.4;
    }
    if (blinkActive > 0) blinkActive = Math.max(0, blinkActive - dt);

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
      p.vy += 150 * dt;
    }

    ctx.clearRect(0, 0, viewW, viewH);
    drawBeeScene(ctx, viewW, viewH, time, {
      question: currentQ,
      solved,
      mood,
      blink: blinkActive > 0 ? 1 : 0,
      particles
    });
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
