import { APPS } from './apps.js';
import { SoundFX } from './audio.js';
import { drawZeselCar } from './games/zesel/renderer.js';
import { mountZeselGame } from './games/zesel/engine.js';
import { drawOwlPreview } from './games/uhrzeit/renderer.js';
import { mountUhrzeitGame } from './games/uhrzeit/engine.js';
import { drawPlushDonkeyPreview } from './games/eselsagt/renderer.js';
import { mountEselSagtGame } from './games/eselsagt/engine.js';
import { drawLetterPreview } from './games/buchstaben/renderer.js';
import { mountBuchstabenGame } from './games/buchstaben/engine.js';
import { drawHedgehogPreview } from './games/igel/renderer.js';
import { mountIgelGame } from './games/igel/engine.js';
import { drawBeePreview } from './games/biene/renderer.js';
import { mountBieneGame } from './games/biene/engine.js';
import { drawFoxPreview } from './games/fuchs/renderer.js';
import { mountFuchsGame } from './games/fuchs/engine.js';
import { drawTurtlePreview } from './games/schildkroete/renderer.js';
import { mountSchildkroeteGame } from './games/schildkroete/engine.js';

const PROGRESS_KEY = 'lernwelt_progress_v1';

const DEFAULT_PROGRESS = {
  totalStars: 0,
  zeselBestRun: 0,
  zeselBestStreak: 0,
  zeselMathSolved: 0,
  zeselWordsSolved: 0,
  uhrzeitBestRun: 0,
  uhrzeitBestStreak: 0,
  uhrzeitSolved: 0,
  games: {}
};

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, games: {} };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      games: { ...(parsed.games || {}) }
    };
  } catch {
    return { ...DEFAULT_PROGRESS, games: {} };
  }
}

function saveProgress(progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors in private browsing mode
  }
}

function getGameRecord(progress, appId) {
  const g = progress.games && progress.games[appId];
  if (appId === 'zesel') {
    return {
      bestRun: Math.max(progress.zeselBestRun || 0, g?.bestRun || 0),
      bestStreak: Math.max(progress.zeselBestStreak || 0, g?.bestStreak || 0)
    };
  }
  if (appId === 'uhrzeit') {
    return {
      bestRun: Math.max(progress.uhrzeitBestRun || 0, g?.bestRun || 0),
      bestStreak: Math.max(progress.uhrzeitBestStreak || 0, g?.bestStreak || 0)
    };
  }
  return {
    bestRun: g?.bestRun || 0,
    bestStreak: g?.bestStreak || 0
  };
}

function updateGameProgress(appId, { deltaStars = 0, score = 0, mode, bestStreak = 0, solvedDelta = 0 }) {
  const progress = loadProgress();
  progress.totalStars += deltaStars;

  const prev = progress.games[appId] || { bestRun: 0, bestStreak: 0, solved: 0 };
  progress.games[appId] = {
    bestRun: Math.max(prev.bestRun || 0, score),
    bestStreak: Math.max(prev.bestStreak || 0, bestStreak),
    solved: (prev.solved || 0) + solvedDelta
  };

  if (appId === 'zesel') {
    if (score > progress.zeselBestRun) progress.zeselBestRun = score;
    if (bestStreak > progress.zeselBestStreak) progress.zeselBestStreak = bestStreak;
    if (solvedDelta > 0) {
      if (mode === 'words') progress.zeselWordsSolved += solvedDelta;
      else progress.zeselMathSolved += solvedDelta;
    }
  } else if (appId === 'uhrzeit') {
    if (score > progress.uhrzeitBestRun) progress.uhrzeitBestRun = score;
    if (bestStreak > progress.uhrzeitBestStreak) progress.uhrzeitBestStreak = bestStreak;
    if (solvedDelta > 0) progress.uhrzeitSolved += solvedDelta;
  }

  saveProgress(progress);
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
  const rec = getGameRecord(progress, item.id);
  if (rec.bestRun > 0) {
    return `⭐ Rekord: ${rec.bestRun} • Serie: ${rec.bestStreak}`;
  }
  return item.id === 'zesel' ? 'Tippe zum Losfahren!' : 'Tippe zum Spielen!';
}

function renderHome() {
  document.body.classList.remove('is-game-active');
  const progress = loadProgress();

  const cardsHtml = APPS.map((item) => {
    if (item.playable) {
      const statsText = getAppStatsText(item, progress);
      const previewClass = item.previewKind
        ? `app-card__preview app-card__preview--${item.previewKind}`
        : 'app-card__preview';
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
        Tippe auf eine App, um loszuspielen. Viel Spaß beim Entdecken!
      </footer>
    </main>
  `;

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

  appRoot.querySelectorAll('[data-coming-soon]').forEach((card) => {
    const triggerToast = () => {
      SoundFX.unlock();
      SoundFX.playClick();
      showToast('Dieses Spiel kommt bald!');
    };
    card.addEventListener('click', triggerToast);
    card.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        triggerToast();
      }
    });
  });

  const previewDrawers = {
    zesel: (ctx, w, h, t, blink) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#efd8a8';
      ctx.beginPath();
      ctx.moveTo(w * 0.3, h * 0.56);
      ctx.lineTo(w * 0.7, h * 0.56);
      ctx.lineTo(w * 0.9, h);
      ctx.lineTo(w * 0.1, h);
      ctx.closePath();
      ctx.fill();

      drawZeselCar(ctx, w * 0.5, h * 0.65, Math.min(w / 195, h / 155), {
        time: t,
        mood: Math.sin(t * 0.8) > 0.5 ? 'happy' : 'normal',
        tilt: Math.sin(t * 2.1) * 0.18,
        bounceY: Math.sin(t * 6.5) * 1.8,
        blink,
        wheelPhase: t * 10
      });
    },
    eselsagt: (ctx, w, h, t, blink) => drawPlushDonkeyPreview(ctx, w, h, t, blink),
    uhrzeit: (ctx, w, h, t, blink) => drawOwlPreview(ctx, w, h, t, blink),
    buchstaben: (ctx, w, h, t, blink) => drawLetterPreview(ctx, w, h, t, blink),
    igel: (ctx, w, h, t, blink) => drawHedgehogPreview(ctx, w, h, t, blink),
    biene: (ctx, w, h, t, blink) => drawBeePreview(ctx, w, h, t, blink),
    fuchs: (ctx, w, h, t, blink) => drawFoxPreview(ctx, w, h, t, blink),
    schildkroete: (ctx, w, h, t, blink) => drawTurtlePreview(ctx, w, h, t, blink)
  };

  const previewItems = Array.from(appRoot.querySelectorAll('[data-preview]'))
    .map((el) => ({
      el,
      ctx: el.getContext('2d'),
      draw: previewDrawers[el.dataset.preview]
    }))
    .filter((entry) => entry.ctx && entry.draw);

  let previewRaf = 0;
  if (previewItems.length > 0) {
    const startMs = performance.now();
    let blinkCountdown = 2.0;
    let blinkDur = 0;
    let lastMs = startMs;

    const renderPreviews = (now) => {
      const dt = Math.min((now - lastMs) / 1000, 0.05);
      lastMs = now;
      const t = (now - startMs) / 1000;

      blinkCountdown -= dt;
      if (blinkCountdown <= 0) {
        blinkDur = 0.14;
        blinkCountdown = 2.2 + Math.random() * 2.5;
      }
      if (blinkDur > 0) blinkDur = Math.max(0, blinkDur - dt);
      const blink = blinkDur > 0 ? 1 : 0;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      for (const item of previewItems) {
        const rect = item.el.getBoundingClientRect();
        if (rect.width <= 10 || rect.height <= 10) continue;
        const targetW = Math.round(rect.width * dpr);
        const targetH = Math.round(rect.height * dpr);
        if (item.el.width !== targetW || item.el.height !== targetH) {
          item.el.width = targetW;
          item.el.height = targetH;
        }
        item.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        item.draw(item.ctx, rect.width, rect.height, t, blink);
      }

      previewRaf = requestAnimationFrame(renderPreviews);
    };

    previewRaf = requestAnimationFrame(renderPreviews);
  }

  return () => {
    cancelAnimationFrame(previewRaf);
  };
}

const ROUTES = {
  '/zesel': (params) =>
    mountZeselGame(appRoot, {
      initialMode: params.get('mode') === 'words' ? 'words' : 'math',
      onBack: () => navigate('#/'),
      onStarsUpdated: (payload) => updateGameProgress('zesel', payload)
    }),
  '/eselsagt': (params) =>
    mountEselSagtGame(appRoot, {
      initialMode: params.get('mode') === 'sequence' ? 'sequence' : 'play',
      onBack: () => navigate('#/'),
      onStarsUpdated: (payload) => updateGameProgress('eselsagt', payload)
    }),
  '/uhrzeit': (params) =>
    mountUhrzeitGame(appRoot, {
      initialMode: params.get('mode') === 'set' ? 'set' : 'read',
      onBack: () => navigate('#/'),
      onStarsUpdated: (payload) => updateGameProgress('uhrzeit', payload)
    }),
  '/buchstaben': (params) =>
    mountBuchstabenGame(appRoot, {
      initialMode: params.get('mode') === 'case' ? 'case' : 'initial',
      onBack: () => navigate('#/'),
      onStarsUpdated: (payload) => updateGameProgress('buchstaben', payload)
    }),
  '/igel': (params) =>
    mountIgelGame(appRoot, {
      initialMode: params.get('mode') === 'cent' ? 'cent' : 'euro',
      onBack: () => navigate('#/'),
      onStarsUpdated: (payload) => updateGameProgress('igel', payload)
    }),
  '/biene': (params) =>
    mountBieneGame(appRoot, {
      initialMode: params.get('mode') === 'listen' ? 'listen' : 'rhyme',
      onBack: () => navigate('#/'),
      onStarsUpdated: (payload) => updateGameProgress('biene', payload)
    }),
  '/fuchs': (params) =>
    mountFuchsGame(appRoot, {
      initialMode: params.get('mode') === 'free' ? 'free' : 'memory',
      onBack: () => navigate('#/'),
      onStarsUpdated: (payload) => updateGameProgress('fuchs', payload)
    }),
  '/schildkroete': (params) =>
    mountSchildkroeteGame(appRoot, {
      initialMode: params.get('mode') === 'plan' ? 'plan' : 'step',
      onBack: () => navigate('#/'),
      onStarsUpdated: (payload) => updateGameProgress('schildkroete', payload)
    })
};

function renderRoute() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const { path, params } = parseRoute();
  const mountFn = ROUTES[path];
  if (mountFn) {
    document.body.classList.add('is-game-active');
    activeCleanup = mountFn(params);
    return;
  }

  activeCleanup = renderHome();
}

window.addEventListener('hashchange', renderRoute);
renderRoute();
