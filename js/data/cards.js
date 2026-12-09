/* KARTEN.
   id (Schlüssel) NIE ändern – Spielstände speichern Karten über die id.
   n     : Name                    c    : Farbe (R, G, B, Y) oder Mischfarbe wie 'RG'
   t     : atk | def | skill | mana cost : {R:1, G:1, A:1}  A = beliebige Farbe
   fx    : Effekt-Bausteine aus effects.js (Reihenfolge = Ausführungsreihenfolge)
   basic : true = Grundkarte, erscheint nicht als Belohnung
   combo : true = Kombokarte von Haus aus (siehe COMBO_BONUS in combat.js)
   Mana-Karten (t:'mana') haben keine Kosten und keine fx: sie geben jede Runde 1 Mana ihrer Farbe. */
const TYPE = { atk: 'Angriff', def: 'Verteidigung', skill: 'Fähigkeit', mana: 'Mana' };

const CARDS = {
  /* --- Quellen (Mana) --- */
  manaR: { n: 'Glutquelle', c: 'R', t: 'mana', cost: {}, fx: [] },
  manaG: { n: 'Moosquelle', c: 'G', t: 'mana', cost: {}, fx: [] },
  manaB: { n: 'Nebelquelle', c: 'B', t: 'mana', cost: {}, fx: [] },
  manaY: { n: 'Bernsteinquelle', c: 'Y', t: 'mana', cost: {}, fx: [] },

  /* --- Rot: schnelle Angriffe, Wut --- */
  schlag:      { n: 'Schlag', c: 'R', t: 'atk', cost: { R: 1 }, basic: true, fx: [{ do: 'dmg', v: 6 }] },
  doppelhieb:  { n: 'Doppelhieb', c: 'R', t: 'atk', cost: { R: 1 }, fx: [{ do: 'dmg', v: 4, hits: 2 }] },
  stoss:       { n: 'Rasender Stoß', c: 'R', t: 'atk', cost: {}, fx: [{ do: 'dmg', v: 4 }, { do: 'wut', v: 1 }] },
  blutrausch:  { n: 'Blutrausch', c: 'R', t: 'atk', cost: { R: 1, A: 1 }, fx: [{ do: 'dmg', v: 13 }] },
  wutschrei:   { n: 'Wutschrei', c: 'R', t: 'skill', cost: { R: 1 }, fx: [{ do: 'wut', v: 3 }, { do: 'draw', v: 1 }] },
  wirbel:      { n: 'Klingen­wirbel', c: 'R', t: 'atk', cost: { R: 2 }, fx: [{ do: 'dmg', v: 3, hits: 4 }] },
  schlitzen:   { n: 'Aufschlitzen', c: 'R', t: 'atk', cost: { R: 1 }, fx: [{ do: 'dmg', v: 5 }, { do: 'enemyVul', v: 2 }] },
  raserei:     { n: 'Raserei', c: 'R', t: 'skill', cost: { R: 1, A: 1 }, fx: [{ do: 'str', v: 2 }] },
  hinrichtung: { n: 'Hinrichtung', c: 'R', t: 'atk', cost: { R: 2, A: 1 }, fx: [{ do: 'dmgLowHp', v: 18, bonus: 8 }] },
  trotz:       { n: 'Trotziger Schild', c: 'R', t: 'def', cost: { R: 1 }, fx: [{ do: 'block', v: 4 }, { do: 'trotz' }] },
  konzwut:     { n: 'Konzen­trierte Wut', c: 'R', t: 'skill', cost: { R: 2 }, fx: [{ do: 'konz', v: 3 }] },
  /* Rot: Kombokarten */
  eroeffnung:  { n: 'Eröffnung', c: 'R', t: 'atk', cost: {}, combo: true, fx: [{ do: 'dmg', v: 2 }] },
  folgeangriff:{ n: 'Folge­angriff', c: 'R', t: 'atk', cost: { R: 1 }, combo: true, fx: [{ do: 'dmg', v: 4 }] },
  finte:       { n: 'Finte', c: 'R', t: 'def', cost: { R: 1 }, combo: true, fx: [{ do: 'block', v: 3 }] },
  endstoss:    { n: 'Endstoß', c: 'R', t: 'atk', cost: { R: 1, A: 1 }, combo: true, fx: [{ do: 'dmg', v: 7 }] },

  /* --- Grün: Verteidigung, Dornen --- */
  abwehr:      { n: 'Abwehr', c: 'G', t: 'def', cost: { G: 1 }, basic: true, fx: [{ do: 'block', v: 5 }] },
  rinde:       { n: 'Rindenhaut', c: 'G', t: 'def', cost: { G: 1, A: 1 }, fx: [{ do: 'block', v: 11 }] },
  dornenkleid: { n: 'Dornenkleid', c: 'G', t: 'skill', cost: { G: 1 }, fx: [{ do: 'thorns', v: 3 }] },
  wurzelgriff: { n: 'Wurzelgriff', c: 'G', t: 'def', cost: { G: 1 }, fx: [{ do: 'block', v: 6 }, { do: 'enemyWeak', v: 1 }] },
  waldruhe:    { n: 'Waldruhe', c: 'G', t: 'def', cost: { G: 2 }, fx: [{ do: 'block', v: 16 }] },
  moos:        { n: 'Moos­geflecht', c: 'G', t: 'def', cost: {}, fx: [{ do: 'block', v: 3 }, { do: 'draw', v: 1 }] },
  schildramme: { n: 'Schildramme', c: 'G', t: 'atk', cost: { G: 1, A: 1 }, fx: [{ do: 'dmgFromBlock', pct: 50 }] },
  dornenhieb:  { n: 'Dornenhieb', c: 'G', t: 'atk', cost: { G: 1 }, fx: [{ do: 'dmg', v: 4 }, { do: 'thorns', v: 2 }] },

  /* --- Mischkarten --- */
  wildwurzel:  { n: 'Wilde Wurzel', c: 'RG', t: 'atk', cost: { R: 1, G: 1 }, fx: [{ do: 'dmg', v: 8 }, { do: 'block', v: 8 }] }
};

/* SCHMIEDE-MODIFIKATOREN: Karte wird stärker, hat aber einen Nachteil. Optik: CSS-Klasse .m-<id> */
const MODS = {
  schwer: { n: 'Schwer', m: 1.5, d: 'Werte ×1,5, kostet aber 1 beliebiges Mana mehr.' },
  blut:   { n: 'Blutpreis', m: 1.5, d: 'Werte ×1,5, aber du verlierst beim Ausspielen 3 LP.' },
  einmal: { n: 'Einmalig', m: 2, d: 'Werte ×2, aber die Karte wird nach dem Ausspielen für den Rest des Kampfes verbannt.' },
  kombo:  { n: 'Kombo', m: 0.4, d: 'Werte ×0,4, dafür wird die Karte zur Kombokarte.' }
};
