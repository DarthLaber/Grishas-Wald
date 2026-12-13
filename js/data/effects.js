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
    run: e => { C.P.thorns += e.v; fl('p', '+' + e.v + ' Dornen', '#9fd66d'); },
    txt: e => `Erhalte ${e.v} Dornen: Jeder gegnerische Treffer fügt dem Angreifer so viel Schaden zu (sein Block fängt zuerst ab).`,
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
    short: e => `+${e.v} Karte`
  },
  enemyWeak: {
    scale: [],
    run: e => { C.E.weak += e.v; },
    txt: e => `Der Gegner ist ${e.v} Runde${e.v > 1 ? 'n' : ''} geschwächt (−25 % Schaden).`,
    short: () => 'Schwäche'
  },
  enemyVul: {
    scale: [],
    run: e => { C.E.vul += e.v; },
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
  trotz: {
    scale: [],
    run: () => { C.P.trotz = true; },
    txt: () => 'Bis zu deinem nächsten Zug gibt dir je 3 Schaden, den dein Block abfängt, 1 Wut.',
    short: () => 'Trotz'
  }
};
