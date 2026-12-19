/* Gemeinsame Oberflächen-Bausteine: Hinweise, Banner, Kopfleiste, Overlays, Deck, Regeln. */
let toastT;
function toast(t) {
  fx.querySelectorAll('.toast').forEach(e => e.remove());
  const d = h('div', 'toast', t); fx.appendChild(d);
  clearTimeout(toastT); toastT = setTimeout(() => d.remove(), 2600);
}
function banner(t) { const d = h('div', 'banner', t); fx.appendChild(d); setTimeout(() => d.remove(), 1400); }
/* Elemente mit data-i zeigen beim Antippen ihre Erklärung */
function bindInfo(root) { root.querySelectorAll('[data-i]').forEach(el => el.onclick = e => { e.stopPropagation(); toast(el.dataset.i); }); }

function topBar() {
  const t = h('div', 'top');
  const row = run.pending != null ? run.map[run.pending].row : (run.pos != null ? run.map[run.pos].row : 0);
  const relics = run.relics.map(k => `<button class="relic" data-i="<b>${RELICS[k].n}</b><br>${RELICS[k].d}">${imgHTML(RELICS[k].i[0], 2, RELICS[k].i[1])}</button>`).join('');
  t.innerHTML = `<span class="hp">${imgHTML('heart', 3)}${Math.max(0, run.hp)}/${run.max}</span><span class="relics">${relics}</span>
    <span class="st">${row > 20 ? 'Boss' : row === 0 ? 'Start' : 'Station ' + row + '/20'}</span>
    <button class="ib" id="deckB">Deck ${run.deck.length}</button><button class="ib" id="helpB">?</button>`;
  bindInfo(t);
  t.querySelector('#deckB').onclick = showDeck;
  t.querySelector('#helpB').onclick = showRules;
  return t;
}
function overlay(title, body) {
  const o = h('div', 'ov');
  o.innerHTML = `<div style="display:flex;align-items:center;gap:10px"><h2>${title}</h2><button class="btn" style="margin-left:auto">Schließen</button></div>`;
  const b = h('div', 'body'); if (typeof body === 'string') b.innerHTML = body; else b.appendChild(body);
  o.appendChild(b); o.querySelector('button').onclick = () => o.remove();
  document.body.appendChild(o); return o;
}
function cardInfoHTML(c) { return `<b>${cname(c)}</b> · ${TYPE[CARDS[c.id].t]} · ${costText(c)}<br>${fullDesc(c)}`; }
function showDeck() {
  const wrap = h('div'), info = h('div', 'info', 'Tippe eine Karte an, um sie genau zu lesen.'), g = h('div', 'grid');
  sortDeck(run.deck).forEach(c => {
    const el = cardEl(c);
    el.onclick = () => { g.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); info.innerHTML = cardInfoHTML(c); };
    g.appendChild(el);
  });
  wrap.append(info, g); overlay('Dein Deck (' + run.deck.length + ')', wrap);
}
function showRules() {
  const H = run ? hero() : HEROES.ritter;
  overlay('Spielregeln', `<div class="rules">
<p><b>Ziel:</b> Durchquere Grishas Wald (20 Stationen) und besiege danach den Wurzelkönig. Stirbst du, beginnt alles von vorn.</p>
<p><b>Pfad:</b> Tippe auf eine leuchtende Station. Wo sich der Weg teilt, bleibst du auf deinem Zweig, bis er wieder zusammenläuft. Station 10 und 20 sind immer Rastplätze.</p>
<p><b>Karten:</b> Zu Beginn ziehst du ${HAND_START} Karten, danach jede Runde ${DRAW_PER_TURN}. Am Rundenende darfst du höchstens ${HAND_MAX} behalten. Karte <b>nach oben ziehen</b> = ausspielen. <b>Antippen</b> = Erklärung lesen, dort kannst du sie auch ausspielen.</p>
<p><b>Mana:</b> Mana-Karten (Quellen) kosten nichts. Lege höchstens 1 pro Runde und maximal ${FIELD_MAX} insgesamt aus. Jede Quelle gibt jede Runde 1 Mana ihrer Farbe. Farbige Steine auf einer Karte = diese Farbe, graue Steine = beliebige Farbe. Nicht genutztes Mana verfällt. Eine gelegte Quelle <b>antippen</b> = für den Rest des Kampfes entfernen (mit Sicherheitsabfrage), um Platz für eine andere zu schaffen.</p>
<p><b>Block</b> fängt Schaden ab und bleibt über Runden erhalten. Die Gegnerfähigkeit <b>Zerschmettern</b> halbiert ihn.</p>
<p><b>Held:</b> ${H.n} – <b>${H.skill.n}</b>: ${H.skill.d}</p>
${H.colors.includes('R') ? `<p><b>Rot</b> = schnelle Angriffe und <b>Wut</b>: Jeder Wutpunkt erhöht deinen Angriffsschaden um 10 % (max. ${WUT_MAX} Wut). Am Ende deines Zuges sinkt die Wut um ${WUT_DECAY}. Manche Karten <b>kosten Wut</b> (Flammenstein mit Zahl): Ohne genug Wut kannst du sie nicht spielen. <b>Grün</b> = Verteidigung und <b>Dornen</b>: Jeder gegnerische Treffer verletzt den Angreifer (sein Block fängt das zuerst ab).</p>
<p><b>Kombo:</b> Kombokarten werden stärker, wenn du sie direkt hintereinander spielst: Die 2. wirkt ×1,7, ab der 3. ×2,5. Eine andere Karte oder das Ende deiner Runde beendet die Kombo. In der Schmiede kann jede Karte zur Kombokarte werden (Werte ×0,4).</p>` : `<p><b>Gelb</b> = Kontrolle und Gift. <b>Schuld:</b> Jede Karte gegen den Gegner gibt ihm Schuld. Bei ${GUILT_MAX} Schuld trifft ihn das <b>Urteil</b> (${URTEIL_DMG} Schaden am Block vorbei). <b>Gift</b> auf dem Gegner kostet ihn zu Beginn seines Zuges LP (am Block vorbei). <b>Versteinern</b>: Bei ${PETRIFY_AT} Stapeln (Elite und Boss: ${PETRIFY_AT_ELITE}) setzt der Gegner einen Zug aus. <b>Verwirrte</b> Gegner treffen sich manchmal selbst.</p>
<p><b>Blau</b> = Heilung und Läutern. <b>Gezeiten:</b> Runde 1 ist Flut (weißer Vollmond), Runde 2 Ebbe (schwarzer Neumond), dann im Wechsel. Karten mit „Flut:“ oder „Ebbe:“ wirken nur dann. <b>Segen:</b> Heilung über deine vollen LP wird zu Segen (höchstens ${SEGEN_MAX}). Manche blauen Karten kosten Segen (weißer Stein mit Zahl) oder werden damit stärker. <b>Läutern</b> entfernt deine schlechten Status ganz.</p>`}
<p><b>Gegner</b> zeigen oben an, was sie als Nächstes tun. Tippe Symbole und Werte an, um sie erklärt zu bekommen. Jeder Gegner handelt 1-mal pro Runde. Elite-Gegner sind stärker und hinterlassen ein Relikt. Der Boss wird unter halben LP rasend.</p>
<p><b>Gegner-Tricks:</b> <b>Brand</b> trifft zu Beginn deines Zuges – dein Block fängt ihn zuerst ab. <b>Gift</b> geht als Einziges am Block vorbei direkt auf die LP. <b>Ranken</b>: Jede gespielte Karte (außer Mana) verletzt dich. <b>Eingefroren</b>: Quellen geben eine Runde kein Mana. <b>Kraftlos</b>: halber Block. <b>Verwirrt</b>: Karten liegen verdeckt. <b>Bezirzt</b>: keine Angriffe. <b>Erzürnt</b>: nur Angriffe. Gegner mit <b>Dornen</b> verletzen dich, wenn du sie triffst (dein Block fängt zuerst ab); <b>Illusorisch</b> lässt deine Treffer ins Leere gehen.</p>
<p><b>Rastplatz:</b> heilen, eine Karte entfernen oder eine neue Quelle entdecken. <b>Schmiede:</b> eine Karte verändern – meist stärker, aber mit Nachteil (z. B. <b>Leicht</b>: 1 Mana billiger, aber schwächer; <b>Heißblütig</b>: +1 Wut, aber am Rundenende abgeworfen).</p>
<p><b>Statuskarten</b> wirken bis zum Ende des Kampfes und sind danach für diesen Kampf aus dem Spiel.</p>
<p><b>Als App installieren:</b> iPhone: Safari → Teilen → „Zum Home-Bildschirm“. Android: Chrome → Menü ⋮ → „App installieren“. Danach läuft das Spiel auch ohne Internet.</p>
<p class="ver">Version ${GAME_VERSION}</p></div>`);
}

/* KARTENTEXT ANPASSEN: Passt Name oder Text nicht auf eine Karte, wird nur dort die Schrift schrittweise kleiner
   (Name bis 7 px, Text bis 8,5 px). Das Bildfeld bleibt immer gleich groß – zu lange Texte in effects.js (short) kürzen. Läuft automatisch für jede neu angezeigte Karte und noch einmal,
   sobald die Pixelschrift geladen ist. */
function fitBox(el, min) {
  if (!el) return;
  el.style.fontSize = '';
  let s = parseFloat(getComputedStyle(el).fontSize);
  const over = () => el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth;
  while (over() && s > min) { s -= 0.5; el.style.fontSize = s + 'px'; }
}
function fitCard(card) { fitBox(card.querySelector('.cname'), 7); fitBox(card.querySelector('.ctext'), 8.5); }
function fitCards(root) {
  if (root.classList && root.classList.contains('card')) fitCard(root);
  if (root.querySelectorAll) root.querySelectorAll('.card').forEach(fitCard);
}
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) fitCards(n); })))
  .observe(document.body, { childList: true, subtree: true });
if (document.fonts) {
  document.fonts.ready.then(() => fitCards(document.body));
  /* Die Ziffern-Schrift lädt erst, wenn Zahlen erscheinen – danach neu anpassen */
  document.fonts.addEventListener('loadingdone', () => fitCards(document.body));
}
