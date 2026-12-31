// Gli interni degli edifici: ambienti a sé, scelti fra le piante di piante.js secondo il tipo e la grandezza dell'edificio.
// Da fuori un edificio è pieno: si entra dalla porta e si esce dalla porta.
// Per il gioco l'interno è una zona di caselle come le altre, ma lontana da tutto: le sue coordinate sono quelle
// dell'edificio più un multiplo di PL. Così ogni casella ha una chiave unica nei salvataggi e da una casella
// interna si torna sempre al punto della mappa in cui si trova l'edificio (geo).
import { PIANTE } from './piante.js';
import { hash } from './world.js';

const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export const PL = 1048576;
export const isPocket = x => x > PL / 2;
export const geo = v => v - PL * Math.round(v / PL);
const MOD = 64, mod = v => ((v % MOD) + MOD) % MOD;
// l'angolo dell'interno, a partire dall'angolo dell'edificio. dup: edifici con lo stesso angolo (raro) stanno su piani diversi
export const pocketX = (x, dup = 0) => x + PL * (1 + mod(x) + MOD * dup);
export const pocketY = y => y + PL * (1 + mod(y));
// l'angolo dell'edificio a cui può appartenere una casella interna: [x, y, dup]
export function pocketCorner(tx, ty) {
  const kx = Math.round(tx / PL) - 1, ky = Math.round(ty / PL) - 1, mx = mod(kx), dup = Math.floor(kx / MOD), my = mod(ky);
  const gx = geo(tx), gy = geo(ty); // l'interno è più piccolo di MOD: l'angolo è l'ultimo punto possibile prima della casella
  return [gx - mod(gx - mx), gy - mod(gy - my), dup];
}

const LETTERE = { A: 'ARMADIO', F: 'FRIGO', D: 'DISPENSA', C: 'CASSETTO', B: 'BAGNO', S: 'SCAFFALE', P: 'FARMACIA', T: 'ATTREZZI', K: 'BANCALE', R: 'SCRIVANIA', Z: 'SACRESTIA', Y: 'RIFUGIO',
  L: 'BED', t: 'TABLE', s: 'SEDIA', g: 'SGABELLO', d: 'SOFA', p: 'PEW', b: 'COUNTER', r: 'CASSA', a: 'ALTAR', c: 'STOVE', l: 'LAVELLO', w: 'WC', v: 'DOCCIA', u: 'LAVATRICE', q: 'TV', j: 'LIBRERIA',
  y: 'PIANTA', m: 'CAFFE', N: 'FORNO', n: 'LAVAGNA', k: 'CARRELLO', o: 'TROUGH', h: 'HAY', f: 'FENCE', X: 'CAR', x: 'CAR', W: 'WINDOW', E: 'USCITA', Q: 'QUADRO', G: 'MOTORE', '#': 'WALL', '~': 'WALL' };
const CASE = new Set(['casa', 'villa', 'casa_tua', 'cascina', 'baita', 'rifugio_alpino', 'bivacco', 'barcone', 'isola', 'faro']), PIETRA = new Set(['castello']);
const PAV_STANZA = { cucina: 'TILES', bagno: 'TILES', cantina: 'CONC', ripostiglio: 'CONC', magazzino: 'CONC', archivio: 'CONC', garage: 'CONC', rimessa: 'CONC', officina: 'CONC', fienile: 'DIRT', scuderia: 'DIRT',
  serra: 'DIRT', veranda: 'TILES', rifugio: 'CONC', caveau: 'CONC', blindata: 'CONC', armeria: 'CONC', camera: 'WOOD', ufficio: 'WOOD', studio: 'WOOD', selleria: 'WOOD', sacrestia: 'WOOD', cella: 'CONC', ricovero: 'CONC',
  trono: 'TILES', cappella: 'TILES', galleria: 'TILES', laboratorio: 'TILES', tesoro: 'TILES', biblioteca: 'WOOD', salone: 'WOOD', torre: 'CONC', sotterraneo: 'CONC', cripta: 'CONC', cortile: 'GRAVEL' };

const cache = new Map(); // pianta -> righe di testo
const righe = p => { let r = cache.get(p); if (!r) cache.set(p, r = p.m.trim().split('\n')); return r; };
export const areaOf = b => b.area ?? (b.x1 - b.x0 + 1) * (b.y1 - b.y0 + 1);
export function pickPlan(kind, area, x, y) {
  const all = PIANTE[kind] || PIANTE.casa, ok = all.filter(p => !p.a || (area >= p.a[0] && area < p.a[1]));
  const L = ok.length ? ok : all;
  const p = L[Math.floor(hash(x, y, 881) * L.length)]; return { p, flip: !p.fisso && hash(x, y, 882) < .5 }; // fisso: mai allo specchio
}

// chi ha un camino o una stufa a legna: dipende dalla quota (z, in metri). In pianura quasi nessuno, in collina una casa
// su tre o quattro (di più salendo, e nelle cascine), dai 600 m in su tutte. Casa tua solo se è in montagna.
export const MONTAGNA = 600, COLLINA = 250;
const IN_QUOTA = new Set(['baita', 'rifugio_alpino', 'bivacco']);
export function focolare(b, z) {
  const kind = b.kind, monte = z >= MONTAGNA || IN_QUOTA.has(kind);
  if (!['casa', 'villa', 'casa_tua', 'cascina'].includes(kind) && !IN_QUOTA.has(kind)) return {};
  const p = monte ? 1 : kind === 'casa_tua' ? 0 : (z < COLLINA ? .06 : .22 + .4 * (z - COLLINA) / (MONTAGNA - COLLINA)) + (kind === 'cascina' ? .25 : 0);
  if (hash(b.x0, b.y0, 891) >= p) return {};
  const h = hash(b.x0, b.y0, 892);
  if (kind === 'bivacco') return { stufa: true };
  if (kind === 'rifugio_alpino') return { stufa: true, camino: h < .5 };
  return { camino: h < .45 || h >= .82, stufa: h >= .45 };
}

// costruisce l'interno di un edificio. z: la quota. b: il record dell'edificio visto da fuori. K: costanti di local.js (O, G, e le caselle CAMINO e STUFA)
// stalla: dentro ha i box dei cavalli, qualunque cosa sembri il tipo dell'edificio
export function makeInterior(b, K, dup = 0, z = 0, stalla = false) {
  const { O, G } = K, foc = focolare(b, z), kind = b.kind, { p, flip } = pickPlan(stalla ? 'stalla' : kind, areaOf(b), b.x0, b.y0), R = righe(p), w = R[0].length, h = R.length;
  const X0 = pocketX(b.x0, dup), Y0 = pocketY(b.y0);
  const ch = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? '#' : R[y][flip ? w - 1 - x : x];
  const g = new Uint8Array(w * h), o = new Uint8Array(w * h), cars = [], lots = { armadio: [], scaffale: [], cassetto: [], bancale: [] };
  // le stanze: tutto quello che si raggiunge senza passare da muri, porte e varchi
  const room = new Int16Array(w * h).fill(-1), rooms = [], CHIUDE = p.s ? '#WE+_/~' : '#WE+*_';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (room[y * w + x] >= 0 || CHIUDE.includes(ch(x, y))) continue;
    const q = [[x, y]], rm = { t: 'stanza', x0: x, y0: y, x1: x, y1: y }, id = rooms.push(rm) - 1; room[y * w + x] = id;
    for (let i = 0; i < q.length; i++) { const [cx, cy] = q[i], d = ch(cx, cy);
      if (p.r?.[d]) rm.t = p.r[d];
      rm.x0 = Math.min(rm.x0, cx); rm.x1 = Math.max(rm.x1, cx); rm.y1 = Math.max(rm.y1, cy);
      for (const [a, c] of N4) { const nx = cx + a, ny = cy + c; if (room[ny * w + nx] < 0 && !CHIUDE.includes(ch(nx, ny))) { room[ny * w + nx] = id; q.push([nx, ny]); } } }
  }
  const base = stalla ? G.DIRT : G[PAV_STANZA[kind]] || (CASE.has(kind) ? G.WOOD : PIETRA.has(kind) ? G.CONC : { capannone: G.CONC, box: G.CONC, fienile: G.DIRT, maneggio: G.DIRT, hangar: G.CONC, officina: G.CONC, pompieri: G.CONC, agrario: G.CONC, centro: G.CONC, bunker: G.CONC, brico: G.CONC, ferramenta: G.CONC, vivaio: G.DIRT }[kind] || G.TILES);
  for (const rm of rooms) rm.g = rm.t === 'soggiorno' && hash(b.x0, b.y0, 883) < .3 ? G.CARPET : G[PAV_STANZA[rm.t]] || base;
  let start = null, locked = false;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = ch(x, y), i = y * w + x; let r = room[i];
    if (r < 0) for (const [a, d] of N4) { const nx = x + a, ny = y + d; if (nx >= 0 && ny >= 0 && nx < w && ny < h && room[ny * w + nx] >= 0) { r = room[ny * w + nx]; break; } } // sotto porte e muri: il pavimento della stanza accanto
    g[i] = r >= 0 ? rooms[r].g : base;
    if (p.s?.[c]) o[i] = K.S(p.s[c]); // gli arredi del castello
    else if (LETTERE[c]) o[i] = O[LETTERE[c]];
    else if (c === '+') o[i] = kind === 'casa_tua' || hash(b.x0 + x, b.y0 + y, 884) < .55 ? O.DOOR_OPEN : O.DOOR;
    else if (c === 'J' && foc.camino) o[i] = K.CAMINO;
    else if (c === 'H' && foc.stufa) o[i] = K.STUFA;
    else if (c === '*') { o[i] = O.DOOR_LOCKED; locked = true; }
    if (c === 'E' && !start) start = [x, y - 1];
    if (c === 'X') cars.push([flip ? x - 1 : x, y]);
    const t = c === 'A' ? 'armadio' : c === 'S' ? 'scaffale' : c === 'C' ? 'cassetto' : c === 'K' ? 'bancale' : null; if (t) lots[t].push((X0 + x) + ',' + (Y0 + y));
  }
  for (const rm of rooms) { rm.x0 += X0; rm.x1 += X0; rm.y0 += Y0; rm.y1 += Y0; }
  const inn = Object.assign({}, b, {
    x0: X0, y0: Y0, x1: X0 + w - 1, y1: Y0 + h - 1, w, h, g, o, out: b, pocket: true, stalla, n: stalla ? 'Stalla' : b.n, rooms, cars, innerLocked: locked, noRoof: false, real: false, canopy: null,
    poly: [[X0, Y0], [X0 + w, Y0], [X0 + w, Y0 + h], [X0, Y0 + h]], inside: (tx, ty) => tx >= X0 && ty >= Y0 && tx < X0 + w && ty < Y0 + h,
    door: [X0 + start[0], Y0 + start[1] + 1, 1], start: [X0 + start[0], Y0 + start[1]], stock: null, keySpot: null, ripostiglio: null, geo: null, outG: null, perimT: null,
  });
  if (['armeria', 'centro', 'hangar'].includes(kind)) inn.stock = lots;
  if (kind === 'casa_tua') {
    const rip = rooms.find(r => r.t === 'ripostiglio'); if (rip) inn.ripostiglio = [rip.x0, rip.y0, rip.x1, rip.y1];
    // la chiave: nella cassettiera della stanza d'ingresso, la prima che vedi entrando
    const near = lots.cassetto.map(k => k.split(',').map(Number)).sort((a, c) => Math.hypot(a[0] - inn.start[0], a[1] - inn.start[1]) - Math.hypot(c[0] - inn.start[0], c[1] - inn.start[1]))[0];
    if (near) inn.keySpot = near;
  }
  return inn;
}
