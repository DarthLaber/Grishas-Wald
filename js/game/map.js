/* PFAD-GENERATOR.
   20 Stationen + Boss (Reihe 21). Zusammenlauf-Punkte (eine Station) bei Reihe 1, 4–6, 10, 13–15, 20.
   Dazwischen 2–3 parallele Wege. Reihe 10 und 20 sind immer Rastplätze.
   Gewichte für Stationstypen: STATION_WEIGHTS. */
const STATION_WEIGHTS = { enemy: 48, upgrade: 20, elite: 14, rest: 9 };
const ELITE_MIN_ROW = 6, NO_REST_ROWS = [2, 9, 11, 19];
function genMap() {
  const merges = [1, 4 + rnd(3), 10, 13 + rnd(3), 20], nodes = [], rows = {};
  const mk = (r, l, L) => { nodes.push({ id: nodes.length, row: r, lane: l, L, type: null, next: [] }); return nodes.length - 1; };
  merges.forEach((m, s) => {
    rows[m] = [mk(m, 0, 1)];
    if (s < merges.length - 1) { const L = 2 + rnd(2); for (let r = m + 1; r < merges[s + 1]; r++) { rows[r] = []; for (let l = 0; l < L; l++) rows[r].push(mk(r, l, L)); } }
  });
  rows[21] = [mk(21, 0, 1)];
  nodes.forEach(n => {
    const r = n.row;
    if (r === 1) n.type = 'enemy';
    else if (r === 10 || r === 20) n.type = 'rest';
    else if (r === 21) n.type = 'boss';
    else {
      const b = [['enemy', STATION_WEIGHTS.enemy], ['upgrade', STATION_WEIGHTS.upgrade]];
      if (r >= ELITE_MIN_ROW) b.push(['elite', STATION_WEIGHTS.elite]);
      if (!NO_REST_ROWS.includes(r)) b.push(['rest', STATION_WEIGHTS.rest]);
      n.type = wpick(b);
    }
  });
  for (let r = 1; r <= 20; r++) {
    const cur = rows[r], nx = rows[r + 1];
    cur.forEach(id => { const n = nodes[id]; n.next = (nx.length === 1 || cur.length === 1) ? nx.slice() : [nx[n.lane]]; });
  }
  return nodes;
}
function newRun(heroId) {
  UID = 1;
  const H = HEROES[heroId];
  run = { hero: heroId, map: genMap(), pos: null, pending: null, visited: [], hp: H.hp, max: H.hp,
          deck: H.deck.map(id => mkCard(id)), relics: [], atk: 0, lastE: null, boss: 'wurzelkoenig' };
  save(); renderMap(); setTimeout(showRules, 200);
}
