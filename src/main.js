// Kronenklau – app controller: screen flow, human input, AI turns, saving.

import {
  createGame,
  playCard,
  challenge,
  acknowledgeReveal,
  canPlay,
  canChallenge,
  CARD_TYPES,
  MAX_CENTER,
} from './rules.js';
import { CHARACTERS, getCharacter, chooseAction } from './ai.js';
import {
  loadSettings,
  saveSettings,
  sanitizeSettings,
  loadGame,
  saveGame,
  clearGame,
} from './storage.js';
import { sfx, unlockAudio, setSoundEnabled, setVibrationEnabled, vibrate } from './audio.js';
import * as V from './views.js';

const app = {
  screen: 'home',
  state: null,
  settings: loadSettings(),
  ui: {
    selectedCardId: null,
    sheetOpen: false,
    logOpen: false,
    menuOpen: false,
    rulesOpen: false,
    settingsOpen: false,
    returnToMenu: false,
    opponents: [],
  },
  reveal: null,
  lastGold: {},
  gen: 0,
  running: false,
  revealResolve: null,
  aiTimer: null,
  flipTimer: null,
  verdictTimer: null,
  autoTimer: null,
  extraCoinTimer: null,
  hasSave: false,
  saveInfo: '',
  canInstall: false,
  deferredPrompt: null,
  isStandalone: false,
  isIOS: false,
  endAnnounced: null,
};

let els = { app: null, overlay: null };

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function wait(ms) {
  return new Promise((resolve) => {
    app.aiTimer = setTimeout(resolve, ms);
  });
}

function humanSeat() {
  return app.state ? app.state.players.findIndex((p) => p.isHuman) : -1;
}

function canHumanAct() {
  const st = app.state;
  return Boolean(st && st.phase === 'playing' && st.turn === humanSeat());
}

function applyAudio() {
  setSoundEnabled(app.settings.sound);
  setVibrationEnabled(app.settings.vibration);
}

function syncLastGold(st) {
  app.lastGold = st ? Object.fromEntries(st.players.map((p) => [p.id, p.gold])) : {};
}

function persistSettings() {
  app.settings = sanitizeSettings(app.settings);
  saveSettings(app.settings);
}

function pickOpponents(n) {
  const ids = CHARACTERS.map((c) => c.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, Math.min(4, Math.max(1, n)));
}

function updateSaveInfo() {
  const saved = loadGame();
  app.hasSave = Boolean(saved && saved.phase !== 'over');
  if (app.hasSave) {
    const cur = saved.players[saved.turn];
    app.saveInfo = `Runde ${saved.round} · ${saved.players.length} Spieler · ${cur.isHuman ? 'du bist dran' : `${cur.name} ist dran`}`;
  } else {
    app.saveInfo = '';
  }
}

function cancelTimers() {
  clearTimeout(app.aiTimer);
  clearTimeout(app.flipTimer);
  clearTimeout(app.verdictTimer);
  clearTimeout(app.autoTimer);
  clearTimeout(app.extraCoinTimer);
}

function newGeneration() {
  app.gen += 1;
  app.running = false;
  const resolve = app.revealResolve;
  app.revealResolve = null;
  app.reveal = null;
  cancelTimers();
  if (resolve) resolve();
  app.ui.sheetOpen = false;
  app.ui.selectedCardId = null;
  app.ui.logOpen = false;
  app.ui.menuOpen = false;
  app.ui.rulesOpen = false;
  app.ui.settingsOpen = false;
  app.ui.returnToMenu = false;
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

function render() {
  if (!els.app) return;
  if (app.screen === 'home') {
    els.app.innerHTML = V.homeView(app);
  } else if (app.screen === 'setup') {
    els.app.innerHTML = V.setupView(app);
  } else if (app.state) {
    els.app.innerHTML = V.gameView(app);
  }
  els.overlay.innerHTML = V.overlayView(app);

  const list = document.getElementById('log-list');
  if (list) {
    list.scrollTop = list.scrollHeight;
    requestAnimationFrame(() => {
      list.scrollTop = list.scrollHeight;
    });
  }

  // Keep the gold snapshot for the flash animation, but not while the reveal
  // overlay is open – the flash should be visible when the overlay closes.
  if (app.screen === 'game' && app.state && app.state.phase === 'playing') {
    syncLastGold(app.state);
  }
  document.body.dataset.screen = app.screen;
}

// ---------------------------------------------------------------------------
// Game flow: start, resume, end
// ---------------------------------------------------------------------------

function startNewGame() {
  newGeneration();
  persistSettings();
  applyAudio();

  const s = app.settings;
  if (!app.ui.opponents || app.ui.opponents.length !== s.opponents) {
    app.ui.opponents = pickOpponents(s.opponents);
  }
  const players = [{ name: s.humanName, isHuman: true }];
  for (let i = 0; i < s.opponents; i++) {
    const ch = getCharacter(app.ui.opponents[i]) || CHARACTERS[i % CHARACTERS.length];
    players.push({ name: ch.name, characterId: ch.id, difficulty: s.difficulty });
  }

  app.state = createGame({ players, rng: Math.random });
  app.screen = 'game';
  app.endAnnounced = null;
  syncLastGold(app.state);
  saveGame(app.state);
  updateSaveInfo();
  unlockAudio();
  sfx.card();
  render();
  pump();
}

function resumeGame() {
  const saved = loadGame();
  if (!saved) {
    updateSaveInfo();
    render();
    return;
  }
  newGeneration();
  app.state = saved;
  app.screen = 'game';
  app.endAnnounced = null;
  app.ui.opponents = saved.players.filter((p) => !p.isHuman).map((p) => p.characterId || '');
  syncLastGold(saved);
  unlockAudio();
  render();
  pump();
}

function goHome() {
  newGeneration();
  app.screen = 'home';
  app.state = null;
  updateSaveInfo();
  sfx.click();
  render();
}

function applyAIAction(st, actor, action) {
  if (action.type === 'challenge' && canChallenge(st, actor)) {
    challenge(st, actor);
    sfx.click();
    vibrate(8);
    return;
  }
  if (action.type === 'play' && canPlay(st, actor)) {
    try {
      playCard(st, actor, action.cardId, action.claim, Math.random);
      sfx.card();
      return;
    } catch {
      /* fall through to a safe legal action */
    }
  }
  if (canChallenge(st, actor)) {
    challenge(st, actor);
  } else if (canPlay(st, actor)) {
    const p = st.players[actor];
    playCard(st, actor, p.hand[0].id, p.hand[0].type, Math.random);
  }
}

function aiDelay(st) {
  const p = st.players[st.turn];
  const base = p.difficulty === 'leicht' ? 700 : p.difficulty === 'schwer' ? 1000 : 820;
  return base + Math.random() * 420 + (st.center.length === 0 ? 260 : 0);
}

function dismissReveal() {
  const resolve = app.revealResolve;
  if (!resolve) return;
  app.revealResolve = null;
  clearTimeout(app.autoTimer);
  clearTimeout(app.flipTimer);
  clearTimeout(app.verdictTimer);
  clearTimeout(app.extraCoinTimer);
  resolve();
}

function presentReveal(st, myGen) {
  return new Promise((resolve) => {
    const rev = st.reveal;
    const human = humanSeat();
    const auto = human >= 0 && rev.challengerId !== human && rev.claimantId !== human;
    app.reveal = { auto };
    app.revealResolve = resolve;
    render();

    clearTimeout(app.flipTimer);
    clearTimeout(app.verdictTimer);
    clearTimeout(app.autoTimer);

    app.flipTimer = setTimeout(() => {
      if (app.gen !== myGen) return;
      const card = document.getElementById('flip-card');
      if (card) card.classList.add('is-flipped');
      sfx.flip();
      vibrate(18);
    }, 430);

    app.verdictTimer = setTimeout(() => {
      if (app.gen !== myGen) return;
      if (rev.truthful) {
        sfx.truth();
        app.extraCoinTimer = setTimeout(() => {
          if (app.gen === myGen) sfx.coin();
        }, 260);
      } else {
        sfx.lie();
      }
      vibrate(rev.truthful ? [30, 40, 40] : [110]);
    }, 1020);

    if (auto) {
      app.autoTimer = setTimeout(() => {
        if (app.revealResolve === resolve) dismissReveal();
      }, 5000);
    }
  });
}

async function pump() {
  if (app.running) return;
  app.running = true;
  const myGen = app.gen;

  try {
    while (app.gen === myGen && app.screen === 'game' && app.state) {
      const st = app.state;

      if (st.phase === 'over') {
        clearGame();
        updateSaveInfo();
        if (app.endAnnounced !== st) {
          app.endAnnounced = st;
          const human = humanSeat();
          const won = human >= 0 && st.result && st.result.winnerIds.includes(human);
          sfx[won ? 'win' : 'lose']();
          vibrate(won ? [40, 60, 40, 60, 140] : [180]);
        }
        render();
        return;
      }

      if (st.phase === 'reveal') {
        await presentReveal(st, myGen);
        if (app.gen !== myGen) return;
        acknowledgeReveal(st, Math.random);
        app.reveal = null;
        saveGame(st);
        // The loop renders again on its next iteration; skipping the render
        // here keeps the gold flash animation on the table visible.
        continue;
      }

      const p = st.players[st.turn];
      if (p.isHuman) {
        render();
        return;
      }

      // AI turn
      render();
      await wait(aiDelay(st));
      if (app.gen !== myGen) return;
      if (app.state !== st || st.phase !== 'playing') continue;

      let action;
      try {
        action = chooseAction(st, st.turn, { rng: Math.random });
      } catch {
        action = { type: 'challenge' };
      }
      applyAIAction(st, st.turn, action);
      saveGame(st);
      render();
      await wait(160);
    }
  } finally {
    if (app.gen === myGen) app.running = false;
  }
}

// ---------------------------------------------------------------------------
// Human actions
// ---------------------------------------------------------------------------

function closeSheet() {
  app.ui.sheetOpen = false;
  app.ui.selectedCardId = null;
  render();
}

function humanChooseClaim(claim) {
  const st = app.state;
  const me = humanSeat();
  if (!st || me < 0) return;
  const cardId = app.ui.selectedCardId;
  const valid =
    canPlay(st, me) &&
    CARD_TYPES.includes(claim) &&
    st.players[me].hand.some((c) => c.id === cardId);
  if (!valid) {
    closeSheet();
    return;
  }
  unlockAudio();
  playCard(st, me, cardId, claim, Math.random);
  sfx.card();
  vibrate(14);
  app.ui.sheetOpen = false;
  app.ui.selectedCardId = null;
  saveGame(st);
  updateSaveInfo();
  render();
  pump();
}

function humanChallenge() {
  const st = app.state;
  const me = humanSeat();
  if (!st || me < 0 || !canChallenge(st, me)) return;
  unlockAudio();
  challenge(st, me);
  sfx.click();
  vibrate(12);
  app.ui.sheetOpen = false;
  app.ui.selectedCardId = null;
  saveGame(st);
  render();
  pump();
}

function closeOverlays() {
  app.ui.rulesOpen = false;
  app.ui.settingsOpen = false;
  app.ui.menuOpen = false;
  app.ui.logOpen = false;
  if (app.ui.returnToMenu) {
    app.ui.returnToMenu = false;
    app.ui.menuOpen = true;
  }
  sfx.click();
  render();
}

// ---------------------------------------------------------------------------
// Event handlers (delegated)
// ---------------------------------------------------------------------------

const actions = {
  'nav-setup': () => {
    app.ui.opponents = pickOpponents(app.settings.opponents);
    app.screen = 'setup';
    sfx.click();
    render();
  },
  'nav-home': () => {
    app.screen = 'home';
    updateSaveInfo();
    sfx.click();
    render();
  },
  'start-game': () => {
    sfx.click();
    startNewGame();
  },
  resume: () => {
    sfx.click();
    resumeGame();
  },
  rematch: () => {
    sfx.click();
    startNewGame();
  },
  'new-game': () => {
    sfx.click();
    startNewGame();
  },
  'go-home': () => {
    goHome();
  },
  'set-opponents': (el) => {
    const n = Number(el.dataset.n);
    if (![1, 2, 3, 4].includes(n)) return;
    app.settings.opponents = n;
    saveSettings(sanitizeSettings(app.settings));
    app.ui.opponents = pickOpponents(n);
    sfx.click();
    render();
  },
  'set-difficulty': (el) => {
    const d = el.dataset.d;
    if (!['leicht', 'mittel', 'schwer'].includes(d)) return;
    app.settings.difficulty = d;
    saveSettings(sanitizeSettings(app.settings));
    sfx.click();
    render();
  },
  'toggle-sound': () => {
    app.settings.sound = !app.settings.sound;
    persistSettings();
    applyAudio();
    if (app.settings.sound) sfx.click();
    render();
  },
  'toggle-vibration': () => {
    app.settings.vibration = !app.settings.vibration;
    persistSettings();
    applyAudio();
    vibrate(25);
    render();
  },
  'open-rules': () => {
    app.ui.returnToMenu = app.ui.menuOpen;
    app.ui.rulesOpen = true;
    app.ui.menuOpen = false;
    app.ui.settingsOpen = false;
    app.ui.logOpen = false;
    sfx.click();
    render();
  },
  'open-settings': () => {
    app.ui.returnToMenu = app.ui.menuOpen;
    app.ui.settingsOpen = true;
    app.ui.menuOpen = false;
    app.ui.rulesOpen = false;
    app.ui.logOpen = false;
    sfx.click();
    render();
  },
  'open-menu': () => {
    app.ui.menuOpen = true;
    app.ui.returnToMenu = false;
    sfx.click();
    render();
  },
  'open-log': () => {
    app.ui.logOpen = true;
    sfx.click();
    render();
  },
  'close-overlays': () => closeOverlays(),
  backdrop: (el, e) => {
    if (e.target !== el) return;
    const kind = el.dataset.kind;
    if (kind === 'sheet') closeSheet();
    else closeOverlays();
  },
  'reveal-backdrop': (el, e) => {
    if (e.target !== el) return;
    dismissReveal();
  },
  'select-card': (el) => {
    if (!canHumanAct()) return;
    const held = app.state.players[humanSeat()].hand.some((c) => c.id === el.dataset.card);
    if (!held) return;
    app.ui.selectedCardId = el.dataset.card;
    app.ui.sheetOpen = true;
    sfx.click();
    render();
  },
  'close-sheet': () => {
    sfx.click();
    closeSheet();
  },
  'choose-claim': (el) => humanChooseClaim(el.dataset.claim),
  challenge: () => humanChallenge(),
  'reveal-continue': () => {
    sfx.click();
    dismissReveal();
  },
  install: async () => {
    const prompt = app.deferredPrompt;
    if (!prompt) return;
    app.deferredPrompt = null;
    app.canInstall = false;
    try {
      prompt.prompt();
      await prompt.userChoice;
    } catch {
      /* ignore */
    }
    render();
  },
};

function bindEvents() {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const fn = actions[el.dataset.action];
    if (fn) fn(el, e);
  });

  document.addEventListener('input', (e) => {
    const el = e.target.closest('[data-input="name"]');
    if (!el) return;
    app.settings.humanName = el.value.slice(0, 14);
    saveSettings({ ...app.settings, humanName: el.value.trim() || 'Ron' });
  });

  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-input="name"]');
    if (!el) return;
    app.settings.humanName = el.value.trim().slice(0, 14) || 'Ron';
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (app.ui.sheetOpen) closeSheet();
      else if (app.reveal && app.revealResolve && !app.reveal.auto) dismissReveal();
      else if (app.ui.rulesOpen || app.ui.settingsOpen || app.ui.menuOpen || app.ui.logOpen) closeOverlays();
    }
  });

  document.addEventListener('pointerdown', () => unlockAudio(), { once: true, passive: true });
}

// ---------------------------------------------------------------------------
// PWA
// ---------------------------------------------------------------------------

function setupPWA() {
  const ua = navigator.userAgent || '';
  app.isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  app.isStandalone =
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

  if ('serviceWorker' in navigator && document.querySelector('meta[name="kk-pwa"]')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    app.deferredPrompt = e;
    app.canInstall = true;
    if (app.screen === 'home') render();
  });

  window.addEventListener('appinstalled', () => {
    app.deferredPrompt = null;
    app.canInstall = false;
    render();
  });
}

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------

function boot() {
  els.app = document.getElementById('app');
  els.overlay = document.getElementById('overlay-root');
  applyAudio();
  updateSaveInfo();
  bindEvents();
  setupPWA();
  render();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
