// German text helpers for the game log and the reveal explanation.
// Pure functions, no DOM, no imports.

export function art(type) {
  return type === 'Krone' ? 'eine Krone' : `ein ${type}`;
}

export function noArt(type) {
  return type === 'Krone' ? 'keine Krone' : `kein ${type}`;
}

export function dat(p) {
  return p.isHuman ? 'dir' : p.name;
}

export function acc(p) {
  return p.isHuman ? 'dich' : p.name;
}

export function startText(starter) {
  return starter.isHuman ? 'Du beginnst das Spiel.' : `${starter.name} beginnt das Spiel.`;
}

export function describePlay(player, claim) {
  return player.isHuman
    ? `Du legst eine Karte verdeckt ab und sagst: „${claim}“.`
    : `${player.name} legt eine Karte verdeckt ab und sagt: „${claim}“.`;
}

export function describeChallenge(challenger, claimant) {
  return challenger.isHuman
    ? `Du zweifelst ${acc(claimant)} an!`
    : `${challenger.name} zweifelt ${acc(claimant)} an!`;
}

export function payLine(from, to, amount, suffix = '') {
  return from.isHuman
    ? `Du zahlst ${dat(to)} ${amount} Gold${suffix}.`
    : `${from.name} zahlt ${dat(to)} ${amount} Gold${suffix}.`;
}

export function revealTexts(state, reveal) {
  const { challengerId, claimantId, claim, actual, truthful, costPaid } = reveal;
  const challenger = state.players[challengerId];
  const claimant = state.players[claimantId];
  const lines = [];

  if (truthful) {
    lines.push(
      claimant.isHuman
        ? `Du sagtest die Wahrheit: Es war ${art(actual)}.`
        : `${claimant.name} sagte die Wahrheit: Es war ${art(actual)}.`
    );
    lines.push(payLine(challenger, claimant, costPaid, costPaid === 3 ? ' statt 2' : ''));

    if (claim === 'Dieb') {
      lines.push(`Dieb-Effekt: ${payLine(challenger, claimant, 1, ' extra')}`);
    } else if (claim === 'Wächter') {
      lines.push('Wächter-Effekt: Der Zweifel kostet 3 Gold statt 2.');
    } else if (claim === 'Händler') {
      lines.push(
        claimant.isHuman
          ? 'Händler-Effekt: Du nimmst 1 Gold von der Bank.'
          : `Händler-Effekt: ${claimant.name} nimmt 1 Gold von der Bank.`
      );
    } else if (claim === 'Krone') {
      lines.push(
        claimant.isHuman
          ? 'Kronen-Effekt: Du nimmst 2 Gold von der Bank und legst die Krone offen ab. Sie zählt 3 Gold.'
          : `Kronen-Effekt: ${claimant.name} nimmt 2 Gold von der Bank und legt die Krone offen ab. Sie zählt 3 Gold.`
      );
    }
  } else {
    lines.push(
      claimant.isHuman
        ? `Du wurdest erwischt: Es war ${art(actual)}, ${noArt(claim)}.`
        : `${claimant.name} log: Es war ${art(actual)}, ${noArt(claim)}.`
    );
    lines.push(payLine(claimant, challenger, 2));
    lines.push('Kein Effekt – alle Karten der Mitte kommen beiseite.');
  }

  return { verdict: truthful ? 'Wahrheit!' : 'Gelogen!', lines };
}

export function drawText(player, drawn) {
  const cards = drawn === 1 ? '1 neue Karte' : `${drawn} neue Karten`;
  return player.isHuman
    ? `Du hattest keine Karte mehr und ziehst ${cards}.`
    : `${player.name} hatte keine Karte mehr und zieht ${cards}.`;
}

export function emptyHandText(player) {
  return player.isHuman
    ? 'Der Nachziehstapel ist leer und du hast keine Karten mehr.'
    : `Der Nachziehstapel ist leer und ${player.name} hat keine Karten mehr.`;
}

export function reshuffleText() {
  return 'Der Nachziehstapel ist leer – der Ablagestapel wird gemischt und zum neuen Nachziehstapel.';
}

export function nextRoundText(starter) {
  return starter.isHuman
    ? 'Du beginnst die nächste Runde.'
    : `${starter.name} beginnt die nächste Runde.`;
}

export function joinNames(names) {
  if (names.length <= 1) return names.join('');
  if (names.length === 2) return `${names[0]} und ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} und ${names[names.length - 1]}`;
}

export function endText(state, result) {
  const winners = result.winnerIds.map((id) => state.players[id]);
  const total = result.ranking[0].total;
  const names = winners.map((p) => (p.isHuman ? 'Du' : p.name));

  if (!result.tie) {
    return winners[0].isHuman
      ? `Spielende! Du gewinnst mit ${total} Gold.`
      : `Spielende! ${winners[0].name} gewinnt mit ${total} Gold.`;
  }
  if (names.length === 2) {
    return `Spielende! Gleichstand: ${names[0]} und ${names[1]} teilen sich den Sieg mit ${total} Gold.`;
  }
  return `Spielende! Gleichstand: ${joinNames(names)} teilen sich den Sieg mit ${total} Gold.`;
}
