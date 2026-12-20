/* BILDSCHIRME außerhalb des Kampfes: Titel, Klassenwahl, Pfad, Stationen, Belohnungen, Ende. */
const SOURCE_CHANCE_IN_REWARD = 0.18; /* Chance, dass ein Belohnungsplatz eine Quelle ist */
const REST_HEAL = 0.3;
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

/* ---------- Titel ---------- */
function renderTitle() {
  const saved = load(); app.innerHTML = '';
  const t = h('div', 'title');
  t.innerHTML = `<h1>Grishas Wald</h1><p>Kannst du den tiefen Wald erreichen?</p>`;
  if (saved) {
    const b = h('button', 'btn gold', 'Weiterspielen');
    b.onclick = () => { run = saved; if (run.pending != null) enterNode(run.pending); else renderMap(); };
    t.appendChild(b);
  }
  const n = h('button', 'btn' + (saved ? '' : ' gold'), 'Neuer Lauf');
  n.onclick = () => { if (saved) { const o = confirmBox('Neuer Lauf?', 'Dein gespeicherter Lauf geht dabei verloren.', () => { clearSave(); renderHeroSelect(); }, 'Ja, neu beginnen'); } else renderHeroSelect(); };
  const r = h('button', 'btn', 'Spielregeln'); r.onclick = showRules;
  t.append(n, r);
  if (!isStandalone()) {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    t.appendChild(h('div', 'install', ios
      ? '<b>Als App spielen:</b> In Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“. Danach läuft das Spiel auch ohne Internet.'
      : '<b>Als App spielen:</b> Im Browsermenü ⋮ „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen. Danach läuft das Spiel auch ohne Internet.'));
  }
  t.appendChild(h('p', 'ver', 'Version ' + GAME_VERSION));
  app.appendChild(t);
}
/* Kleiner Bestätigungsdialog (alert/confirm sind auf Handys unschön) */
/* Sicherheitsabfrage mit Ja/Abbrechen. yes = Beschriftung des Ja-Knopfes. */
function confirmBox(title, text, onYes, yes = 'Ja') {
  const o = h('div', 'ov'); o.innerHTML = `<div class="scr" style="justify-content:center"><h2>${title}</h2><p>${text}</p></div>`;
  const s = o.firstChild, y = h('button', 'btn red', yes), n = h('button', 'btn', 'Abbrechen');
  y.onclick = () => { o.remove(); onYes(); }; n.onclick = () => o.remove();
  s.append(y, n); document.body.appendChild(o); return o;
}
function renderHeroSelect() {
  app.innerHTML = '';
  const s = h('div', 'title', '<h1 style="font-size:34px">Wähle deinen Helden</h1>'), list = h('div', 'heroes');
  Object.entries(HEROES).forEach(([id, H]) => {
    const cols = H.colors.map(c => COLORS[c].n).join(' & ');
    const b = h('button', 'opt', `${imgHTML(H.spr, 4)}<span><b>${H.n}</b>${cols} · ${H.desc}<br><span style="color:var(--gold)">${H.skill.n}:</span> ${H.skill.d}</span>`);
    b.onclick = () => newRun(id); list.appendChild(b);
  });
  const back = h('button', 'btn', 'Zurück'); back.onclick = renderTitle;
  s.append(list, back); app.appendChild(s);
}

/* ---------- Pfad ---------- */
const NODEI = { enemy: ['sword', 'Gegner'], elite: ['skull', 'Elite'], rest: ['fire', 'Rastplatz'], upgrade: ['anvil', 'Schmiede'], boss: ['crown', 'Boss'] };
const LX = [[50], [30, 70], [18, 50, 82]], ROWH = 80;
function reachable() { return run.pos == null ? run.map.filter(n => n.row === 1).map(n => n.id) : run.map[run.pos].next; }
function renderMap() {
  app.innerHTML = ''; app.appendChild(topBar());
  app.appendChild(h('div', 'maphead', '<h2>Grishas Wald</h2><p>Wähle deine nächste Station.</p>'));
  const wrap = h('div', 'mapwrap'), H = 21 * ROWH + 70, map = h('div', 'map'); map.style.height = H + 'px';
  const Y = r => H - 46 - (r - 1) * ROWH, X = n => LX[n.L - 1][n.lane];
  const reach = reachable();
  let svg = `<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none">`;
  run.map.forEach(n => n.next.forEach(id => {
    const m = run.map[id], on = run.visited.includes(n.id) && (run.visited.includes(id) || reach.includes(id));
    svg += `<line x1="${X(n)}" y1="${Y(n.row)}" x2="${X(m)}" y2="${Y(m.row)}" stroke="${on ? '#c9a24a' : '#4a4535'}" stroke-width="${on ? 4 : 3}" stroke-dasharray="${on ? '0' : '6 6'}" vector-effect="non-scaling-stroke"/>`;
  }));
  map.innerHTML = svg + '</svg>';
  run.map.forEach(n => {
    const b = h('button', 'node' + (n.type === 'boss' ? ' boss' : ''));
    b.style.left = X(n) + '%'; b.style.top = Y(n.row) + 'px';
    b.appendChild(sprImg(NODEI[n.type][0], n.type === 'boss' ? 6 : 4));
    if (run.visited.includes(n.id)) b.classList.add('done');
    else if (reach.includes(n.id)) { b.classList.add('reach'); b.onclick = () => enterNode(n.id); }
    else { b.classList.add('lock'); b.onclick = () => toast(NODEI[n.type][1] + ' · ' + (n.row > 20 ? 'Boss' : 'Station ' + n.row)); }
    if (n.L === 1 && n.row < 21) b.appendChild(h('span', 'rn', '' + n.row));
    map.appendChild(b);
  });
  if (run.pos != null) {
    const p = run.map[run.pos], m = h('div', 'marker'); m.appendChild(sprImg(hero().spr, 2));
    m.style.left = X(p) + '%'; m.style.top = (Y(p.row) - 26) + 'px'; map.appendChild(m);
  }
  wrap.appendChild(map); app.appendChild(wrap);
  const lg = h('div', 'legend'); Object.values(NODEI).forEach(([i, t]) => lg.innerHTML += `<span>${imgHTML(i, 2)}${t}</span>`); app.appendChild(lg);
  bindInfo(app);
  const curRow = run.pos == null ? 1 : run.map[run.pos].row;
  requestAnimationFrame(() => { wrap.scrollTop = Y(curRow) - wrap.clientHeight * 0.62; });
}
function enterNode(id) {
  run.pending = id; save(); const n = run.map[id];
  if (n.type === 'enemy' || n.type === 'elite' || n.type === 'boss') startCombat(n.type, n.row);
  else if (n.type === 'rest') renderRest();
  else renderUpgrade();
}
function completeNode() { run.visited.push(run.pending); run.pos = run.pending; run.pending = null; save(); renderMap(); }

/* ---------- Belohnungen ---------- */
function rewardCards() {
  const pool = rewardPool(), srcs = heroManaIds(), out = [];
  let guard = 0;
  while (out.length < 3 && guard++ < 100) { const k = Math.random() < SOURCE_CHANCE_IN_REWARD ? pick(srcs) : pick(pool); if (!out.includes(k)) out.push(k); }
  return out.map(k => mkCard(k));
}
function cardPicker(cards, info, onPick, label) {
  const g = h('div', 'grid'), btn = h('button', 'btn gold', label); let sel = null; btn.disabled = true;
  cards.forEach(c => {
    const el = cardEl(c);
    el.onclick = () => { g.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); sel = c; btn.disabled = false; info.innerHTML = cardInfoHTML(c); };
    g.appendChild(el);
  });
  btn.onclick = () => sel && onPick(sel);
  return [g, btn];
}
function screen(html) { app.innerHTML = ''; app.appendChild(topBar()); const s = h('div', 'scr', html); app.appendChild(s); return s; }
function renderCardReward() {
  const s = screen('<h2>Beute</h2><p>Wähle eine Karte für dein Deck.</p>');
  const info = h('div', 'info', 'Tippe eine Karte an, um sie zu lesen.');
  const [g, btn] = cardPicker(rewardCards(), info, c => { run.deck.push(c); completeNode(); }, 'Ins Deck nehmen');
  const sk = h('button', 'btn', 'Überspringen'); sk.onclick = completeNode;
  s.append(g, info, btn, sk);
}
function renderRelic(next) {
  const opts = shuffle(Object.keys(RELICS).filter(k => !run.relics.includes(k))).slice(0, 2);
  if (!opts.length) return next();
  const s = screen('<h2>Relikt gefunden</h2><p>Die Elite hinterlässt eine dauerhafte Verbesserung. Wähle eine.</p>');
  opts.forEach(k => {
    const R = RELICS[k], b = h('button', 'opt', `${imgHTML(R.i[0], 4, R.i[1])}<span><b>${R.n}</b>${R.d}</span>`);
    b.onclick = () => { run.relics.push(k); if (R.onGet) R.onGet(); save(); next(); };
    s.appendChild(b);
  });
}

/* ---------- Rastplatz ---------- */
function renderRest() {
  const heal = Math.ceil(run.max * REST_HEAL);
  const s = screen(`<div style="display:flex;justify-content:center;gap:10px;align-items:flex-end;margin-top:8px">${imgHTML(hero().spr, 5)}${imgHTML('fire', 7)}</div><h2>Rastplatz</h2><p>Das Feuer knistert. Wähle eine Sache.</p>`);
  const a = h('button', 'opt', `${imgHTML('heart', 5)}<span><b>Rasten</b>Heile ${Math.min(heal, run.max - run.hp)} LP (${REST_HEAL * 100} % deiner max. LP).</span>`);
  a.disabled = run.hp >= run.max; a.onclick = () => { run.hp = Math.min(run.max, run.hp + heal); completeNode(); };
  const b = h('button', 'opt', `${imgHTML('skull', 5)}<span><b>Karte verbrennen</b>Entferne eine Karte dauerhaft aus deinem Deck.</span>`);
  b.disabled = run.deck.length <= 5; b.onclick = renderRemove;
  const q = h('button', 'opt', `${imgHTML('gem', 5, COLORS[hero().colors[1]].gem)}<span><b>Quelle entdecken</b>Wähle eine von drei Mana-Karten für dein Deck.</span>`);
  q.onclick = renderSources;
  const c = h('button', 'btn', 'Weitergehen'); c.onclick = completeNode;
  s.append(a, b, q, c);
}
function renderSources() {
  const s = screen('<h2>Quelle entdecken</h2><p>Im Unterholz sprudeln drei Quellen. Welche nimmst du mit?</p>');
  const srcs = heroManaIds(), ids = shuffle([...srcs, ...Array.from({ length: 3 - srcs.length }, () => pick(srcs))]).slice(0, 3);
  const info = h('div', 'info', 'Tippe eine Quelle an.');
  const [g, btn] = cardPicker(ids.map(id => mkCard(id)), info, c => { run.deck.push(c); completeNode(); }, 'Ins Deck nehmen');
  const bk = h('button', 'btn', 'Zurück'); bk.onclick = renderRest;
  s.append(g, info, btn, bk);
}
function renderRemove() {
  const s = screen('<h2>Karte verbrennen</h2><p>Welche Karte soll ins Feuer?</p>');
  const info = h('div', 'info', 'Tippe eine Karte an.');
  const [g, btn] = cardPicker(sortDeck(run.deck), info, c => { run.deck = run.deck.filter(x => x.uid !== c.uid); completeNode(); }, 'Verbrennen');
  const bk = h('button', 'btn', 'Zurück'); bk.onclick = renderRest;
  s.append(info, btn, bk, g);
}

/* ---------- Schmiede ---------- */
function renderUpgrade() {
  const s = screen(`<div style="display:flex;justify-content:center;margin-top:6px">${imgHTML('anvil', 7)}</div><h2>Verfluchte Schmiede</h2><p>Eine Karte wird stärker – aber nichts ist umsonst.</p>`);
  const el = shuffle(run.deck.filter(c => !c.mod && CARDS[c.id].t !== 'mana' && Object.keys(MODS).some(k => modAllowed(c, k)))).slice(0, 3);
  if (!el.length) s.appendChild(h('div', 'info', 'Keine Karte kann hier verbessert werden.'));
  el.forEach(c => {
    const mod = pick(Object.keys(MODS).filter(k => modAllowed(c, k))), up = { ...c, mod }, box = h('div', 'upg');
    const side = h('div', 'side', `<b style="color:var(--gold)">${MODS[mod].n}</b><span>${MODS[mod].d}</span>`);
    const go = h('button', 'btn gold', 'Schmieden'); go.onclick = () => { run.deck.find(x => x.uid === c.uid).mod = mod; completeNode(); };
    side.appendChild(go);
    const ce = cardEl(c), ue = cardEl(up);
    ce.onclick = () => toast(`<b>${cname(c)}</b><br>${fullDesc(c)}`); ue.onclick = () => toast(`<b>${cname(up)}</b><br>${fullDesc(up)}`);
    box.append(ce, h('span', 'arr', '→'), ue, side); s.appendChild(box);
  });
  const sk = h('button', 'btn', 'Weitergehen'); sk.onclick = completeNode; s.appendChild(sk);
}

/* ---------- Ende ---------- */
function renderEnd(won) {
  app.innerHTML = ''; const row = run.pending != null ? run.map[run.pending].row : 0, t = h('div', 'title');
  t.innerHTML = won
    ? `<div class="duo">${imgHTML(hero().spr, 7)}${imgHTML('crown', 6)}</div><h1>Sieg</h1><p>Der Wurzelkönig ist gefallen. Der Wald atmet auf.</p><p class="small">Deck: ${run.deck.length} Karten · Relikte: ${run.relics.length} · LP übrig: ${run.hp}</p>`
    : `<div class="duo">${imgHTML('skull', 10)}</div><h1>Gefallen</h1><p>Der Wald hat dich verschlungen – an ${row > 20 ? 'dem Wurzelkönig' : 'Station ' + row + ' von 20'}.</p><p class="small">Deck: ${run.deck.length} Karten · Relikte: ${run.relics.length}</p>`;
  const b = h('button', 'btn gold', 'Neuer Lauf'); b.onclick = renderHeroSelect; t.appendChild(b);
  app.appendChild(t);
}
