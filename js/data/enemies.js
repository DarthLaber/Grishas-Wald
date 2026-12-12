/* GEGNER.
   n      : Name (gleichzeitig Dateiname für ein eigenes Bild: img/figuren/<Name>.png, z. B. „Kleiner Drache.png“)
   col    : Element (R Feuer, G Pflanze, Y Erde, B Wasser)
   hp     : LP an Station 1 (wachsen je Station, siehe combat.js → mkEnemy)
   spr    : gezeichnete Ersatzfigur, solange es kein eigenes Bild gibt
   minRow : erst ab dieser Station (sonst ab Station 1)
   pat    : Aktionen. Aktionen mit „|“ trennen, Teile einer Aktion mit „,“.
            Zu Kampfbeginn wird eine zufällige Aktion als Start gewählt, danach geht es der Reihe nach (Boss: immer ab der 1.).
            Jeder Gegner handelt 1-mal pro Runde (Boss ab halben LP 2-mal, mit „Schnell“ ebenfalls 2-mal).
   Bausteine (Zahl davor = Wert):
     Auf den Gegner selbst: Block, Heilung, Kraft, Dornen, Wut, Illusorisch, Schnell, Selbstschaden
     Auf den Spieler:       Schaden (3 Schaden oder 2x3 Schaden = 2 Treffer à 3), Schwach, Verwundbar, Verbrennen,
                            Ranken, Eingefroren, Gift, Kraftlos, Verwirrt, Bezirzen, Erzürnen, Zerschmettern
     Besonderes:            Brandfressen (nimmt dein Verbrennen weg und heilt sich um denselben Wert),
                            Schwachfressen (nimmt dein Schwach weg und macht so viel Schaden), Erholen (tut nichts)
   IDs (Schlüssel links) nie umbenennen. */
const ELEM = { R: ['Feuer', '#ff8a6a'], G: ['Pflanze', '#9fd66d'], Y: ['Erde', '#e8c45a'], B: ['Wasser', '#8cc8f0'] };

const ENEMIES = {
  /* Grün / Pflanze */
  dornenwicht:  { n: 'Dornenwicht', col: 'G', hp: 15, spr: 'plant', pat: '2 Dornen | 7 Block | 4 Block, 1 Dornen | 3 Schaden | 3 Dornen' },
  albtraumpilz: { n: 'Albtraumpilz', col: 'G', hp: 20, spr: 'shroomViolet', minRow: 5, pat: '10 Block | 3 Schaden, 2 Schwach | 5 Block, 2 Verwundbar | 2x3 Schaden | 6 Block' },
  rankenwerk:   { n: 'Rankenwerk', col: 'G', hp: 20, spr: 'plantDark', minRow: 5, pat: '2 Ranken | 3x2 Schaden | 8 Block | 4 Block, 2 Ranken | 4 Schaden, 1 Ranken' },
  sporenpilz:   { n: 'Sporenpilz', col: 'G', hp: 16, spr: 'shroom', pat: '3 Schwach, 5 Block | 10 Block | 2x2 Schaden, 4 Block | 5 Schwach, 2 Verwundbar | Schwachfressen' },
  aetherblume:  { n: 'Ätherblume', col: 'G', hp: 20, spr: 'plantAether', minRow: 5, pat: '3 Dornen | 10 Block | 5 Block, 2 Verwundbar | 7 Block, 2 Verwundbar | 2 Illusorisch' },
  /* Rot / Feuer */
  glutwicht:    { n: 'Glutwicht', col: 'R', hp: 15, spr: 'flameFire', pat: '2 Verbrennen | 2x2 Schaden, 1 Verbrennen | 4 Verbrennen, 2 Selbstschaden | 3x2 Schaden | 4 Verbrennen' },
  aschewolf:    { n: 'Aschenwolf', col: 'R', hp: 20, spr: 'wolf', minRow: 5, pat: '8 Schaden | 5 Wut | 2x4 Schaden, 1 Verbrennen | 7x1 Schaden | Erholen | 8 Schaden, 3 Verbrennen' },
  verzehrer:    { n: 'Verzehrer', col: 'R', hp: 20, spr: 'blobFire', minRow: 5, pat: '5 Verbrennen | 3 Schaden, 4 Block | 4 Verbrennen | Brandfressen | 2 Verbrennen, 5 Wut | 4 Schaden, 2 Verbrennen' },
  brennendesherz: { n: 'Brennendes Herz', col: 'R', hp: 18, spr: 'flameHeart', pat: '2 Schaden | 2 Verbrennen, 5 Block | 2x2 Schaden | 4 Verbrennen, 5 Block | 3x2 Schaden | 6 Verbrennen, 5 Block' },
  schaedelimp:  { n: 'Schädel-Imp', col: 'R', hp: 14, spr: 'beetleFire', pat: '3 Schaden, 3 Verwundbar | 4x2 Schaden | 8 Block, 4 Wut | 2x3 Schaden | 7 Block, 1 Kraft' },
  /* Blau / Wasser */
  bachwicht:    { n: 'Bachwicht', col: 'B', hp: 15, spr: 'flameWater', pat: '4 Block | 3 Heilung, 3 Schaden | 6 Schaden, 1 Eingefroren | 14 Heilung, 5 Block | 2 Eingefroren, 4 Schaden' },
  nixe:         { n: 'Nixe', col: 'B', hp: 18, spr: 'blob', pat: '4 Block, 4 Heilung | 2x4 Schaden | 5 Heilung, 4 Wut | 6 Schaden | Bezirzen' },
  leerenqualle: { n: 'Leerenqualle', col: 'B', hp: 14, spr: 'blobVoid', pat: '8 Schaden | 4 Block, 4 Heilung | 3 Eingefroren | 8 Heilung | 2x2 Schaden, 4 Heilung' },
  frostobelisk: { n: 'Frostobelisk', col: 'B', hp: 25, spr: 'beetleIce', minRow: 5, pat: '1 Eingefroren, 5 Block | 4 Schaden, 1 Eingefroren | 2 Eingefroren, 5 Block | 6 Schaden, 1 Eingefroren | 5 Heilung, 1 Eingefroren' },
  flusslord:    { n: 'Flusslord', col: 'B', hp: 18, spr: 'wolfWater', pat: 'Bezirzen | 8 Heilung, 4 Block | 2x5 Schaden | 4 Heilung, 4 Block | 12 Schaden | 13 Block' },
  /* Gelb / Erde */
  kieselwicht:  { n: 'Kieselwicht', col: 'Y', hp: 15, spr: 'beetle', pat: '4 Gift | 5 Block, 2 Gift | 2 Kraftlos, 3 Block | 5 Schaden, 1 Schwach | 2 Gift, 5 Block' },
  landhai:      { n: 'Landhai', col: 'Y', hp: 20, spr: 'wolfEarth', minRow: 5, pat: '8 Schaden | 2 Verwirrt, 7 Block | 10 Block | 10 Schaden | Erzürnen, 4 Schaden' },
  altertroll:   { n: 'Alter Troll', col: 'Y', hp: 25, spr: 'beetleRock', minRow: 5, pat: '5 Block, 3 Kraftlos | 12 Schaden | 4 Verwirrt, 6 Block | 2 Kraftlos, 4 Schaden | 20 Block, 2x3 Schaden' },
  erdwurm:      { n: 'Erdwurm', col: 'Y', hp: 20, spr: 'blobEarth', minRow: 5, pat: '5 Gift | 3 Gift, 7 Block | 2 Illusorisch, 10 Block | 14 Schaden, 2 Gift | 10 Block, 3 Gift' },
  gnoll:        { n: 'Gnoll', col: 'Y', hp: 17, spr: 'wolfGnoll', pat: 'Erzürnen, 10 Block | 1 Schnell, 5 Block | 2x4 Schaden, Erzürnen | 15 Block, 2 Verwirrt | 2 Kraftlos, 4 Gift' }
};

const ELITES = {
  /* Rot */
  flammenhexe:  { n: 'Feuerhexe', col: 'R', hp: 40, spr: 'witch', pat: '8 Verbrennen, 4 Block | 20 Block, 5 Verbrennen | 2x7 Schaden | 6 Verbrennen | Brandfressen, 6 Block | 16 Schaden, 5 Block' },
  kleinerdrache:{ n: 'Kleiner Drache', col: 'R', hp: 45, spr: 'golemFire', pat: '12 Schaden, 5 Block | 3x2 Schaden | 10 Verbrennen | 6 Schaden, 12 Block | 3 Schwach, 3 Kraftlos, 6 Block | 7x2 Schaden, 4 Verbrennen' },
  salaman:      { n: 'Salaman', col: 'R', hp: 38, spr: 'stagFire', pat: '3x4 Schaden, 4 Wut | 7 Schaden, 5 Block | 10 Wut, 8 Block, 2 Verbrennen | 2x4 Schaden, 8 Block | 18 Schaden, 5 Block' },
  /* Grün */
  hirsch:       { n: 'Verderbter Hirsch', col: 'G', hp: 40, spr: 'stag', pat: '12 Schaden, 5 Gift | 13 Block, 3 Gift | 1 Illusorisch, 5 Block, 7 Schaden | 20 Block, 4 Gift | 2 Schwach, 2 Verwundbar, 3 Gift' },
  rankia:       { n: 'Rankia', col: 'G', hp: 36, spr: 'witchGreen', pat: '3 Ranken, 20 Block | 13 Schaden, 2 Schwach | 2 Ranken, 12 Block | 10 Schaden, 2 Schwach | 5 Ranken, 10 Block' },
  druide:       { n: 'Verdorbener Druide', col: 'G', hp: 42, spr: 'witchDruid', pat: '5 Dornen, 10 Block | 4 Gift, 10 Block | 2 Dornen, 2 Gift, 5 Schaden | 3 Gift, 10 Block | Erzürnen, 5 Block' },
  /* Blau */
  eisschlange:  { n: 'Eisschlange', col: 'B', hp: 35, spr: 'stagIce', pat: '3 Eingefroren, 5 Block | 12 Schaden, 2 Eingefroren | 20 Block, 1 Eingefroren | 2x4 Schaden, 2 Eingefroren | 5 Eingefroren, 13 Heilung' },
  banshee:      { n: 'Banshee', col: 'B', hp: 33, spr: 'witchBanshee', pat: '10 Heilung, 1 Illusorisch | 7 Block, 8 Schaden | 3 Schwach, 3 Verwundbar, 3 Kraftlos | 10 Heilung, 2 Illusorisch | 4x4 Schaden, 1 Illusorisch' },
  nea:          { n: 'Gefrorene Nea', col: 'B', hp: 30, spr: 'witchIce', pat: '2 Eingefroren, 15 Block, 2 Schaden | 3 Eingefroren, 14 Heilung, 2 Schaden | 2 Eingefroren, 10 Block, 3 Schaden | 1 Eingefroren, 15 Schaden | 20 Block, 10 Heilung' },
  /* Gelb */
  erdrutsch:    { n: 'Lebendiger Erdrutsch', col: 'Y', hp: 35, spr: 'golem', pat: '10 Schaden, 3 Verwirrt | 20 Block, 3 Kraftlos | 2x8 Schaden, 2 Schwach | 3x4 Schaden, 3 Verwundbar | 4 Verwirrt, 15 Block, 2x3 Schaden' },
  schlund:      { n: 'Nimmersatter Schlund', col: 'Y', hp: 30, spr: 'golemMaw', pat: '15 Block, 2 Kraftlos | 10 Block, 2 Schwach | 18 Block, 2 Verwirrt, 2 Schwach | 25 Block | 25 Schaden' },
  erzpaladin:   { n: 'Gefallener Erz-Paladin', col: 'Y', hp: 30, spr: 'golemSteel', pat: '2x3 Schaden, 15 Block | 2 Schwach, 2 Verwirrt, 7 Block | 8 Schaden, 3 Verwirrt | 10 Gift, 10 Block | 12 Heilung, 10 Block' }
};

const BOSSES = {
  wurzelkoenig: { n: 'Der Wurzelkönig', col: 'G', hp: 140, spr: 'boss', intro: 'Der Wurzelkönig erwacht', rage: 'Der König rast!',
    pat: [[{ t: 'blk', v: 14 }, { t: 'str', v: 2 }], [{ t: 'atk', v: 7, n: 2 }], [{ t: 'brk' }, { t: 'atk', v: 10 }], [{ t: 'weak', v: 2 }, { t: 'vul', v: 2 }], [{ t: 'atk', v: 18 }], [{ t: 'heal', v: 10 }, { t: 'blk', v: 8 }]] }
};

/* Übersetzt die Aktions-Texte oben in Spiel-Daten. Unbekannte Wörter melden sich als Fehler. */
const ENEMY_WORDS = {
  schaden: 'atk', block: 'blk', heilung: 'heal', kraft: 'str', schwach: 'weak', 'schwäche': 'weak', verwundbar: 'vul', verbrennen: 'burn',
  dornen: 'ethorns', wut: 'ewut', illusorisch: 'illu', schnell: 'fast', selbstschaden: 'self',
  ranken: 'ranken', ranke: 'ranken', eingefroren: 'frost', gift: 'poison', kraftlos: 'kraftlos', verwirrt: 'confuse',
  bezirzen: 'charm', 'erzürnen': 'enrage', 'erzürnt': 'enrage', zerschmettern: 'brk',
  brandfressen: 'eatburn', schwachfressen: 'eatweak', erholen: 'rest'
};
function parsePat(key, txt) {
  if (Array.isArray(txt)) return txt;
  return txt.split('|').map(act => act.split(',').map(part => {
    const m = part.trim().match(/^(?:(\d+)\s*x\s*)?(\d+)?\s*([\p{L}-]+)$/iu);
    const t = m && ENEMY_WORDS[m[3].toLowerCase()];
    if (!t) throw new Error(`Gegner ${key}: unbekannte Aktion „${part.trim()}“`);
    const e = { t, v: m[2] ? +m[2] : 0 };
    if (m[1]) e.n = +m[1];
    return e;
  }));
}
[ENEMIES, ELITES, BOSSES].forEach(pool => Object.entries(pool).forEach(([k, D]) => { D.pat = parsePat(k, D.pat); }));
