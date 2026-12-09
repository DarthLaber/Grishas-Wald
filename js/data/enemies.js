/* GEGNER.
   col    : Element (R Feuer, G Pflanze, Y Erde, B Wasser)
   hp     : Grund-LP (werden je Station skaliert, siehe combat.js → mkEnemy)
   spr/pal: Sprite und optionale Sprite-Variante
   minRow : erst ab dieser Station (sonst ab Station 1)
   pat    : Aktionsmuster. Jede Aktion = Liste von Effekten, wird reihum ausgeführt.
            Normale Gegner: 1 Aktion pro Runde. Elites: 2. Boss: 1, ab halben LP 2.
   Effekte: atk {v,n} Angriff (n Treffer) · blk {v} Block · str {v} Kraft · weak {v} / vul {v} Statuseffekt auf Spieler
            burn {v} Brand · heal {v} Heilung · brk halbiert Spieler-Block */
const ELEM = { R: ['Feuer', '#ff8a6a'], G: ['Pflanze', '#9fd66d'], Y: ['Erde', '#e8c45a'], B: ['Wasser', '#8cc8f0'] };

const ENEMIES = {
  glutwicht:   { n: 'Glutwicht', col: 'R', hp: 20, spr: 'flameFire', pat: [[{ t: 'atk', v: 3, n: 2 }], [{ t: 'burn', v: 3 }], [{ t: 'atk', v: 7 }]] },
  aschewolf:   { n: 'Aschewolf', col: 'R', hp: 26, spr: 'wolf', minRow: 5, pat: [[{ t: 'atk', v: 8 }], [{ t: 'str', v: 2 }, { t: 'blk', v: 4 }], [{ t: 'atk', v: 5, n: 2 }]] },
  dornling:    { n: 'Dornling', col: 'G', hp: 24, spr: 'plant', pat: [[{ t: 'atk', v: 6 }], [{ t: 'blk', v: 7 }, { t: 'weak', v: 1 }], [{ t: 'atk', v: 9 }]] },
  faulpilz:    { n: 'Faulpilz', col: 'G', hp: 30, spr: 'shroom', minRow: 5, pat: [[{ t: 'atk', v: 5 }, { t: 'blk', v: 5 }], [{ t: 'heal', v: 6 }], [{ t: 'atk', v: 4 }, { t: 'weak', v: 2 }]] },
  steinkaefer: { n: 'Steinkäfer', col: 'Y', hp: 32, spr: 'beetle', minRow: 5, pat: [[{ t: 'blk', v: 10 }], [{ t: 'atk', v: 11 }], [{ t: 'vul', v: 2 }, { t: 'atk', v: 4 }]] },
  sumpfnix:    { n: 'Sumpfnix', col: 'B', hp: 22, spr: 'blob', pat: [[{ t: 'atk', v: 6 }], [{ t: 'heal', v: 5 }, { t: 'blk', v: 4 }], [{ t: 'atk', v: 7 }, { t: 'weak', v: 1 }]] },
  irrlicht:    { n: 'Irrlicht', col: 'B', hp: 18, spr: 'flameWater', pat: [[{ t: 'atk', v: 3, n: 3 }], [{ t: 'vul', v: 2 }], [{ t: 'atk', v: 8 }]] }
};

const ELITES = {
  flammenhexe: { n: 'Flammenhexe', col: 'R', hp: 46, spr: 'witch', pat: [[{ t: 'atk', v: 6 }], [{ t: 'burn', v: 3 }], [{ t: 'atk', v: 4, n: 2 }], [{ t: 'str', v: 2 }]] },
  hirsch:      { n: 'Verderbter Hirsch', col: 'G', hp: 54, spr: 'stag', pat: [[{ t: 'atk', v: 9 }], [{ t: 'blk', v: 9 }], [{ t: 'brk' }], [{ t: 'atk', v: 5 }, { t: 'weak', v: 2 }]] },
  felsgolem:   { n: 'Felsgolem', col: 'Y', hp: 58, spr: 'golem', pat: [[{ t: 'blk', v: 12 }], [{ t: 'atk', v: 12 }], [{ t: 'brk' }], [{ t: 'vul', v: 2 }], [{ t: 'atk', v: 7 }]] }
};

const BOSSES = {
  wurzelkoenig: { n: 'Der Wurzelkönig', col: 'G', hp: 140, spr: 'boss', intro: 'Der Wurzelkönig erwacht', rage: 'Der König rast!',
    pat: [[{ t: 'blk', v: 14 }, { t: 'str', v: 2 }], [{ t: 'atk', v: 7, n: 2 }], [{ t: 'brk' }, { t: 'atk', v: 10 }], [{ t: 'weak', v: 2 }, { t: 'vul', v: 2 }], [{ t: 'atk', v: 18 }], [{ t: 'heal', v: 10 }, { t: 'blk', v: 8 }]] }
};
