// Schermata di gioco: il mondo a caselle da 1 m, generato a "lotti" di 30x30 m
// a partire dalla copertura del suolo reale nel punto.
import { landAt, destructionAt, hash, rng, TILE, nearestTown, elevAt, slopeAt, snowLine, toKm } from './world.js';
import { BUILDINGS, HOME_GPS, START_GPS } from './data.js';
import { fixHome } from './homefix.js';
import { realInit, realCovers, realFill, realHome, roadDirAt, roadAngleAt } from './real.js';

export const L = 30; // lato del lotto in caselle (m)

// terreni
export const G = { GRASS: 1, FIELD: 2, ROAD: 3, WALK: 4, WOOD: 5, TILES: 6, CONC: 7, WATER: 8, SNOW: 9, GRAVEL: 10, MARSH: 11, ASH: 12, SEA: 13, DIRT: 14, CARPET: 15 };
// oggetti
export const O = {
  WALL: 1, WINDOW: 2, DOOR: 3, TREE: 4, BUSH: 5, ROCK: 6, RUBBLE: 7, CAR: 8, FENCE: 9, HEDGE: 10, STUMP: 11, PUMP: 12, HAY: 13, DEADTREE: 14, REED: 15, BAG: 16, DOOR_OPEN: 17, DOOR_LOCKED: 18, DOOR_BROKEN: 19,
  // contenitori
  ARMADIO: 20, FRIGO: 21, DISPENSA: 22, CASSETTO: 23, BAGNO: 24, SCAFFALE: 25, FARMACIA: 26, ATTREZZI: 27, BANCALE: 28, SCRIVANIA: 29, SACRESTIA: 30, RIFUGIO: 31,
  // arredi
  BED: 40, TABLE: 41, SOFA: 42, PEW: 43, COUNTER: 44, ALTAR: 45, STOVE: 46, WC: 47, TROUGH: 48,
  STRUCT: 60, // + indice struttura (vedi STRUCT_IDS)
};
export const CONTAINER_LOOT = { 20: 'armadio', 21: 'frigo', 22: 'dispensa', 23: 'cassetto', 24: 'bagno', 25: 'scaffale', 26: 'farmacia', 27: 'attrezzi', 28: 'bancale', 29: 'scrivania', 30: 'sacrestia', 31: 'rifugio' };
export const OBJ_NAME = {
  1: 'Muro', 2: 'Finestra', 3: 'Porta', 4: 'Albero', 5: 'Cespuglio', 6: 'Masso', 7: 'Macerie', 8: 'Auto abbandonata', 9: 'Recinzione', 10: 'Siepe', 11: 'Ceppo', 12: 'Pompa di benzina', 13: 'Balla di fieno', 14: 'Albero bruciato', 15: 'Canneto', 16: 'Roba a terra', 17: 'Porta aperta', 18: 'Porta', 19: 'Porta sfondata',
  20: 'Armadio', 21: 'Frigorifero', 22: 'Dispensa', 23: 'Cassettiera', 24: 'Mobiletto del bagno', 25: 'Scaffale', 26: 'Scaffale della farmacia', 27: 'Banco attrezzi', 28: 'Bancale', 29: 'Scrivania', 30: 'Armadio della sacrestia', 31: 'Armadietto del rifugio',
  40: 'Letto', 41: 'Tavolo', 42: 'Divano', 43: 'Panca', 44: 'Bancone', 45: 'Altare', 46: 'Cucina a gas', 47: 'Bagno', 48: 'Abbeveratoio',
};
export const STRUCT_IDS = ['fuoco', 'giaciglio', 'letto', 'banco', 'cassa', 'barricata', 'muro_legno', 'sacchi', 'raccoglitore', 'stufa', 'trappola', 'orto', 'rifugio', 'generatore', 'tenda', 'muro_mattoni', 'filo', 'solare'];

const BLOCK = new Set([1, 2, 3, 18, 4, 6, 8, 9, 10, 12, 13, 14, 20, 21, 22, 25, 26, 27, 30, 31, 41, 42, 43, 44, 45, 46, 48]);
export function blocks(o) {
  if (o >= O.STRUCT) return ['banco', 'cassa', 'barricata', 'muro_legno', 'sacchi', 'stufa', 'generatore', 'raccoglitore', 'tenda', 'muro_mattoni', 'filo', 'solare'].includes(STRUCT_IDS[o - O.STRUCT]);
  return BLOCK.has(o);
}
export const isDoor = o => o === 3 || o === 17 || o === 18 || o === 19;
export const groundBlocks = g => g === G.WATER || g === G.SEA;
// caselle occupate dai veicoli fermi ("x,y" -> id), aggiornate dal gioco
export const vehOcc = new Map();

// tipi di edificio: nome, protezione dalle radiazioni (fattore), colore tetto
export const BTYPES = {
  casa: { n: 'Casa', sh: 0.4, roof: '#8a4a35' }, villa: { n: 'Villetta', sh: 0.4, roof: '#9a5a3f' }, condominio: { n: 'Condominio', sh: 0.2, roof: '#6d6a66' },
  alimentari: { n: 'Alimentari', sh: 0.5, roof: '#7a6f62' }, supermercato: { n: 'Supermercato', sh: 0.55, roof: '#7d8186' }, farmacia: { n: 'Farmacia', sh: 0.45, roof: '#6f7a6e' },
  ferramenta: { n: 'Ferramenta', sh: 0.5, roof: '#7b7263' }, bar: { n: 'Bar', sh: 0.5, roof: '#86564a' }, capannone: { n: 'Capannone', sh: 0.7, roof: '#8b8f93' },
  chiesa: { n: 'Chiesa', sh: 0.3, roof: '#a0603f' }, scuola: { n: 'Scuola', sh: 0.3, roof: '#7a6458' }, distributore: { n: 'Distributore', sh: 0.6, roof: '#a7a197' },
  municipio: { n: 'Municipio (rifugio antiatomico)', sh: 0.03, roof: '#5d5a55' }, cascina: { n: 'Cascina', sh: 0.45, roof: '#93533b' }, fienile: { n: 'Fienile', sh: 0.8, roof: '#7c5a3c' },
  casa_tua: { n: 'Casa tua', sh: 0.25, roof: '#8a4a35' }, box: { n: 'Box e rimessa', sh: 0.5, roof: '#7a7772' }, maneggio: { n: 'Scuderia del maneggio', sh: 0.5, roof: '#7c5a3c' },
};
for (const [k, b] of Object.entries(BUILDINGS)) BTYPES[k] = { n: b.n, sh: b.sh, roof: b.roof };

// contenitore -> [tabella bottino, nome] secondo l'edificio
const CKEY = { 20: 'armadio', 21: 'frigo', 22: 'dispensa', 23: 'cassetto', 24: 'bagno', 25: 'scaffale', 27: 'attrezzi', 28: 'bancale', 29: 'scrivania' };
export function containerInfo(o, kind) {
  const b = BUILDINGS[kind], ck = CKEY[o];
  if (b && ck && b.loot[ck]) return b.loot[ck];
  return [CONTAINER_LOOT[o], OBJ_NAME[o]];
}

// ---- strade: griglia urbana + provinciali ----
const rowRoad = ly => hash(ly, 77) < 0.5;
const colRoad = lx => hash(lx, 91) < 0.5;
const provRow = ly => hash(ly >> 0, 313) < 0.03;
const provCol = lx => hash(lx >> 0, 717) < 0.03;

const lotLandCache = new Map();
export function lotLand(lx, ly) {
  const k = lx * 100003 + ly;
  let v = lotLandCache.get(k);
  if (v === undefined) { v = landAt((lx + 0.5) * L * TILE, (ly + 0.5) * L * TILE); lotLandCache.set(k, v); }
  return v;
}
const lotElevCache = new Map();
// quota (m) e pendenza (m/m) al centro del lotto
export function lotElev(lx, ly) {
  const k = lx * 100003 + ly;
  let v = lotElevCache.get(k);
  if (v === undefined) { const x = (lx + 0.5) * L * TILE, y = (ly + 0.5) * L * TILE, [sx, sy] = slopeAt(x, y); v = { z: elevAt(x, y), s: Math.hypot(sx, sy) }; lotElevCache.set(k, v); if (lotElevCache.size > 200000) lotElevCache.clear(); }
  return v;
}
const isWet = c => c === 80 || c === 0;
function vnoise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, 52), b = hash(xi + 1, yi, 52), c = hash(xi, yi + 1, 52), d = hash(xi + 1, yi + 1, 52);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const urbanish = c => c === 50;
function roadTop(lx, ly) {
  const a = lotLand(lx, ly), b = lotLand(lx, ly - 1);
  if (isWet(a) || isWet(b)) return 0;
  if (provRow(ly)) return 2;
  if (rowRoad(ly) && (urbanish(a) || urbanish(b))) return 1;
  return 0;
}
function roadLeft(lx, ly) {
  const a = lotLand(lx, ly), b = lotLand(lx - 1, ly);
  if (isWet(a) || isWet(b)) return 0;
  if (provCol(lx)) return 2;
  if (colRoad(lx) && (urbanish(a) || urbanish(b))) return 1;
  return 0;
}

// frequenza dei tipi di edificio nei centri abitati
const URBAN_W = { casa: .30, villa: .11, condominio: .13, alimentari: .012, supermercato: .004, farmacia: .005, ferramenta: .005, bar: .014, capannone: .075,
  chiesa: .006, scuola: .005, distributore: .006, municipio: .0012, armeria: .0018, brico: .0025, sport: .003, ospedale: .0008, ambulatorio: .003, veterinario: .002,
  carabinieri: .0015, pompieri: .001, officina: .012, elettronica: .004, abbigliamento: .006, panetteria: .005, macelleria: .004, vivaio: .003, agrario: .0015,
  cantiere: .012, posta: .002, banca: .003, parcheggio: .08 };
const URBAN_CUM = (() => { let a = 0; return Object.entries(URBAN_W).map(([k, w]) => [a += w, k]); })();
// Tipo di edificio di un lotto (funzione pura: usata anche dalla mappa secondaria per i punti d'interesse)
// casa del giocatore: il lotto che contiene le coordinate GPS di casa
let HOME = null;
export const startTile = () => { const [x, y] = toKm(START_GPS.lon, START_GPS.lat); return [Math.floor(x / TILE), Math.floor(y / TILE)]; };
export const homeTile = () => { const [x, y] = toKm(HOME_GPS.lon, HOME_GPS.lat); return [Math.floor(x / TILE), Math.floor(y / TILE)]; };
export function homeLot() {
  if (HOME) return HOME;
  const rh = realHome(); if (rh) return (HOME = [Math.floor((rh.x0 + rh.x1) / 2 / L), Math.floor((rh.y0 + rh.y1) / 2 / L)]);
  const [tx, ty] = homeTile();
  return (HOME = [Math.floor(tx / L), Math.floor(ty / L)]);
}
export function lotKind(lx, ly) {
  const hl = homeLot();
  if (lx === hl[0] && ly === hl[1]) return 'casa_tua';
  const c = lotLand(lx, ly), h = hash(lx, ly, 5);
  if (c === 50) { for (const [p, k] of URBAN_CUM) if (h < p) return k; return 'giardino'; }
  if (c === 40 && h < 0.04) { const v = hash(lx, ly, 6); return v < 0.55 ? 'cascina' : v < 0.85 ? 'fienile' : v < 0.93 ? 'agrario' : 'vivaio'; }
  if (c === 0 || c === 80 || c === 90) return null;
  // montagna: baite, rifugi e bivacchi, sempre più rari salendo
  const e = h < 0.03 || h > 0.9998 ? lotElev(lx, ly) : null;
  if (e && e.z > 1250) {
    if (e.s > 0.9) return null; // pareti: niente si costruisce qui
    if (h < 0.00013 && e.z > 1500 && e.z < 2900) return 'rifugio_alpino';
    if (h > 0.99988 && e.z > 2000) return 'bivacco';
    if (h < 0.004 && e.z < 2100 && c !== 70) return 'baita';
    return null;
  }
  if ((c === 30 || c === 20) && h < 0.02) return 'casa';
  return null;
}

// ---------- generazione di un lotto ----------
const lots = new Map();
export function clearLots() { lots.clear(); HOME = null; initReal(); }
// un pezzo di mappa reale è appena arrivato: i lotti già generati lì dentro si rifanno coi dati veri
export function dropLots(x0, y0, x1, y1) { for (const [k, lot] of lots) { const X = lot.lx * L, Y = lot.ly * L; if (X + L > x0 && X < x1 && Y + L > y0 && Y < y1) lots.delete(k); } }
function initReal() { realInit({ O, G, L, BTYPES, blocks, homeXY: () => homeTile() }); }
export function getLot(lx, ly, mods) {
  const k = lx + ',' + ly;
  let lot = lots.get(k);
  if (!lot) {
    lot = genLot(lx, ly);
    // modifiche del giocatore
    for (let i = 0; i < L * L; i++) {
      const m = mods[(lx * L + i % L) + ',' + (ly * L + (i / L | 0))];
      if (m) { if (m[0] != null) lot.g[i] = m[0]; if (m[1] != null) lot.o[i] = m[1]; }
    }
    lots.set(k, lot);
    if (lots.size > 600) lots.delete(lots.keys().next().value);
  }
  return lot;
}

function genLot(lx, ly) {
  const g = new Uint8Array(L * L), o = new Uint8Array(L * L);
  const lot = { lx, ly, g, o, blds: [], cars: [], cls: lotLand(lx, ly), roads: null };
  const x0 = lx * L, y0 = ly * L;
  const R = rng(Math.floor(hash(lx, ly, 1) * 4294967295));
  const cls = lot.cls;
  const destr = lot.destr = destructionAt((lx + 0.5) * L * TILE, (ly + 0.5) * L * TILE);
  const set = (x, y, gv, ov) => { if (x < 0 || y < 0 || x >= L || y >= L) return; const i = y * L + x; if (gv != null) g[i] = gv; if (ov != null) o[i] = ov; };
  const at = (x, y) => o[y * L + x];

  // terreno base
  const base = { 0: G.SEA, 10: G.GRASS, 20: G.GRASS, 30: G.GRASS, 40: G.FIELD, 50: G.GRASS, 60: G.GRAVEL, 70: G.SNOW, 80: G.WATER, 90: G.MARSH, 100: G.GRASS }[cls] ?? G.GRASS;
  g.fill(base);
  // bordi morbidi verso l'acqua
  if (cls === 80 || cls === 0) {
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const nx = x < 8 ? lotLand(lx - 1, ly) : x > 21 ? lotLand(lx + 1, ly) : cls, ny = y < 8 ? lotLand(lx, ly - 1) : y > 21 ? lotLand(lx, ly + 1) : cls;
      if ((!isWet(nx) || !isWet(ny)) && hash(x0 + x, y0 + y, 3) < 0.35) g[y * L + x] = G.GRASS;
    }
    if (cls === 80) for (let i = 0; i < 6; i++) { const x = R() * L | 0, y = R() * L | 0; if (g[y * L + x] === G.GRASS) set(x, y, null, O.REED); }
  }

  // vegetazione e dettagli naturali
  const scorched = destr > 0.6;
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const r = hash(x0 + x, y0 + y, 9), i = y * L + x;
    if (g[i] === G.WATER || g[i] === G.SEA) continue;
    if (cls === 10) { if (r < 0.22) o[i] = scorched ? O.DEADTREE : O.TREE; else if (r < 0.3) o[i] = O.BUSH; else if (r < 0.31) o[i] = O.ROCK; }
    else if (cls === 20) { if (r < 0.04) o[i] = O.TREE; else if (r < 0.16) o[i] = O.BUSH; }
    else if (cls === 30 || cls === 100) { if (r < 0.015) o[i] = O.TREE; else if (r < 0.04) o[i] = O.BUSH; else if (r < 0.045) o[i] = O.ROCK; }
    else if (cls === 40) { if (r < 0.003) o[i] = O.TREE; }
    else if (cls === 60) { if (r < 0.06) o[i] = O.ROCK; }
    else if (cls === 70) { if (r < 0.02) o[i] = O.ROCK; }
    else if (cls === 90) { if (r < 0.15) o[i] = O.REED; else if (r < 0.3) g[i] = G.WATER; }
    if (scorched && g[i] === G.GRASS && r > 0.5) g[i] = G.ASH;
  }
  // montagna: neve di dicembre, ghiaioni, rocce affioranti, limite del bosco
  const ev = lotElev(lx, ly); lot.elev = ev.z; lot.slope = ev.s;
  lot.alpine = ev.z > 1300; lot.snowy = ev.z > snowLine - 300;
  if (ev.z > 250 || ev.s > 0.08) { // illuminazione del rilievo (da nord-ovest) su una griglia ogni 3 m, poi interpolata
    const N = L / 3 + 1, sh = lot.shade = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [gx, gy] = slopeAt((x0 + i * 3) * TILE, (y0 + j * 3) * TILE, 0.03); sh[j * N + i] = Math.max(-1, Math.min(1, (-gx - gy) * 1.1)); }
  }
  if (ev.z > 700) {
    const pSnow = Math.min(1, Math.max(0, (ev.z - (snowLine - 300)) / 500)) * (ev.s > 0.9 ? 0.45 : 1); // sulle pareti la neve non tiene
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const i = y * L + x, r = hash(x0 + x, y0 + y, 51), n = vnoise2((x0 + x) / 4.5, (y0 + y) / 4.5) * .8 + r * .2;
      if (g[i] === G.WATER || g[i] === G.SEA) { if (ev.z > snowLine + 400 && r < .9) g[i] = G.SNOW; continue; } // laghetti gelati
      if (ev.s > 0.55 && n < Math.min(.7, (ev.s - .45) * .9)) { g[i] = G.GRAVEL; if (r < (ev.s - .4) * .35 && !o[i]) o[i] = O.ROCK; }
      else if (n < pSnow) g[i] = G.SNOW;
      if (o[i] === O.TREE && ev.z > 2050) o[i] = r < .3 ? O.BUSH : 0; // sopra il bosco: solo mughi
      if (ev.z > 2300 && o[i] === O.BUSH && r < .7) o[i] = 0;
      if ((cls === 30 || cls === 100 || cls === 60) && ev.z > 1700 && !o[i] && r < .012 + ev.s * .02) o[i] = O.ROCK;
    }
  }
  // filari tra i campi
  if (cls === 40) {
    if (lotLand(lx, ly - 1) !== 40 || hash(lx, ly, 21) < 0.2) for (let x = 0; x < L; x++) if (hash(x0 + x, y0, 22) < 0.35) set(x, 0, G.GRASS, O.TREE);
  }

  // strade
  const rt = roadTop(lx, ly), rl = roadLeft(lx, ly);
  const rb = roadTop(lx, ly + 1), rr = roadLeft(lx + 1, ly);
  lot.roads = { rt, rl, rb, rr, dirt: cls === 40 };
  const road = (x, y, kind) => { set(x, y, kind === 3 ? G.WALK : (cls === 40 && kind === 1 ? G.DIRT : G.ROAD), 0); };
  if (rt) for (let y = 0; y < 5; y++) for (let x = 0; x < L; x++) road(x, y, 1);
  if (rl) for (let y = 0; y < L; y++) for (let x = 0; x < 5; x++) road(x, y, 1);
  // marciapiedi
  const urban = cls === 50;
  if (urban) {
    if (rt) for (let x = rl ? 5 : 0; x < L; x++) set(x, 5, G.WALK, 0);
    if (rl) for (let y = rt ? 5 : 0; y < L; y++) set(5, y, G.WALK, 0);
    if (rb) for (let x = rl ? 5 : 0; x < L; x++) set(x, L - 1, G.WALK, 0);
    if (rr) for (let y = rt ? 5 : 0; y < L; y++) set(L - 1, y, G.WALK, 0);
  }
  // auto abbandonate
  const carChance = urban ? 0.55 : 0.15;
  if (rt && R() < carChance) addCar(lot, 2 + (R() * (L - 8) | 0), R() < 0.5 ? 0 : 2, true, R);
  if (rl && R() < carChance * 0.7) addCar(lot, R() < 0.5 ? 0 : 2, 7 + (R() * (L - 12) | 0), false, R);

  // area utile del lotto
  const ax0 = rl ? (urban ? 6 : 5) : 0, ay0 = rt ? (urban ? 6 : 5) : 0;
  const ax1 = rr && urban ? L - 2 : L - 1, ay1 = rb && urban ? L - 2 : L - 1;
  const kind = lotKind(lx, ly);
  lot.kind = kind;
  if (kind) {
    if (urban || kind === 'casa_tua') for (let y = ay0; y <= ay1; y++) for (let x = ax0; x <= ax1; x++) { const i = y * L + x; if (o[i] !== O.CAR) { o[i] = 0; if (g[i] !== G.WALK && g[i] !== G.ROAD) g[i] = G.GRASS; } }
    buildKind(lot, kind, ax0, ay0, ax1, ay1, rt, rl, R, set, at);
  }

  // zona di partenza: edifici, strade e terreno reali
  if (realCovers(lx, ly)) {
    realFill(lot);
    const [sx, sy] = startTile(); // l'auto del protagonista, ferma sulla provinciale
    if (sx >= x0 - 4 && sx < x0 + L + 4 && sy >= y0 - 4 && sy < y0 + L + 4) {
      const horiz = roadDirAt(sx, sy), R2 = rng(7);
      for (let r = 0, done = false; r < 6 && !done; r++) for (let dy = -r; dy <= r && !done; dy++) for (let dx = -r; dx <= r && !done; dx++) {
        const cx = sx + dx - x0, cy = sy + dy - y0, w = horiz ? 4 : 2, h = horiz ? 2 : 4;
        if (cx < 0 || cy < 0 || cx + w > L || cy + h > L) continue;
        let ok = true; for (let j = 0; j < h && ok; j++) for (let i = 0; i < w && ok; i++) if (g[(cy + j) * L + cx + i] !== G.ROAD || o[(cy + j) * L + cx + i]) ok = false;
        if (ok) { addCar(lot, cx, cy, horiz, R2); const car = lot.cars[lot.cars.length - 1]; car.mine = true; car.ang = roadAngleAt(x0 + cx + w / 2, y0 + cy + h / 2); done = true; }
      }
    }
  }
  // danni dell'esplosione
  if (destr > 0.05) {
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const i = y * L + x, r = hash(x0 + x, y0 + y, 31);
      if ((o[i] === O.WALL || o[i] === O.WINDOW) && r < destr * 0.55) o[i] = O.RUBBLE;
      else if (o[i] === O.WINDOW && r < 0.3 + destr) o[i] = O.WINDOW; // vetri rotti (disegno)
      else if (o[i] === 0 && g[i] !== G.WATER && r < destr * 0.05) o[i] = O.RUBBLE;
      else if (o[i] === O.TREE && r < destr * 0.6) o[i] = O.DEADTREE;
      else if ((o[i] === O.DOOR || o[i] === O.DOOR_LOCKED) && r < destr * 0.8) o[i] = O.DOOR_BROKEN;
    }
  }
  return lot;
}

function addCar(lot, x, y, horiz, R, type) {
  const w = horiz ? 4 : 2, h = horiz ? 2 : 4;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const xx = x + i, yy = y + j; if (xx < 0 || yy < 0 || xx >= L || yy >= L || lot.o[yy * L + xx]) return; }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) lot.o[(y + j) * L + x + i] = O.CAR;
  const cols = ['#7b2d26', '#2f4b6e', '#c9c4b8', '#3c3c3c', '#56603f', '#8f7a3a', '#5b5f66'];
  const tc = { ambulanza: '#e9e6dc', carabinieri: '#1d2a44', pompieri: '#b3261e' }[type];
  lot.cars.push({ x, y, w, h, c: tc || cols[R() * cols.length | 0], type, burnt: lot.destr > 0.4 && R() < lot.destr });
}

function buildKind(lot, kind, ax0, ay0, ax1, ay1, rt, rl, R, set, at) {
  const g = lot.g, o = lot.o;
  const W = ax1 - ax0 + 1, H = ay1 - ay0 + 1;
  if (W < 8 || H < 8) return;
  const ri = (a, b) => a + (R() * (b - a + 1) | 0);
  const facing = rt ? 'top' : rl ? 'left' : (R() < 0.5 ? 'bottom' : 'right');

  if (kind === 'giardino') {
    for (let y = ay0; y <= ay1; y++) for (let x = ax0; x <= ax1; x++) { const r = R(); if (r < 0.07) set(x, y, null, O.TREE); else if (r < 0.1) set(x, y, null, O.BUSH); }
    for (let x = ax0 + 2; x < ax1 - 1; x++) set(x, ay0 + (H >> 1), G.GRAVEL, 0);
    return;
  }
  if (kind === 'parcheggio') {
    for (let y = ay0; y <= ay1; y++) for (let x = ax0; x <= ax1; x++) set(x, y, G.CONC, 0);
    for (let y = ay0 + 1; y + 4 <= ay1; y += 6) for (let x = ax0 + 1; x + 2 <= ax1; x += 3) if (R() < 0.45) addCar(lot, x, y, false, R);
    return;
  }

  // dimensioni dell'edificio
  const dims = {
    casa: [8, 12, 8, 11, 2], villa: [10, 14, 9, 12, 3], casa_tua: [10, 13, 9, 12, 3], condominio: [14, 20, 12, 18, 1], alimentari: [9, 13, 8, 11, 0],
    supermercato: [16, 22, 14, 20, 0], farmacia: [8, 11, 8, 10, 0], ferramenta: [10, 14, 9, 12, 0], bar: [8, 12, 8, 10, 0],
    capannone: [16, 23, 14, 21, 1], chiesa: [10, 13, 16, 21, 2], scuola: [16, 22, 12, 18, 1], distributore: [7, 9, 6, 8, 0], municipio: [12, 16, 11, 15, 1],
    cascina: [14, 20, 10, 14, 2], fienile: [12, 16, 8, 11, 2],
  }[kind] || BUILDINGS[kind]?.dims;
  if (!dims) return;
  const [wMin, wMax, hMin, hMax, margin] = dims;
  const bw = Math.min(W - margin * 2, ri(wMin, wMax)), bh = Math.min(H - margin * 2, ri(hMin, hMax));
  if (bw < 6 || bh < 6) return;
  let bx = ax0 + margin, by = ay0 + margin;
  if (facing === 'bottom') by = ay1 - margin - bh + 1;
  if (facing === 'right') bx = ax1 - margin - bw + 1;
  if (facing === 'top' || facing === 'bottom') bx = ax0 + margin + (R() * Math.max(1, W - margin * 2 - bw) | 0);
  else by = ay0 + margin + (R() * Math.max(1, H - margin * 2 - bh) | 0);
  if (kind === 'distributore') { bx = ax1 - bw - 1; by = ay1 - bh - 1; }
  const bx1 = bx + bw - 1, by1 = by + bh - 1;

  // pavimento e muri perimetrali
  const floor = { capannone: G.CONC, fienile: G.DIRT, supermercato: G.TILES, farmacia: G.TILES, alimentari: G.TILES, bar: G.TILES, ferramenta: G.CONC, distributore: G.TILES, chiesa: G.TILES, scuola: G.TILES, municipio: G.CONC }[kind] || (BUILDINGS[kind] ? G[BUILDINGS[kind].floor] : G.WOOD);
  const BD = BUILDINGS[kind];
  for (let y = by; y <= by1; y++) for (let x = bx; x <= bx1; x++) {
    const edge = x === bx || x === bx1 || y === by || y === by1;
    set(x, y, floor, edge ? O.WALL : 0);
  }
  const shop = ['alimentari', 'supermercato', 'farmacia', 'ferramenta', 'bar', 'distributore'].includes(kind) || BD?.layout === 'shop';
  // finestre
  for (let x = bx + 2; x < bx1 - 1; x += 3) { if (kind !== 'capannone' && kind !== 'fienile' && kind !== 'bivacco') { set(x, by, null, O.WINDOW); set(x, by1, null, O.WINDOW); } }
  for (let y = by + 2; y < by1 - 1; y += 3) { if (kind !== 'capannone' && kind !== 'fienile' && kind !== 'bivacco') { set(bx, y, null, O.WINDOW); set(bx1, y, null, O.WINDOW); } }
  if (shop) for (let x = bx + 1; x < bx1; x++) if (facing === 'top') set(x, by, null, O.WINDOW);
  // porta principale verso la strada
  const doorW = ['capannone', 'fienile', 'supermercato', 'chiesa'].includes(kind) || (BD && (BD.layout === 'garage' || BD.layout === 'site' || BD.dims[0] > 15)) ? (BD?.layout === 'garage' ? 3 : 2) : 1;
  let dx, dy;
  if (facing === 'top') { dx = bx + (bw >> 1); dy = by; } else if (facing === 'bottom') { dx = bx + (bw >> 1); dy = by1; }
  else if (facing === 'left') { dx = bx; dy = by + (bh >> 1); } else { dx = bx1; dy = by + (bh >> 1); }
  for (let k = 0; k < doorW; k++) (facing === 'top' || facing === 'bottom') ? set(dx + k, dy, null, O.DOOR) : set(dx, dy + k, null, O.DOOR);
  // vialetto
  if (facing === 'top') for (let y = ay0; y < by; y++) set(dx, y, G.GRAVEL, 0);
  if (facing === 'left') for (let x = ax0; x < bx; x++) set(x, dy, G.GRAVEL, 0);
  // porta sul retro
  if (!shop && kind !== 'chiesa' && kind !== 'bivacco') { if (facing === 'top' || facing === 'bottom') set(bx + 2, facing === 'top' ? by1 : by, null, O.DOOR); else set(facing === 'left' ? bx1 : bx, by + 2, null, O.DOOR); }

  const bld = { x0: lot.lx * L + bx, y0: lot.ly * L + by, x1: lot.lx * L + bx1, y1: lot.ly * L + by1, kind, ...BTYPES[kind], noRoof: BD?.layout === 'site',
    facing, door: [lot.lx * L + dx, lot.ly * L + dy, doorW], seed: hash(lot.lx, lot.ly, 41) };
  if (kind === 'distributore') bld.canopy = [lot.lx * L + ax0 + 2, lot.ly * L + ay0 + 2, lot.lx * L + ax0 + 11, lot.ly * L + ay0 + 6];
  // mezzi di servizio abbandonati davanti a ospedali e caserme
  const svc = { ospedale: 'ambulanza', ambulatorio: 'ambulanza', carabinieri: 'carabinieri', pompieri: 'pompieri' }[kind];
  if (svc && rt) addCar(lot, Math.min(L - 5, Math.max(6, bx + 1)), 2, true, R, svc);
  else if (svc && rl) addCar(lot, 2, Math.min(L - 5, Math.max(6, by + 1)), false, R, svc);
  lot.blds.push(bld);

  // interni
  const ix0 = bx + 1, iy0 = by + 1, ix1 = bx1 - 1, iy1 = by1 - 1;
  const put = (x, y, v) => { if (x >= ix0 && x <= ix1 && y >= iy0 && y <= iy1 && at(x, y) === 0) set(x, y, null, v); };
  const doorFree = (x, y) => { // non bloccare le porte
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(x + a, y + b) === O.DOOR) return false; return true;
  };
  const putWall = (x, y, v) => { if (x >= ix0 && x <= ix1 && y >= iy0 && y <= iy1 && at(x, y) === 0 && doorFree(x, y)) set(x, y, null, v); };

  let ripRoom = null;
  if (['casa', 'villa', 'casa_tua', 'condominio', 'cascina', 'municipio', 'scuola'].includes(kind) || BD?.layout === 'rooms') {
    // divisione in stanze (BSP)
    const rooms = [];
    const split = (x0, y0, x1, y1, d) => {
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      if (d > 3 || (w < 8 && h < 8) || (d > 1 && R() < 0.25)) { rooms.push([x0, y0, x1, y1]); return; }
      if (w >= h && w >= 8) {
        const sx = x0 + 3 + (R() * (w - 6) | 0);
        for (let y = y0; y <= y1; y++) set(sx, y, G.WOOD, O.WALL);
        set(sx, y0 + 1 + (R() * (h - 2) | 0), null, O.DOOR);
        split(x0, y0, sx - 1, y1, d + 1); split(sx + 1, y0, x1, y1, d + 1);
      } else if (h >= 8) {
        const sy = y0 + 3 + (R() * (h - 6) | 0);
        for (let x = x0; x <= x1; x++) set(x, sy, G.WOOD, O.WALL);
        set(x0 + 1 + (R() * (w - 2) | 0), sy, null, O.DOOR);
        split(x0, y0, x1, sy - 1, d + 1); split(x0, sy + 1, x1, y1, d + 1);
      } else rooms.push([x0, y0, x1, y1]);
    };
    split(ix0, iy0, ix1, iy1, 0);
    // ripristina le porte che un muro interno ha coperto
    rooms.sort((a, b) => (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1]));
    const types = BD?.rooms ? BD.rooms : kind === 'scuola' ? ['aula', 'aula', 'aula', 'ufficio', 'bagno', 'aula'] : kind === 'municipio' ? ['rifugio', 'ufficio', 'ufficio', 'bagno', 'ufficio'] :
      ['soggiorno', 'cucina', 'camera', 'bagno', 'camera', 'ripostiglio', 'camera'];
    rooms.forEach((rm, i) => furnish(rm, types[i % types.length]));
    if (kind === 'casa_tua' && rooms.length > 1) { // il ripostiglio al piano terra: la stanza più piccola, chiusa a chiave, con gli attrezzi
      const extDoorOn = rm => { for (let y = rm[1] - 1; y <= rm[3] + 1; y++) for (let x = rm[0] - 1; x <= rm[2] + 1; x++) if ((x === bx || x === bx1 || y === by || y === by1) && at(x, y) === O.DOOR) return true; return false; };
      const rip = [...rooms].reverse().find(rm => !extDoorOn(rm)) || rooms[rooms.length - 1]; ripRoom = rip;
      for (let i = 0; i < L * L; i++) if (o[i] === O.ATTREZZI) o[i] = 0;
      let placed = 0;
      for (let y = rip[1]; y <= rip[3] && placed < 2; y++) for (let x = rip[0]; x <= rip[2] && placed < 2; x++) {
        const nearWall = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(x + a, y + b) === O.WALL);
        if (at(x, y) === 0 && nearWall && doorFree(x, y)) { set(x, y, null, placed ? O.SCAFFALE : O.ATTREZZI); placed++; }
      }
      bld.ripostiglio = [lot.lx * L + rip[0], lot.ly * L + rip[1], lot.lx * L + rip[2], lot.ly * L + rip[3]];
    }
    if (kind === 'casa_tua') for (const need of [O.ARMADIO, O.ATTREZZI, O.DISPENSA, O.BAGNO, O.CASSETTO]) {
      let found = false; for (let i = 0; i < L * L; i++) if (o[i] === need) found = true;
      for (let y = iy0; y <= iy1 && !found; y++) for (let x = ix0; x <= ix1 && !found; x++) {
        const nearWall = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(x + a, y + b) === O.WALL);
        if (at(x, y) === 0 && nearWall && doorFree(x, y)) { set(x, y, null, need); found = true; }
      }
    }
  } else {
    // ambiente unico
    furnishOpen(kind);
  }
  // porte non bloccate: libera la casella interna davanti alla porta
  for (let y = by; y <= by1; y++) for (let x = bx; x <= bx1; x++) if (at(x, y) === O.DOOR) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const xx = x + a, yy = y + b; if (xx > bx && xx < bx1 && yy > by && yy < by1 && at(xx, yy) !== O.WALL && at(xx, yy) !== O.DOOR) set(xx, yy, null, 0);
  }
  // porte: chiuse, aperte o a chiave. Gli edifici che custodiscono gli oggetti migliori sono chiusi più spesso
  const LOCK_P = { armeria: .95, banca: .95, carabinieri: .9, municipio: .9, farmacia: .85, elettronica: .75, ambulatorio: .7, veterinario: .7, sport: .7, ferramenta: .7, posta: .7,
    ospedale: .6, brico: .6, officina: .6, agrario: .6, alimentari: .6, scuola: .6, villa: .55, capannone: .55, abbigliamento: .55, supermercato: .5, pompieri: .5, panetteria: .5,
    macelleria: .5, bar: .5, condominio: .5, casa: .45, distributore: .4, vivaio: .4, cascina: .35, chiesa: .3, fienile: .15, cantiere: 0, casa_tua: 0 };
  const VALUABLE = new Set([O.RIFUGIO, O.FARMACIA, O.ATTREZZI, O.SACRESTIA]);
  const pLock = LOCK_P[kind] ?? 0.45;
  const extLocked = R() < pLock;
  bld.locked = extLocked;
  for (let y = by; y <= by1; y++) for (let x = bx; x <= bx1; x++) {
    if (at(x, y) !== O.DOOR) continue;
    const ext = x === bx || x === bx1 || y === by || y === by1;
    if (ripRoom && x >= ripRoom[0] - 1 && x <= ripRoom[2] + 1 && y >= ripRoom[1] - 1 && y <= ripRoom[3] + 1) { set(x, y, null, O.DOOR_LOCKED); bld.innerLocked = true; continue; }
    if (ext) { if (extLocked) set(x, y, null, O.DOOR_LOCKED); continue; }
    if (kind === 'casa_tua') { set(x, y, null, O.DOOR_OPEN); continue; }
    let val = false;
    for (let dy = -4; dy <= 4 && !val; dy++) for (let dx = -4; dx <= 4 && !val; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= L || yy >= L) continue; const v = at(xx, yy); if (VALUABLE.has(v) || (v === O.ARMADIO && ['carabinieri', 'banca', 'ospedale', 'armeria'].includes(kind))) val = true; }
    const r = R();
    if (r < (val ? 0.7 : 0.08)) { set(x, y, null, O.DOOR_LOCKED); bld.innerLocked = true; }
    else if (r < (val ? 0.9 : 0.45)) {} // chiusa
    else set(x, y, null, O.DOOR_OPEN);
  }
  if (kind === 'casa_tua') { // tutto raggiungibile senza chiavi tranne il ripostiglio; la chiave nella prima stanza
    const ks = fixHome({ O, w: L, h: L, at, put: (x, y, v) => set(x, y, null, v), isIn: (x, y) => x > bx && x < bx1 && y > by && y < by1, door: [dx, dy], rip: ripRoom, blocks });
    if (ks) bld.keySpot = [lot.lx * L + ks[0], lot.ly * L + ks[1]];
  }
  // giardino / recinzione per le case
  if (['casa', 'villa', 'casa_tua'].includes(kind) && lot.cls === 50) {
    for (let x = ax0; x <= ax1; x++) { if (at(x, ay1) === 0) set(x, ay1, null, O.HEDGE); }
    for (let y = ay0; y <= ay1; y++) { if (at(ax1, y) === 0) set(ax1, y, null, O.HEDGE); }
    for (let k = 0; k < 4; k++) { const x = ri(ax0, ax1 - 1), y = ri(ay0, ay1 - 1); if (at(x, y) === 0 && (x < bx - 1 || x > bx1 + 1 || y < by - 1 || y > by1 + 1)) set(x, y, null, R() < 0.6 ? O.TREE : O.BUSH); }
  }
  if (kind === 'distributore') {
    for (let k = 0; k < 2; k++) set(ax0 + 4 + k * 5, ay0 + 4, G.CONC, O.PUMP);
    for (let y = ay0; y < by - 1; y++) for (let x = ax0; x <= ax1; x++) if (at(x, y) === 0) set(x, y, G.CONC, null);
  }
  if (kind === 'cascina' || kind === 'fienile') {
    for (let k = 0; k < 6; k++) { const x = ri(ax0, ax1), y = ri(ay0, ay1); if (at(x, y) === 0 && (x < bx - 1 || x > bx1 + 1 || y < by - 1 || y > by1 + 1)) set(x, y, G.DIRT, O.HAY); }
  }

  function furnish([x0, y0, x1, y1], t) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const floorT = t === 'cucina' || t === 'bagno' ? G.TILES : t === 'rifugio' ? G.CONC : t === 'soggiorno' && R() < 0.4 ? G.CARPET : null;
    if (floorT) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (at(x, y) === 0) set(x, y, floorT, null);
    const wallSpots = [];
    for (let x = x0; x <= x1; x++) { wallSpots.push([x, y0]); wallSpots.push([x, y1]); }
    for (let y = y0 + 1; y < y1; y++) { wallSpots.push([x0, y]); wallSpots.push([x1, y]); }
    const place = (v, n = 1) => { for (let k = 0; k < n * 6 && n > 0; k++) { const [x, y] = wallSpots[R() * wallSpots.length | 0]; if (at(x, y) === 0 && doorFree(x, y)) { put(x, y, v); n--; } } };
    if (t === 'cucina') { place(O.FRIGO); place(O.DISPENSA, 2); place(O.STOVE); place(O.CASSETTO); if (w > 3 && h > 3) put(x0 + (w >> 1), y0 + (h >> 1), O.TABLE); }
    else if (t === 'camera') { place(O.BED); place(O.ARMADIO); place(O.CASSETTO); }
    else if (t === 'bagno') { place(O.BAGNO); place(O.WC); }
    else if (t === 'soggiorno') { place(O.SOFA, 2); place(O.CASSETTO); place(O.ARMADIO); if (w > 3 && h > 3) put(x0 + (w >> 1), y0 + (h >> 1), O.TABLE); }
    else if (t === 'ripostiglio') { place(O.ATTREZZI); place(O.ARMADIO); place(O.DISPENSA); }
    else if (t === 'aula') { for (let y = y0 + 1; y < y1; y += 2) for (let x = x0 + 1; x < x1; x += 2) put(x, y, O.TABLE); place(O.SCRIVANIA); place(O.CASSETTO); }
    else if (t === 'ufficio') { place(O.SCRIVANIA, 2); place(O.CASSETTO); place(O.ARMADIO); }
    else if (t === 'rifugio') { place(O.RIFUGIO, 3); place(O.BED, 2); place(O.BAGNO); }
    else if (t === 'corsia' || t === 'camerata') { for (let x = x0; x <= x1; x += 2) put(x, y0, O.BED); place(O.ARMADIO); place(O.CASSETTO); }
    else if (t === 'ambulatorio') { place(O.BED); place(O.ARMADIO, 2); place(O.CASSETTO); }
    else if (t === 'magazzino') { place(O.SCAFFALE, Math.max(3, w + h - 2)); place(O.ARMADIO); }
    else if (t === 'armeria') { place(O.ARMADIO, 3 + (R() * 2 | 0)); place(O.CASSETTO); }
    else if (t === 'sportello') { for (let x = x0 + 1; x < x1; x++) putWall(x, y0 + 1, O.COUNTER); place(O.SCRIVANIA, 2); place(O.SCAFFALE, 2); }
    else if (t === 'refettorio') { for (let y = y0 + 1; y < y1; y += 3) for (let x = x0 + 1; x < x1 - 1; x++) put(x, y, O.TABLE); place(O.STOVE); place(O.DISPENSA, 2); place(O.CASSETTO); place(O.STRUCT + STRUCT_IDS.indexOf('stufa')); }
    else if (t === 'bivacco') { for (let x = x0; x <= x1; x++) putWall(x, y0, O.BED); place(O.ARMADIO); place(O.CASSETTO); }
    else if (t === 'baita') { place(O.STRUCT + STRUCT_IDS.indexOf('stufa')); place(O.BED); place(O.ARMADIO); place(O.DISPENSA); put(x0 + (w >> 1), y0 + (h >> 1), O.TABLE); }
    else if (t === 'caveau') { for (let y = y0; y <= y1; y++) { putWall(x0, y, O.ARMADIO); putWall(x1, y, O.ARMADIO); } }
  }

  function furnishOpen(kind) {
    if (BD && BD.layout !== 'rooms') return furnishSpecial();
    if (kind === 'supermercato' || kind === 'alimentari') {
      for (let x = ix0 + 2; x < ix1 - 1; x += 3) for (let y = iy0 + 3; y < iy1 - 1; y++) putWall(x, y, O.SCAFFALE);
      for (let x = ix0; x <= ix1; x++) putWall(x, iy1, R() < 0.5 ? O.FRIGO : O.SCAFFALE);
      putWall(ix0 + 1, iy0 + 1, O.COUNTER); putWall(ix0 + 2, iy0 + 1, O.COUNTER); putWall(ix1, iy0 + 1, O.CASSETTO);
    } else if (kind === 'farmacia') {
      for (let x = ix0; x <= ix1; x++) { putWall(x, iy1, O.FARMACIA); }
      for (let y = iy0 + 2; y < iy1; y++) { putWall(ix0, y, O.FARMACIA); putWall(ix1, y, O.FARMACIA); }
      for (let x = ix0 + 2; x < ix1 - 1; x++) putWall(x, iy0 + 2, O.COUNTER); put(ix0 + 2, iy0 + 3, O.CASSETTO);
    } else if (kind === 'ferramenta') {
      for (let x = ix0 + 1; x < ix1; x += 3) for (let y = iy0 + 2; y < iy1; y++) putWall(x, y, O.ATTREZZI);
      for (let x = ix0; x <= ix1; x++) putWall(x, iy1, O.BANCALE);
    } else if (kind === 'bar') {
      for (let x = ix0 + 1; x < ix1 - 1; x++) putWall(x, iy1 - 1, O.COUNTER);
      putWall(ix0, iy1, O.FRIGO); putWall(ix1, iy1, O.DISPENSA); putWall(ix0 + 2, iy1, O.FRIGO);
      for (let k = 0; k < 4; k++) put(ix0 + 1 + (R() * (ix1 - ix0 - 1) | 0), iy0 + 1 + (R() * (iy1 - iy0 - 4) | 0), O.TABLE);
    } else if (kind === 'capannone' || kind === 'fienile') {
      for (let k = 0; k < (kind === 'fienile' ? 10 : 14); k++) putWall(ri(ix0, ix1), ri(iy0, iy1), kind === 'fienile' ? (R() < 0.6 ? O.HAY : O.BANCALE) : (R() < 0.6 ? O.BANCALE : O.ATTREZZI));
      for (let x = ix0; x <= ix1; x += 2) putWall(x, iy1, O.ATTREZZI);
      if (kind === 'capannone' && R() < 0.5) addCarInside();
    } else if (kind === 'chiesa') {
      for (let y = iy0 + 4; y < iy1 - 1; y += 2) for (let x = ix0 + 1; x <= ix1 - 1; x++) if (Math.abs(x - (ix0 + ix1) / 2) > 1) put(x, y, O.PEW);
      put((ix0 + ix1) >> 1, iy0 + 1, O.ALTAR);
      put(ix1, iy0, O.SACRESTIA); put(ix0, iy0, O.SACRESTIA);
    } else if (kind === 'distributore') {
      putWall(ix0, iy1, O.SCAFFALE); putWall(ix1, iy1, O.FRIGO); putWall(ix0 + 1, iy0 + 1, O.COUNTER); putWall(ix1, iy0 + 1, O.ATTREZZI);
    }
  }
  function addCarInside() {
    const x = ix0 + 2 + (R() * Math.max(1, ix1 - ix0 - 6) | 0), y = iy0 + 2 + (R() * Math.max(1, iy1 - iy0 - 6) | 0);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) if (at(x + i, y + j) !== 0) return;
    addCar(lot, x, y, false, R);
  }
  // negozi e strutture speciali: disposizione variabile, contenitori in base al bottino dell'edificio
  function furnishSpecial() {
    const lk = BD.loot, has = k => !!lk[k];
    const shelf = has('scaffale') ? O.SCAFFALE : has('bancale') ? O.BANCALE : O.ATTREZZI;
    const wallObj = has('armadio') ? O.ARMADIO : has('attrezzi') ? O.ATTREZZI : has('bancale') ? O.BANCALE : shelf;
    if (BD.layout === 'shop') {
      const vertical = R() < 0.5, gap = 2 + (R() < 0.3 ? 1 : 0);
      if (vertical) { for (let x = ix0 + 2; x < ix1 - 1; x += gap + 1) for (let y = iy0 + 3; y < iy1 - 1; y++) if (R() > 0.08) putWall(x, y, shelf); }
      else { for (let y = iy0 + 3; y < iy1 - 1; y += gap + 1) for (let x = ix0 + 2; x < ix1 - 1; x++) if (R() > 0.08) putWall(x, y, shelf); }
      for (let x = ix0; x <= ix1; x++) if (R() < 0.7) putWall(x, iy1, R() < 0.5 ? wallObj : shelf);
      for (let y = iy0 + 2; y < iy1; y++) if (R() < 0.5) { putWall(ix0, y, wallObj); }
      if (has('bancale') && shelf !== O.BANCALE) for (let y = iy0 + 2; y < iy1; y++) putWall(ix1, y, O.BANCALE);
      if (has('dispensa')) putWall(ix1, iy1, O.DISPENSA);
      if (has('frigo')) { putWall(ix1, iy1 - 1, O.FRIGO); putWall(ix1, iy1 - 2, O.FRIGO); }
      for (let x = ix0 + 1; x < ix0 + 4; x++) putWall(x, iy0 + 1, O.COUNTER);
      put(ix0 + 1, iy0, O.CASSETTO);
    } else if (BD.layout === 'garage') {
      for (let x = ix0; x <= ix1; x += 1 + (R() * 2 | 0)) putWall(x, iy1, R() < 0.5 ? O.ATTREZZI : wallObj);
      for (let y = iy0 + 1; y < iy1; y += 2) putWall(ix1, y, has('bancale') ? O.BANCALE : O.ATTREZZI);
      for (let k = 0; k < 3; k++) putWall(ix0, iy0 + 2 + (R() * (iy1 - iy0 - 3) | 0), wallObj);
      if (R() < 0.8) addCarInside(); if (R() < 0.4) addCarInside();
    } else if (BD.layout === 'site') {
      // cantiere: solo pilastri, niente tetto, materiali sparsi
      for (let y = by + 1; y < by1; y++) for (let x = bx + 1; x < bx1; x++) if ((x - bx) % 4 && (y - by) % 4) set(x, y, null, 0);
      for (let y = by; y <= by1; y++) for (let x = bx; x <= bx1; x++) {
        const edge = x === bx || x === bx1 || y === by || y === by1;
        if (edge && ((x - bx) % 4 || (y - by) % 4) && R() < 0.75) set(x, y, null, 0);
      }
      for (let k = 0; k < 10; k++) put(ri(ix0, ix1), ri(iy0, iy1), R() < 0.6 ? O.BANCALE : O.RUBBLE);
      put(ix0, iy0, O.ATTREZZI); put(ix0 + 1, iy0, O.ATTREZZI);
    }
  }
}

// --- container key & lookup ---
export const tkey = (tx, ty) => tx + ',' + ty;

// edificio che contiene una casella (o null)
export function buildingAt(tx, ty, mods) {
  const lot = getLot(Math.floor(tx / L), Math.floor(ty / L), mods);
  for (const b of lot.blds) if (tx >= b.x0 && tx <= b.x1 && ty >= b.y0 && ty <= b.y1 && (!b.inside || b.inside(tx, ty))) return b;
  return null;
}

export function tileAt(tx, ty, mods) {
  const lx = Math.floor(tx / L), ly = Math.floor(ty / L);
  const lot = getLot(lx, ly, mods);
  const i = (ty - ly * L) * L + (tx - lx * L);
  return { g: lot.g[i], o: lot.o[i], lot };
}
export function carAt(tx, ty, mods) {
  const lx = Math.floor(tx / L), ly = Math.floor(ty / L), lot = getLot(lx, ly, mods);
  const x = tx - lx * L, y = ty - ly * L;
  for (const c of lot.cars) if (x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h) return { ...c, key: tkey(lx * L + c.x, ly * L + c.y) };
  return null;
}

// Punti d'interesse in un'area (per la mappa secondaria)
export function poiInArea(cx, cy, radiusKm, inside) {
  const out = {};
  const r = radiusKm / (L * TILE);
  const lcx = cx / (L * TILE), lcy = cy / (L * TILE);
  for (let ly = Math.floor(lcy - r); ly <= Math.ceil(lcy + r); ly++) for (let lx = Math.floor(lcx - r); lx <= Math.ceil(lcx + r); lx++) {
    const x = (lx + 0.5) * L * TILE, y = (ly + 0.5) * L * TILE;
    if (!inside(x, y)) continue;
    const k = lotKind(lx, ly);
    if (k && k !== 'casa' && k !== 'villa' && k !== 'condominio' && k !== 'giardino' && k !== 'parcheggio') out[k] = (out[k] || 0) + 1;
  }
  return out;
}
export const placeName = (x, y) => nearestTown(x, y, 3) || null;
