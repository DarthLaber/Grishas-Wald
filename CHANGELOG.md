# Änderungen

## 0.13.0 – Neue Klasse: Paladin (Testlauf) (19.12.2026)
Der Paladin (Gelb/Blau, 60 LP) ist die zweite spielbare Klasse. Er gewinnt nicht durch rohen Schaden, sondern über **Schuld**.
- **Skill Urteil:** Jede Karte gegen den Gegner (Angriffe und Karten, die ihm einen Status oder Schuld geben) gibt 1 Schuld. Bei 10 Schuld: 15 Schaden am Block vorbei, Schuld fällt auf 0.
- **Neue Regeln:** Gift auf dem Gegner, Verwirrt auf dem Gegner (trifft sich selbst), **Versteinern** (bei 4 Stapeln, Elite/Boss 6, setzt der Gegner einen Zug aus),
  **Gezeiten** (Runde 1 Flut = weißer Vollmond, dann Ebbe = schwarzer Neumond, im Wechsel), **Segen** (Überheilung, höchstens 20), **Läutern** (schlechte Status ganz entfernen).
- **Startdeck (14):** 3 Bernsteinquelle, 3 Nebelquelle, 3 Richtschwert (4 Schaden, 1 Schwäche), 3 Schutzgebet (4 Block, 2 LP), Bernsteinstaub, Quellwasser.
- **40 neue Karten:** 20 gelbe (Kontrolle und Gift) und 20 blaue (Gezeiten, Segen, Läutern). Neu: Karten, die **Segen kosten** (weißer Stein mit Zahl).
- Eigenes Charakterbild für den Paladin. Mischkarten Gelb/Blau kommen später.
- Schmiede: „Heißblütig“ (gibt nur Wut) wird dem Paladin nicht angeboten.
- Test-Bot kann jetzt einen Helden wählen: `python3 tools/balance_bot.py 3 Paladin`.
- Test-Bot: 3 Läufe ohne Fehler. Paladin erreicht Station 14, 7 und 6, Ritter Station 7, 12 und 14.

## 0.12.1 – Fünf neue Gegnerbilder (17.12.2026)
- **Neue Bilder:** Alter Troll, Erdwurm, Gnoll, Feuerhexe (Elite) und Kleiner Drache (Elite).
- Weißer Hintergrund entfernt, auf Spielgröße verkleinert (zusammen etwa 170 KB).
- Test-Bot: 3 Läufe ohne Fehler, erreicht Station 11, 7 und 5.

## 0.12.0 – Rot/Grüne Mischkarten (17.12.2026)
Fünf neue Karten verbinden Wut (Rot) und Verteidigung (Grün):
- **Stachelfaust** (Kombo): 5 Schaden, +1 Dornen – die Kombo verstärkt beides.
- **Wutpanzer**: 6 Block plus so viel Block, wie du Wut hast. Die Wut bleibt.
- **Zorniger Wall** (1 Grün + 5 Wut): 14 Block, 3 Dornen.
- **Rückschlag** (Status): Jeder Dornentreffer auf den Gegner gibt dir 1 Wut.
- **Eiserner Zorn** (Status): Hast du am Ende deines Zuges mindestens 10 Block, sinkt deine Wut nicht.
- Test-Bot: 3 Läufe ohne Fehler, erreicht Station 16, 9 und 9.

## 0.11.0 – Rote Wut- und Kombo-Karten (17.12.2026)
Kombos lohnen sich mehr, und Wut kann man jetzt gezielt ausgeben. 10 neue rote Karten:
- **Neu: Karten, die Wut kosten.** Ein Flammenstein mit Zahl zeigt die Wutkosten. Ohne genug Wut ist die Karte nicht spielbar.
- **Kettenhieb** (Kombo, 0 Mana): 4 Schaden, +1 Wut.
- **Zornige Parade** (Kombo, 0 Mana): 4 Block, +2 Wut.
- **Anlauf**: Die nächste Kombokarte wirkt sofort wie die 3. einer Kombo.
- **Schlussakkord** (Kombo): 8 Schaden, +4 je Kombokarte direkt davor, beendet die Kombo.
- **Zornesentladung**: verbraucht alle Wut, 3 Schaden je Wutpunkt.
- **Blutiger Schild** (5 Wut): 18 Block.
- **Wutopfer** (4 Wut): 2 Karten ziehen, +1 rotes Mana.
- **Unbändiger Zorn** (Status): Wut sinkt nur noch um 1 pro Runde.
- **Berserker** (Status): Wut bis 35, aber jeder gegnerische Treffer macht 1 Schaden mehr.
- **Siedepunkt**: Ab 10 Wut wird die Wut verdoppelt, sonst +3 Wut.
- Kleinigkeit: „+2 Karten“ statt „+2 Karte“ auf Karten, die mehrere Karten ziehen.
- Test-Bot: 3 Läufe ohne Fehler, erreicht Station 6, 8 und 7.

## 0.10.0 – Grüne Ausdauer-Karten (17.12.2026)
Grün wird stärker, je länger ein Kampf dauert. 10 neue Karten:
- **Jahresringe** (Status): jede Runde +1 Dornen.
- **Moospolster**: 4 Block, +1 pro Kampfrunde (höchstens +6), kostet nichts.
- **Geduld**: zieht 1 Karte, ab Runde 4 zwei, ab Runde 7 drei.
- **Stachelwall**: 12 Block, 2 Dornen.
- **Verwurzelt** (Status): Hast du nach dem Gegnerzug noch Block, gibt es +2 Dornen.
- **Tiefe Wurzeln** (Status): Zerschmettern nimmt nur noch ein Viertel deines Blocks.
- **Borkenschutz** (Status): Dein Block fängt auch Gift ab.
- **Dornenwucht**: Schaden in Höhe deiner doppelten Dornen.
- **Lebenssaft**: heilt 1 LP je 5 Block, danach ist die Karte für den Kampf weg.
- **Uralte Eiche** (Status): Kraftlos wirkt nicht mehr, jede grüne Karte gibt +2 Block.
- **Neu: Dornen höchstens 20.**
- Rote Wut-Karten und Mischkarten sind abgesprochen und in DESIGN.md unter „Geplant“ notiert.
- Test-Bot: 3 Läufe ohne Fehler, erreicht Station 17, 6 und 7.

## 0.9.0 – Sieben neue grüne Karten (17.12.2026)
- **Verfestigen** (Status): Ab der nächsten Runde bekommst du zu Beginn jeder Runde 5 Block – bis Kampfende.
- **Dornenschuss**: 2×5 Schaden für 1 Grün.
- **Barrikade**: verdoppelt deinen Block.
- **Reinigung**: halbiert alle schlechten Statuswerte (abgerundet), Bezirzt und Erzürnt verschwinden.
- **Eichenhaut**: 3 Runden lang nimmst du nur halben Schaden – aber Feuer (Brand und Angriffe von Feuer-Gegnern) trifft doppelt. Stapelbar.
- **Dornenhaut**: verwandelt deinen ganzen Block in Dornen (die Hälfte, abgerundet).
- **Absolute Verteidigung**: 52 Block und 5 Dornen; nach dem nächsten Gegnerzug werden alle deine Dornen zu Block.
- Neue Anzeigen am Helden: Verfestigt, Eichenhaut, Dornen → Block. Die Gegner-Absicht zeigt den Schaden schon mit Eichenhaut an.
- Test-Bot: 3 Läufe ohne Fehler, erreicht Station 14, 9 und 7.

## 0.8.2 – Stärkerer Held (13.12.2026)
- **Mehr Quellen:** Bis zu 8 Quellen statt 5 können ausliegen (Mana-Felder etwas kleiner, damit alles in eine Zeile passt).
- **Quelle abwählen:** Gelegte Quelle antippen → Sicherheitsabfrage → sie ist für den Rest des Kampfes weg (danach wieder im Deck). Ihr Platz wird frei, du darfst wie gewohnt eine Quelle pro Runde legen.
- **Block schützt mehr:** Dornen und Brand treffen jetzt zuerst den Block, erst der Rest geht auf die LP – für dich und für Gegner gleich. Nur **Gift** geht am Block vorbei.
- **Alle Karten +2:** Schaden und Block jeder Karte +2 (Mehrfachtreffer +2 pro Treffer, z. B. Doppelhieb 6×2, Schlag 8, Abwehr 7).
- Sicherheitsabfragen nutzen jetzt einen allgemeinen Dialog (auch für „Neuer Lauf?“).
- Test-Bot: 3 Läufe ohne Fehler, erreicht Station 12, 14 und 9 (vorher in 0.8.1: 9, 11 und 8).

## 0.8.1 – Erste eigene Gegnerbilder (12.12.2026)
- **17 Gegnerbilder** eingebunden: Albtraumpilz, Aschenwolf, Bachwicht, Brennendes Herz, Dornenwicht, Flusslord, Frostobelisk, Glutwicht, Kieselwicht, Landhai, Leerenqualle, Nixe, Rankenwerk, Schädel-Imp, Sporenpilz, Verzehrer, Ätherblume.
- Bilder freigestellt (leerer Rand abgeschnitten) und auf Spielgröße verkleinert: zusammen etwa 0,5 MB statt 28 MB.
- Hohe, schmale Bilder werden jetzt in den Rahmen eingepasst und nicht mehr größer als die anderen angezeigt.
- Test-Bot: 3 Läufe ohne Fehler, erreicht Station 9, 11 und 8.

## 0.8.0 – Neue Gegner (12.12.2026)
- **Alle Gegner außer dem Boss ersetzt:** 20 normale Gegner (je 5 pro Element) und 12 Elites (je 3 pro Element) nach der neuen Liste. Gegner unter 20 LP ab Station 1, alle anderen ab Station 5.
- **Aktionen:** Zu Kampfbeginn wird eine zufällige Aktion als Start gewählt, danach geht es der Reihe nach. Jeder Gegner handelt 1-mal pro Runde – auch Elites (vorher 2-mal).
- **Neue Statuswerte gegen dich:** Ranken, Eingefroren (Quellen sind eisig markiert und geben kein Mana), Gift, Kraftlos, Verwirrt (Karten liegen verdeckt), Bezirzt, Erzürnt.
- **Neue Gegner-Fähigkeiten:** Dornen, Wut, Illusorisch, Schnell, Brandfressen, Schwachfressen, Selbstschaden, Erholen. Verwirrt für Gegner und Schnell für dich sind vorbereitet (noch keine Karte dafür).
- **Zahlen:** Die Werte aus der Liste gelten an Station 1, die LP wachsen um 3 % pro Station; Schaden, Block und Heilung +1 alle 4 Stationen.
- **Eigene Gegnerbilder** heißen jetzt wie der Gegner, z. B. `img/figuren/Kleiner Drache.png`. Bis dahin zeigen umgefärbte Ersatzfiguren die Gegner. Anleitung: `img/LIESMICH.md`.
- Gegner-Aktionen stehen in `js/data/enemies.js` als lesbarer Text (z. B. `2x3 Schaden, 4 Block`) und lassen sich dort leicht ändern.
- Spielregeln um die Gegner-Tricks ergänzt.
- Test-Bot: 3 Läufe ohne Fehler, erreicht Station 9, 8 und 7.

## 0.7.1 – Neues App-Symbol und schlichter Startbildschirm (12.12.2026)
- **App-Symbol** zeigt jetzt denselben Ritter wie im Spiel (Brustbild auf dunkelrotem Grund), auch fürs iPhone.
- **Startbildschirm:** nur noch Titel, Untertitel und Knöpfe – Ritter und Wurzelkönig sind weg. Neuer Untertitel: „Kannst du den tiefen Wald erreichen?“
- Test-Bot: 3 Läufe ohne Fehler, erreicht Station 6, 8 und 7.

## 0.7.0 – Feinere Grafik und eigene Bilder (10.12.2026)
- **Feinere Grafik („32-Bit“):** Alle Figuren und Symbole werden in doppelter Auflösung gezeichnet: glattere Rundungen und Linien, 7 statt 4 Schattenstufen, weiche Übergänge. Gleiche Anzeigegröße, kein Ruckeln (die Bilder werden einmal beim Start erzeugt).
- **Hintergrund** in doppelter Auflösung: weicher Himmelsverlauf, Mond mit Lichthof, leuchtende Pilze und Glühwürmchen.
- **Eigene PNG-Bilder:** Held, Gegner, Symbole, Hintergrund und – neu – Kartenbilder lassen sich durch eigene PNGs ersetzen. Fehlt ein Bild, bleibt die gezeichnete Grafik. Anleitung: `img/LIESMICH.md`.
- Neues Werkzeug `tools/images.py`: trägt Bilder ein, prüft Namen und Größe, verkleinert zu große Bilder (z. B. aus KI-Generatoren). `check_files.py` prüft mit.
- Eigene Bilder werden mit in den Offline-Speicher geladen.
- **Ziffern besser lesbar:** Zahlen nutzen jetzt die Pixelschrift Silkscreen, weil die 5 in der bisherigen Schrift wie ein S aussah. Buchstaben bleiben unverändert.
- **Kartentexte passen immer:** Zu lange Kurztexte gekürzt (z. B. Hinrichtung „18 (+8) Schaden“, Konzentrierte Wut „+3 Wut pro Runde“). „Kombo“ steht jetzt in der untersten Zeile der Karte. Passt ein Name oder Text trotzdem nicht, wird nur dort die Schrift etwas kleiner – das Kartenbild bleibt immer gleich groß. Volle Beschreibung wie bisher beim Antippen.
- **Erste eigene Bilder:** Ritter (KI-Bild als Heldenfigur) und Dornenherz (Lebenspunkte-Symbol).
- `tools/images.py --freistellen`: macht weißen Hintergrund durchsichtig und schneidet leeren Rand ab.
- **Neue rote Karten:** Faustschlag (Kombo, 0 Mana: 2 Schaden + Schwäche), Fußfeger (Kombo, 1 Rot: 3 Schaden + Verwundbar), Blut geleckt (1 Rot: im Rückstand +5 LP und +2 Wut, sonst +1 Wut), Spalten (1 Rot: Gegner-Block halbieren), Wahrer Krieger (Statuskarte, 2 Rot + 2 beliebig: Angriffe kosten bis Kampfende 1 Mana weniger, stapelbar).
- **Neue Schmiede-Modifikatoren:** Leicht (−1 Mana, Werte ×0,7) und Heißblütig (+1 Wut beim Ausspielen, wird am Rundenende abgeworfen).
- Test-Bot: 3 Läufe ohne Fehler, erreicht ein langer Lauf (Abbruch nach 1500 Schritten), Wurzelkönig und Station 7; Nachtest mit 4000 Schritten: Station 13, 7 und 12. Schrittgrenze des Bots auf 4000 erhöht.

## 0.6.1 – Updates kommen schneller aufs Handy (09.12.2026)
- Die App sucht jetzt bei jedem Öffnen und bei jeder Rückkehr aus dem Hintergrund nach Updates (wichtig fürs iPhone, das Web-Apps oft nur fortsetzt).
- Bei der Suche wird der Zwischenspeicher umgangen: `sw.js` und `version.js` kommen immer frisch vom Server.
- Beim allerersten Öffnen startet die App nicht mehr unnötig neu.
- CLAUDE.md: Vor dem Merge prüfen, ob `GAME_VERSION` erhöht wurde.
- Hinweis: Dieses eine Update braucht noch einmal „App ganz schließen und neu öffnen“. Danach kommen Updates von selbst.
- Test-Bot: 3 Läufe ohne Fehler, erreicht Station 12, 6 und 12.

## 0.6.0 – Rote Karten: Kombo und Konzentrierte Wut (09.12.2026)
- Neuer Status **Kombo**: Kombokarten hintereinander werden stärker (2. Karte ×1,7, ab der 3. ×2,5). Andere Karte oder Rundenende beendet die Kombo.
- Neue rote Karten: **Eröffnung**, **Folgeangriff**, **Finte**, **Endstoß** (alle Kombo) und **Konzentrierte Wut** (+3 Wut pro Runde, bis dich ein Angriff verletzt).
- Schmiede: neuer Modifikator **Kombo** (Werte ×0,4, Karte wird Kombokarte, goldener Rahmen).
- Neue Relikte: **Fokusring** (Kombo bis 4, ×1,9/×2,7/×3) und **Eiserner Wille** (Kombo bleibt über das Rundenende).
- Karten zeigen im Kampf ihren aktuellen Kombo-Faktor und die verstärkten Werte; Regeln um Kombo ergänzt.
- Test-Bot: 3 Läufe ohne Fehler, erreicht Station 13, 9 und 13.

## 0.5.1 – Neuer Name: Grishas Wald (09.12.2026)
- Das Spiel heißt jetzt **Grishas Wald** (vorher „Dornenpfad“): Titelbildschirm, Pfad-Überschrift, Regeln, App-Name, Browser-Titel, Doku.
- Alte Spielstände werden beim ersten Start automatisch übernommen; alte Offline-Speicher werden aufgeräumt.
- Die Spielmechanik „Dornen“ und die Karten-/Relikt-IDs bleiben unverändert.
- Test-Bot: 3 Läufe ohne Fehler, erreicht Station 6, 8 und 12.

## 0.5.0 – Projektstruktur (09.12.2026)
- Prototyp in eine Projektstruktur mit getrennten Dateien zerlegt (Daten, Logik, Oberfläche, Grafik).
- Offline-fähig als PWA: Service Worker, Manifest, App-Symbole. Hinweis zum Installieren auf dem Titelbildschirm.
- Karten bestehen jetzt aus Effekt-Bausteinen (`js/data/effects.js`); Kartentexte entstehen automatisch.
- Klassenwahl-Bildschirm (vorerst nur Ritter). Belohnungen und Quellen richten sich nach den Klassenfarben.
- Relikte arbeiten über Hooks; Spielstand mit Versionsnummer.
- Vorbereitet: Farben Blau und Gelb (Mana, Kartenrahmen, Kostensteine).
- Prüfskripte: `tools/check_files.py`, `tools/balance_bot.py`.
- Test-Bot: 2 Läufe ohne Fehler, beide bis Station 15.

## Prototyp (0.1–0.4, im Chat entstanden)
- Grundspiel, Kampf mit Mana-Karten, Pfad, Rastplatz, Schmiede, Elites, Boss.
- Starterdeck mit 6 Quellen, „Quelle entdecken“ am Rastplatz, Karten nach oben ziehen zum Ausspielen.
- Sanfteres Anfangs-Balancing, sichtbare Schmiede-Modifikatoren.
- 16-Bit-Grafik, Ritter mit Start-Skill „Kampfeslust“, neues Wut-System.
