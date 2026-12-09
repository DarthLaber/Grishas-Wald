# Grishas Wald – Spieldesign

## Vision
Ein kurzes, taktisches Roguelike-Kartenspiel für zwischendurch: ein Held, ein verfluchter Wald, 20 Stationen bis zum Boss.
Stimmung: Dark/Grim Fantasy, 16-Bit-Pixel-Look, klare Figuren mit dunklen Umrissen. Ein Lauf dauert etwa 20–40 Minuten.
Stirbt man, beginnt alles von vorn.

## Ablauf eines Laufs
- Pfad mit 20 Stationen, danach Boss. Der Pfad ist komplett sichtbar, teilt sich in 2–3 Wege und läuft wieder zusammen.
- Station 10 und 20: immer Rastplatz. Station 1: immer Gegner. Elites ab Station 6.
- Stationstypen: Gegner, Elite, Rastplatz, Schmiede (Verbesserungsstation). Weitere geplant.

## Kampf
- Start: 5 Karten. Jede weitere Runde: +2 Karten. Am Rundenende höchstens 7 auf der Hand (Rest wählt man zum Abwerfen).
- Ausspielen: Karte nach oben ziehen. Antippen öffnet die Erklärung (mit Ausspielen-Knopf).
- **Mana:** Mana-Karten (Quellen) kosten nichts, max. 1 pro Runde, max. 5 im Spiel. Jede gibt pro Runde 1 Mana ihrer Farbe.
  Kosten sind „teils farbig“: farbige Steine = genau diese Farbe, graue = beliebig. Restmana verfällt.
- **Block** bleibt über Runden erhalten. Gegner-Gegenmittel: „Zerschmettern“ halbiert den Block. Gegner-Block verfällt jede Runde.
- Gegner zeigen ihre nächste Aktion an. Elites: 2 Aktionen pro Runde. Boss: 1, ab halben LP 2.

## Farben (Kartenfarben und Gegnerelemente)
| Farbe | Fokus | Gegner-Element |
|---|---|---|
| Rot | schnelle Angriffe, Wut | Feuer |
| Grün | Verteidigung, Dornen | Pflanzen |
| Blau | Heilung und Reinigung | Wasser |
| Gelb | Statuseffekte | Erde |
Jede Farbe hat auch „fremde“ Kartentypen, diese haben aber immer eine Kombo mit der Hauptfarbe
(Beispiel: rote Verteidigung ist schwächer, gibt aber Wut, wenn sie Schaden abfängt).

## Statuswerte
- **Wut** (Rot): +10 % Angriffsschaden pro Punkt, max. 25. Sinkt am Ende des eigenen Zuges um 2.
- **Dornen** (Grün): Jeder gegnerische Treffer verletzt den Angreifer. Hält den ganzen Kampf.
- **Kraft**: +1 Schaden pro Treffer. **Schwäche**: −25 % Schaden. **Verwundbar**: +50 % erlittener Schaden. **Brand**: LP-Verlust zu Zugbeginn.

## Klassen
Jede Klasse: zwei Farben, eigenes Startdeck, ein Start-Skill, der ihre Kampfweise unterstützt.
- **Ritter** (Rot/Grün), 60 LP. Skill **Kampfeslust**: Jeder gespielte Angriff gibt 1 Wut.
  Startdeck (14): 3 Glutquelle, 3 Moosquelle, 3 Schlag, 3 Abwehr, Doppelhieb, Rindenhaut.
- Weitere Klassen geplant (offen: Namen, Farbpaare, Skills).

## Stationen
- **Rastplatz:** wahlweise heilen (30 % max. LP), Karte entfernen oder Quelle entdecken (1 von 3 Mana-Karten in den Klassenfarben).
- **Schmiede:** 3 Karten mit je einem zufälligen Modifikator zur Auswahl:
  Schwer (×1,5, +1 Mana; silberner Rahmen), Blutpreis (×1,5, −3 LP beim Ausspielen; Blutrand), Einmalig (×2, danach verbannt; Brandlöcher).
  Soll später genauer ausgearbeitet werden.
- **Belohnung nach Kampf:** 1 von 3 Karten (Klassenfarben), selten eine Quelle. Elite: zusätzlich 1 von 2 Relikten.

## Balancing (Stand 0.5.0)
- Gegner-LP: Faktor 0,72 an Station 1, +0,032 pro Station. Zusatzschaden: −1 bis Station 4, danach +1 alle 4 Stationen.
- Leichte Gegner bis Station 4; Aschewolf, Faulpilz, Steinkäfer ab Station 5.

## Ideen-Speicher (noch nicht umgesetzt)
- Weitere Klassen mit eigenen Farbpaaren und Skills.
- Blau und Gelb als Spielerfarben mit eigenen Karten.
- Weitere Stationstypen (z. B. Ereignisse, Händler).
- Schmiede-Modifikatoren genauer ausarbeiten.
- Mehrere Gegner gleichzeitig, Sound und Musik.
