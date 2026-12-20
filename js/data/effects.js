/* EFFEKT-BAUSTEINE für Karten.
   Eine Karte besteht aus einer Liste von Effekten, z. B. fx:[{do:'dmg',v:6},{do:'wut',v:1}].
   Jeder Baustein beschreibt:
     scale : welche Zahlenwerte von Schmiede-Modifikatoren (×1,5 / ×2) mitwachsen
     run   : was beim Ausspielen passiert (g = Kampf-API aus combat.js)
     txt   : ausführlicher Text für die Kartenerklärung
     short : Kurztext auf der Karte (max. ~14 Zeichen pro Zeile)
     dmg   : (optional) Grundschaden für die Schadensvorschau
   Neuer Effekt = neuer Eintrag hier. Danach kann jede Karte ihn benutzen. */
const EFFECTS = {
  dmg: {
    scale: ['v'],
    run: (e, g) => g.attack(e.v, e.hits || 1),
    txt: e => e.hits > 1 ? `Verursache ${e.hits}-mal ${e.v} Schaden.` : `Verursache ${e.v} Schaden.`,
    short: e => `${e.v}${e.hits > 1 ? '×' + e.hits : ''} Schaden`,
    dmg: e => e.v
  },
  dmgLowHp: {
    scale: ['v', 'bonus'],
    run: (e, g) => g.attack(e.v + (C.E.hp < C.E.max / 2 ? e.bonus : 0), 1),
    txt: e => `Verursache ${e.v} Schaden. Hat der Gegner weniger als die Hälfte seiner LP: +${e.bonus} Schaden.`,
    short: e => `${e.v} (+${e.bonus})<br>Schaden`,
    dmg: e => e.v + (C && C.E.hp < C.E.max / 2 ? e.bonus : 0)
  },
  dmgFromBlock: {
    scale: ['pct'],
    run: (e, g) => g.attack(Math.floor(C.P.block * e.pct / 100), 1),
    txt: e => `Verursache Schaden in Höhe von ${e.pct} % deines aktuellen Blocks.`,
    short: e => `${e.pct} % Block<br>als Schaden`,
    dmg: e => C ? Math.floor(C.P.block * e.pct / 100) : 0
  },
  block: {
    scale: ['v'],
    run: (e, g) => g.addBlock(e.v),
    txt: e => `Erhalte ${e.v} Block.`,
    short: e => `${e.v} Block`
  },
  wut: {
    scale: ['v'],
    run: e => addWut(e.v),
    txt: e => `Erhalte ${e.v} Wut.`,
    short: e => `+${e.v} Wut`
  },
  thorns: {
    scale: ['v'],
    run: e => addThorns(e.v),
    txt: e => `Erhalte ${e.v} Dornen (höchstens ${THORNS_MAX}): Jeder gegnerische Treffer fügt dem Angreifer so viel Schaden zu (sein Block fängt zuerst ab).`,
    short: e => `+${e.v} Dornen`
  },
  str: {
    scale: ['v'],
    run: e => { C.P.str += e.v; fl('p', '+' + e.v + ' Kraft', '#f1c75b'); },
    txt: e => `Erhalte ${e.v} Kraft für diesen Kampf (+1 Schaden pro Treffer je Kraft).`,
    short: e => `+${e.v} Kraft`
  },
  draw: {
    scale: [],
    run: e => drawCards(e.v),
    txt: e => `Ziehe ${e.v} Karte${e.v > 1 ? 'n' : ''}.`,
    short: e => `+${e.v} Karte${e.v > 1 ? "n" : ""}`
  },
  enemyWeak: {
    scale: [],
    run: e => { C.E.weak += e.v; C.foeHit = true; },
    txt: e => `Der Gegner ist ${e.v} Runde${e.v > 1 ? 'n' : ''} geschwächt (−25 % Schaden).`,
    short: () => 'Schwäche'
  },
  enemyVul: {
    scale: [],
    run: e => { C.E.vul += e.v; C.foeHit = true; },
    txt: e => `Der Gegner ist ${e.v} Runde${e.v > 1 ? 'n' : ''} verwundbar (+50 % Schaden).`,
    short: () => 'Verwundbar'
  },
  konz: {
    scale: ['v'],
    run: e => { C.P.konz += e.v; fl('p', 'Konzentration', '#ff8a5a'); },
    txt: e => `Konzentrierte Wut: Ab deiner nächsten Runde erhältst du zu Beginn jeder Runde ${e.v} Wut. Verletzt dich ein Gegnerangriff (Schaden, der durch deinen Block geht), endet der Effekt.`,
    short: e => `+${e.v} Wut<br>pro Runde`
  },
  blutgeleckt: {
    scale: ['heal', 'wut', 'alt'],
    run: e => {
      if (C.E.hp / C.E.max > run.hp / run.max) {
        const v = Math.min(e.heal, run.max - run.hp); run.hp += v; fl('p', '+' + v + ' LP', '#8fe08a'); addWut(e.wut);
      } else addWut(e.alt);
    },
    txt: e => `Hat der Gegner prozentual mehr LP als du: Heile ${e.heal} LP und erhalte ${e.wut} Wut. Sonst: Erhalte ${e.alt} Wut.`,
    short: e => `Im Rückstand:<br>+${e.heal} LP +${e.wut} Wut`
  },
  spalten: {
    scale: [],
    run: () => { const E = C.E, l = E.block - Math.floor(E.block / 2); E.block -= l; fl('e', l ? '-' + l + ' Block' : 'Kein Block', '#a5cdee'); },
    txt: () => 'Halbiere den Block des Gegners.',
    short: () => 'Gegner-Block<br>halbieren'
  },
  krieger: {
    scale: [],
    run: () => { C.P.krieger++; fl('p', 'Wahrer Krieger', '#ffd76a'); },
    txt: () => 'Status bis zum Ende des Kampfes: Deine Angriffe kosten 1 Mana weniger (zuerst beliebiges Mana, nie unter 0). Mehrfach gespielt wirkt es mehrfach.',
    short: () => 'Angriffe<br>−1 Mana'
  },
  festig: {
    scale: ['v'],
    run: e => { C.P.festig += e.v; fl('p', 'Verfestigt', '#9fd66d'); },
    txt: e => `Status bis zum Ende des Kampfes: Ab deiner nächsten Runde erhältst du zu Beginn jeder Runde ${e.v} Block. Mehrfach gespielt wirkt es mehrfach.`,
    short: e => `+${e.v} Block<br>pro Runde`
  },
  blockDouble: {
    scale: [],
    run: (e, g) => { if (C.P.block > 0) g.addBlock(C.P.block); else fl('p', 'Kein Block', '#a5cdee'); },
    txt: () => 'Verdopple deinen aktuellen Block.',
    short: () => 'Block<br>verdoppeln'
  },
  cleanse: {
    scale: [],
    run: () => {
      const P = C.P;
      ['weak', 'vul', 'burn', 'poison', 'ranken', 'kraftlos', 'confuse', 'frost'].forEach(k => { P[k] = Math.floor(P[k] / 2); });
      P.charm = false; P.enrage = false; fl('p', 'Gereinigt', '#bfe8ff');
    },
    txt: () => 'Halbiere alle schlechten Statuswerte (abgerundet): Schwäche, Verwundbar, Brand, Gift, Ranken, Kraftlos, Verwirrt, Eingefroren. Bezirzt und Erzürnt verschwinden ganz.',
    short: () => 'Schlechtes<br>halbieren'
  },
  oak: {
    scale: ['v'],
    run: e => { C.P.oak += e.v; fl('p', '+' + e.v + ' Eichenhaut', '#c9a46a'); },
    txt: e => `Erhalte ${e.v} Eichenhaut: Aller Schaden gegen dich wird halbiert – aber Feuerschaden (Brand und Angriffe von Feuer-Gegnern) wird verdoppelt. Sinkt zu Beginn deiner Runde um 1.`,
    short: e => `+${e.v} Eichen-<br>haut`
  },
  blockToThorns: {
    scale: ['pct'],
    run: e => { const P = C.P, t = Math.floor(P.block * e.pct / 100); P.block = 0; fl('p', 'Block → Dornen', '#9fd66d'); addThorns(t); },
    txt: e => `Wandle deinen ganzen Block in Dornen um: Du erhältst ${e.pct === 50 ? 'die Hälfte' : e.pct + ' %'} deines Blocks als Dornen (abgerundet). Danach hast du keinen Block mehr.`,
    short: e => `Block → Dornen<br>(×${fmtX(e.pct / 100)})`
  },
  absolut: {
    scale: [],
    run: () => { C.P.absolut = true; },
    txt: () => 'Nach dem nächsten Gegnerzug werden alle deine Dornen in Block umgewandelt (1 Dorn = 1 Block).',
    short: () => ''  /* passt nicht mehr auf die Karte – steht in der Erklärung */
  },
  ringe: {
    scale: ['v'],
    run: e => { C.P.ringe += e.v; fl('p', 'Jahresringe', '#9fd66d'); },
    txt: e => `Status bis zum Ende des Kampfes: Ab deiner nächsten Runde erhältst du zu Beginn jeder Runde ${e.v} Dornen (höchstens ${THORNS_MAX}). Mehrfach gespielt wirkt es mehrfach.`,
    short: e => `+${e.v} Dornen<br>pro Runde`
  },
  blockPerTurn: {
    scale: ['v'],
    run: (e, g) => g.addBlock(e.v + Math.min(e.max, C.turn)),
    txt: e => `Erhalte ${e.v} Block, dazu +1 Block für jede Runde dieses Kampfes (Runde 3: +3, höchstens +${e.max}).`
      + (C ? ` Gerade: ${e.v + Math.min(e.max, C.turn)} Block.` : ''),
    short: e => `${e.v} Block<br>+1 pro Runde`
  },
  geduld: {
    scale: [],
    run: () => { const n = 1 + (C.turn >= 4) + (C.turn >= 7); drawCards(n); fl('p', '+' + n + ' Karte' + (n > 1 ? 'n' : ''), '#9fd66d'); },
    txt: () => 'Ziehe 1 Karte. Ab Runde 4 des Kampfes 2 Karten, ab Runde 7 3 Karten.',
    short: () => 'Karten ziehen<br>(mehr später)'
  },
  wurzel: {
    scale: ['v'],
    run: e => { C.P.wurzel += e.v; fl('p', 'Verwurzelt', '#9fd66d'); },
    txt: e => `Status bis zum Ende des Kampfes: Hast du nach dem Gegnerzug noch Block, erhältst du ${e.v} Dornen (höchstens ${THORNS_MAX}).`,
    short: e => `Block hält:<br>+${e.v} Dornen`
  },
  tiefwurzel: {
    scale: [],
    run: () => { C.P.tiefwurzel = true; fl('p', 'Tiefe Wurzeln', '#9fd66d'); },
    txt: () => 'Status bis zum Ende des Kampfes: Zerschmettern nimmt dir nur noch ein Viertel deines Blocks statt der Hälfte.',
    short: () => 'Zerschmettern<br>nur ¼'
  },
  borke: {
    scale: [],
    run: () => { C.P.borke = true; fl('p', 'Borkenschutz', '#9fd66d'); },
    txt: () => 'Status bis zum Ende des Kampfes: Dein Block fängt auch Gift ab.',
    short: () => 'Block fängt<br>Gift ab'
  },
  dmgFromThorns: {
    scale: ['pct'],
    run: (e, g) => g.attack(Math.floor(C.P.thorns * e.pct / 100), 1),
    txt: e => `Verursache Schaden in Höhe von ${e.pct === 200 ? 'doppelt so viel wie deine' : e.pct + ' % deiner'} Dornen.`,
    short: e => `${e.pct === 200 ? '2× Dornen' : e.pct + ' % Dornen'}<br>als Schaden`,
    dmg: e => C ? Math.floor(C.P.thorns * e.pct / 100) : 0
  },
  saft: {
    scale: [],
    run: e => { const v = Math.min(Math.floor(C.P.block / e.per), run.max - run.hp); run.hp += v; fl('p', '+' + v + ' LP', '#8fe08a'); },
    txt: e => `Heile 1 LP je ${e.per} Block, den du hast. Dein Block bleibt.` + (C ? ` Gerade: ${Math.floor(C.P.block / e.per)} LP.` : ''),
    short: e => `1 LP je<br>${e.per} Block`
  },
  eiche: {
    scale: ['v'],
    run: e => { C.P.eiche += e.v; fl('p', 'Uralte Eiche', '#9fd66d'); },
    txt: e => `Status bis zum Ende des Kampfes: Kraftlos wirkt nicht mehr auf dich, und jede grüne Karte, die du spielst, gibt dir ${e.v} Block.`,
    short: e => `Grüne Karte:<br>+${e.v} Block`
  },
  anlauf: {
    scale: [],
    run: () => { C.P.combo = Math.max(C.P.combo, 2); fl('p', 'Anlauf', '#ffd76a'); },
    txt: () => 'Deine nächste Kombokarte in dieser Runde wirkt, als wäre sie schon die 3. Karte einer Kombo. Spielst du vorher eine andere Karte, ist der Anlauf weg.',
    short: () => 'Nächste Kombo<br>sofort stark'
  },
  finale: {
    scale: ['v', 'per'],
    run: (e, g) => { g.attack(e.v + e.per * C.chainBefore, 1); C.P.combo = 0; C.P.chain = 0; fl('p', 'Kombo beendet', '#ffd76a'); },
    txt: e => `Verursache ${e.v} Schaden, +${e.per} Schaden für jede Kombokarte, die du direkt davor in Folge gespielt hast. Beendet danach die Kombo.`
      + (C ? ` Gerade: ${C.P.chain} Kombokarte${C.P.chain === 1 ? '' : 'n'} in Folge.` : ''),
    short: e => `${e.v} Schaden<br>+${e.per} je Kombo`,
    dmg: e => e.v + e.per * (C ? C.P.chain : 0)
  },
  entladung: {
    scale: ['v'],
    noWutBonus: true,
    run: (e, g) => { const w = C.P.wut; C.P.wut = 0; fl('p', w ? '-' + w + ' Wut' : 'Keine Wut', '#ff8a5a'); g.attack(e.v * w, 1); },
    txt: e => `Verbrauche deine ganze Wut: ${e.v} Schaden je Wutpunkt (der Wut-Bonus zählt hier nicht). Kampfeslust gibt für diese Karte keine Wut.`,
    short: e => `Alle Wut<br>×${e.v} Schaden`,
    dmg: e => C ? e.v * C.P.wut : 0
  },
  manaGain: {
    scale: [],
    run: e => { C.pool[e.col] += e.v; fl('p', '+' + e.v + ' Mana', '#ffb09a'); },
    txt: e => `Erhalte ${e.v} ${COLORS[e.col].n.toLowerCase()}es Mana für diese Runde.`,
    short: e => `+${e.v} Mana`
  },
  zorn: {
    scale: [],
    run: () => { C.P.zorn = true; fl('p', 'Unbändiger Zorn', '#ff8a5a'); },
    txt: () => `Status bis zum Ende des Kampfes: Deine Wut sinkt am Ende deines Zuges nur noch um 1 statt um ${WUT_DECAY}.`,
    short: () => 'Wut sinkt<br>langsamer'
  },
  berserk: {
    scale: [],
    run: () => { C.P.berserk = true; fl('p', 'Berserker', '#ff6a5a'); },
    txt: () => `Status bis zum Ende des Kampfes: Deine Wut kann bis ${WUT_MAX_BERSERK} steigen (statt ${WUT_MAX}). Aber jeder gegnerische Angriffstreffer macht 1 Schaden mehr.`,
    short: () => `Wut bis ${WUT_MAX_BERSERK}<br>+1 Schaden erl.`
  },
  siede: {
    scale: ['alt'],
    run: e => { const w = C.P.wut; if (w >= e.min) addWut(w); else addWut(e.alt); },
    txt: e => `Hast du ${e.min} Wut oder mehr: Verdopple deine Wut (bis zum Höchstwert). Sonst: Erhalte ${e.alt} Wut.`,
    short: e => `Ab ${e.min} Wut:<br>Wut ×2`
  },
  blockPlusWut: {
    scale: ['v'],
    run: (e, g) => g.addBlock(e.v + C.P.wut),
    txt: e => `Erhalte ${e.v} Block plus so viel Block, wie du Wut hast. Die Wut bleibt.` + (C ? ` Gerade: ${e.v + C.P.wut} Block.` : ''),
    short: e => `${e.v} Block<br>+ deine Wut`
  },
  rueck: {
    scale: ['v'],
    run: e => { C.P.rueck += e.v; fl('p', 'Rückschlag', '#ff8a5a'); },
    txt: e => `Status bis zum Ende des Kampfes: Jedes Mal, wenn deine Dornen einen Gegner treffen, erhältst du ${e.v} Wut. Mehrfach gespielt wirkt es mehrfach.`,
    short: e => `Dornentreffer:<br>+${e.v} Wut`
  },
  eisernzorn: {
    scale: [],
    run: e => { C.P.eisernzorn = e.min; fl('p', 'Eiserner Zorn', '#ff8a5a'); },
    txt: e => `Status bis zum Ende des Kampfes: Hast du am Ende deines Zuges mindestens ${e.min} Block, sinkt deine Wut nicht.`,
    short: e => `Ab ${e.min} Block:<br>Wut bleibt`
  },
  trotz: {
    scale: [],
    run: () => { C.P.trotz = true; },
    txt: () => 'Bis zu deinem nächsten Zug gibt dir je 3 Schaden, den dein Block abfängt, 1 Wut.',
    short: () => 'Trotz'
  },
  /* --- Paladin: Gelb (Kontrolle und Zermürben) --- */
  enemyPoison: {
    scale: ['v'],
    run: e => enemyPoison(e.v),
    txt: e => `Der Gegner erhält ${e.v} Gift: Zu Beginn seines Zuges verliert er so viele LP (am Block vorbei), danach sinkt das Gift um 1.`,
    short: e => `${e.v} Gift`
  },
  enemyConfuse: {
    scale: ['v'],
    run: e => { C.E.confuse += e.v; C.foeHit = true; fl('e', 'Verwirrt', '#e8c45a'); },
    txt: e => `Der Gegner ist ${e.v} Runde${e.v > 1 ? 'n' : ''} verwirrt: Jeder seiner Treffer kann ihn mit 25 % Chance selbst treffen.`,
    short: e => `${e.v} Verwirrt`
  },
  enemyPetrify: {
    scale: ['v'],
    run: e => addPetrify(e.v),
    txt: e => `Der Gegner erhält ${e.v} Versteinern. Bei ${PETRIFY_AT} Stapeln (Elite und Boss: ${PETRIFY_AT_ELITE}) setzt er seinen nächsten Zug aus, danach fällt Versteinern auf 0.`,
    short: e => `${e.v} Versteinern`
  },
  guilt: {
    scale: ['v'],
    run: e => addGuilt(e.v),
    txt: e => `Der Gegner erhält ${e.v} Schuld. Bei ${GUILT_MAX} Schuld trifft ihn das Urteil: ${URTEIL_DMG} Schaden am Block vorbei.`,
    short: e => `+${e.v} Schuld`
  },
  dmgPerStatus: {
    scale: ['v', 'per'],
    run: (e, g) => g.attack(e.v + e.per * statusKinds(), 1),
    txt: e => `Verursache ${e.v} Schaden, +${e.per} Schaden für jede Statusart des Gegners (Gift, Schwäche, Verwundbar, Verwirrt, Versteinern).`
      + (C ? ` Gerade: ${statusKinds()} Statusart${statusKinds() === 1 ? '' : 'en'}.` : ''),
    short: e => `${e.v} Schaden<br>+${e.per} je Status`,
    dmg: e => e.v + e.per * (C ? statusKinds() : 0)
  },
  drawPerStatus: {
    scale: [],
    run: e => { const n = Math.min(e.max, statusKinds()); if (n) drawCards(n); fl('p', n ? '+' + n + ' Karte' + (n > 1 ? 'n' : '') : 'Keine Karte', '#f0d27a'); },
    txt: e => `Ziehe 1 Karte für jede Statusart des Gegners (höchstens ${e.max}).` + (C ? ` Gerade: ${Math.min(e.max, statusKinds())}.` : ''),
    short: e => `+1 Karte<br>je Status`
  },
  poisonDouble: {
    scale: [],
    run: () => { const v = C.E.poison; if (v) enemyPoison(v); else fl('e', 'Kein Gift', '#b0a080'); },
    txt: () => 'Verdopple das Gift des Gegners.' + (C ? ` Gerade: ${C.E.poison} Gift.` : ''),
    short: () => 'Gift<br>verdoppeln'
  },
  gottesurteil: {
    scale: ['per'],
    run: e => { const E = C.E, d = e.per * E.guilt; E.guilt = 0; C.foeHit = true; E.hp -= d; fl('e', d ? 'Urteil! -' + d : 'Keine Schuld', '#fff0a0'); C.shake = 'e'; },
    txt: e => `Löse das Urteil sofort aus: ${e.per} Schaden je Schuld des Gegners, am Block vorbei. Seine Schuld fällt danach auf 0.` + (C ? ` Gerade: ${e.per * C.E.guilt} Schaden.` : ''),
    short: e => `${e.per} Schaden<br>je Schuld`
  },
  dmgFromPoison: {
    scale: ['x'],
    run: (e, g) => g.attack(e.x * C.E.poison, 1),
    txt: e => `Verursache Schaden in Höhe des ${e.x}-fachen Gifts des Gegners. Das Gift bleibt.` + (C ? ` Gerade: ${C.E.poison} Gift.` : ''),
    short: e => `${e.x}× Gift<br>als Schaden`,
    dmg: e => C ? e.x * C.E.poison : 0
  },
  bernschild: {
    scale: [],
    run: () => { C.P.bernschild = true; },
    txt: () => 'Bis zu deinem nächsten Zug: Fängt dein Block einen gegnerischen Treffer ab, erhält der Angreifer 1 Schwäche.',
    short: () => 'Konter'
  },
  schleich: {
    scale: [],
    run: () => { C.P.schleich = true; fl('p', 'Schleichendes Gift', '#b6e05a'); },
    txt: () => 'Status bis zum Ende des Kampfes: Das Gift des Gegners sinkt nicht mehr.',
    short: () => 'Gegner-Gift<br>sinkt nicht'
  },
  bannkreis: {
    scale: ['v'],
    run: e => { C.P.bannkreis += e.v; fl('p', 'Bannkreis', '#f0d27a'); },
    txt: e => `Status bis zum Ende des Kampfes: Zu Beginn jeder deiner Runden erhält der Gegner ${e.v} Gift und ${e.v} Schuld.`,
    short: e => `Jede Runde:<br>Gift + Schuld`
  },
  sturz: {
    scale: [],
    run: () => { C.P.sturz++; fl('p', 'Sturz der Hochmütigen', '#f0d27a'); },
    txt: () => 'Status bis zum Ende des Kampfes: Trifft sich ein verwirrter Gegner selbst, erhält er 3 Schuld und 1 Versteinern.',
    short: () => 'Selbsttreffer:<br>Schuld + Stein'
  },
  eiferer: {
    scale: [],
    run: () => { C.P.eiferer = true; fl('p', 'Eiferer', '#f0d27a'); },
    txt: () => 'Status bis zum Ende des Kampfes: Deine Karten gegen den Gegner geben über Urteil 2 Schuld statt 1.',
    short: () => '2 Schuld<br>pro Karte'
  },

  /* --- Paladin: Blau (Gezeiten, Überheilung, Läutern) --- */
  heal: {
    scale: ['v'],
    run: e => healP(e.v),
    txt: e => `Heile ${e.v} LP. Heilung über deine vollen LP wird zu Segen.`,
    short: e => `Heile ${e.v} LP`
  },
  healTide: {
    scale: ['v', 'flut'],
    run: e => healP(isFlut() ? e.flut : e.v),
    txt: e => `Heile ${e.v} LP. Bei Flut: ${e.flut} LP. Heilung über deine vollen LP wird zu Segen.`,
    short: e => `Heile ${e.v} LP<br>Flut: ${e.flut}`
  },
  healFlut: {
    scale: ['v'],
    run: e => { if (isFlut()) healP(e.v); },
    txt: e => `Bei Flut: Heile zusätzlich ${e.v} LP.`,
    short: e => `Flut: +${e.v} LP`
  },
  laeutern: {
    scale: ['per'],
    run: e => { const n = purge(Object.keys(BAD)); if (n) healP(n * e.per); else fl('p', 'Nichts zu läutern', '#b0a080'); },
    txt: e => `Entferne alle schlechten Status von dir (Schwäche, Verwundbar, Brand, Gift, Ranken, Kraftlos, Verwirrt, Eingefroren, Bezirzt, Erzürnt). Heile ${e.per} LP je entferntem Stapel.`,
    short: e => `Alles Schlechte<br>weg, +LP`
  },
  reinflut: {
    scale: ['per'],
    run: e => {
      const k = Object.keys(BAD).reduce((b, x) => badStacks(x) > (b ? badStacks(b) : 0) ? x : b, null);
      if (!k) return fl('p', 'Nichts zu läutern', '#b0a080');
      const n = purge([k]); addSegen(n * e.per);
    },
    txt: e => `Entferne deinen stärksten schlechten Status ganz (den mit den meisten Stapeln). +${e.per} Segen je entferntem Stapel.`,
    short: e => `Status weg<br>+${e.per} Segen je`
  },
  umkehr: {
    scale: [],
    run: () => { const v = badStacks('poison') + badStacks('burn'); purge(['poison', 'burn']); if (v) enemyPoison(v); else fl('p', 'Kein Gift, kein Brand', '#b0a080'); },
    txt: () => 'Entferne Gift und Brand von dir. Der Gegner erhält so viel Gift, wie du entfernt hast.',
    short: () => 'Gift + Brand<br>zum Gegner'
  },
  tauwetter: {
    scale: [],
    run: () => { if (!purge(['frost', 'kraftlos'])) fl('p', 'Nichts zu tauen', '#b0a080'); },
    txt: () => 'Entferne Eingefroren und Kraftlos von dir. Gerade eingefrorene Quellen geben sofort wieder Mana.',
    short: () => 'Frost weg'
  },
  tideSwap: {
    scale: [],
    run: () => { C.tideFlip = !C.tideFlip; fl('p', isFlut() ? 'Jetzt Flut' : 'Jetzt Ebbe', isFlut() ? '#eaf4ff' : '#8a9ab0'); },
    txt: () => 'Die Gezeit wechselt sofort: Aus Flut wird Ebbe und umgekehrt. Danach geht der Wechsel jede Runde normal weiter.',
    short: () => 'Gezeit kippt'
  },
  cleanseEbbe: {
    scale: [],
    run: () => { if (!isFlut()) purge(Object.keys(BAD), 1); },
    txt: () => 'Bei Ebbe: Entferne zusätzlich 1 Stapel jedes schlechten Status von dir.',
    short: () => 'Ebbe: läutern'
  },
  blockPerSegen: {
    scale: ['v'],
    run: (e, g) => g.addBlock(e.v + Math.floor(C.P.segen / e.per)),
    txt: e => `Erhalte ${e.v} Block, +1 Block je ${e.per} Segen. Der Segen bleibt.` + (C ? ` Gerade: ${e.v + Math.floor(C.P.segen / e.per)} Block.` : ''),
    short: e => `${e.v} Block<br>+1 je ${e.per} Segen`
  },
  tideStrike: {
    scale: ['ebbe', 'flut', 'heal'],
    run: (e, g) => { if (isFlut()) { g.attack(e.flut, 1); healP(e.heal); } else g.attack(e.ebbe, 1); },
    txt: e => `Bei Ebbe: Verursache ${e.ebbe} Schaden. Bei Flut: Verursache ${e.flut} Schaden und heile ${e.heal} LP.`,
    short: e => `${e.ebbe} / ${e.flut} Schaden<br>Flut: +${e.heal} LP`,
    dmg: e => C && isFlut() ? e.flut : e.ebbe
  },
  dmgSegen: {
    scale: ['v'],
    run: (e, g) => g.attack(C.P.segen >= e.min ? e.v * 2 : e.v, 1),
    txt: e => `Verursache ${e.v} Schaden. Hast du ${e.min} Segen oder mehr: doppelter Schaden.`,
    short: e => `${e.v} Schaden<br>${e.min} Segen: ×2`,
    dmg: e => C && C.P.segen >= e.min ? e.v * 2 : e.v
  },
  brandung: {
    scale: ['pct'],
    run: (e, g) => { const s = C.P.segen; C.P.segen = 0; fl('p', s ? '-' + s + ' Segen' : 'Kein Segen', '#eaf4ff'); g.attack(Math.floor(s * e.pct / 100), 1); },
    txt: e => `Verbrauche deinen ganzen Segen: Schaden = Segen ×${fmtX(e.pct / 100)} (abgerundet).` + (C ? ` Gerade: ${C.P.segen} Segen.` : ''),
    short: e => `Aller Segen<br>×${fmtX(e.pct / 100)} Schaden`,
    dmg: e => C ? Math.floor(C.P.segen * e.pct / 100) : 0
  },
  ebbeflut: {
    scale: ['heal', 'segen'],
    run: e => { C.P.efHeal += e.heal; C.P.efSegen += e.segen; fl('p', 'Ebbe und Flut', '#bfe8ff'); },
    txt: e => `Status bis zum Ende des Kampfes: Zu Beginn jeder Flut heilst du ${e.heal} LP, zu Beginn jeder Ebbe erhältst du ${e.segen} Segen.`,
    short: e => `Flut: +${e.heal} LP<br>Ebbe: +${e.segen} Segen`
  },
  ueberfl: {
    scale: [],
    run: () => { C.P.ueberfl = true; fl('p', 'Überfließen', '#bfe8ff'); },
    txt: () => 'Status bis zum Ende des Kampfes: Heilung über deine vollen LP gibt doppelt so viel Segen.',
    short: () => 'Überheilung:<br>Segen ×2'
  },
  taufe: {
    scale: [],
    run: () => { C.P.taufe++; fl('p', 'Taufbecken', '#bfe8ff'); },
    txt: () => 'Status bis zum Ende des Kampfes: Jedes Mal, wenn du einen schlechten Status ganz entfernst, erhältst du 2 Segen und der Gegner 1 Schuld.',
    short: () => 'Läutern:<br>Segen + Schuld'
  },
  ewig: {
    scale: ['v'],
    run: e => { C.P.ewig += e.v; fl('p', 'Ewige Quelle', '#bfe8ff'); },
    txt: e => `Status bis zum Ende des Kampfes: Zu Beginn jeder deiner Runden heilst du ${e.v} LP (über volle LP hinaus wird es Segen).`,
    short: e => `Jede Runde:<br>+${e.v} LP`
  }
};
