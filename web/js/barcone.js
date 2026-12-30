// I barconi di Lecco: tre grandi barche da lago ormeggiate alle boe, al largo del lungolago. Ci si vive (la pianta è in
// piante.js, 'barcone') e si va lontano a motore diesel. Qui i numeri, le rotte sull'acqua e il disegno; i comandi sono in game.js.
import { landAt, toKm, TILE } from './world.js';

export const BARGE_DUP = 9; // il piano degli interni riservato ai barconi (interiors.js): non stanno in nessun edificio della mappa
// ormeggi al largo (lat, lon), nome e com'è messo ognuno. eng: 1 parte, -1 guasto
export const BARGES = [
  { n: 'Aurora', lat: 45.85527, lon: 9.38750, ang: .45, c: '#27465c', eng: 1, fuel: 90, batt: 55, cond: 88 },
  { n: 'Fortuna', lat: 45.85475, lon: 9.38825, ang: .95, c: '#6b2f2a', eng: -1, fuel: 210, batt: 30, cond: 80 },
  { n: 'San Martino', lat: 45.85560, lon: 9.38600, ang: .5, c: '#2f5a44', eng: 1, fuel: 25, batt: 15, cond: 84 },
];
export const LECCO = [45.8552, 9.3876];
// Dove si può andare con una rotta lunga: nome, punto in acqua davanti (lat, lon), zona del lago, e 1 se nel porto c'è la cisterna del gasolio.
// L'ordine delle prime undici decide quanto gasolio c'è nelle cisterne: le mete nuove vanno aggiunte in fondo.
export const ZONE_LAGO = ['Ramo di Lecco', 'Lago di Garlate e Olginate', 'Centro lago', 'Alto lago', 'Ramo di Como', 'Lago di Mezzola'];
export const PORTI = [['Lecco', 45.8545, 9.3870, 0, 1], ['Garlate', 45.8085, 9.4075, 1, 1], ['Mandello del Lario', 45.9150, 9.3110, 0, 1], ['Varenna', 46.0095, 9.2790, 2, 1], ['Bellagio', 45.9890, 9.2550, 2, 1],
  ['Menaggio', 46.0180, 9.2480, 2, 1], ['Bellano', 46.0440, 9.2960, 3, 1], ['Gravedona', 46.1420, 9.3120, 3, 1], ['Colico', 46.1400, 9.3600, 3, 1], ['Argegno', 45.9420, 9.1330, 4, 1], ['Como', 45.8180, 9.0740, 4, 1],
  ['Gera Lario', 46.1665, 9.3690, 3, 1], ['Isola di Pescarenico', 45.84695, 9.39535, 0],
  ['Malgrate', 45.8535, 9.3790, 0], ['Parè di Valmadrera', 45.8590, 9.3685, 0], ['Abbadia Lariana', 45.8985, 9.3305, 0], ['Onno', 45.9115, 9.2965, 0], ['Vassena', 45.9305, 9.2885, 0], ['Lierna', 45.9575, 9.2985, 0], ['Limonta', 45.9575, 9.2710, 0],
  ['Pescate', 45.8335, 9.3975, 1], ['Vercurago', 45.8125, 9.4190, 1], ['Olginate', 45.8025, 9.4150, 1], ['Calolziocorte', 45.7990, 9.4240, 1],
  ['Fiumelatte', 46.0000, 9.2885, 2], ['San Giovanni di Bellagio', 45.9755, 9.2410, 2], ['Cadenabbia', 45.9905, 9.2405, 2], ['Tremezzo', 45.9835, 9.2250, 2], ['Lenno', 45.9720, 9.1960, 2],
  ['Nobiallo', 46.0325, 9.2400, 3], ['Acquaseria', 46.0540, 9.2620, 3], ['Rezzonico', 46.0700, 9.2810, 3], ['Cremia', 46.0860, 9.2790, 3], ['Pianello del Lario', 46.1020, 9.2830, 3], ['Musso', 46.1125, 9.2820, 3], ['Dongo', 46.1220, 9.2865, 3],
  ['Domaso', 46.1480, 9.3300, 3], ['Sorico', 46.1690, 9.3800, 3], ['Dervio', 46.0760, 9.2990, 3], ['Corenno Plinio', 46.0905, 9.3065, 3], ['Dorio', 46.1025, 9.3150, 3],
  ['Ossuccio', 45.9690, 9.1810, 4], ['Sala Comacina', 45.9630, 9.1700, 4], ['Colonno', 45.9560, 9.1580, 4], ['Lezzeno', 45.9465, 9.1900, 4], ['Nesso', 45.9125, 9.1540, 4], ['Brienno', 45.9115, 9.1350, 4], ['Careno', 45.8965, 9.1515, 4],
  ['Torriggia', 45.8915, 9.1455, 4], ['Laglio', 45.8810, 9.1420, 4], ['Pognana Lario', 45.8805, 9.1540, 4], ['Carate Urio', 45.8715, 9.1270, 4], ['Faggeto Lario', 45.8640, 9.1520, 4], ['Torno', 45.8590, 9.1140, 4], ['Moltrasio', 45.8605, 9.1015, 4], ['Blevio', 45.8410, 9.1000, 4], ['Cernobbio', 45.8410, 9.0790, 4],
  ['Novate Mezzola', 46.2074, 9.4537, 5], // davanti all'hangar, risalendo la Mera
];
export const H2O_MAX = 300, HAY_MAX = 20;
export const USE = { eng: 20, luci: 1.2, fari: 2, stufa: .6, stufaL: .25, idleL: .8, pota: 4, potaL: 25 }; // batteria: % all'ora; gasolio e acqua: litri all'ora

export const newBarge = (i, x, y) => { const d = BARGES[i]; return { id: 'barcone' + i, slot: i, type: 'barcone', name: d.n, x, y, ang: d.ang, c: d.c, cond: d.cond, fill: 0, cargo: {}, oar: false, lock: true, eng: d.eng, fuel: d.fuel, batt: d.batt, h2o: 60, hay: 8, caffe: 14, luci: false, fari: false, stufa: false }; };
// il "fuori" dell'interno: un edificio finto, sempre allo stesso posto; dove si trova davvero lo dice la barca
const outs = {};
export function bargeOut(x, y) {
  const i = x / 256; if (y !== 0 || !BARGES[i]) return null;
  return outs[i] ||= { x0: x, y0: 0, x1: x + 19, y1: 4, kind: 'barcone', slot: i, dup: BARGE_DUP, n: `Barcone «${BARGES[i].n}»`, sh: .4, roof: '#7a5a3c', noRoof: false, facing: 'bottom', door: [x, 0, 1], fronts: [], locked: false, seed: i / 7 + .1 };
}
// le batterie si contano in centesimi dei 5 kWh di serie: un pannello da 100 W col sole pieno ne dà 2 all'ora, una batteria da accumulo ne aggiunge 20
export const PAN0 = 6, PAN_MAX = 6, ACC = { accumulo: 20, batt_auto: 8 }, ACC_MAX = 100;
export const battMax = b => 100 + (b.acc || 0), panK = b => (PAN0 + (b.pan || 0)) * 2 * (1 - .92 * (b.dirt || 0));

// ---------- rotte: una griglia da 50 m sul lago, dalla copertura del suolo ----------
const Q = .05, BOX = [9.03, 45.785, 9.46, 46.22];
// La Mera, dal lago di Como al lago di Mezzola: è larga una sessantina di metri e nella copertura del suolo è a pezzi. Questa è la sua mezzeria vera
const MERA = [[46.16586, 9.37183], [46.16586, 9.37204], [46.16774, 9.37471], [46.16774, 9.37765], [46.1681, 9.37816], [46.1681, 9.37867], [46.16839, 9.37945], [46.16919, 9.38058], [46.16919, 9.38109], [46.16955, 9.38176], [46.16973, 9.38264], [46.1698, 9.38598], [46.1694, 9.38907], [46.16926, 9.38932], [46.16911, 9.39231], [46.16944, 9.39308], [46.16944, 9.39385], [46.16955, 9.39426], [46.17085, 9.39745], [46.1711, 9.39864], [46.17154, 9.40002], [46.17165, 9.40075], [46.17233, 9.40275], [46.17233, 9.40327], [46.17244, 9.40368], [46.17338, 9.40599], [46.17396, 9.40692], [46.17458, 9.40826], [46.17606, 9.41088], [46.17613, 9.41119], [46.17718, 9.41268], [46.17769, 9.41314], [46.17888, 9.41489], [46.17921, 9.41525], [46.18062, 9.4153], [46.18091, 9.41572], [46.18112, 9.41572], [46.18149, 9.41608], [46.18391, 9.41608], [46.18427, 9.41623], [46.1846, 9.41654], [46.18626, 9.41891], [46.18727, 9.41896], [46.18876, 9.42122], [46.18923, 9.4221], [46.18937, 9.42271], [46.19035, 9.4241], [46.19089, 9.42415], [46.19114, 9.42441], [46.1965, 9.43202]];
let grid = null;
function lago() {
  if (grid) return grid;
  const [x0, y1] = toKm(BOX[0], BOX[1]), [x1, y0] = toKm(BOX[2], BOX[3]), W = Math.ceil((x1 - x0) / Q), H = Math.ceil((y1 - y0) / Q), a = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (landAt(x0 + (i + .5) * Q, y0 + (j + .5) * Q) === 80) a[j * W + i] = 1;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) if (a[j * W + i]) { let n = 0; for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) n += a[(j + b) * W + i + c] ? 1 : 0; if (n === 9) a[j * W + i] = 2; } // 2: acqua aperta, 1: vicino a riva
  const mera = new Map(), M = MERA.map(([la, lo]) => toKm(lo, la)); // casella -> il punto del fiume più vicino al suo centro
  for (let q = 1; q < M.length; q++) { const [ax, ay] = M[q - 1], [bx, by] = M[q], n = Math.ceil(Math.hypot(bx - ax, by - ay) / .005);
    for (let e = 0; e <= n; e++) { const x = ax + (bx - ax) * e / n, y = ay + (by - ay) * e / n, i = Math.floor((x - x0) / Q), j = Math.floor((y - y0) / Q), k = j * W + i, d = Math.hypot(x - x0 - (i + .5) * Q, y - y0 - (j + .5) * Q), v = mera.get(k); if (!v || d < v[2]) mera.set(k, [x, y, d]); a[k] = 3; } } // 3: il fiume
  return grid = { a, W, H, x0, y0, mera };
}
const centro = (g, k) => { const m = g.mera.get(k); return m ? [m[0] / TILE, m[1] / TILE] : [(g.x0 + (k % g.W + .5) * Q) / TILE, (g.y0 + ((k / g.W | 0) + .5) * Q) / TILE]; }; // in caselle di gioco
const cella = (g, x, y, R) => { // la casella d'acqua più vicina a un punto (km), meglio se aperta
  const cx = Math.floor((x - g.x0) / Q), cy = Math.floor((y - g.y0) / Q); let best = -1, bd = 1e9;
  for (let j = cy - R; j <= cy + R; j++) for (let i = cx - R; i <= cx + R; i++) { if (i < 0 || j < 0 || i >= g.W || j >= g.H) continue; const v = g.a[j * g.W + i]; if (!v) continue; const d = Math.hypot(i - cx, j - cy) + (v === 1 ? 2 : 0); if (d < bd) { bd = d; best = j * g.W + i; } }
  return best; };
// da un punto (in caselle di gioco) a tutti i porti: { ok, to: lat, lon -> { km, pts: [[x, y] in caselle] } o null }
export function rotte(tx, ty) { const f = mare(tx, ty); return (lat, lon) => { const [x, y] = toKm(lon, lat); return f(x, y, 14); }; }
function mare(tx, ty) { // le strade d'acqua da un punto: la funzione che torna vuole la meta in km e quanto può spostarla (caselle da 50 m)
  const g = lago(), s = cella(g, tx * TILE, ty * TILE, 6); if (s < 0) return () => null;
  const N = g.W * g.H, dist = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), B = []; // code per distanza: i costi sono decimi di casella
  const push = (k, d) => (B[d] ||= []).push(k); dist[s] = 0; push(s, 0);
  for (let d = 0; d < B.length; d++) for (let q = 0; B[d] && q < B[d].length; q++) { const k = B[d][q]; if (dist[k] < d) continue; const x = k % g.W, y = (k / g.W) | 0;
    for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { if (!b && !c) continue; const i = x + c, j = y + b; if (i < 0 || j < 0 || i >= g.W || j >= g.H) continue; const n = j * g.W + i, v = g.a[n]; if (!v) continue;
      const e = d + (b && c ? 14 : 10) * (v === 1 ? 2 : 1); if (e < dist[n]) { dist[n] = e; from[n] = k; push(n, e); } }
  }
  return (x, y, R) => { const t = cella(g, x, y, R); if (t < 0 || dist[t] === Infinity) return null;
    const pts = []; for (let k = t; k >= 0; k = from[k]) pts.push(centro(g, k)); pts.reverse();
    let km = 0; for (let i = 1; i < pts.length; i++) km += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) * TILE; return { km, pts }; };
}
// ---------- la rotta tracciata a mano sulla carta ----------
export function acquaLago(x, y) { // dove cade una tappa: lì, o sull'acqua più vicina entro 150 m. null se è terra
  const g = lago(), t = cella(g, x * TILE, y * TILE, 3); if (t < 0) return null; const i = t % g.W, j = (t / g.W) | 0;
  return Math.floor((x * TILE - g.x0) / Q) === i && Math.floor((y * TILE - g.y0) / Q) === j && g.a[t] !== 3 ? [x, y] : centro(g, t);
}
const largo = (g, [ax, ay], [bx, by]) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) * TILE / Q * 2.5); for (let i = 1; i < n; i++) if (g.a[Math.floor(((ay + (by - ay) * i / n) * TILE - g.y0) / Q) * g.W + Math.floor(((ax + (bx - ax) * i / n) * TILE - g.x0) / Q)] !== 2) return false; return true; };
// P: da dove parti e poi le tappe, in caselle. Torna un tratto per tappa: { km, pts } che gira attorno alla terra, o null se per acqua non ci si arriva
export function tracciato(P) {
  const g = lago(), out = [];
  for (let k = 1; k < P.length; k++) {
    const [ax, ay] = P[k - 1], [bx, by] = P[k], w = mare(ax, ay)(bx * TILE, by * TILE, 3); if (!w) { out.push(null); continue; }
    const L = [[ax, ay], ...w.pts.slice(1, -1), [bx, by]], pts = [L[0]]; // in acqua aperta si va dritti, senza i gradini della griglia
    for (let i = 0; i < L.length - 1;) { let j = i + 1; for (let q = L.length - 1; q > i + 1; q--) if (largo(g, L[i], L[q])) { j = q; break; } pts.push(L[j]); i = j; }
    let km = 0; for (let i = 1; i < pts.length; i++) km += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) * TILE; out.push({ km, pts });
  }
  return out;
}
export function lungo(pts, f) { // il punto a una frazione f della rotta
  const i = Math.max(0, Math.min(pts.length - 1, f * (pts.length - 1))), k = Math.min(pts.length - 2, Math.floor(i)); if (pts.length < 2) return pts[0]; const u = i - k;
  return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u];
}

// ---------- disegno dall'alto (la prua verso +x, già centrato e girato). l, w in pixel, s = pixel per metro ----------
// posti dei cavalli sul ponte, nel ricovero di prua: [x, y] in metri dal centro
// le luci esterne: [x, y, raggio in metri, forza]. Due fari di coperta (prua e poppa), la lampada della timoneria e i fili di lampadine sui fianchi
export const FARI = [[8.2, 0, 10, 1], [-8.9, 0, 9, 1], [.2, 0, 6, .95], [4.2, -2.3, 6.5, .85], [4.2, 2.3, 6.5, .85], [-4.8, -2.3, 6.5, .85], [-4.8, 2.3, 6.5, .85]];
export const DECK = { horses: [[4.1, -1.05], [4.1, 1.05]], dog: [-.2, 1.3], boat: [-5, 2.55], gru: [-5, -3.15] }; // boat: il kayak issato, fuori dalla tuga lungo il fianco; gru: la barca a remi, appesa alle gruette dall'altra parte
export function drawBarge(c, b, l, w, s, shade, o) {
  const R = (col, x, y, W, H) => { c.fillStyle = col; c.fillRect(x * s, y * s, W * s, H * s); }, rr = (col, x, y, W, H, r) => { c.fillStyle = col; c.beginPath(); c.roundRect(x * s, y * s, W * s, H * s, r * s); c.fill(); };
  const line = (col, k, ...p) => { c.strokeStyle = col; c.lineWidth = Math.max(1, s * k); c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x * s, y * s) : c.moveTo(x * s, y * s)); c.stroke(); };
  const guscio = (k, col) => { const a = l / 2 * k, h = w / 2 * (k === 1 ? 1 : .9); c.fillStyle = col; c.beginPath(); c.moveTo(a, 0); c.quadraticCurveTo(a * .97, -h * .8, a * .72, -h); c.lineTo(-a * .97, -h); c.quadraticCurveTo(-a, -h, -a, -h * .7); c.lineTo(-a, h * .7); c.quadraticCurveTo(-a, h, -a * .97, h); c.lineTo(a * .72, h); c.quadraticCurveTo(a * .97, h * .8, a, 0); c.closePath(); c.fill(); };
  c.save(); c.translate(s * .25, s * .3); guscio(1, 'rgba(0,0,0,.3)'); c.restore();
  guscio(1, shade(b.c, -.25)); c.strokeStyle = '#14181b'; c.lineWidth = Math.max(1, s * .08); c.stroke(); guscio(.985, '#d9cfb8'); guscio(.965, b.c); guscio(.95, '#8f6b45');
  c.save(); c.clip(); c.strokeStyle = 'rgba(40,24,10,.32)'; c.lineWidth = Math.max(1, s * .03); for (let y = -2.4; y < 2.5; y += .28) { c.beginPath(); c.moveTo(-l / 2, y * s); c.lineTo(l / 2, y * s); c.stroke(); } c.restore(); // fasciame del ponte
  // gomme lungo i fianchi
  for (const q of [-1, 1]) for (let x = -8; x <= 6; x += 3.5) { c.fillStyle = '#1b1c1e'; c.beginPath(); c.ellipse(x * s, q * 2.5 * s, s * .34, s * .14, 0, 0, 7); c.fill(); }
  // prua: argano e bitte
  rr('#4d5357', 7.6, -.4, .8, .8, .15); R('#2b2f32', 7.85, -.55, .3, 1.1); for (const q of [-1, 1]) rr('#2b2f32', 7.2, q * 1.2 - .12, .3, .24, .08); line('#6b6f72', .06, [8.4, 0], [9.6, 0]);
  // ricovero dei cavalli: paglia, divisorio, mangiatoia
  R('#5d4128', 1.9, -2.1, 4.6, 4.2); R('#b9954f', 2.05, -1.95, 4.3, 3.9); for (let i = 0; i < 60; i++) { const a = i * 2.4, x = 2.1 + (i * .737 % 1) * 4.1, y = -1.9 + (i * .381 % 1) * 3.8; line(i % 3 ? 'rgba(240,214,130,.6)' : 'rgba(110,80,30,.45)', .03, [x, y], [x + Math.cos(a) * .28, y + Math.sin(a) * .28]); }
  R('#6d4c30', 2.05, -.06, 4.3, .12); R('#7a5a3c', 5.85, -1.95, .5, 3.9); R(b.hay > 0 ? '#c9b04a' : '#4a3a26', 5.95, -1.8, .3, 1.6); R('#4f7f96', 5.95, .2, .3, 1.6);
  for (const x of [1.95, 6.4]) for (const y of [-2.05, 0, 2.05]) rr('#3f2b1a', x - .1, y - .1, .2, .2, .04);
  // timoneria aperta sopra: consolle, ruota, panca
  R('#6a4a2e', -1.5, -2, 3.2, 4); for (let x = -1.4; x < 1.7; x += .3) R('rgba(0,0,0,.16)', x, -2, .04, 4);
  rr('#4a3220', .95, -1.1, .6, 2.2, .1); for (const [y, col] of [[-.8, '#e9e2d0'], [-.45, '#e9e2d0'], [.5, b.on ? '#7fe07a' : '#8a1f18'], [.8, '#c8a24a']]) { c.fillStyle = col; c.beginPath(); c.arc(1.28 * s, y * s, s * .11, 0, 7); c.fill(); }
  c.strokeStyle = '#c79a5c'; c.lineWidth = s * .08; c.beginPath(); c.arc(.72 * s, 0, s * .34, 0, 7); c.stroke(); for (let i = 0; i < 4; i++) line('#c79a5c', .05, [.72 - Math.cos(i * .785) * .44, -Math.sin(i * .785) * .44], [.72 + Math.cos(i * .785) * .44, Math.sin(i * .785) * .44]);
  R('#8a4a3a', -1.45, -1.9, .5, 1.2); R('#2a2018', -1.45, .9, .55, .9); R('#0e0b09', -1.38, .98, .4, .74); // panca e boccaporto della scala
  // tuga: tetto delle cabine, lucernari, pannelli solari, fumaiolo
  R('rgba(0,0,0,.35)', -8.3, -1.95, 6.7, 4.2); const g = c.createLinearGradient(0, -2 * s, 0, 2 * s); g.addColorStop(0, '#efe8d8'); g.addColorStop(.5, '#dcd3bf'); g.addColorStop(1, '#b8ae98'); c.fillStyle = g; c.beginPath(); c.roundRect(-8.5 * s, -2.1 * s, 6.8 * s, 4.2 * s, s * .2); c.fill(); c.strokeStyle = 'rgba(60,45,25,.6)'; c.lineWidth = Math.max(1, s * .05); c.stroke();
  for (let i = 0; i < 3; i++) for (const q of [-1.75, -.55]) { R('#c3c7ca', -8.1 + i * 1.45, q, 1.3, 1.08); R('#1d355a', -8.04 + i * 1.45, q + .06, 1.18, .96); for (let k = 1; k < 4; k++) R('rgba(190,210,235,.35)', -8.04 + i * 1.45 + k * .295, q + .06, .025, .96); R('rgba(190,210,235,.35)', -8.04 + i * 1.45, q + .54, 1.18, .025); }
  for (const x of [-7.8, -6, -4.2]) if (!(b.pan > 0)) { rr('#7a5a3c', x, .95, 1.1, .8, .06); rr(b.luci ? '#f6d98a' : '#6f94a6', x + .1, 1.05, .9, .6, .04); }
  for (let i = 0; i < (b.pan || 0); i++) { const x = -8.2 + i * 1.02; R('#c3c7ca', x, .8, .96, 1.2); R('#1d355a', x + .06, .86, .84, 1.08); for (let k = 1; k < 4; k++) R('rgba(190,210,235,.35)', x + .06, .86 + k * .27, .84, .025); } // quelli che hai montato tu
  if (b.dirt > .12) R(`rgba(150,146,138,${Math.min(.75, b.dirt)})`, -8.2, -1.8, 6.2, b.pan ? 3.8 : 2.4); // cenere o neve sui vetri
  rr('#7a5a3c', -3.4, -1.7, 1.2, .5, .05); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#4f7a3f' : '#6a9450'; c.beginPath(); c.arc((-3.25 + i * .23) * s, -1.45 * s, s * .16, 0, 7); c.fill(); } // cassetta delle erbe
  c.fillStyle = '#26282b'; c.beginPath(); c.arc(-2.6 * s, .1 * s, s * .26, 0, 7); c.fill(); c.fillStyle = '#55595c'; c.beginPath(); c.arc(-2.6 * s, .1 * s, s * .16, 0, 7); c.fill();
  // poppa: la piattaforma a pelo d'acqua da cui salgono gli animali
  R('#5b6166', -9.75, -1.6, 1, 3.2); for (let y = -1.5; y < 1.5; y += .25) R('rgba(20,22,24,.5)', -9.7, y, .9, .06); R('#c8a24a', -9.75, -1.6, .08, 3.2);
  for (const q of [-1, 1]) line('#d9d5c8', .05, [-8.7, q * 2.3], [-1.6, q * 2.3], [6.6, q * 2.25]);
  { const on = b.fari, L = (x, y, k, col) => { if (on) { c.fillStyle = col + '55'; c.beginPath(); c.arc(x * s, y * s, k * 2.4 * s, 0, 7); c.fill(); } c.fillStyle = on ? col : '#6d6a60'; c.beginPath(); c.arc(x * s, y * s, k * s, 0, 7); c.fill(); }; // luci esterne: lampadine ai fianchi, fari, luci di via
    for (const q of [-1, 1]) for (let x = -8.2; x < 6.8; x += 1.5) L(x, q * 2.28, .08, '#ffe2a0');
    for (const x of [8.2, -8.9]) { rr('#2b2f32', x - .2, -.28, .4, .56, .08); L(x, 0, .15, '#fff3cf'); } L(.2, 0, .12, '#ffe2a0');
    L(7.2, -1.75, .12, '#ff4a3a'); L(7.2, 1.75, .12, '#4be06a'); }
  if (b.stufa || b.on) { const t = performance.now() / 1000; for (let i = 0; i < 6; i++) { const a = (t * .3 + i / 6) % 1; c.fillStyle = `rgba(${b.on ? '90,90,92' : '180,180,180'},${.3 * (1 - a)})`; c.beginPath(); c.arc((-2.6 - a * 2.4 - (o.wake || 0) * a * 3) * s, (.1 + Math.sin(i * 2 + t) * .15 * a) * s, s * (.18 + a * .55), 0, 7); c.fill(); } }
  if (b.moor && !b.lock) { const [mx, my] = b.moor, C = Math.cos(-b.ang), S = Math.sin(-b.ang), T = (x, y) => [(x - b.x) * C - (y - b.y) * S, (x - b.x) * S + (y - b.y) * C]; // le cime a riva, o la catena dell'ancora
    if (b.moor[2]) { const [x, y] = T(mx, my), q = Math.sign(y) || 1; for (const k of [-8.4, 7.3]) line('#d8cba6', .07, [k, q * 2.1 * (k > 0 ? .7 : 1)], [x + (k > 0 ? 1.2 : -1.2), y]); line('#8a6a44', .7, [Math.max(-8, Math.min(6.5, x)), q * 2.2], [x, y]); }
    else line('#8b9094', .07, [9.8, 0], [12.6, .3]); }
  if (b.lock) { line('#8b9094', .07, [9.8, 0], [12.4, .5]); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(12.7 * s, .65 * s, s * .5, 0, 7); c.fill(); c.fillStyle = '#d8572a'; c.beginPath(); c.arc(12.6 * s, .5 * s, s * .5, 0, 7); c.fill(); c.fillStyle = '#f2ede0'; c.beginPath(); c.arc(12.6 * s, .5 * s, s * .22, 0, 7); c.fill(); } // incatenato alla boa
}
// dentro: il quadro di bordo e il motore, una casella ciascuno (le vicine si uniscono da sole)
export function drawBargeObj(c, o, O, x, y, s, now) {
  const q = s / 24, R = (col, a, b, w, h) => { c.fillStyle = col; c.fillRect(x + a * q, y + b * q, w * q, h * q); }, C = (col, a, b, r) => { c.fillStyle = col; c.beginPath(); c.arc(x + a * q, y + b * q, r * q, 0, 7); c.fill(); };
  if (o === O.QUADRO) { R('rgba(0,0,0,.35)', 2, 2, 22, 22.5); R('#5b3d25', 0, 0, 22, 24); R('#74512f', 1.5, 1, 19, 22); R('#1d2226', 3, 3, 12, 8); R('#2f6f5a', 4, 4, 10, 6); c.strokeStyle = '#9fe0b8'; c.lineWidth = Math.max(1, q * .7); c.beginPath(); for (let i = 0; i <= 10; i++) { const Y = y + (7.5 + Math.sin(i * .9 + now / 900) * 1.5) * q; i ? c.lineTo(x + (4 + i) * q, Y) : c.moveTo(x + 4 * q, Y); } c.stroke();
    C('#efe8d6', 6, 16, 3); C('#efe8d6', 13, 16, 3); c.strokeStyle = '#b3261e'; c.beginPath(); c.moveTo(x + 6 * q, y + 16 * q); c.lineTo(x + 8 * q, y + 14 * q); c.moveTo(x + 13 * q, y + 16 * q); c.lineTo(x + 12 * q, y + 13.6 * q); c.stroke(); C('#7fe07a', 18, 5, 1); C('#e8a03a', 18, 8.5, 1); C('#c33', 18, 12, 1); }
  else { R('rgba(0,0,0,.35)', 1, 2, 24, 23); R('#3b5a4a', 0, 1, 24, 22); R('#4d7360', 1, 2, 22, 8); for (let i = 0; i < 3; i++) { C('#22282a', 5 + i * 7, 6, 2.6); C('#8a9196', 5 + i * 7, 6, 1.4); } R('#23302a', 2, 13, 20, 2); R('#23302a', 2, 17, 20, 2); }
}
