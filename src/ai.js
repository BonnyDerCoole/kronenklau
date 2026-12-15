// Kronenklau – computer opponents.
//
// The AI only uses public information plus its own hand (buildAIContext never
// exposes other hands, the deck order or hidden center cards). It remembers
// every revealed claim (state.reveals) and decides by probability and expected
// value whether to doubt or to play a card with a claim.

import { CARD_TYPES, DECK_COUNTS, MAX_CENTER } from './rules.js';

export const CHARACTERS = [
  {
    id: 'lena',
    name: 'Lena',
    title: 'Die Vorsichtige',
    desc: 'Spielt selten falsch und zweifelt nur bei klaren Lügen.',
    bluff: 0.12,
    suspicion: 0.85,
    margin: 0.02,
  },
  {
    id: 'bruno',
    name: 'Bruno',
    title: 'Der Draufgänger',
    desc: 'Blufft gern und zweifelt schnell.',
    bluff: 0.6,
    suspicion: 1.2,
    margin: 0.08,
  },
  {
    id: 'greta',
    name: 'Greta',
    title: 'Die Berechnende',
    desc: 'Rechnet mit Wahrscheinlichkeiten und bleibt gelassen.',
    bluff: 0.3,
    suspicion: 1.0,
    margin: 0.06,
  },
  {
    id: 'viktor',
    name: 'Viktor',
    title: 'Der Listige',
    desc: 'Blufft besonders gern mit Kronen und Händlern.',
    bluff: 0.5,
    suspicion: 0.95,
    margin: 0.07,
    boldClaims: ['Krone', 'Händler'],
  },
  {
    id: 'mira',
    name: 'Mira',
    title: 'Die Misstrauische',
    desc: 'Glaubt fast niemandem und zweifelt oft.',
    bluff: 0.2,
    suspicion: 1.45,
    margin: 0.16,
  },
  {
    id: 'otto',
    name: 'Otto',
    title: 'Der Gelassene',
    desc: 'Spielt ausgewogen und beobachtet genau.',
    bluff: 0.35,
    suspicion: 1.0,
    margin: 0.07,
  },
];

export function getCharacter(id) {
  return CHARACTERS.find((c) => c.id === id) || null;
}

export const DIFFICULTIES = {
  leicht: {
    label: 'Leicht',
    desc: 'Spielt locker, blufft offensichtlich und zweifelt selten gezielt.',
  },
  mittel: {
    label: 'Mittel',
    desc: 'Merkt sich Ansagen und entscheidet mit Wahrscheinlichkeiten.',
  },
  schwer: {
    label: 'Schwer',
    desc: 'Blufft geschickt, durchschaut Muster und kalkuliert Risiken.',
  },
};

// Extra value on top of the 2 gold base payment when a true claim is doubted:
// Dieb +1, Wächter +1 (3 instead of 2), Händler +1 (bank), Krone +5 (2 bank + 3 crown).
const EXTRA_WIN = { Dieb: 1, Wächter: 1, Händler: 1, Krone: 5 };
// Loss swing for the doubter when the claim was true: pays 2 + extra.
const TRUE_COST = { Dieb: 3, Wächter: 3, Händler: 3, Krone: 7 };
// Gain for the claimant when the claim is true and nobody doubts it.
const OPEN_GAIN = { Dieb: 0, Wächter: 0, Händler: 1, Krone: 2 };

const BASE_WEIGHTS = { Dieb: 0.22, Wächter: 0.18, Händler: 0.28, Krone: 0.32 };
const CLAIM_BIAS = { Dieb: 0.03, Wächter: 0.03, Händler: -0.02, Krone: -0.07 };

const PARAMS = {
  leicht: { mode: 'easy' },
  mittel: {
    mode: 'ev',
    historyK: 4.5,
    repK: 3.5,
    marginBonus: 0.07,
    noise: 0.1,
    noiseQ: 0.14,
    temp: 0.45,
    truthBonus: 0.05,
    caughtPenalty: 0.1,
  },
  schwer: {
    mode: 'ev',
    historyK: 1.5,
    repK: 1.8,
    marginBonus: 0.03,
    noise: 0.025,
    noiseQ: 0.04,
    temp: 0.2,
    truthBonus: 0.12,
    caughtPenalty: 0.28,
  },
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function zeroCounts() {
  return { Dieb: 0, Wächter: 0, Händler: 0, Krone: 0 };
}

function claimWeights(character) {
  const w = { ...BASE_WEIGHTS };
  if (character && character.boldClaims) {
    for (const c of character.boldClaims) w[c] += 0.12;
  }
  const sum = CARD_TYPES.reduce((a, t) => a + w[t], 0);
  for (const t of CARD_TYPES) w[t] /= sum;
  return w;
}

function pickWeighted(weights, rng, exclude = null) {
  let total = 0;
  for (const t of CARD_TYPES) {
    if (t !== exclude) total += weights[t];
  }
  let r = rng() * total;
  let last = null;
  for (const t of CARD_TYPES) {
    if (t === exclude) continue;
    last = t;
    r -= weights[t];
    if (r <= 0) return t;
  }
  return last;
}

// ---------------------------------------------------------------------------
// Public view of the game from one AI seat (never contains hidden cards)
// ---------------------------------------------------------------------------

export function buildAIContext(state, aiIdx) {
  const me = state.players[aiIdx];
  const n = state.players.length;

  const known = zeroCounts();
  for (const c of me.hand) known[c.type]++;
  // Every card from a resolved round has been shown to everybody.
  for (const r of state.reveals) {
    for (const e of r.entries) known[e.actual]++;
  }

  const unseen = zeroCounts();
  let unseenTotal = 0;
  for (const t of CARD_TYPES) {
    unseen[t] = Math.max(0, DECK_COUNTS[t] - known[t]);
    unseenTotal += unseen[t];
  }

  const stats = state.players.map(() => ({
    claims: 0,
    reveals: 0,
    truths: 0,
    lies: 0,
    challenges: 0,
    claimCounts: zeroCounts(),
    revealsByClaim: {
      Dieb: { truths: 0, total: 0 },
      Wächter: { truths: 0, total: 0 },
      Händler: { truths: 0, total: 0 },
      Krone: { truths: 0, total: 0 },
    },
  }));

  for (const r of state.reveals) {
    for (const e of r.entries) {
      const s = stats[e.playerId];
      s.claims++;
      s.claimCounts[e.claim]++;
      const rc = s.revealsByClaim[e.claim];
      rc.total++;
      s.reveals++;
      if (e.claim === e.actual) {
        s.truths++;
        rc.truths++;
      } else {
        s.lies++;
      }
    }
    const challengerStats = stats[r.challengerId];
    if (challengerStats) challengerStats.challenges++;
  }

  return {
    meIdx: aiIdx,
    n,
    nextIdx: (aiIdx + 1) % n,
    hand: me.hand.map((c) => ({ id: c.id, type: c.type })),
    handCount: me.hand.length,
    gold: state.players.map((p) => p.gold),
    crowns: state.players.map((p) => p.crowns),
    handCounts: state.players.map((p) => p.hand.length),
    deckCount: state.deck.length,
    discardCount: state.discard.length,
    center: state.center.map((e) => ({ playerId: e.playerId, claim: e.claim })),
    mustChallenge: state.center.length >= MAX_CENTER,
    unseen,
    unseenTotal,
    stats,
    characters: state.players.map((p) => (p.characterId ? getCharacter(p.characterId) : null)),
    players: state.players.map((p) => ({
      id: p.id,
      isHuman: p.isHuman,
      characterId: p.characterId,
      difficulty: p.difficulty,
    })),
  };
}

// ---------------------------------------------------------------------------
// Probability estimates
// ---------------------------------------------------------------------------

function priorHonesty(ctx, jIdx) {
  const p = ctx.players[jIdx];
  if (p.isHuman) return 0.47;
  const ch = ctx.characters[jIdx];
  return 0.6 - 0.42 * (ch ? ch.bluff : 0.35);
}

function honestyEstimate(ctx, jIdx, claim, K) {
  const st = ctx.stats[jIdx];
  const prior = priorHonesty(ctx, jIdx);
  const globalH = (st.truths + K * prior) / (st.reveals + K);
  const rc = st.revealsByClaim[claim];
  const h = (rc.truths + 2 * globalH) / (rc.total + 2);
  return clamp(h + (CLAIM_BIAS[claim] || 0), 0.05, 0.95);
}

// P(the played card really is `claim`) for a claim made by player jIdx.
export function estimateClaimTruth(ctx, jIdx, claim, params = PARAMS.schwer) {
  const K = params.historyK ?? 2;
  const h = honestyEstimate(ctx, jIdx, claim, K);
  const base = Math.max(0.02, ctx.unseenTotal > 0 ? ctx.unseen[claim] / ctx.unseenTotal : 0.25);
  const w = claimWeights(ctx.characters[jIdx])[claim];
  const p = (base * h) / (base * h + (1 - base) * (1 - h) * w + 1e-9);
  return clamp(p, 0.01, 0.99);
}

// How much suspicion a seat adds to the break-even probability.
export function challengeMargin(ctx, aiIdx, params) {
  const ch = ctx.characters[aiIdx];
  const margin = ch ? ch.margin : 0.06;
  const suspicion = ch ? ch.suspicion : 1;
  return params.marginBonus + (margin - 0.06) + (suspicion - 1) * 0.08;
}

// What the next player believes about the AI's own claim.
function opponentBelief(ctx, aiIdx, claim, params) {
  const st = ctx.stats[aiIdx];
  const ch = ctx.characters[aiIdx];
  const prior = 0.6 - 0.42 * (ch ? ch.bluff : 0.4);
  const K = params.repK ?? 2.5;
  const globalH = (st.truths + K * prior) / (st.reveals + K);
  const rc = st.revealsByClaim[claim];
  const h = clamp((rc.truths + 2 * globalH) / (rc.total + 2), 0.05, 0.95);
  const base = Math.max(0.02, ctx.unseenTotal > 0 ? ctx.unseen[claim] / ctx.unseenTotal : 0.25);
  const w = claimWeights(ch)[claim];
  return clamp((base * h) / (base * h + (1 - base) * (1 - h) * w + 1e-9), 0.01, 0.99);
}

// Probability that the next player doubts a claim the AI makes.
function challengeProbNext(ctx, nextIdx, claim, belief, params, rng) {
  const next = ctx.players[nextIdx];
  const pStar = 2 / (2 + TRUE_COST[claim]);
  let margin;
  if (next.isHuman) {
    // A human doubter is assumed to be fairly sceptical.
    margin = 0.2;
  } else {
    const other = PARAMS[next.difficulty] || PARAMS.mittel;
    margin = other.mode === 'ev' ? challengeMargin(ctx, nextIdx, other) : 0.14;
  }
  let q = 1 / (1 + Math.exp((belief - (pStar + margin)) / 0.045));
  q = clamp(q + (rng() - 0.5) * 2 * (params.noiseQ ?? 0), 0.05, 0.97);
  return q;
}

function decideChallengeEV(ctx, aiIdx, params, rng) {
  const last = ctx.center[ctx.center.length - 1];
  const noise = (rng() - 0.5) * 2 * (params.noise ?? 0);
  const p = clamp(estimateClaimTruth(ctx, last.playerId, last.claim, params) + noise, 0.01, 0.99);
  const pStar = 2 / (2 + TRUE_COST[last.claim]);
  return p < pStar + challengeMargin(ctx, aiIdx, params);
}

// ---------------------------------------------------------------------------
// Playing cards
// ---------------------------------------------------------------------------

function playEV(ctx, aiIdx, actual, claim, params, rng) {
  const forced = ctx.center.length === MAX_CENTER - 1;
  const honest = actual === claim;
  let gainChallenged = honest ? 2 + EXTRA_WIN[claim] : -2 - (params.caughtPenalty ?? 0);
  if (honest) gainChallenged += params.truthBonus ?? 0;

  let ev;
  if (forced) {
    ev = gainChallenged;
  } else {
    const belief = opponentBelief(ctx, aiIdx, claim, params);
    const q = challengeProbNext(ctx, ctx.nextIdx, claim, belief, params, rng);
    ev = q * gainChallenged + (1 - q) * OPEN_GAIN[claim];
  }

  const ch = ctx.characters[aiIdx];
  if (!honest && ch && ch.boldClaims && ch.boldClaims.includes(claim)) ev += 0.15;
  return ev;
}

function choosePlayEV(ctx, aiIdx, params, rng) {
  const options = [];
  const seen = new Set();
  for (const card of ctx.hand) {
    if (seen.has(card.type)) continue;
    seen.add(card.type);
    for (const claim of CARD_TYPES) {
      options.push({
        type: 'play',
        cardId: card.id,
        actual: card.type,
        claim,
        ev: playEV(ctx, aiIdx, card.type, claim, params, rng),
      });
    }
  }

  const temp = Math.max(0.02, params.temp ?? 0.2);
  const maxEv = Math.max(...options.map((o) => o.ev));
  const weights = options.map((o) => Math.exp((o.ev - maxEv) / temp));
  const sum = weights.reduce((a, b) => a + b, 0);
  let r = rng() * sum;
  for (let i = 0; i < options.length; i++) {
    r -= weights[i];
    if (r <= 0) return options[i];
  }
  return options[options.length - 1];
}

function chooseActionEasy(ctx, aiIdx, rng) {
  const ch = ctx.characters[aiIdx] || { suspicion: 1, bluff: 0.4 };

  if (ctx.center.length > 0) {
    const last = ctx.center[ctx.center.length - 1];
    const chance =
      0.06 +
      0.07 * (ch.suspicion ?? 1) +
      (last.claim === 'Krone' ? 0.18 : last.claim === 'Händler' ? 0.08 : 0.02) +
      0.04 * ctx.center.length;
    if (rng() < chance) return { type: 'challenge' };
  }

  const card = ctx.hand[Math.floor(rng() * ctx.hand.length)];
  let claim;
  if (rng() < 0.6) {
    claim = card.type;
  } else {
    claim = pickWeighted(claimWeights(ch), rng, card.type);
  }
  return { type: 'play', cardId: card.id, claim };
}

// Main entry point: returns { type: 'challenge' } or { type: 'play', cardId, claim }.
export function chooseAction(state, aiIdx, options = {}) {
  const player = state.players[aiIdx];
  if (!player) throw new Error('Unknown AI seat');
  const difficulty = options.difficulty || player.difficulty || 'mittel';
  const rng = options.rng || Math.random;
  const params = PARAMS[difficulty] || PARAMS.mittel;
  const ctx = buildAIContext(state, aiIdx);

  if (ctx.hand.length === 0) {
    // Only possible when the deck is empty; nothing to play.
    return { type: 'challenge' };
  }
  if (ctx.mustChallenge) return { type: 'challenge' };

  if (params.mode === 'easy') return chooseActionEasy(ctx, aiIdx, rng);

  if (ctx.center.length > 0 && decideChallengeEV(ctx, aiIdx, params, rng)) {
    return { type: 'challenge' };
  }
  return choosePlayEV(ctx, aiIdx, params, rng);
}

export const _internals = { PARAMS, TRUE_COST, EXTRA_WIN, OPEN_GAIN, claimWeights };
