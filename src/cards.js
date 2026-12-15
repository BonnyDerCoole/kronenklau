// Kronenklau – card artwork as inline SVG (vector, sharp on every screen)
// and small UI icons. No external images needed, works offline.

export const CARD_INFO = {
  Dieb: {
    name: 'Dieb',
    title: 'DIEB',
    short: 'Zweifler zahlt 1 Gold extra',
    effectLines: ['Der Zweifler zahlt', '1 Gold extra.'],
    aria: 'Der Zweifler zahlt 1 Gold extra.',
  },
  Wächter: {
    name: 'Wächter',
    title: 'WÄCHTER',
    short: 'Zweifler zahlt 3 Gold statt 2',
    effectLines: ['Der Zweifler zahlt', '3 Gold statt 2.'],
    aria: 'Der Zweifler zahlt 3 Gold statt 2.',
  },
  Händler: {
    name: 'Händler',
    title: 'HÄNDLER',
    short: 'Du nimmst 1 Gold von der Bank',
    effectLines: ['Du nimmst 1 Gold', 'von der Bank.'],
    aria: 'Du nimmst 1 Gold von der Bank.',
  },
  Krone: {
    name: 'Krone',
    title: 'KRONE',
    short: '2 Gold von der Bank, zählt 3 Gold',
    effectLines: ['Du nimmst 2 Gold', 'von der Bank.', 'Zählt 3 Gold.'],
    aria: 'Du nimmst 2 Gold von der Bank und legst die Krone offen ab. Sie zählt 3 Gold.',
  },
};

const SERIF = "Georgia, 'Palatino Linotype', 'Book Antiqua', 'Times New Roman', serif";
const SANS = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

let uid = 0;
function nextId() {
  uid += 1;
  return 'k' + uid;
}

// ---------------------------------------------------------------------------
// Shared building blocks
// ---------------------------------------------------------------------------

function defs(id) {
  return `<defs>
    <linearGradient id="bg-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0e3f48"/>
      <stop offset="0.5" stop-color="#082c34"/>
      <stop offset="1" stop-color="#041a20"/>
    </linearGradient>
    <linearGradient id="panel-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#12525d"/>
      <stop offset="1" stop-color="#072b33"/>
    </linearGradient>
    <linearGradient id="gold-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f8dd8a"/>
      <stop offset="0.5" stop-color="#e2b04a"/>
      <stop offset="1" stop-color="#a8742a"/>
    </linearGradient>
    <linearGradient id="goldL-${id}" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#fdeeb9"/>
      <stop offset="0.55" stop-color="#eac05e"/>
      <stop offset="1" stop-color="#c08d33"/>
    </linearGradient>
    <linearGradient id="wood-${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8a5c30"/>
      <stop offset="1" stop-color="#55351a"/>
    </linearGradient>
    <linearGradient id="blade-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbf5dd"/>
      <stop offset="1" stop-color="#b3a06a"/>
    </linearGradient>
    <clipPath id="clip-${id}">
      <rect x="38" y="128" width="424" height="340" rx="8"/>
    </clipPath>
  </defs>`;
}

function rays(opacity) {
  return `<g fill="#ffe9a8" opacity="${opacity}">
    <polygon points="240,128 160,468 262,468"/>
    <polygon points="262,128 316,468 432,468"/>
    <polygon points="250,128 200,468 336,468"/>
  </g>`;
}

function spark(x, y, r, fill, opacity = 1) {
  const m = r * 0.26;
  return `<path d="M${x},${y - r} L${x + m},${y - m} L${x + r},${y} L${x + m},${y + m} L${x},${y + r} L${x - m},${y + m} L${x - r},${y} L${x - m},${y - m} Z" fill="${fill}" opacity="${opacity}"/>`;
}

function coin(x, y, r, id) {
  const sw = Math.max(1.6, r * 0.12);
  return `<g>
    <circle cx="${x}" cy="${y}" r="${r}" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="${sw}"/>
    <circle cx="${x}" cy="${y}" r="${r * 0.74}" fill="none" stroke="#a97b2e" stroke-width="${sw * 0.8}" opacity="0.85"/>
    ${spark(x, y, r * 0.42, '#8f6423', 0.85)}
    <path d="M${x - r * 0.62},${y - r * 0.3} A${r * 0.7},${r * 0.7} 0 0 1 ${x - r * 0.1},${y - r * 0.7}" fill="none" stroke="#fff3cf" stroke-width="${sw}" stroke-linecap="round" opacity="0.7"/>
  </g>`;
}

// Crown drawn around center (250, 290) in a 260 x 170 box.
function crownArt(id, cx, cy, scale) {
  return `<g transform="translate(${cx} ${cy}) scale(${scale}) translate(-250 -290)">
    <path d="M152,332 C146,298 132,262 128,240 C148,250 168,272 180,300 Z" fill="url(#gold-${id})"/>
    <circle cx="128" cy="236" r="12" fill="url(#goldL-${id})"/>
    <path d="M176,332 C174,290 188,260 202,236 C212,262 218,296 214,332 Z" fill="url(#goldL-${id})"/>
    <circle cx="202" cy="230" r="13" fill="url(#goldL-${id})"/>
    <path d="M224,332 C224,286 234,252 250,222 C266,252 276,286 276,332 Z" fill="url(#gold-${id})"/>
    <circle cx="250" cy="214" r="15" fill="url(#goldL-${id})"/>
    <circle cx="234" cy="240" r="8" fill="url(#gold-${id})"/>
    <circle cx="266" cy="240" r="8" fill="url(#gold-${id})"/>
    <path d="M286,332 C282,296 288,262 298,236 C312,260 326,290 324,332 Z" fill="url(#goldL-${id})"/>
    <circle cx="298" cy="230" r="13" fill="url(#goldL-${id})"/>
    <path d="M320,300 C332,272 352,250 372,240 C368,262 354,298 348,332 Z" fill="url(#gold-${id})"/>
    <circle cx="372" cy="236" r="12" fill="url(#goldL-${id})"/>
    <rect x="150" y="316" width="200" height="46" rx="14" fill="url(#gold-${id})" stroke="#8a5f22" stroke-width="3"/>
    <rect x="158" y="320" width="184" height="12" rx="6" fill="#fdeeb9" opacity="0.55"/>
    <ellipse cx="250" cy="361" rx="94" ry="13" fill="#95661f"/>
    <ellipse cx="250" cy="356" rx="94" ry="12" fill="url(#gold-${id})"/>
    <circle cx="178" cy="344" r="8" fill="#fdeeb9" stroke="#8a5f22" stroke-width="2.5"/>
    <circle cx="214" cy="347" r="8" fill="#fdeeb9" stroke="#8a5f22" stroke-width="2.5"/>
    <circle cx="250" cy="349" r="9" fill="#fff3cf" stroke="#8a5f22" stroke-width="2.5"/>
    <circle cx="286" cy="347" r="8" fill="#fdeeb9" stroke="#8a5f22" stroke-width="2.5"/>
    <circle cx="322" cy="344" r="8" fill="#fdeeb9" stroke="#8a5f22" stroke-width="2.5"/>
  </g>`;
}

// ---------------------------------------------------------------------------
// Illustrations (all drawn inside the 424 x 340 window at x 38..462, y 128..468)
// ---------------------------------------------------------------------------

function artDieb(id) {
  return `
    <rect x="38" y="128" width="424" height="340" fill="url(#panel-${id})"/>
    ${rays(0.055)}
    <circle cx="378" cy="194" r="52" fill="#f3d27a" opacity="0.14"/>
    <circle cx="378" cy="194" r="34" fill="#f3d27a" opacity="0.22"/>
    <path d="M38,424 L104,396 L150,424 L206,388 L262,420 L318,392 L380,416 L424,396 L462,412 L462,468 L38,468 Z" fill="#051b21" opacity="0.92"/>
    <!-- cloak -->
    <path d="M120,468 L146,330 C154,252 188,198 250,186 C312,198 346,252 354,330 L380,468 Z" fill="#0a232b" stroke="#16414b" stroke-width="3"/>
    <path d="M146,330 C154,252 188,198 250,186" fill="none" stroke="#b8893c" stroke-width="4" opacity="0.55" stroke-linecap="round"/>
    <ellipse cx="250" cy="276" rx="42" ry="50" fill="#031217"/>
    <path d="M220,296 Q250,326 280,296 L273,318 Q250,338 227,318 Z" fill="#8f6a30"/>
    <ellipse cx="234" cy="272" rx="10" ry="4" fill="#f8dd8a" transform="rotate(14 234 272)"/>
    <ellipse cx="266" cy="272" rx="10" ry="4" fill="#f8dd8a" transform="rotate(-14 266 272)"/>
    <path d="M192,246 C214,232 286,232 308,246 L322,300 C290,268 210,268 178,300 Z" fill="#0f333d" opacity="0.92"/>
    <!-- left arm and pouch -->
    <path d="M172,312 C130,346 128,384 156,400" fill="none" stroke="#0a232b" stroke-width="34" stroke-linecap="round"/>
    <path d="M128,404 Q116,372 148,364 L178,364 Q210,372 198,404 Q196,442 163,444 Q130,442 128,404 Z" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="3"/>
    <path d="M146,366 L163,350 L180,366" fill="none" stroke="#7c5520" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="150" cy="372" r="10" fill="url(#goldL-${id})" stroke="#7c5520" stroke-width="2"/>
    <circle cx="176" cy="372" r="10" fill="url(#goldL-${id})" stroke="#7c5520" stroke-width="2"/>
    ${spark(163, 414, 13, '#8f6423', 0.9)}
    <!-- right arm and dagger -->
    <path d="M330,312 C372,340 388,372 372,396" fill="none" stroke="#0a232b" stroke-width="34" stroke-linecap="round"/>
    <path d="M352,352 L412,288 L424,300 L364,364 Z" fill="url(#blade-${id})" stroke="#7d6b3a" stroke-width="2"/>
    <path d="M357,352 L412,294 L418,300 L363,358 Z" fill="#fff7dd" opacity="0.55"/>
    <line x1="340" y1="346" x2="378" y2="384" stroke="#e2b04a" stroke-width="9" stroke-linecap="round"/>
    <line x1="326" y1="360" x2="348" y2="382" stroke="#7c5520" stroke-width="10" stroke-linecap="round"/>
    <circle cx="323" cy="363" r="8" fill="url(#goldL-${id})" stroke="#7c5520" stroke-width="2"/>
    <circle cx="347" cy="366" r="15" fill="#0c2830"/>
    ${coin(408, 414, 15, id)}
    ${coin(430, 380, 11, id)}
    ${spark(116, 190, 10, '#f3d27a', 0.7)}
    ${spark(420, 226, 7, '#f3d27a', 0.6)}
  `;
}

function artWaechter(id) {
  return `
    <rect x="38" y="128" width="424" height="340" fill="url(#panel-${id})"/>
    ${rays(0.04)}
    <!-- stone pillars -->
    <rect x="92" y="204" width="62" height="264" fill="#6f797b"/>
    <rect x="92" y="204" width="12" height="264" fill="#8e999a" opacity="0.8"/>
    <rect x="84" y="192" width="78" height="18" rx="3" fill="#8e999a"/>
    <rect x="92" y="252" width="62" height="5" fill="#4b5557" opacity="0.7"/>
    <rect x="92" y="310" width="62" height="5" fill="#4b5557" opacity="0.7"/>
    <rect x="92" y="368" width="62" height="5" fill="#4b5557" opacity="0.7"/>
    <rect x="92" y="426" width="62" height="5" fill="#4b5557" opacity="0.7"/>
    <rect x="346" y="204" width="62" height="264" fill="#606a6c"/>
    <rect x="346" y="204" width="12" height="264" fill="#7f8a8c" opacity="0.8"/>
    <rect x="338" y="192" width="78" height="18" rx="3" fill="#8e999a"/>
    <rect x="346" y="252" width="62" height="5" fill="#414b4d" opacity="0.7"/>
    <rect x="346" y="310" width="62" height="5" fill="#414b4d" opacity="0.7"/>
    <rect x="346" y="368" width="62" height="5" fill="#414b4d" opacity="0.7"/>
    <rect x="346" y="426" width="62" height="5" fill="#414b4d" opacity="0.7"/>
    <!-- gate -->
    <path d="M154,468 L154,272 A96,96 0 0 1 346,272 L346,468 Z" fill="url(#wood-${id})"/>
    <g stroke="#3f2914" stroke-width="4" opacity="0.75">
      <line x1="186" y1="212" x2="186" y2="468"/>
      <line x1="218" y1="190" x2="218" y2="468"/>
      <line x1="250" y1="182" x2="250" y2="468"/>
      <line x1="282" y1="190" x2="282" y2="468"/>
      <line x1="314" y1="212" x2="314" y2="468"/>
    </g>
    <path d="M154,468 L154,272 A96,96 0 0 1 346,272 L346,468" fill="none" stroke="#3a2612" stroke-width="9"/>
    <path d="M158,468 L158,272 A92,92 0 0 1 342,272 L342,468" fill="none" stroke="#d9a94a" stroke-width="3" opacity="0.85"/>
    <rect x="38" y="460" width="424" height="8" fill="#04171c" opacity="0.55"/>
    <!-- spear -->
    <line x1="130" y1="158" x2="130" y2="466" stroke="#7a5320" stroke-width="7" stroke-linecap="round"/>
    <path d="M130,132 L146,170 L130,162 L114,170 Z" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="2"/>
    <!-- knight -->
    <path d="M218,376 L244,376 L240,452 L208,452 Z" fill="#b8892f"/>
    <path d="M256,376 L282,376 L292,452 L260,452 Z" fill="#a87a2a"/>
    <rect x="204" y="446" width="40" height="20" rx="8" fill="#5d3f1d"/>
    <rect x="256" y="446" width="40" height="20" rx="8" fill="#5d3f1d"/>
    <circle cx="228" cy="400" r="15" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="3"/>
    <circle cx="272" cy="400" r="15" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="3"/>
    <path d="M204,332 L296,332 L310,388 L190,388 Z" fill="#c9983a" stroke="#7c5520" stroke-width="3"/>
    <line x1="250" y1="334" x2="250" y2="388" stroke="#7c5520" stroke-width="3"/>
    <path d="M194,262 Q250,242 306,262 L302,328 Q250,344 198,328 Z" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="4"/>
    <line x1="250" y1="258" x2="250" y2="336" stroke="#7c5520" stroke-width="3" opacity="0.65"/>
    <ellipse cx="222" cy="282" rx="18" ry="10" fill="#fff2c4" opacity="0.35"/>
    <rect x="200" y="322" width="100" height="16" rx="4" fill="#6a4420"/>
    <rect x="240" y="318" width="20" height="24" rx="4" fill="url(#goldL-${id})" stroke="#7c5520" stroke-width="2"/>
    <ellipse cx="194" cy="272" rx="28" ry="22" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="4"/>
    <ellipse cx="306" cy="272" rx="28" ry="22" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="4"/>
    <rect x="232" y="238" width="36" height="20" rx="8" fill="#c9983a"/>
    <path d="M212,242 L212,208 C212,166 288,166 288,208 L288,242 Z" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="4"/>
    <path d="M220,206 L280,206 L272,228 L228,228 Z" fill="#12262b"/>
    <line x1="232" y1="214" x2="268" y2="214" stroke="#f3d27a" stroke-width="3" opacity="0.85"/>
    <line x1="250" y1="172" x2="250" y2="206" stroke="#7c5520" stroke-width="3" opacity="0.6"/>
    <path d="M196,282 L160,300 L134,296" fill="none" stroke="#c9983a" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="132" cy="298" r="14" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="3"/>
    <!-- shield -->
    <circle cx="350" cy="352" r="66" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="5"/>
    <circle cx="350" cy="352" r="50" fill="none" stroke="#9a6c2a" stroke-width="5" opacity="0.8"/>
    <g stroke="#9a6c2a" stroke-width="4" opacity="0.6">
      <line x1="350" y1="302" x2="350" y2="402"/>
      <line x1="300" y1="352" x2="400" y2="352"/>
      <line x1="315" y1="317" x2="385" y2="387"/>
      <line x1="385" y1="317" x2="315" y2="387"/>
    </g>
    <circle cx="350" cy="352" r="18" fill="url(#goldL-${id})" stroke="#7c5520" stroke-width="4"/>
    <path d="M300,326 A62,62 0 0 1 336,292" fill="none" stroke="#fff2c4" stroke-width="4" opacity="0.55" stroke-linecap="round"/>
    ${spark(78, 230, 8, '#f3d27a', 0.6)}
    ${spark(428, 224, 7, '#f3d27a', 0.55)}
  `;
}

function artHaendler(id) {
  return `
    <rect x="38" y="128" width="424" height="340" fill="url(#panel-${id})"/>
    ${rays(0.045)}
    <!-- coat -->
    <path d="M116,468 C124,392 168,336 250,326 C332,336 376,392 384,468 Z" fill="#091e25"/>
    <path d="M116,468 C124,392 168,336 250,326" fill="none" stroke="#c9983a" stroke-width="5" opacity="0.7"/>
    <!-- shirt and vest -->
    <path d="M224,330 L250,396 L276,330 Z" fill="#e9dcc0"/>
    <path d="M214,334 L250,400 L250,468 L192,468 Z" fill="#7a5a2c"/>
    <path d="M286,334 L250,400 L250,468 L308,468 Z" fill="#6a4e26"/>
    <line x1="224" y1="332" x2="250" y2="398" stroke="#e2b04a" stroke-width="5"/>
    <line x1="276" y1="332" x2="250" y2="398" stroke="#e2b04a" stroke-width="5"/>
    <circle cx="250" cy="408" r="5" fill="#0a1e25"/>
    <circle cx="250" cy="432" r="5" fill="#0a1e25"/>
    <circle cx="250" cy="456" r="5" fill="#0a1e25"/>
    <!-- head under the hat -->
    <ellipse cx="250" cy="268" rx="42" ry="46" fill="#07161c"/>
    <path d="M214,252 Q200,288 224,316 Q224,292 240,270 Z" fill="#d9a441"/>
    <!-- hat -->
    <ellipse cx="250" cy="232" rx="122" ry="26" fill="#0b1f26"/>
    <path d="M192,238 L186,160 Q218,142 250,142 Q282,142 314,160 L308,238 Z" fill="#11282f"/>
    <path d="M194,216 L306,216 L308,236 L192,236 Z" fill="#b8892f"/>
    <path d="M190,158 L236,150 L232,216 L194,216 Z" fill="#d9a94a" opacity="0.85"/>
    <!-- left arm and treasure chest -->
    <path d="M176,330 C140,356 128,390 140,418" fill="none" stroke="#091e25" stroke-width="34" stroke-linecap="round"/>
    <ellipse cx="142" cy="466" rx="52" ry="8" fill="#031217" opacity="0.6"/>
    <rect x="94" y="410" width="96" height="56" rx="6" fill="#8a5c30" stroke="#452a14" stroke-width="3"/>
    <path d="M90,412 Q90,378 142,378 Q194,378 194,412 Z" fill="#a26c38" stroke="#452a14" stroke-width="3"/>
    <rect x="108" y="384" width="9" height="82" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="1.5"/>
    <rect x="167" y="384" width="9" height="82" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="1.5"/>
    <rect x="133" y="404" width="18" height="20" rx="3" fill="url(#goldL-${id})" stroke="#7c5520" stroke-width="2"/>
    <!-- right arm and scales -->
    <path d="M324,330 C360,352 376,384 368,414" fill="none" stroke="#091e25" stroke-width="34" stroke-linecap="round"/>
    <line x1="384" y1="330" x2="384" y2="426" stroke="url(#gold-${id})" stroke-width="6" stroke-linecap="round"/>
    <path d="M384,330 L344,342" stroke="#e2b04a" stroke-width="5" stroke-linecap="round"/>
    <path d="M384,330 L424,338" stroke="#e2b04a" stroke-width="5" stroke-linecap="round"/>
    <g stroke="#c9983a" stroke-width="2.5">
      <line x1="346" y1="343" x2="330" y2="392"/>
      <line x1="346" y1="343" x2="362" y2="392"/>
      <line x1="424" y1="338" x2="410" y2="388"/>
      <line x1="424" y1="338" x2="442" y2="388"/>
    </g>
    <path d="M320,392 L372,392 Q360,412 346,412 Q332,412 320,392 Z" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="2"/>
    <path d="M400,388 L452,388 Q440,408 426,408 Q412,408 400,388 Z" fill="url(#gold-${id})" stroke="#7c5520" stroke-width="2"/>
    <ellipse cx="384" cy="430" rx="18" ry="6" fill="#b8892f"/>
    <circle cx="372" cy="408" r="14" fill="#0c2229"/>
    <!-- coins -->
    ${coin(196, 342, 26, id)}
    ${coin(296, 300, 20, id)}
    ${coin(318, 356, 22, id)}
    ${coin(150, 332, 14, id)}
    ${spark(432, 208, 8, '#f3d27a', 0.6)}
  `;
}

function artKrone(id) {
  return `
    <rect x="38" y="128" width="424" height="340" fill="url(#panel-${id})"/>
    <g fill="#ffe9a8">
      <polygon points="236,128 150,468 250,468" opacity="0.1"/>
      <polygon points="262,128 330,468 430,468" opacity="0.09"/>
      <polygon points="250,128 210,468 340,468" opacity="0.1"/>
      <polygon points="244,128 96,468 190,468" opacity="0.06"/>
      <polygon points="256,128 400,468 470,468" opacity="0.06"/>
    </g>
    <!-- pedestal -->
    <ellipse cx="250" cy="450" rx="164" ry="20" fill="#3e4749" opacity="0.7"/>
    <path d="M106,394 L106,436 A144,22 0 0 0 394,436 L394,394 Z" fill="#7c8688"/>
    <ellipse cx="250" cy="394" rx="144" ry="24" fill="#f1cd76"/>
    <ellipse cx="250" cy="394" rx="144" ry="24" fill="none" stroke="#c9983a" stroke-width="3"/>
    <path d="M150,414 l16,10 l-10,10 l14,8" fill="none" stroke="#5a6466" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M330,408 l-14,12 l10,8 l-12,10" fill="none" stroke="#5a6466" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M240,430 l10,8 l12,-4" fill="none" stroke="#5a6466" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="250" cy="394" rx="86" ry="13" fill="#3a2f12" opacity="0.35"/>
    ${crownArt(id, 250, 300, 0.98)}
    ${spark(128, 210, 12, '#fbe8a8', 0.85)}
    ${spark(374, 246, 10, '#fbe8a8', 0.75)}
    ${spark(398, 196, 6, '#fbe8a8', 0.6)}
    ${spark(110, 292, 6, '#fbe8a8', 0.55)}
  `;
}

const ART = { Dieb: artDieb, Wächter: artWaechter, Händler: artHaendler, Krone: artKrone };

// ---------------------------------------------------------------------------
// Card templates
// ---------------------------------------------------------------------------

function frame(id) {
  return `<rect x="6" y="6" width="488" height="688" rx="30" fill="url(#bg-${id})" stroke="#d9a94a" stroke-width="5"/>
    <rect x="20" y="20" width="460" height="660" rx="22" fill="none" stroke="#e7bc5c" stroke-width="2" opacity="0.75"/>
    <line x1="8" y1="112" x2="492" y2="112" stroke="#e0b257" stroke-width="3"/>
    <line x1="20" y1="120" x2="480" y2="120" stroke="#e0b257" stroke-width="1.5" opacity="0.7"/>
    <line x1="8" y1="477" x2="492" y2="477" stroke="#e0b257" stroke-width="3"/>
    <line x1="20" y1="485" x2="480" y2="485" stroke="#e0b257" stroke-width="1.5" opacity="0.7"/>`;
}

function frontTexts(info) {
  const n = info.effectLines.length;
  const startY = n === 1 ? 578 : n === 2 ? 562 : 548;
  const lines = info.effectLines
    .map((line, i) => `<text x="250" y="${startY + i * 38}" text-anchor="middle" font-family="${SERIF}" font-size="29" fill="#f4e8cd">${line}</text>`)
    .join('');
  return `<text x="250" y="86" text-anchor="middle" font-family="${SERIF}" font-size="54" font-weight="bold" letter-spacing="2" fill="#f3dfb0">${info.title}</text>
    <text x="250" y="520" text-anchor="middle" font-family="${SANS}" font-size="20" font-weight="bold" letter-spacing="3.5" fill="#e0b257">EFFEKT</text>
    ${lines}
    <text x="250" y="668" text-anchor="middle" font-family="${SANS}" font-size="15" letter-spacing="2.5" fill="#86a9ab">KRONENKLAU</text>`;
}

export function cardSVG(type, extraClass = '') {
  const info = CARD_INFO[type];
  if (!info) return cardBackSVG(extraClass);
  const id = nextId();
  return `<svg class="card-svg ${extraClass}" viewBox="0 0 500 700" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${info.name}: ${info.aria}">${defs(id)}${frame(id)}<g clip-path="url(#clip-${id})">${ART[type](id)}</g><rect x="38" y="128" width="424" height="340" rx="8" fill="none" stroke="#c9973f" stroke-width="2.5" opacity="0.85"/>${frontTexts(info)}</svg>`;
}

export function cardBackSVG(extraClass = '') {
  const id = nextId();
  return `<svg class="card-svg card-back ${extraClass}" viewBox="0 0 500 700" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kartenrückseite Kronenklau">
    <defs>
      <linearGradient id="bg-${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0c363f"/>
        <stop offset="1" stop-color="#03151a"/>
      </linearGradient>
      <linearGradient id="gold-${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#8a7440"/>
        <stop offset="0.5" stop-color="#6f5a2e"/>
        <stop offset="1" stop-color="#4c3c1e"/>
      </linearGradient>
      <linearGradient id="goldL-${id}" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0" stop-color="#93804a"/>
        <stop offset="1" stop-color="#6a562c"/>
      </linearGradient>
    </defs>
    <rect x="6" y="6" width="488" height="688" rx="30" fill="url(#bg-${id})" stroke="#d9a94a" stroke-width="5"/>
    <rect x="20" y="20" width="460" height="660" rx="22" fill="none" stroke="#e7bc5c" stroke-width="2" opacity="0.75"/>
    <g fill="#ffe9a8" opacity="0.07">
      <polygon points="250,250 130,560 250,560"/>
      <polygon points="250,250 290,560 400,560"/>
      <polygon points="240,250 180,560 300,560"/>
      <polygon points="262,250 330,560 430,560"/>
    </g>
    <text x="250" y="146" text-anchor="middle" font-family="${SERIF}" font-size="52" font-weight="bold" letter-spacing="2" fill="#f0c86a">KRONENKLAU</text>
    <text x="250" y="190" text-anchor="middle" font-family="${SERIF}" font-size="25" fill="#d8b46a">Ein Spiel um Gold und Lügen</text>
    <ellipse cx="250" cy="470" rx="120" ry="16" fill="#000" opacity="0.35"/>
    ${crownArt(id, 250, 372, 1.02)}
    <text x="250" y="612" text-anchor="middle" font-family="${SANS}" font-size="22" letter-spacing="1.5" fill="#dcb45f">2–5 Spieler · 20 Minuten</text>
    <text x="250" y="652" text-anchor="middle" font-family="${SERIF}" font-size="17" font-style="italic" fill="#86a9ab">Gold, Krone, Lüge.</text>
  </svg>`;
}

// ---------------------------------------------------------------------------
// Small UI icons (stroke-based, inherit currentColor)
// ---------------------------------------------------------------------------

const ICON_PATHS = {
  crown:
    '<path d="M3 18.5h18l1.4-10.5-5.2 3.6L12 4.5l-5.2 7.1L1.6 8z" fill="currentColor" stroke="none"/><rect x="4" y="19.5" width="16" height="2" rx="1" fill="currentColor" stroke="none"/>',
  coin:
    '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l3.2 4.5-3.2 4.5L8.8 12z" fill="currentColor" stroke="none" opacity=".85"/>',
  dieb:
    '<path d="M20 4l-9 9"/><path d="M20 4c-1.2 2.4-2 4-3.6 5.4"/><path d="M8 16l-4 4"/><path d="M5.5 12.5l6 6"/><path d="M11 13l-2-2"/>',
  waechter:
    '<path d="M12 3l7 2.5V11c0 4.3-2.8 7.1-7 9-4.2-1.9-7-4.7-7-9V5.5z"/><path d="M12 7.5v7"/>',
  haendler:
    '<path d="M9 4h6l-1.4 3h-3.2z"/><path d="M8 8.5h8c2.8 2.8 3.7 5.8 2.8 8.6-.8 2.6-3.7 3.9-6.8 3.9s-6-1.3-6.8-3.9C4.3 14.3 5.2 11.3 8 8.5z"/><path d="M12 11.5v6"/>',
  cards:
    '<rect x="8" y="5" width="11" height="15" rx="2"/><path d="M5 8v9.5A1.5 1.5 0 0 0 6.5 19H15"/>',
  scroll:
    '<path d="M6 4h12v16H6z"/><path d="M9 8.5h6M9 12h6M9 15.5h4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  soundOn: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  soundOff: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 1 1 3.7 2.3c-.9.5-1.2 1-1.2 2"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
  shuffle: '<path d="M4 7h3.5c4 0 5 10 9 10H20"/><path d="M4 17h3.5c1.4 0 2.4-1.2 3.3-2.8M13.2 9.8C14.1 8.2 15.1 7 16.5 7H20"/><path d="M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5.5H5a3 3 0 0 0 3 4M16 5.5h3a3 3 0 0 1-3 4"/><path d="M12 13v3.5M8.5 20h7M10 16.5h4V20h-4z"/>',
  bolt: '<path d="M13 3L5 13.5h5.5L10 21l8-10.5h-5.5z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  install: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>',
};

export function icon(name, className = '') {
  const body = ICON_PATHS[name] || '';
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export const CLAIM_ICON = { Dieb: 'dieb', Wächter: 'waechter', Händler: 'haendler', Krone: 'crown' };
