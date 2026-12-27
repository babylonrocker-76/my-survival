// Il centro di accoglienza della protezione civile: un lotto di 30 x 30 m con il capannone, il piazzale, le tende militari
// e i mezzi dell'esercito abbandonati. Il posto lo sceglie il gioco (game.js, centroSite); qui c'è com'è fatto.
// La pianta del capannone è in piante.js ('centro'), gli oggetti e dove si trovano sono in data.js (CENTRO_STOCK e LOOT.centro_*).
import { hash } from './world.js';
import { drawBunker } from './bunker.js';

const BX0 = 4, BY0 = 2, BX1 = 25, BY1 = 11, DX = 14; // il capannone nel lotto, porta larga due caselle verso il piazzale
// tende: [x, y, larghezza, altezza, croce rossa]
const TENDE = [[2, 15, 6, 4, 1], [2, 21, 6, 4, 0], [22, 15, 6, 4, 0]];
const CASSE = [[9, 16], [9, 17], [9, 22], [9, 23], [20, 16], [20, 17], [12, 26], [19, 26]]; // casse militari all'aperto
const MEZZI = [[21, 21, 7, 3], [10, 19, 3, 6]]; // camion militari
const SACCHI = [[10, 28], [11, 28], [12, 28], [17, 28], [18, 28], [19, 28], [11, 14], [12, 14], [17, 14], [18, 14]];

export function fillCentro(lot, K) {
  const { O, G, L, BTYPES } = K, g = lot.g, o = lot.o, X0 = lot.lx * L, Y0 = lot.ly * L, at = (x, y) => y * L + x;
  lot.kind = 'centro'; lot.cars = []; lot.tents = []; lot.roads = null; lot.over = null; lot.polyB = null; lot.solid = new Uint8Array(L * L);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const i = at(x, y), edge = !x || !y || x === L - 1 || y === L - 1, h = hash(X0 + x, Y0 + y, 611);
    g[i] = edge ? G.GRASS : y > BY1 && h < .985 ? G.CONC : G.GRAVEL; o[i] = 0;
    if (edge && !(y === L - 1 && x > 11 && x < 18) && h > .14) o[i] = O.FENCE; // transenne, qualcuna caduta; il cancello è a sud
    else if (!edge && y > BY1 && h > .985) o[i] = O.RUBBLE;
  }
  for (let y = BY0; y <= BY1; y++) for (let x = BX0; x <= BX1; x++) { const i = at(x, y); g[i] = G.CONC; o[i] = O.WALL; lot.solid[i] = 1; }
  for (const x of [DX, DX + 1]) { const i = at(x, BY1); o[i] = O.DOOR; lot.solid[i] = 0; }
  const door = [X0 + DX, Y0 + BY1, 2], fronts = [];
  for (const k of [0, 1]) for (const d of [1, 2]) fronts.push([X0 + DX + k, Y0 + BY1 + d]);
  lot.blds = [{ x0: X0 + BX0, y0: Y0 + BY0, x1: X0 + BX1, y1: Y0 + BY1, kind: 'centro', ...BTYPES.centro, noRoof: false, facing: 'bottom', door, front: [door[0], door[1] + 1], fronts, locked: false, seed: hash(lot.lx, lot.ly, 41) }];
  for (const [x, y, w, h, red] of TENDE) { lot.tents.push({ x, y, w, h, red }); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o[at(x + i, y + j)] = O.TENDONE; }
  for (const [x, y, w, h] of MEZZI) { lot.cars.push({ x, y, w, h, c: '#4d5638', type: 'militare', burnt: false }); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o[at(x + i, y + j)] = O.CAR; }
  for (const [x, y] of CASSE) o[at(x, y)] = O.BANCALE;
  for (const [x, y] of SACCHI) o[at(x, y)] = O.SACCHI;
  for (const [x, y] of [...fronts.map(([a, b]) => [a - X0, b - Y0]), ...CASSE.flatMap(([x, y]) => [[x + 1, y], [x, y + 1]])]) if (o[at(x, y)] === O.RUBBLE) o[at(x, y)] = 0; // alla porta e alle casse ci si arriva sempre
}

// tenda militare vista dall'alto: telo a due falde, tiranti e, su quella dell'infermeria, la croce rossa
export function drawTenda(c, t, px, py, s) {
  if (t.bunker !== undefined) return drawBunker(c, t, px, py, s); // il portale di un bunker occupa le caselle come una tenda
  const w = t.w * s, h = t.h * s;
  c.save(); c.translate(px, py);
  c.strokeStyle = 'rgba(210,205,180,.45)'; c.lineWidth = Math.max(1, s * .04);
  for (let k = 0; k <= 3; k++) { const x = s * .3 + (w - s * .6) * k / 3; c.beginPath(); c.moveTo(x, s * .2); c.lineTo(x, -s * .3); c.moveTo(x, h - s * .2); c.lineTo(x, h + s * .3); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(s * .35, s * .45, w - s * .3, h - s * .3);
  const x0 = s * .1, y0 = s * .1, W = w - s * .2, H = h - s * .2;
  c.fillStyle = '#69704a'; c.fillRect(x0, y0, W, H / 2); c.fillStyle = '#4b5236'; c.fillRect(x0, y0 + H / 2, W, H / 2);
  c.fillStyle = 'rgba(0,0,0,.16)'; for (let k = 1; k < t.w; k++) c.fillRect(x0 + W * k / t.w, y0, Math.max(1, s * .05), H);
  c.fillStyle = 'rgba(190,186,172,.28)'; for (let k = 0; k < 9; k++) { c.beginPath(); c.ellipse(x0 + W * hash(k, t.x, 5), y0 + H * hash(t.y, k, 6), s * .6, s * .25, 0, 0, 7); c.fill(); } // cenere
  c.fillStyle = '#7c8459'; c.fillRect(x0, y0 + H / 2 - s * .06, W, s * .12); c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeRect(x0, y0, W, H);
  if (t.red) { const r = s * .75; c.fillStyle = '#e6e2d6'; c.fillRect(w / 2 - r, h / 2 - r, r * 2, r * 2); c.fillStyle = '#b3261e'; c.fillRect(w / 2 - r * .22, h / 2 - r * .72, r * .44, r * 1.44); c.fillRect(w / 2 - r * .72, h / 2 - r * .22, r * 1.44, r * .44); }
  c.restore();
}
// camion militare col cassone telonato: c è già centrato e girato, il muso verso +x
export function drawCamion(c, L2, B, s) {
  const x = -L2 / 2, y = -B / 2;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + s * .2, y + s * .25, L2, B);
  c.fillStyle = '#141414'; for (const a of [.12, .3, .82]) for (const b of [0, 1]) c.fillRect(x + L2 * a - s * .4, y + (b ? B - s * .1 : -s * .1), s * .8, s * .2);
  c.fillStyle = '#3f472e'; c.fillRect(x, y, L2 * .7, B);
  const g = c.createLinearGradient(0, y, 0, y + B); g.addColorStop(0, '#747b52'); g.addColorStop(.5, '#646b46'); g.addColorStop(1, '#434930');
  c.fillStyle = g; c.fillRect(x + s * .1, y + s * .1, L2 * .7 - s * .2, B - s * .2);
  c.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 1; k < 5; k++) c.fillRect(x + L2 * .7 * k / 5, y + s * .1, s * .07, B - s * .2);
  c.fillStyle = '#4d5638'; c.beginPath(); c.roundRect(x + L2 * .72, y + s * .1, L2 * .28, B - s * .2, s * .2); c.fill();
  c.fillStyle = '#1f2a31'; c.fillRect(x + L2 * .87, y + s * .3, s * .3, B - s * .6);
  c.fillStyle = '#efe9cf'; c.fillRect(x + L2 - s * .1, y + s * .25, s * .1, s * .35); c.fillRect(x + L2 - s * .1, y + B - s * .6, s * .1, s * .35);
  c.fillStyle = '#d9d5c4'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * .6283 - 1.5708, r = s * (k & 1 ? .16 : .4), px = x + L2 * .35 + Math.cos(a) * r, py = Math.sin(a) * r; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.fill();
}
