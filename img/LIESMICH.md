# Eigene Bilder für Grishas Wald

Jede Figur, jedes Symbol, jede Karte und der Hintergrund kann durch eine eigene PNG-Datei ersetzt werden.
Fehlt eine Datei, zeichnet das Spiel die Figur wie bisher selbst. Du kannst also nach und nach austauschen.

## So geht's (3 Schritte)

1. PNG in den richtigen Ordner legen, **Dateiname genau wie in den Tabellen unten** (Groß-/Kleinschreibung beachten!).
2. Im Projektordner ausführen:  `python3 tools/images.py`
   Das trägt die Bilder in `js/data/images.js` ein und meldet falsche Namen oder zu große Bilder.
   (Oder einfach Claude sagen: „Ich habe neue Bilder hochgeladen, bitte einbinden.“)
3. Wie bei jeder Veröffentlichung: `GAME_VERSION` erhöhen usw. (siehe CLAUDE.md).

Zu große Bilder (z. B. 1024×1024 aus einem KI-Generator) verkleinert `python3 tools/images.py --verkleinern` automatisch.
Weißen Hintergrund entfernt `python3 tools/images.py --freistellen` (nur Figuren und Symbole; schneidet auch leeren Rand ab).
Beides zusammen:  `python3 tools/images.py --freistellen --verkleinern`

## Tipps zum Malen

- **Durchsichtiger Hintergrund** (PNG mit Transparenz) bei Figuren und Symbolen.
- **Empfohlene Größe = doppelte Grundgröße**, z. B. 64×64 für normale Gegner. Größer geht auch (bis 4-fach);
  das Spiel zeigt die Figur immer gleich groß an.
- Pixel-Art bis zur doppelten Anzeigegröße bleibt scharf und pixelig; größere Bilder werden weich verkleinert.
- Figur unten bündig malen (Füße auf der untersten Zeile), dann steht sie richtig im Kampf.
- Licht von oben links, wie bei den vorhandenen Figuren.
- Nicht quadratische Bilder gehen auch: Das Bild wird in den Rahmen (z. B. 32×32) eingepasst – breite Bilder füllen die Breite, hohe die Höhe.

## Ordner `img/figuren/` – Held und Gegner

**Gegner: Dateiname = Name des Gegners**, genau wie im Spiel geschrieben, mit Leerzeichen, Bindestrich und Umlauten
(z. B. `Dornenwicht.png`, `Kleiner Drache.png`, `Schädel-Imp.png`). Fehlt das Bild, zeigt das Spiel eine gezeichnete Ersatzfigur.

| Datei | Wer | Empfohlen |
|---|---|---|
| `hero.png` | Ritter (Held) | 64×64 |
| `paladin.png` | Paladin (Held) | 64×64 |
| `Dornenwicht.png`, `Albtraumpilz.png`, `Rankenwerk.png`, `Sporenpilz.png`, `Ätherblume.png` | Gegner Pflanze | 64×64 |
| `Glutwicht.png`, `Aschenwolf.png`, `Verzehrer.png`, `Brennendes Herz.png`, `Schädel-Imp.png` | Gegner Feuer | 64×64 |
| `Bachwicht.png`, `Nixe.png`, `Leerenqualle.png`, `Frostobelisk.png`, `Flusslord.png` | Gegner Wasser | 64×64 |
| `Kieselwicht.png`, `Landhai.png`, `Alter Troll.png`, `Erdwurm.png`, `Gnoll.png` | Gegner Erde | 64×64 |
| `Feuerhexe.png`, `Kleiner Drache.png`, `Salaman.png` | Elite Feuer | 80×80 |
| `Verderbter Hirsch.png`, `Rankia.png`, `Verdorbener Druide.png` | Elite Pflanze | 80×80 |
| `Eisschlange.png`, `Banshee.png`, `Gefrorene Nea.png` | Elite Wasser | 80×80 |
| `Lebendiger Erdrutsch.png`, `Nimmersatter Schlund.png`, `Gefallener Erz-Paladin.png` | Elite Erde | 80×80 |
| `boss.png` (oder `Der Wurzelkönig.png`) | Der Wurzelkönig (Boss) | 96×96 |

Alle erlaubten Namen zeigt:  `python3 tools/images.py --namen`

## Ordner `img/symbole/` – kleine Symbole (empfohlen 32×32)

| Datei | Wo zu sehen |
|---|---|
| `sword.png` | Angriffskarten, Gegner-Station auf dem Pfad, Angriffsabsicht |
| `swordRed.png` | Relikt Blutklinge |
| `shield.png` | Verteidigungskarten, Block-Absicht, Relikt Eiserner Wille |
| `shieldWood.png` | Relikt Rindenschild |
| `skull.png` | Elite-Station, Karte verbrennen, Niederlage |
| `fire.png` | Rastplatz |
| `anvil.png` | Schmiede |
| `crown.png` | Boss-Station, Sieg |
| `crownGreen.png` | Relikt Dornenkrone |
| `ring.png` | Relikt Fokusring |
| `spark.png` | Fähigkeitskarten, Relikt Erster Funke |
| `gem.png` | Ersatz, wird kaum angezeigt (Mana nutzt die Farbvarianten darunter) |
| `gemR.png`, `gemG.png`, `gemB.png`, `gemGold.png` | Mana-Karten, Mana-Leiste, „Quelle entdecken“; Relikte Moosamulett (grün) und Wildsamen (gelb) |
| `heart.png` | Lebenspunkte, Rasten, Heil-Absicht |
| `heartOrange.png`, `heartSteel.png` | Relikte Glutherz und Eisenherz |

Alle erlaubten Namen zeigt jederzeit:  `python3 tools/images.py --namen`

## Ordner `img/karten/` – Kartenbilder (empfohlen 144×72, also 2:1)

Dateiname = Karten-ID aus `js/data/cards.js`, z. B. `schlag.png` für „Schlag“.
Das Bild füllt das dunkle Bildfeld der Karte (Ränder werden bei anderem Seitenverhältnis abgeschnitten).
Ohne eigenes Bild zeigt die Karte wie bisher das Symbol ihres Typs.

Vorhandene IDs: abwehr, blutrausch, doppelhieb, dornenhieb, dornenkleid, endstoss, eroeffnung, finte,
folgeangriff, hinrichtung, konzwut, manaB, manaG, manaR, manaY, moos, raserei, rinde, schildramme, schlag,
schlitzen, stoss, trotz, waldruhe, wildwurzel, wirbel, wurzelgriff, wutschrei

Paladin (Gelb): richtschwert, bernsteinstaub, zermuerben, laehmhieb, broeckeln, trugbild, sandsturm, treibsand, fesselschwur,
schuldspruch, offenbarung, aetzwahrheit, gottesurteil, letztesurteil, bernsteinschild, staubmantel, schleichgift, bannkreis, sturz, eiferer

Paladin (Blau): schutzgebet, quellwasser, traenen, heiligwasser, kelch, laeuterung, reinflut, umkehr, tauwetter, gezeitenwechsel,
nebelschleier, wellenwall, segensschild, gezeitenschlag, segensklinge, brandung, ebbeflut, ueberfliessen, taufbecken, ewigequelle
(Alle IDs zeigt jederzeit: `python3 tools/images.py --namen`)

## Hintergrund `img/hintergrund.png` (empfohlen 600×1300, Hochformat)

Ersetzt den gezeichneten Wald. Wird bildschirmfüllend angezeigt; oben/unten bzw. links/rechts
kann je nach Handy etwas abgeschnitten werden – Wichtiges also mittig platzieren.
Unter 400 Pixel Breite wird er pixelig hochskaliert (für Pixel-Art), sonst weich.
