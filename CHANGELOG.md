# Änderungen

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
