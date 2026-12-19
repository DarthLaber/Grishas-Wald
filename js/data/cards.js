/* KARTEN.
   id (Schlüssel) NIE ändern – Spielstände speichern Karten über die id.
   n     : Name                    c    : Farbe (R, G, B, Y) oder Mischfarbe wie 'RG'
   t     : atk | def | skill | mana cost : {R:1, G:1, A:1}  A = beliebige Farbe
   fx    : Effekt-Bausteine aus effects.js (Reihenfolge = Ausführungsreihenfolge)
   basic : true = Grundkarte, erscheint nicht als Belohnung
   combo : true = Kombokarte von Haus aus (siehe COMBO_BONUS in combat.js)
   status: true = Statuskarte: wirkt bis Kampfende und ist danach für diesen Kampf weg (nicht auf die Ablage)
   wut   : Zahl = kostet zusätzlich so viel Wut (ohne genug Wut nicht spielbar)
   noWut : true = gibt keine Wut über Kampfeslust (Zornesentladung)
   segen : Zahl = kostet zusätzlich so viel Segen (Paladin, ohne genug Segen nicht spielbar)
   once  : true = verschwindet nach dem Ausspielen für den Rest des Kampfes (wie Statuskarte, aber kein Dauer-Effekt)
   Mana-Karten (t:'mana') haben keine Kosten und keine fx: sie geben jede Runde 1 Mana ihrer Farbe. */
const TYPE = { atk: 'Angriff', def: 'Verteidigung', skill: 'Fähigkeit', mana: 'Mana' };

const CARDS = {
  /* --- Quellen (Mana) --- */
  manaR: { n: 'Glutquelle', c: 'R', t: 'mana', cost: {}, fx: [] },
  manaG: { n: 'Moosquelle', c: 'G', t: 'mana', cost: {}, fx: [] },
  manaB: { n: 'Nebelquelle', c: 'B', t: 'mana', cost: {}, fx: [] },
  manaY: { n: 'Bernsteinquelle', c: 'Y', t: 'mana', cost: {}, fx: [] },

  /* --- Rot: schnelle Angriffe, Wut --- */
  schlag:      { n: 'Schlag', c: 'R', t: 'atk', cost: { R: 1 }, basic: true, fx: [{ do: 'dmg', v: 8 }] },
  doppelhieb:  { n: 'Doppelhieb', c: 'R', t: 'atk', cost: { R: 1 }, fx: [{ do: 'dmg', v: 6, hits: 2 }] },
  stoss:       { n: 'Rasender Stoß', c: 'R', t: 'atk', cost: {}, fx: [{ do: 'dmg', v: 6 }, { do: 'wut', v: 1 }] },
  blutrausch:  { n: 'Blutrausch', c: 'R', t: 'atk', cost: { R: 1, A: 1 }, fx: [{ do: 'dmg', v: 15 }] },
  wutschrei:   { n: 'Wutschrei', c: 'R', t: 'skill', cost: { R: 1 }, fx: [{ do: 'wut', v: 3 }, { do: 'draw', v: 1 }] },
  wirbel:      { n: 'Klingen­wirbel', c: 'R', t: 'atk', cost: { R: 2 }, fx: [{ do: 'dmg', v: 5, hits: 4 }] },
  schlitzen:   { n: 'Aufschlitzen', c: 'R', t: 'atk', cost: { R: 1 }, fx: [{ do: 'dmg', v: 7 }, { do: 'enemyVul', v: 2 }] },
  raserei:     { n: 'Raserei', c: 'R', t: 'skill', cost: { R: 1, A: 1 }, fx: [{ do: 'str', v: 2 }] },
  hinrichtung: { n: 'Hinrichtung', c: 'R', t: 'atk', cost: { R: 2, A: 1 }, fx: [{ do: 'dmgLowHp', v: 20, bonus: 8 }] },
  trotz:       { n: 'Trotziger Schild', c: 'R', t: 'def', cost: { R: 1 }, fx: [{ do: 'block', v: 6 }, { do: 'trotz' }] },
  konzwut:     { n: 'Konzen­trierte Wut', c: 'R', t: 'skill', cost: { R: 2 }, fx: [{ do: 'konz', v: 3 }] },
  /* Rot: Kombokarten */
  eroeffnung:  { n: 'Eröffnung', c: 'R', t: 'atk', cost: {}, combo: true, fx: [{ do: 'dmg', v: 4 }] },
  folgeangriff:{ n: 'Folge­angriff', c: 'R', t: 'atk', cost: { R: 1 }, combo: true, fx: [{ do: 'dmg', v: 6 }] },
  finte:       { n: 'Finte', c: 'R', t: 'def', cost: { R: 1 }, combo: true, fx: [{ do: 'block', v: 5 }] },
  endstoss:    { n: 'Endstoß', c: 'R', t: 'atk', cost: { R: 1, A: 1 }, combo: true, fx: [{ do: 'dmg', v: 9 }] },
  faustschlag: { n: 'Faustschlag', c: 'R', t: 'atk', cost: {}, combo: true, fx: [{ do: 'dmg', v: 4 }, { do: 'enemyWeak', v: 1 }] },
  fussfeger:   { n: 'Fußfeger', c: 'R', t: 'atk', cost: { R: 1 }, combo: true, fx: [{ do: 'dmg', v: 5 }, { do: 'enemyVul', v: 1 }] },
  /* Rot: weitere */
  blutgeleckt: { n: 'Blut geleckt', c: 'R', t: 'skill', cost: { R: 1 }, fx: [{ do: 'blutgeleckt', heal: 5, wut: 2, alt: 1 }] },
  spalten:     { n: 'Spalten', c: 'R', t: 'skill', cost: { R: 1 }, fx: [{ do: 'spalten' }] },
  /* Rot: Wut-Build und Kombo (0.11.0) */
  kettenhieb:  { n: 'Kettenhieb', c: 'R', t: 'atk', cost: {}, combo: true, fx: [{ do: 'dmg', v: 4 }, { do: 'wut', v: 1 }] },
  zornparade:  { n: 'Zornige Parade', c: 'R', t: 'def', cost: {}, combo: true, fx: [{ do: 'block', v: 4 }, { do: 'wut', v: 2 }] },
  anlauf:      { n: 'Anlauf', c: 'R', t: 'skill', cost: { R: 1 }, fx: [{ do: 'anlauf' }] },
  schlussakkord:{ n: 'Schluss­akkord', c: 'R', t: 'atk', cost: { R: 1, A: 1 }, combo: true, fx: [{ do: 'finale', v: 8, per: 4 }] },
  entladung:   { n: 'Zornes­entladung', c: 'R', t: 'atk', cost: { R: 1, A: 1 }, noWut: true, fx: [{ do: 'entladung', v: 3 }] },
  blutschild:  { n: 'Blutiger Schild', c: 'R', t: 'def', cost: {}, wut: 5, fx: [{ do: 'block', v: 18 }] },
  wutopfer:    { n: 'Wutopfer', c: 'R', t: 'skill', cost: {}, wut: 4, fx: [{ do: 'draw', v: 2 }, { do: 'manaGain', col: 'R', v: 1 }] },
  zorn:        { n: 'Unbändiger Zorn', c: 'R', t: 'skill', cost: { R: 2, A: 1 }, status: true, fx: [{ do: 'zorn' }] },
  berserker:   { n: 'Berserker', c: 'R', t: 'skill', cost: { R: 2 }, status: true, fx: [{ do: 'berserk' }] },
  siedepunkt:  { n: 'Siedepunkt', c: 'R', t: 'skill', cost: { R: 1 }, fx: [{ do: 'siede', min: 10, alt: 3 }] },
  wahrerkrieger:{ n: 'Wahrer Krieger', c: 'R', t: 'skill', cost: { R: 2, A: 2 }, status: true, fx: [{ do: 'krieger' }] },

  /* --- Grün: Verteidigung, Dornen --- */
  abwehr:      { n: 'Abwehr', c: 'G', t: 'def', cost: { G: 1 }, basic: true, fx: [{ do: 'block', v: 7 }] },
  rinde:       { n: 'Rindenhaut', c: 'G', t: 'def', cost: { G: 1, A: 1 }, fx: [{ do: 'block', v: 13 }] },
  dornenkleid: { n: 'Dornenkleid', c: 'G', t: 'skill', cost: { G: 1 }, fx: [{ do: 'thorns', v: 3 }] },
  wurzelgriff: { n: 'Wurzelgriff', c: 'G', t: 'def', cost: { G: 1 }, fx: [{ do: 'block', v: 8 }, { do: 'enemyWeak', v: 1 }] },
  waldruhe:    { n: 'Waldruhe', c: 'G', t: 'def', cost: { G: 2 }, fx: [{ do: 'block', v: 18 }] },
  moos:        { n: 'Moos­geflecht', c: 'G', t: 'def', cost: {}, fx: [{ do: 'block', v: 5 }, { do: 'draw', v: 1 }] },
  schildramme: { n: 'Schildramme', c: 'G', t: 'atk', cost: { G: 1, A: 1 }, fx: [{ do: 'dmgFromBlock', pct: 50 }] },
  dornenhieb:  { n: 'Dornenhieb', c: 'G', t: 'atk', cost: { G: 1 }, fx: [{ do: 'dmg', v: 6 }, { do: 'thorns', v: 2 }] },
  /* Grün: weitere (0.9.0) */
  verfestigen: { n: 'Verfestigen', c: 'G', t: 'skill', cost: { G: 1, A: 1 }, status: true, fx: [{ do: 'festig', v: 5 }] },
  dornenschuss:{ n: 'Dornen­schuss', c: 'G', t: 'atk', cost: { G: 1 }, fx: [{ do: 'dmg', v: 5, hits: 2 }] },
  barrikade:   { n: 'Barrikade', c: 'G', t: 'def', cost: { G: 1, A: 1 }, fx: [{ do: 'blockDouble' }] },
  reinigung:   { n: 'Reinigung', c: 'G', t: 'skill', cost: { G: 1, A: 1 }, fx: [{ do: 'cleanse' }] },
  eichenhaut:  { n: 'Eichenhaut', c: 'G', t: 'skill', cost: { G: 2 }, fx: [{ do: 'oak', v: 3 }] },
  dornenhaut:  { n: 'Dornenhaut', c: 'G', t: 'skill', cost: { G: 2 }, fx: [{ do: 'blockToThorns', pct: 50 }] },
  /* Grün: Ausdauer (0.10.0) */
  jahresringe: { n: 'Jahresringe', c: 'G', t: 'skill', cost: { G: 1, A: 1 }, status: true, fx: [{ do: 'ringe', v: 1 }] },
  moospolster: { n: 'Moos­polster', c: 'G', t: 'def', cost: {}, fx: [{ do: 'blockPerTurn', v: 4, max: 6 }] },
  geduld:      { n: 'Geduld', c: 'G', t: 'skill', cost: { G: 1 }, fx: [{ do: 'geduld' }] },
  stachelwall: { n: 'Stachel­wall', c: 'G', t: 'def', cost: { G: 1, A: 1 }, fx: [{ do: 'block', v: 12 }, { do: 'thorns', v: 2 }] },
  verwurzelt:  { n: 'Verwurzelt', c: 'G', t: 'skill', cost: { G: 2, A: 1 }, status: true, fx: [{ do: 'wurzel', v: 2 }] },
  tiefewurzeln:{ n: 'Tiefe Wurzeln', c: 'G', t: 'skill', cost: { G: 2 }, status: true, fx: [{ do: 'tiefwurzel' }] },
  borkenschutz:{ n: 'Borken­schutz', c: 'G', t: 'skill', cost: { G: 2 }, status: true, fx: [{ do: 'borke' }] },
  dornenwucht: { n: 'Dornen­wucht', c: 'G', t: 'atk', cost: { G: 1 }, fx: [{ do: 'dmgFromThorns', pct: 200 }] },
  lebenssaft:  { n: 'Lebenssaft', c: 'G', t: 'skill', cost: { G: 2 }, once: true, fx: [{ do: 'saft', per: 5 }] },
  uralteeiche: { n: 'Uralte Eiche', c: 'G', t: 'skill', cost: { G: 3, A: 1 }, status: true, fx: [{ do: 'eiche', v: 2 }] },
  absolut:     { n: 'Absolute Vertei­digung', c: 'G', t: 'def', cost: { G: 2, A: 2 }, fx: [{ do: 'block', v: 52 }, { do: 'thorns', v: 5 }, { do: 'absolut' }] },

  /* --- Gelb (Paladin): Kontrolle und Zermürben – fast jede Karte gibt Schuld --- */
  richtschwert:  { n: 'Richt­schwert', c: 'Y', t: 'atk', cost: { Y: 1 }, basic: true, fx: [{ do: 'dmg', v: 4 }, { do: 'enemyWeak', v: 1 }] },
  bernsteinstaub:{ n: 'Bernstein­staub', c: 'Y', t: 'skill', cost: { Y: 1 }, fx: [{ do: 'enemyPoison', v: 4 }] },
  zermuerben:    { n: 'Zermürben', c: 'Y', t: 'atk', cost: {}, fx: [{ do: 'dmg', v: 2 }, { do: 'enemyPoison', v: 2 }] },
  laehmhieb:     { n: 'Lähmender Hieb', c: 'Y', t: 'atk', cost: { Y: 1 }, fx: [{ do: 'dmg', v: 5 }, { do: 'enemyPetrify', v: 1 }] },
  broeckeln:     { n: 'Bröckeln', c: 'Y', t: 'atk', cost: { Y: 1 }, fx: [{ do: 'dmgPerStatus', v: 4, per: 3 }] },
  trugbild:      { n: 'Trugbild', c: 'Y', t: 'skill', cost: {}, fx: [{ do: 'enemyConfuse', v: 1 }, { do: 'draw', v: 1 }] },
  sandsturm:     { n: 'Sandsturm', c: 'Y', t: 'skill', cost: { Y: 1, A: 1 }, fx: [{ do: 'enemyConfuse', v: 2 }, { do: 'enemyWeak', v: 2 }] },
  treibsand:     { n: 'Treibsand', c: 'Y', t: 'skill', cost: { Y: 1 }, fx: [{ do: 'enemyVul', v: 2 }, { do: 'enemyPetrify', v: 1 }] },
  fesselschwur:  { n: 'Fesselnder Schwur', c: 'Y', t: 'skill', cost: { Y: 1, A: 1 }, fx: [{ do: 'enemyPetrify', v: 2 }, { do: 'enemyWeak', v: 1 }] },
  schuldspruch:  { n: 'Schuld­spruch', c: 'Y', t: 'skill', cost: { Y: 1 }, fx: [{ do: 'guilt', v: 3 }] },
  offenbarung:   { n: 'Offen­barung', c: 'Y', t: 'skill', cost: { Y: 1 }, fx: [{ do: 'drawPerStatus', max: 3 }] },
  aetzwahrheit:  { n: 'Ätzende Wahrheit', c: 'Y', t: 'skill', cost: { Y: 2 }, fx: [{ do: 'poisonDouble' }] },
  gottesurteil:  { n: 'Gottes­urteil', c: 'Y', t: 'atk', cost: { Y: 2 }, fx: [{ do: 'gottesurteil', per: 2 }] },
  letztesurteil: { n: 'Letztes Urteil', c: 'Y', t: 'atk', cost: { Y: 2, A: 2 }, fx: [{ do: 'dmgFromPoison', x: 3 }] },
  bernsteinschild:{ n: 'Bernstein­schild', c: 'Y', t: 'def', cost: { Y: 1 }, fx: [{ do: 'block', v: 6 }, { do: 'bernschild' }] },
  staubmantel:   { n: 'Staub­mantel', c: 'Y', t: 'def', cost: { Y: 1, A: 1 }, fx: [{ do: 'block', v: 9 }, { do: 'enemyConfuse', v: 1 }] },
  schleichgift:  { n: 'Schleichendes Gift', c: 'Y', t: 'skill', cost: { Y: 1, A: 1 }, status: true, fx: [{ do: 'schleich' }] },
  bannkreis:     { n: 'Bannkreis', c: 'Y', t: 'skill', cost: { Y: 2 }, status: true, fx: [{ do: 'bannkreis', v: 1 }] },
  sturz:         { n: 'Sturz der Hochmütigen', c: 'Y', t: 'skill', cost: { Y: 2 }, status: true, fx: [{ do: 'sturz' }] },
  eiferer:       { n: 'Eiferer', c: 'Y', t: 'skill', cost: { Y: 2, A: 1 }, status: true, fx: [{ do: 'eiferer' }] },

  /* --- Blau (Paladin): Gezeiten, Überheilung (Segen), Läutern --- */
  schutzgebet:   { n: 'Schutz­gebet', c: 'B', t: 'def', cost: { B: 1 }, basic: true, fx: [{ do: 'block', v: 4 }, { do: 'heal', v: 2 }] },
  quellwasser:   { n: 'Quell­wasser', c: 'B', t: 'skill', cost: { B: 1 }, fx: [{ do: 'healTide', v: 4, flut: 7 }] },
  traenen:       { n: 'Tränen der Reue', c: 'B', t: 'skill', cost: { B: 1 }, fx: [{ do: 'draw', v: 2 }, { do: 'healFlut', v: 3 }] },
  heiligwasser:  { n: 'Heiliges Wasser', c: 'B', t: 'skill', cost: { B: 1 }, fx: [{ do: 'heal', v: 3 }, { do: 'guilt', v: 2 }] },
  kelch:         { n: 'Kelch der Erlösung', c: 'B', t: 'skill', cost: { B: 2 }, once: true, fx: [{ do: 'heal', v: 12 }] },
  laeuterung:    { n: 'Läuterung', c: 'B', t: 'skill', cost: { B: 1 }, fx: [{ do: 'laeutern', per: 1 }] },
  reinflut:      { n: 'Reinigende Flut', c: 'B', t: 'skill', cost: { B: 1, A: 1 }, fx: [{ do: 'reinflut', per: 1 }] },
  umkehr:        { n: 'Umkehr', c: 'B', t: 'skill', cost: { B: 1, A: 1 }, fx: [{ do: 'umkehr' }] },
  tauwetter:     { n: 'Tauwetter', c: 'B', t: 'skill', cost: {}, fx: [{ do: 'tauwetter' }, { do: 'draw', v: 1 }] },
  gezeitenwechsel:{ n: 'Gezeiten­wechsel', c: 'B', t: 'skill', cost: {}, fx: [{ do: 'tideSwap' }, { do: 'draw', v: 1 }] },
  nebelschleier: { n: 'Nebel­schleier', c: 'B', t: 'def', cost: { B: 1 }, fx: [{ do: 'block', v: 6 }, { do: 'cleanseEbbe' }] },
  wellenwall:    { n: 'Wellenwall', c: 'B', t: 'def', cost: { B: 1, A: 1 }, fx: [{ do: 'blockPerSegen', v: 8, per: 2 }] },
  segensschild:  { n: 'Segens­schild', c: 'B', t: 'def', cost: {}, segen: 6, fx: [{ do: 'block', v: 16 }] },
  gezeitenschlag:{ n: 'Gezeiten­schlag', c: 'B', t: 'atk', cost: { B: 1 }, fx: [{ do: 'tideStrike', ebbe: 9, flut: 5, heal: 3 }] },
  segensklinge:  { n: 'Gesegnete Klinge', c: 'B', t: 'atk', cost: { B: 1 }, fx: [{ do: 'dmgSegen', v: 5, min: 10 }] },
  brandung:      { n: 'Brandung', c: 'B', t: 'atk', cost: { B: 1, A: 1 }, fx: [{ do: 'brandung', pct: 150 }] },
  ebbeflut:      { n: 'Ebbe und Flut', c: 'B', t: 'skill', cost: { B: 1, A: 1 }, status: true, fx: [{ do: 'ebbeflut', heal: 3, segen: 3 }] },
  ueberfliessen: { n: 'Über­fließen', c: 'B', t: 'skill', cost: { B: 2 }, status: true, fx: [{ do: 'ueberfl' }] },
  taufbecken:    { n: 'Tauf­becken', c: 'B', t: 'skill', cost: { B: 2 }, status: true, fx: [{ do: 'taufe' }] },
  ewigequelle:   { n: 'Ewige Quelle', c: 'B', t: 'skill', cost: { B: 2, A: 2 }, status: true, fx: [{ do: 'ewig', v: 3 }] },

  /* --- Mischkarten --- */
  wildwurzel:  { n: 'Wilde Wurzel', c: 'RG', t: 'atk', cost: { R: 1, G: 1 }, fx: [{ do: 'dmg', v: 10 }, { do: 'block', v: 10 }] },
  /* Mischkarten: Wut trifft Verteidigung (0.12.0) */
  stachelfaust:{ n: 'Stachel­faust', c: 'RG', t: 'atk', cost: { R: 1, G: 1 }, combo: true, fx: [{ do: 'dmg', v: 5 }, { do: 'thorns', v: 1 }] },
  wutpanzer:   { n: 'Wutpanzer', c: 'RG', t: 'def', cost: { R: 1, G: 1 }, fx: [{ do: 'blockPlusWut', v: 6 }] },
  zornwall:    { n: 'Zorniger Wall', c: 'RG', t: 'def', cost: { G: 1 }, wut: 5, fx: [{ do: 'block', v: 14 }, { do: 'thorns', v: 3 }] },
  rueckschlag: { n: 'Rück­schlag', c: 'RG', t: 'skill', cost: { R: 1, G: 1 }, status: true, fx: [{ do: 'rueck', v: 1 }] },
  eisernzorn:  { n: 'Eiserner Zorn', c: 'RG', t: 'skill', cost: { R: 2, G: 2 }, status: true, fx: [{ do: 'eisernzorn', min: 10 }] }
};

/* SCHMIEDE-MODIFIKATOREN: Karte wird stärker, hat aber einen Nachteil. Optik: CSS-Klasse .m-<id> */
const MODS = {
  schwer: { n: 'Schwer', m: 1.5, d: 'Werte ×1,5, kostet aber 1 beliebiges Mana mehr.' },
  blut:   { n: 'Blutpreis', m: 1.5, d: 'Werte ×1,5, aber du verlierst beim Ausspielen 3 LP.' },
  einmal: { n: 'Einmalig', m: 2, d: 'Werte ×2, aber die Karte wird nach dem Ausspielen für den Rest des Kampfes verbannt.' },
  kombo:  { n: 'Kombo', m: 0.4, d: 'Werte ×0,4, dafür wird die Karte zur Kombokarte.' },
  leicht: { n: 'Leicht', m: 0.7, d: 'Werte ×0,7, kostet aber 1 Mana weniger (zuerst beliebiges).' },
  heiss:  { n: 'Heißblütig', m: 1, d: 'Gibt beim Ausspielen zusätzlich 1 Wut. Bleibt nicht auf der Hand: Am Ende deiner Runde wird sie abgeworfen.' }
};
/* Welche Modifikatoren die Schmiede einer Karte anbieten darf. */
function modAllowed(c, mod) {
  const d = CARDS[c.id], k = costOf(c), total = Object.values(k).reduce((a, b) => a + b, 0);
  const hasVals = d.fx.some(e => (EFFECTS[e.do].scale || []).some(x => e[x]));
  if (mod === 'kombo' && isCombo(c)) return false;
  if (mod === 'heiss' && !hero().colors.includes('R')) return false;  /* Heißblütig gibt nur Wut – nutzlos ohne Rot */
  if (mod === 'leicht' && total === 0) return false;
  /* Karten ohne Zahlenwerte (z. B. Spalten): nur Modifikatoren, deren Vorteil nicht an Werten hängt */
  if (!hasVals && ['schwer', 'blut', 'einmal', 'leicht'].includes(mod)) return false;
  return true;
}
