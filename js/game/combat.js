/* KAMPF-LOGIK (ohne Darstellung – die steckt in ui/combat-view.js).
   Wichtige Zahlen stehen oben als Konstanten. */
const HAND_START = 5, DRAW_PER_TURN = 2, HAND_MAX = 7, FIELD_MAX = 8;  /* FIELD_MAX: höchstens so viele Quellen liegen aus */
const WUT_MAX_BERSERK = 35, BERSERK_DMG = 1;   /* Berserker: höherer Wut-Höchstwert, +1 erlittener Schaden pro Treffer */
const WUT_MAX = 25, WUT_PER_POINT = 0.10, WUT_DECAY = 2, TROTZ_PER_WUT = 3;
const BLOOD_COST = 3;
/* Gegner-Statuswerte */
const RANKEN_DMG = 2;          /* Schaden pro gespielter Karte je Ranken-Punkt */
const KRAFTLOS_MULT = 0.5;     /* Block-Faktor bei Kraftlos */
const CONFUSE_SELF = 0.25;     /* Chance, dass ein verwirrter Gegner sich selbst trifft */
const HP_GROWTH = 0.03;
/* Eichenhaut: Schaden gegen dich ×0,5 (abgerundet), Feuerschaden ×2 */
const THORNS_MAX = 20;          /* Höchstwert für deine Dornen */
const EICHE_COLOR = 'G';       /* Uralte Eiche: Karten dieser Farbe geben Block */
const OAK_MULT = 0.5, OAK_FIRE_MULT = 2;
function oakDmg(d, fire) { if (!C.P.oak) return d; return fire ? d * OAK_FIRE_MULT : Math.floor(d * OAK_MULT); }
const enemyIsFire = () => C.E.D.col === 'R';
/* PALADIN (Gelb/Blau): Schuld und Urteil, Versteinern, Segen, Gezeiten */
const GUILT_MAX = 10, URTEIL_DMG = 15;        /* bei 10 Schuld: 15 Schaden am Block vorbei, Schuld fällt auf 0 */
const PETRIFY_AT = 4, PETRIFY_AT_ELITE = 6;   /* Versteinern: so viele Stapel → Gegner setzt seinen nächsten Zug aus */
const SEGEN_MAX = 20;                         /* Überheilung wird zu Segen, höchstens so viel */        /* Gegner-LP: +3 % pro Station (Station 1 = Werte aus enemies.js) */
/* KOMBO: Faktor für die 1., 2., 3. (… und jede weitere) Kombokarte in Folge. Mit Relikt Fokusring: COMBO_BONUS_RING. */
const COMBO_BONUS = [1, 1.7, 2.5], COMBO_BONUS_RING = [1, 1.9, 2.7, 3];
const wutMax = () => C && C.P.berserk ? WUT_MAX_BERSERK : WUT_MAX;
const wutDecay = () => C.P.zorn ? 1 : WUT_DECAY;
const comboTable = () => hasR('fokusring') ? COMBO_BONUS_RING : COMBO_BONUS;
const comboMultNext = () => { const t = comboTable(); return t[Math.min(C.P.combo, t.length - 1)]; };
function comboText() {
  const t = comboTable(), p = t.slice(1).map((x, i) => `${i + 2}. Karte ×${fmtX(x)}`);
  p[p.length - 1] = p[p.length - 1].replace(/^(\d+)\. Karte/, 'ab der $1. Karte');
  return `Kombo: Spielst du Kombokarten direkt hintereinander, werden sie stärker (${p.join(', ')}). Eine andere Karte beendet die Kombo${hasR('eisernerwille') ? '' : ', ebenso das Ende deiner Runde'}.`;
}

/* Gegner-Skalierung je Station: LP-Faktor und Zusatzschaden. */
function mkEnemy(kind, row) {
  let key, D;
  if (kind === 'boss') { key = run.boss || 'wurzelkoenig'; D = BOSSES[key]; }
  else {
    const pool = kind === 'elite' ? ELITES : ENEMIES;
    const ks = Object.keys(pool).filter(k => k !== run.lastE && (pool[k].minRow || 1) <= row);
    key = pick(ks); D = pool[key];
  }
  run.lastE = key;
  const mul = kind === 'boss' ? 1 : 1 + (row - 1) * HP_GROWTH;
  const add = kind === 'boss' ? 0 : Math.floor((row - 1) / 4);
  const hp = Math.round(D.hp * mul);
  /* Startpunkt im Aktionsmuster: zufällig (Boss: immer die 1. Aktion), danach der Reihe nach */
  return { key, D, kind, hp, max: hp, block: 0, str: 0, weak: 0, vul: 0, thorns: 0, wut: 0, illu: 0, fast: 0, confuse: 0,
           poison: 0, guilt: 0, petrify: 0, stunned: false,
           idx: kind === 'boss' ? 0 : rnd(D.pat.length), add, addB: add, intents: [], phase2: false };
}
/* Nächste Aktion(en): 1 pro Runde, Boss ab halben LP 2. „Schnell“ gibt eine zusätzliche Aktion und verbraucht 1 Punkt. */
function nextIntents(E) {
  let n = E.phase2 ? 2 : 1;
  if (E.fast > 0) { n++; E.fast--; }
  E.intents = [];
  for (let i = 0; i < n; i++) { E.intents.push(E.D.pat[E.idx % E.D.pat.length]); E.idx++; }
}
const emptyPool = () => Object.fromEntries(Object.keys(COLORS).map(k => [k, 0]));

function startCombat(kind, row) {
  const E = mkEnemy(kind, row);
  C = { E, kind, row, P: { block: 0, wut: 0, thorns: 0, str: 0, weak: 0, vul: 0, burn: 0, trotz: false, tacc: 0, combo: 0, chain: 0, zorn: false, berserk: false, rueck: 0, eisernzorn: 0, konz: 0, krieger: 0, festig: 0, oak: 0, absolut: false, ringe: 0, wurzel: 0, tiefwurzel: false, borke: false, eiche: 0,
             ranken: 0, frost: 0, poison: 0, kraftlos: 0, confuse: 0, charm: false, enrage: false, fast: 0,
             segen: 0, bernschild: false, schleich: false, bannkreis: 0, sturz: 0, eiferer: false, efHeal: 0, efSegen: 0, ueberfl: false, taufe: 0, ewig: 0 },
        frozen: [], tideFlip: false, foeHit: false,
        draw: shuffle(run.deck.map(c => ({ ...c }))), hand: [], disc: [], exile: [], field: [], pool: emptyPool(),
        land: false, turn: 0, sel: null, busy: false, discN: 0, discSel: new Set(), over: false, floats: [], shake: null };
  relicHook('combatStart');
  const sk = hero().skill; if (sk.onCombatStart) sk.onCombatStart();
  nextIntents(E);
  banner(kind === 'boss' ? E.D.intro : kind === 'elite' ? 'Elite!' : E.D.n);
  startTurn();
}
function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (!C.draw.length) { if (!C.disc.length) break; C.draw = shuffle(C.disc); C.disc = []; }
    C.hand.push(C.draw.pop());
  }
}
function fl(t, txt, col) { C.floats.push([t, txt, col]); }
/* Dornen und Brand treffen zuerst den Block, erst der Rest geht auf die LP (für beide Seiten gleich).
   Nur Gift geht am Block vorbei. who: 'p' (Spieler) oder 'e' (Gegner). Gibt den Schaden auf die LP zurück. */
function blockFirst(who, d, name, col) {
  const T = who === 'p' ? C.P : C.E, ab = Math.min(T.block, d), rest = d - ab; T.block -= ab;
  if (who === 'p') run.hp -= rest; else T.hp -= rest;
  fl(who, rest > 0 ? '-' + rest + ' ' + name : name + ' geblockt', col);
  return rest;
}

function startTurn() {
  C.turn++; const P = C.P; P.trotz = false; P.bernschild = false;
  if (P.oak > 0) P.oak--;
  if (P.burn > 0) {
    blockFirst('p', oakDmg(P.burn, true), 'Brand', '#ff9a3a'); C.shake = 'p'; P.burn--;
    if (run.hp <= 0) { renderCombat(); return lose(); }
  }
  if (P.poison > 0) {
    const pd = oakDmg(P.poison, false); C.shake = 'p';
    if (P.borke) blockFirst('p', pd, 'Gift', '#b6e05a'); else { run.hp -= pd; fl('p', '-' + pd + ' Gift', '#b6e05a'); }
    if (run.hp <= 0) { renderCombat(); return lose(); }
  }
  if (P.konz > 0) addWut(P.konz);
  if (P.festig > 0) G.addBlock(P.festig);
  if (P.ringe > 0) addThorns(P.ringe);
  /* Paladin: Gezeiten und Dauer-Effekte zu Beginn der Runde */
  if (usesTide()) fl('p', isFlut() ? 'Flut' : 'Ebbe', isFlut() ? '#eaf4ff' : '#8a9ab0');
  if (isFlut() && P.efHeal > 0) healP(P.efHeal); else if (!isFlut() && P.efSegen > 0) addSegen(P.efSegen);
  if (P.ewig > 0) healP(P.ewig);
  if (P.bannkreis > 0) { enemyPoison(P.bannkreis); addGuilt(P.bannkreis); if (C.E.hp <= 0) { renderCombat(); return win(); } }
  /* Eingefroren: so viele zufällige Quellen geben in dieser Runde kein Mana */
  C.frozen = shuffle(C.field.map((_, i) => i)).slice(0, P.frost); P.frost = 0;
  if (C.frozen.length) fl('p', C.frozen.length + ' Quelle' + (C.frozen.length > 1 ? 'n' : '') + ' gefroren', '#bfe8ff');
  C.pool = emptyPool(); C.field.forEach((m, i) => { if (!C.frozen.includes(i)) C.pool[CARDS[m.id].c]++; }); C.land = false;
  drawCards(C.turn === 1 ? HAND_START + relicSum('firstTurnDraw') : DRAW_PER_TURN);
  /* Verwirrt: Hand wird gemischt, so viele Karten liegen verdeckt */
  if (P.confuse > 0) { shuffle(C.hand); shuffle(C.hand.map((_, i) => i)).slice(0, P.confuse).forEach(i => { C.hand[i].hid = true; }); }
  C.sel = null; renderCombat();
}
/* Darf diese Kartenart gerade gespielt werden? (Erzürnt: nur Angriffe, Bezirzt: keine Angriffe; Mana immer) */
function typeBlocked(d) {
  if (d.t === 'mana') return '';
  if (C.P.enrage && d.t !== 'atk') return 'Du bist erzürnt: nur Angriffe erlaubt.';
  if (C.P.charm && d.t === 'atk') return 'Du bist bezirzt: keine Angriffe erlaubt.';
  return '';
}

/* Mana: farbige Kosten zuerst, beliebige (A) aus der Farbe mit dem meisten Rest. */
function canPay(k) {
  let rest = 0;
  for (const col of Object.keys(COLORS)) { if (C.pool[col] < k[col]) return false; rest += C.pool[col] - k[col]; }
  return rest >= k.A;
}
function pay(k) {
  for (const col of Object.keys(COLORS)) C.pool[col] -= k[col];
  for (let a = k.A; a > 0; a--) { const col = Object.keys(COLORS).reduce((b, x) => C.pool[x] > C.pool[b] ? x : b); C.pool[col]--; }
}
function playable(c) {
  const d = CARDS[c.id];
  if (d.t === 'mana') return !C.land && C.field.length < FIELD_MAX;
  return !typeBlocked(d) && canPay(costOf(c)) && C.P.wut >= (d.wut || 0) && C.P.segen >= (d.segen || 0);
}

/* Kampf-API für Effekt-Bausteine */
const G = {
  attack(dmg, hits) {
    const P = C.P, E = C.E;
    run.atk = (run.atk || 0) + 1; C.foeHit = true;
    const mult = relicMult('attackMult', run.atk);
    if (mult > 1) fl('p', 'Relikt ×' + mult, '#ff5a5a');
    for (let i = 0; i < hits; i++) {
      if (E.hp <= 0 || run.hp <= 0) break;
      if (E.illu > 0) { E.illu--; fl('e', 'Illusion!', '#d8c8ff'); continue; }
      let d = Math.floor((dmg + P.str) * (1 + P.wut * WUT_PER_POINT));
      if (P.weak) d = Math.floor(d * .75);
      if (E.vul) d = Math.floor(d * 1.5);
      d = Math.max(0, d * mult);
      const ab = Math.min(E.block, d); E.block -= ab; E.hp -= d - ab;
      fl('e', d - ab > 0 ? '-' + (d - ab) : 'Block', '#ffd6c8');
      if (E.thorns > 0) blockFirst('p', oakDmg(E.thorns, false), 'Dornen', '#9fd66d');
    }
    C.shake = 'e';
  },
  addBlock(n) { if (C.P.kraftlos && !C.P.eiche) n = Math.floor(n * KRAFTLOS_MULT); C.P.block += n; fl('p', '+' + n + ' Block', '#a5cdee'); }
};
function addThorns(n) { const P = C.P, o = P.thorns; P.thorns = Math.min(THORNS_MAX, P.thorns + n); fl('p', P.thorns > o ? '+' + (P.thorns - o) + ' Dornen' : 'Dornen voll', '#9fd66d'); }
function addWut(n) { const P = C.P, o = P.wut; P.wut = Math.min(wutMax(), P.wut + n); if (P.wut > o) fl('p', '+' + (P.wut - o) + ' Wut', '#ff8a5a'); }
function previewDmg(base, noWut = false) {
  const P = C.P, E = C.E; let d = Math.floor((base + P.str) * (1 + (noWut ? 0 : P.wut) * WUT_PER_POINT));
  if (P.weak) d = Math.floor(d * .75); if (E.vul) d = Math.floor(d * 1.5); return d;
}

/* ---------- Paladin-Regeln ---------- */
/* Gezeiten: Runde 1 Flut, dann im Wechsel. Gezeitenwechsel dreht den Rhythmus um. */
const isFlut = () => (C.turn % 2 === 1) !== C.tideFlip;
const usesTide = () => hero().colors.includes('B');
/* Heilen: Was über die vollen LP geht, wird zu Segen (Überfließen: doppelt so viel). */
function healP(n) {
  if (n <= 0) return;
  const over = Math.max(0, run.hp + n - run.max), v = n - over;
  if (v > 0) { run.hp += v; fl('p', '+' + v + ' LP', '#8fe08a'); }
  if (over > 0) addSegen(over * (C.P.ueberfl ? 2 : 1));
}
function addSegen(n) { const P = C.P, o = P.segen; P.segen = Math.min(SEGEN_MAX, P.segen + n); fl('p', P.segen > o ? '+' + (P.segen - o) + ' Segen' : 'Segen voll', '#eaf4ff'); }
/* Schuld: bei 10 löst das Urteil aus (Schaden am Block vorbei), danach fällt sie auf 0. */
function addGuilt(n) {
  const E = C.E; if (n <= 0 || E.hp <= 0) return;
  E.guilt += n; C.foeHit = true; fl('e', '+' + n + ' Schuld', '#f0d27a');
  if (E.guilt >= GUILT_MAX) { E.guilt = 0; E.hp -= URTEIL_DMG; fl('e', 'Urteil! -' + URTEIL_DMG, '#fff0a0'); C.shake = 'e'; }
}
/* Gift und Versteinern auf den Gegner */
function enemyPoison(n) { if (n <= 0) return; C.E.poison += n; C.foeHit = true; fl('e', '+' + n + ' Gift', '#b6e05a'); }
const petrifyAt = () => C.E.kind === 'enemy' ? PETRIFY_AT : PETRIFY_AT_ELITE;
function addPetrify(n) { if (n <= 0) return; C.E.petrify += n; C.foeHit = true; fl('e', '+' + n + ' Versteinern', '#d8c89a'); checkPetrify(); }
function checkPetrify() { const E = C.E; if (!E.stunned && E.petrify >= petrifyAt()) { E.petrify = 0; E.stunned = true; fl('e', 'Versteinert!', '#d8c89a'); } }
/* Statusart: wie viele verschiedene Status der Gegner gerade hat (Schuld zählt nicht) */
const statusKinds = () => { const E = C.E; return [E.poison, E.weak, E.vul, E.confuse, E.petrify || E.stunned].filter(x => x).length; };
/* Schlechte Status des Spielers (für Läutern) */
const BAD = { weak: 'Schwäche', vul: 'Verwundbar', burn: 'Brand', poison: 'Gift', ranken: 'Ranken', kraftlos: 'Kraftlos', confuse: 'Verwirrt', frost: 'Eingefroren', charm: 'Bezirzt', enrage: 'Erzürnt' };
function badStacks(k) { const P = C.P; if (k === 'charm' || k === 'enrage') return P[k] ? 1 : 0; if (k === 'frost') return P.frost + C.frozen.length; return P[k]; }
/* Nimmt n Stapel eines schlechten Status weg (Infinity = alle). Gibt die Zahl der entfernten Stapel zurück. */
function clearBad(k, n = Infinity) {
  const P = C.P, had = badStacks(k), r = Math.min(had, n); if (!r) return 0;
  if (k === 'charm' || k === 'enrage') P[k] = false;
  else if (k === 'frost') {
    let left = r; const a = Math.min(P.frost, left); P.frost -= a; left -= a;
    while (left-- > 0 && C.frozen.length) { const i = C.frozen.pop(), m = C.field[i]; if (m) C.pool[CARDS[m.id].c]++; }
  } else P[k] -= r;
  if (k === 'confuse' && !P.confuse) C.hand.forEach(c => { delete c.hid; });
  return r;
}
/* Läutern: mehrere Status entfernen. Taufbecken belohnt jeden ganz entfernten Status. Gibt die Zahl der Stapel zurück. */
function purge(keys, n = Infinity) {
  let stacks = 0, gone = 0;
  keys.forEach(k => { if (!badStacks(k)) return; stacks += clearBad(k, n); if (!badStacks(k)) gone++; });
  if (stacks) fl('p', 'Geläutert', '#bfe8ff');
  if (gone && C.P.taufe) { addSegen(2 * C.P.taufe * gone); addGuilt(C.P.taufe * gone); }
  return stacks;
}

function playCard(i) {
  if (C.busy || C.over) return;
  const c = C.hand[i], d = CARDS[c.id];
  /* Verdeckte Karte (Verwirrt): wird beim Ausspielen aufgedeckt – passt sie nicht, bleibt sie offen auf der Hand */
  if (c.hid) {
    c.hid = false; C.sel = null;
    if (!playable(c)) { toast('Aufgedeckt: ' + cname(c) + ' – ' + (typeBlocked(d) || (d.t === 'mana' ? 'gerade nicht legbar.' : 'nicht genug Mana.'))); renderCombat(); return; }
  }
  if (d.t === 'mana') {
    if (C.land) return toast('Du hast diese Runde schon eine Mana-Karte gelegt.');
    if (C.field.length >= FIELD_MAX) return toast('Es liegen schon ' + FIELD_MAX + ' Mana-Karten.');
    C.hand.splice(i, 1); C.field.push(c); C.pool[d.c]++; C.land = true; C.sel = null; renderCombat(); return;
  }
  if (typeBlocked(d)) return toast(typeBlocked(d));
  const k = costOf(c); if (!canPay(k)) return toast('Nicht genug Mana.');
  if (C.P.wut < (d.wut || 0)) return toast('Nicht genug Wut (' + d.wut + ' nötig).');
  if (C.P.segen < (d.segen || 0)) return toast('Nicht genug Segen (' + d.segen + ' nötig).');
  pay(k); if (d.wut) { C.P.wut -= d.wut; fl('p', '-' + d.wut + ' Wut', '#ff8a5a'); } C.hand.splice(i, 1); C.sel = null;
  if (d.segen) { C.P.segen -= d.segen; fl('p', '-' + d.segen + ' Segen', '#eaf4ff'); }
  C.foeHit = false;
  if (C.P.fast > 0) C.P.fast--;
  if (C.P.ranken > 0) {
    const r = oakDmg(C.P.ranken * RANKEN_DMG, false), ab = Math.min(C.P.block, r); C.P.block -= ab; run.hp -= r - ab;
    fl('p', r - ab > 0 ? '-' + (r - ab) + ' Ranken' : 'Ranken geblockt', '#7fc04a'); C.shake = 'p';
  }
  if (c.mod === 'blut') { const bc = oakDmg(BLOOD_COST, false); run.hp -= bc; fl('p', '-' + bc + ' Blutpreis', '#ff6a5a'); }
  let cm = 1;
  if (isCombo(c)) {
    cm = comboMultNext(); C.P.combo = Math.min(comboTable().length, C.P.combo + 1); C.chainBefore = C.P.chain; C.P.chain++;
    if (cm > 1) fl('p', 'Kombo ×' + fmtX(cm), '#ffd76a');
  } else { C.P.chain = 0; if (C.P.combo) { C.P.combo = 0; fl('p', 'Kombo vorbei', '#b0a080'); } }
  for (const e of cardFx(c, cm)) { EFFECTS[e.do].run(e, G); if (C.E.hp <= 0) break; }
  if (c.mod === 'heiss') addWut(1);
  if (C.P.eiche && cardColors(d).includes(EICHE_COLOR) && C.E.hp > 0) G.addBlock(C.P.eiche);
  const sk = hero().skill; if (sk.onCardPlayed) sk.onCardPlayed(c, d);
  (c.mod === 'einmal' || d.status || d.once ? C.exile : C.disc).push(c);
  renderCombat();
  if (run.hp <= 0) lose(); else if (C.E.hp <= 0) win();
}
/* Quelle abwählen: Sie ist für den Rest des Kampfes weg (danach wieder im Deck). Ihr noch nicht
   ausgegebenes Mana dieser Runde verfällt. Der Platz wird frei; das Legen einer Quelle pro Runde bleibt erlaubt. */
function removeSource(i) {
  if (C.busy || C.over || C.discN) return;
  const m = C.field[i]; if (!m) return;
  C.field.splice(i, 1); C.exile.push(m);
  if (!C.frozen.includes(i)) { const col = CARDS[m.id].c; C.pool[col] = Math.max(0, C.pool[col] - 1); }
  C.frozen = C.frozen.filter(x => x !== i).map(x => x > i ? x - 1 : x);
  fl('p', CARDS[m.id].n + ' entfernt', '#b0a080'); renderCombat();
}
function endTurn() {
  if (C.busy || C.over) return; C.sel = null;
  /* Heißblütige Karten bleiben nicht auf der Hand */
  C.hand = C.hand.filter(c => c.mod === 'heiss' ? (C.disc.push(c), false) : true);
  if (C.hand.length > HAND_MAX) { C.discN = C.hand.length - HAND_MAX; C.discSel = new Set(); renderCombat(); return; }
  enemyPhase();
}
function confirmDiscard() {
  if (C.discSel.size !== C.discN) return;
  const keep = []; C.hand.forEach((c, i) => C.discSel.has(i) ? C.disc.push(c) : keep.push(c));
  C.hand = keep; C.discN = 0; enemyPhase();
}
async function enemyPhase() {
  C.busy = true; const P = C.P, E = C.E;
  /* Ende deines Zuges: deine Statuswerte sinken, Gegner-Block und Illusion verfallen */
  P.weak = Math.max(0, P.weak - 1); E.vul = Math.max(0, E.vul - 1); E.block = 0; E.illu = 0;
  P.ranken = Math.max(0, P.ranken - 1); P.poison = Math.max(0, P.poison - 1); P.kraftlos = Math.max(0, P.kraftlos - 1);
  P.confuse = Math.max(0, P.confuse - 1); P.charm = false; P.enrage = false; C.frozen = [];
  C.hand.forEach(c => { delete c.hid; });
  if (P.eisernzorn && P.block >= P.eisernzorn) { if (P.wut > 0) fl('p', 'Wut bleibt', '#ff8a5a'); }
  else if (P.wut > 0) { const l = Math.min(wutDecay(), P.wut); P.wut -= l; fl('p', '-' + l + ' Wut', '#b07a5a'); }
  if (!hasR('eisernerwille')) { P.combo = 0; P.chain = 0; }
  renderCombat(); await sleep(400);
  /* Gift auf dem Gegner: zu Beginn seines Zuges, am Block vorbei, danach −1 (Schleichendes Gift: sinkt nicht) */
  if (E.poison > 0) {
    E.hp -= E.poison; fl('e', '-' + E.poison + ' Gift', '#b6e05a'); C.shake = 'e';
    if (!P.schleich) E.poison--;
    renderCombat(); if (E.hp <= 0) { C.busy = false; return win(); } await sleep(300);
  }
  /* Versteinert: Der Gegner setzt diesen Zug aus */
  const stunned = E.stunned;
  if (stunned) { E.stunned = false; fl('e', 'Versteinert – setzt aus', '#d8c89a'); renderCombat(); await sleep(500); }
  for (const act of (stunned ? [] : E.intents)) {
    for (const e of act) {
      await doEnemyEffect(e); renderCombat();
      if (run.hp <= 0) { C.busy = false; return lose(); }
      if (E.hp <= 0) { C.busy = false; return win(); }
      await sleep(260);
    }
    await sleep(200);
  }
  /* Verwurzelt: Block hat den Gegnerzug überstanden → Dornen */
  if (P.wurzel > 0 && P.block > 0) addThorns(P.wurzel);
  /* Absolute Verteidigung: nach dem Gegnerzug werden alle Dornen zu Block (1:1) */
  if (P.absolut) { P.absolut = false; if (P.thorns > 0) { P.block += P.thorns; fl('p', P.thorns + ' Dornen → Block', '#a5cdee'); P.thorns = 0; renderCombat(); await sleep(300); } }
  P.vul = Math.max(0, P.vul - 1); E.weak = Math.max(0, E.weak - 1);
  E.wut = Math.max(0, E.wut - WUT_DECAY); E.confuse = Math.max(0, E.confuse - 1);
  if (E.kind === 'boss' && !E.phase2 && E.hp < E.max / 2) { E.phase2 = true; banner(E.D.rage); }
  if (stunned) checkPetrify();
  nextIntents(E); C.busy = false; startTurn();
}
/* Schaden eines Gegnerangriffs. self = true: Gegner trifft sich selbst (Verwirrt) – dann zählen Verwundbar und Eichenhaut nicht. */
function enemyAtk(e, self = false) {
  const E = C.E; let d = Math.floor((Math.max(1, e.v + E.add) + E.str) * (1 + E.wut * WUT_PER_POINT));
  if (E.weak) d = Math.floor(d * .75); if (self) return d;
  if (C.P.vul) d = Math.floor(d * 1.5); if (C.P.berserk) d += BERSERK_DMG; return oakDmg(d, enemyIsFire());
}
/* Ein Treffer auf den Spieler (Block fängt ab, Dornen schlagen zurück). raw = fester Schaden ohne Gegner-Boni. */
async function hitPlayer(d) {
  const E = C.E, P = C.P, ab = Math.min(P.block, d); P.block -= ab;
  if (P.bernschild && ab > 0) { E.weak++; fl('e', 'Schwäche', '#d0a6f4'); }
  if (P.trotz && ab > 0) { P.tacc += ab; const w = Math.floor(P.tacc / TROTZ_PER_WUT); if (w) { P.tacc -= w * TROTZ_PER_WUT; addWut(w); } }
  if (d - ab > 0 && P.konz) { P.konz = 0; fl('p', 'Konzentration verloren', '#b07a5a'); }
  run.hp -= d - ab; fl('p', d - ab > 0 ? '-' + (d - ab) : 'Geblockt', '#ffd6c8'); C.shake = 'p';
  if (P.thorns > 0) { blockFirst('e', P.thorns, 'Dornen', '#9fd66d'); if (P.rueck) addWut(P.rueck); }
  renderCombat(); await sleep(280);
}
async function doEnemyEffect(e) {
  const E = C.E, P = C.P;
  switch (e.t) {
    case 'atk':
      for (let i = 0; i < (e.n || 1); i++) {
        if (run.hp <= 0 || E.hp <= 0) break;
        if (E.confuse > 0 && Math.random() < CONFUSE_SELF) { const d = enemyAtk(e, true); E.hp -= d; fl('e', 'Verwirrt! -' + d, '#e8c45a'); C.shake = 'e';
          if (P.sturz > 0) { addGuilt(3 * P.sturz); addPetrify(P.sturz); } renderCombat(); await sleep(280); continue; }
        await hitPlayer(enemyAtk(e));
      }
      break;
    case 'eatweak': { const v = P.weak; P.weak = 0; if (v > 0) { fl('p', 'Schwäche frisst', '#d0a6f4'); await hitPlayer(oakDmg(v, false)); } else fl('e', 'Nichts zu fressen', '#b0a080'); break; }
    case 'eatburn': { const v = P.burn; P.burn = 0; E.hp = Math.min(E.max, E.hp + v); fl('e', v ? '+' + v + ' LP (Brand)' : 'Kein Brand', '#8fe08a'); break; }
    case 'self': E.hp -= e.v; fl('e', '-' + e.v + ' selbst', '#ff9a3a'); C.shake = 'e'; break;
    case 'rest': fl('e', 'Erholt sich', '#b0a080'); break;
    case 'ethorns': E.thorns += e.v; fl('e', '+' + e.v + ' Dornen', '#9fd66d'); break;
    case 'ewut': E.wut = Math.min(WUT_MAX, E.wut + e.v); fl('e', '+' + e.v + ' Wut', '#ff8a5a'); break;
    case 'illu': E.illu += e.v; fl('e', 'Illusorisch', '#d8c8ff'); break;
    case 'fast': E.fast += e.v; fl('e', 'Schnell', '#f1c75b'); break;
    case 'ranken': P.ranken += e.v; fl('p', '+' + e.v + ' Ranken', '#7fc04a'); break;
    case 'frost': P.frost += e.v; fl('p', '+' + e.v + ' Eingefroren', '#bfe8ff'); break;
    case 'poison': P.poison += e.v; fl('p', '+' + e.v + ' Gift', '#b6e05a'); break;
    case 'kraftlos': P.kraftlos += e.v; fl('p', 'Kraftlos', '#d0a6f4'); break;
    case 'confuse': P.confuse += e.v; fl('p', 'Verwirrt', '#e8c45a'); break;
    case 'charm': P.charm = true; fl('p', 'Bezirzt', '#ff9ad8'); break;
    case 'enrage': P.enrage = true; fl('p', 'Erzürnt', '#ff6a5a'); break;
    case 'blk': E.block += e.v + E.addB; fl('e', '+' + (e.v + E.addB) + ' Block', '#a5cdee'); break;
    case 'str': E.str += e.v; fl('e', '+' + e.v + ' Kraft', '#f1c75b'); break;
    case 'weak': P.weak += e.v; fl('p', 'Schwäche', '#d0a6f4'); break;
    case 'vul': P.vul += e.v; fl('p', 'Verwundbar', '#d0a6f4'); break;
    case 'burn': P.burn += e.v; fl('p', '+' + e.v + ' Brand', '#ff9a3a'); break;
    case 'heal': { const v = e.v + E.addB; E.hp = Math.min(E.max, E.hp + v); fl('e', '+' + v + ' LP', '#8fe08a'); break; }
    case 'brk': { const l = P.tiefwurzel ? Math.ceil(P.block / 4) : P.block - Math.floor(P.block / 2); P.block -= l; fl('p', 'Zerschmettert! -' + l + ' Block', '#ff6a5a'); C.shake = 'p'; break; }
  }
}
/* [CSS-Klasse, Symbol, Kurztext, Erklärung] für die Absichtsanzeige */
function intentInfo(e) {
  const E = C.E;
  switch (e.t) {
    case 'atk': { const d = enemyAtk(e); return ['i-atk', 'sword', d + (e.n > 1 ? '×' + e.n : ''), `Angriff: ${d} Schaden${e.n > 1 ? ', ' + e.n + '-mal' : ''}.`]; }
    case 'blk': return ['i-blk', 'shield', e.v + E.addB, `Verteidigung: erhält ${e.v + E.addB} Block.`];
    case 'str': return ['i-buf', 'spark', '+' + e.v, `Stärkt sich: +${e.v} Kraft (mehr Schaden pro Treffer).`];
    case 'weak': return ['i-deb', 'skull', 'Schw ' + e.v, `Schwächt dich ${e.v} Runde(n): Deine Angriffe machen 25 % weniger Schaden.`];
    case 'vul': return ['i-deb', 'skull', 'Verw ' + e.v, `Macht dich ${e.v} Runde(n) verwundbar: Du erleidest 50 % mehr Schaden.`];
    case 'burn': return ['i-atk', 'fire', '' + e.v, `Brand ${e.v}: Zu Beginn deines Zuges so viel Schaden (dein Block fängt zuerst ab), danach sinkt der Brand um 1.`];
    case 'heal': return ['i-heal', 'heart', '+' + (e.v + E.addB), `Heilt sich um ${e.v + E.addB} LP.`];
    case 'brk': return C.P.tiefwurzel ? ['i-atk', 'anvil', '¼', 'Zerschmettern: nimmt dir ein Viertel deines Blocks (Tiefe Wurzeln).'] : ['i-atk', 'anvil', '½', 'Zerschmettern: halbiert deinen Block.'];
    case 'eatweak': { const v = Math.max(0, C.P.weak - 1); return ['i-atk', 'sword', 'Schw→' + v, `Frisst deine Schwäche und verursacht so viel Schaden (gerade ${v}).`]; }
    case 'eatburn': return ['i-heal', 'heart', 'Brand→LP', 'Nimmt dir alles Verbrennen (Brand) weg und heilt sich um denselben Wert.'];
    case 'self': return ['i-deb', 'fire', 'selbst −' + e.v, `Verletzt sich selbst um ${e.v} LP.`];
    case 'rest': return ['i-blk', 'spark', 'ruht', 'Erholt sich und tut nichts.'];
    case 'ethorns': return ['i-buf', 'spark', 'Dornen +' + e.v, `Erhält ${e.v} Dornen: Jeder deiner Treffer verletzt dich um so viel (dein Block fängt zuerst ab). Hält den ganzen Kampf.`];
    case 'ewut': return ['i-buf', 'spark', 'Wut +' + e.v, `Erhält ${e.v} Wut: +10 % Schaden pro Punkt. Sinkt nach jedem Gegnerzug um ${WUT_DECAY}.`];
    case 'illu': return ['i-buf', 'spark', 'Illusion ' + e.v, `Illusorisch ${e.v}: Die nächsten ${e.v} Treffer gehen ins Leere. Verfällt zu Beginn des nächsten Gegnerzugs.`];
    case 'fast': return ['i-buf', 'spark', 'Schnell', `Schnell ${e.v}: Handelt im nächsten Zug 2-mal.`];
    case 'ranken': return ['i-deb', 'skull', 'Ranken ' + e.v, `Ranken ${e.v}: Jede Karte, die du spielst (außer Mana), kostet dich ${RANKEN_DMG} Schaden pro Ranke. Sinkt am Ende deines Zuges um 1.`];
    case 'frost': return ['i-deb', 'gemB', 'Frost ' + e.v, `Eingefroren ${e.v}: In deiner nächsten Runde geben ${e.v} zufällige Quellen kein Mana.`];
    case 'poison': return ['i-deb', 'skull', 'Gift ' + e.v, `Gift ${e.v}: Zu Beginn deines Zuges verlierst du so viele LP – geht am Block vorbei. Sinkt am Ende deines Zuges um 1.`];
    case 'kraftlos': return ['i-deb', 'skull', 'Kraftlos ' + e.v, `Kraftlos ${e.v} Runde(n): Dein Block wird halbiert.`];
    case 'confuse': return ['i-deb', 'skull', 'Verwirrt ' + e.v, `Verwirrt ${e.v}: Deine Hand wird gemischt und ${e.v} Karte(n) liegen verdeckt – du musst raten. Sinkt am Ende deines Zuges um 1.`];
    case 'charm': return ['i-deb', 'skull', 'Bezirzen', 'Bezirzt dich: In deiner nächsten Runde kannst du keine Angriffe spielen.'];
    case 'enrage': return ['i-deb', 'skull', 'Erzürnen', 'Erzürnt dich: In deiner nächsten Runde kannst du nur Angriffe (und Mana) spielen.'];
  }
}
async function win() {
  if (C.over) return; C.over = true; renderCombat(); await sleep(300); banner('Sieg!'); await sleep(1100);
  relicHook('afterWin');
  const kind = C.kind; C = null;
  if (kind === 'boss') { clearSave(); return renderEnd(true); }
  if (kind === 'elite') return renderRelic(renderCardReward);
  renderCardReward();
}
async function lose() { if (C) C.over = true; banner('Gefallen…'); clearSave(); await sleep(1400); C = null; renderEnd(false); }
