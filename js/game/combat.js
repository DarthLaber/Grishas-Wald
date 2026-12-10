/* KAMPF-LOGIK (ohne Darstellung – die steckt in ui/combat-view.js).
   Wichtige Zahlen stehen oben als Konstanten. */
const HAND_START = 5, DRAW_PER_TURN = 2, HAND_MAX = 7, FIELD_MAX = 5;
const WUT_MAX = 25, WUT_PER_POINT = 0.10, WUT_DECAY = 2, TROTZ_PER_WUT = 3;
const BLOOD_COST = 3;
/* KOMBO: Faktor für die 1., 2., 3. (… und jede weitere) Kombokarte in Folge. Mit Relikt Fokusring: COMBO_BONUS_RING. */
const COMBO_BONUS = [1, 1.7, 2.5], COMBO_BONUS_RING = [1, 1.9, 2.7, 3];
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
  const mul = kind === 'boss' ? 1 : 0.72 + (row - 1) * 0.032;
  const add = kind === 'boss' ? 0 : Math.floor((row - 1) / 4) - 1;
  const hp = Math.round(D.hp * mul);
  return { key, D, kind, hp, max: hp, block: 0, str: 0, weak: 0, vul: 0, idx: kind === 'boss' ? 0 : rnd(D.pat.length),
           add, addB: Math.max(0, add), intents: [], phase2: false };
}
function nextIntents(E) {
  const n = (E.kind === 'elite' || E.phase2) ? 2 : 1; E.intents = [];
  for (let i = 0; i < n; i++) { E.intents.push(E.D.pat[E.idx % E.D.pat.length]); E.idx++; }
}
const emptyPool = () => Object.fromEntries(Object.keys(COLORS).map(k => [k, 0]));

function startCombat(kind, row) {
  const E = mkEnemy(kind, row);
  C = { E, kind, row, P: { block: 0, wut: 0, thorns: 0, str: 0, weak: 0, vul: 0, burn: 0, trotz: false, tacc: 0, combo: 0, konz: 0, krieger: 0 },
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

function startTurn() {
  C.turn++; const P = C.P; P.trotz = false;
  if (P.burn > 0) {
    run.hp -= P.burn; fl('p', '-' + P.burn + ' Brand', '#ff9a3a'); C.shake = 'p'; P.burn--;
    if (run.hp <= 0) { renderCombat(); return lose(); }
  }
  if (P.konz > 0) addWut(P.konz);
  C.pool = emptyPool(); C.field.forEach(m => C.pool[CARDS[m.id].c]++); C.land = false;
  drawCards(C.turn === 1 ? HAND_START + relicSum('firstTurnDraw') : DRAW_PER_TURN);
  C.sel = null; renderCombat();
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
  return canPay(costOf(c));
}

/* Kampf-API für Effekt-Bausteine */
const G = {
  attack(dmg, hits) {
    const P = C.P, E = C.E;
    run.atk = (run.atk || 0) + 1;
    const mult = relicMult('attackMult', run.atk);
    if (mult > 1) fl('p', 'Relikt ×' + mult, '#ff5a5a');
    for (let i = 0; i < hits; i++) {
      if (E.hp <= 0) break;
      let d = Math.floor((dmg + P.str) * (1 + P.wut * WUT_PER_POINT));
      if (P.weak) d = Math.floor(d * .75);
      if (E.vul) d = Math.floor(d * 1.5);
      d = Math.max(0, d * mult);
      const ab = Math.min(E.block, d); E.block -= ab; E.hp -= d - ab;
      fl('e', d - ab > 0 ? '-' + (d - ab) : 'Block', '#ffd6c8');
    }
    C.shake = 'e';
  },
  addBlock(n) { C.P.block += n; fl('p', '+' + n + ' Block', '#a5cdee'); }
};
function addWut(n) { const P = C.P, o = P.wut; P.wut = Math.min(WUT_MAX, P.wut + n); if (P.wut > o) fl('p', '+' + (P.wut - o) + ' Wut', '#ff8a5a'); }
function previewDmg(base) {
  const P = C.P, E = C.E; let d = Math.floor((base + P.str) * (1 + P.wut * WUT_PER_POINT));
  if (P.weak) d = Math.floor(d * .75); if (E.vul) d = Math.floor(d * 1.5); return d;
}

function playCard(i) {
  if (C.busy || C.over) return;
  const c = C.hand[i], d = CARDS[c.id];
  if (d.t === 'mana') {
    if (C.land) return toast('Du hast diese Runde schon eine Mana-Karte gelegt.');
    if (C.field.length >= FIELD_MAX) return toast('Es liegen schon ' + FIELD_MAX + ' Mana-Karten.');
    C.hand.splice(i, 1); C.field.push(c); C.pool[d.c]++; C.land = true; C.sel = null; renderCombat(); return;
  }
  const k = costOf(c); if (!canPay(k)) return toast('Nicht genug Mana.');
  pay(k); C.hand.splice(i, 1); C.sel = null;
  if (c.mod === 'blut') { run.hp -= BLOOD_COST; fl('p', '-' + BLOOD_COST + ' Blutpreis', '#ff6a5a'); }
  let cm = 1;
  if (isCombo(c)) {
    cm = comboMultNext(); C.P.combo = Math.min(comboTable().length, C.P.combo + 1);
    if (cm > 1) fl('p', 'Kombo ×' + fmtX(cm), '#ffd76a');
  } else if (C.P.combo) { C.P.combo = 0; fl('p', 'Kombo vorbei', '#b0a080'); }
  for (const e of cardFx(c, cm)) { EFFECTS[e.do].run(e, G); if (C.E.hp <= 0) break; }
  if (c.mod === 'heiss') addWut(1);
  const sk = hero().skill; if (sk.onCardPlayed) sk.onCardPlayed(c, d);
  (c.mod === 'einmal' || d.status ? C.exile : C.disc).push(c);
  renderCombat();
  if (run.hp <= 0) lose(); else if (C.E.hp <= 0) win();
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
  P.weak = Math.max(0, P.weak - 1); E.vul = Math.max(0, E.vul - 1); E.block = 0;
  if (P.wut > 0) { const l = Math.min(WUT_DECAY, P.wut); P.wut -= l; fl('p', '-' + l + ' Wut', '#b07a5a'); }
  if (P.combo && !hasR('eisernerwille')) P.combo = 0;
  renderCombat(); await sleep(400);
  for (const act of E.intents) {
    for (const e of act) {
      await doEnemyEffect(e); renderCombat();
      if (run.hp <= 0) { C.busy = false; return lose(); }
      if (E.hp <= 0) { C.busy = false; return win(); }
      await sleep(260);
    }
    await sleep(200);
  }
  P.vul = Math.max(0, P.vul - 1); E.weak = Math.max(0, E.weak - 1);
  if (E.kind === 'boss' && !E.phase2 && E.hp < E.max / 2) { E.phase2 = true; banner(E.D.rage); }
  nextIntents(E); C.busy = false; startTurn();
}
function enemyAtk(e) { const E = C.E; let d = Math.max(1, e.v + E.add) + E.str; if (E.weak) d = Math.floor(d * .75); if (C.P.vul) d = Math.floor(d * 1.5); return d; }
async function doEnemyEffect(e) {
  const E = C.E, P = C.P;
  switch (e.t) {
    case 'atk':
      for (let i = 0; i < (e.n || 1); i++) {
        if (run.hp <= 0 || E.hp <= 0) break;
        const d = enemyAtk(e), ab = Math.min(P.block, d); P.block -= ab;
        if (P.trotz && ab > 0) { P.tacc += ab; const w = Math.floor(P.tacc / TROTZ_PER_WUT); if (w) { P.tacc -= w * TROTZ_PER_WUT; addWut(w); } }
        if (d - ab > 0 && P.konz) { P.konz = 0; fl('p', 'Konzentration verloren', '#b07a5a'); }
        run.hp -= d - ab; fl('p', d - ab > 0 ? '-' + (d - ab) : 'Geblockt', '#ffd6c8'); C.shake = 'p';
        if (P.thorns > 0) { E.hp -= P.thorns; fl('e', '-' + P.thorns + ' Dornen', '#9fd66d'); }
        renderCombat(); await sleep(280);
      }
      break;
    case 'blk': E.block += e.v + E.addB; fl('e', '+' + (e.v + E.addB) + ' Block', '#a5cdee'); break;
    case 'str': E.str += e.v; fl('e', '+' + e.v + ' Kraft', '#f1c75b'); break;
    case 'weak': P.weak += e.v; fl('p', 'Schwäche', '#d0a6f4'); break;
    case 'vul': P.vul += e.v; fl('p', 'Verwundbar', '#d0a6f4'); break;
    case 'burn': P.burn += e.v; fl('p', '+' + e.v + ' Brand', '#ff9a3a'); break;
    case 'heal': { const v = e.v + E.addB; E.hp = Math.min(E.max, E.hp + v); fl('e', '+' + v + ' LP', '#8fe08a'); break; }
    case 'brk': { const l = P.block - Math.floor(P.block / 2); P.block -= l; fl('p', 'Zerschmettert! -' + l + ' Block', '#ff6a5a'); C.shake = 'p'; break; }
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
    case 'burn': return ['i-atk', 'fire', '' + e.v, `Brand ${e.v}: Zu Beginn deines Zuges verlierst du so viele LP, danach sinkt der Brand um 1.`];
    case 'heal': return ['i-heal', 'heart', '+' + (e.v + E.addB), `Heilt sich um ${e.v + E.addB} LP.`];
    case 'brk': return ['i-atk', 'anvil', '½', 'Zerschmettern: halbiert deinen Block.'];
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
