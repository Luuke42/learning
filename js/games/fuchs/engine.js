import { SoundFX } from '../../audio.js';
import { XYLO_BARS, MINI_SONG, generateMelody } from './data.js';
import { drawFoxScene } from './renderer.js';

const ALWAYS_HAPPY_KEY = 'lernwelt_fuchs_always_happy_v1';

export function mountFuchsGame(container, { initialMode = 'memory', onBack, onStarsUpdated }) {
  let mode = initialMode === 'free' ? 'free' : 'memory';
  let barTier = 'four'; // 'four' | 'six'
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

  let melody = [];
  let phase = 'watch'; // 'watch' | 'repeat' | 'feedback'
  let inputIdx = 0;
  let timers = [];

  let mood = 'normal';
  let moodTimer = 0;
  let playingBar = -1;
  let playingBarTimer = 0;
  let time = 0;
  let blinkTimer = 2.4;
  let blinkActive = 0;
  const notes = [];

  container.innerHTML = `
    <div class="game-shell">
      <div class="game-screen game-screen--fox">
        <header class="game-hud">
          <div class="hud-group">
            <button type="button" class="hud-btn" id="foxBackBtn" aria-label="Zurück">←</button>
            <div class="hud-pill"><span>⭐</span><span id="foxScoreVal">0</span></div>
            <div class="hud-pill hud-pill--streak"><span>🔥</span><span id="foxStreakVal">0</span></div>
          </div>
          <div class="hud-group">
            <button type="button" class="hud-btn" id="foxMuteBtn" aria-label="Ton"></button>
            <button type="button" class="hud-btn" id="foxSettingsBtn" aria-label="Einstellungen">⚙️</button>
          </div>
        </header>

        <div class="task-banner-wrap">
          <div class="task-card" id="foxTaskCard">
            <span class="task-card__mode-tag" id="foxModeTag">Nachspielen</span>
            <span class="task-card__speed-tag" id="foxLenTag">2 Töne</span>
            <div class="task-card__text" id="foxTaskText">Hör gut zu!</div>
          </div>
        </div>

        <div class="split-body">
          <div class="canvas-wrap" id="foxCanvasWrap">
            <canvas id="foxCanvas" class="game-canvas"></canvas>
          </div>

          <div class="clock-footer">
            <div class="xylo-rack" id="foxXyloRack">
              ${XYLO_BARS.map(
                (bar) => `
                  <button type="button" class="xylo-bar" data-bar-idx="${bar.id}" style="--bar-color:${bar.color}">
                    <span class="xylo-bar__note">${bar.note}</span>
                    <span class="xylo-bar__num">${bar.label}</span>
                  </button>
                `
              ).join('')}
            </div>

            <div style="margin-top:8px;">
              <button type="button" class="btn-secondary" id="foxHelperBtn">🔁 Nochmal hören</button>
            </div>
          </div>
        </div>

        <div class="game-modal" id="foxModal" role="dialog" aria-modal="true" aria-labelledby="foxModalTitle">
          <div class="modal-card">
            <div class="modal-header">
              <div>
                <h2 class="modal-title" id="foxModalTitle">Klang-Fuchs 🦊🎵</h2>
                <p class="modal-subtitle">Spiele dem Fuchs die bunten Töne nach oder musiziere frei!</p>
              </div>
            </div>

            <div class="setting-group">
              <span class="setting-label">Spielmodus</span>
              <div class="segmented">
                <button type="button" class="seg-btn" data-fox-mode="memory">🎵 Nachspielen</button>
                <button type="button" class="seg-btn" data-fox-mode="free">🎹 Frei spielen</button>
              </div>
            </div>

            <div class="setting-group" id="foxTierGroup">
              <span class="setting-label">Klangstäbe</span>
              <div class="segmented">
                <button type="button" class="seg-btn" data-fox-tier="four">4 Töne (Einfach)</button>
                <button type="button" class="seg-btn" data-fox-tier="six">Alle 6 Töne</button>
              </div>
            </div>

            <div class="toggle-row">
              <span>😊 Fuchs freut sich immer</span>
              <button type="button" class="toggle-switch" id="foxAlwaysHappyBtn">Aus</button>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-primary" id="foxPlayBtn">Musizieren! 🦊</button>
              <button type="button" class="btn-secondary" id="foxRestartBtn" hidden>Neue Runde starten</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const backBtn = container.querySelector('#foxBackBtn');
  const muteBtn = container.querySelector('#foxMuteBtn');
  const settingsBtn = container.querySelector('#foxSettingsBtn');
  const scoreValEl = container.querySelector('#foxScoreVal');
  const streakValEl = container.querySelector('#foxStreakVal');
  const taskCardEl = container.querySelector('#foxTaskCard');
  const modeTagEl = container.querySelector('#foxModeTag');
  const lenTagEl = container.querySelector('#foxLenTag');
  const taskTextEl = container.querySelector('#foxTaskText');
  const canvasWrap = container.querySelector('#foxCanvasWrap');
  const canvas = container.querySelector('#foxCanvas');
  const barBtns = Array.from(container.querySelectorAll('.xylo-bar'));
  const helperBtn = container.querySelector('#foxHelperBtn');
  const modal = container.querySelector('#foxModal');
  const tierGroup = container.querySelector('#foxTierGroup');
  const alwaysHappyBtn = container.querySelector('#foxAlwaysHappyBtn');
  const playBtn = container.querySelector('#foxPlayBtn');
  const restartBtn = container.querySelector('#foxRestartBtn');
  const ctx = canvas.getContext('2d');

  let viewW = 360;
  let viewH = 340;

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function activeBarCount() {
    if (mode === 'free') return 6;
    return barTier === 'six' ? 6 : 4;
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
    modeTagEl.textContent = mode === 'free' ? 'Frei spielen' : 'Nachspielen';
    if (mode === 'free') {
      lenTagEl.hidden = true;
    } else {
      lenTagEl.hidden = false;
      lenTagEl.textContent = `${Math.max(2, melody.length)} Töne`;
    }
  }

  function syncBars() {
    const count = activeBarCount();
    barBtns.forEach((btn, idx) => {
      btn.hidden = idx >= count;
      btn.disabled = mode === 'memory' && phase !== 'repeat';
    });
    helperBtn.textContent = mode === 'free' ? '🦆 Alle meine Entchen' : '🔁 Nochmal hören';
    helperBtn.disabled = mode === 'memory' && phase === 'watch';
  }

  function syncModalControls() {
    container.querySelectorAll('[data-fox-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.foxMode === mode);
    });
    container.querySelectorAll('[data-fox-tier]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.foxTier === barTier);
    });
    tierGroup.hidden = mode !== 'memory';
    alwaysHappyBtn.classList.toggle('is-on', alwaysHappy);
    alwaysHappyBtn.textContent = alwaysHappy ? 'An' : 'Aus';
    playBtn.textContent = hasStartedOnce ? 'Weitermachen! 🦊' : 'Musizieren! 🦊';
    restartBtn.hidden = !hasStartedOnce;
  }

  function spawnNote(barIdx) {
    const bar = XYLO_BARS[barIdx] || XYLO_BARS[0];
    notes.push({
      glyph: Math.random() < 0.5 ? '♪' : '♫',
      x: viewW * 0.5 + (Math.random() - 0.5) * 90,
      y: viewH * 0.4,
      vx: (Math.random() - 0.5) * 40,
      vy: -65 - Math.random() * 40,
      size: 26 + Math.random() * 10,
      color: bar.color,
      life: 0.95,
      maxLife: 0.95
    });
  }

  function strikeBar(barIdx) {
    const bar = XYLO_BARS[barIdx];
    if (!bar) return;
    SoundFX.playXyloNote(bar.freq, 0.42);
    playingBar = barIdx;
    playingBarTimer = 0.25;
    spawnNote(barIdx);
    const btn = barBtns[barIdx];
    if (btn) {
      btn.classList.add('is-lit');
      setTimeout(() => btn.classList.remove('is-lit'), 280);
    }
  }

  function playSequence(seq, onDone) {
    clearTimers();
    phase = 'watch';
    inputIdx = 0;
    syncBars();

    seq.forEach((barIdx, idx) => {
      const id = setTimeout(() => {
        if (!running) return;
        strikeBar(barIdx);
      }, 360 + idx * 540);
      timers.push(id);
    });

    const endId = setTimeout(() => {
      if (!running) return;
      if (onDone) onDone();
    }, 360 + seq.length * 540 + 220);
    timers.push(endId);
  }

  function startMelodyRound({ nextLen = 2 } = {}) {
    melody = generateMelody(nextLen, activeBarCount());
    taskTextEl.textContent = 'Hör genau zu!';
    popTask();
    syncHud();
    playSequence(melody, () => {
      phase = 'repeat';
      taskTextEl.textContent = 'Jetzt du!';
      popTask();
      syncBars();
    });
  }

  function handleBarPress(barIdx) {
    if (!running) return;
    SoundFX.unlock();
    if (mode === 'free') {
      strikeBar(barIdx);
      mood = 'happy';
      moodTimer = 0.4;
      return;
    }

    if (phase !== 'repeat') return;
    strikeBar(barIdx);

    if (barIdx === melody[inputIdx]) {
      inputIdx += 1;
      if (inputIdx >= melody.length) {
        phase = 'feedback';
        score += 1;
        streak += 1;
        if (streak > bestStreak) bestStreak = streak;
        mood = 'happy';
        moodTimer = 1.25;
        taskTextEl.textContent = 'Super gespielt!';
        syncHud();
        syncBars();
        if (onStarsUpdated) {
          onStarsUpdated({ deltaStars: 1, score, mode, streak, bestStreak, solvedDelta: 1 });
        }
        const nextLen = Math.min(7, melody.length + 1);
        const id = setTimeout(() => {
          if (running && mode === 'memory') startMelodyRound({ nextLen });
        }, 1250);
        timers.push(id);
      }
    } else {
      phase = 'feedback';
      streak = 0;
      syncHud();
      syncBars();
      if (alwaysHappy) {
        mood = 'happy';
        moodTimer = 1.1;
        taskTextEl.textContent = 'Toll geklungen! Nochmal!';
      } else {
        mood = 'sad';
        moodTimer = 1.1;
        taskTextEl.textContent = 'Fast! Hör nochmal zu!';
        SoundFX.playWrong();
      }
      const id = setTimeout(() => {
        if (running && mode === 'memory') {
          playSequence(melody, () => {
            phase = 'repeat';
            taskTextEl.textContent = 'Jetzt du!';
            syncBars();
          });
        }
      }, 1200);
      timers.push(id);
    }
  }

  let openedMode = mode;
  let openedTier = barTier;

  function openModal() {
    running = false;
    openedMode = mode;
    openedTier = barTier;
    clearTimers();
    syncModalControls();
    modal.classList.remove('game-modal--hidden');
  }

  function resetRound() {
    clearTimers();
    score = 0;
    streak = 0;
    mood = 'normal';
    notes.length = 0;
    if (mode === 'free') {
      phase = 'repeat';
      taskTextEl.textContent = 'Spiele deine Melodie!';
      syncHud();
      syncBars();
    } else {
      startMelodyRound({ nextLen: 2 });
    }
  }

  function closeModalAndStart({ forceReset = false } = {}) {
    SoundFX.unlock();
    SoundFX.playClick();
    modal.classList.add('game-modal--hidden');
    running = true;

    if (!hasStartedOnce || forceReset) {
      hasStartedOnce = true;
      resetRound();
    } else if (mode !== openedMode || barTier !== openedTier) {
      if (mode === 'free') {
        phase = 'repeat';
        taskTextEl.textContent = 'Spiele deine Melodie!';
        syncHud();
        syncBars();
      } else {
        startMelodyRound({ nextLen: 2 });
      }
    } else if (mode === 'memory') {
      playSequence(melody, () => {
        phase = 'repeat';
        taskTextEl.textContent = 'Jetzt du!';
        syncBars();
      });
    } else {
      syncBars();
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
  barBtns.forEach((btn) => {
    btn.addEventListener('click', () => handleBarPress(Number(btn.dataset.barIdx)));
  });
  helperBtn.addEventListener('click', () => {
    if (!running) return;
    SoundFX.unlock();
    if (mode === 'free') {
      playSequence(MINI_SONG, () => {
        phase = 'repeat';
        syncBars();
      });
    } else if (phase !== 'watch') {
      playSequence(melody, () => {
        phase = 'repeat';
        taskTextEl.textContent = 'Jetzt du!';
        syncBars();
      });
    }
  });

  container.querySelectorAll('[data-fox-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      mode = btn.dataset.foxMode === 'free' ? 'free' : 'memory';
      syncModalControls();
    });
  });
  container.querySelectorAll('[data-fox-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      barTier = btn.dataset.foxTier === 'six' ? 'six' : 'four';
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
    if (!running) return;
    const idx = Number(ev.key) - 1;
    if (idx >= 0 && idx < activeBarCount()) {
      ev.preventDefault();
      handleBarPress(idx);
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
    if (playingBarTimer > 0) {
      playingBarTimer -= dt;
      if (playingBarTimer <= 0) playingBar = -1;
    }
    for (let i = notes.length - 1; i >= 0; i--) {
      const n = notes[i];
      n.life -= dt;
      if (n.life <= 0) {
        notes.splice(i, 1);
        continue;
      }
      n.x += n.vx * dt;
      n.y += n.vy * dt;
    }

    ctx.clearRect(0, 0, viewW, viewH);
    drawFoxScene(ctx, viewW, viewH, time, {
      mood,
      blink: blinkActive > 0 ? 1 : 0,
      playingBar,
      notes
    });
    rafId = requestAnimationFrame(tick);
  }

  syncMuteIcon();
  syncHud();
  syncBars();
  syncModalControls();
  rafId = requestAnimationFrame(tick);

  return function destroy() {
    clearTimers();
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    window.removeEventListener('keydown', handleKeyDown);
  };
}
