// Local persistence (localStorage). Every call is guarded so the game still
// runs when storage is blocked (private mode, embedded views, file://).

const SAVE_KEY = 'kronenklau.save.v1';
const SETTINGS_KEY = 'kronenklau.settings.v1';

export const DEFAULT_SETTINGS = Object.freeze({
  humanName: 'Ron',
  opponents: 2,
  difficulty: 'mittel',
  sound: true,
  vibration: true,
});

function storage() {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

export function loadSettings() {
  const store = storage();
  if (!store) return { ...DEFAULT_SETTINGS };
  try {
    const raw = store.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return sanitizeSettings(parsed);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function sanitizeSettings(input) {
  const s = input && typeof input === 'object' ? input : {};
  const name = String(s.humanName ?? '').trim().slice(0, 14);
  const opponents = Math.min(4, Math.max(1, Math.round(Number(s.opponents) || DEFAULT_SETTINGS.opponents)));
  const difficulty = ['leicht', 'mittel', 'schwer'].includes(s.difficulty)
    ? s.difficulty
    : DEFAULT_SETTINGS.difficulty;
  return {
    humanName: name || DEFAULT_SETTINGS.humanName,
    opponents,
    difficulty,
    sound: s.sound !== false,
    vibration: s.vibration !== false,
  };
}

export function saveSettings(settings) {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(SETTINGS_KEY, JSON.stringify(sanitizeSettings(settings)));
  } catch {
    /* storage full or blocked: ignore */
  }
}

export function loadGame() {
  const store = storage();
  if (!store) return null;
  try {
    const raw = store.getItem(SAVE_KEY);
    if (!raw) return null;
    const state = JSON.parse(raw);
    if (!isValidSave(state)) return null;
    return state;
  } catch {
    return null;
  }
}

export function isValidSave(state) {
  if (!state || typeof state !== 'object') return false;
  if (!Array.isArray(state.players) || state.players.length < 2) return false;
  if (!['playing', 'reveal', 'over'].includes(state.phase)) return false;
  if (!Array.isArray(state.deck) || !Array.isArray(state.discard)) return false;
  if (!Array.isArray(state.center) || !Array.isArray(state.reveals) || !Array.isArray(state.log)) return false;
  if (!Number.isInteger(state.turn) || state.turn < 0 || state.turn >= state.players.length) return false;
  return true;
}

export function saveGame(state) {
  if (!state) return;
  const store = storage();
  if (!store) return;
  try {
    store.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export function clearGame() {
  const store = storage();
  if (!store) return;
  try {
    store.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}
