// Mappa di dettaglio reale: edifici, strade, sentieri, acque e uso del suolo dai dati aperti Overture Maps /
// OpenStreetMap. I dintorni di casa sono già pronti (tools/build_real.py); il resto arriva a pezzi da 2 km dal
// server (server/osm_tiles.py) man mano che ti sposti. Solo dove un pezzo non si riesce a scaricare (senza rete)
// la schermata resta generata dalla copertura del suolo satellitare.
import { landAt, hash, rng, TILE, insisti } from './world.js';
import { WORLD } from './data.js';
import { rifInBox } from './rifugi.js';
import { moliInPiu, allunga, MOLO_W } from './moli.js';
import { voloPezzo } from './volo.js';
import { isolaPezzo, guardaGiardino, portaQui, suIsola, distIsola, suolo } from './isola.js';

let D = null, K = null;           // dati, costanti di local.js (iniettate per evitare import circolari)
const bucket = new Map();         // "lx,ly" -> { r: [], a: [], w: [], b: [], p: [] }
const bufs = new Map();           // edificio -> caselle (muri, finestre, porta) viste da fuori
let blds = [];                    // record degli edifici

export async function loadReal() {
  // un altro personaggio: niente dintorni già pronti, tutto arriva a pezzi dal server attorno alla sua casa
  if (WORLD) { D = { roads: [], areas: [], water: [], buildings: [], bbox: [1, 1, 0, 0] }; return true; }
  try { D = await insisti('data/real_start.json', r => r.json()); } catch { D = null; }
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
  isolaPezzo(t, OSM_TILE); const volo = voloPezzo(t, OSM_TILE);
  for (const r of t.roads) { r.box = bb(r[2]); r.f = r[3]; if (boxInStart(r.box)) continue; const i = D.roads.push(r) - 1; put('r', i, r.box, r[1] + 3); }
  for (const a of t.areas) { a.box = bb(a[1]); if (boxInStart(a.box)) continue; const i = D.areas.push(a) - 1; put('a', i, a.box); }
  for (const w of t.water) { w.box = bb(w[0] === 'area' ? w[1] : w[2]); if (boxInStart(w.box)) continue; const i = D.water.push(w) - 1; put('w', i, w.box, 3); }
  const T = OSM_TILE, [tx, ty] = t.tile; for (const p of [...(t.piers || []), ...moliInPiu(tx * T, ty * T, (tx + 1) * T, (ty + 1) * T)]) mettiMolo(p[0] === 'linea' ? [p[0], p[1], allunga(p[2]), p[3]] : p);
  const rif = tileRifugi(t), i0 = blds.length;
  t.buildings.forEach(([kind, ring, area], i) => { const [x0, y0, x1, y1] = bb(ring); if (inStart((x0 + x1) / 2, (y0 + y1) / 2)) return; const b = mkBld(blds.length, kind, ring, area), rf = rif.get(i); if (rf) { b.n = rf.n; b.rif = rf.id; b.lock = rf.lock; } if (volo.has(i)) Object.assign(b, volo.get(i), { lock: 0 }); blds.push(b); });
  tiles.add(key); pezzi.set(key, [i0, blds.length]); return true;
}
// ---------- moli ----------
const moli = [];                  // [tipo, pietra, punti, larghezza], con box; null: tolto
const moliId = new Map();         // id -> indice, per quelli aggiunti a partita in corso
function mettiMolo(p) { p.box = bb(p[2]); const i = moli.push(p) - 1; put('p', i, p.box, (p[3] || 0) / 2 + 1); return i; }
// Un molo costruito a partita in corso, uguale agli altri: da `a` a `b` ([x, y] in caselle), largo w metri. Con lo stesso id
// prende il posto di quello di prima. Restituisce il riquadro da rifare: poi serve dropLots(...box), e richiamarla al caricamento
export function addMolo(id, a, b, w = MOLO_W, pietra = 0) {
  const via = delMolo(id), i = mettiMolo(['linea', pietra, [a, b], w]), q = moli[i].box, m = w / 2 + 1; moliId.set(id, i);
  const n = [q[0] - m, q[1] - m, q[2] + m, q[3] + m]; return via ? [Math.min(n[0], via[0]), Math.min(n[1], via[1]), Math.max(n[2], via[2]), Math.max(n[3], via[3])] : n;
}
export function delMolo(id) { // il riquadro da rifare, o null se non c'era
  const i = moliId.get(id); if (i === undefined) return null; const p = moli[i], m = p[3] / 2 + 1; moli[i] = null; moliId.delete(id); return [p.box[0] - m, p.box[1] - m, p.box[2] + m, p.box[3] + m];
}
export const tuttiMoli = () => moli.filter(Boolean);
export function realMoliIn(x0, y0, x1, y1) {
  if (!realReady()) return [];
  const L = K.L, out = new Set();
  for (let ly = Math.floor(y0 / L); ly <= Math.floor(y1 / L); ly++) for (let lx = Math.floor(x0 / L); lx <= Math.floor(x1 / L); lx++) for (const i of realCovers(lx, ly) && bucket.get(lx + ',' + ly)?.p || []) if (moli[i]) out.add(moli[i]);
  return [...out];
}
// Nei dati aperti armerie e caserme non ci sono: nei pezzi con un paese, ogni tanto, un edificio adatto lo diventa.
// Dipende solo dal pezzo; `usato(b, tipo)` scarta gli edifici dove hai già messo mano, `scelti` ([[tipo, x0, y0]]) è la scelta
// già fatta in questa partita, che resta quella. Restituisce la scelta.
const pezzi = new Map();          // "tx,ty" -> primo e ultimo edificio del pezzo
export const pezziCaricati = () => [...pezzi.keys()];
const RARI = [['carabinieri', .3, 160, 800], ['armeria', .16, 90, 420]]; // tipo, probabilità per pezzo, area minima e massima
export function armaPezzo(key, usato, scelti) {
  const [i0, i1] = pezzi.get(key), [tx, ty] = key.split(',').map(Number), B = blds.slice(i0, i1);
  const cambia = (b, kind) => { for (const k of Object.keys(K.BTYPES[b.kind] || {})) delete b[k]; Object.assign(b, K.BTYPES[kind] || K.BTYPES.casa); b.kind = kind; bufs.delete(b.i); };
  for (const b of B) if (b.scelta) { cambia(b, b.scelta); delete b.scelta; } // un'altra partita, forse un'altra scelta
  const arma = (b, kind) => { const k0 = b.kind; cambia(b, kind); b.scelta = k0; };
  if (scelti) { for (const [kind, x, y] of scelti) { const b = B.find(b => b.x0 === x && b.y0 === y && !b.scelta); if (b) arma(b, kind); } return scelti; }
  const out = [];
  RARI.forEach(([kind, p, a0, a1], n) => {
    if (hash(tx, ty, 701 + n) >= p) return;
    const cand = B.filter(b => ['casa', 'villa', 'condominio'].includes(b.kind) && !b.rif && b.area >= a0 && b.area <= a1).sort((a, b) => hash(a.x0, a.y0, 711 + n) - hash(b.x0, b.y0, 711 + n));
    const b = cand.find(b => !usato(b, kind) && !out.some(([, x, y]) => Math.hypot(x - b.x0, y - b.y0) < 300) && B.filter(q => Math.abs(q.x0 - b.x0) < 130 && Math.abs(q.y0 - b.y0) < 130).length >= 15 && buf(b)); // in mezzo al paese
    if (b) { arma(b, kind); out.push([kind, b.x0, b.y0]); }
  });
  return out;
}
// i rifugi e i bivacchi veri che cadono in questo pezzo: l'edificio reale più vicino al punto (entro 45 m) diventa il rifugio;
// se lì non ce n'è uno, o è troppo piccolo per entrarci, ha una sagoma sua. Dipende solo dal pezzo, quindi è sempre lo stesso
function tileRifugi(t) {
  const T = OSM_TILE, [tx, ty] = t.tile, out = new Map();
  for (const r of rifInBox(tx * T, ty * T, (tx + 1) * T, (ty + 1) * T)) {
    let best = -1, bd = 45;
    t.buildings.forEach(([kind, ring], i) => { if (out.has(i) || kind === 'chiesa' || kind === 'maneggio') return; const [x0, y0, x1, y1] = bb(ring);
      const d = pip(ring, r.x, r.y) ? -1 : Math.hypot(Math.max(x0 - r.x, 0, r.x - x1), Math.max(y0 - r.y, 0, r.y - y1)); if (d < bd) { bd = d; best = i; } });
    const [w, h] = r.biv ? [6, 5] : [13, 9], box = (x, y) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2], [x - w / 2, y - h / 2]];
    if (best < 0) { t.buildings.push([r.kind, box(r.x, r.y), w * h]); best = t.buildings.length - 1; }
    else { const B = t.buildings[best], [x0, y0, x1, y1] = bb(B[1]); t.buildings[best] = B[2] < 20 ? [r.kind, box((x0 + x1) / 2, (y0 + y1) / 2), w * h] : [r.kind, B[1], B[2]]; }
    out.set(best, r);
  }
  return out;
}
export const realReady = () => !!(D && K);

const bb = pts => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; };
function put(kind, i, box, pad = 0) {
  const L = K.L;
  for (let ly = Math.floor((box[1] - pad) / L); ly <= Math.floor((box[3] + pad) / L); ly++) for (let lx = Math.floor((box[0] - pad) / L); lx <= Math.floor((box[2] + pad) / L); lx++) {
    const k = lx + ',' + ly; let b = bucket.get(k); if (!b) bucket.set(k, b = { r: [], a: [], w: [], b: [], p: [] }); b[kind].push(i);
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
  put('b', i, [b.x0, b.y0, b.x1, b.y1], 3); // un po' di margine: anche i lotti accanto liberano il passaggio davanti alla porta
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
// come pip, ma per una riga intera: si trovano una volta sola i punti in cui il contorno la attraversa, poi ogni casella costa pochissimo
function pipRow(ring, y) {
  const X = [];
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > y) !== (yj > y)) X.push((xj - xi) * (y - yi) / (yj - yi) + xi); }
  return x => { let c = false; for (const q of X) if (x < q) c = !c; return c; };
}
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  const qx = ax + t * dx, qy = ay + t * dy; return [Math.hypot(px - qx, py - qy), qx, qy];
}
// i tratti di una linea che possono arrivare entro m dalle caselle del lotto che comincia in (x0, y0): gli altri non si guardano nemmeno
function vicini(p, x0, y0, m) {
  const L = K.L, out = [];
  for (let k = 1; k < p.length; k++) { const a = p[k - 1], b = p[k]; if (Math.max(a[0], b[0]) >= x0 - m && Math.min(a[0], b[0]) <= x0 + L + m && Math.max(a[1], b[1]) >= y0 - m && Math.min(a[1], b[1]) <= y0 + L + m) out.push([a, b]); }
  return out;
}
// punto stradale più vicino (per orientare le porte)
export function nearestRoad(x, y, maxD = 80) {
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

// ---------- le caselle di un edificio reale (generate una volta, coerenti tra i lotti) ----------
// Da fuori è pieno: muri, finestre e una porta sola verso la strada. Dentro c'è un ambiente a parte (interiors.js).
const LOCK_P = { armeria: 1, carabinieri: .95, capannone: .55, box: .6, fienile: .15, maneggio: .3, chiesa: .3, bar: .5, ferramenta: .7, officina: .6, vivaio: .4, alimentari: .6, casa: .45, villa: .55, condominio: .5, cascina: .35, scuola: .6, ambulatorio: .7, banca: .95, rifugio_alpino: .35, bivacco: 0, casa_tua: 0, isola: 0, faro: 0, castello: 0 };
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// un edificio diverso da b sopra questa casella?
function otherAt(b, x, y) {
  const L = K.L; for (const i of bucket.get(Math.floor(x / L) + ',' + Math.floor(y / L))?.b || []) { const c = blds[i]; if (c !== b && x >= c.x0 - 1 && x <= c.x1 + 1 && y >= c.y0 - 1 && y <= c.y1 + 1 && pip(c.ring, x + .5, y + .5)) return true; }
  return false;
}
function buf(b) {
  if (bufs.has(b.i)) return bufs.get(b.i);
  const { O, G } = K;
  const x0 = b.x0 - 1, y0 = b.y0 - 1, w = b.x1 - b.x0 + 3, h = b.y1 - b.y0 + 3;
  const m = new Uint8Array(w * h), g = new Uint8Array(w * h), o = new Uint8Array(w * h);
  let n = 0;
  for (let y = 0; y < h; y++) { const dentro = pipRow(b.ring, y0 + y + .5); for (let x = 0; x < w; x++) if (dentro(x0 + x + .5)) { m[y * w + x] = 1; n++; } }
  if (n < 6) { bufs.set(b.i, null); return null; }
  const M = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x] > 0, kind = b.kind;
  const wall = (x, y) => M(x, y) && N4.some(([a, c]) => !M(x + a, y + c));
  for (let i = 0; i < w * h; i++) if (m[i]) { g[i] = G.CONC; o[i] = O.WALL; }
  // finestre sui tratti di muro dritti
  if (!['capannone', 'box', 'fienile', 'vivaio', 'hangar'].includes(kind)) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!wall(x, y) || (x * 7 + y * 13) % 3) continue;
    const hz = wall(x - 1, y) && wall(x + 1, y), vt = wall(x, y - 1) && wall(x, y + 1);
    if (hz !== vt) o[y * w + x] = O.WINDOW;
  }
  // la porta verso la strada più vicina, ma mai contro un altro edificio
  const cx = (b.x0 + b.x1 + 1) / 2, cy = (b.y0 + b.y1 + 1) / 2, nr = nearestRoad(cx, cy);
  let dvx = 0, dvy = 1; if (nr) { const l = Math.hypot(nr[1] - cx, nr[2] - cy) || 1; dvx = (nr[1] - cx) / l; dvy = (nr[2] - cy) / l; }
  { const v = b.guarda || guardaGiardino(kind); if (v) [dvx, dvy] = v; }
  const cands = [], pq = portaQui(kind);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (wall(x, y)) for (const out of N4) {
    if (M(x + out[0], y + out[1])) continue; const flat = M(x - out[0], y - out[1]) && M(x + out[1], y + out[0]) && M(x - out[1], y - out[0]);
    cands.push([b.volo ? 40 * (out[0] * dvx + out[1] * dvy) - Math.abs((x0 + x + .5 - cx) * dvy - (y0 + y + .5 - cy) * dvx) * 6 + (x0 + x + .5 - cx) * dvx + (y0 + y + .5 - cy) * dvy - (flat ? 0 : 3) : pq ? -Math.hypot(x0 + x + .5 - pq[0], y0 + y + .5 - pq[1]) - (out[0] * dvx + out[1] * dvy < 0 ? 9 : 0) : (x0 + x + .5 - cx) * dvx + (y0 + y + .5 - cy) * dvy - (flat ? 0 : 6), x, y, out]);
  }
  cands.sort((a, c) => c[0] - a[0]);
  const free = ([, x, y, [a, c]]) => { for (let d = 1; d <= 3; d++) if (otherAt(b, x0 + x + a * d, y0 + y + c * d)) return false; return true; };
  const [, dx, dy, out] = cands.find(free) || cands[0], side = [Math.abs(out[1]), Math.abs(out[0])];
  const doors = [[dx, dy]], wide = ['hangar', 'capannone', 'maneggio', 'fienile', 'chiesa'].includes(kind) || (kind === 'box' && b.area > 20);
  if (wide) for (const s of [1, -1]) { const x = dx + side[0] * s, y = dy + side[1] * s; if (wall(x, y) && !M(x + out[0], y + out[1])) { doors.push([x, y]); break; } }
  b.locked = b.lock ?? hash(b.x0, b.y0, 886) < (LOCK_P[kind] ?? .45);
  for (const [x, y] of doors) o[y * w + x] = b.locked ? O.DOOR_LOCKED : O.DOOR;
  b.door = [x0 + Math.min(...doors.map(d => d[0])), y0 + Math.min(...doors.map(d => d[1])), doors.length];
  b.facing = out[0] ? (out[0] < 0 ? 'left' : 'right') : (out[1] < 0 ? 'top' : 'bottom');
  b.front = [b.door[0] + out[0], b.door[1] + out[1]]; b.fronts = [];
  for (const [x, y] of doors) for (let d = 1; d <= 2; d++) b.fronts.push([x0 + x + out[0] * d, y0 + y + out[1] * d]);
  const f = { x0, y0, w, h, m, g, o };
  bufs.set(b.i, f);
  return f;
}

// ---------- riempie un lotto dai dati reali ----------
const AREA_G = { pista: 'GRASS', farmland: 'FIELD', meadow: 'GRASS', grass: 'GRASS', garden: 'GRASS', park: 'GRASS', pitch: 'GRASS', recreation_ground: 'GRASS', residential: null, industrial: 'CONC', farmyard: 'DIRT',
  cemetery: 'GRAVEL', plaza: 'TILES', railway: 'GRAVEL', orchard: 'GRASS', school: 'GRASS', kindergarten: 'GRASS', clinic: 'GRASS', nature_reserve: null, protected_landscape_seascape: null };
const SIDEWALK = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street']);
export function realFill(lot) {
  const { O, G, L } = K, x0 = lot.lx * L, y0 = lot.ly * L, g = lot.g, o = lot.o;
  const B = bucket.get(lot.lx + ',' + lot.ly) || { r: [], a: [], w: [], b: [], p: [] };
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
    for (let y = Math.max(0, Math.floor(box[1]) - y0); y < Math.min(L, Math.ceil(box[3]) - y0 + 1); y++) { const inA = pipRow(ring, y0 + y + .5); for (let x = Math.max(0, Math.floor(box[0]) - x0); x < Math.min(L, Math.ceil(box[2]) - x0 + 1); x++) {
      if (!inA(x0 + x + .5)) continue;
      const i = y * L + x, r = H(x0 + x, y0 + y, 9);
      if (gv) { g[i] = G[gv]; if (cls === 'pista' || cls === 'farmland' || cls === 'industrial' || cls === 'plaza' || cls === 'pitch' || cls === 'farmyard') o[i] = 0; }
      if (cls === 'orchard') o[i] = (x0 + x) % 5 === 0 && (y0 + y) % 5 === 0 ? O.TREE : 0;
      else if ((cls === 'garden' || cls === 'park') && !o[i]) o[i] = r < .03 ? O.TREE : r < .06 ? O.BUSH : 0;
      else if (cls === 'cemetery') o[i] = (x0 + x) % 3 === 0 && (y0 + y) % 2 === 0 ? O.ROCK : 0;
    } }
  }
  // 3. acque. Dove c'è la forma vera del fiume o del lago, l'acqua del satellite (a quadretti da 10 m) che avanza lungo la riva è greto
  if (B.w.some(wi => D.water[wi][0] === 'area')) for (let i = 0; i < L * L; i++) if (cover[i] === 80) g[i] = G.GRAVEL;
  const real = new Uint8Array(L * L);
  for (const wi of B.w) {
    const wv = D.water[wi], box = wv.box;
    const area = wv[0] === 'area', tratti = area ? null : vicini(wv[2], x0, y0, wv[1] / 2);
    for (let y = Math.max(0, Math.floor(box[1] - 3) - y0); y < Math.min(L, Math.ceil(box[3] + 3) - y0 + 1); y++) { const py = y0 + y + .5, inA = area && pipRow(wv[1], py), isole = area && wv[2]?.map(h => pipRow(h, py));
      for (let x = Math.max(0, Math.floor(box[0] - 3) - x0); x < Math.min(L, Math.ceil(box[2] + 3) - x0 + 1); x++) {
        const px = x0 + x + .5;
        if (area ? !inA(px) || isole?.some(h => h(px)) : !tratti.some(([a, b]) => segDist(px, py, a[0], a[1], b[0], b[1])[0] <= wv[1] / 2)) continue; // le isole restano terra
        g[y * L + x] = G.WATER; o[y * L + x] = 0; real[y * L + x] = 1; } }
  }
  // 4. strade: prima i marciapiedi nei centri abitati, poi la carreggiata. Dove una strada incontra l'acqua vince sempre
  // la strada (ponte, tombino o guado che sia): così non resta mai interrotta. lot.over segna quelle caselle, per disegnare il ponte
  lot.over = null;
  for (const pass of [0, 1]) for (const ri of B.r) {
    const [cls, wd, p] = D.roads[ri], box = D.roads[ri].box;
    if (D.roads[ri].f === 't') continue; // in galleria: sotto terra
    if (pass === 0 && !SIDEWALK.has(cls)) continue;
    const half = pass === 0 ? wd / 2 + 1.6 : wd / 2;
    const gv = cls === 'rail' ? G.GRAVEL : cls === 'track' ? G.DIRT : cls === 'path' || cls === 'bridleway' ? G.DIRT : cls === 'footway' || cls === 'cycleway' ? G.GRAVEL : cls === 'steps' || cls === 'pedestrian' ? G.TILES : G.ROAD;
    const tratti = vicini(p, x0, y0, half);
    for (let y = Math.max(0, Math.floor(box[1] - half) - y0); y < Math.min(L, Math.ceil(box[3] + half) - y0 + 1); y++) for (let x = Math.max(0, Math.floor(box[0] - half) - x0); x < Math.min(L, Math.ceil(box[2] + half) - x0 + 1); x++) {
      const px = x0 + x + .5, py = y0 + y + .5, i = y * L + x; let d = 1e9;
      for (const [a, b] of tratti) { const s = segDist(px, py, a[0], a[1], b[0], b[1])[0]; if (s < d) d = s; }
      if (d > half) continue;
      if (pass === 0) { if (cover[i] === 50 && g[i] !== G.ROAD && g[i] !== G.WATER) { g[i] = G.WALK; o[i] = 0; } }
      else { if (real[i]) (lot.over ||= new Uint8Array(L * L))[i] = 1; g[i] = gv; o[i] = 0; }
    }
  }
  // 4b. moli: assi (o pietre) sull'acqua. Sotto non passa nessuna barca, e ci si sbarca
  for (const pi of B.p) { const m = moli[pi]; if (!m) continue; const [t, pietra, p, w] = m, h = (w || 0) / 2, box = m.box;
    for (let y = Math.max(0, Math.floor(box[1] - h) - y0); y < Math.min(L, Math.ceil(box[3] + h) - y0 + 1); y++) for (let x = Math.max(0, Math.floor(box[0] - h) - x0); x < Math.min(L, Math.ceil(box[2] + h) - x0 + 1); x++) {
      const i = y * L + x; if (g[i] !== G.WATER && !lot.over?.[i]) continue; const px = x0 + x + .5, py = y0 + y + .5;
      if (t === 'area' ? !pip(p, px, py) : !p.some((q, k) => k && segDist(px, py, p[k - 1][0], p[k - 1][1], q[0], q[1])[0] <= h)) continue;
      g[i] = pietra ? G.CONC : G.WOOD; o[i] = 0; if (lot.over) lot.over[i] = 0; } }
  // 4c. l'isola di Pescarenico: il giardino, i vialetti e i grandi alberi (isola.js)
  if (distIsola(x0 + L / 2, y0 + L / 2) < 80) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) if (!real[y * L + x] && suIsola(x0 + x + .5, y0 + y + .5)) [g[y * L + x], o[y * L + x]] = suolo(x0 + x, y0 + y, G, O, K.S);
  // 5. edifici
  lot.blds = []; lot.solid = new Uint8Array(L * L);
  for (const bi of B.b) {
    const b = blds[bi], f = buf(b); if (!f) continue;
    lot.blds.push(b);
    for (let y = Math.max(0, f.y0 - y0); y < Math.min(L, f.y0 + f.h - y0); y++) for (let x = Math.max(0, f.x0 - x0); x < Math.min(L, f.x0 + f.w - x0); x++) {
      const j = (y0 + y - f.y0) * f.w + (x0 + x - f.x0);
      if (f.m[j]) { g[y * L + x] = f.g[j]; o[y * L + x] = f.o[j]; lot.solid[y * L + x] = f.o[j] === O.WALL || f.o[j] === O.WINDOW ? 1 : 0; }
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
// le aree (campi, prati, piazzali) in un rettangolo
export function realAreasIn(x0, y0, x1, y1) {
  if (!realReady()) return [];
  const L = K.L, out = new Set();
  for (let ly = Math.floor(y0 / L); ly <= Math.floor(y1 / L); ly++) for (let lx = Math.floor(x0 / L); lx <= Math.floor(x1 / L); lx++) for (const i of bucket.get(lx + ',' + ly)?.a || []) out.add(i);
  return [...out].sort((a, b) => a - b).map(i => D.areas[i]);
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
