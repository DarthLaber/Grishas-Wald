# Grishas Wald – Spieldesign

## Vision
Ein kurzes, taktisches Roguelike-Kartenspiel für zwischendurch: ein Held, ein verfluchter Wald, 20 Stationen bis zum Boss.
Stimmung: Dark/Grim Fantasy, Pixel-Look in feinerem „32-Bit“-Stil (doppelte Auflösung, 7 Schattenstufen), klare Figuren mit dunklen Umrissen. Alle Grafiken sind durch eigene PNGs ersetzbar (`img/LIESMICH.md`). Ein Lauf dauert etwa 20–40 Minuten.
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
- **Konzentrierte Wut** (Rot, Karte „Konzentrierte Wut“): Zu Beginn jeder eigenen Runde +3 Wut (ab der Runde nach dem Ausspielen, mehrfach gespielt addiert: +6, +9 …).
  Endet, sobald ein Gegnerangriff Schaden durch den Block verursacht. Brand und Blutpreis beenden sie nicht.
- **Kombo** (Rot): Kombokarten direkt hintereinander gespielt werden stärker (alle Zahlen der Karte):
  1. Karte ×1, 2. Karte ×1,7, ab der 3. Karte ×2,5 (aufgerundet, zusätzlich zu Wut/Kraft). Kombo-Zähler bis 3.
  Eine Nicht-Kombokarte setzt die Kombo auf 0, ebenso das Ende der eigenen Runde. Mana-Karten unterbrechen nicht.
  Kombokarten: von Haus aus (Eröffnung, Folgeangriff, Finte, Endstoß) oder per Schmiede-Modifikator „Kombo“.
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
  Schwer (×1,5, +1 Mana; silberner Rahmen), Blutpreis (×1,5, −3 LP beim Ausspielen; Blutrand), Einmalig (×2, danach verbannt; Brandlöcher),
  Kombo (×0,4, wird zur Kombokarte; goldener Rahmen – nicht für Karten, die schon Kombokarten sind),
  Leicht (×0,7, −1 Mana, zuerst beliebiges; heller Rahmen – nicht für Karten mit 0 Kosten),
  Heißblütig (×1, +1 Wut beim Ausspielen, wird am Rundenende abgeworfen statt auf der Hand zu bleiben; glühender Rahmen).
  Karten ohne Zahlenwerte (Spalten, Wahrer Krieger) bekommen nur Kombo oder Heißblütig angeboten.
  Soll später genauer ausgearbeitet werden.
- **Belohnung nach Kampf:** 1 von 3 Karten (Klassenfarben), selten eine Quelle. Elite: zusätzlich 1 von 2 Relikten.

## Rote Kombo-Karten und Relikte (0.6.0)
| Karte | Typ | Kosten | Wirkung |
|---|---|---|---|
| Konzentrierte Wut | Fähigkeit | 2 Rot | Status Konzentrierte Wut (+3 Wut pro Runde) |
| Eröffnung | Angriff, Kombo | 0 | 2 Schaden |
| Folgeangriff | Angriff, Kombo | 1 Rot | 4 Schaden |
| Finte | Verteidigung, Kombo | 1 Rot | 3 Block |
| Endstoß | Angriff, Kombo | 1 Rot + 1 beliebig | 7 Schaden |
- **Fokusring** (Relikt): Kombo steigt bis 4; Faktoren 2./3./ab 4. Karte ×1,9 / ×2,7 / ×3.
- **Eiserner Wille** (Relikt): Kombo verfällt nicht am Rundenende (nur noch durch Nicht-Kombokarten und Kampfende).

## Weitere rote Karten (0.7.0)
| Karte | Typ | Kosten | Wirkung |
|---|---|---|---|
| Faustschlag | Angriff, Kombo | 0 | 2 Schaden, 1 Runde Schwäche |
| Fußfeger | Angriff, Kombo | 1 Rot | 3 Schaden, 1 Runde Verwundbar |
| Blut geleckt | Fähigkeit | 1 Rot | Gegner prozentual mehr LP als du: +5 LP, +2 Wut; sonst +1 Wut |
| Spalten | Fähigkeit | 1 Rot | Block des Gegners halbieren (aufgerundet weg) |
| Wahrer Krieger | Status | 2 Rot + 2 beliebig | Bis Kampfende: Angriffe −1 Mana (zuerst beliebiges, nie unter 0), stapelbar |
- **Statuskarten** (`status:true`): wirken bis Kampfende, landen danach nicht auf der Ablage, sondern sind für den Kampf aus dem Spiel.

## Balancing (Stand 0.5.0)
- Gegner-LP: Faktor 0,72 an Station 1, +0,032 pro Station. Zusatzschaden: −1 bis Station 4, danach +1 alle 4 Stationen.
- Leichte Gegner bis Station 4; Aschewolf, Faulpilz, Steinkäfer ab Station 5.

## Ideen-Speicher (noch nicht umgesetzt)
- Weitere Klassen mit eigenen Farbpaaren und Skills.
- Blau und Gelb als Spielerfarben mit eigenen Karten.
- Weitere Stationstypen (z. B. Ereignisse, Händler).
- Schmiede-Modifikatoren genauer ausarbeiten.
- Mehrere Gegner gleichzeitig, Sound und Musik.
