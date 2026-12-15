import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CARD_TYPES,
  DECK_COUNTS,
  TOTAL_CARDS,
  MAX_CENTER,
  RuleError,
  createRng,
  createGame,
  playCard,
  challenge,
  acknowledgeReveal,
  cloneState,
} from '../src/rules.js';
import {
  CHARACTERS,
  DIFFICULTIES,
  buildAIContext,
  estimateClaimTruth,
  chooseAction,
  _internals,
} from '../src/ai.js';

const { PARAMS } = _internals;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function rigged({
  players = [
    { name: 'KI', characterId: 'greta', difficulty: 'schwer' },
    { name: 'Ron', isHuman: true },
  ],
  hands = {},
  deck = [],
  discard = [],
  center = [],
  turn = 0,
  reveals = [],
} = {}) {
  const st = createGame({ players, rng: createRng(9) });
  st.deck = deck.map((t) => ({ id: `d${Math.random()}`, type: t }));
  st.discard = discard.map((t) => ({ id: `x${Math.random()}`, type: t }));
  st.center = center.map((e, i) => ({
    playerId: e.playerId,
    card: { id: `c${i}`, type: e.actual },
    claim: e.claim,
  }));
  st.players.forEach((p, i) => {
    p.hand = (hands[i] || []).map((t, j) => ({ id: `h${i}-${j}`, type: t }));
    p.gold = 6;
    p.crowns = 0;
  });
  st.turn = turn;
  st.phase = 'playing';
  st.reveal = null;
  st.round = 1;
  st.log = [];
  st.reveals = reveals;
  return st;
}

function revealEntry(playerId, claim, actual) {
  return { playerId, claim, actual };
}

function rate(iterations, fn) {
  let hits = 0;
  for (let i = 0; i < iterations; i++) {
    if (fn(createRng(1000 + i * 7))) hits++;
  }
  return hits / iterations;
}

// ---------------------------------------------------------------------------
// Information safety
// ---------------------------------------------------------------------------

test('KI-Kontext enthält keine versteckten Karten', () => {
  const st = rigged({
    hands: { 0: ['Dieb', 'Krone'], 1: ['Händler', 'Wächter'] },
    deck: ['Krone', 'Krone', 'Dieb'],
    discard: ['Händler'],
    center: [{ playerId: 1, actual: 'Wächter', claim: 'Krone' }],
    turn: 0,
    reveals: [{ entries: [revealEntry(1, 'Händler', 'Händler')] }],
  });
  const ctx = buildAIContext(st, 0);
  const json = JSON.stringify(ctx);

  assert.equal(ctx.center.length, 1);
  assert.deepEqual(Object.keys(ctx.center[0]).sort(), ['claim', 'playerId']);
  assert.ok(!json.includes('h1-0'), 'Handkarten des Gegners tauchen nicht auf');
  assert.ok(!json.includes('"d0"') && !json.includes('"d1"'), 'keine Karten aus dem Nachziehstapel');
  // Sichtbare Karten: eigene Hand (Dieb, Krone) + aufgedeckte Karte (Händler)
  assert.deepEqual(ctx.unseen, { Dieb: 5, Wächter: 6, Händler: 5, Krone: 3 });
  assert.equal(ctx.unseenTotal, TOTAL_CARDS - 3);
  assert.equal(ctx.stats[1].truths, 1);
  assert.equal(ctx.stats[1].claims, 1);
});

test('Gleiche öffentliche Lage, andere versteckte Karten: gleiche Entscheidung', () => {
  const base = {
    hands: { 0: ['Dieb', 'Dieb'], 1: ['Händler', 'Wächter'] },
    deck: [],
    center: [{ playerId: 1, actual: 'Händler', claim: 'Krone' }],
    turn: 0,
  };
  const a = rigged({ ...base, deck: ['Krone', 'Krone', 'Dieb', 'Händler'] });
  const b = rigged({ ...base, deck: ['Wächter', 'Wächter', 'Händler', 'Dieb'] });
  b.center[0].card.type = 'Wächter'; // versteckte Karte in der Mitte ist anders
  b.players[1].hand = [{ id: 'zz1', type: 'Krone' }, { id: 'zz2', type: 'Krone' }];

  for (const difficulty of ['leicht', 'mittel', 'schwer']) {
    const ra = chooseAction(a, 0, { difficulty, rng: createRng(77) });
    const rb = chooseAction(b, 0, { difficulty, rng: createRng(77) });
    assert.deepEqual(ra, rb, `Entscheidung darf nicht von versteckten Karten abhängen (${difficulty})`);
  }
});

// ---------------------------------------------------------------------------
// Legal moves and "zu hoch"
// ---------------------------------------------------------------------------

test('Jede Schwierigkeit und jeder Charakter zweifelt bei 5 Karten in der Mitte', () => {
  const center = [
    { playerId: 1, actual: 'Dieb', claim: 'Dieb' },
    { playerId: 0, actual: 'Händler', claim: 'Händler' },
    { playerId: 1, actual: 'Krone', claim: 'Krone' },
    { playerId: 0, actual: 'Wächter', claim: 'Wächter' },
    { playerId: 1, actual: 'Dieb', claim: 'Krone' },
  ];
  for (const difficulty of Object.keys(DIFFICULTIES)) {
    for (const ch of CHARACTERS) {
      const st = rigged({
        players: [
          { name: ch.name, characterId: ch.id, difficulty },
          { name: 'Ron', isHuman: true },
        ],
        hands: { 0: ['Krone', 'Händler'], 1: ['Dieb', 'Dieb'] },
        center,
        turn: 0,
      });
      const action = chooseAction(st, 0, { rng: createRng(5) });
      assert.deepEqual(action, { type: 'challenge' }, `${difficulty}/${ch.id}`);
    }
  }
});

test('KI trifft in ganzen Partien nur legale Entscheidungen', () => {
  for (const difficulty of Object.keys(DIFFICULTIES)) {
    for (const n of [2, 3, 4, 5]) {
      for (let seed = 1; seed <= 6; seed++) {
        const rng = createRng(seed * 101 + n * 13 + difficulty.length);
        const players = Array.from({ length: n }, (_, i) => ({
          name: CHARACTERS[(i + seed) % CHARACTERS.length].name,
          characterId: CHARACTERS[(i + seed) % CHARACTERS.length].id,
          difficulty,
        }));
        // Make sure the first seat is always an AI
        const st = createGame({ players, rng });
        let steps = 0;
        while (st.phase !== 'over' && steps < 6000) {
          steps++;
          if (st.phase === 'reveal') {
            acknowledgeReveal(st, rng);
            continue;
          }
          const actor = st.turn;
          const action = chooseAction(st, actor, { rng });
          assert.ok(action && (action.type === 'challenge' || action.type === 'play'));
          try {
            if (action.type === 'challenge') {
              challenge(st, actor);
            } else {
              assert.ok(st.players[actor].hand.some((c) => c.id === action.cardId), 'Karte muss auf der Hand sein');
              assert.ok(CARD_TYPES.includes(action.claim), 'Ansage muss gültig sein');
              playCard(st, actor, action.cardId, action.claim, rng);
            }
          } catch (err) {
            if (err instanceof RuleError) {
              assert.fail(`Illegale KI-Aktion (${difficulty}, ${n} Spieler): ${action.type} -> ${err.code}`);
            }
            throw err;
          }
        }
        assert.equal(st.phase, 'over', `Partie muss enden (${difficulty}, ${n} Spieler, Seed ${seed})`);
        assert.ok(st.result.ranking.length === n);
      }
    }
  }
});

// ---------------------------------------------------------------------------
// Probability model and pattern detection
// ---------------------------------------------------------------------------

test('Wahrscheinlichkeitsschätzung: Lügner wird misstrauischer beäugt als ehrlicher Spieler', () => {
  const truthfulEntries = [
    revealEntry(1, 'Krone', 'Krone'),
    revealEntry(1, 'Krone', 'Krone'),
    revealEntry(1, 'Händler', 'Händler'),
    revealEntry(1, 'Wächter', 'Wächter'),
    revealEntry(1, 'Dieb', 'Dieb'),
    revealEntry(1, 'Dieb', 'Dieb'),
  ];
  const liarEntries = [
    revealEntry(1, 'Krone', 'Dieb'),
    revealEntry(1, 'Krone', 'Dieb'),
    revealEntry(1, 'Krone', 'Dieb'),
    revealEntry(1, 'Krone', 'Dieb'),
    revealEntry(1, 'Händler', 'Händler'),
    revealEntry(1, 'Wächter', 'Wächter'),
  ];
  const revealList = (truthful) => [{ entries: truthful ? truthfulEntries : liarEntries }];
  const truthState = rigged({
    hands: { 0: ['Dieb', 'Dieb'], 1: ['Händler', 'Wächter'] },
    reveals: revealList(true),
    turn: 0,
  });
  const liarState = rigged({
    hands: { 0: ['Dieb', 'Dieb'], 1: ['Händler', 'Wächter'] },
    reveals: revealList(false),
    turn: 0,
  });

  for (const difficulty of ['mittel', 'schwer']) {
    const ctxT = buildAIContext(truthState, 0);
    const ctxL = buildAIContext(liarState, 0);
    const pT = estimateClaimTruth(ctxT, 1, 'Krone', PARAMS[difficulty]);
    const pL = estimateClaimTruth(ctxL, 1, 'Krone', PARAMS[difficulty]);
    assert.ok(pL < 0.15, `Lügner: p=${pL}`);
    assert.ok(pT > 0.55, `Ehrlicher Spieler: p=${pT}`);
    assert.ok(pT - pL > 0.4);
  }
});

test('Schwer KI zweifelt bei einem bekannten Lügner, nicht bei einem ehrlichen Spieler', () => {
  const build = (truthful) => {
    const entries = truthful
      ? [
          revealEntry(1, 'Krone', 'Krone'),
          revealEntry(1, 'Krone', 'Krone'),
          revealEntry(1, 'Händler', 'Händler'),
          revealEntry(1, 'Wächter', 'Wächter'),
          revealEntry(1, 'Dieb', 'Dieb'),
          revealEntry(1, 'Dieb', 'Dieb'),
        ]
      : [
          revealEntry(1, 'Krone', 'Dieb'),
          revealEntry(1, 'Krone', 'Dieb'),
          revealEntry(1, 'Krone', 'Dieb'),
          revealEntry(1, 'Krone', 'Dieb'),
          revealEntry(1, 'Händler', 'Händler'),
          revealEntry(1, 'Wächter', 'Wächter'),
        ];
    return rigged({
      players: [
        { name: 'Greta', characterId: 'greta', difficulty: 'schwer' },
        { name: 'Ron', isHuman: true },
      ],
      hands: { 0: ['Dieb', 'Dieb'], 1: ['Händler', 'Wächter'] },
      center: [{ playerId: 1, actual: 'Krone', claim: 'Krone' }],
      reveals: [{ entries }],
      turn: 0,
    });
  };

  const liarRate = rate(200, (rng) => chooseAction(build(false), 0, { rng }).type === 'challenge');
  const truthRate = rate(200, (rng) => chooseAction(build(true), 0, { rng }).type === 'challenge');

  assert.ok(liarRate > 0.85, `Zweifelquote gegen Lügner: ${liarRate}`);
  assert.ok(truthRate < 0.2, `Zweifelquote gegen ehrlichen Spieler: ${truthRate}`);
  assert.ok(liarRate - truthRate > 0.7);
});

test('Mira zweifelt häufiger als Lena (Charakterunterschiede)', () => {
  const build = (characterId) =>
    rigged({
      players: [
        { name: 'KI', characterId, difficulty: 'schwer' },
        { name: 'Ron', isHuman: true },
      ],
      hands: { 0: ['Dieb', 'Dieb'], 1: ['Händler', 'Wächter'] },
      center: [{ playerId: 1, actual: 'Krone', claim: 'Krone' }],
      turn: 0,
    });

  const mira = rate(200, (rng) => chooseAction(build('mira'), 0, { rng }).type === 'challenge');
  const lena = rate(200, (rng) => chooseAction(build('lena'), 0, { rng }).type === 'challenge');

  assert.ok(mira > 0.6, `Mira: ${mira}`);
  assert.ok(lena < 0.25, `Lena: ${lena}`);
  assert.ok(mira - lena > 0.4);
});

// ---------------------------------------------------------------------------
// Bluffing
// ---------------------------------------------------------------------------

test('Schwer KI blufft mit guter Reputation (Muster: erst Wahrheit, dann Bluff)', () => {
  const build = (reputation) =>
    rigged({
      players: [
        { name: 'Greta', characterId: 'greta', difficulty: 'schwer' },
        { name: 'Ron', isHuman: true },
      ],
      hands: { 0: ['Dieb', 'Dieb'], 1: ['Wächter', 'Krone'] },
      deck: ['Krone', 'Händler', 'Wächter', 'Krone', 'Händler', 'Händler', 'Dieb', 'Wächter', 'Krone', 'Dieb', 'Händler', 'Wächter', 'Händler'],
      center: [],
      reveals: reputation
        ? [
            {
              entries: [
                revealEntry(0, 'Händler', 'Händler'),
                revealEntry(0, 'Händler', 'Händler'),
              ],
            },
          ]
        : [],
      turn: 0,
    });

  const bluff = (st, rng) => {
    const action = chooseAction(st, 0, { rng });
    return action.type === 'play' && action.claim !== 'Dieb';
  };

  const freshRate = rate(300, (rng) => bluff(build(false), rng));
  const trustedRate = rate(300, (rng) => bluff(build(true), rng));

  assert.ok(freshRate < 0.1, `ohne Reputation kaum Bluff: ${freshRate}`);
  assert.ok(trustedRate > 0.5, `mit Reputation klarer Bluff: ${trustedRate}`);
  assert.ok(trustedRate - freshRate > 0.4);
});

test('Leicht KI spielt einfacher und blufft offensichtlicher als Schwer KI', () => {
  const build = (difficulty) =>
    rigged({
      players: [
        { name: 'KI', characterId: 'greta', difficulty },
        { name: 'Ron', isHuman: true },
      ],
      hands: { 0: ['Dieb', 'Dieb'], 1: ['Wächter', 'Krone'] },
      deck: ['Krone', 'Händler', 'Wächter', 'Krone', 'Händler', 'Händler', 'Dieb', 'Wächter', 'Krone', 'Dieb', 'Händler', 'Wächter', 'Händler'],
      center: [],
      turn: 0,
    });

  const lieRate = (difficulty) =>
    rate(400, (rng) => {
      const st = build(difficulty);
      const action = chooseAction(st, 0, { rng });
      return action.type === 'play' && action.claim !== 'Dieb';
    });

  const easy = lieRate('leicht');
  const hard = lieRate('schwer');
  assert.ok(easy > hard + 0.15, `Leicht blufft häufiger (${easy}) als Schwer (${hard})`);
});

// ---------------------------------------------------------------------------
// Strength ordering: hard should beat easy over many games
// ---------------------------------------------------------------------------

function playAiGame(seed, seatDifficulties, seatCharacters) {
  const rng = createRng(seed);
  const players = seatDifficulties.map((difficulty, i) => ({
    name: seatCharacters[i],
    characterId: seatCharacters[i],
    difficulty,
  }));
  const st = createGame({ players, rng });
  let guard = 0;
  while (st.phase !== 'over' && guard < 6000) {
    guard++;
    if (st.phase === 'reveal') {
      acknowledgeReveal(st, rng);
      continue;
    }
    const actor = st.turn;
    const action = chooseAction(st, actor, { rng });
    if (action.type === 'challenge') challenge(st, actor);
    else playCard(st, actor, action.cardId, action.claim, rng);
  }
  return st;
}

test('Schwer KI ist stärker als Leicht KI (300 Partien, gleiche Charaktere)', () => {
  const results = [0, 0, 0]; // siege schwer, mittel, leicht
  let games = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const st = playAiGame(seed * 17 + 3, ['schwer', 'mittel', 'leicht'], ['greta', 'greta', 'greta']);
    assert.equal(st.phase, 'over');
    const winners = st.result.winnerIds.map((id) => st.result.ranking.find((r) => r.playerId === id));
    for (const w of winners) {
      // bei Gleichstand zählt er für alle Beteiligten anteilig
      results[st.players.find((p) => p.id === w.playerId).id] += 1 / winners.length;
    }
    games++;
  }
  const [hard, medium, easy] = results;
  assert.equal(games, 300);
  assert.ok(hard > medium, `Schwer (${hard}) sollte vor Mittel (${medium}) liegen`);
  assert.ok(medium > easy, `Mittel (${medium}) sollte vor Leicht (${easy}) liegen`);
  assert.ok(hard > easy * 1.3, `Schwer (${hard}) sollte deutlich vor Leicht (${easy}) liegen`);
});

test('Jeder Charakter hat Namen, Beschreibung und Bluff-Tendenz', () => {
  assert.ok(CHARACTERS.length >= 4);
  for (const c of CHARACTERS) {
    assert.ok(c.id && c.name && c.title && c.desc);
    assert.ok(c.bluff > 0 && c.bluff < 1);
    assert.ok(c.suspicion > 0);
  }
  const ids = new Set(CHARACTERS.map((c) => c.id));
  assert.equal(ids.size, CHARACTERS.length);
});
