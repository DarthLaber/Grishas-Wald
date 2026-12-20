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
- **Mana:** Mana-Karten (Quellen) kosten nichts, max. 1 pro Runde, max. 8 im Spiel. Jede gibt pro Runde 1 Mana ihrer Farbe.
  Gelegte Quelle antippen = nach Sicherheitsabfrage für den Rest des Kampfes entfernen (danach wieder im Deck). Ihr unverbrauchtes Mana dieser Runde verfällt; der Platz wird frei, das Legen (1 pro Runde) bleibt erlaubt.
  Kosten sind „teils farbig“: farbige Steine = genau diese Farbe, graue = beliebig. Restmana verfällt.
- **Block** bleibt über Runden erhalten. Gegner-Gegenmittel: „Zerschmettern“ halbiert den Block. Gegner-Block verfällt jede Runde.
- Gegner zeigen ihre nächste Aktion an. Jeder Gegner (auch Elites) handelt 1-mal pro Runde. Boss: 1, ab halben LP 2. Mit „Schnell“ 2.
- Aktionsmuster: Zu Kampfbeginn wird eine zufällige Aktion als Start gewählt, danach der Reihe nach (Boss immer ab der 1.).
- Gegnerliste: `js/data/enemies.js` (Aktionen als lesbarer Text, z. B. `2x3 Schaden, 4 Block`). 20 normale Gegner (5 je Element), 12 Elites (3 je Element), 1 Boss.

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
- **Dornen** (Grün): Jeder gegnerische Treffer verletzt den Angreifer (dessen Block fängt zuerst ab). Hält den ganzen Kampf, höchstens 20 (seit 0.10.0; Überschuss verfällt).
- **Block-Regel:** Dornen und Brand treffen immer zuerst den Block (beide Seiten), nur der Rest geht auf die LP. **Gift** ist der einzige Status, der am Block vorbeigeht.
- **Kraft**: +1 Schaden pro Treffer. **Schwäche**: −25 % Schaden. **Verwundbar**: +50 % erlittener Schaden. **Brand** (= Verbrennen): Schaden zu Zugbeginn (Block fängt zuerst ab), danach −1.

### Gegner-Statuswerte (seit 0.8.0)
Auf den Spieler (alle sinken am Ende des Spielerzugs):
- **Ranken**: Jede gespielte Karte (außer Mana) kostet 2 Schaden pro Ranke (Block fängt ab). −1 pro Runde.
- **Eingefroren**: In der nächsten Spielerrunde geben so viele zufällige Quellen kein Mana (eisig markiert).
- **Gift**: LP-Verlust in Höhe der Stapel zu Beginn des Spielerzugs (ignoriert Block), −1 am Ende des Zugs.
- **Kraftlos**: Block, den du aufbaust, ×0,5 (abgerundet). −1 pro Runde.
- **Verwirrt**: Hand wird gemischt, x Karten liegen verdeckt (raten; passt die Karte nicht, wird sie nur aufgedeckt). −1 pro Runde.
- **Bezirzt** (Bezirzen): eine Runde keine Angriffe. **Erzürnt** (Erzürnen): eine Runde nur Angriffe. Mana-Karten sind immer erlaubt. Stapeln nicht.
Auf den Gegner:
- **Dornen**: Jeder Spielertreffer verletzt den Spieler (Spieler-Block fängt zuerst ab). Hält den ganzen Kampf.
- **Wut**: wie beim Spieler (+10 % Schaden/Punkt, −2 nach jedem Gegnerzug).
- **Illusorisch**: Die nächsten x Treffer gehen ins Leere (1 Punkt pro Treffer). Verfällt zu Beginn des nächsten Gegnerzugs.
- **Schnell**: nächster Gegnerzug mit 2 Aktionen, verbraucht 1 Punkt.
- **Verwirrt** (vorbereitet, noch keine Quelle): 25 % Chance, dass ein Treffer den Gegner selbst trifft.
- Spieler-**Schnell** (vorbereitet, noch keine Quelle): die nächsten x Karten kosten 1 Mana weniger.
Besondere Aktionen: **Brandfressen** (nimmt dein Verbrennen, heilt sich um den Wert), **Schwachfressen** (nimmt dein Schwach, macht so viel Schaden), **Selbstschaden**, **Erholen** (nichts).

## Klassen
Jede Klasse: zwei Farben, eigenes Startdeck, ein Start-Skill, der ihre Kampfweise unterstützt.
- **Ritter** (Rot/Grün), 60 LP. Skill **Kampfeslust**: Jeder gespielte Angriff gibt 1 Wut.
  Startdeck (14): 3 Glutquelle, 3 Moosquelle, 3 Schlag, 3 Abwehr, Doppelhieb, Rindenhaut.
- **Paladin** (Gelb/Blau), 60 LP (seit 0.13.0, Testlauf). Skill **Urteil**: Jede Karte gegen den Gegner gibt ihm 1 Schuld; bei 10 Schuld 15 Schaden am Block vorbei.
  Startdeck (14): 3 Bernsteinquelle, 3 Nebelquelle, 3 Richtschwert, 3 Schutzgebet, Bernsteinstaub, Quellwasser. Details: Abschnitt „Paladin“ unten.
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

## Spieler-Buff (0.8.2)
Alle Karten: Schaden und Block +2 gegenüber den ursprünglichen Werten (bei Mehrfachtreffern +2 pro Treffer; Hinrichtungs-Bonus, Schildramme-%, Dornen unverändert). Die Zahlen in den Tabellen unten sind die Werte vor diesem Buff – maßgeblich ist `js/data/cards.js`.

## Weitere rote Karten (0.7.0)
| Karte | Typ | Kosten | Wirkung |
|---|---|---|---|
| Faustschlag | Angriff, Kombo | 0 | 2 Schaden, 1 Runde Schwäche |
| Fußfeger | Angriff, Kombo | 1 Rot | 3 Schaden, 1 Runde Verwundbar |
| Blut geleckt | Fähigkeit | 1 Rot | Gegner prozentual mehr LP als du: +5 LP, +2 Wut; sonst +1 Wut |
| Spalten | Fähigkeit | 1 Rot | Block des Gegners halbieren (aufgerundet weg) |
| Wahrer Krieger | Status | 2 Rot + 2 beliebig | Bis Kampfende: Angriffe −1 Mana (zuerst beliebiges, nie unter 0), stapelbar |
- **Statuskarten** (`status:true`): wirken bis Kampfende, landen danach nicht auf der Ablage, sondern sind für den Kampf aus dem Spiel.

## Neue grüne Karten (0.9.0)
Werte hier schon mit dem +2-Buff (wie in `js/data/cards.js`).
| Karte | Typ | Kosten | Wirkung |
|---|---|---|---|
| Verfestigen | Status | 1 Grün + 1 beliebig | Ab der nächsten Runde zu Beginn jeder Runde +5 Block (nach Brand/Gift; Kraftlos halbiert). Mehrfach gespielt addiert. |
| Dornenschuss | Angriff | 1 Grün | 2×5 Schaden |
| Barrikade | Verteidigung | 1 Grün + 1 beliebig | Verdoppelt den Block (bei Kraftlos wird nur der neue Teil halbiert) |
| Reinigung | Fähigkeit | 1 Grün + 1 beliebig | Halbiert (abgerundet) Schwäche, Verwundbar, Brand, Gift, Ranken, Kraftlos, Verwirrt, Eingefroren; Bezirzt/Erzürnt weg |
| Eichenhaut | Fähigkeit | 2 Grün | +3 Eichenhaut (siehe unten) |
| Dornenhaut | Fähigkeit | 2 Grün | Ganzer Block wird zu Dornen, ×0,5 abgerundet; Block danach 0 |
| Absolute Verteidigung | Verteidigung | 2 Grün + 2 beliebig | 52 Block, 5 Dornen. Einmalig: nach dem nächsten Gegnerzug werden alle Dornen zu Block (1:1), Dornen danach 0 |
- **Eichenhaut** (Spieler-Status, stapelbar): Solange mindestens 1 Stapel: aller Schaden gegen dich ×0,5 (abgerundet) – Angriffe, Dornen, Ranken, Gift, Blutpreis, Schwachfressen.
  **Feuerschaden ×2**: dein Brand und alle Angriffe von Feuer-Gegnern (Element Rot). Wird vor dem Block berechnet.
  Sinkt zu Beginn deiner Runde um 1 (vor dem Brand). 3 Stapel schützen also 3 Gegnerzüge.

## Grüne Ausdauer-Karten (0.10.0)
Thema: lange Kämpfe durch starke Verteidigung gewinnen. Werte mit +2-Buff.
| Karte | Typ | Kosten | Wirkung |
|---|---|---|---|
| Jahresringe | Status | 1 Grün + 1 beliebig | Ab der nächsten Runde zu Beginn jeder Runde +1 Dornen |
| Moospolster | Verteidigung | 0 | 4 Block + 1 je Runde des Kampfes (Runde 1 = +1, höchstens +6) |
| Geduld | Fähigkeit | 1 Grün | Ziehe 1 Karte, ab Runde 4 zwei, ab Runde 7 drei |
| Stachelwall | Verteidigung | 1 Grün + 1 beliebig | 12 Block, 2 Dornen |
| Verwurzelt | Status | 2 Grün + 1 beliebig | Hast du nach dem Gegnerzug noch Block: +2 Dornen |
| Tiefe Wurzeln | Status | 2 Grün | Zerschmettern nimmt nur ¼ des Blocks (aufgerundet) statt ½ |
| Borkenschutz | Status | 2 Grün | Block fängt auch Gift ab |
| Dornenwucht | Angriff | 1 Grün | Schaden = 2× deine Dornen |
| Lebenssaft | Fähigkeit | 2 Grün | Heile 1 LP je 5 Block (Block bleibt). Verschwindet nach dem Ausspielen für den Kampf (`once:true`) |
| Uralte Eiche | Status | 3 Grün + 1 beliebig | Kraftlos wirkt nicht mehr; jede gespielte Karte mit Grün gibt +2 Block |

## Rote Wut- und Kombo-Karten (0.11.0)
Thema: Kombos lohnender machen, Wut aufbauen und gezielt ausgeben. 
Neue Regel: **Wut als Kosten** (Feld `wut` in cards.js; Flammenstein mit Zahl bei den Kosten; ohne genug Wut nicht spielbar; Wut wird beim Ausspielen abgezogen).
**Kombo-Kette** (`chain`): zählt Kombokarten direkt hintereinander ohne Obergrenze (für Schlussakkord); endet wie die Kombo.
| Karte | Typ | Kosten | Wirkung |
|---|---|---|---|
| Kettenhieb | Angriff, Kombo | 0 | 4 Schaden, +1 Wut |
| Zornige Parade | Verteidigung, Kombo | 0 | 4 Block, +2 Wut |
| Anlauf | Fähigkeit | 1 Rot | Setzt den Kombo-Zähler auf 2: nächste Kombokarte wirkt wie die 3. (×2,5). Eine andere Karte dazwischen beendet das |
| Schlussakkord | Angriff, Kombo | 1 Rot + 1 beliebig | 8 Schaden, +4 je Kombokarte direkt davor in Folge; beendet die Kombo |
| Zornesentladung | Angriff | 1 Rot + 1 beliebig | Verbraucht alle Wut: 3 Schaden je Wut (ohne Wut-Bonus). Wut bleibt danach 0 (keine Kampfeslust) |
| Blutiger Schild | Verteidigung | 5 Wut | 18 Block |
| Wutopfer | Fähigkeit | 4 Wut | Ziehe 2 Karten, +1 rotes Mana diese Runde |
| Unbändiger Zorn | Status | 2 Rot + 1 beliebig | Wut sinkt am Rundenende nur um 1 statt 2 (mehrfach gespielt: kein Zusatzeffekt) |
| Berserker | Status | 2 Rot | Wut-Höchstwert 35, aber +1 Schaden pro gegnerischem Angriffstreffer (mehrfach: kein Zusatzeffekt) |
| Siedepunkt | Fähigkeit | 1 Rot | Ab 10 Wut: Wut verdoppeln (bis Höchstwert), sonst +3 Wut |

## Rot/Grüne Mischkarten (0.12.0)
Verbinden den Wut-Kombo-Stil (Rot) mit dem Verteidigungsstil (Grün).
| Karte | Typ | Kosten | Wirkung |
|---|---|---|---|
| Stachelfaust | Angriff, Kombo | 1 Rot + 1 Grün | 5 Schaden, +1 Dornen (Kombo-Faktor auf beides) |
| Wutpanzer | Verteidigung | 1 Rot + 1 Grün | Block = 6 + Wut |
| Zorniger Wall | Verteidigung | 1 Grün + 5 Wut | 14 Block, 3 Dornen |
| Rückschlag | Status | 1 Rot + 1 Grün | Jeder Dornentreffer auf den Gegner: +1 Wut (mehrfach gespielt addiert) |
| Eiserner Zorn | Status | 2 Rot + 2 Grün | Wut sinkt am Ende deines Zuges nicht, wenn du dann mindestens 10 Block hast |

## Balancing (Stand 0.8.0)
- Gegner-LP: Werte aus enemies.js gelten an Station 1, +3 % pro Station. Zusatz auf Schaden, Block und Heilung: +1 alle 4 Stationen (ab Station 5). Statuswerte wachsen nicht mit.
- Gegner unter 20 LP ab Station 1, alle anderen ab Station 5. Elites ab Station 6.

## Ideen-Speicher (noch nicht umgesetzt)
- Weitere Klassen mit eigenen Farbpaaren und Skills.
- Blau und Gelb als Spielerfarben mit eigenen Karten.
- Weitere Stationstypen (z. B. Ereignisse, Händler).
- Schmiede-Modifikatoren genauer ausarbeiten.
- Mehrere Gegner gleichzeitig, Sound und Musik.

## Paladin: Gelb und Blau (0.13.0, Testlauf)
Gelb fesselt und zerfrisst den Gegner (fast jede Karte gibt Schuld), Blau hält den Paladin am Leben und macht aus Überheilung Segen.
Stimmung: ein Paladin, den die Verderbnis des Waldes schon berührt hat (Verderbnis vorerst nur in Namen und Bild, keine Mechanik).
- **Schuld** (auf dem Gegner): „Gegen den Gegner“ = Angriffe und Karten, die ihm einen Status oder Schuld geben. Bei 10: **Urteil**, 15 Schaden am Block vorbei, Schuld fällt auf 0 (gleich für alle Gegner).
- **Statusart**: Zahl verschiedener Status am Gegner (Gift, Schwäche, Verwundbar, Verwirrt, Versteinern; Schuld zählt nicht).
- **Gift auf dem Gegner**: LP-Verlust zu Beginn seines Zuges, am Block vorbei, danach −1.
- **Verwirrt auf dem Gegner**: Jeder seiner Treffer trifft ihn mit 25 % Chance selbst. −1 nach jedem Gegnerzug.
- **Versteinern**: sammelt sich; bei 4 (Elite/Boss 6) setzt der Gegner seinen nächsten Zug aus, danach 0. Sinkt sonst nicht.
- **Gezeiten**: Runde 1 Flut, dann im Wechsel. Anzeige: weißer Vollmond = Flut, schwarzer Neumond = Ebbe. Gezeitenwechsel dreht den Rhythmus um.
- **Segen**: Heilung über volle LP wird 1:1 Segen, höchstens 20. Keine eigene Wirkung, nur Kosten (`segen:` in cards.js) und Verstärkung.
- **Läutern**: entfernt schlechte Status des Spielers ganz (Schwäche, Verwundbar, Brand, Gift, Ranken, Kraftlos, Verwirrt, Eingefroren, Bezirzt, Erzürnt).
  Taufbecken zählt jeden Status, der dabei ganz verschwindet.

| Gelb | Typ | Kosten | Wirkung |
|---|---|---|---|
| Richtschwert (Grundkarte) | Angriff | 1 Gelb | 4 Schaden, 1 Schwäche |
| Bernsteinstaub | Fähigkeit | 1 Gelb | 4 Gift |
| Zermürben | Angriff | 0 | 2 Schaden, 2 Gift |
| Lähmender Hieb | Angriff | 1 Gelb | 5 Schaden, 1 Versteinern |
| Bröckeln | Angriff | 1 Gelb | 4 Schaden, +3 je Statusart |
| Trugbild | Fähigkeit | 0 | 1 Verwirrt, 1 Karte |
| Sandsturm | Fähigkeit | 1 Gelb + 1 | 2 Verwirrt, 2 Schwäche |
| Treibsand | Fähigkeit | 1 Gelb | 2 Verwundbar, 1 Versteinern |
| Fesselnder Schwur | Fähigkeit | 1 Gelb + 1 | 2 Versteinern, 1 Schwäche |
| Schuldspruch | Fähigkeit | 1 Gelb | +3 Schuld (plus 1 vom Skill) |
| Offenbarung | Fähigkeit | 1 Gelb | 1 Karte je Statusart (max. 3) |
| Ätzende Wahrheit | Fähigkeit | 2 Gelb | Gift des Gegners verdoppeln |
| Gottesurteil | Angriff | 2 Gelb | 2 Schaden je Schuld am Block vorbei, Schuld 0 |
| Letztes Urteil | Angriff | 2 Gelb + 2 | Schaden = 3× Gift, Gift bleibt |
| Bernsteinschild | Verteidigung | 1 Gelb | 6 Block; abgefangener Treffer: Angreifer 1 Schwäche (bis zum nächsten Zug) |
| Staubmantel | Verteidigung | 1 Gelb + 1 | 9 Block, 1 Verwirrt |
| Schleichendes Gift | Status | 1 Gelb + 1 | Gegner-Gift sinkt nicht |
| Bannkreis | Status | 2 Gelb | Jede Runde: Gegner +1 Gift, +1 Schuld |
| Sturz der Hochmütigen | Status | 2 Gelb | Selbsttreffer: +3 Schuld, 1 Versteinern |
| Eiferer | Status | 2 Gelb + 1 | Skill gibt 2 Schuld statt 1 |

| Blau | Typ | Kosten | Wirkung |
|---|---|---|---|
| Schutzgebet (Grundkarte) | Verteidigung | 1 Blau | 4 Block, 2 LP |
| Quellwasser | Fähigkeit | 1 Blau | 4 LP, Flut: 7 LP |
| Tränen der Reue | Fähigkeit | 1 Blau | 2 Karten, Flut: +3 LP |
| Heiliges Wasser | Fähigkeit | 1 Blau | 3 LP, +2 Schuld |
| Kelch der Erlösung | Fähigkeit | 2 Blau | 12 LP, einmal pro Kampf |
| Läuterung | Fähigkeit | 1 Blau | alle schlechten Status weg, 1 LP je Stapel |
| Reinigende Flut | Fähigkeit | 1 Blau + 1 | stärksten Status weg, +1 Segen je Stapel |
| Umkehr | Fähigkeit | 1 Blau + 1 | Gift und Brand weg, Gegner erhält so viel Gift |
| Tauwetter | Fähigkeit | 0 | Eingefroren und Kraftlos weg, 1 Karte |
| Gezeitenwechsel | Fähigkeit | 0 | Gezeit wechselt sofort, 1 Karte |
| Nebelschleier | Verteidigung | 1 Blau | 6 Block, Ebbe: 1 Stapel jedes schlechten Status weg |
| Wellenwall | Verteidigung | 1 Blau + 1 | 8 Block, +1 je 2 Segen |
| Segensschild | Verteidigung | 6 Segen | 16 Block |
| Gezeitenschlag | Angriff | 1 Blau | Ebbe: 9 Schaden; Flut: 5 Schaden, 3 LP |
| Gesegnete Klinge | Angriff | 1 Blau | 5 Schaden, ab 10 Segen doppelt |
| Brandung | Angriff | 1 Blau + 1 | allen Segen verbrauchen, Schaden = Segen ×1,5 |
| Ebbe und Flut | Status | 1 Blau + 1 | Flut-Beginn: 3 LP, Ebbe-Beginn: 3 Segen |
| Überfließen | Status | 2 Blau | Überheilung gibt doppelt Segen |
| Taufbecken | Status | 2 Blau | Status ganz entfernt: +2 Segen, Gegner +1 Schuld |
| Ewige Quelle | Status | 2 Blau + 2 | Jede Runde: 3 LP |
