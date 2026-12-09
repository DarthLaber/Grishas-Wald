/* SPEICHERN im Browser (localStorage). SAVE_VERSION erhöhen, wenn sich die Struktur von run ändert,
   und in migrate() alte Spielstände umbauen. Unbekannte Karten/Relikte werden beim Laden entfernt. */
const SAVE_KEY = 'dornenpfad_save', SAVE_VERSION = 2;
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: SAVE_VERSION, run, UID })); } catch (e) {} }
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!s || !s.run) return null;
    const r = migrate(s);
    if (!r || !HEROES[r.hero]) return null;
    r.deck = r.deck.filter(c => CARDS[c.id]);
    r.relics = r.relics.filter(k => RELICS[k]);
    UID = s.UID || 5000;
    return r;
  } catch (e) { return null; }
}
function migrate(s) {
  if (s.v === SAVE_VERSION) return s.run;
  return null; /* ältere Versionen: hier umbauen, sobald es welche gibt */
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
