/* KAMPF-DARSTELLUNG: baut den Kampfbildschirm bei jeder Änderung neu auf und verarbeitet Tippen/Ziehen. */
const DRAG_PLAY_DY = -90; /* so weit (px) nach oben ziehen, um eine Karte auszuspielen */

function tapCard(i) {
  if (C.busy || C.over) return;
  if (C.discN) { C.discSel.has(i) ? C.discSel.delete(i) : C.discSel.size < C.discN && C.discSel.add(i); renderCombat(); return; }
  if (C.sel === i) playCard(i); else { C.sel = i; renderCombat(); }
}
function dragCard(ev, el, i) {
  if (C.busy || C.over) return;
  ev.preventDefault();
  const sx = ev.clientX, sy = ev.clientY, id = ev.pointerId; let drag = false;
  try { el.setPointerCapture(id); } catch (e) {}
  const mv = e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!drag && !C.discN && Math.hypot(dx, dy) > 10) { drag = true; el.style.transition = 'none'; el.style.zIndex = 60; el.classList.remove('sel'); }
    if (drag) { el.style.transform = `translate(${dx}px,${dy}px) scale(1.08)`; el.classList.toggle('ready', dy < DRAG_PLAY_DY); }
  };
  const up = e => {
    if (e.pointerId !== id) return;
    el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
    if (!drag) { if (e.type === 'pointerup') tapCard(i); return; }
    const c = C.hand[i];
    if (e.type === 'pointerup' && e.clientY - sy < DRAG_PLAY_DY) { C.sel = null; playCard(i); }
    if (C && C.hand.includes(c)) renderCombat();
  };
  el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
const stat = (cls, info, txt) => `<span class="stat ${cls}" data-i="${info}">${txt}</span>`;

function renderCombat() {
  if (!C) return;
  const E = C.E, P = C.P, H = hero();
  app.innerHTML = ''; app.appendChild(topBar());
  const cb = h('div', 'combat');

  /* Gegner */
  const ez = h('div', 'ezone'), it = h('div', 'intents');
  if (E.stunned) { const d = h('div', 'intent i-deb', imgHTML('skull', 2) + 'setzt aus'); d.dataset.i = 'Versteinert: Der Gegner setzt seinen nächsten Zug aus.'; it.appendChild(d); }
  else E.intents.flat().forEach(e => { const [cl, ic, txt, info] = intentInfo(e); const d = h('div', 'intent ' + cl, imgHTML(ic, 2) + txt); d.dataset.i = info; it.appendChild(d); });
  const sp = h('div', 'esprite'); sp.id = 'esp'; sp.appendChild(enemyImg(E.D, E.kind === 'boss' ? 8 : E.kind === 'elite' ? 8 : 10));
  const [el, ec] = ELEM[E.D.col];
  const est = [];
  if (E.block) est.push(stat('s-blk', 'Block: fängt Schaden ab. Verfällt beim Gegner zu Beginn seines Zuges.', 'Block ' + E.block));
  if (E.str) est.push(stat('s-str', `Kraft: +${E.str} Schaden pro Treffer.`, 'Kraft ' + E.str));
  if (E.weak) est.push(stat('s-deb', 'Geschwächt: macht 25 % weniger Schaden.', 'Schwach ' + E.weak));
  if (E.vul) est.push(stat('s-deb', 'Verwundbar: erleidet 50 % mehr Schaden.', 'Verwundbar ' + E.vul));
  if (E.thorns) est.push(stat('s-thr', `Dornen: Jeder deiner Treffer verletzt dich um ${E.thorns} (dein Block fängt zuerst ab).`, 'Dornen ' + E.thorns));
  if (E.wut) est.push(stat('s-wut', `Wut ${E.wut}: Seine Angriffe machen +${E.wut * 10} % Schaden. Sinkt nach jedem Gegnerzug um ${WUT_DECAY}.`, 'Wut ' + E.wut));
  if (E.illu) est.push(stat('s-ill', `Illusorisch: Deine nächsten ${E.illu} Treffer gehen ins Leere. Verfällt zu Beginn seines Zuges.`, 'Illusion ' + E.illu));
  if (E.fast) est.push(stat('s-str', 'Schnell: Handelt im nächsten Zug 2-mal.', 'Schnell ' + E.fast));
  if (E.poison) est.push(stat('s-poi', `Gift: Zu Beginn seines Zuges verliert er ${E.poison} LP (am Block vorbei), danach sinkt es um 1${P.schleich ? ' – Schleichendes Gift: sinkt gerade nicht' : ''}.`, 'Gift ' + E.poison));
  if (E.petrify) est.push(stat('s-stn', `Versteinern ${E.petrify}/${petrifyAt()}: Bei ${petrifyAt()} Stapeln setzt der Gegner seinen nächsten Zug aus, danach fällt Versteinern auf 0.`, `Stein ${E.petrify}/${petrifyAt()}`));
  if (E.stunned) est.push(stat('s-stn', 'Versteinert: Der Gegner setzt seinen nächsten Zug aus.', 'Versteinert'));
  if (E.guilt || H.colors.includes('Y')) est.push(stat('s-gui', `Schuld ${E.guilt}/${GUILT_MAX}: Bei ${GUILT_MAX} Schuld trifft ihn das Urteil – ${URTEIL_DMG} Schaden am Block vorbei. Danach fällt die Schuld auf 0.`, `Schuld ${E.guilt}/${GUILT_MAX}`));
  if (E.confuse) est.push(stat('s-deb', 'Verwirrt: Jeder seiner Treffer kann ihn mit 25 % Chance selbst treffen.', 'Verwirrt ' + E.confuse));
  ez.append(it, sp);
  const tag = (E.kind === 'elite' ? ' · Elite' : E.kind === 'boss' ? (E.phase2 ? ' · Boss – rasend' : ' · Boss') : '') + (E.intents.length > 1 ? ' – 2 Aktionen' : '');
  ez.insertAdjacentHTML('beforeend', `<div class="ename" style="color:${ec}">${E.D.n}</div><div class="etag">${el}${tag}</div>
    <div class="bar"><i style="width:${Math.max(0, E.hp) / E.max * 100}%"></i><b>${Math.max(0, E.hp)} / ${E.max}</b></div><div class="stats">${est.join('')}</div>`);

  /* Held */
  const pz = h('div', 'pzone'), ps = h('div'); ps.id = 'psp'; ps.appendChild(sprImg(H.spr, 4));
  const pst = [stat('s-blk', 'Block fängt Schaden ab und bleibt über Runden erhalten. Zerschmettern halbiert ihn.', 'Block ' + P.block)];
  if (H.colors.includes('R') || P.wut) pst.push(stat('s-wut', `Wut ${P.wut}/${wutMax()}: Deine Angriffe machen +${P.wut * 10} % Schaden. Am Ende deines Zuges sinkt die Wut um ${wutDecay()}.`, `Wut ${P.wut} · +${P.wut * 10}%`));
  if (usesTide()) pst.push(isFlut()
    ? stat('s-tide', 'Flut (weißer Vollmond): Karten mit „Flut:“ wirken jetzt. Die Gezeit wechselt jede Runde.', '<i class="moon full"></i>Flut')
    : stat('s-tide', 'Ebbe (schwarzer Neumond): Karten mit „Ebbe:“ wirken jetzt. Die Gezeit wechselt jede Runde.', '<i class="moon new"></i>Ebbe'));
  if (P.segen || H.colors.includes('B')) pst.push(stat('s-seg', `Segen ${P.segen}/${SEGEN_MAX}: Heilung über deine vollen LP wird zu Segen. Blaue Karten verbrauchen ihn oder werden damit stärker.`, `Segen ${P.segen}`));
  pst.push(stat('s-skl', `<b>${H.n} – ${H.skill.n}</b><br>${H.skill.d}`, H.skill.n));
  if (P.thorns) pst.push(stat('s-thr', `Dornen: Jeder gegnerische Treffer fügt dem Angreifer ${P.thorns} Schaden zu (sein Block fängt zuerst ab).`, 'Dornen ' + P.thorns));
  if (P.str) pst.push(stat('s-str', `Kraft: +${P.str} Schaden pro Treffer.`, 'Kraft ' + P.str));
  if (P.weak) pst.push(stat('s-deb', 'Geschwächt: Deine Angriffe machen 25 % weniger Schaden.', 'Schwach ' + P.weak));
  if (P.vul) pst.push(stat('s-deb', 'Verwundbar: Du erleidest 50 % mehr Schaden.', 'Verwundbar ' + P.vul));
  if (P.poison) pst.push(stat('s-poi', `Gift: Zu Beginn deines Zuges verlierst du ${P.poison} LP – geht am Block vorbei. Sinkt am Ende deines Zuges um 1.`, 'Gift ' + P.poison));
  if (P.ranken) pst.push(stat('s-thr', `Ranken: Jede Karte, die du spielst (außer Mana), kostet dich ${P.ranken * RANKEN_DMG} Schaden (Block fängt ab). Sinkt am Ende deines Zuges um 1.`, 'Ranken ' + P.ranken));
  if (P.kraftlos) pst.push(stat('s-deb', 'Kraftlos: Dein Block wird halbiert. Sinkt am Ende deines Zuges um 1.', 'Kraftlos ' + P.kraftlos));
  if (P.confuse) pst.push(stat('s-deb', `Verwirrt: Deine Hand ist gemischt, ${P.confuse} Karte(n) liegen verdeckt. Sinkt am Ende deines Zuges um 1.`, 'Verwirrt ' + P.confuse));
  if (C.frozen.length) pst.push(stat('s-ice', `Eingefroren: ${C.frozen.length} Quelle(n) geben in dieser Runde kein Mana.`, 'Gefroren ' + C.frozen.length));
  if (P.frost) pst.push(stat('s-ice', `Eingefroren: In deiner nächsten Runde geben ${P.frost} zufällige Quelle(n) kein Mana.`, 'Frost ' + P.frost));
  if (P.charm) pst.push(stat('s-chm', 'Bezirzt: Du kannst in dieser Runde keine Angriffe spielen.', 'Bezirzt'));
  if (P.enrage) pst.push(stat('s-brn', 'Erzürnt: Du kannst in dieser Runde nur Angriffe (und Mana) spielen.', 'Erzürnt'));
  if (P.fast) pst.push(stat('s-str', `Schnell: Deine nächsten ${P.fast} Karte(n) kosten 1 Mana weniger.`, 'Schnell ' + P.fast));
  if (P.burn) pst.push(stat('s-brn', `Brand: Zu Beginn deines Zuges ${P.burn} Schaden (Block fängt zuerst ab), danach sinkt er um 1.`, 'Brand ' + P.burn));
  if (P.konz) pst.push(stat('s-wut', `Konzentrierte Wut: Zu Beginn jeder Runde +${P.konz} Wut. Endet, sobald dich ein Gegnerangriff verletzt (Schaden durch den Block).`, 'Konzentr. +' + P.konz));
  if (P.combo) pst.push(stat('s-kmb', `Kombo ${P.combo}: Deine nächste Kombokarte wirkt ×${fmtX(comboMultNext())}. ${comboText()}`, 'Kombo ' + P.combo));
  if (P.krieger) pst.push(stat('s-wut', `Wahrer Krieger: Deine Angriffe kosten ${P.krieger} Mana weniger (zuerst beliebiges, nie unter 0). Bis zum Ende des Kampfes.`, 'Krieger −' + P.krieger));
  if (P.festig) pst.push(stat('s-blk', `Verfestigt: Zu Beginn jeder Runde +${P.festig} Block. Bis zum Ende des Kampfes.`, 'Verfestigt +' + P.festig));
  if (P.oak) pst.push(stat('s-str', `Eichenhaut ${P.oak}: Schaden gegen dich wird halbiert, Feuerschaden (Brand, Angriffe von Feuer-Gegnern) aber verdoppelt. Sinkt zu Beginn deiner Runde um 1.`, 'Eichenhaut ' + P.oak));
  if (P.ringe) pst.push(stat('s-thr', `Jahresringe: Zu Beginn jeder Runde +${P.ringe} Dornen (höchstens ${THORNS_MAX}).`, 'Ringe +' + P.ringe));
  if (P.wurzel) pst.push(stat('s-thr', `Verwurzelt: Hast du nach dem Gegnerzug noch Block, +${P.wurzel} Dornen.`, 'Verwurzelt +' + P.wurzel));
  if (P.tiefwurzel) pst.push(stat('s-blk', 'Tiefe Wurzeln: Zerschmettern nimmt nur ein Viertel deines Blocks.', 'Tiefe Wurzeln'));
  if (P.borke) pst.push(stat('s-blk', 'Borkenschutz: Dein Block fängt auch Gift ab.', 'Borke'));
  if (P.eiche) pst.push(stat('s-blk', `Uralte Eiche: Kraftlos wirkt nicht. Jede grüne Karte gibt +${P.eiche} Block.`, 'Eiche +' + P.eiche));
  if (P.absolut) pst.push(stat('s-blk', 'Absolute Verteidigung: Nach dem nächsten Gegnerzug werden alle deine Dornen zu Block (1 Dorn = 1 Block).', 'Dornen → Block'));
  if (P.zorn) pst.push(stat('s-wut', 'Unbändiger Zorn: Deine Wut sinkt am Ende deines Zuges nur um 1.', 'Zorn'));
  if (P.berserk) pst.push(stat('s-deb', `Berserker: Wut bis ${WUT_MAX_BERSERK}, aber jeder gegnerische Angriffstreffer macht ${BERSERK_DMG} Schaden mehr.`, 'Berserker'));
  if (P.rueck) pst.push(stat('s-wut', `Rückschlag: Jeder Dornentreffer auf den Gegner gibt dir ${P.rueck} Wut.`, 'Rückschlag +' + P.rueck));
  if (P.eisernzorn) pst.push(stat('s-wut', `Eiserner Zorn: Hast du am Ende deines Zuges mindestens ${P.eisernzorn} Block, sinkt deine Wut nicht.`, 'Eiserner Zorn'));
  if (P.bernschild) pst.push(stat('s-str', 'Bernsteinschild: Fängt dein Block einen Treffer ab, erhält der Angreifer 1 Schwäche. Bis zu deinem nächsten Zug.', 'Bernstein'));
  if (P.schleich) pst.push(stat('s-poi', 'Schleichendes Gift: Das Gift des Gegners sinkt nicht mehr.', 'Schleichgift'));
  if (P.bannkreis) pst.push(stat('s-gui', `Bannkreis: Zu Beginn jeder deiner Runden erhält der Gegner ${P.bannkreis} Gift und ${P.bannkreis} Schuld.`, 'Bannkreis +' + P.bannkreis));
  if (P.sturz) pst.push(stat('s-gui', `Sturz der Hochmütigen: Trifft sich ein verwirrter Gegner selbst, erhält er ${3 * P.sturz} Schuld und ${P.sturz} Versteinern.`, 'Sturz'));
  if (P.eiferer) pst.push(stat('s-gui', 'Eiferer: Deine Karten gegen den Gegner geben 2 Schuld statt 1.', 'Eiferer'));
  if (P.efHeal || P.efSegen) pst.push(stat('s-seg', `Ebbe und Flut: Zu Beginn jeder Flut +${P.efHeal} LP, zu Beginn jeder Ebbe +${P.efSegen} Segen.`, 'Ebbe&Flut'));
  if (P.ueberfl) pst.push(stat('s-seg', 'Überfließen: Überheilung gibt doppelt so viel Segen.', 'Überfließen'));
  if (P.taufe) pst.push(stat('s-seg', `Taufbecken: Entfernst du einen schlechten Status ganz, erhältst du ${2 * P.taufe} Segen und der Gegner ${P.taufe} Schuld.`, 'Taufbecken'));
  if (P.ewig) pst.push(stat('s-seg', `Ewige Quelle: Zu Beginn jeder deiner Runden heilst du ${P.ewig} LP.`, 'Quelle +' + P.ewig));
  if (P.trotz) pst.push(stat('s-wut', `Trotz: Bis zu deinem nächsten Zug gibt dir je ${TROTZ_PER_WUT} abgefangener Schaden 1 Wut.`, 'Trotz'));
  pz.append(ps, h('div', 'pinfo', `<div class="bar"><i style="width:${Math.max(0, run.hp) / run.max * 100}%"></i><b>${Math.max(0, run.hp)} / ${run.max}</b></div><div class="stats">${pst.join('')}</div>`));

  /* Mana */
  const mr = h('div', 'mana'); let sl = '<span style="color:var(--dim)">Mana</span>';
  for (let i = 0; i < FIELD_MAX; i++) { const m = C.field[i], fz = C.frozen.includes(i); sl += `<span class="slot${fz ? ' frozen' : ''}${m ? ' full' : ''}" data-s="${i}">${m ? imgHTML('gem', 2, COLORS[CARDS[m.id].c].gem) : ''}</span>`; }
  const shown = Object.keys(COLORS).filter(k => H.colors.includes(k) || C.pool[k] > 0);
  mr.innerHTML = sl + `<div class="pool"><span class="land">Quelle<br>${C.land ? 'gelegt' : 'frei'}</span>`
    + shown.map(k => `<span class="chip ${k}" data-i="${COLORS[k].n}es Mana in diesem Zug">${C.pool[k]}</span>`).join('') + '</div>';

  /* Gelegte Quelle antippen = abwählen (mit Sicherheitsabfrage) */
  mr.querySelectorAll('.slot.full').forEach(s => s.onclick = e => {
    e.stopPropagation(); const i = +s.dataset.s, m = C.field[i]; if (!m || C.busy || C.over || C.discN) return;
    confirmBox('Quelle entfernen?', `<b>${CARDS[m.id].n}</b> wird für den Rest dieses Kampfes entfernt${C.frozen.includes(i) ? ' (sie ist gerade eingefroren)' : ''}. `
      + 'Ihr Mana fehlt dir dann. Der Platz wird frei, du darfst wie gewohnt eine Quelle pro Runde legen. Nach dem Kampf ist sie wieder in deinem Deck.',
      () => removeSource(i), 'Ja, entfernen');
  });

  /* Hand + Erklärung */
  const ha = h('div', 'handarea'), hand = h('div', 'hand'); ha.appendChild(hand);
  if (C.sel != null && C.hand[C.sel] && C.hand[C.sel].hid && !C.discN) {
    const dt = h('div', 'detail', '<h3>Verdeckte Karte</h3><div>Du bist verwirrt und weißt nicht, welche Karte das ist. Beim Ausspielen wird sie aufgedeckt. Passt sie gerade nicht, bleibt sie offen auf deiner Hand.</div>');
    const row = h('div', 'row'), pb = h('button', 'btn gold', 'Ausspielen'), back = h('button', 'btn', 'Zurück');
    pb.onclick = () => playCard(C.sel); back.onclick = () => { C.sel = null; renderCombat(); };
    row.append(back, pb); dt.appendChild(row); ha.appendChild(dt);
  } else if (C.sel != null && C.hand[C.sel] && !C.discN) {
    const c = C.hand[C.sel], ok = playable(c), d = CARDS[c.id];
    const dt = h('div', 'detail', `<h3>${cname(c)}</h3><div class="meta">${TYPE[d.t]} · ${costText(c)} · Tipp: Karte nach oben ziehen spielt sie sofort aus.</div><div>${fullDesc(c)}</div>${dmgLine(c)}`);
    const row = h('div', 'row');
    const pb = h('button', 'btn gold', ok ? 'Ausspielen' : (d.t === 'mana' ? (C.land ? 'Schon gelegt' : 'Kein Platz') : C.P.enrage && d.t !== 'atk' ? 'Erzürnt' : C.P.charm && d.t === 'atk' ? 'Bezirzt' : C.P.segen < (d.segen || 0) ? 'Zu wenig Segen' : C.P.wut < (d.wut || 0) ? 'Zu wenig Wut' : 'Zu wenig Mana'));
    pb.disabled = !ok; pb.onclick = () => playCard(C.sel);
    const back = h('button', 'btn', 'Zurück'); back.onclick = () => { C.sel = null; renderCombat(); };
    row.append(back, pb); dt.appendChild(row); ha.appendChild(dt);
  }
  if (C.discN) ha.appendChild(h('div', 'detail', `<h3>Zu viele Karten</h3><div>Wähle ${C.discN} Karte(n) zum Abwerfen. Du darfst höchstens ${HAND_MAX} behalten.</div>`));

  /* Steuerleiste */
  const ct = h('div', 'ctrl');
  ct.innerHTML = `<div class="pile">Nachziehen ${C.draw.length}<br>Ablage ${C.disc.length}${C.exile.length ? ' · Verbannt ' + C.exile.length : ''}</div>`;
  const eb = h('button', 'btn red', C.discN ? `Abwerfen (${C.discSel.size}/${C.discN})` : C.busy ? 'Gegner…' : 'Zug beenden');
  eb.disabled = C.busy || C.over || (C.discN && C.discSel.size !== C.discN);
  eb.onclick = () => C.discN ? confirmDiscard() : endTurn();
  ct.appendChild(eb);

  cb.append(ez, pz, mr, ha, ct); app.appendChild(cb);

  /* Karten fächern */
  const W = hand.clientWidth || 360, n = C.hand.length, cw = 86;
  const step = n > 1 ? Math.min(cw + 4, (W - 12 - cw) / (n - 1)) : 0, x0 = (W - (cw + step * (n - 1))) / 2, mid = (n - 1) / 2;
  C.hand.forEach((c, i) => {
    const e = c.hid ? h('div', 'card hid', '<b>?</b>') : cardEl(c);
    e.style.left = (x0 + i * step) + 'px'; e.style.top = (18 + Math.abs(i - mid) * 3) + 'px';
    e.style.transform = `rotate(${(i - mid) * 2.5}deg)`; e.style.zIndex = i + 1;
    if (C.sel === i && !C.discN) { e.classList.add('sel'); e.style.top = '4px'; e.style.transform = 'none'; }
    if (C.discN && C.discSel.has(i)) { e.classList.add('dsel'); e.style.top = '6px'; }
    if (!C.discN && !c.hid && !playable(c)) e.classList.add('off');
    e.style.touchAction = 'none'; e.onpointerdown = ev => dragCard(ev, e, i);
    hand.appendChild(e);
  });
  bindInfo(app);

  /* Effekte: Wackeln und schwebende Zahlen */
  if (C.shake) { const t = document.getElementById(C.shake === 'e' ? 'esp' : 'psp'); if (t) { t.classList.remove('hit'); void t.offsetWidth; t.classList.add('hit'); } C.shake = null; }
  const f = C.floats; C.floats = [];
  f.forEach(([t, txt, col], i) => {
    const el2 = document.getElementById(t === 'e' ? 'esp' : 'psp'); if (!el2) return;
    const r = el2.getBoundingClientRect(), d = h('div', 'float', txt);
    d.style.left = (r.left + r.width / 2 + (Math.random() * 36 - 18)) + 'px'; d.style.top = (r.top + r.height * 0.2 - i * 4) + 'px';
    d.style.color = col; d.style.animationDelay = (i * 110) + 'ms';
    fx.appendChild(d); setTimeout(() => d.remove(), 1500 + i * 110);
  });
}
