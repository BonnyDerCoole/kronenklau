# Kronenklau

Das Bluff-Kartenspiel gegen den Computer – als eigenständige Web-App.
Kein Server, kein Konto, keine Cloud: alles läuft im Browser, der Spielstand liegt lokal auf dem Gerät.

- 1 Mensch gegen 1–4 Computer-Gegner, Schwierigkeit **Leicht / Mittel / Schwer**
- Sechs Charaktere mit eigener Bluff-Tendenz (Lena, Bruno, Greta, Viktor, Mira, Otto)
- Aufdecken mit Animation und Erklärung, Rundenlog, Rangliste, Revanche
- Sound (abschaltbar), Vibration am Handy, Einstellungen, automatisches Speichern
- Offline-fähig und installierbar (PWA)

## Sofort starten

**Am einfachsten:** `dist/index.html` doppelklicken. Das Spiel läuft dann direkt im Browser, ohne Installation und ohne Server.

**Als App / mit Offline-Cache:** Dafür braucht der Browser `http://` oder `https://` (kein `file://`).
Im Projektordner:

```bash
npm install
npm run build
npm run preview
```

Dann `http://localhost:3000` öffnen. Vom Handy im gleichen WLAN: `http://<IP-des-PC>:3000`.

**Entwickeln** (ungebündelt, lädt `src/` direkt):

```bash
npm install
npm run dev
```

**Tests:**

```bash
npm test
```

**Icons neu erzeugen** (nach Änderungen an `public/icons/icon.svg`):

```bash
npm run icons
```

## Aufs Handy bringen (Android)

1. `dist/` auf einen beliebigen statischen Webspace legen (z. B. GitHub Pages, Netlify Drop, eigener Webspace). Es wird kein Servercode gebraucht, nur Dateien.
2. Die Adresse in Chrome öffnen.
3. Menü → **„App installieren“** bzw. **„Zum Startbildschirm hinzufügen“**.

Danach startet Kronenklau im Vollbild und funktioniert auch ohne Internet.
Am Windows-PC geht das genauso in Chrome oder Edge (Installationssymbol in der Adressleiste).

## Regeln in der App

Über **Anleitung** auf dem Startbildschirm oder **Menü → Regeln & Anleitung**.
Dort steht auch, wie die App die Regeln genau auslegt:

- Die letzte Handkarte wird sofort ersetzt (2 Karten). Ist der Nachziehstapel in diesem Moment leer, endet die Partie sofort.
- Ist der Stapel am **Ende** einer Runde leer, wird die Ablage (mit den Karten der Mitte) zu einem neuen Nachziehstapel gemischt.
- Gold darf ins Minus gehen, es gibt keine Obergrenze.
- Eine Krone bleibt nur offen liegen, wenn eine Krone-Ansage angezweifelt wurde und stimmte.
- Bei gleichem Gesamtgold teilen sich die Spieler Rang 1.

## Projektstruktur

```
index.html              Einstieg für die Entwicklung (ES-Module)
style.css               komplettes Design (dunkles Teal/Gold, mobil zuerst)
src/rules.js            Regeln, Spielzustand, Wertung (ohne UI)
src/ai.js               Computer-Gegner: Wahrscheinlichkeiten, Bluff, Zweifeln
src/format.js           deutsche Texte für Log und Aufdecken
src/cards.js            SVG-Karten und Icons
src/views.js            HTML für alle Bildschirme und Overlays
src/main.js             Steuerung: Ablauf, Animationen, Speichern, PWA
src/storage.js          localStorage (Spielstand + Einstellungen)
src/audio.js            WebAudio-Töne und Vibration
tests/                  node --test: Regeln und KI
scripts/build.mjs       baut dist/ (esbuild, Service Worker, Icons)
scripts/serve.mjs       kleiner statischer Server für dev/preview
scripts/make-icons.mjs  erzeugt die PNG-Icons aus dem SVG
public/                 Manifest und Icons
dist/                   fertige App (nach npm run build)
```

Der Spielstand liegt in `localStorage` unter `kronenklau.save.v1`, die Einstellungen unter `kronenklau.settings.v1`.
Zum Zurücksetzen im Browser die Websitedaten löschen.

## Was geprüft ist – und was nicht

Geprüft:

- 42 automatisierte Tests (`npm test`): Karten, Start, Legen, Ziehen, alle vier Rolleneffekte, Lügen, Zweifeln, „Zu hoch“, Rundenwechsel, Krone nur bei Zweifel, Ende, Gleichstand, Kronenwert, Speicherformat, Kartenerhalt über zufällige Partien, KI ohne versteckte Informationen, Zweifelzwang bei 5 Karten, Legalität über ganze Partien, Bluff-Erkennung und Stärkevergleich der Schwierigkeiten.
- Oberfläche in Chromium bei 360×640, 390×844 und 1280×900: komplette Partie bis zum Ende gespielt, Aufdecken, Gold-Anzeige, Log, Menü, Regeln, Einstellungen, Speichern/Fortsetzen (auch mitten im Aufdecken), Revanche, Gleichstand- und Siegbildschirm, Offline-Neuladen über den Service Worker.

Nicht geprüft (bitte am eigenen Gerät testen):

- Installation und Offline-Betrieb auf einem echten Android-Handy oder Windows-PC.
- Hörbare Sounds und Vibration (im Testbrowser nicht wahrnehmbar).
- Start per Doppelklick (`file://`) – technisch so gebaut, aber nicht in dieser Umgebung getestet.
