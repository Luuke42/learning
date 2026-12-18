import { SoundFX } from '../../audio.js';
import {
  COIN_META,
  formatEuroCents,
  generateShopTask
} from './data.js';
import { drawMarketScene } from './renderer.js';

const ALWAYS_HAPPY_KEY = 'lernwelt_igel_always_happy_v1';

export function mountIgelGame(container, { initialMode = 'euro', onBack, onStarsUpdated }) {
  let mode = initialMode === 'cent' ? 'cent' : 'euro';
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

  let currentTask = generateShopTask(mode);
  const recentNames = [currentTask.item.name];
  let basketCoins = [];
  let inputLocked = false;
  let mood = 'normal';
  let moodTimer = 0;
  let nextTimeout = null;
  let time = 0;
  let blinkTimer = 2.4;
  let blinkActive = 0;
  const particles = [];

  container.innerHTML = `
    <div class="game-shell">
      <div class="game-screen game-screen--shop">
        <header class="game-hud">
          <div class="hud-group">
            <button type="button" class="hud-btn" id="igelBackBtn" aria-label="Zurück">←</button>
            <div class="hud-pill"><span>⭐</span><span id="igelScoreVal">0</span></div>
            <div class="hud-pill hud-pill--streak"><span>🔥</span><span id="igelStreakVal">0</span></div>
          </div>
          <div class="hud-group">
            <button type="button" class="hud-btn" id="igelMuteBtn" aria-label="Ton"></button>
            <button type="button" class="hud-btn" id="igelSettingsBtn" aria-label="Einstellungen">⚙️</button>
          </div>
        </header>

        <div class="task-banner-wrap">
          <div class="task-card" id="igelTaskCard">
            <span class="task-card__mode-tag" id="igelModeTag">Euro</span>
            <span class="task-card__speed-tag" id="igelBasketSum">Korb: 0 €</span>
            <div class="task-card__text" id="igelTaskText">Apfel kostet 3 €</div>
            <button type="button" class="task-card__speak" id="igelSpeakBtn" aria-label="Vorlesen">🔊</button>
          </div>
        </div>

        <div class="split-body">
          <div class="canvas-wrap" id="igelCanvasWrap">
            <canvas id="igelCanvas" class="game-canvas"></canvas>
          </div>

          <div class="clock-footer">
            <div class="coin-tray" id="igelCoinTray"></div>
            <div class="clock-nudge-row" style="margin-top:8px;">
              <button type="button" class="clock-nudge-btn clock-nudge-btn--min" id="igelUndoBtn">↩️ Zurück</button>
              <button type="button" class="clock-nudge-btn clock-nudge-btn--hour" id="igelClearBtn">🗑️ Leeren</button>
            </div>
            <button type="button" class="clock-check-btn" id="igelPayBtn" style="margin-top:8px;">Bezahlen! ✓</button>
          </div>
        </div>

        <div class="game-modal" id="igelModal" role="dialog" aria-modal="true" aria-labelledby="igelModalTitle">
          <div class="modal-card">
            <div class="modal-header">
              <div>
                <h2 class="modal-title" id="igelModalTitle">Einkaufs-Igel 🛒🦔</h2>
                <p class="modal-subtitle">Lege die passenden Münzen für deinen Einkauf zusammen!</p>
              </div>
            </div>

            <div class="setting-group">
              <span class="setting-label">Spielmodus</span>
              <div class="segmented">
                <button type="button" class="seg-btn" data-igel-mode="euro">🪙 Ganze Euro</button>
                <button type="button" class="seg-btn" data-igel-mode="cent">💶 Mit Cent</button>
              </div>
            </div>

            <div class="toggle-row">
              <span>😊 Igel freut sich immer</span>
              <button type="button" class="toggle-switch" id="igelAlwaysHappyBtn">Aus</button>
            </div>

            <div class="toggle-row">
              <span>🔊 Preise automatisch vorlesen</span>
              <button type="button" class="toggle-switch" id="igelAutoSpeakBtn">Aus</button>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-primary" id="igelPlayBtn">Einkaufen! 🛒</button>
              <button type="button" class="btn-secondary" id="igelRestartBtn" hidden>Neue Runde starten</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const backBtn = container.querySelector('#igelBackBtn');
  const muteBtn = container.querySelector('#igelMuteBtn');
  const settingsBtn = container.querySelector('#igelSettingsBtn');
  const scoreValEl = container.querySelector('#igelScoreVal');
  const streakValEl = container.querySelector('#igelStreakVal');
  const taskCardEl = container.querySelector('#igelTaskCard');
  const modeTagEl = container.querySelector('#igelModeTag');
  const basketSumEl = container.querySelector('#igelBasketSum');
  const taskTextEl = container.querySelector('#igelTaskText');
  const speakBtn = container.querySelector('#igelSpeakBtn');
  const canvasWrap = container.querySelector('#igelCanvasWrap');
  const canvas = container.querySelector('#igelCanvas');
  const coinTray = container.querySelector('#igelCoinTray');
  const undoBtn = container.querySelector('#igelUndoBtn');
  const clearBtn = container.querySelector('#igelClearBtn');
  const payBtn = container.querySelector('#igelPayBtn');
  const modal = container.querySelector('#igelModal');
  const alwaysHappyBtn = container.querySelector('#igelAlwaysHappyBtn');
  const autoSpeakBtn = container.querySelector('#igelAutoSpeakBtn');
  const playBtn = container.querySelector('#igelPlayBtn');
  const restartBtn = container.querySelector('#igelRestartBtn');
  const ctx = canvas.getContext('2d');

  let viewW = 360;
  let viewH = 340;

  function basketTotalCents() {
    return basketCoins.reduce((sum, c) => sum + c, 0);
  }

  function syncMuteIcon() {
    muteBtn.textContent = SoundFX.isMuted() ? '🔇' : '🔊';
  }

  function syncHud() {
    scoreValEl.textContent = String(score);
    streakValEl.textContent = String(streak);
    modeTagEl.textContent = mode === 'cent' ? 'Mit Cent' : 'Euro';
    basketSumEl.textContent = `Korb: ${formatEuroCents(basketTotalCents())}`;
  }

  function renderCoinButtons() {
    coinTray.innerHTML = currentTask.coins
      .map((cents) => {
        const meta = COIN_META[cents];
        return `<button type="button" class="coin-btn coin-btn--${meta.kind}" data-coin-cents="${cents}">${meta.label}</button>`;
      })
      .join('');
    coinTray.querySelectorAll('[data-coin-cents]').forEach((btn) => {
      btn.disabled = inputLocked;
      btn.addEventListener('click', () => {
        if (!running || inputLocked) return;
        SoundFX.unlock();
        if (basketCoins.length >= 14) return;
        basketCoins.push(Number(btn.dataset.coinCents));
        SoundFX.playCoin();
        syncHud();
      });
    });
  }

  function syncModalControls() {
    container.querySelectorAll('[data-igel-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.igelMode === mode);
    });
    alwaysHappyBtn.classList.toggle('is-on', alwaysHappy);
    alwaysHappyBtn.textContent = alwaysHappy ? 'An' : 'Aus';
    autoSpeakBtn.classList.toggle('is-on', autoSpeak);
    autoSpeakBtn.textContent = autoSpeak ? 'An' : 'Aus';
    playBtn.textContent = hasStartedOnce ? 'Weiterspielen! 🛒' : 'Einkaufen! 🛒';
    restartBtn.hidden = !hasStartedOnce;
  }

  function popTask() {
    taskCardEl.classList.remove('task-card--pop');
    void taskCardEl.offsetWidth;
    taskCardEl.classList.add('task-card--pop');
  }

  function spawnSparkles() {
    const colors = ['#ffd95a', '#70d080', '#ff94a8', '#7ac7f6'];
    for (let i = 0; i < 18; i++) {
      const a = (Math.PI * 2 * i) / 18;
      const spd = 65 + Math.random() * 120;
      particles.push({
        x: viewW * 0.5,
        y: viewH * 0.5,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        size: 4 + Math.random() * 4,
        color: colors[i % colors.length],
        life: 0.85 + Math.random() * 0.35,
        maxLife: 1.2
      });
    }
  }

  function loadNextTask() {
    clearTimeout(nextTimeout);
    inputLocked = false;
    basketCoins = [];
    currentTask = generateShopTask(mode, recentNames);
    recentNames.push(currentTask.item.name);
    if (recentNames.length > 6) recentNames.shift();

    taskTextEl.textContent = `${currentTask.item.name}: ${currentTask.priceLabel}`;
    popTask();
    renderCoinButtons();
    payBtn.disabled = false;
    undoBtn.disabled = false;
    clearBtn.disabled = false;
    syncHud();

    if (autoSpeak) {
      SoundFX.speakGerman(currentTask.speakText);
    }
  }

  function handlePay() {
    if (!running || inputLocked) return;
    SoundFX.unlock();
    const total = basketTotalCents();

    if (total === currentTask.priceCents) {
      inputLocked = true;
      payBtn.disabled = true;
      undoBtn.disabled = true;
      clearBtn.disabled = true;
      score += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      mood = 'happy';
      moodTimer = 1.4;
      SoundFX.playCorrect(streak);
      spawnSparkles();
      syncHud();
      renderCoinButtons();
      if (onStarsUpdated) {
        onStarsUpdated({ deltaStars: 1, score, mode, streak, bestStreak, solvedDelta: 1 });
      }
      nextTimeout = setTimeout(() => {
        if (running) loadNextTask();
      }, 1300);
      return;
    }

    streak = 0;
    syncHud();
    const diffMsg = total < currentTask.priceCents ? 'Es fehlt noch etwas!' : 'Das ist zu viel!';
    taskTextEl.textContent = `${currentTask.item.name}: ${currentTask.priceLabel} (${diffMsg})`;

    if (alwaysHappy) {
      mood = 'happy';
      moodTimer = 1.3;
      SoundFX.playCorrect(1);
      spawnSparkles();
    } else {
      mood = 'sad';
      moodTimer = 1.3;
      SoundFX.playWrong();
    }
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
      loadNextTask();
    } else if (mode !== openedMode || inputLocked) {
      loadNextTask();
    } else {
      syncHud();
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
    SoundFX.speakGerman(currentTask.speakText);
  });
  undoBtn.addEventListener('click', () => {
    if (!running || inputLocked || basketCoins.length === 0) return;
    SoundFX.unlock();
    basketCoins.pop();
    SoundFX.playClick();
    syncHud();
  });
  clearBtn.addEventListener('click', () => {
    if (!running || inputLocked || basketCoins.length === 0) return;
    SoundFX.unlock();
    basketCoins = [];
    SoundFX.playClick();
    syncHud();
  });
  payBtn.addEventListener('click', handlePay);

  container.querySelectorAll('[data-igel-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      mode = btn.dataset.igelMode === 'cent' ? 'cent' : 'euro';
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
    if (ev.key === 'Enter') {
      ev.preventDefault();
      handlePay();
    } else if (ev.key === 'Backspace') {
      ev.preventDefault();
      undoBtn.click();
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
    drawMarketScene(ctx, viewW, viewH, time, {
      task: currentTask,
      basketCoins,
      mood,
      blink: blinkActive > 0 ? 1 : 0,
      particles
    });
    rafId = requestAnimationFrame(tick);
  }

  syncMuteIcon();
  syncHud();
  renderCoinButtons();
  syncModalControls();
  rafId = requestAnimationFrame(tick);

  return function destroy() {
    clearTimeout(nextTimeout);
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    window.removeEventListener('keydown', handleKeyDown);
  };
}
