# CLAUDE.md – Arbeitsanweisungen für Claude in diesem Projekt

## Worum es geht
**Grishas Wald** (früher „Dornenpfad“) ist ein Roguelike-Deckbuilder fürs Handy (Hochformat) im Pixel-Look (feiner „32-Bit“-Stil, doppelte Auflösung), düstere Waldstimmung.
Hobbyprojekt, nicht kommerziell. Wird als PWA über GitHub Pages geteilt und muss **offline** laufen.
Spieldesign, Regeln und Zahlen stehen in `DESIGN.md` – vor Änderungen an Spielmechanik dort nachlesen und es mitpflegen.

## Zusammenarbeit
- Der Besitzer liefert Ideen, Claude programmiert. Er ist Lehrer, kein Profi-Entwickler: Erklärungen kurz und ohne Fachchinesisch.
- Vor größeren Mechanik-Änderungen offene Fragen gesammelt stellen, statt zu raten.
- Alle Texte im Spiel auf **Deutsch**, kurz und verständlich (Zielgruppe: Freunde und Familie, auch Gelegenheitsspieler).
- Pro Sitzung möglichst **ein** Feature; am Ende `CHANGELOG.md` ergänzen.

## Technik – feste Regeln
- **Kein Build-Schritt, keine Frameworks, keine npm-Pakete.** Reines HTML/CSS/JavaScript, klassische `<script>`-Dateien.
  Top-Level-`const`/`let`/`function` sind dateiübergreifend global. Ladereihenfolge steht in `index.html`.
- Keine Netzwerkzugriffe im Spiel (offline!). Einzige Ausnahme: die Google-Schrift, die der Service Worker zwischenspeichert.
- Keine `alert/confirm/prompt` – eigene Dialoge benutzen (`confirmBox`, `overlay`, `toast`).
- Spielstand nur über `js/game/save.js`. Ändert sich die Struktur von `run`: `SAVE_VERSION` erhöhen und `migrate()` ergänzen.
- **IDs von Karten, Relikten, Gegnern, Klassen nie umbenennen** (Spielstände hängen daran). Neue IDs: Kleinbuchstaben ohne Umlaute.

## Bei JEDER Veröffentlichung
1. `GAME_VERSION` in `js/version.js` erhöhen (sonst bekommen installierte Handys das Update nicht).
   **Vor dem Merge prüfen**, ob `GAME_VERSION` gegenüber `main` wirklich erhöht ist (`git diff origin/main -- js/version.js`).
2. Neue Dateien in `sw.js` → `FILES` und in `index.html` eintragen. Neue Bilder in `img/`: `python3 tools/images.py` ausführen.
3. `python3 tools/check_files.py` ausführen – muss „Alles in Ordnung.“ melden.
4. `python3 tools/balance_bot.py 3` – darf keine Fehler melden. Ergebnis (erreichte Stationen) im CHANGELOG notieren.
5. `CHANGELOG.md` ergänzen.

## Ordnerstruktur
```
index.html            Gerüst, lädt alle Skripte
sw.js                 Service Worker (Offline-Speicher)
manifest.webmanifest  App-Name, Symbol, Farben
css/style.css         Gesamtes Aussehen (16-Bit-UI am Dateiende)
js/version.js         Spielversion
js/core/util.js       Helfer + globaler Zustand (run, C, UID, COLORS)
js/gfx/sprites.js     Sprite-Engine + alle Figuren/Symbole + Laden eigener PNGs
js/gfx/background.js  Waldhintergrund
js/data/images.js     Liste eigener PNGs (automatisch von tools/images.py)
js/data/effects.js    Effekt-Bausteine für Karten
js/data/cards.js      Alle Karten + Schmiede-Modifikatoren
js/data/heroes.js     Klassen (Startdeck, Farben, Start-Skill)
js/data/relics.js     Relikte mit Hooks
js/data/enemies.js    Gegner, Elites, Bosse
js/game/cards.js      Karten-Logik (Werte, Texte, Karten-Element)
js/game/save.js       Speichern/Laden
js/game/map.js        Pfad-Generator, neuer Lauf
js/game/combat.js     Kampfregeln (Zahlen als Konstanten oben)
js/ui/common.js       Kopfleiste, Hinweise, Deck, Regeln
js/ui/combat-view.js  Kampfbildschirm, Tippen/Ziehen
js/ui/screens.js      Titel, Klassenwahl, Pfad, Stationen, Belohnungen
js/main.js            Start + Service-Worker-Registrierung
img/                  Eigene PNGs (Anleitung: img/LIESMICH.md)
tools/                Prüfskripte + images.py (nicht Teil des Spiels)
```

## Inhalte ergänzen – Kochrezepte
- **Neue Karte:** Eintrag in `js/data/cards.js` mit vorhandenen Effekt-Bausteinen. Texte entstehen automatisch.
- **Neuer Effekt:** Baustein in `js/data/effects.js` (scale, run, txt, short, ggf. dmg).
- **Neue Klasse:** Eintrag in `js/data/heroes.js` (zwei Farben, Startdeck, Skill mit Hook). Ggf. Sprite in `sprites.js`.
  Belohnungen und Quellen richten sich automatisch nach den Farben der Klasse.
- **Neues Relikt:** Eintrag in `js/data/relics.js` mit passendem Hook. Neue Hook-Art → Aufruf an passender Stelle in `combat.js`.
- **Neuer Gegner:** Eintrag in `js/data/enemies.js` (+ Sprite). Neue Gegneraktion → `doEnemyEffect` und `intentInfo` in `combat.js`.
- **Neuer Stationstyp:** `STATION_WEIGHTS` in `map.js`, `NODEI` + `enterNode` + eigener Bildschirm in `screens.js`, Symbol in `sprites.js`.
- **Neues Sprite:** in `SPRITES` (Formen + Materialien). Konsistenz: Licht von oben links, Umriss automatisch, 32×32 normale Figuren, 40×40 Elites, 48×48 Bosse, 16×16 Symbole.
  Das sind Grundgrößen: gezeichnet wird in doppelter Auflösung (`SPR_R` in sprites.js, `BG_R` in background.js).
- **Eigene PNG statt gezeichneter Figur / Kartenbild / Hintergrund:** Datei nach `img/LIESMICH.md` ablegen, dann `python3 tools/images.py`
  (`--verkleinern` für zu große Bilder). Neue Gegner/Symbole bekommen trotzdem einen `SPRITES`-Eintrag (Grundgröße + Ersatzgrafik).

## Testen
- Lokal starten: im Projektordner `python3 -m http.server 8000`, dann `http://localhost:8000` öffnen (Service Worker braucht http, nicht file://).
- Handygröße: Browser-Entwicklerwerkzeuge, 390×844.
