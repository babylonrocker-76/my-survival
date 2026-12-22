// Mappa di dettaglio reale: edifici, strade, sentieri, acque e uso del suolo dai dati aperti Overture Maps /
// OpenStreetMap. I dintorni di casa sono già pronti (tools/build_real.py); il resto arriva a pezzi da 2 km dal
// server (server/osm_tiles.py) man mano che ti sposti. Solo dove un pezzo non si riesce a scaricare (senza rete)
// la schermata resta generata dalla copertura del suolo satellitare.
import { landAt, hash, rng, TILE } from './world.js';
import { fixHome } from './homefix.js';
import { WORLD } from './data.js';

let D = null, K = null;           // dati, costanti di local.js (iniettate per evitare import circolari)
const bucket = new Map();         // "lx,ly" -> { r: [], a: [], w: [], b: [] }
const bufs = new Map();           // edificio -> interni generati
let blds = [];                    // record degli edifici

export async function loadReal() {
  // un altro personaggio: niente dintorni già pronti, tutto arriva a pezzi dal server attorno alla sua casa
  if (WORLD) { D = { roads: [], areas: [], water: [], buildings: [], bbox: [1, 1, 0, 0] }; return true; }
  try { const r = await fetch('data/real_start.json'); if (r.ok) D = await r.json(); } catch { D = null; }
  return !!D;
}
// gli edifici reali di un certo tipo (per esempio il maneggio vicino a casa)
export const realMapData = () => D && K ? { roads: D.roads, areas: D.areas, water: D.water, blds, bbox: D.bbox } : null;
export const realBldsOf = kind => blds.filter(b => b.kind === kind);
export function realInit(k) { K = k; if (D && !bucket.size) index(); }
// ---------- i pezzi da 2 km ----------
export const OSM_TILE = 2000;
const tiles = new Set();          // "tx,ty" dei pezzi caricati
export const tileLoaded = (tx, ty) => tiles.has(tx + ',' + ty);
const inStart = (x, y) => { const b = D.bbox; return x >= b[0] && y >= b[1] && x <= b[2] && y <= b[3]; };
const boxInStart = bx => inStart(bx[0], bx[1]) && inStart(bx[2], bx[3]);
// aggiunge un pezzo ai dati (gli oggetti già presenti nei dintorni di casa restano quelli di partenza)
export function addTile(t) {
  if (!D || !K) return false; const key = t.tile[0] + ',' + t.tile[1]; if (tiles.has(key)) return false;
  for (const r of t.roads) { r.box = bb(r[2]); r.f = r[3] || (t.v >= 2 ? 'g' : null); if (boxInStart(r.box)) continue; const i = D.roads.push(r) - 1; put('r', i, r.box, r[1] + 3); }
  for (const a of t.areas) { a.box = bb(a[1]); if (boxInStart(a.box)) continue; const i = D.areas.push(a) - 1; put('a', i, a.box); }
  for (const w of t.water) { w.box = bb(w[0] === 'area' ? w[1] : w[2]); if (boxInStart(w.box)) continue; const i = D.water.push(w) - 1; put('w', i, w.box, 3); }
  for (const [kind, ring, area] of t.buildings) { const [x0, y0, x1, y1] = bb(ring); if (inStart((x0 + x1) / 2, (y0 + y1) / 2)) continue; blds.push(mkBld(blds.length, kind, ring, area)); }
  tiles.add(key); return true;
}
export const realReady = () => !!(D && K);

const bb = pts => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; };
function put(kind, i, box, pad = 0) {
  const L = K.L;
  for (let ly = Math.floor((box[1] - pad) / L); ly <= Math.floor((box[3] + pad) / L); ly++) for (let lx = Math.floor((box[0] - pad) / L); lx <= Math.floor((box[2] + pad) / L); lx++) {
    const k = lx + ',' + ly; let b = bucket.get(k); if (!b) bucket.set(k, b = { r: [], a: [], w: [], b: [] }); b[kind].push(i);
  }
}
function index() {
  D.roads.forEach((r, i) => { r.box = bb(r[2]); put('r', i, r.box, r[1] + 3); });
  D.areas.forEach((a, i) => { a.box = bb(a[1]); put('a', i, a.box); });
  D.water.forEach((w, i) => { const pts = w[0] === 'area' ? w[1] : w[2]; w.box = bb(pts); put('w', i, w.box, 3); });
  blds = D.buildings.map(([kind, ring, area], i) => mkBld(i, kind, ring, area));
}
function mkBld(i, kind, ring, area) {
  const [x0, y0, x1, y1] = bb(ring);
  const b = { i, kind, ring, area, x0: Math.floor(x0), y0: Math.floor(y0), x1: Math.ceil(x1) - 1, y1: Math.ceil(y1) - 1, real: true, seed: hash(Math.floor(x0), Math.floor(y0), 41) };
  Object.assign(b, K.BTYPES[kind] || K.BTYPES.casa);
  b.kind = kind;
  b.poly = ring;
  b.inside = (tx, ty) => { const f = buf(b); if (!f) return false; const x = tx - f.x0, y = ty - f.y0; return x >= 0 && y >= 0 && x < f.w && y < f.h && f.m[y * f.w + x] > 0; };
  put('b', i, [b.x0, b.y0, b.x1, b.y1]);
  return b;
}
// l'area reale copre interamente questo lotto?
export function realCovers(lx, ly) {
  if (!realReady()) return false;
  const L = K.L, [x0, y0, x1, y1] = D.bbox, X0 = lx * L, Y0 = ly * L, X1 = X0 + L - 1, Y1 = Y0 + L - 1;
  if (X0 >= x0 && Y0 >= y0 && X1 + 1 <= x1 && Y1 + 1 <= y1) return true;
  // fuori dai dintorni di casa: tutti i pezzi che il lotto tocca devono essere arrivati
  const T = OSM_TILE, ok = (x, y) => tiles.has(Math.floor(x / T) + ',' + Math.floor(y / T)) || inStart(x, y);
  return ok(X0, Y0) && ok(X1, Y0) && ok(X0, Y1) && ok(X1, Y1);
}
// la casa di un altro personaggio: l'abitazione più vicina al punto scelto (entro 80 m). Si sceglie quando tutti
// i pezzi attorno al punto sono arrivati, così è sempre la stessa.
export function realPickHome(hx, hy) {
  if (realHome()) return realHome();
  const HOUSE = ['casa', 'villa', 'condominio', 'cascina'];
  let best = null, bd = 1e9;
  for (const b of blds) {
    const dd = Math.hypot(Math.max(b.x0 - hx, 0, hx - b.x1), Math.max(b.y0 - hy, 0, hy - b.y1)) + (HOUSE.includes(b.kind) ? 0 : 40) + (b.area < 40 || b.area > 900 ? 30 : 0);
    if (dd < bd) { bd = dd; best = b; }
  }
  if (!best || bd >= 80) return null;
  Object.assign(best, K.BTYPES.casa_tua || {}); best.kind = 'casa_tua'; bufs.delete(best.i);
  return best;
}
// un altro personaggio: c'è sempre un maneggio entro 1 km da casa. Se nei dati reali non c'è, diventa maneggio
// il fienile, la cascina o il capannone più adatto lì attorno (sempre lo stesso: dipende solo dalla mappa).
// Restituisce l'edificio scelto, o null se non serviva o non c'è niente di adatto.
export function realPickStable(hx, hy, R = 1000) {
  const d = b => Math.hypot((b.x0 + b.x1) / 2 - hx, (b.y0 + b.y1) / 2 - hy);
  if (blds.some(b => b.kind === 'maneggio' && d(b) <= R)) return null;
  const PREF = { fienile: 0, cascina: 0, capannone: 250, box: 400, casa: 600, villa: 600 };
  let best = null, bs = 1e9;
  for (const b of blds) {
    if (!(b.kind in PREF) || b.area < 90 || b.area > 1600) continue;
    const dd = d(b); if (dd > R - 50 || dd < 60) continue;
    const sc = PREF[b.kind] + Math.abs(dd - 400) * .5 + Math.abs(b.area - 350) * .3;
    if (sc < bs) { bs = sc; best = b; }
  }
  if (!best) return null;
  Object.assign(best, K.BTYPES.maneggio || {}); best.kind = 'maneggio'; bufs.delete(best.i);
  return best;
}
export function realHome() { return realReady() ? blds.find(b => b.kind === 'casa_tua') : null; }

function pip(ring, x, y) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  const qx = ax + t * dx, qy = ay + t * dy; return [Math.hypot(px - qx, py - qy), qx, qy];
}
// punto stradale più vicino (per orientare le porte)
function nearestRoad(x, y, maxD = 80) {
  const L = K.L; let best = null;
  for (let ly = Math.floor((y - maxD) / L); ly <= Math.floor((y + maxD) / L); ly++) for (let lx = Math.floor((x - maxD) / L); lx <= Math.floor((x + maxD) / L); lx++) {
    const b = bucket.get(lx + ',' + ly); if (!b) continue;
    for (const i of b.r) {
      const r = D.roads[i]; if (r[0] === 'rail' || r[0] === 'path' || r[0] === 'cycleway') continue;
      const p = r[2]; for (let k = 1; k < p.length; k++) { const d = segDist(x, y, p[k - 1][0], p[k - 1][1], p[k][0], p[k][1]); if (!best || d[0] < best[0]) best = d; }
    }
  }
  return best;
}

// ---------- interni di un edificio reale (generati una volta, coerenti tra i lotti) ----------
const OPEN = new Set(['capannone', 'box', 'fienile', 'maneggio', 'chiesa', 'bar', 'ferramenta', 'officina', 'vivaio', 'alimentari', 'elettronica', 'agrario']);
const LOCK_P = { armeria: 1, capannone: .55, box: .6, fienile: .15, maneggio: .3, chiesa: .3, bar: .5, ferramenta: .7, officina: .6, vivaio: .4, alimentari: .6, casa: .45, villa: .55, condominio: .5, cascina: .35, scuola: .6, ambulatorio: .7, banca: .95, casa_tua: 0 };
function buf(b) {
  if (bufs.has(b.i)) return bufs.get(b.i);
  const { O, G } = K;
  const x0 = b.x0 - 1, y0 = b.y0 - 1, w = b.x1 - b.x0 + 3, h = b.y1 - b.y0 + 3;
  const m = new Uint8Array(w * h), g = new Uint8Array(w * h), o = new Uint8Array(w * h);
  let n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (pip(b.ring, x0 + x + .5, y0 + y + .5)) { m[y * w + x] = 1; n++; }
  if (n < 6) { bufs.set(b.i, null); return null; }
  const M = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x] > 0;
  const R = rng(Math.floor(b.seed * 4294967295));
  const kind = b.kind;
  const floor = { capannone: G.CONC, box: G.CONC, fienile: G.DIRT, maneggio: G.DIRT, chiesa: G.TILES, bar: G.TILES, ferramenta: G.CONC, officina: G.CONC, vivaio: G.DIRT, alimentari: G.TILES, scuola: G.TILES, armeria: G.TILES }[kind] || G.WOOD;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const wall = (x, y) => M(x, y) && N4.some(([a, c]) => !M(x + a, y + c));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (M(x, y)) { g[y * w + x] = floor; o[y * w + x] = wall(x, y) ? O.WALL : 0; }
  const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h ? o[y * w + x] : -1;
  const set = (x, y, v) => { if (M(x, y)) o[y * w + x] = v; };
  const inner = (x, y) => M(x, y) && at(x, y) !== O.WALL && !wall(x, y);
  // finestre sui tratti di muro dritti
  if (!['capannone', 'box', 'fienile', 'vivaio'].includes(kind)) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (at(x, y) !== O.WALL || (x * 7 + y * 13) % 3) continue;
    const hz = at(x - 1, y) === O.WALL && at(x + 1, y) === O.WALL, vt = at(x, y - 1) === O.WALL && at(x, y + 1) === O.WALL;
    if ((hz && !vt) || (vt && !hz)) set(x, y, O.WINDOW);
  }
  // porta verso la strada più vicina
  const cx = (b.x0 + b.x1 + 1) / 2, cy = (b.y0 + b.y1 + 1) / 2, nr = nearestRoad(cx, cy);
  let dvx = 0, dvy = 1; if (nr) { const l = Math.hypot(nr[1] - cx, nr[2] - cy) || 1; dvx = (nr[1] - cx) / l; dvy = (nr[2] - cy) / l; }
  const cands = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (at(x, y) !== O.WALL && at(x, y) !== O.WINDOW) continue;
    const out = N4.find(([a, c]) => !M(x + a, y + c)), inn = N4.find(([a, c]) => inner(x + a, y + c));
    if (!out || !inn || out[0] !== -inn[0] || out[1] !== -inn[1]) continue;
    cands.push([(x0 + x + .5 - cx) * dvx + (y0 + y + .5 - cy) * dvy, x, y, out]);
  }
  cands.sort((a, c) => c[0] - a[0]);
  const doorW = ['capannone', 'maneggio', 'fienile', 'chiesa'].includes(kind) || (kind === 'box' && b.area > 20) ? 2 : 1;
  let door = null;
  if (cands.length) {
    const [, x, y, out] = cands[0]; set(x, y, O.DOOR);
    if (doorW > 1) { const [a, c] = out[0] ? [0, 1] : [1, 0]; if (at(x + a, y + c) === O.WALL || at(x + a, y + c) === O.WINDOW) set(x + a, y + c, O.DOOR); }
    door = [x0 + x, y0 + y, doorW];
    b.facing = Math.abs(out[0]) > Math.abs(out[1]) ? (out[0] < 0 ? 'left' : 'right') : (out[1] < 0 ? 'top' : 'bottom');
    if (['casa', 'villa', 'casa_tua', 'cascina', 'condominio', 'maneggio'].includes(kind) && cands.length > 8) { const [, bx, by] = cands[cands.length - 1]; set(bx, by, O.DOOR); }
  }
  b.door = door || [b.x0, b.y0, 1]; b.facing = b.facing || 'bottom';
  // stanze (BSP sul rettangolo, muri solo dentro la sagoma)
  const rooms = [];
  const ROOMS = ['casa', 'villa', 'casa_tua', 'condominio', 'cascina', 'scuola', 'ambulatorio', 'banca'].includes(kind);
  if (ROOMS) {
    const split = (ax, ay, bx2, by2, d) => {
      const rw = bx2 - ax + 1, rh = by2 - ay + 1;
      if (d > 3 || (rw < 8 && rh < 8) || (d > 1 && R() < .25)) { rooms.push([ax, ay, bx2, by2]); return; }
      const vert = rw >= rh;
      const s = vert ? ax + 3 + (R() * (rw - 6) | 0) : ay + 3 + (R() * (rh - 6) | 0);
      const line = [];
      if (vert) { for (let y = ay; y <= by2; y++) if (inner(s, y)) line.push([s, y]); }
      else for (let x = ax; x <= bx2; x++) if (inner(x, s)) line.push([x, s]);
      if (line.length < 3) { rooms.push([ax, ay, bx2, by2]); return; }
      for (const [x, y] of line) { o[y * w + x] = O.WALL; g[y * w + x] = G.WOOD; }
      const ok = line.filter(([x, y]) => vert ? inner(x - 1, y) && inner(x + 1, y) && at(x - 1, y) === 0 && at(x + 1, y) === 0 : inner(x, y - 1) && inner(x, y + 1) && at(x, y - 1) === 0 && at(x, y + 1) === 0);
      if (ok.length) { const [x, y] = ok[R() * ok.length | 0]; o[y * w + x] = O.DOOR; }
      if (vert) { split(ax, ay, s - 1, by2, d + 1); split(s + 1, ay, bx2, by2, d + 1); } else { split(ax, ay, bx2, s - 1, d + 1); split(ax, s + 1, bx2, by2, d + 1); }
    };
    split(1, 1, w - 2, h - 2, 0);
  }
  const nearDoor = (x, y) => N4.some(([a, c]) => { const v = at(x + a, y + c); return v === O.DOOR || v === O.DOOR_OPEN || v === O.DOOR_LOCKED; });
  const spots = rm => { const s = []; for (let y = rm[1]; y <= rm[3]; y++) for (let x = rm[0]; x <= rm[2]; x++) if (inner(x, y) && at(x, y) === 0 && !nearDoor(x, y) && N4.some(([a, c]) => at(x + a, y + c) === O.WALL || at(x + a, y + c) === O.WINDOW)) s.push([x, y]); return s; };
  const place = (rm, v, k = 1) => { const s = spots(rm); for (let t = 0; t < k && s.length; t++) { const [x, y] = s.splice(R() * s.length | 0, 1)[0]; o[y * w + x] = v; } };
  const center = (rm, v) => { const x = (rm[0] + rm[2]) >> 1, y = (rm[1] + rm[3]) >> 1; if (inner(x, y) && at(x, y) === 0 && !nearDoor(x, y)) o[y * w + x] = v; };
  const all = [1, 1, w - 2, h - 2];
  const real = rm => { let c = 0; for (let y = rm[1]; y <= rm[3]; y++) for (let x = rm[0]; x <= rm[2]; x++) if (inner(x, y)) c++; return c; };
  if (ROOMS) {
    const rs = rooms.filter(rm => real(rm) >= 4).sort((a, c) => real(c) - real(a));
    const types = kind === 'scuola' ? ['aula', 'aula', 'ufficio', 'bagno', 'aula'] : kind === 'ambulatorio' ? ['ambulatorio', 'ufficio', 'bagno', 'ambulatorio'] : kind === 'banca' ? ['sportello', 'ufficio', 'caveau'] :
      ['soggiorno', 'cucina', 'camera', 'bagno', 'camera', 'ripostiglio', 'camera', 'cucina', 'bagno'];
    let rip = null, entry = null;
    if (kind === 'casa_tua') {
      // la stanza in cui entri dalla porta principale: lì, nello svuotatasche, c'è la chiave del ripostiglio
      const dx = b.door ? b.door[0] - x0 : -1, dy = b.door ? b.door[1] - y0 : -1, inn = N4.map(([a, c]) => [dx + a, dy + c]).find(([x, y]) => inner(x, y));
      if (inn) entry = rs.find(rm => inn[0] >= rm[0] && inn[0] <= rm[2] && inn[1] >= rm[1] && inn[1] <= rm[3]) || null;
      // un solo ripostiglio, il più piccolo, mai la stanza d'ingresso
      if (rs.length > 2) rip = rs.slice().reverse().find(rm => rm !== entry && !(inn && inn[0] >= rm[0] - 1 && inn[0] <= rm[2] + 1 && inn[1] >= rm[1] - 1 && inn[1] <= rm[3] + 1)) || null;
    }
    b.rooms = [];
    rs.forEach((rm, i) => {
      let t = rm === rip ? 'ripostiglio' : types[i % types.length];
      if (kind === 'casa_tua' && t === 'ripostiglio' && rm !== rip) t = 'camera'; // in casa tua il ripostiglio è uno solo
      b.rooms.push({ t, x0: x0 + rm[0], y0: y0 + rm[1], x1: x0 + rm[2], y1: y0 + rm[3] });
      if (t === 'cucina') { place(rm, O.FRIGO); place(rm, O.DISPENSA, 2); place(rm, O.STOVE); place(rm, O.CASSETTO); center(rm, O.TABLE); for (let y = rm[1]; y <= rm[3]; y++) for (let x = rm[0]; x <= rm[2]; x++) if (inner(x, y) && g[y * w + x] === G.WOOD) g[y * w + x] = G.TILES; }
      else if (t === 'camera') { place(rm, O.BED); place(rm, O.ARMADIO); place(rm, O.CASSETTO); }
      else if (t === 'bagno') { place(rm, O.BAGNO); place(rm, O.WC); for (let y = rm[1]; y <= rm[3]; y++) for (let x = rm[0]; x <= rm[2]; x++) if (inner(x, y) && g[y * w + x] === G.WOOD) g[y * w + x] = G.TILES; }
      else if (t === 'soggiorno') { place(rm, O.SOFA, 2); place(rm, O.CASSETTO); place(rm, O.ARMADIO); center(rm, O.TABLE); }
      else if (t === 'ripostiglio') { place(rm, O.ATTREZZI); place(rm, kind === 'casa_tua' ? O.SCAFFALE : O.ARMADIO); place(rm, O.DISPENSA); }
      else if (t === 'aula') { for (let y = rm[1] + 1; y < rm[3]; y += 2) for (let x = rm[0] + 1; x < rm[2]; x += 2) if (inner(x, y) && at(x, y) === 0) o[y * w + x] = O.TABLE; place(rm, O.SCRIVANIA); place(rm, O.CASSETTO); }
      else if (t === 'ufficio') { place(rm, O.SCRIVANIA, 2); place(rm, O.CASSETTO); place(rm, O.ARMADIO); }
      else if (t === 'ambulatorio') { place(rm, O.BED); place(rm, O.ARMADIO, 2); place(rm, O.CASSETTO); }
      else if (t === 'sportello') { place(rm, O.COUNTER, 3); place(rm, O.SCRIVANIA, 2); }
      else if (t === 'caveau') { place(rm, O.ARMADIO, 4); }
    });
    if (rip) { // il ripostiglio di casa tua: porta chiusa a chiave
      b.ripostiglio = [x0 + rip[0], y0 + rip[1], x0 + rip[2], y0 + rip[3]];
      for (let y = rip[1] - 1; y <= rip[3] + 1; y++) for (let x = rip[0] - 1; x <= rip[2] + 1; x++) if (at(x, y) === O.DOOR && !wall(x, y)) { o[y * w + x] = O.DOOR_LOCKED; b.innerLocked = true; }
    }
    if (kind === 'casa_tua') {
      if (rip) for (const v of [O.ATTREZZI, O.SCAFFALE]) { let n = 0; for (let y = rip[1]; y <= rip[3]; y++) for (let x = rip[0]; x <= rip[2]; x++) if (at(x, y) === v) n++; if (!n) { const s2 = []; for (let y = rip[1]; y <= rip[3]; y++) for (let x = rip[0]; x <= rip[2]; x++) if (inner(x, y) && at(x, y) === 0 && !nearDoor(x, y)) s2.push([x, y]); if (s2.length) { const [x, y] = s2[0]; o[y * w + x] = v; } } }
      for (const need of [O.ARMADIO, O.DISPENSA, O.BAGNO, O.CASSETTO]) if (!o.includes(need)) place(all, need);
      if (!rip) for (const need of [O.ATTREZZI, O.SCAFFALE]) if (!o.includes(need)) place(all, need);
    }
  } else {
    // ambiente unico
    if (kind === 'chiesa') { for (let y = 2; y < h - 3; y += 2) for (let x = 2; x < w - 2; x++) if (inner(x, y) && at(x, y) === 0 && x !== (w >> 1)) o[y * w + x] = O.PEW; place(all, O.ALTAR); place(all, O.SACRESTIA); }
    else if (kind === 'bar') { place(all, O.COUNTER, 3); place(all, O.FRIGO); place(all, O.DISPENSA); for (let y = 2; y < h - 2; y += 3) for (let x = 2; x < w - 2; x += 3) if (inner(x, y) && at(x, y) === 0) o[y * w + x] = O.TABLE; }
    else if (kind === 'capannone' || kind === 'ferramenta' || kind === 'officina' || kind === 'elettronica' || kind === 'agrario') { for (let x = 3; x < w - 3; x += 4) for (let y = 3; y < h - 3; y++) if (inner(x, y) && at(x, y) === 0 && R() < .8) o[y * w + x] = O.SCAFFALE; place(all, O.ATTREZZI, 2); place(all, O.BANCALE, 3); place(all, O.SCRIVANIA); }
    else if (kind === 'alimentari') { for (let x = 3; x < w - 3; x += 3) for (let y = 3; y < h - 3; y++) if (inner(x, y) && at(x, y) === 0) o[y * w + x] = O.SCAFFALE; place(all, O.FRIGO, 2); place(all, O.COUNTER); }
    else if (kind === 'armeria') { // davanti il negozio con espositori e bancone, dietro la stanza blindata con le rastrelliere
      const hz = b.facing === 'left' || b.facing === 'right', len = hz ? w : h, wid = hz ? h : w, fromEnd = b.facing === 'right' || b.facing === 'bottom';
      const P = (u, v) => { const d = fromEnd ? len - 1 - u : u; return hz ? [d, v] : [v, d]; }; // u = profondità dalla porta, v = di traverso
      const s = Math.round(len * .62), line = [];
      for (let v = 0; v < wid; v++) { const [x, y] = P(s, v); if (inner(x, y)) { line.push(v); o[y * w + x] = O.WALL; } }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (M(x, y) && (hz ? (fromEnd ? w - 1 - x : x) : (fromEnd ? h - 1 - y : y)) > s) { if (inner(x, y)) g[y * w + x] = G.CONC; else o[y * w + x] = O.WALL; } // niente finestre sul retro
      const pass = line.filter(v => inner(...P(s - 1, v)) && inner(...P(s + 1, v))), dv = pass[pass.length >> 1];
      if (dv !== undefined) { const [x, y] = P(s, dv); o[y * w + x] = O.DOOR; }
      const cnt = line.filter(v => inner(...P(s - 3, v)) && v > line[1] && v < line[line.length - 2]);
      cnt.forEach((v, i) => { const [x, y] = P(s - 3, v); o[y * w + x] = i === 1 ? O.CASSETTO : O.COUNTER; });
      const box = (u0, u1) => { const [ax, ay] = P(u0, 0), [cx2, cy2] = P(u1, wid - 1); return [Math.min(ax, cx2), Math.min(ay, cy2), Math.max(ax, cx2), Math.max(ay, cy2)]; };
      place(box(0, s - 4), O.SCAFFALE, 5); place(box(s + 1, len - 1), O.ARMADIO, 4);
      b.stock = { armadio: [], scaffale: [], cassetto: [] };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = { [O.ARMADIO]: 'armadio', [O.SCAFFALE]: 'scaffale', [O.CASSETTO]: 'cassetto' }[at(x, y)]; if (t) b.stock[t].push((x0 + x) + ',' + (y0 + y)); }
    }
    else if (kind === 'box') { place(all, O.ATTREZZI); place(all, O.SCAFFALE, 1 + (R() * 2 | 0)); }
    else if (kind === 'fienile') { for (let k = 0; k < 6; k++) { const s = spots(all); if (s.length) { const [x, y] = s[R() * s.length | 0]; o[y * w + x] = O.HAY; } } place(all, O.ATTREZZI); place(all, O.TROUGH); }
    else if (kind === 'maneggio') { // scuderia: box dei cavalli lungo un lato, fieno, finimenti
      for (let y = 2; y < h - 2; y += 4) for (let x = 1; x < w - 1; x++) if (inner(x, y) && at(x, y) === 0 && x % 6 !== 3) o[y * w + x] = O.FENCE;
      place(all, O.HAY, 4); place(all, O.ARMADIO); place(all, O.ATTREZZI); place(all, O.DISPENSA); place(all, O.TROUGH, 2); // selleria, biada e abbeveratoi
      // nessun box chiuso: da ogni porta si arriva ovunque senza fare il giro dell'edificio
      const isIn = (x, y) => M(x, y) && !wall(x, y), pass = (x, y) => isIn(x, y) && (at(x, y) === 0 || at(x, y) === O.DOOR);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y) === O.DOOR) for (const [a, c] of N4) if (isIn(x + a, y + c) && at(x + a, y + c) !== O.WALL && at(x + a, y + c) !== O.DOOR) o[(y + c) * w + x + a] = 0; // davanti alle porte non c'è niente
      for (let it = 0; it < 30; it++) {
        const seen = new Uint8Array(w * h), q = [];
        if (b.door) for (const [a, c] of N4) { const x = b.door[0] - x0 + a, y = b.door[1] - y0 + c; if (pass(x, y)) { seen[y * w + x] = 1; q.push([x, y]); } }
        for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [a, c] of N4) { const nx = x + a, ny = y + c; if (nx < 0 || ny < 0 || nx >= w || ny >= h || seen[ny * w + nx] || !pass(nx, ny)) continue; seen[ny * w + nx] = 1; q.push([nx, ny]); } }
        let fix = null;
        for (let y = 0; y < h && !fix; y++) for (let x = 0; x < w && !fix; x++) if (at(x, y) === O.FENCE && isIn(x, y)) for (const [a, c] of [[0, 1], [1, 0]]) { const p1 = pass(x - a, y - c) && seen[(y - c) * w + x - a], p2 = pass(x + a, y + c) && !seen[(y + c) * w + x + a], p3 = pass(x + a, y + c) && seen[(y + c) * w + x + a], p4 = pass(x - a, y - c) && !seen[(y - c) * w + x - a]; if ((p1 && p2) || (p3 && p4)) { fix = [x, y]; break; } }
        if (!fix) break; o[fix[1] * w + fix[0]] = 0;
      }
    }
    else if (kind === 'vivaio') { for (let y = 2; y < h - 2; y += 3) for (let x = 2; x < w - 2; x++) if (inner(x, y) && at(x, y) === 0) o[y * w + x] = O.TABLE; place(all, O.SCAFFALE, 2); }
  }
  // porte: chiuse, aperte o a chiave
  const extLocked = R() < (LOCK_P[kind] ?? .45);
  b.locked = extLocked;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (at(x, y) !== O.DOOR) continue;
    if (wall(x, y)) { if (extLocked) o[y * w + x] = O.DOOR_LOCKED; continue; }
    if (kind === 'casa_tua') { o[y * w + x] = O.DOOR_OPEN; continue; }
    if (kind === 'armeria') { o[y * w + x] = O.DOOR_LOCKED; b.innerLocked = true; continue; } // la porta blindata
    const r = R(); if (r < .08) { o[y * w + x] = O.DOOR_LOCKED; b.innerLocked = true; } else if (r > .45) o[y * w + x] = O.DOOR_OPEN;
  }
  if (kind === 'casa_tua' && b.door) { // tutto raggiungibile senza chiavi tranne il ripostiglio; la chiave nella prima stanza
    const rr = b.ripostiglio ? [b.ripostiglio[0] - x0, b.ripostiglio[1] - y0, b.ripostiglio[2] - x0, b.ripostiglio[3] - y0] : null;
    const ks = fixHome({ O, w, h, at, put: (x, y, v) => { o[y * w + x] = v; }, isIn: (x, y) => M(x, y) && !wall(x, y), door: [b.door[0] - x0, b.door[1] - y0], rip: rr, blocks: K.blocks });
    if (ks) b.keySpot = [x0 + ks[0], y0 + ks[1]]; else delete b.keySpot;
  }
  const f = { x0, y0, w, h, m, g, o };
  bufs.set(b.i, f);
  return f;
}

// ---------- riempie un lotto dai dati reali ----------
const AREA_G = { farmland: 'FIELD', meadow: 'GRASS', grass: 'GRASS', garden: 'GRASS', park: 'GRASS', pitch: 'GRASS', recreation_ground: 'GRASS', residential: null, industrial: 'CONC', farmyard: 'DIRT',
  cemetery: 'GRAVEL', plaza: 'TILES', railway: 'GRAVEL', orchard: 'GRASS', school: 'GRASS', kindergarten: 'GRASS', clinic: 'GRASS', nature_reserve: null, protected_landscape_seascape: null };
const SIDEWALK = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street']);
export function realFill(lot) {
  const { O, G, L } = K, x0 = lot.lx * L, y0 = lot.ly * L, g = lot.g, o = lot.o;
  const B = bucket.get(lot.lx + ',' + lot.ly) || { r: [], a: [], w: [], b: [] };
  const H = (x, y, s) => hash(x, y, s);
  // 1. copertura del suolo satellitare (10 m) come base
  const cover = new Uint8Array(L * L);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const i = y * L + x, c = cover[i] = landAt((x0 + x + .5) * TILE, (y0 + y + .5) * TILE);
    g[i] = c === 40 ? G.FIELD : c === 60 ? G.GRAVEL : c === 80 || c === 0 ? G.WATER : c === 90 ? G.MARSH : G.GRASS; o[i] = 0;
    const r = H(x0 + x, y0 + y, 7);
    if (c === 10 && r < .13) o[i] = O.TREE; else if (c === 10 && r < .2) o[i] = O.BUSH;
    else if (c === 20 && r < .08) o[i] = O.BUSH; else if (c === 50 && r < .012) o[i] = O.TREE; else if (c === 50 && r < .022) o[i] = O.BUSH;
    else if (c === 30 && r < .006) o[i] = O.BUSH;
  }
  // 2. uso del suolo (prima le aree grandi, poi quelle piccole)
  for (const ai of B.a.sort((a, c) => a - c)) {
    const [cls, ring] = D.areas[ai], box = D.areas[ai].box, gv = AREA_G[cls];
    for (let y = Math.max(0, Math.floor(box[1]) - y0); y < Math.min(L, Math.ceil(box[3]) - y0 + 1); y++) for (let x = Math.max(0, Math.floor(box[0]) - x0); x < Math.min(L, Math.ceil(box[2]) - x0 + 1); x++) {
      if (!pip(ring, x0 + x + .5, y0 + y + .5)) continue;
      const i = y * L + x, r = H(x0 + x, y0 + y, 9);
      if (gv) { g[i] = G[gv]; if (cls === 'farmland' || cls === 'industrial' || cls === 'plaza' || cls === 'pitch' || cls === 'farmyard') o[i] = 0; }
      if (cls === 'orchard') o[i] = (x0 + x) % 5 === 0 && (y0 + y) % 5 === 0 ? O.TREE : 0;
      else if ((cls === 'garden' || cls === 'park') && !o[i]) o[i] = r < .03 ? O.TREE : r < .06 ? O.BUSH : 0;
      else if (cls === 'cemetery') o[i] = (x0 + x) % 3 === 0 && (y0 + y) % 2 === 0 ? O.ROCK : 0;
    }
  }
  // 3. acque
  for (const wi of B.w) {
    const wv = D.water[wi], box = wv.box;
    for (let y = Math.max(0, Math.floor(box[1] - 3) - y0); y < Math.min(L, Math.ceil(box[3] + 3) - y0 + 1); y++) for (let x = Math.max(0, Math.floor(box[0] - 3) - x0); x < Math.min(L, Math.ceil(box[2] + 3) - x0 + 1); x++) {
      const px = x0 + x + .5, py = y0 + y + .5; let inW = false;
      if (wv[0] === 'area') inW = pip(wv[1], px, py);
      else { const p = wv[2]; for (let k = 1; k < p.length && !inW; k++) if (segDist(px, py, p[k - 1][0], p[k - 1][1], p[k][0], p[k][1])[0] <= wv[1] / 2) inW = true; }
      if (inW) { g[y * L + x] = G.WATER; o[y * L + x] = 0; }
    }
  }
  // 4. strade: prima i marciapiedi nei centri abitati, poi la carreggiata
  for (const pass of [0, 1]) for (const ri of B.r) {
    const [cls, wd, p] = D.roads[ri], box = D.roads[ri].box;
    if (D.roads[ri].f === 't') continue; // in galleria: sotto terra
    if (pass === 0 && !SIDEWALK.has(cls)) continue;
    const half = pass === 0 ? wd / 2 + 1.6 : wd / 2;
    const gv = cls === 'rail' ? G.GRAVEL : cls === 'track' ? G.DIRT : cls === 'path' || cls === 'bridleway' ? G.DIRT : cls === 'footway' || cls === 'cycleway' ? G.GRAVEL : cls === 'steps' || cls === 'pedestrian' ? G.TILES : G.ROAD;
    for (let y = Math.max(0, Math.floor(box[1] - half) - y0); y < Math.min(L, Math.ceil(box[3] + half) - y0 + 1); y++) for (let x = Math.max(0, Math.floor(box[0] - half) - x0); x < Math.min(L, Math.ceil(box[2] + half) - x0 + 1); x++) {
      const px = x0 + x + .5, py = y0 + y + .5, i = y * L + x; let d = 1e9;
      for (let k = 1; k < p.length; k++) { const s = segDist(px, py, p[k - 1][0], p[k - 1][1], p[k][0], p[k][1])[0]; if (s < d) d = s; }
      if (d > half) continue;
      if (pass === 0) { if (cover[i] === 50 && g[i] !== G.ROAD && g[i] !== G.WATER) { g[i] = G.WALK; o[i] = 0; } }
      else if (g[i] !== G.WATER || overWater(D.roads[ri])) { g[i] = gv; o[i] = 0; }
    }
  }
  // 5. edifici
  lot.blds = [];
  for (const bi of B.b) {
    const b = blds[bi], f = buf(b); if (!f) continue;
    lot.blds.push(b);
    for (let y = Math.max(0, f.y0 - y0); y < Math.min(L, f.y0 + f.h - y0); y++) for (let x = Math.max(0, f.x0 - x0); x < Math.min(L, f.x0 + f.w - x0); x++) {
      const j = (y0 + y - f.y0) * f.w + (x0 + x - f.x0);
      if (f.m[j]) { g[y * L + x] = f.g[j]; o[y * L + x] = f.o[j]; }
      else if (o[y * L + x] === O.TREE) o[y * L + x] = 0; // niente alberi addossati ai muri
    }
  }
  // 6. recinti del maneggio: paddock attorno alla scuderia
  for (const b of lot.blds) if (b.kind === 'maneggio' && !b.noPad) {
    const px0 = b.x0 - 14, py0 = b.y0 - 14, px1 = b.x1 + 14, py1 = b.y1 + 14;
    for (let y = Math.max(0, py0 - y0); y <= Math.min(L - 1, py1 - y0); y++) for (let x = Math.max(0, px0 - x0); x <= Math.min(L - 1, px1 - x0); x++) {
      const X = x0 + x, Y = y0 + y, i = y * L + x, edge = X === px0 || X === px1 || Y === py0 || Y === py1;
      if (g[i] === G.ROAD || g[i] === G.WALK || g[i] === G.WATER || blds.some(c => c.inside(X, Y))) continue;
      if (edge) o[i] = (X + Y) % 9 === 0 ? 0 : O.FENCE; else { if (o[i] === O.TREE || o[i] === O.BUSH) o[i] = 0; g[i] = H(X >> 3, Y >> 3, 3) < .6 ? G.DIRT : G.GRASS; }
    }
  }
  lot.cars = []; lot.roads = null; lot.real = true;
}
// direzione della strada in un punto (per parcheggiare l'auto lungo la carreggiata)
export function roadDirAt(x, y) { const L = K.L, b = bucket.get(Math.floor(x / L) + ',' + Math.floor(y / L)); let best = null;
  for (const i of b?.r || []) { const p = D.roads[i][2]; for (let k = 1; k < p.length; k++) { const d = segDist(x, y, p[k - 1][0], p[k - 1][1], p[k][0], p[k][1])[0]; if (!best || d < best[0]) best = [d, p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]]; } }
  return best ? Math.abs(best[1]) >= Math.abs(best[2]) : true; }
export function roadAngleAt(x, y) { const L = K.L, b = bucket.get(Math.floor(x / L) + ',' + Math.floor(y / L)); let best = null;
  for (const i of b?.r || []) { const p = D.roads[i][2]; for (let k = 1; k < p.length; k++) { const d = segDist(x, y, p[k - 1][0], p[k - 1][1], p[k][0], p[k][1])[0]; if (!best || d < best[0]) best = [d, Math.atan2(p[k][1] - p[k - 1][1], p[k][0] - p[k - 1][0])]; } }
  return best ? best[1] : 0; }
// strade reali che toccano un rettangolo (in caselle), per disegnarle come linee continue
export function realRoadsIn(x0, y0, x1, y1) {
  if (!realReady()) return [];
  const L = K.L, out = new Set();
  for (let ly = Math.floor(y0 / L); ly <= Math.floor(y1 / L); ly++) for (let lx = Math.floor(x0 / L); lx <= Math.floor(x1 / L); lx++) {
    if (!realCovers(lx, ly)) continue;
    for (const i of bucket.get(lx + ',' + ly)?.r || []) out.add(D.roads[i]);
  }
  return [...out];
}
export function realWaterIn(x0, y0, x1, y1) {
  if (!realReady()) return [];
  const L = K.L, out = new Set();
  for (let ly = Math.floor(y0 / L); ly <= Math.floor(y1 / L); ly++) for (let lx = Math.floor(x0 / L); lx <= Math.floor(x1 / L); lx++) {
    if (!realCovers(lx, ly)) continue;
    for (const i of bucket.get(lx + ',' + ly)?.w || []) out.add(D.water[i]);
  }
  return [...out];
}
export const roadHasWalk = cls => SIDEWALK.has(cls);
// posti di blocco: sugli incroci fra le strade principali (provinciali), lontani tra loro,
// non addosso al punto di partenza né a casa. Restituisce [{x, y, ang, wd}] in caselle.
export function realCheckpoints(avoid = [], gap = 450, max = 8) {
  if (!realReady()) return [];
  const MAIN = new Set(['primary', 'secondary', 'tertiary']), SKIP = new Set(['path', 'footway', 'cycleway', 'steps', 'rail', 'track']);
  const ends = new Map(), key = p => Math.round(p[0]) + ',' + Math.round(p[1]);
  D.roads.forEach((r, i) => { if (SKIP.has(r[0])) return; for (const [p, nx] of [[r[2][0], r[2][1]], [r[2][r[2].length - 1], r[2][r[2].length - 2]]]) {
    const k = key(p); let e = ends.get(k); if (!e) ends.set(k, e = { p, n: 0, main: [] }); e.n++; if (MAIN.has(r[0])) e.main.push([r, p === r[2][0]]); } });
  const cand = [...ends.values()].filter(e => e.main.length >= 2 && e.n >= 3).sort((a, b) => b.n - a.n || a.p[0] - b.p[0] || a.p[1] - b.p[1]);
  const out = [];
  for (const e of cand) {
    if (avoid.some(([x, y, r]) => Math.hypot(e.p[0] - x, e.p[1] - y) < r) || out.some(o => Math.hypot(e.p[0] - o.nx, e.p[1] - o.ny) < gap)) continue;
    // l'auto si ferma su uno dei rami, a una dozzina di metri dall'incrocio
    const [r, fromStart] = e.main[0], pts = fromStart ? r[2] : [...r[2]].reverse();
    let left = 12, x = pts[0][0], y = pts[0][1], ang = 0;
    for (let k = 1; k < pts.length; k++) { const dx = pts[k][0] - pts[k - 1][0], dy = pts[k][1] - pts[k - 1][1], l = Math.hypot(dx, dy); ang = Math.atan2(dy, dx);
      if (l >= left) { x = pts[k - 1][0] + dx / l * left; y = pts[k - 1][1] + dy / l * left; left = 0; break; } left -= l; x = pts[k][0]; y = pts[k][1]; }
    out.push({ x, y, ang, wd: r[1], nx: e.p[0], ny: e.p[1] });
    if (out.length >= max) break;
  }
  return out;
}
// ---------- strade e acqua ----------
// Una strada passa sopra l'acqua solo su un ponte. I pezzi scaricati sanno quali tratti sono ponti ('b') e gallerie ('t');
// per i dintorni di casa (dati più vecchi) si indovina: i ponti sono tratti corti, le alzaie lungo i fiumi tratti lunghi
const FOOT = new Set(['path', 'footway', 'cycleway', 'steps', 'bridleway', 'track', 'pedestrian']);
export function overWater(r) {
  if (r.f === 'b') return true;
  if (r.f === 'g' || r.f === 't' || r[0] === 'rail' && r.f) return false;
  if (r.len === undefined) { let l = 0; const p = r[2]; for (let k = 1; k < p.length; k++) l += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); r.len = l; }
  return r.len < (FOOT.has(r[0]) ? 60 : 220);
}
// --- per il disegno: i tratti di una strada che non stanno sull'acqua (le gallerie non si vedono)
export function roadRuns(r, isWater) {
  if (r.f === 't') return [];
  if (overWater(r)) return [r[2]];
  if (r.runs) return r.runs;
  const p = r[2], runs = []; let cur = [];
  for (let k = 1; k < p.length; k++) {
    const a = p[k - 1], b = p[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 1.5));
    for (let j = k === 1 ? 0 : 1; j <= n; j++) { const x = a[0] + (b[0] - a[0]) * j / n, y = a[1] + (b[1] - a[1]) * j / n;
      if (isWater(x, y)) { if (cur.length > 1) runs.push(cur); cur = []; } else cur.push([x, y]); }
  }
  if (cur.length > 1) runs.push(cur);
  return r.runs = runs;
}
// ---------- per i veicoli ----------
// la strada più adatta per chi guida in (x, y) con direzione ang: vicina e allineata. cls = insieme di classi ammesse.
// Restituisce { d, ang (direzione del tratto, verso quello di marcia), wd, cls, px, py, side (+ a destra del centro) } o null
export function roadFor(x, y, ang, cls, maxD = 12) {
  if (!realReady()) return null;
  const L = K.L; let best = null;
  for (let ly = Math.floor((y - maxD) / L); ly <= Math.floor((y + maxD) / L); ly++) for (let lx = Math.floor((x - maxD) / L); lx <= Math.floor((x + maxD) / L); lx++) {
    const b = bucket.get(lx + ',' + ly); if (!b) continue;
    for (const i of b.r) {
      const r = D.roads[i]; if (!cls.has(r[0]) || r.f === 't') continue;
      const p = r[2];
      for (let k = 1; k < p.length; k++) {
        const [d, qx, qy] = segDist(x, y, p[k - 1][0], p[k - 1][1], p[k][0], p[k][1]); if (d > maxD) continue;
        let a = Math.atan2(p[k][1] - p[k - 1][1], p[k][0] - p[k - 1][0]), da = Math.abs(((ang - a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
        if (da > Math.PI / 2) { a += Math.PI; da = Math.PI - da; }
        const score = Math.max(0, d - r[1] / 2) + da * 6;
        if (!best || score < best.score) {
          const nx = -Math.sin(a), ny = Math.cos(a); // a destra della direzione di marcia (y verso il basso)
          best = { score, d, ang: a, wd: r[1], cls: r[0], px: qx, py: qy, side: (x - qx) * nx + (y - qy) * ny };
        }
      }
    }
  }
  return best;
}
// gli edifici reali in un rettangolo (in caselle)
export function realBldsIn(x0, y0, x1, y1) {
  if (!realReady()) return [];
  const L = K.L, out = new Set();
  for (let ly = Math.floor(y0 / L); ly <= Math.floor(y1 / L); ly++) for (let lx = Math.floor(x0 / L); lx <= Math.floor(x1 / L); lx++) for (const i of bucket.get(lx + ',' + ly)?.b || []) out.add(blds[i]);
  return [...out];
}
