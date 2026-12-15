// Kronenklau – HTML views. Pure template functions: they take the app/state
// objects and return HTML strings. All user-provided text is escaped.

import { CARD_TYPES, MAX_CENTER, CROWN_VALUE, EFFECTS, START_GOLD } from './rules.js';
import { CHARACTERS, DIFFICULTIES, getCharacter } from './ai.js';
import { CARD_INFO, cardSVG, cardBackSVG, icon, CLAIM_ICON } from './cards.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function humanIdx(st) {
  return st.players.findIndex((p) => p.isHuman);
}

function whoName(p) {
  return p.isHuman ? 'Du' : esc(p.name);
}

function otherName(p) {
  return p.isHuman ? 'dir' : esc(p.name);
}

function goldClass(app, p) {
  const prev = app.lastGold ? app.lastGold[p.id] : undefined;
  if (prev === undefined || prev === p.gold) return '';
  return p.gold > prev ? 'gold-up' : 'gold-down';
}

function openCrowns(count) {
  if (!count) return '';
  let out = '';
  for (let i = 0; i < Math.min(count, 6); i++) out += `<span class="open-crown">${icon('crown')}</span>`;
  return `<span class="open-crowns" title="${count} offene ${count === 1 ? 'Krone' : 'Kronen'}">${out}</span>`;
}

// ---------------------------------------------------------------------------
// Claim chooser sheet (how do you announce the selected card?)
// ---------------------------------------------------------------------------

export function claimSheet(app, st) {
  const me = humanIdx(st);
  if (me < 0) return '';
  const card = st.players[me].hand.find((c) => c.id === app.ui.selectedCardId);
  if (!card) return '';

  const options = CARD_TYPES.map((type) => {
    const info = CARD_INFO[type];
    const honest = type === card.type;
    return `<button class="claim-btn claim-${type}" data-action="choose-claim" data-claim="${type}">
      <span class="claim-ico">${icon(CLAIM_ICON[type])}</span>
      <span class="claim-text">
        <span class="claim-name">„${esc(type)}“</span>
        <span class="claim-desc">${info.short}</span>
      </span>
      ${honest ? '<span class="truth-tag">Wahrheit</span>' : '<span class="lie-tag">Bluff</span>'}
    </button>`;
  }).join('');

  return `<div class="backdrop sheet-backdrop" data-action="backdrop" data-kind="sheet">
    <div class="sheet claim-sheet" role="dialog" aria-modal="true" aria-label="Ansage wählen">
      <div class="sheet-grab"></div>
      <div class="claim-head">
        <div class="claim-card-mini">${cardSVG(card.type)}</div>
        <div class="claim-head-text">
          <h3>Was sagst du?</h3>
          <p>Du legst deine Karte <b>${esc(card.type)}</b> verdeckt ab und sagst laut, was sie sein soll. Lügen ist erlaubt.</p>
        </div>
      </div>
      <div class="claim-grid">${options}</div>
      <button class="btn btn-ghost btn-block" data-action="close-sheet">Abbrechen</button>
    </div>
  </div>`;
}

// ---------------------------------------------------------------------------
// Reveal overlay (challenge is resolved, the card flips around)
// ---------------------------------------------------------------------------

export function revealOverlay(app, st) {
  const rev = st.reveal;
  const challenger = st.players[rev.challengerId];
  const claimant = st.players[rev.claimantId];
  const auto = app.reveal ? app.reveal.auto : false;

  const kicker = rev.challengerId === humanIdx(st)
    ? `Du zweifelst die Ansage „${esc(rev.claim)}“ an`
    : `${esc(challenger.name)} zweifelt ${rev.claimantId === humanIdx(st) ? 'deine' : `${esc(claimant.name)}s`} Ansage „${esc(rev.claim)}“ an`;

  const changes = rev.changes
    .map((c) => {
      const p = st.players[c.playerId];
      const sign = c.delta > 0 ? '+' : '−';
      return `<span class="change ${c.delta > 0 ? 'plus' : 'minus'}">${whoName(p)} ${sign}${Math.abs(c.delta)} Gold</span>`;
    })
    .join('');

  const sparks = rev.crownKept
    ? `<div class="burst-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>`
    : '';

  return `<div class="overlay reveal-overlay ${rev.truthful ? 'is-truth' : 'is-lie'}" data-action="reveal-backdrop">
    <div class="reveal-panel" role="dialog" aria-modal="true" aria-label="Aufdecken">
      <div class="reveal-kicker">${kicker}</div>
      <div class="flip-wrap">
        <div class="flip-card" id="flip-card">
          <div class="flip-face flip-back">${cardBackSVG()}</div>
          <div class="flip-face flip-front">${cardSVG(rev.actual)}</div>
        </div>
        ${sparks}
      </div>
      <div class="verdict ${rev.truthful ? 'truth' : 'lie'}">${esc(rev.verdict)}</div>
      <div class="reveal-lines">
        ${rev.lines.map((line) => `<p>${esc(line)}</p>`).join('')}
      </div>
      <div class="gold-changes">${changes}</div>
      <button class="btn btn-primary btn-xl btn-block" data-action="reveal-continue">
        Weiter ${icon('arrow')}
      </button>
      ${auto ? '<div class="auto-bar"><i></i></div>' : ''}
    </div>
  </div>`;
}

// ---------------------------------------------------------------------------
// End overlay (ranking)
// ---------------------------------------------------------------------------

export function endOverlay(app, st) {
  const res = st.result;
  const me = humanIdx(st);
  const winners = res.winnerIds.map((id) => st.players[id]);
  const humanWon = me >= 0 && res.winnerIds.includes(me);

  let title;
  let subtitle;
  if (!res.tie && humanWon) {
    title = 'Du gewinnst!';
    subtitle = `Mit ${res.ranking[0].total} Gold an der Spitze.`;
  } else if (!res.tie) {
    title = `${esc(winners[0].name)} gewinnt!`;
    subtitle = `${esc(winners[0].name)} holt sich mit ${res.ranking[0].total} Gold die Krone.`;
  } else {
    title = 'Gleichstand!';
    const names = winners.map((p) => (p.isHuman ? 'Du' : esc(p.name)));
    subtitle = `${names.join(' und ')} teilen sich den Sieg mit ${res.ranking[0].total} Gold.`;
  }

  const rows = res.ranking
    .map((r) => {
      const p = st.players[r.playerId];
      const rank = r.rank === 1 ? icon('crown') : `${r.rank}.`;
      const calc = r.crowns > 0
        ? `${r.gold} Gold + ${r.crowns} × ${CROWN_VALUE} Krone${r.crowns > 1 ? 'n' : ''}`
        : `${r.gold} Gold`;
      return `<li class="rank-row ${r.isHuman ? 'me' : ''} ${r.rank === 1 ? 'winner' : ''}">
        <span class="rank-num">${rank}</span>
        <span class="rank-main">
          <span class="rank-name">${esc(r.name)}${r.isHuman ? ' <em>Du</em>' : ''}</span>
          <span class="rank-calc">${calc}</span>
        </span>
        <span class="rank-total">${r.total}<small>Gold</small></span>
      </li>`;
    })
    .join('');

  const verdict = !res.tie && humanWon ? 'win' : res.tie && humanWon ? 'tie' : 'lose';
  const sparks = verdict === 'win'
    ? `<div class="end-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`
    : '';

  return `<div class="overlay end-overlay is-${verdict}">
    <div class="end-panel" role="dialog" aria-modal="true" aria-label="Spielende">
      ${sparks}
      <div class="end-emblem">${icon(verdict === 'lose' ? 'trophy' : 'crown')}</div>
      <h2 class="end-title">${title}</h2>
      <p class="end-sub">${subtitle}</p>
      <ol class="ranking">${rows}</ol>
      <p class="end-note">Jede offene Krone zählt 3 Gold.</p>
      <div class="end-actions">
        <button class="btn btn-primary btn-xl btn-block" data-action="rematch">Revanche</button>
        <button class="btn btn-ghost btn-block" data-action="go-home">Zum Hauptmenü</button>
      </div>
    </div>
  </div>`;
}

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

function rulesOverlay() {
  const roleRows = CARD_TYPES.map((type) => {
    const info = CARD_INFO[type];
    return `<li class="rule-role">
      <span class="rule-role-ico">${icon(CLAIM_ICON[type])}</span>
      <span><b>${esc(type)}:</b> ${info.aria}</span>
    </li>`;
  }).join('');

  return `<div class="backdrop" data-action="backdrop" data-kind="rules">
    <div class="sheet modal rules-modal" role="dialog" aria-modal="true" aria-label="Anleitung">
      <div class="sheet-head">
        <h2>Anleitung</h2>
        <button class="icon-btn" data-action="close-overlays" aria-label="Schließen">${icon('close')}</button>
      </div>
      <div class="rules-scroll">
        <h3>Ziel</h3>
        <p>Wer am Ende das meiste Gold hat, gewinnt. Jede Krone, die offen vor dir liegt, zählt 3 Gold.</p>

        <h3>Material</h3>
        <p>22 Karten: 6 Dieb, 6 Wächter, 6 Händler und 4 Kronen.</p>
        <div class="rules-cards">
          <span>${icon('dieb')} 6 Dieb</span><span>${icon('waechter')} 6 Wächter</span>
          <span>${icon('haendler')} 6 Händler</span><span>${icon('crown')} 4 Krone</span>
        </div>

        <h3>Start</h3>
        <p>Jeder Spieler bekommt ${START_GOLD} Gold und 2 Handkarten. Der Rest ist der Nachziehstapel. In der App beginnst du als jüngster Spieler.</p>

        <h3>So läuft eine Runde</h3>
        <ol>
          <li>Wer dran ist, legt eine Karte verdeckt in die Mitte und sagt laut, was sie sein soll: Dieb, Wächter, Händler oder Krone. Lügen ist erlaubt.</li>
          <li>Danach ist der Nächste dran: Er glaubt die Ansage und legt selbst eine Karte mit neuer Ansage – oder er zweifelt.</li>
        </ol>

        <h3>Wenn jemand zweifelt</h3>
        <p>Die zuletzt gelegte Karte wird aufgedeckt.</p>
        <ul>
          <li><b>Stimmte die Ansage:</b> Der Zweifler zahlt 2 Gold an den Ansagenden. Danach wirkt der Effekt der Karte.</li>
          <li><b>Stimmte sie nicht:</b> Der Ansagende zahlt 2 Gold an den Zweifler. Kein Effekt.</li>
        </ul>
        <p>Danach kommen alle Karten der Mitte beiseite. Wer den Zweifel verloren hat, beginnt die nächste Runde.</p>

        <h3>Zu hoch</h3>
        <p>Liegen ${MAX_CENTER} Karten in der Mitte, muss gezweifelt werden.</p>

        <h3>Die Rollen</h3>
        <p>Der Effekt wirkt nur, wenn die Ansage stimmte:</p>
        <ul class="rule-roles">${roleRows}</ul>

        <h3>Nachziehen</h3>
        <p>Wer keine Karte mehr auf der Hand hat, zieht 2 neue. Ist der Nachziehstapel leer, wird der Ablagestapel gemischt.</p>

        <h3>Ende</h3>
        <p>Das Spiel endet, sobald der Nachziehstapel leer ist und ein Spieler keine Karten mehr hat. Zählt euer Gold – jede Krone davor zählt 3 Gold. Die meisten gewinnen. Bei gleichem Stand gibt es einen Gleichstand.</p>

        <h3>Tipps für die erste Partie</h3>
        <ul>
          <li>Krone ist die stärkste Ansage und darum die unglaubwürdigste.</li>
          <li>Ein Wächter lohnt sich nur, wenn jemand zweifelt.</li>
          <li>Wer oft die Wahrheit sagt, wird später geglaubt.</li>
        </ul>

        <div class="rules-note">
          <b>So setzt die App die Regeln um</b>
          <ul>
            <li>Gold darf ins Minus gehen, wenn jemand nicht genug hat. Es gibt keine Obergrenze.</li>
            <li>Hast du deine letzte Handkarte gelegt, ziehst du sofort 2 neue Karten. Ist der Nachziehstapel in diesem Moment leer, endet das Spiel.</li>
            <li>Ist der Nachziehstapel am Ende einer Runde (nach einem Zweifel) leer, werden die Karten der Ablage gemischt und zum neuen Nachziehstapel.</li>
            <li>Eine Krone zählt nur, wenn die Ansage „Krone“ angezweifelt wurde und gestimmt hat. Krone-Karten, die nur in der Mitte lagen, kommen beiseite.</li>
            <li>Bei Gleichstand teilen sich die Spieler mit dem höchsten Gesamtstand den Sieg.</li>
          </ul>
        </div>
      </div>
      <button class="btn btn-primary btn-block" data-action="close-overlays">Verstanden</button>
    </div>
  </div>`;
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export function settingsFields(app) {
  const s = app.settings;
  const opp = [1, 2, 3, 4]
    .map((n) => `<button class="seg-btn ${s.opponents === n ? 'active' : ''}" data-action="set-opponents" data-n="${n}">${n}</button>`)
    .join('');
  const diff = ['leicht', 'mittel', 'schwer']
    .map((d) => `<button class="seg-btn ${s.difficulty === d ? 'active' : ''}" data-action="set-difficulty" data-d="${d}">${DIFFICULTIES[d].label}</button>`)
    .join('');

  return `<label class="field">
      <span class="field-label">Dein Name</span>
      <input class="text-input" data-input="name" type="text" maxlength="14" autocomplete="off" spellcheck="false" value="${esc(s.humanName)}" placeholder="Ron">
    </label>
    <div class="field">
      <span class="field-label">Sound</span>
      <div class="switch-row">
        <span class="switch-label">${icon(s.sound ? 'soundOn' : 'soundOff')} Töne ${s.sound ? 'an' : 'aus'}</span>
        <button class="switch ${s.sound ? 'on' : ''}" data-action="toggle-sound" role="switch" aria-checked="${s.sound}" aria-label="Sound umschalten"><i></i></button>
      </div>
    </div>
    <div class="field">
      <span class="field-label">Vibration</span>
      <div class="switch-row">
        <span class="switch-label">${icon('bolt')} Vibrieren ${s.vibration ? 'an' : 'aus'}</span>
        <button class="switch ${s.vibration ? 'on' : ''}" data-action="toggle-vibration" role="switch" aria-checked="${s.vibration}" aria-label="Vibration umschalten"><i></i></button>
      </div>
    </div>
    <div class="field">
      <span class="field-label">Computer-Gegner</span>
      <div class="segmented">${opp}</div>
    </div>
    <div class="field">
      <span class="field-label">Schwierigkeit</span>
      <div class="segmented segmented-3">${diff}</div>
      <span class="field-hint">${DIFFICULTIES[s.difficulty].desc}</span>
    </div>`;
}

function settingsOverlay(app) {
  const inGame = app.screen === 'game';
  return `<div class="backdrop" data-action="backdrop" data-kind="settings">
    <div class="sheet modal settings-modal" role="dialog" aria-modal="true" aria-label="Einstellungen">
      <div class="sheet-head">
        <h2>Einstellungen</h2>
        <button class="icon-btn" data-action="close-overlays" aria-label="Schließen">${icon('close')}</button>
      </div>
      <div class="settings-scroll">
        ${settingsFields(app)}
        ${inGame ? '<p class="field-hint">Name, Gegnerzahl und Schwierigkeit gelten ab der nächsten Partie. Sound und Vibration wirken sofort.</p>' : ''}
      </div>
      <button class="btn btn-primary btn-block" data-action="close-overlays">Fertig</button>
    </div>
  </div>`;
}

function menuOverlay() {
  return `<div class="backdrop" data-action="backdrop" data-kind="menu">
    <div class="sheet modal menu-modal" role="dialog" aria-modal="true" aria-label="Menü">
      <div class="sheet-head">
        <h2>Menü</h2>
        <button class="icon-btn" data-action="close-overlays" aria-label="Schließen">${icon('close')}</button>
      </div>
      <button class="btn btn-primary btn-block" data-action="close-overlays">Weiterspielen</button>
      <button class="btn btn-ghost btn-block" data-action="open-rules">${icon('help')} Regeln &amp; Anleitung</button>
      <button class="btn btn-ghost btn-block" data-action="open-settings">${icon('menu')} Einstellungen</button>
      <button class="btn btn-outline btn-block" data-action="new-game">Neues Spiel</button>
      <button class="btn btn-ghost btn-block" data-action="go-home">Zum Hauptmenü</button>
      <p class="field-hint">Dein Spielstand wird automatisch auf diesem Gerät gespeichert. Im Hauptmenü kannst du mit „Weiterspielen“ zurückkehren.</p>
    </div>
  </div>`;
}

function logOverlay(st) {
  const items = st.log.length
    ? st.log
        .map((entry) => `<li class="log-item log-${entry.kind}"><span class="log-round">R${entry.round}</span><span class="log-text">${esc(entry.text)}</span></li>`)
        .join('')
    : '<li class="log-empty">Noch nichts passiert.</li>';
  return `<div class="backdrop" data-action="backdrop" data-kind="log">
    <div class="sheet modal log-modal" role="dialog" aria-modal="true" aria-label="Spielverlauf">
      <div class="sheet-head">
        <h2>Spielverlauf</h2>
        <button class="icon-btn" data-action="close-overlays" aria-label="Schließen">${icon('close')}</button>
      </div>
      <ol class="log-list" id="log-list">${items}</ol>
    </div>
  </div>`;
}

export function overlayView(app) {
  if (app.ui.rulesOpen) return rulesOverlay(app);
  if (app.ui.settingsOpen) return settingsOverlay(app);
  if (app.ui.menuOpen) return menuOverlay(app);
  if (app.ui.logOpen && app.state) return logOverlay(app.state);

  const st = app.state;
  if (app.screen === 'game' && st) {
    if (app.reveal && st.reveal) return revealOverlay(app, st);
    if (st.phase === 'over' && st.result) return endOverlay(app, st);
    if (app.ui.sheetOpen && app.ui.selectedCardId) return claimSheet(app, st);
  }
  return '';
}

// ---------------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------------

export function homeView(app) {
  const s = app.settings;
  return `<div class="screen home">
    <div class="home-top">
      <button class="icon-btn" data-action="toggle-sound" aria-label="Sound umschalten">${icon(s.sound ? 'soundOn' : 'soundOff')}</button>
    </div>
    <div class="home-hero">
      <div class="hero-fan" aria-hidden="true">
        <div class="hero-fan-card left">${cardSVG('Dieb')}</div>
        <div class="hero-fan-card mid">${cardBackSVG()}</div>
        <div class="hero-fan-card right">${cardSVG('Krone')}</div>
      </div>
      <h1 class="logo">Kronenklau</h1>
      <p class="tagline">Das Bluff-Kartenspiel um Gold, Krone und Lügen</p>
    </div>
    <div class="home-menu">
      <button class="btn btn-primary btn-xl btn-block" data-action="nav-setup">Spiel starten</button>
      ${app.hasSave ? `<button class="btn btn-gold btn-xl btn-block resume-btn" data-action="resume"><span>Weiterspielen</span><small>${esc(app.saveInfo)}</small></button>` : ''}
      <div class="home-row">
        <button class="btn btn-ghost" data-action="open-rules">${icon('help')} Anleitung</button>
        <button class="btn btn-ghost" data-action="open-settings">${icon('menu')} Einstellungen</button>
      </div>
      ${app.canInstall ? `<button class="btn btn-outline btn-block" data-action="install">${icon('install')} Als App installieren</button>` : ''}
    </div>
    <p class="home-foot">Läuft komplett offline auf deinem Gerät.</p>
  </div>`;
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

export function setupView(app) {
  const s = app.settings;
  const ids = app.ui.opponents && app.ui.opponents.length ? app.ui.opponents : CHARACTERS.slice(0, s.opponents).map((c) => c.id);
  const oppList = [];
  for (let i = 0; i < s.opponents; i++) {
    const ch = getCharacter(ids[i]) || CHARACTERS[i % CHARACTERS.length];
    oppList.push(`<li class="opp-item">
      <span class="avatar">${esc(ch.name[0])}</span>
      <span class="opp-item-text">
        <b>${esc(ch.name)} <em>– ${esc(ch.title)}</em></b>
        <small>${esc(ch.desc)}</small>
      </span>
    </li>`);
  }

  const oppButtons = [1, 2, 3, 4]
    .map((n) => `<button class="seg-btn ${s.opponents === n ? 'active' : ''}" data-action="set-opponents" data-n="${n}">${n}</button>`)
    .join('');
  const diffButtons = ['leicht', 'mittel', 'schwer']
    .map((d) => `<button class="seg-btn ${s.difficulty === d ? 'active' : ''}" data-action="set-difficulty" data-d="${d}">${DIFFICULTIES[d].label}</button>`)
    .join('');

  return `<div class="screen setup">
    <header class="sub-header">
      <button class="icon-btn" data-action="nav-home" aria-label="Zurück">${icon('back')}</button>
      <h2>Neues Spiel</h2>
      <span class="header-spacer"></span>
    </header>
    <div class="setup-scroll">
      <div class="panel form-panel">
        <label class="field">
          <span class="field-label">Dein Name</span>
          <input class="text-input" data-input="name" type="text" maxlength="14" autocomplete="off" spellcheck="false" value="${esc(s.humanName)}" placeholder="Ron">
        </label>
        <div class="field">
          <span class="field-label">Computer-Gegner</span>
          <div class="segmented">${oppButtons}</div>
          <span class="field-hint">Insgesamt ${s.opponents + 1} Spieler am Tisch</span>
        </div>
        <div class="field">
          <span class="field-label">Schwierigkeit</span>
          <div class="segmented segmented-3">${diffButtons}</div>
          <span class="field-hint">${DIFFICULTIES[s.difficulty].desc}</span>
        </div>
      </div>
      <div class="panel opp-panel">
        <h3 class="panel-title">Deine Gegner</h3>
        <ul class="opp-list">${oppList.join('')}</ul>
      </div>
    </div>
    <div class="setup-foot">
      <button class="btn btn-primary btn-xl btn-block" data-action="start-game">Spiel beginnen</button>
    </div>
  </div>`;
}

// ---------------------------------------------------------------------------
// Game
// ---------------------------------------------------------------------------

function centerArea(st, human) {
  if (st.center.length === 0) {
    const starter = st.players[st.turn];
    return `<div class="table-empty">
      <div class="empty-slot">${icon('cards')}</div>
      <p>Die Mitte ist leer.<br>${starter.isHuman ? 'Du beginnst die Runde.' : `${esc(starter.name)} beginnt die Runde.`}</p>
    </div>`;
  }
  const rots = [-5, 4, -3, 5, -2];
  return `<div class="center-row">${st.center
    .map((e, i) => {
      const p = st.players[e.playerId];
      const newest = i === st.center.length - 1;
      return `<div class="center-card ${newest ? 'newest' : ''}" style="--rot:${rots[i % rots.length]}deg">
        <div class="mini-card">${cardBackSVG()}</div>
        <div class="claim-bubble claim-${e.claim}">
          ${icon(CLAIM_ICON[e.claim])}<span>${esc(e.claim)}</span>
        </div>
        <div class="center-owner">${p.isHuman ? 'Du' : esc(p.name)}</div>
      </div>`;
    })
    .join('')}</div>`;
}

function pips(st) {
  let out = '';
  for (let i = 0; i < MAX_CENTER; i++) {
    out += `<span class="pip ${i < st.center.length ? 'on' : ''}"></span>`;
  }
  return `<div class="pips" aria-hidden="true">${out}</div>`;
}

export function gameView(app) {
  const st = app.state;
  const human = humanIdx(st);
  const humanP = human >= 0 ? st.players[human] : null;
  const others = st.players.filter((p) => !p.isHuman);
  const cur = st.players[st.turn];
  const myTurn = st.phase === 'playing' && st.turn === human;
  const forced = st.phase === 'playing' && st.center.length >= MAX_CENTER;
  const lastEntry = st.center[st.center.length - 1];
  const lastOwner = lastEntry ? st.players[lastEntry.playerId] : null;

  // Opponent chips
  const oppHtml = others
    .map((p) => {
      const active = st.phase !== 'over' && st.turn === p.id;
      const thinking = active && st.phase === 'playing';
      const g = goldClass(app, p);
      return `<div class="opp-chip ${active ? 'active' : ''} ${thinking ? 'thinking' : ''} ${g}" data-player="${p.id}">
        <div class="opp-top">
          <span class="avatar">${esc(p.name[0] || '?')}</span>
          <span class="opp-name">${esc(p.name)}</span>
        </div>
        <div class="opp-stats">
          <span class="stat gold">${icon('coin')}<b>${p.gold}</b></span>
          <span class="stat crown">${icon('crown')}<b>${p.crowns}</b></span>
          <span class="stat cards">${icon('cards')}<b>${p.hand.length}</b></span>
        </div>
        ${p.crowns > 0 ? `<div class="opp-crowns">${openCrowns(p.crowns)}</div>` : ''}
        ${active ? '<span class="turn-flag">am Zug</span>' : ''}
      </div>`;
    })
    .join('');

  // Status line
  let status;
  if (st.phase === 'reveal') {
    status = 'Die Karte wird aufgedeckt …';
  } else if (st.phase === 'over') {
    status = 'Das Spiel ist beendet.';
  } else if (myTurn) {
    if (forced) status = '<b>Zu hoch!</b> 5 Karten liegen in der Mitte – du musst zweifeln.';
    else if (!lastEntry) status = '<b>Du bist dran.</b> Lege eine Karte mit einer Ansage.';
    else status = `<b>Du bist dran.</b> Lege eine Karte oder zweifle ${lastOwner.isHuman ? 'die Ansage' : `${esc(lastOwner.name)} an`}.`;
  } else {
    status = `<b>${esc(cur.name)}</b> ist am Zug <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>`;
  }

  // Hand
  const canAct = myTurn && !forced;
  const handHtml = humanP && humanP.hand.length
    ? humanP.hand
        .map((c) => {
          const selected = app.ui.selectedCardId === c.id;
          return `<button class="hand-card ${selected ? 'selected' : ''}" data-action="select-card" data-card="${c.id}" ${canAct ? '' : 'disabled'} aria-label="Handkarte ${esc(c.type)} – antippen zum Legen">
            ${cardSVG(c.type)}
          </button>`;
        })
        .join('')
    : `<div class="hand-empty">Keine Handkarten.</div>`;

  // Action bar
  let actionHtml = '';
  if (st.phase === 'playing') {
    if (myTurn) {
      if (lastEntry) {
        const target = lastOwner.isHuman ? 'die Ansage' : `<b>${esc(lastOwner.name)}</b>`;
        actionHtml = `<button class="btn btn-danger btn-xl challenge-btn ${forced ? 'pulse' : ''}" data-action="challenge">
          ${icon('bolt')}<span class="challenge-main">Zweifeln!</span>
          <span class="challenge-sub">an ${target} · „${esc(lastEntry.claim)}“</span>
        </button>`;
        if (!forced) actionHtml += '<p class="action-hint">… oder tippe eine Handkarte an, um selbst zu legen.</p>';
      } else {
        actionHtml = `<p class="action-hint big">Tippe eine Handkarte an und wähle deine Ansage.</p>`;
      }
    } else {
      actionHtml = `<div class="action-waiting"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span> ${esc(cur.name)} überlegt …</div>`;
    }
  } else if (st.phase === 'reveal') {
    actionHtml = `<div class="action-waiting">Karte wird aufgedeckt …</div>`;
  }

  const humanG = humanP ? goldClass(app, humanP) : '';

  return `<div class="screen game">
    <header class="game-header">
      <div class="brand">${icon('crown')}<span>Kronenklau</span></div>
      <div class="header-info">
        <span class="chip-small">Runde ${st.round}</span>
        <span class="chip-small">${st.deck.length} im Stapel</span>
      </div>
      <div class="header-actions">
        <button class="icon-btn" data-action="open-log" aria-label="Spielverlauf">${icon('scroll')}</button>
        <button class="icon-btn" data-action="open-menu" aria-label="Menü">${icon('menu')}</button>
      </div>
    </header>

    <section class="opponents" data-count="${others.length}" aria-label="Gegner">
      ${oppHtml}
    </section>

    <section class="table-area">
      <div class="table-meta">
        <span class="pile-pill">${icon('cards')} Stapel <b>${st.deck.length}</b></span>
        <span class="table-count">${st.center.length} / ${MAX_CENTER} in der Mitte</span>
        <span class="pile-pill">Ablage <b>${st.discard.length}</b></span>
      </div>
      <div class="table-felt ${forced ? 'is-forced' : ''}">
        <div class="felt-watermark" aria-hidden="true">${icon('crown')}</div>
        ${centerArea(st, human)}
        ${pips(st)}
      </div>
      <div class="status-bar ${forced && myTurn ? 'is-warn' : ''}" aria-live="polite">${status}</div>
    </section>

    <section class="me-panel ${myTurn ? 'my-turn' : ''}" aria-label="Dein Bereich">
      <div class="me-head">
        <div class="me-id">
          <span class="avatar me">${esc((humanP ? humanP.name[0] : '?') || '?')}</span>
          <div class="me-id-text">
            <div class="me-name">${esc(humanP ? humanP.name : 'Du')} <span class="you-tag">Du</span></div>
            <div class="me-sub">${openCrowns(humanP ? humanP.crowns : 0)}<span>${icon('crown')} ${humanP ? humanP.crowns : 0} offen · zählt ${(humanP ? humanP.crowns : 0) * CROWN_VALUE} Gold</span></div>
          </div>
        </div>
        <div class="me-gold ${humanG}">${icon('coin')}<b>${humanP ? humanP.gold : 0}</b><small>Gold</small></div>
      </div>
      <div class="hand ${myTurn && !forced ? 'can-act' : ''}">${handHtml}</div>
    </section>

    <div class="action-bar">${actionHtml}</div>
  </div>`;
}
