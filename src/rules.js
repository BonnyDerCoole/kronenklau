// Kronenklau – pure game rules. No DOM, no timers, fully serializable state.
//
// Turn flow:
//   phase 'playing' -> (playCard | challenge)
//   playCard on the last hand card draws 2 new cards at once from the draw
//   pile. If the draw pile is empty at that moment, the player has no cards
//   and the draw pile is empty, so the game ends right there (phase 'over').
//   challenge -> phase 'reveal' (pending reveal for the UI) -> acknowledgeReveal
//   clears the table and gives the turn to the loser of the challenge.
//
//   Draw pile empty + discard pile not empty at the end of a round:
//   acknowledgeReveal shuffles the discard pile (including the cards of the
//   cleared table) into a new draw pile. This keeps the "shuffle the discard
//   pile" rule alive while the end condition (empty draw pile + player without
//   cards) stays reachable.

import {
  startText,
  describePlay,
  describeChallenge,
  revealTexts,
  drawText,
  reshuffleText,
  nextRoundText,
  emptyHandText,
  endText,
} from './format.js';

export const CARD_TYPES = Object.freeze(['Dieb', 'Wächter', 'Händler', 'Krone']);

export const DECK_COUNTS = Object.freeze({ Dieb: 6, Wächter: 6, Händler: 6, Krone: 4 });
export const TOTAL_CARDS = 22;
export const START_GOLD = 6;
export const START_HAND = 2;
export const MAX_CENTER = 5;
export const CROWN_VALUE = 3;
export const CHALLENGE_COST = 2;

// cost: what the doubter pays when the claim was true
// extra: Dieb extra payment, bank: gold from the bank, crown: crown kept
export const EFFECTS = Object.freeze({
  Dieb: Object.freeze({ cost: 2, extra: 1, bank: 0, crown: false }),
  Wächter: Object.freeze({ cost: 3, extra: 0, bank: 0, crown: false }),
  Händler: Object.freeze({ cost: 2, extra: 0, bank: 1, crown: false }),
  Krone: Object.freeze({ cost: 2, extra: 0, bank: 2, crown: true }),
});

export class RuleError extends Error {
  constructor(code, message) {
    super(message || code);
    this.name = 'RuleError';
    this.code = code;
  }
}

// Seeded RNG (mulberry32) so tests and simulations are reproducible.
export function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rng = Math.random) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function addLog(state, kind, text, extra = {}) {
  state.log.push({ round: state.round, kind, text, ...extra });
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

export function createGame(config = {}) {
  const { players, rng = Math.random } = config;
  if (!Array.isArray(players) || players.length < 2 || players.length > 5) {
    throw new RuleError('players', 'Es werden 2 bis 5 Spieler benötigt.');
  }

  const state = {
    version: 1,
    players: players.map((p, i) => {
      const name = String(p.name ?? '').trim().slice(0, 16) || `Spieler ${i + 1}`;
      return {
        id: i,
        name,
        isHuman: Boolean(p.isHuman),
        characterId: p.characterId || null,
        difficulty: p.difficulty || 'mittel',
        gold: START_GOLD,
        hand: [],
        crowns: 0,
      };
    }),
    deck: [],
    discard: [],
    center: [],
    keptCrowns: [],
    turn: 0,
    phase: 'playing',
    round: 1,
    reveals: [],
    reveal: null,
    log: [],
    nextCardId: 0,
    result: null,
  };

  for (const type of CARD_TYPES) {
    for (let i = 0; i < DECK_COUNTS[type]; i++) {
      state.deck.push({ id: `k${++state.nextCardId}`, type });
    }
  }
  shuffle(state.deck, rng);

  for (const p of state.players) {
    for (let i = 0; i < START_HAND; i++) p.hand.push(state.deck.pop());
  }

  addLog(state, 'info', startText(state.players[0]));
  return state;
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export function currentPlayer(state) {
  return state.players[state.turn];
}

export function mustChallenge(state) {
  return state.phase === 'playing' && state.center.length >= MAX_CENTER;
}

export function canChallenge(state, playerIdx) {
  return state.phase === 'playing' && state.turn === playerIdx && state.center.length > 0;
}

export function canPlay(state, playerIdx) {
  return (
    state.phase === 'playing' &&
    state.turn === playerIdx &&
    state.center.length < MAX_CENTER &&
    state.players[playerIdx].hand.length > 0
  );
}

export function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

// ---------------------------------------------------------------------------
// Playing cards
// ---------------------------------------------------------------------------

function drawCards(state, player, count) {
  let drawn = 0;
  while (drawn < count && state.deck.length > 0) {
    player.hand.push(state.deck.pop());
    drawn++;
  }
  return { drawn };
}

export function playCard(state, playerIdx, cardId, claim, rng = Math.random) {
  if (state.phase !== 'playing') throw new RuleError('not-playing', 'Das Spiel läuft gerade nicht.');
  if (!Number.isInteger(playerIdx) || !state.players[playerIdx]) {
    throw new RuleError('bad-player', 'Unbekannter Spieler.');
  }
  if (state.turn !== playerIdx) throw new RuleError('out-of-turn', 'Dieser Spieler ist nicht am Zug.');
  if (!CARD_TYPES.includes(claim)) throw new RuleError('bad-claim', 'Unbekannte Ansage.');
  if (state.center.length >= MAX_CENTER) {
    throw new RuleError('must-challenge', 'Es liegen 5 Karten in der Mitte – es muss gezweifelt werden.');
  }

  const player = state.players[playerIdx];
  const idx = player.hand.findIndex((c) => c.id === cardId);
  if (idx === -1) throw new RuleError('card-not-in-hand', 'Die Karte ist nicht auf der Hand.');

  const [card] = player.hand.splice(idx, 1);
  state.center.push({ playerId: playerIdx, card, claim });
  addLog(state, 'play', describePlay(player, claim), { playerId: playerIdx, claim });

  // No card left on hand: draw 2 new ones immediately. If the draw pile is
  // empty, the player cannot draw and the game ends (empty pile + no cards).
  if (player.hand.length === 0) {
    if (state.deck.length === 0) {
      addLog(state, 'draw', emptyHandText(player), { playerId: playerIdx });
    } else {
      const { drawn } = drawCards(state, player, START_HAND);
      addLog(state, 'draw', drawText(player, drawn), { playerId: playerIdx });
    }
  }

  if (checkGameEnd(state)) return state;

  state.turn = (playerIdx + 1) % state.players.length;
  return state;
}

// ---------------------------------------------------------------------------
// Doubting
// ---------------------------------------------------------------------------

export function challenge(state, playerIdx) {
  if (state.phase !== 'playing') throw new RuleError('not-playing', 'Das Spiel läuft gerade nicht.');
  if (!Number.isInteger(playerIdx) || !state.players[playerIdx]) {
    throw new RuleError('bad-player', 'Unbekannter Spieler.');
  }
  if (state.turn !== playerIdx) throw new RuleError('out-of-turn', 'Dieser Spieler ist nicht am Zug.');
  if (state.center.length === 0) throw new RuleError('nothing-to-challenge', 'Es liegt keine Karte in der Mitte.');

  const challenger = state.players[playerIdx];
  const last = state.center[state.center.length - 1];
  const claimantIdx = last.playerId;
  const claimant = state.players[claimantIdx];
  if (claimantIdx === playerIdx) throw new RuleError('self-challenge', 'Du kannst dich nicht selbst anzweifeln.');

  const actual = last.card.type;
  const claim = last.claim;
  const truthful = actual === claim;
  const eff = EFFECTS[claim];
  const changes = [];

  const addChange = (idx, delta, reason) => {
    if (delta === 0) return;
    state.players[idx].gold += delta;
    const existing = changes.find((c) => c.playerId === idx);
    if (existing) existing.delta += delta;
    else changes.push({ playerId: idx, delta, reason });
  };

  let costPaid = 0;
  let bankGain = 0;
  let crownKept = false;

  if (truthful) {
    // The doubter pays, then the role effect applies.
    costPaid = eff.cost;
    addChange(challenger.id, -costPaid, 'zweifel');
    addChange(claimant.id, costPaid, 'zweifel');
    if (eff.extra) {
      addChange(challenger.id, -eff.extra, 'dieb');
      addChange(claimant.id, eff.extra, 'dieb');
    }
    if (eff.bank) {
      addChange(claimant.id, eff.bank, claim.toLowerCase());
      bankGain = eff.bank;
    }
    if (eff.crown) {
      claimant.crowns += 1;
      crownKept = true;
    }
  } else {
    // The liar pays, no effect at all.
    addChange(claimant.id, -CHALLENGE_COST, 'zweifel');
    addChange(challenger.id, CHALLENGE_COST, 'zweifel');
  }

  const nextStarterId = truthful ? challenger.id : claimantIdx;
  const entries = state.center.map((e) => ({
    playerId: e.playerId,
    claim: e.claim,
    actual: e.card.type,
  }));

  const reveal = {
    challengerId: playerIdx,
    claimantId: claimantIdx,
    claim,
    actual,
    truthful,
    forced: state.center.length >= MAX_CENTER,
    centerCount: state.center.length,
    costPaid,
    bankGain,
    crownKept,
    keptCardId: crownKept ? last.card.id : null,
    changes,
    entries,
    nextStarterId,
  };
  const texts = revealTexts(state, reveal);
  reveal.verdict = texts.verdict;
  reveal.lines = texts.lines;

  state.reveals.push({
    round: state.round,
    entries,
    challengerId: playerIdx,
    claimantId: claimantIdx,
    claim,
    actual,
    truthful,
    keptCrown: crownKept,
  });

  state.reveal = reveal;
  state.phase = 'reveal';

  addLog(state, 'challenge', describeChallenge(challenger, claimant), {
    playerId: playerIdx,
    claimantId: claimantIdx,
  });
  addLog(state, 'reveal', texts.lines.join(' '), {
    truthful,
    playerId: claimantIdx,
    verdict: texts.verdict,
  });

  return reveal;
}

export function acknowledgeReveal(state, rng = Math.random) {
  if (state.phase !== 'reveal' || !state.reveal) {
    throw new RuleError('no-reveal', 'Es gibt nichts aufzudecken.');
  }
  const reveal = state.reveal;

  for (const e of state.center) {
    if (e.card.id === reveal.keptCardId) state.keptCrowns.push(e.card);
    else state.discard.push(e.card);
  }
  state.center = [];
  state.reveal = null;

  if (state.phase === 'over') {
    state.result = computeResults(state);
    return state;
  }

  state.turn = reveal.nextStarterId;
  state.round += 1;
  state.phase = 'playing';

  // The draw pile ran out during the round: the discard pile (including the
  // cards just cleared from the table) becomes the new draw pile.
  if (state.deck.length === 0 && state.discard.length > 0) {
    state.deck = state.discard;
    state.discard = [];
    shuffle(state.deck, rng);
    addLog(state, 'info', reshuffleText());
  }

  addLog(state, 'info', nextRoundText(state.players[state.turn]), { playerId: state.turn });
  return state;
}

// ---------------------------------------------------------------------------
// End of game and scoring
// ---------------------------------------------------------------------------

export function checkGameEnd(state) {
  if (state.deck.length === 0 && state.players.some((p) => p.hand.length === 0)) {
    finishGame(state);
    return true;
  }
  return false;
}

export function computeResults(state) {
  const rows = state.players.map((p) => ({
    playerId: p.id,
    name: p.name,
    isHuman: p.isHuman,
    gold: p.gold,
    crowns: p.crowns,
    crownGold: p.crowns * CROWN_VALUE,
    total: p.gold + p.crowns * CROWN_VALUE,
  }));
  rows.sort((a, b) => b.total - a.total || a.playerId - b.playerId);

  // Equal score (gold + crowns) shares the same rank.
  let rank = 0;
  let prevTotal = null;
  rows.forEach((row, i) => {
    if (row.total !== prevTotal) {
      rank = i + 1;
      prevTotal = row.total;
    }
    row.rank = rank;
  });

  const winnerIds = rows.filter((r) => r.rank === 1).map((r) => r.playerId);
  return { ranking: rows, winnerIds, tie: winnerIds.length > 1 };
}

function finishGame(state) {
  const result = computeResults(state);
  state.result = result;
  state.phase = 'over';
  state.reveal = null;
  addLog(state, 'end', endText(state, result), { winnerIds: result.winnerIds });
  return result;
}
