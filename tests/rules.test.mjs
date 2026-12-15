import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CARD_TYPES,
  DECK_COUNTS,
  EFFECTS,
  CROWN_VALUE,
  CHALLENGE_COST,
  START_GOLD,
  START_HAND,
  MAX_CENTER,
  TOTAL_CARDS,
  RuleError,
  createRng,
  createGame,
  playCard,
  challenge,
  acknowledgeReveal,
  canPlay,
  canChallenge,
  mustChallenge,
  computeResults,
  cloneState,
} from '../src/rules.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const TWO = [
  { name: 'Ron', isHuman: true },
  { name: 'Lena', characterId: 'greta', difficulty: 'mittel' },
];

function rigged({
  players = TWO,
  hands = {},
  deck = ['Händler', 'Wächter', 'Krone', 'Dieb', 'Händler'],
  discard = [],
  center = [],
  turn = 0,
  gold = null,
  crowns = null,
  reveals = [],
} = {}) {
  const st = createGame({ players, rng: createRng(7) });
  st.deck = deck.map((t, i) => ({ id: `d${i}`, type: t }));
  st.discard = discard.map((t, i) => ({ id: `x${i}`, type: t }));
  st.center = center.map((e, i) => ({
    playerId: e.playerId,
    card: { id: e.id ?? `c${i}`, type: e.actual },
    claim: e.claim,
  }));
  st.players.forEach((p, i) => {
    p.hand = (hands[i] || []).map((t, j) => ({ id: `h${i}-${j}`, type: t }));
    p.gold = gold ? gold[i] : START_GOLD;
    p.crowns = crowns ? crowns[i] : 0;
  });
  st.turn = turn;
  st.phase = 'playing';
  st.reveal = null;
  st.round = 1;
  st.log = [];
  st.reveals = reveals;
  return st;
}

function allCards(st) {
  return [
    ...st.players.flatMap((p) => p.hand),
    ...st.deck,
    ...st.discard,
    ...st.center.map((e) => e.card),
    ...st.keptCrowns,
  ];
}

function countTypes(cards) {
  const counts = { Dieb: 0, Wächter: 0, Händler: 0, Krone: 0 };
  for (const c of cards) counts[c.type]++;
  return counts;
}

function assertError(fn, code) {
  assert.throws(fn, (err) => err instanceof RuleError && err.code === code);
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

test('Deck: 22 Karten mit 6 Dieb, 6 Wächter, 6 Händler, 4 Krone', () => {
  for (let n = 2; n <= 5; n++) {
    const players = Array.from({ length: n }, (_, i) => ({ name: `P${i}` }));
    const st = createGame({ players, rng: createRng(42 + n) });
    const cards = allCards(st);
    assert.equal(cards.length, TOTAL_CARDS);
    assert.deepEqual(countTypes(cards), DECK_COUNTS);
    assert.equal(new Set(cards.map((c) => c.id)).size, TOTAL_CARDS, 'Karten-IDs sind eindeutig');
  }
});

test('Start: jeder 6 Gold und 2 Handkarten, Rest ist Nachziehstapel, Spieler beginnt', () => {
  for (let n = 2; n <= 5; n++) {
    const players = Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isHuman: i === 0 }));
    const st = createGame({ players, rng: createRng(11 + n) });
    for (const p of st.players) {
      assert.equal(p.gold, START_GOLD);
      assert.equal(p.hand.length, START_HAND);
      assert.equal(p.crowns, 0);
    }
    assert.equal(st.deck.length, TOTAL_CARDS - n * START_HAND);
    assert.equal(st.turn, 0);
    assert.equal(st.phase, 'playing');
    assert.equal(st.center.length, 0);
    assert.equal(st.round, 1);
    assert.equal(st.result, null);
  }
});

test('Startspieler ist Spieler 0 (der Mensch)', () => {
  const st = createGame({ players: TWO, rng: createRng(1) });
  assert.equal(st.players[st.turn].isHuman, true);
});

// ---------------------------------------------------------------------------
// Playing and drawing
// ---------------------------------------------------------------------------

test('Karte legen: Hand schrumpft, Mitte bekommt Karte und Ansage, Nächster ist dran', () => {
  const st = rigged({ hands: { 0: ['Dieb', 'Krone'] }, deck: ['Händler', 'Wächter', 'Krone'] });
  const cardId = st.players[0].hand[0].id;
  playCard(st, 0, cardId, 'Krone');

  assert.equal(st.center.length, 1);
  assert.equal(st.center[0].claim, 'Krone');
  assert.equal(st.center[0].card.type, 'Dieb');
  assert.equal(st.center[0].playerId, 0);
  assert.equal(st.players[0].hand.length, 1);
  assert.equal(st.deck.length, 3, 'kein Nachziehen, solange noch eine Karte auf der Hand ist');
  assert.equal(st.turn, 1);
  assert.equal(st.log.at(-1).kind, 'play');
  assert.match(st.log.at(-1).text, /Du legst eine Karte verdeckt ab und sagst: „Krone“/);
});

test('Letzte Handkarte: sofort 2 neue Karten nachziehen', () => {
  const st = rigged({ hands: { 0: ['Händler'], 1: ['Dieb', 'Dieb'] }, deck: ['Krone', 'Wächter', 'Dieb', 'Händler', 'Krone'] });
  playCard(st, 0, st.players[0].hand[0].id, 'Händler');

  assert.equal(st.players[0].hand.length, 2);
  assert.equal(st.deck.length, 3);
  assert.equal(st.turn, 1);
  assert.ok(st.log.some((l) => l.kind === 'draw' && /ziehst 2 neue Karten/.test(l.text)));
});

test('Letzte Handkarte bei leerem Nachziehstapel: Spiel endet sofort, kein Nachziehen', () => {
  const st = rigged({
    hands: { 0: ['Dieb'], 1: ['Krone', 'Krone'] },
    deck: [],
    discard: ['Händler', 'Wächter', 'Dieb'],
    turn: 0,
  });
  playCard(st, 0, st.players[0].hand[0].id, 'Dieb', createRng(3));

  assert.equal(st.phase, 'over');
  assert.equal(st.players[0].hand.length, 0);
  assert.equal(st.deck.length, 0);
  assert.equal(st.discard.length, 3, 'der Ablagestapel wird beim Spielende nicht mehr gemischt');
  assert.ok(st.log.some((l) => /Nachziehstapel ist leer und du hast keine Karten mehr/.test(l.text)));
  assert.ok(st.log.some((l) => l.kind === 'end'));
});

test('Rundenende bei leerem Nachziehstapel: Ablagestapel wird gemischt und neuer Nachziehstapel', () => {
  const st = rigged({
    hands: { 0: ['Krone', 'Krone'], 1: ['Dieb', 'Dieb'] },
    deck: [],
    discard: ['Händler', 'Wächter', 'Dieb'],
    center: [{ playerId: 1, actual: 'Händler', claim: 'Händler' }],
    turn: 0,
  });
  challenge(st, 0);
  acknowledgeReveal(st, createRng(4));

  assert.equal(st.phase, 'playing');
  assert.equal(st.discard.length, 0);
  assert.equal(st.deck.length, 4, '3 Karten aus der Ablage + 1 Karte von der Mitte');
  assert.equal(st.turn, 0);
  assert.equal(st.round, 2);
  assert.ok(st.log.some((l) => /Ablagestapel wird gemischt/.test(l.text)));
  const types = st.deck.map((c) => c.type).sort();
  assert.deepEqual(types, ['Dieb', 'Händler', 'Händler', 'Wächter']);
});

test('Nur eine Karte übrig: Es wird nur 1 Karte nachgezogen', () => {
  const st = rigged({ hands: { 0: ['Dieb'], 1: ['Krone', 'Krone'] }, deck: ['Händler'] });
  playCard(st, 0, st.players[0].hand[0].id, 'Dieb');

  assert.equal(st.players[0].hand.length, 1);
  assert.equal(st.deck.length, 0);
  assert.equal(st.phase, 'playing', 'Spieler hat noch eine Karte, also kein Spielende');
});

// ---------------------------------------------------------------------------
// Doubting – truthful claims and role effects
// ---------------------------------------------------------------------------

test('Zweifel bei Wahrheit – Dieb: Zweifler zahlt 2 + 1 Gold extra', () => {
  const st = rigged({ center: [{ playerId: 1, actual: 'Dieb', claim: 'Dieb' }], turn: 0 });
  const reveal = challenge(st, 0);

  assert.equal(reveal.truthful, true);
  assert.equal(st.phase, 'reveal');
  assert.equal(st.players[0].gold, 3);
  assert.equal(st.players[1].gold, 9);
  assert.equal(reveal.costPaid, 2);
  assert.equal(reveal.nextStarterId, 0);
  assert.equal(st.players[1].crowns, 0);

  const text = reveal.lines.join(' ');
  assert.match(text, /Lena sagte die Wahrheit: Es war ein Dieb\./);
  assert.match(text, /Du zahlst Lena 2 Gold\./);
  assert.match(text, /Dieb-Effekt: Du zahlst Lena 1 Gold extra\./);
  assert.equal(reveal.verdict, 'Wahrheit!');
});

test('Zweifel bei Wahrheit – Wächter: Zweifler zahlt 3 Gold statt 2', () => {
  const st = rigged({ center: [{ playerId: 1, actual: 'Wächter', claim: 'Wächter' }], turn: 0 });
  const reveal = challenge(st, 0);

  assert.equal(reveal.truthful, true);
  assert.equal(reveal.costPaid, 3);
  assert.equal(st.players[0].gold, 3);
  assert.equal(st.players[1].gold, 9);
  assert.match(reveal.lines.join(' '), /Du zahlst Lena 3 Gold statt 2\./);
  assert.match(reveal.lines.join(' '), /Wächter-Effekt/);
});

test('Zweifel bei Wahrheit – Händler: Ansagender nimmt 1 Gold von der Bank', () => {
  const st = rigged({ center: [{ playerId: 1, actual: 'Händler', claim: 'Händler' }], turn: 0 });
  const reveal = challenge(st, 0);

  assert.equal(reveal.truthful, true);
  assert.equal(reveal.costPaid, 2);
  assert.equal(reveal.bankGain, 1);
  assert.equal(st.players[0].gold, 4);
  assert.equal(st.players[1].gold, 9);
  assert.match(reveal.lines.join(' '), /Händler-Effekt: Lena nimmt 1 Gold von der Bank\./);
});

test('Zweifel bei Wahrheit – Krone: 2 Gold von der Bank, Krone bleibt offen liegen', () => {
  const st = rigged({
    center: [
      { playerId: 1, actual: 'Dieb', claim: 'Krone' },
      { playerId: 0, actual: 'Krone', claim: 'Krone', id: 'crown-card' },
    ],
    turn: 1,
  });
  const reveal = challenge(st, 1);

  assert.equal(reveal.truthful, true);
  assert.equal(reveal.crownKept, true);
  assert.equal(st.players[1].gold, 6 - 2);
  assert.equal(st.players[0].gold, 6 + 2 + 2);
  assert.equal(st.players[0].crowns, 1);
  assert.match(reveal.lines.join(' '), /Kronen-Effekt: Du nimmst 2 Gold von der Bank und legst die Krone offen ab\. Sie zählt 3 Gold\./);

  acknowledgeReveal(st);
  assert.equal(st.center.length, 0);
  assert.equal(st.keptCrowns.length, 1);
  assert.equal(st.keptCrowns[0].id, 'crown-card');
  assert.equal(st.discard.length, 1, 'nur die andere Karte der Mitte kommt in die Ablage');
  assert.equal(st.discard[0].card, undefined);
  assert.deepEqual(st.discard.map((c) => c.type), ['Dieb']);
});

// ---------------------------------------------------------------------------
// Doubting – lies
// ---------------------------------------------------------------------------

test('Zweifel bei Lüge: Ansagender zahlt 2 Gold an Zweifler, kein Effekt', () => {
  const st = rigged({ center: [{ playerId: 1, actual: 'Wächter', claim: 'Dieb' }], turn: 0 });
  const reveal = challenge(st, 0);

  assert.equal(reveal.truthful, false);
  assert.equal(reveal.verdict, 'Gelogen!');
  assert.equal(st.players[0].gold, 8);
  assert.equal(st.players[1].gold, 4);
  assert.equal(st.players[1].crowns, 0);
  assert.equal(reveal.nextStarterId, 1);
  assert.equal(st.keptCrowns.length, 0);

  const text = reveal.lines.join(' ');
  assert.match(text, /Lena log: Es war ein Wächter, kein Dieb\./);
  assert.match(text, /Lena zahlt dir 2 Gold\./);
  assert.match(text, /Kein Effekt/);
});

test('Lüge mit Kronen-Ansage: "keine Krone", kein Kronen-Effekt', () => {
  const st = rigged({ center: [{ playerId: 1, actual: 'Händler', claim: 'Krone' }], turn: 0 });
  const reveal = challenge(st, 0);

  assert.equal(reveal.truthful, false);
  assert.equal(reveal.crownKept, false);
  assert.equal(st.players[1].crowns, 0);
  assert.equal(st.players[0].gold, 8);
  assert.equal(st.players[1].gold, 4);
  assert.match(reveal.lines[0], /Es war ein Händler, keine Krone\./);
});

test('Lüge eines menschlichen Ansagers: "Du wurdest erwischt"', () => {
  const st = rigged({ center: [{ playerId: 0, actual: 'Dieb', claim: 'Krone' }], turn: 1 });
  const reveal = challenge(st, 1);

  assert.equal(reveal.truthful, false);
  assert.equal(st.players[0].gold, 4);
  assert.equal(st.players[1].gold, 8);
  assert.equal(reveal.lines[0], 'Du wurdest erwischt: Es war ein Dieb, keine Krone.');
  assert.equal(reveal.lines[1], 'Du zahlst Lena 2 Gold.');
});

test('Gold darf ins Minus gehen, wenn jemand nicht genug hat', () => {
  const st = rigged({
    center: [{ playerId: 1, actual: 'Wächter', claim: 'Wächter' }],
    turn: 0,
    gold: [1, 6],
  });
  challenge(st, 0);
  assert.equal(st.players[0].gold, -2);
  assert.equal(st.players[1].gold, 9);
});

// ---------------------------------------------------------------------------
// Table clearing, round starter and crowns that do not count
// ---------------------------------------------------------------------------

test('Alle Karten der Mitte kommen beiseite, Verlierer des Zweifels beginnt neu', () => {
  // Wahrheit -> Zweifler (Spieler 0) verliert und beginnt.
  const a = rigged({
    center: [
      { playerId: 1, actual: 'Händler', claim: 'Händler' },
      { playerId: 0, actual: 'Krone', claim: 'Krone' },
    ],
    turn: 1,
  });
  challenge(a, 1);
  acknowledgeReveal(a);
  assert.equal(a.center.length, 0);
  assert.equal(a.turn, 1, 'Zweifler (Lena) beginnt die nächste Runde');
  assert.equal(a.round, 2);
  assert.equal(a.phase, 'playing');
  assert.equal(a.reveal, null);
  assert.equal(a.discard.length, 1, 'die wahre Krone bleibt offen liegen, die andere Karte kommt beiseite');
  assert.equal(a.keptCrowns.length, 1);

  // Lüge -> Ansagender (Spieler 0) verliert und beginnt.
  const b = rigged({
    center: [
      { playerId: 1, actual: 'Händler', claim: 'Händler' },
      { playerId: 0, actual: 'Dieb', claim: 'Händler' },
    ],
    turn: 1,
  });
  challenge(b, 1);
  acknowledgeReveal(b);
  assert.equal(b.turn, 0, 'Ansagender (Ron) beginnt die nächste Runde');
  assert.equal(b.round, 2);
  assert.equal(b.discard.length, 2);
  assert.equal(b.players[1].crowns, 0);
});

test('Krone in der Mitte zählt nicht, wenn eine andere Karte angezweifelt wird', () => {
  const st = rigged({
    center: [
      { playerId: 1, actual: 'Krone', claim: 'Krone' },
      { playerId: 0, actual: 'Händler', claim: 'Händler' },
    ],
    turn: 1,
  });
  const reveal = challenge(st, 1);
  assert.equal(reveal.truthful, true);
  assert.equal(reveal.crownKept, false);
  assert.equal(st.players[1].crowns, 0);
  assert.equal(st.players[0].crowns, 0);
  acknowledgeReveal(st);
  assert.equal(st.keptCrowns.length, 0);
  assert.equal(st.discard.length, 2);
});

// ---------------------------------------------------------------------------
// "Zu hoch" and invalid actions
// ---------------------------------------------------------------------------

test('Zu hoch: Bei 4 Karten darf gelegt werden, bei 5 Karten muss gezweifelt werden', () => {
  const center4 = [
    { playerId: 1, actual: 'Dieb', claim: 'Dieb' },
    { playerId: 0, actual: 'Dieb', claim: 'Dieb' },
    { playerId: 1, actual: 'Dieb', claim: 'Dieb' },
    { playerId: 0, actual: 'Dieb', claim: 'Dieb' },
  ];
  const st = rigged({ center: center4, hands: { 0: ['Händler', 'Krone'], 1: ['Krone', 'Wächter'] }, turn: 0, deck: ['Dieb', 'Händler'] });
  assert.equal(mustChallenge(st), false);
  assert.equal(canPlay(st, 0), true);
  assert.equal(canChallenge(st, 0), true);

  playCard(st, 0, st.players[0].hand[0].id, 'Händler');
  assert.equal(st.center.length, MAX_CENTER);
  assert.equal(st.turn, 1);
  assert.equal(mustChallenge(st), true);
  assert.equal(canPlay(st, 1), false, 'Spieler 1 darf nicht mehr legen');
  assert.equal(canChallenge(st, 1), true);

  assertError(() => playCard(st, 1, st.players[1].hand[0].id, 'Krone'), 'must-challenge');

  const reveal = challenge(st, 1);
  assert.equal(reveal.forced, true);
  assert.equal(reveal.centerCount, 5);
});

test('Ungültige Aktionen werfen RuleError', () => {
  const st = rigged({ hands: { 0: ['Dieb', 'Krone'], 1: ['Händler', 'Wächter'] }, center: [], turn: 0, deck: ['Dieb', 'Händler'] });

  assertError(() => playCard(st, 1, st.players[1].hand[0].id, 'Händler'), 'out-of-turn');
  assertError(() => playCard(st, 0, 'gibt-es-nicht', 'Dieb'), 'card-not-in-hand');
  assertError(() => playCard(st, 0, st.players[0].hand[0].id, 'Drache'), 'bad-claim');
  assertError(() => playCard(st, 0, st.players[1].hand[0].id, 'Händler'), 'card-not-in-hand');
  assertError(() => challenge(st, 0), 'nothing-to-challenge');
  assertError(() => challenge(st, 1), 'out-of-turn');
  assertError(() => acknowledgeReveal(st), 'no-reveal');
});

test('Niemand kann die eigene Karte anzweifeln', () => {
  const st = rigged({ center: [{ playerId: 0, actual: 'Dieb', claim: 'Dieb' }], turn: 0 });
  assertError(() => challenge(st, 0), 'self-challenge');
});

test('Nach Spielende sind keine Aktionen mehr möglich', () => {
  const st = rigged({ hands: { 0: ['Dieb'], 1: ['Krone'] }, deck: [], discard: [], turn: 0 });
  playCard(st, 0, st.players[0].hand[0].id, 'Dieb');
  assert.equal(st.phase, 'over');

  assertError(() => playCard(st, 1, st.players[1].hand[0].id, 'Krone'), 'not-playing');
  assertError(() => challenge(st, 1), 'not-playing');
});

// ---------------------------------------------------------------------------
// End of game
// ---------------------------------------------------------------------------

test('Spielende: Nachziehstapel leer und ein Spieler hat keine Karten mehr', () => {
  const st = rigged({
    hands: { 0: ['Krone'], 1: ['Händler'] },
    deck: [],
    discard: [],
    turn: 0,
    gold: [8, 6],
    crowns: [1, 0],
  });
  playCard(st, 0, st.players[0].hand[0].id, 'Krone');

  assert.equal(st.phase, 'over');
  assert.ok(st.result);
  assert.deepEqual(st.result.winnerIds, [0]);
  assert.equal(st.result.ranking[0].total, 11);
  assert.equal(st.result.ranking[1].total, 6);
  assert.ok(st.log.some((l) => l.kind === 'end'));
});

test('Spielende im Zug eines KI-Spielers: Punkte inklusive Kronen', () => {
  const players = [
    { name: 'Ron', isHuman: true },
    { name: 'Lena', characterId: 'greta' },
    { name: 'Bruno', characterId: 'bruno' },
  ];
  const st = rigged({
    players,
    hands: { 0: ['Krone', 'Krone'], 1: ['Krone'], 2: ['Händler', 'Wächter'] },
    deck: [],
    discard: [],
    turn: 1,
    gold: [5, 2, 9],
    crowns: [0, 2, 0],
  });
  playCard(st, 1, st.players[1].hand[0].id, 'Händler');
  assert.equal(st.phase, 'over');

  const res = computeResults(st);
  // Ron: 5, Lena: 2 + 2*3 = 8, Bruno: 9
  assert.deepEqual(res.winnerIds, [2]);
  assert.equal(res.ranking[0].name, 'Bruno');
  assert.equal(res.ranking[0].total, 9);
  assert.equal(res.ranking[1].total, 8);
  assert.equal(res.ranking[1].crownGold, 6);
  assert.equal(res.ranking[2].total, 5);
  assert.deepEqual(res.ranking.map((r) => r.rank), [1, 2, 3]);
});

test('Leerer Stapel, aber alle haben Karten: Spiel läuft weiter, bis jemand keine Karte mehr hat', () => {
  const st = rigged({
    hands: { 0: ['Dieb', 'Krone'], 1: ['Händler', 'Wächter'] },
    deck: [],
    discard: [],
    turn: 0,
  });
  playCard(st, 0, st.players[0].hand[0].id, 'Dieb');
  assert.equal(st.phase, 'playing');
  assert.equal(st.turn, 1);
  assert.equal(st.players[0].hand.length, 1);

  playCard(st, 1, st.players[1].hand[0].id, 'Händler');
  assert.equal(st.phase, 'playing');
  assert.equal(st.turn, 0);
  assert.equal(st.players[1].hand.length, 1);

  // Jetzt legt Spieler 0 die letzte Karte, der Stapel ist leer: Spielende.
  playCard(st, 0, st.players[0].hand[0].id, 'Krone');
  assert.equal(st.phase, 'over');
  assert.equal(st.players[0].hand.length, 0);
  assert.equal(st.result.ranking.length, 2);
});

test('Punktestand: Gleichstand teilt sich Platz 1', () => {
  const players = [
    { name: 'Ron', isHuman: true },
    { name: 'Lena', characterId: 'greta' },
    { name: 'Otto', characterId: 'otto' },
  ];
  const st = rigged({ players, gold: [9, 12, 10], crowns: [1, 0, 0] });
  const res = computeResults(st);
  // Ron 9 + 3 = 12, Lena 12, Otto 10
  assert.equal(res.tie, true);
  assert.deepEqual(res.winnerIds, [0, 1]);
  assert.equal(res.ranking[0].total, 12);
  assert.equal(res.ranking[1].total, 12);
  assert.equal(res.ranking[2].rank, 3);
  assert.equal(res.ranking[2].playerId, 2);
});

test('Punktestand: gleiches Gold allein ist kein Gleichstand, wenn Kronen fehlen', () => {
  const st = rigged({ gold: [6, 4], crowns: [0, 1] });
  const res = computeResults(st);
  assert.equal(res.tie, false);
  assert.deepEqual(res.winnerIds, [1]);
  assert.equal(res.ranking[0].total, 7);
  assert.equal(res.ranking[1].total, 6);
});

test('Kronenwert ist 3 Gold pro Krone', () => {
  assert.equal(CROWN_VALUE, 3);
  const st = rigged({ gold: [0, 0], crowns: [4, 3] });
  const res = computeResults(st);
  assert.equal(res.ranking[0].total, 12);
  assert.equal(res.ranking[1].total, 9);
  assert.deepEqual(res.winnerIds, [0]);
});

// ---------------------------------------------------------------------------
// Serialization and full random games
// ---------------------------------------------------------------------------

test('Spielstand lässt sich speichern und mitten im Aufdecken fortsetzen', () => {
  const st = rigged({ center: [{ playerId: 1, actual: 'Krone', claim: 'Krone' }], turn: 0 });
  challenge(st, 0);
  const restored = JSON.parse(JSON.stringify(cloneState(st)));
  assert.equal(restored.phase, 'reveal');
  assert.equal(restored.reveal.verdict, 'Wahrheit!');
  acknowledgeReveal(restored);
  assert.equal(restored.phase, 'playing');
  assert.equal(restored.keptCrowns.length, 1);
  assert.equal(restored.turn, 0);
  assert.equal(restored.round, 2);
});

test('Zufällige Partien (2–5 Spieler): Karten bleiben erhalten und das Spiel endet', () => {
  for (let n = 2; n <= 5; n++) {
    for (let seed = 1; seed <= 12; seed++) {
      const rng = createRng(seed * 31 + n);
      const players = Array.from({ length: n }, (_, i) => ({
        name: `P${i + 1}`,
        isHuman: i === 0,
        characterId: ['lena', 'bruno', 'greta', 'viktor', 'mira'][i % 5],
        difficulty: 'mittel',
      }));
      const st = createGame({ players, rng });
      let steps = 0;
      while (st.phase !== 'over' && steps < 6000) {
        steps++;
        assert.deepEqual(countTypes(allCards(st)), DECK_COUNTS, 'alle 22 Karten bleiben im Spiel');
        assert.equal(allCards(st).length, TOTAL_CARDS);
        if (st.phase !== 'reveal') {
          assert.equal(st.keptCrowns.length, st.players.reduce((a, p) => a + p.crowns, 0));
        }

        if (st.phase === 'reveal') {
          acknowledgeReveal(st, rng);
          continue;
        }
        const actor = st.turn;
        if (st.center.length >= MAX_CENTER) {
          challenge(st, actor);
        } else if (st.center.length > 0 && rng() < 0.38) {
          challenge(st, actor);
        } else {
          const hand = st.players[actor].hand;
          const card = hand[Math.floor(rng() * hand.length)];
          const claim = CARD_TYPES[Math.floor(rng() * CARD_TYPES.length)];
          playCard(st, actor, card.id, claim, rng);
        }
      }
      assert.equal(st.phase, 'over', `Spiel ${n} Spieler / Seed ${seed} muss enden`);
      assert.ok(st.result);
      assert.deepEqual(countTypes(allCards(st)), DECK_COUNTS);
      const sumTotals = st.result.ranking.reduce((a, r) => a + r.total, 0);
      assert.equal(sumTotals, st.players.reduce((a, p) => a + p.gold + p.crowns * CROWN_VALUE, 0));
    }
  }
});

test('Effekte entsprechen der Regeldatei', () => {
  assert.deepEqual(EFFECTS.Dieb, { cost: 2, extra: 1, bank: 0, crown: false });
  assert.deepEqual(EFFECTS.Wächter, { cost: 3, extra: 0, bank: 0, crown: false });
  assert.deepEqual(EFFECTS.Händler, { cost: 2, extra: 0, bank: 1, crown: false });
  assert.deepEqual(EFFECTS.Krone, { cost: 2, extra: 0, bank: 2, crown: true });
  assert.equal(CHALLENGE_COST, 2);
});
