import { SoundFX } from '../../audio.js';
import {
  DONKEY_ACTIONS,
  ACTION_BY_ID,
  generateSimonCommand,
  extendSequence
} from './data.js';
import {
  drawDonkeyStage,
  drawPlushDonkey,
  drawDonkeyParticles,
  drawDonkeyBubble
} from './renderer.js';

const ALWAYS_HAPPY_KEY = 'lernwelt_eselsagt_always_happy_v1';
const HAPPY_PHRASES = ['Juhu! Super!', 'Toll gemacht!', 'Genau richtig!', 'Spitze!'];
const TRICK_WAIT_SECONDS = 4.2;

export function mountEselSagtGame(container, { initialMode = 'play', onBack, onStarsUpdated }) {
  let mode = initialMode === 'sequence' ? 'sequence' : 'play';
  let difficulty = 'classic';
  let autoSpeak = true;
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

  // Command mode state
  let currentCmd = generateSimonCommand(difficulty);
  const recentIds = [currentCmd.action.id];
  let roundElapsed = 0;
  let roundLocked = false;
  let nextTimer = null;

  // Sequence mode state
  let seqIds = [];
  let seqPhase = 'watch'; // 'watch' | 'repeat' | 'feedback'
  let seqInputIdx = 0;
  let seqTimers = [];

  // Animation state
  let donkeyAction = 'idle';
  let actionTimer = 0;
  let actionDuration = 0.75;
  let mood = 'normal';
  let moodTimer = 0;
  let bubbleText = '';
  let bubbleTimer = 0;
  let bubbleMood = 'normal';
  let time = 0;
  let blinkTimer = 2.4;
  let blinkActive = 0;
  const particles = [];

  container.innerHTML = `
    <div class="game-shell">
      <div class="game-screen game-screen--donkey">
        <header class="game-hud">
          <div class="hud-group">
            <button type="button" class="hud-btn" id="simonBackBtn" aria-label="Zurück">←</button>
            <div class="hud-pill"><span>⭐</span><span id="simonScoreVal">0</span></div>
            <div class="hud-pill hud-pill--streak"><span>🔥</span><span id="simonStreakVal">0</span></div>
          </div>
          <div class="hud-group">
            <button type="button" class="hud-btn" id="simonMuteBtn" aria-label="Ton"></button>
            <button type="button" class="hud-btn" id="simonSettingsBtn" aria-label="Einstellungen">⚙️</button>
          </div>
        </header>

        <div class="task-banner-wrap">
          <div class="task-card" id="simonTaskCard">
            <span class="task-card__mode-tag" id="simonModeTag">Mitmachen</span>
            <span class="task-card__speed-tag" id="simonSubTag">Klassisch</span>
            <div class="task-card__text" id="simonTaskText">Gleich geht's los!</div>
            <button type="button" class="task-card__speak" id="simonSpeakBtn" aria-label="Vorlesen">🔊</button>
          </div>
        </div>

        <div class="split-body">
          <div class="canvas-wrap" id="simonCanvasWrap">
            <canvas id="simonCanvas" class="game-canvas"></canvas>
            <div class="simon-timer-track" id="simonTimerTrack" hidden>
              <div class="simon-timer-fill" id="simonTimerFill"></div>
            </div>
          </div>

          <div class="clock-footer simon-footer">
            <div class="simon-actions" id="simonActionsWrap">
              ${DONKEY_ACTIONS.map(
                (act) => `
                  <button type="button" class="simon-action-btn" data-action-id="${act.id}" style="--btn-tint:${act.color}">
                    <span class="simon-action-btn__emoji">${act.emoji}</span>
                    <span class="simon-action-btn__label">${act.label}</span>
                  </button>
                `
              ).join('')}
              <button type="button" class="simon-stop-btn" id="simonStopBtn">🛑 Nicht machen!</button>
            </div>

            <div class="simon-seq-bar" id="simonSeqBar" hidden>
              <div class="simon-seq-status" id="simonSeqStatus">Schau genau zu!</div>
              <button type="button" class="btn-secondary" id="simonReplayBtn">🔁 Nochmal zeigen</button>
            </div>
          </div>
        </div>

        <div class="game-modal" id="simonModal" role="dialog" aria-modal="true" aria-labelledby="simonModalTitle">
          <div class="modal-card">
            <div class="modal-header">
              <div>
                <h2 class="modal-title" id="simonModalTitle">Esel sagt! 🎀</h2>
                <p class="modal-subtitle">Mach nur mit, wenn der kleine Plüsch-Esel „Esel sagt“ sagt!</p>
              </div>
            </div>

            <div class="setting-group">
              <span class="setting-label">Spielmodus</span>
              <div class="segmented">
                <button type="button" class="seg-btn" data-simon-mode="play">🎀 Mitmachen</button>
                <button type="button" class="seg-btn" data-simon-mode="sequence">🎵 Merk-Kette</button>
              </div>
            </div>

            <div class="setting-group" id="simonDiffGroup">
              <span class="setting-label">Schwierigkeit</span>
              <div class="segmented">
                <button type="button" class="seg-btn" data-simon-diff="easy">😊 Immer „Esel sagt“</button>
                <button type="button" class="seg-btn" data-simon-diff="classic">😜 Mit Tricks</button>
              </div>
            </div>

            <div class="toggle-row">
              <span>😊 Esel freut sich immer</span>
              <button type="button" class="toggle-switch" id="simonAlwaysHappyBtn">Aus</button>
            </div>

            <div class="toggle-row">
              <span>🔊 Befehle vorlesen</span>
              <button type="button" class="toggle-switch" id="simonAutoSpeakBtn">An</button>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn-primary" id="simonPlayBtn">Los geht's! 🎀</button>
              <button type="button" class="btn-secondary" id="simonRestartBtn" hidden>Neue Runde starten</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const backBtn = container.querySelector('#simonBackBtn');
  const muteBtn = container.querySelector('#simonMuteBtn');
  const settingsBtn = container.querySelector('#simonSettingsBtn');
  const scoreValEl = container.querySelector('#simonScoreVal');
  const streakValEl = container.querySelector('#simonStreakVal');
  const taskCardEl = container.querySelector('#simonTaskCard');
  const modeTagEl = container.querySelector('#simonModeTag');
  const subTagEl = container.querySelector('#simonSubTag');
  const taskTextEl = container.querySelector('#simonTaskText');
  const speakBtn = container.querySelector('#simonSpeakBtn');
  const canvasWrap = container.querySelector('#simonCanvasWrap');
  const canvas = container.querySelector('#simonCanvas');
  const timerTrack = container.querySelector('#simonTimerTrack');
  const timerFill = container.querySelector('#simonTimerFill');
  const actionBtns = Array.from(container.querySelectorAll('[data-action-id]'));
  const stopBtn = container.querySelector('#simonStopBtn');
  const seqBar = container.querySelector('#simonSeqBar');
  const seqStatusEl = container.querySelector('#simonSeqStatus');
  const replayBtn = container.querySelector('#simonReplayBtn');
  const modal = container.querySelector('#simonModal');
  const diffGroup = container.querySelector('#simonDiffGroup');
  const alwaysHappyBtn = container.querySelector('#simonAlwaysHappyBtn');
  const autoSpeakBtn = container.querySelector('#simonAutoSpeakBtn');
  const playBtn = container.querySelector('#simonPlayBtn');
  const restartBtn = container.querySelector('#simonRestartBtn');
  const ctx = canvas.getContext('2d');

  let viewW = 360;
  let viewH = 340;

  function clearAllTimers() {
    clearTimeout(nextTimer);
    seqTimers.forEach((id) => clearTimeout(id));
    seqTimers = [];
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
    modeTagEl.textContent = mode === 'sequence' ? 'Merk-Kette' : 'Mitmachen';
    if (mode === 'sequence') {
      subTagEl.textContent = `Länge ${Math.max(2, seqIds.length)}`;
    } else {
      subTagEl.textContent = difficulty === 'easy' ? 'Immer lieb' : 'Mit Tricks';
    }
  }

  function syncButtons() {
    stopBtn.hidden = mode !== 'play';
    seqBar.hidden = mode !== 'sequence';
    timerTrack.hidden = mode !== 'play' || currentCmd.isSimonSays || roundLocked;

    actionBtns.forEach((btn) => {
      const id = btn.dataset.actionId;
      btn.hidden = mode === 'sequence' && id === 'spin';
      const disablePlay = mode === 'play' && roundLocked;
      const disableSeq = mode === 'sequence' && seqPhase !== 'repeat';
      btn.disabled = disablePlay || disableSeq;
    });
    stopBtn.disabled = roundLocked;
    replayBtn.disabled = seqPhase === 'watch';
  }

  function syncModalControls() {
    container.querySelectorAll('[data-simon-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.simonMode === mode);
    });
    container.querySelectorAll('[data-simon-diff]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.simonDiff === difficulty);
    });
    diffGroup.hidden = mode !== 'play';
    alwaysHappyBtn.classList.toggle('is-on', alwaysHappy);
    alwaysHappyBtn.textContent = alwaysHappy ? 'An' : 'Aus';
    autoSpeakBtn.classList.toggle('is-on', autoSpeak);
    autoSpeakBtn.textContent = autoSpeak ? 'An' : 'Aus';
    playBtn.textContent = hasStartedOnce ? 'Weiterspielen! 🎀' : "Los geht's! 🎀";
    restartBtn.hidden = !hasStartedOnce;
  }

  function triggerDonkeyMove(actionId, duration = 0.78) {
    donkeyAction = actionId;
    actionDuration = duration;
    actionTimer = duration;
    const act = ACTION_BY_ID[actionId];
    if (act) {
      SoundFX.playXyloNote(act.freq, 0.35);
    }
  }

  function spawnConfetti() {
    const colors = ['#fce38a', '#f7b2c4', '#b8e8c8', '#bce0fb', '#dfc8fa'];
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20;
      const spd = 65 + Math.random() * 125;
      particles.push({
        x: viewW * 0.5 + (Math.random() - 0.5) * 30,
        y: viewH * 0.45,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 55,
        size: 5 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 7,
        color: colors[i % colors.length],
        life: 0.9 + Math.random() * 0.35,
        maxLife: 1.25
      });
    }
  }

  function nextPlayCommand() {
    clearTimeout(nextTimer);
    roundLocked = false;
    roundElapsed = 0;
    actionBtns.forEach((b) => b.classList.remove('is-correct', 'is-wrong', 'is-gentle'));
    stopBtn.classList.remove('is-correct', 'is-wrong', 'is-gentle');

    currentCmd = generateSimonCommand(difficulty, recentIds);
    recentIds.push(currentCmd.action.id);
    if (recentIds.length > 6) recentIds.shift();

    taskTextEl.textContent = currentCmd.isSimonSays
      ? `🎀 ${currentCmd.promptText}`
      : `😜 ${currentCmd.promptText}`;
    popTask();
    syncHud();
    syncButtons();

    if (autoSpeak) {
      SoundFX.speakGerman(currentCmd.speakText);
    }
  }

  function resolvePlayRound(success, chosenBtn, moveId = null) {
    if (roundLocked) return;
    roundLocked = true;
    timerTrack.hidden = true;

    if (moveId) {
      triggerDonkeyMove(moveId, 0.8);
    }

    if (success) {
      score += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      if (chosenBtn) chosenBtn.classList.add('is-correct');
      mood = 'happy';
      moodTimer = 1.35;
      bubbleMood = 'happy';
      bubbleText = currentCmd.isSimonSays
        ? HAPPY_PHRASES[Math.floor(Math.random() * HAPPY_PHRASES.length)]
        : 'Schlau aufgepasst!';
      bubbleTimer = 1.35;
      SoundFX.playCorrect(streak);
      spawnConfetti();
      if (onStarsUpdated) {
        onStarsUpdated({ deltaStars: 1, score, mode, streak, bestStreak, solvedDelta: 1 });
      }
    } else {
      streak = 0;
      if (chosenBtn) chosenBtn.classList.add(alwaysHappy ? 'is-gentle' : 'is-wrong');
      if (alwaysHappy) {
        mood = 'giggle';
        moodTimer = 1.35;
        bubbleMood = 'happy';
        bubbleText = 'Hihi, wir machen mit!';
        bubbleTimer = 1.35;
        SoundFX.playCorrect(1);
        spawnConfetti();
      } else {
        mood = 'sad';
        moodTimer = 1.4;
        bubbleMood = 'sad';
        bubbleText = currentCmd.isSimonSays
          ? `Drück ${currentCmd.action.label}!`
          : 'Er hat nicht „Esel sagt“ gesagt!';
        bubbleTimer = 1.5;
        SoundFX.playWrong();
      }
    }

    syncHud();
    syncButtons();
    nextTimer = setTimeout(() => {
      if (running && mode === 'play') {
        nextPlayCommand();
      }
    }, success ? 1300 : 1600);
  }

  function playSequenceDemo() {
    clearAllTimers();
    seqPhase = 'watch';
    seqInputIdx = 0;
    taskTextEl.textContent = 'Schau dem Esel zu!';
    seqStatusEl.textContent = `Merke dir ${seqIds.length} Bewegungen ...`;
    syncHud();
    syncButtons();

    seqIds.forEach((actId, idx) => {
      const tId = setTimeout(() => {
        if (!running || mode !== 'sequence') return;
        triggerDonkeyMove(actId, 0.56);
        const btn = actionBtns.find((b) => b.dataset.actionId === actId);
        if (btn) {
          btn.classList.add('is-lit');
          setTimeout(() => btn.classList.remove('is-lit'), 440);
        }
      }, 450 + idx * 720);
      seqTimers.push(tId);
    });

    const endId = setTimeout(() => {
      if (!running || mode !== 'sequence') return;
      seqPhase = 'repeat';
      taskTextEl.textContent = 'Jetzt bist du dran!';
      seqStatusEl.textContent = `Noch ${seqIds.length} übrig`;
      syncButtons();
    }, 450 + seqIds.length * 720 + 250);
    seqTimers.push(endId);
  }

  function startNewSequence({ resetLen = false } = {}) {
    if (resetLen || seqIds.length === 0) {
      seqIds = extendSequence(extendSequence([]));
    } else {
      seqIds = extendSequence(seqIds);
    }
    playSequenceDemo();
  }

  function handleActionTap(actId, btn) {
    if (!running) return;
    SoundFX.unlock();

    if (mode === 'play') {
      if (roundLocked) return;
      if (currentCmd.isSimonSays && actId === currentCmd.action.id) {
        resolvePlayRound(true, btn, actId);
      } else {
        resolvePlayRound(false, btn, actId);
      }
      return;
    }

    if (mode === 'sequence' && seqPhase === 'repeat') {
      triggerDonkeyMove(actId, 0.45);
      const expected = seqIds[seqInputIdx];
      if (actId === expected) {
        seqInputIdx += 1;
        btn.classList.add('is-lit');
        setTimeout(() => btn.classList.remove('is-lit'), 260);
        const remaining = seqIds.length - seqInputIdx;
        if (remaining > 0) {
          seqStatusEl.textContent = `Super! Noch ${remaining}`;
        } else {
          seqPhase = 'feedback';
          score += 1;
          streak += 1;
          if (streak > bestStreak) bestStreak = streak;
          mood = 'happy';
          moodTimer = 1.3;
          bubbleMood = 'happy';
          bubbleText = 'Kette geschafft!';
          bubbleTimer = 1.3;
          seqStatusEl.textContent = 'Super! Gleich eine länger!';
          SoundFX.playCorrect(streak);
          spawnConfetti();
          syncHud();
          syncButtons();
          if (onStarsUpdated) {
            onStarsUpdated({ deltaStars: 1, score, mode, streak, bestStreak, solvedDelta: 1 });
          }
          nextTimer = setTimeout(() => {
            if (running && mode === 'sequence') {
              startNewSequence({ resetLen: false });
            }
          }, 1350);
        }
      } else {
        seqPhase = 'feedback';
        streak = 0;
        syncHud();
        syncButtons();
        if (alwaysHappy) {
          mood = 'giggle';
          moodTimer = 1.2;
          bubbleMood = 'happy';
          bubbleText = 'Nochmal probieren!';
          bubbleTimer = 1.2;
          SoundFX.playCorrect(1);
          spawnConfetti();
        } else {
          mood = 'sad';
          moodTimer = 1.2;
          bubbleMood = 'sad';
          bubbleText = 'Fast! Schau nochmal!';
          bubbleTimer = 1.2;
          SoundFX.playWrong();
        }
        nextTimer = setTimeout(() => {
          if (running && mode === 'sequence') {
            playSequenceDemo();
          }
        }, 1250);
      }
    }
  }

  function resetRound() {
    clearAllTimers();
    score = 0;
    streak = 0;
    mood = 'normal';
    moodTimer = 0;
    bubbleText = '';
    bubbleTimer = 0;
    donkeyAction = 'idle';
    particles.length = 0;
    seqIds = [];
    if (mode === 'sequence') {
      startNewSequence({ resetLen: true });
    } else {
      nextPlayCommand();
    }
  }

  let openedMode = mode;
  let openedDiff = difficulty;

  function openModal() {
    running = false;
    openedMode = mode;
    openedDiff = difficulty;
    clearAllTimers();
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
    } else if (mode !== openedMode || difficulty !== openedDiff) {
      if (mode === 'sequence') {
        startNewSequence({ resetLen: true });
      } else {
        nextPlayCommand();
      }
    } else if (mode === 'sequence') {
      playSequenceDemo();
    } else {
      nextPlayCommand();
    }
  }

  // --- Wiring ---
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
    if (mode === 'play' && currentCmd) {
      SoundFX.speakGerman(currentCmd.speakText);
    } else {
      SoundFX.speakGerman(taskTextEl.textContent);
    }
  });

  actionBtns.forEach((btn) => {
    btn.addEventListener('click', () => handleActionTap(btn.dataset.actionId, btn));
  });

  stopBtn.addEventListener('click', () => {
    if (!running || roundLocked || mode !== 'play') return;
    SoundFX.unlock();
    if (!currentCmd.isSimonSays) {
      resolvePlayRound(true, stopBtn, null);
    } else {
      resolvePlayRound(false, stopBtn, null);
    }
  });

  replayBtn.addEventListener('click', () => {
    if (!running || mode !== 'sequence' || seqPhase === 'watch') return;
    SoundFX.unlock();
    playSequenceDemo();
  });

  container.querySelectorAll('[data-simon-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      mode = btn.dataset.simonMode === 'sequence' ? 'sequence' : 'play';
      syncModalControls();
    });
  });

  container.querySelectorAll('[data-simon-diff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      SoundFX.playClick();
      difficulty = btn.dataset.simonDiff === 'easy' ? 'easy' : 'classic';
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
    if (!running) return;
    const idx = Number(ev.key) - 1;
    if (idx >= 0 && idx < DONKEY_ACTIONS.length) {
      const btn = actionBtns[idx];
      if (btn && !btn.hidden && !btn.disabled) {
        handleActionTap(btn.dataset.actionId, btn);
      }
    } else if (ev.key === ' ' && mode === 'play' && !stopBtn.disabled) {
      ev.preventDefault();
      stopBtn.click();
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
    if (bubbleTimer > 0) bubbleTimer = Math.max(0, bubbleTimer - dt);

    if (actionTimer > 0) {
      actionTimer -= dt;
      if (actionTimer <= 0) {
        donkeyAction = 'idle';
      }
    }

    if (running && mode === 'play' && !currentCmd.isSimonSays && !roundLocked) {
      roundElapsed += dt;
      const pct = Math.max(0, 1 - roundElapsed / TRICK_WAIT_SECONDS);
      timerFill.style.width = `${(pct * 100).toFixed(1)}%`;
      if (roundElapsed >= TRICK_WAIT_SECONDS) {
        resolvePlayRound(true, stopBtn, null);
      }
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
      p.vy += 160 * dt;
    }

    ctx.clearRect(0, 0, viewW, viewH);
    drawDonkeyStage(ctx, viewW, viewH, time);

    const scale = Math.max(0.7, Math.min(viewW / 320, viewH / 260, 1.38));
    const donkeyY = viewH * 0.56;
    const actionProg = actionDuration > 0 ? 1 - Math.max(0, actionTimer) / actionDuration : 0;
    drawPlushDonkey(ctx, viewW * 0.5, donkeyY, scale, {
      time,
      action: donkeyAction,
      actionProgress: actionProg,
      mood,
      blink: blinkActive > 0 ? 1 : 0
    });

    drawDonkeyParticles(ctx, particles);

    if (bubbleTimer > 0 && bubbleText) {
      drawDonkeyBubble(ctx, viewW, viewW * 0.5, donkeyY - 82 * scale, bubbleText, bubbleMood, Math.min(1, bubbleTimer * 2));
    }

    rafId = requestAnimationFrame(tick);
  }

  syncMuteIcon();
  syncHud();
  syncButtons();
  syncModalControls();
  rafId = requestAnimationFrame(tick);

  return function destroy() {
    clearAllTimers();
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    window.removeEventListener('keydown', handleKeyDown);
  };
}
