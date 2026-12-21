// Casa tua: controllo finale della pianta.
// - dalla porta d'ingresso si raggiunge ogni stanza senza chiavi, tranne il ripostiglio;
// - il ripostiglio ha una sola porta, chiusa a chiave;
// - lo svuotatasche con la chiave è nella prima stanza dietro la porta d'ingresso.
// Lavora su una griglia locale: at(x,y) legge l'oggetto, put(x,y,v) lo scrive, isIn(x,y) dice se la casella
// è dentro la casa (muri interni compresi, muri perimetrali esclusi). door = [x,y] porta principale, rip = [x0,y0,x1,y1].
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function fixHome({ O, at, put, isIn, door, rip, w, h, blocks }) {
  const isDoor = v => v === O.DOOR || v === O.DOOR_OPEN || v === O.DOOR_LOCKED || v === O.DOOR_BROKEN;
  const solid = v => v === O.WALL || v === O.WINDOW || v === O.DOOR_LOCKED;
  const inRip = (x, y) => !!rip && x >= rip[0] && x <= rip[2] && y >= rip[1] && y <= rip[3] && isIn(x, y) && at(x, y) !== O.WALL && at(x, y) !== O.DOOR_LOCKED;
  const open = (x, y) => isIn(x, y) && !solid(at(x, y)) && !inRip(x, y); // pavimento, porte o mobili
  const free = (x, y) => open(x, y) && (isDoor(at(x, y)) || !blocks(at(x, y))); // ci si cammina sopra
  const K = (x, y) => y * w + x;

  // la casella appena dentro la porta principale
  let start = null;
  for (const [a, c] of N4) { const x = door[0] + a, y = door[1] + c; if (isIn(x, y)) { start = [x, y]; break; } }
  if (!start) return null;
  if (at(start[0], start[1]) === O.WALL || at(start[0], start[1]) === O.WINDOW) put(start[0], start[1], O.DOOR_OPEN); // un muro interno davanti alla porta: diventa un passaggio
  else if (!isDoor(at(start[0], start[1]))) put(start[0], start[1], 0);

  // nessuna porta interna chiusa a chiave, tranne quella del ripostiglio
  const touchRip = (x, y) => N4.some(([a, c]) => inRip(x + a, y + c));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (isIn(x, y) && at(x, y) === O.DOOR_LOCKED && !touchRip(x, y)) put(x, y, O.DOOR_OPEN);

  // il ripostiglio: una sola porta, chiusa a chiave
  if (rip) {
    const rd = [];
    for (let y = rip[1] - 1; y <= rip[3] + 1; y++) for (let x = rip[0] - 1; x <= rip[2] + 1; x++) if (isIn(x, y) && isDoor(at(x, y)) && touchRip(x, y) && !(x === start[0] && y === start[1])) rd.push([x, y]);
    const through = ([x, y]) => N4.some(([a, c]) => inRip(x + a, y + c) && open(x - a, y - c));
    rd.sort((p, q) => through(q) - through(p));
    if (!rd.length || !through(rd[0])) { // nessuna porta che porti davvero nel ripostiglio: aprine una nel muro verso il resto della casa
      let best = null;
      for (let y = rip[1] - 1; y <= rip[3] + 1; y++) for (let x = rip[0] - 1; x <= rip[2] + 1; x++) {
        if (!isIn(x, y) || at(x, y) !== O.WALL) continue;
        for (const [a, c] of N4) if (inRip(x + a, y + c) && open(x - a, y - c)) { const s = (at(x + a, y + c) ? 1 : 0) + (at(x - a, y - c) ? 1 : 0); if (!best || s < best[0]) best = [s, x, y, a, c]; }
      }
      if (best) { const [, x, y, a, c] = best; put(x + a, y + c, 0); if (!isDoor(at(x - a, y - c))) put(x - a, y - c, 0); rd.unshift([x, y]); }
    }
    rd.forEach(([x, y], i) => {
      put(x, y, i ? O.WALL : O.DOOR_LOCKED);
      if (!i) for (const [a, c] of N4) { const v = at(x + a, y + c); if (isIn(x + a, y + c) && v && v !== O.WALL && v !== O.WINDOW && !isDoor(v) && blocks(v)) put(x + a, y + c, 0); } // davanti alla porta non c'è niente
    });
  }

  // tutto il resto della casa raggiungibile: se una zona è isolata, apri un passaggio nel muro interno
  const flood = () => {
    const d = new Int32Array(w * h).fill(-1), q = [start]; d[K(...start)] = 0;
    for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [a, c] of N4) { const nx = x + a, ny = y + c; if (nx < 0 || ny < 0 || nx >= w || ny >= h || d[K(nx, ny)] >= 0 || !free(nx, ny)) continue; d[K(nx, ny)] = d[K(x, y)] + 1; q.push([nx, ny]); } }
    return d;
  };
  let d = flood();
  for (let it = 0; it < 40; it++) {
    let best = null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v0 = at(x, y), furn = v0 && v0 !== O.WALL && !isDoor(v0) && blocks(v0);
      if (!isIn(x, y) || inRip(x, y) || (v0 !== O.WALL && !furn)) continue;
      for (const [a, c] of [[1, 0], [0, 1]]) for (const s of [1, -1]) {
        const px = x - a * s, py = y - c * s, qx = x + a * s, qy = y + c * s;
        if (!free(px, py) || !open(qx, qy) || d[K(px, py)] < 0 || d[K(qx, qy)] >= 0) continue;
        const cost = (furn ? 2 : 0) + (at(qx, qy) && !isDoor(at(qx, qy)) ? 1 : 0);
        if (!best || cost < best[0]) best = [cost, x, y, px, py, qx, qy];
      }
    }
    if (!best) break;
    const [, x, y, px, py, qx, qy] = best;
    put(x, y, at(x, y) === O.WALL ? O.DOOR_OPEN : 0); for (const [ax, ay] of [[px, py], [qx, qy]]) if (!isDoor(at(ax, ay)) && blocks(at(ax, ay))) put(ax, ay, 0);
    d = flood();
  }

  // lo svuotatasche: il mobiletto contro il muro più vicino alla porta d'ingresso
  const reached = () => { let n = 0; for (let i = 0; i < d.length; i++) if (d[i] >= 0) n++; return n; };
  const cands = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (d[K(x, y)] < 1 || inRip(x, y)) continue;
    const v = at(x, y); if (v !== 0 && v !== O.CASSETTO) continue;
    if (!N4.some(([a, c]) => at(x + a, y + c) === O.WALL || at(x + a, y + c) === O.WINDOW)) continue;
    if (N4.some(([a, c]) => isDoor(at(x + a, y + c)))) continue;
    cands.push([d[K(x, y)] - (v === O.CASSETTO ? 1.5 : 0), x, y]);
  }
  cands.sort((p, q) => p[0] - q[0]);
  const n0 = reached();
  for (const [, x, y] of cands.slice(0, 20)) {
    const v = at(x, y); if (v === O.CASSETTO) return [x, y];
    put(x, y, O.CASSETTO); const d2 = flood(); let n = 0; for (let i = 0; i < d2.length; i++) if (d2[i] >= 0) n++;
    if (n >= n0 - 1) { d = d2; return [x, y]; }
    put(x, y, v); // bloccava il passaggio: prova il prossimo
  }
  return null;
}
