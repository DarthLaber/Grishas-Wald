/* Karten-Logik: Werte inkl. Modifikator, Kosten, Texte und Karten-Element. */
const mkCard = (id, mod = null) => ({ uid: UID++, id, mod });
const cardColors = d => d.c.split('');

/* Effektliste einer Karte, Zahlen mit Schmiede-Modifikator skaliert. */
function cardFx(c) {
  const d = CARDS[c.id], m = c.mod ? MODS[c.mod].m : 1;
  return d.fx.map(e => {
    const o = { ...e };
    if (m !== 1) (EFFECTS[e.do].scale || []).forEach(k => { if (o[k]) o[k] = Math.ceil(o[k] * m); });
    return o;
  });
}
function costOf(c) {
  const k = { R: 0, G: 0, B: 0, Y: 0, A: 0, ...CARDS[c.id].cost };
  if (c.mod === 'schwer') k.A++;
  return k;
}
const cname = c => CARDS[c.id].n + (c.mod ? '+' : '');

function costHTML(c) {
  const d = CARDS[c.id];
  if (d.t === 'mana') return '<span class="gem Z">◆</span>';
  const k = costOf(c); let s = '';
  for (const col of [...Object.keys(COLORS), 'A']) for (let i = 0; i < k[col]; i++) s += `<span class="gem ${col}"></span>`;
  return s || '<span class="gem Z">0</span>';
}
function costText(c) {
  if (CARDS[c.id].t === 'mana') return 'Keine Kosten · max. 1 pro Runde';
  const k = costOf(c), p = [];
  for (const col of Object.keys(COLORS)) if (k[col]) p.push(k[col] + ' ' + COLORS[col].n);
  if (k.A) p.push(k.A + ' beliebig');
  return 'Kosten: ' + (p.join(' + ') || 'keine');
}
function shortTxt(c) {
  const d = CARDS[c.id];
  if (d.t === 'mana') return '+1 Mana<br>pro Runde';
  return cardFx(c).map(e => EFFECTS[e.do].short(e)).slice(0, 3).join('<br>');
}
function fullDesc(c) {
  const d = CARDS[c.id];
  let s = d.t === 'mana'
    ? `Mana-Karte. Bleibt liegen und gibt ab sofort jede Runde 1 ${COLORS[d.c].n.toLowerCase()}es Mana.`
    : cardFx(c).map(e => EFFECTS[e.do].txt(e)).join(' ');
  if (c.mod) s += `<div class="modt">${MODS[c.mod].n}: ${MODS[c.mod].d}</div>`;
  return s;
}
/* Schadensvorschau im Kampf (Wut, Kraft, Schwäche, Verwundbar eingerechnet). */
function dmgLine(c) {
  if (!C) return '';
  const e = cardFx(c).find(x => EFFECTS[x.do].dmg);
  if (!e) return '';
  const d = previewDmg(EFFECTS[e.do].dmg(e));
  return `<div class="modt">Mit Wut, Kraft und Effekten gerade: ${d}${e.hits > 1 ? ' × ' + e.hits : ''} Schaden</div>`;
}
const ICON = { atk: 'sword', def: 'shield', skill: 'spark', mana: 'gem' };
function cardEl(c) {
  const d = CARDS[c.id];
  const el = h('div', 'card c' + d.c + (c.mod ? ' m-' + c.mod : ''));
  const art = imgHTML(ICON[d.t], 4, d.t === 'mana' ? COLORS[d.c].gem : null);
  el.innerHTML = `<div class="cost">${costHTML(c)}</div><div class="cname">${cname(c)}</div><div class="art">${art}</div>`
    + `<div class="ctext">${shortTxt(c)}</div><div class="ctype">${c.mod ? `<span class="mtag">${MODS[c.mod].n}</span>` : TYPE[d.t]}</div>`;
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
