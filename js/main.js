import { APPS } from './apps.js';
import { SoundFX } from './audio.js';
import { drawZeselCar } from './games/zesel/renderer.js';
import { mountZeselGame } from './games/zesel/engine.js';
import { drawOwlPreview } from './games/uhrzeit/renderer.js';
import { mountUhrzeitGame } from './games/uhrzeit/engine.js';

const PROGRESS_KEY = 'lernwelt_progress_v1';

const DEFAULT_PROGRESS = {
  totalStars: 0,
  zeselBestRun: 0,
  zeselBestStreak: 0,
  zeselMathSolved: 0,
  zeselWordsSolved: 0,
  uhrzeitBestRun: 0,
  uhrzeitBestStreak: 0,
  uhrzeitSolved: 0
};

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PROGRESS, ...parsed };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors in private browsing mode
  }
}

const appRoot = document.getElementById('app');
const toastEl = document.getElementById('toast');
let toastTimeout = null;
let activeCleanup = null;

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2600);
}

function parseRoute() {
  const raw = window.location.hash || '#/';
  const cleaned = raw.startsWith('#') ? raw.slice(1) : raw;
  const [pathPart, queryPart = ''] = cleaned.split('?');
  const path = pathPart || '/';
  const params = new URLSearchParams(queryPart);
  return { path, params };
}

function navigate(hash) {
  if (window.location.hash === hash) {
    renderRoute();
  } else {
    window.location.hash = hash;
  }
}

function getAppStatsText(item, progress) {
  if (item.id === 'uhrzeit') {
    return progress.uhrzeitBestRun > 0
      ? `⭐ Rekord: ${progress.uhrzeitBestRun} • Serie: ${progress.uhrzeitBestStreak}`
      : 'Tippe zum Üben!';
  }
  return progress.zeselBestRun > 0
    ? `⭐ Rekord: ${progress.zeselBestRun} • Serie: ${progress.zeselBestStreak}`
    : 'Tippe zum Losfahren!';
}

function renderHome() {
  document.body.classList.remove('is-game-active');
  const progress = loadProgress();

  const cardsHtml = APPS.map((item) => {
    if (item.playable) {
      const statsText = getAppStatsText(item, progress);
      const previewClass =
        item.previewKind === 'owl' ? 'app-card__preview app-card__preview--owl' : 'app-card__preview';
      const modeButtons = (item.modes || [])
        .map(
          (m) =>
            `<button type="button" class="mode-chip" data-launch-mode="${m.id}">${m.label}</button>`
        )
        .join('');

      return `
        <article class="app-card app-card--playable" data-app-route="${item.route}" tabindex="0" role="button" aria-label="${item.title} öffnen">
          <span class="app-card__badge app-card__badge--live">Spielen!</span>
          <div class="${previewClass}">
            <canvas class="app-card__canvas" data-preview="${item.id}"></canvas>
          </div>
          <div class="app-card__body">
            <h2 class="app-card__title">${item.title}</h2>
            <p class="app-card__subtitle">${item.subtitle}</p>
            <div class="app-card__stats">${statsText}</div>
          </div>
          <div class="app-card__modes">
            ${modeButtons}
          </div>
        </article>
      `;
    }

    return `
      <article class="app-card app-card--soon" data-coming-soon="${item.title}" tabindex="0" role="button" aria-label="${item.title} -- kommt bald">
        <span class="app-card__badge app-card__badge--soon">Kommt bald</span>
        <div class="app-card__preview app-card__preview--soon" aria-hidden="true">${item.emoji}</div>
        <div class="app-card__body">
          <h2 class="app-card__title">${item.title}</h2>
          <p class="app-card__subtitle">${item.subtitle}</p>
        </div>
      </article>
    `;
  }).join('');

  appRoot.innerHTML = `
    <main class="home-screen">
      <header class="home-hero">
        <div class="home-hero__text">
          <h1 class="home-title">Lernwelt</h1>
          <p class="home-subtitle">Spielerisch lernen mit Zesel &amp; Freunden</p>
        </div>
        <div class="stars-pill" aria-label="Gesammelte Sterne insgesamt">
          <span>⭐</span>
          <span>${progress.totalStars} Sterne</span>
        </div>
      </header>

      <h2 class="section-heading">Unsere Lern-Spiele</h2>

      <section class="app-grid" aria-label="Spiele-Auswahl">
        ${cardsHtml}
      </section>

      <footer class="home-footer">
        Tippe auf eine App, um loszuspielen. Neue Lernspiele folgen bald!
      </footer>
    </main>
  `;

  // Wire playable app cards & mode chips
  appRoot.querySelectorAll('[data-app-route]').forEach((card) => {
    const route = card.getAttribute('data-app-route');
    card.addEventListener('click', (ev) => {
      const modeBtn = ev.target.closest('[data-launch-mode]');
      SoundFX.unlock();
      SoundFX.playClick();
      if (modeBtn) {
        ev.stopPropagation();
        navigate(`${route}?mode=${encodeURIComponent(modeBtn.dataset.launchMode)}`);
      } else {
        navigate(route);
      }
    });
    card.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        SoundFX.unlock();
        SoundFX.playClick();
        navigate(route);
      }
    });
  });

  // Wire upcoming placeholder tiles
  appRoot.querySelectorAll('[data-coming-soon]').forEach((card) => {
    const triggerToast = () => {
      SoundFX.unlock();
      SoundFX.playClick();
      showToast('Dieses Spiel kommt bald! Probier solange Zesels Autofahrt oder die Uhrzeit-Eule!');
    };
    card.addEventListener('click', triggerToast);
    card.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        triggerToast();
      }
    });
  });

  // Animate playable app card previews in one shared animation loop
  const zeselCanvas = appRoot.querySelector('[data-preview="zesel"]');
  const owlCanvas = appRoot.querySelector('[data-preview="uhrzeit"]');
  let previewRaf = 0;

  if (zeselCanvas || owlCanvas) {
    const zCtx = zeselCanvas ? zeselCanvas.getContext('2d') : null;
    const oCtx = owlCanvas ? owlCanvas.getContext('2d') : null;
    const startMs = performance.now();
    let blinkCountdown = 2.0;
    let blinkDur = 0;
    let lastMs = startMs;

    const sizeCanvas = (canvasEl, ctx) => {
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width <= 10 || rect.height <= 10) return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvasEl.width !== targetW || canvasEl.height !== targetH) {
        canvasEl.width = targetW;
        canvasEl.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: rect.width, h: rect.height };
    };

    const renderPreviews = (now) => {
      const dt = Math.min((now - lastMs) / 1000, 0.05);
      lastMs = now;
      const t = (now - startMs) / 1000;

      blinkCountdown -= dt;
      if (blinkCountdown <= 0) {
        blinkDur = 0.14;
        blinkCountdown = 2.2 + Math.random() * 2.5;
      }
      if (blinkDur > 0) {
        blinkDur = Math.max(0, blinkDur - dt);
      }

      if (zeselCanvas && zCtx) {
        const dim = sizeCanvas(zeselCanvas, zCtx);
        if (dim) {
          const { w, h } = dim;
          zCtx.clearRect(0, 0, w, h);
          zCtx.fillStyle = '#efd8a8';
          zCtx.beginPath();
          zCtx.moveTo(w * 0.3, h * 0.56);
          zCtx.lineTo(w * 0.7, h * 0.56);
          zCtx.lineTo(w * 0.9, h);
          zCtx.lineTo(w * 0.1, h);
          zCtx.closePath();
          zCtx.fill();

          const carScale = Math.min(w / 195, h / 155);
          drawZeselCar(zCtx, w * 0.5, h * 0.65, carScale, {
            time: t,
            mood: Math.sin(t * 0.8) > 0.5 ? 'happy' : 'normal',
            tilt: Math.sin(t * 2.1) * 0.18,
            bounceY: Math.sin(t * 6.5) * 1.8,
            blink: blinkDur > 0 ? 1 : 0,
            wheelPhase: t * 10
          });
        }
      }

      if (owlCanvas && oCtx) {
        const dim = sizeCanvas(owlCanvas, oCtx);
        if (dim) {
          drawOwlPreview(oCtx, dim.w, dim.h, t, blinkDur > 0 ? 1 : 0);
        }
      }

      previewRaf = requestAnimationFrame(renderPreviews);
    };

    previewRaf = requestAnimationFrame(renderPreviews);
  }

  return () => {
    cancelAnimationFrame(previewRaf);
  };
}

function renderRoute() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const { path, params } = parseRoute();
  if (path === '/zesel') {
    document.body.classList.add('is-game-active');
    const initialMode = params.get('mode') === 'words' ? 'words' : 'math';
    activeCleanup = mountZeselGame(appRoot, {
      initialMode,
      onBack: () => navigate('#/'),
      onStarsUpdated: ({ deltaStars = 0, score = 0, mode, bestStreak = 0, solvedDelta = 0 }) => {
        const progress = loadProgress();
        progress.totalStars += deltaStars;
        if (score > progress.zeselBestRun) progress.zeselBestRun = score;
        if (bestStreak > progress.zeselBestStreak) progress.zeselBestStreak = bestStreak;
        if (solvedDelta > 0) {
          if (mode === 'words') progress.zeselWordsSolved += solvedDelta;
          else progress.zeselMathSolved += solvedDelta;
        }
        saveProgress(progress);
      }
    });
    return;
  }

  if (path === '/uhrzeit') {
    document.body.classList.add('is-game-active');
    const initialMode = params.get('mode') === 'set' ? 'set' : 'read';
    activeCleanup = mountUhrzeitGame(appRoot, {
      initialMode,
      onBack: () => navigate('#/'),
      onStarsUpdated: ({ deltaStars = 0, score = 0, bestStreak = 0, solvedDelta = 0 }) => {
        const progress = loadProgress();
        progress.totalStars += deltaStars;
        if (score > progress.uhrzeitBestRun) progress.uhrzeitBestRun = score;
        if (bestStreak > progress.uhrzeitBestStreak) progress.uhrzeitBestStreak = bestStreak;
        if (solvedDelta > 0) {
          progress.uhrzeitSolved += solvedDelta;
        }
        saveProgress(progress);
      }
    });
    return;
  }

  activeCleanup = renderHome();
}

window.addEventListener('hashchange', renderRoute);
renderRoute();
