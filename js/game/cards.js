/* Karten-Logik: Werte inkl. Modifikator, Kosten, Texte und Karten-Element. */
const mkCard = (id, mod = null) => ({ uid: UID++, id, mod });
const cardColors = d => d.c.split('');

/* Kombokarte? Entweder von Haus aus (combo:true) oder per Schmiede-Modifikator „Kombo“. */
const isCombo = c => !!CARDS[c.id].combo || c.mod === 'kombo';
/* Kombo-Faktor, mit dem diese Karte gerade wirken würde (außerhalb des Kampfes 1). */
const comboMultFor = c => (C && isCombo(c)) ? comboMultNext() : 1;
const fmtX = x => String(x).replace('.', ',');

/* Effektliste einer Karte, Zahlen mit Schmiede-Modifikator skaliert (und ggf. danach mit Kombo-Faktor cm). */
function cardFx(c, cm = 1) {
  const d = CARDS[c.id], m = c.mod ? MODS[c.mod].m : 1;
  return d.fx.map(e => {
    const o = { ...e }, sc = EFFECTS[e.do].scale || [];
    if (m !== 1) sc.forEach(k => { if (o[k]) o[k] = Math.ceil(o[k] * m); });
    if (cm !== 1) sc.forEach(k => { if (o[k]) o[k] = Math.ceil(o[k] * cm); });
    return o;
  });
}
function costOf(c) {
  const d = CARDS[c.id], k = { R: 0, G: 0, B: 0, Y: 0, A: 0, ...d.cost };
  if (c.mod === 'schwer') k.A++;
  if (c.mod === 'leicht') cheaper(k, 1, d);
  if (C && C.P.krieger && d.t === 'atk') cheaper(k, C.P.krieger, d);
  if (C && C.P.fast > 0 && d.t !== 'mana') cheaper(k, 1, d); /* Schnell (Spieler) */
  return k;
}
/* Kosten um n Mana senken: zuerst beliebiges (grau), dann Kartenfarben – nie unter 0. */
function cheaper(k, n, d) {
  const order = ['A', ...cardColors(d), ...Object.keys(COLORS)];
  for (; n > 0; n--) { const col = order.find(x => k[x] > 0); if (!col) break; k[col]--; }
}
const cname = c => CARDS[c.id].n + (c.mod ? '+' : '');

function costHTML(c) {
  const d = CARDS[c.id];
  if (d.t === 'mana') return '<span class="gem Z">◆</span>';
  const k = costOf(c); let s = '';
  for (const col of [...Object.keys(COLORS), 'A']) for (let i = 0; i < k[col]; i++) s += `<span class="gem ${col}"></span>`;
  if (d.wut) s += `<span class="gem W">${d.wut}</span>`;
  if (d.segen) s += `<span class="gem S">${d.segen}</span>`;
  return s || '<span class="gem Z">0</span>';
}
function costText(c) {
  if (CARDS[c.id].t === 'mana') return 'Keine Kosten · max. 1 pro Runde';
  const k = costOf(c), p = [];
  for (const col of Object.keys(COLORS)) if (k[col]) p.push(k[col] + ' ' + COLORS[col].n);
  if (k.A) p.push(k.A + ' beliebig');
  if (CARDS[c.id].wut) p.push(CARDS[c.id].wut + ' Wut');
  if (CARDS[c.id].segen) p.push(CARDS[c.id].segen + ' Segen');
  return 'Kosten: ' + (p.join(' + ') || 'keine');
}
function shortTxt(c) {
  const d = CARDS[c.id];
  if (d.t === 'mana') return '+1 Mana<br>pro Runde';
  const cm = comboMultFor(c), fx = cardFx(c, cm).map(e => EFFECTS[e.do].short(e)).filter(Boolean).slice(0, 3);
  return `<span>${fx.join('<br>')}</span>`;
}
function fullDesc(c) {
  const d = CARDS[c.id];
  let s = d.t === 'mana'
    ? `Mana-Karte. Bleibt liegen und gibt ab sofort jede Runde 1 ${COLORS[d.c].n.toLowerCase()}es Mana.`
    : cardFx(c, comboMultFor(c)).map(e => EFFECTS[e.do].txt(e)).join(' ');
  if (d.status) s += '<div class="modt">Statuskarte: wirkt bis zum Ende des Kampfes und ist danach für diesen Kampf aus dem Spiel.</div>';
  if (d.once) s += '<div class="modt">Verschwindet nach dem Ausspielen für den Rest des Kampfes.</div>';
  if (isCombo(c)) s += `<div class="modt">${comboText()}${C && comboMultFor(c) > 1 ? ' Gerade: ×' + fmtX(comboMultFor(c)) + '.' : ''}</div>`;
  if (c.mod) s += `<div class="modt">${MODS[c.mod].n}: ${MODS[c.mod].d}</div>`;
  return s;
}
/* Schadensvorschau im Kampf (Wut, Kraft, Schwäche, Verwundbar eingerechnet). */
function dmgLine(c) {
  if (!C) return '';
  const e = cardFx(c, comboMultFor(c)).find(x => EFFECTS[x.do].dmg);
  if (!e) return '';
  const d = previewDmg(EFFECTS[e.do].dmg(e), EFFECTS[e.do].noWutBonus);
  return `<div class="modt">Mit Wut, Kraft, Kombo und Effekten gerade: ${d}${e.hits > 1 ? ' × ' + e.hits : ''} Schaden</div>`;
}
/* Unterste Zeile der Karte: Kombo (mit aktuellem Faktor) > Schmiede-Modifikator > Kartentyp.
   Kurz halten – die volle Beschreibung erscheint beim Antippen. */
function ctypeHTML(c) {
  if (isCombo(c)) { const cm = comboMultFor(c); return `<b class="kombo">Kombo${cm > 1 ? ' ×' + fmtX(cm) : ''}</b>`; }
  return c.mod ? `<span class="mtag">${MODS[c.mod].n}</span>` : CARDS[c.id].status ? 'Status' : TYPE[CARDS[c.id].t];
}
const ICON = { atk: 'sword', def: 'shield', skill: 'spark', mana: 'gem' };
function cardEl(c) {
  const d = CARDS[c.id];
  const el = h('div', 'card c' + d.c + (c.mod ? ' m-' + c.mod : ''));
  /* Eigenes Kartenbild (img/karten/<id>.png), sonst das Symbol des Kartentyps */
  const pic = cardPicHTML(c.id), art = pic || imgHTML(ICON[d.t], 4, d.t === 'mana' ? COLORS[d.c].gem : null);
  el.innerHTML = `<div class="cost">${costHTML(c)}</div><div class="cname">${cname(c)}</div><div class="art${pic ? ' pic' : ''}">${art}</div>`
    + `<div class="ctext">${shortTxt(c)}</div><div class="ctype">${ctypeHTML(c)}</div>`;
  return el;
}
function sortDeck(d) {
  const ord = { mana: 0, atk: 1, def: 2, skill: 3 };
  return d.slice().sort((a, b) => ord[CARDS[a.id].t] - ord[CARDS[b.id].t] || CARDS[a.id].c.localeCompare(CARDS[b.id].c) || a.id.localeCompare(b.id));
}
/* Belohnungspool: Karten in den Farben des Helden (keine Grundkarten). */
function rewardPool() {
  const cols = hero().colors;
  return Object.keys(CARDS).filter(k => { const d = CARDS[k]; return d.t !== 'mana' && !d.basic && cardColors(d).every(x => cols.includes(x)); });
}
const heroManaIds = () => hero().colors.map(x => 'mana' + x);
