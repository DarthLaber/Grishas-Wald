/* Grundwerkzeuge und globaler Spielzustand.
   Alle Skripte sind klassische <script>-Dateien (kein Build-Schritt). Top-Level-const/let/function sind dateiübergreifend sichtbar. */
const $ = s => document.querySelector(s);
const app = $('#app'), fx = $('#fx');
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const wpick = b => { let t = b.reduce((s, x) => s + x[1], 0), r = Math.random() * t; for (const [x, w] of b) { if ((r -= w) < 0) return x; } return b[0][0]; };

/* Zustand: run = aktueller Lauf (wird gespeichert), C = aktueller Kampf (nicht gespeichert), UID = fortlaufende Karten-ID */
let UID = 1, run = null, C = null;

/* Farben der Mana-/Kartenfarben. Reihenfolge = Anzeige-Reihenfolge. */
const COLORS = { R: { n: 'Rot', gem: 'gemR' }, G: { n: 'Grün', gem: 'gemG' }, B: { n: 'Blau', gem: 'gemB' }, Y: { n: 'Gelb', gem: 'gemGold' } };
