/* RELIKTE (dauerhafte Verbesserungen, z. B. nach Elite-Kämpfen).
   i    : [Sprite, Variante] fürs Symbol
   Hooks (alle optional):
     onGet()            – sofort beim Erhalten
     combatStart()      – zu Beginn jedes Kampfes (C existiert schon)
     firstTurnDraw      – Zahl: zusätzliche Karten in Runde 1
     attackMult(n)      – Faktor für Angriff Nr. n des Laufs (1 = normal)
     afterWin()         – nach jedem gewonnenen Kampf */
const RELICS = {
  blutklinge:  { n: 'Blutklinge', d: 'Jeder 10. Angriff verursacht doppelten Schaden.', i: ['sword', 'swordRed'],
                 attackMult: n => n % 10 === 0 ? 2 : 1 },
  rindenschild:{ n: 'Rindenschild', d: 'Erhalte zu Beginn der 1. Runde jedes Kampfes 3 Block.', i: ['shield', 'shieldWood'],
                 combatStart: () => { C.P.block += 3; } },
  glutherz:    { n: 'Glutherz', d: 'Beginne jeden Kampf mit 2 Wut.', i: ['heart', 'heartOrange'],
                 combatStart: () => { C.P.wut += 2; } },
  moosamulett: { n: 'Moosamulett', d: 'Heile nach jedem gewonnenen Kampf 4 LP.', i: ['gem', 'gemG'],
                 afterWin: () => { run.hp = Math.min(run.max, run.hp + 4); } },
  funke:       { n: 'Erster Funke', d: 'Ziehe in der 1. Runde jedes Kampfes 1 Karte mehr.', i: ['spark', null], firstTurnDraw: 1 },
  eisenherz:   { n: 'Eisenherz', d: '+8 maximale LP (sofort).', i: ['heart', 'heartSteel'],
                 onGet: () => { run.max += 8; run.hp += 8; } },
  dornenkrone: { n: 'Dornenkrone', d: 'Beginne jeden Kampf mit 2 Dornen.', i: ['crown', 'crownGreen'],
                 combatStart: () => { C.P.thorns += 2; } },
  fokusring:   { n: 'Fokusring', d: 'Deine Kombo steigt bis 4. Bonus: 2. Kombokarte ×1,9, 3. Karte ×2,7, ab der 4. Karte ×3.', i: ['ring', null] },
  eisernerwille:{ n: 'Eiserner Wille', d: 'Deine Kombo verfällt nicht mehr am Ende der Runde.', i: ['shield', null] },
  wildsamen:   { n: 'Wildsamen', d: 'Zu Beginn jedes Kampfes liegt bereits eine Mana-Karte aus deinem Deck im Spiel.', i: ['gem', 'gemGold'],
                 combatStart: () => { const i = C.draw.findIndex(c => CARDS[c.id].t === 'mana'); if (i >= 0) C.field.push(C.draw.splice(i, 1)[0]); } }
};
const hasR = k => run.relics.includes(k);
/* Ruft einen Hook bei allen Relikten des Laufs auf. */
function relicHook(name, ...args) { for (const k of run.relics) { const f = RELICS[k] && RELICS[k][name]; if (typeof f === 'function') f(...args); } }
function relicSum(name) { return run.relics.reduce((s, k) => s + (typeof RELICS[k][name] === 'number' ? RELICS[k][name] : 0), 0); }
function relicMult(name, ...args) { return run.relics.reduce((m, k) => m * (typeof RELICS[k][name] === 'function' ? RELICS[k][name](...args) : 1), 1); }
