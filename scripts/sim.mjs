// Diagnostic simulation (not part of the app): AI vs AI games with statistics.
// Run: node scripts/sim.mjs
import { createRng, createGame, playCard, challenge, acknowledgeReveal } from '../src/rules.js';
import { CHARACTERS, chooseAction } from '../src/ai.js';

function playGame(seed, seatConfigs) {
  const rng = createRng(seed);
  const players = seatConfigs.map((c, i) => ({
    name: c.characterId ? c.characterId : `seat${i}`,
    characterId: c.characterId,
    difficulty: c.difficulty,
  }));
  const st = createGame({ players, rng });
  const stats = { plays: 0, challenges: 0, forced: 0, rounds: 0, lies: 0, trueClaims: 0, bluffsCaught: 0, bluffsPassed: 0, truthDoubted: 0 };
  let guard = 0;
  while (st.phase !== 'over' && guard < 20000) {
    guard++;
    if (st.phase === 'reveal') {
      const rv = st.reveal;
      if (rv.truthful) stats.truthDoubted++;
      else stats.bluffsCaught++;
      acknowledgeReveal(st, rng);
      stats.rounds++;
      continue;
    }
    const actor = st.turn;
    const action = chooseAction(st, actor, { rng });
    if (action.type === 'challenge') {
      stats.challenges++;
      if (st.center.length >= 5) stats.forced++;
      challenge(st, actor);
    } else {
      stats.plays++;
      const hand = st.players[actor].hand;
      const card = hand.find((c) => c.id === action.cardId);
      if (card.type === action.claim) stats.trueClaims++;
      else stats.lies++;
      playCard(st, actor, action.cardId, action.claim, rng);
    }
  }
  return { st, stats };
}

function report(label, seatConfigs, games = 400) {
  const wins = seatConfigs.map(() => 0);
  const agg = { plays: 0, challenges: 0, forced: 0, rounds: 0, lies: 0, trueClaims: 0, bluffsCaught: 0, truthDoubted: 0, bluffsPassed: 0 };
  let unfinished = 0;
  let crownMax = 0;
  let negGold = 0;
  for (let i = 1; i <= games; i++) {
    const { st, stats } = playGame(i * 7919 + 13, seatConfigs);
    if (st.phase !== 'over') { unfinished++; continue; }
    const winners = st.result.winnerIds;
    for (const wid of winners) wins[wid] += 1 / winners.length;
    for (const k of Object.keys(agg)) agg[k] += stats[k] || 0;
    crownMax = Math.max(crownMax, ...st.players.map((p) => p.crowns));
    negGold += st.players.filter((p) => p.gold < 0).length;
  }
  const per = (k) => (agg[k] / games).toFixed(2);
  console.log(`\n${label} (${games} Spiele, unfertig: ${unfinished})`);
  console.log('  Siege:', wins.map((w) => `${(100 * w / games).toFixed(1)}%`).join(' / '));
  console.log(`  pro Spiel: Züge ${per('plays')}, Zweifel ${per('challenges')} (davon erzwungen ${per('forced')}), Runden ${per('rounds')}, Ansagen wahr ${per('trueClaims')}, Lügen ${per('lies')} (aufgedeckt ${per('bluffsCaught')}), wahre Ansagen angezweifelt ${per('truthDoubted')}`);
  console.log(`  max. Kronen pro Spieler: ${crownMax}, Spieler mit Minusgold gesamt: ${negGold}`);
}

const CH = CHARACTERS.map((c) => c.id);

// Difficulty comparison with identical characters
report('3 Spieler: schwer / mittel / leicht (alle Greta)', [
  { characterId: 'greta', difficulty: 'schwer' },
  { characterId: 'greta', difficulty: 'mittel' },
  { characterId: 'greta', difficulty: 'leicht' },
]);

report('3 Spieler: leicht / mittel / schwer (alle Otto)', [
  { characterId: 'otto', difficulty: 'leicht' },
  { characterId: 'otto', difficulty: 'mittel' },
  { characterId: 'otto', difficulty: 'schwer' },
]);

// All hard with different characters
report('4 Spieler schwer: lena / bruno / viktor / mira', [
  { characterId: 'lena', difficulty: 'schwer' },
  { characterId: 'bruno', difficulty: 'schwer' },
  { characterId: 'viktor', difficulty: 'schwer' },
  { characterId: 'mira', difficulty: 'schwer' },
]);

report('4 Spieler mittel: greta / otto / viktor / bruno', [
  { characterId: 'greta', difficulty: 'mittel' },
  { characterId: 'otto', difficulty: 'mittel' },
  { characterId: 'viktor', difficulty: 'mittel' },
  { characterId: 'bruno', difficulty: 'mittel' },
]);

// Human seat approximation: random-legal player with "mittel" style human margin
report('5 Spieler gemischt: leicht / mittel / schwer / schwer', [
  { characterId: 'lena', difficulty: 'leicht' },
  { characterId: 'otto', difficulty: 'mittel' },
  { characterId: 'bruno', difficulty: 'schwer' },
  { characterId: 'greta', difficulty: 'schwer' },
]);
