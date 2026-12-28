// Il rifugio sull'albero: quali alberi sono abbastanza grandi, quanto costano piattaforma, ampliamenti e migliorie, e il disegno.
// La logica (salire, costruire, dormire, chi resta sotto) sta in game.js. Coordinate in caselle (1 casella = 1 m), tronco al centro.
import { hash } from './world.js';
import { tileAt, O } from './local.js';
import { drawNeveChioma } from './neve.js';

// un albero su quaranta è un gigante: si riconosce dalla chioma, il doppio delle altre
export const grande = (tx, ty) => hash(tx, ty, 1301) < .025;
export const alberoGrande = (tx, ty, mods) => grande(tx, ty) && tileAt(tx, ty, mods).o === O.TREE;
export const CHIOMA = 2.9; // raggio della chioma

// le tre misure: w e h in caselle, sempre dispari perché il tronco passa in mezzo
export const MISURE = [null,
  { n: 'Piattaforma', w: 3, h: 3, in: { asse: 6, chiodi: 12 }, mins: 120, d: 'Tre metri per tre attorno al tronco, con una scala di assi che tiri su dopo di te.' },
  { n: 'Ampliamento', w: 5, h: 3, in: { asse: 8, chiodi: 16 }, mins: 100, d: 'Due ali ai lati, puntellate sui rami: cinque metri per tre. C\'è posto per una stufa.' },
  { n: 'Secondo ampliamento', w: 5, h: 5, in: { asse: 12, chiodi: 24 }, mins: 150, d: 'La piattaforma gira tutta attorno alla chioma: cinque metri per cinque.' },
];
// migliorie: in = materiali, dopo = miglioria che serve prima, lv = misura minima
export const MIGLIORIE = {
  parapetto: { n: 'Parapetto', in: { asse: 3, chiodi: 8 }, mins: 40, d: 'Un corrimano tutto intorno. Ci appoggi l\'arma: il mirino si ferma il 25% prima.' },
  tetto: { n: 'Tetto', in: { asse: 6, chiodi: 12, plastica: 1 }, mins: 80, d: 'Assi e un telo teso sopra. Pioggia e neve non ti bagnano, ed entra meno ricaduta.' },
  pareti: { n: 'Pareti', in: { asse: 8, chiodi: 16 }, mins: 90, dopo: 'tetto', d: 'Chiudono i quattro lati: niente vento, molto meno freddo, meno radiazioni.' },
  letto: { n: 'Letto', in: { asse: 3, chiodi: 6, stoffa: 4 }, mins: 40, d: 'Una branda di assi con un pagliericcio di stracci: dormi quasi come a casa.' },
  baule: { n: 'Baule', in: { asse: 4, chiodi: 4 }, mins: 30, d: 'La roba che lasci qui non la tocca nessuno.' },
  stufa: { n: 'Stufetta a legna', in: { rottame: 6, lamiera: 1, viti: 4 }, mins: 60, dopo: 'tetto', lv: 2, d: 'Poggia su una lamiera, col tubo che esce dal tetto. Scalda, fa luce, cuoce e bolle.' },
  gronda: { n: 'Gronda e secchio', in: { asse: 1, chiodi: 4, plastica: 1 }, mins: 25, dopo: 'tetto', d: 'Raccoglie l\'acqua dal tetto: una bottiglia ogni 6 ore.' },
};
export const misura = h => MISURE[h.lv];
// un punto è sulla piattaforma?
export const sopra = (h, x, y, m = 0) => { if (h.sopra) return h.sopra(x, y, m); const M = misura(h); return Math.abs(x - h.x - .5) <= M.w / 2 + m && Math.abs(y - h.y - .5) <= M.h / 2 + m; };
// quanta ricaduta arriva fin lì (1 = come a terra) e quanto del vento e del freddo resta fuori
export const schermo = h => h.up.pareti ? .45 : h.up.tetto ? .65 : .85;

// ---------- disegno ----------
const LEAF = [['#263c21', '#35502b', '#4a6a38', '#5f8045'], ['#2c3f22', '#3f562c', '#56703a', '#6d8648']];
export function drawTronco(c, px, py, s, tx, ty) { // a terra: il tronco grosso e le radici
  const x = px + s / 2, y = py + s / 2, h = hash(tx, ty, 1302);
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x + s * .5, y + s * .6, s * 2.7, s * 2.5, 0, 0, 7); c.fill();
  c.strokeStyle = '#4a3626'; c.lineCap = 'round';
  for (let k = 0; k < 6; k++) { const a = k * 1.05 + h * 6, l = s * (.62 + hash(tx, k, 1303) * .25); c.lineWidth = s * .2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .6, y + Math.sin(a) * l * .6, x + Math.cos(a + .25) * l, y + Math.sin(a + .25) * l); c.stroke(); }
  c.lineCap = 'butt'; c.fillStyle = '#5a432f'; c.beginPath(); c.arc(x, y, s * .5, 0, 7); c.fill();
  c.strokeStyle = 'rgba(30,20,12,.5)'; c.lineWidth = Math.max(1, s * .04); for (const r of [.36, .22]) { c.beginPath(); c.arc(x - s * .03, y - s * .03, s * r, 0, 7); c.stroke(); } c.lineWidth = 1;
}
export function drawChioma(c, x, y, s, tx, ty, a, snow) {
  const h = hash(tx, ty, 1302), P = LEAF[h < .5 ? 0 : 1], R = CHIOMA * s;
  c.save(); c.globalAlpha = a;
  // giri di fronde, dal bordo scuro verso il centro più chiaro
  [[11, .7, .32], [9, .46, .32], [7, .26, .26]].forEach(([n, d, r], j) => {
    for (let k = 0; k < n; k++) { const q = hash(tx + k, ty + j, 1304), an = k / n * 6.283 + h * 6 + j, dd = R * (d + (q - .5) * .1), rr = R * (r + (q - .5) * .08), ox = -j * R * .05;
      c.fillStyle = P[j]; c.beginPath(); c.arc(x + ox + Math.cos(an) * dd, y + ox + Math.sin(an) * dd, rr, 0, 7); c.fill(); }
  });
  c.fillStyle = P[2]; c.beginPath(); c.arc(x - R * .1, y - R * .1, R * .3, 0, 7); c.fill();
  for (let k = 0; k < 26; k++) { const q = hash(tx, ty + k, 1305), an = k * 2.4, d = R * Math.sqrt(k / 26) * .86; // ciuffi di foglie in luce e in ombra
    c.fillStyle = k % 3 ? P[3] : 'rgba(12,22,10,.35)'; c.globalAlpha = a * .55;
    c.beginPath(); c.arc(x + Math.cos(an) * d - R * .03, y + Math.sin(an) * d - R * .03, R * (.045 + q * .05), 0, 7); c.fill(); }
  if (snow) { c.globalAlpha = a; drawNeveChioma(c, x, y, R * .92, tx, ty); }
  c.restore();
}
const LEGNO = ['#9a7348', '#8d6840', '#a67e51', '#937044'];
function assi(c, x, y, w, h, s, seed, oriz = true, cols = LEGNO) { // un tavolato, con le teste dei chiodi
  const n = Math.max(1, Math.round((oriz ? h : w) / (s * .3))), t = (oriz ? h : w) / n;
  for (let i = 0; i < n; i++) { const q = hash(i, seed, 1306), e = (q - .5) * s * .12; c.fillStyle = cols[q * 4 | 0];
    if (oriz) c.fillRect(x - e, y + i * t, w + e * 2, t - Math.max(.6, s * .025)); else c.fillRect(x + i * t, y - e, t - Math.max(.6, s * .025), h + e * 2);
    if (s >= 14) { c.fillStyle = 'rgba(35,25,18,.75)'; for (const k of [.05, .95]) { const u = Math.max(1, s * .045); oriz ? c.fillRect(x + w * k, y + (i + .4) * t, u, u) : c.fillRect(x + (i + .4) * t, y + h * k, u, u); } } }
}
// o.dentro: sei lassù (il tetto si apre per farti vedere l'interno); o.acceso: la stufa va; o.snow: neve sul tetto
export function drawCasetta(c, x, y, s, h, o = {}) {
  const M = misura(h), W = M.w * s, H = M.h * s, x0 = x - W / 2, y0 = y - H / 2, up = h.up, seed = h.x * 7 + h.y;
  c.save(); c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.38)'; c.fillRect(x0 + s * .22, y0 + s * .28, W, H);
  // travi che sporgono sotto il tavolato
  c.fillStyle = '#54402b'; for (const k of [.18, .82]) { c.fillRect(x0 - s * .22, y0 + H * k - s * .09, W + s * .44, s * .18); c.fillRect(x0 + W * k - s * .09, y0 - s * .22, s * .18, H + s * .44); }
  const chiuso = up.tetto && !o.dentro;
  if (!chiuso) {
    assi(c, x0, y0, W, H, s, seed);
    c.strokeStyle = 'rgba(40,26,14,.7)'; c.lineWidth = Math.max(1, s * .06); c.strokeRect(x0, y0, W, H);
    // botola e scala tirata su, in basso a destra
    c.fillStyle = '#3a2a1b'; c.fillRect(x0 + W - s * .95, y0 + H - s * .85, s * .7, s * .6); c.strokeStyle = '#c29a64'; c.lineWidth = Math.max(1, s * .07);
    for (let k = 0; k < 4; k++) { const q = x0 + W - s * .88 + k * s * .18; c.beginPath(); c.moveTo(q, y0 + H - s * .8); c.lineTo(q, y0 + H - s * .3); c.stroke(); }
    if (up.letto) { const bx = x0 + s * .2, by = y0 + s * .18; c.fillStyle = '#6b4d30'; c.fillRect(bx, by, s * .85, s * 1.75); c.fillStyle = '#7d8a6a'; c.fillRect(bx + s * .07, by + s * .45, s * .71, s * 1.22); c.fillStyle = '#d5cdb8'; c.fillRect(bx + s * .12, by + s * .08, s * .61, s * .32); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(bx + s * .07, by + s * .85, s * .71, s * .06); }
    if (up.baule) { const bx = x0 + W - s * 1.05, by = y0 + s * .18; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(bx + s * .06, by + s * .08, s * .85, s * .58); assi(c, bx, by, s * .85, s * .58, s * .7, seed + 3, true, ['#6f4c2c', '#7a5531', '#674628', '#75512f']); c.fillStyle = '#c9b06a'; c.fillRect(bx + s * .36, by + s * .4, s * .13, s * .14); }
    if (up.stufa) { const bx = x0 + s * .6, by = y0 + H - s * .6; c.fillStyle = '#8a9297'; c.fillRect(bx - s * .42, by - s * .42, s * .84, s * .84); c.fillStyle = '#26282b'; c.beginPath(); c.roundRect(bx - s * .3, by - s * .28, s * .6, s * .56, s * .06); c.fill(); c.fillStyle = '#3c4044'; c.beginPath(); c.arc(bx, by - s * .04, s * .14, 0, 7); c.fill();
      c.fillStyle = o.acceso ? '#ffab3d' : '#111'; c.fillRect(bx - s * .16, by + s * .17, s * .32, s * .08); }
    c.fillStyle = '#4e3a28'; c.beginPath(); c.arc(x, y, s * .46, 0, 7); c.fill(); c.strokeStyle = 'rgba(25,16,10,.55)'; c.lineWidth = Math.max(1, s * .04); for (const r of [.32, .18]) { c.beginPath(); c.arc(x, y, s * r, 0, 7); c.stroke(); } // il tronco che passa in mezzo
    if (up.pareti) { c.strokeStyle = '#5b4229'; c.lineWidth = s * .2; c.strokeRect(x0, y0, W, H); c.strokeStyle = '#a07a4d'; c.lineWidth = s * .08; c.strokeRect(x0, y0, W, H); c.fillStyle = '#c8d6d8'; for (const q of [-1, 1]) { c.fillRect(x - s * .4, y + q * H / 2 - s * .07, s * .8, s * .14); c.fillRect(x + q * W / 2 - s * .07, y - s * .4, s * .14, s * .8); } }
    else if (up.parapetto) { c.strokeStyle = '#c39d68'; c.lineWidth = Math.max(1.5, s * .1); c.strokeRect(x0 + s * .06, y0 + s * .06, W - s * .12, H - s * .12); c.fillStyle = '#6b4d30'; for (let i = 0; i <= M.w; i++) for (const q of [y0, y0 + H]) c.fillRect(x0 + i * s - s * .07, q - s * .07, s * .14, s * .14); for (let i = 1; i < M.h; i++) for (const q of [x0, x0 + W]) c.fillRect(q - s * .07, y0 + i * s - s * .07, s * .14, s * .14); }
  } else { // da fuori: due falde di assi col telo al centro
    if (up.parapetto || up.pareti) { c.strokeStyle = '#6b4d30'; c.lineWidth = s * .2; c.strokeRect(x0, y0, W, H); }
    const e = s * .16; assi(c, x0 - e, y0 - e, W + e * 2, H + e * 2, s * 1.15, seed + 9, true, ['#6f5437', '#654b31', '#7a5d3e', '#6a5035']);
    c.fillStyle = 'rgba(255,240,210,.1)'; c.fillRect(x0 - e, y0 - e, W + e * 2, H / 2 + e); c.fillStyle = 'rgba(78,104,92,.75)'; c.fillRect(x0 - e, y - s * .42, W + e * 2, s * .84); c.fillStyle = 'rgba(20,14,8,.45)'; c.fillRect(x0 - e, y - s * .04, W + e * 2, s * .08);
    if (o.snow) { c.fillStyle = `rgba(240,244,248,${Math.min(.88, o.snow * 1.3)})`; c.fillRect(x0 - e, y0 - e, W + e * 2, H + e * 2); c.fillStyle = 'rgba(120,140,165,.35)'; c.fillRect(x0 - e, y - s * .03, W + e * 2, s * .06); }
    c.fillStyle = '#4e3a28'; c.beginPath(); c.arc(x, y, s * .4, 0, 7); c.fill(); // il tronco buca il tetto e continua
    if (up.stufa) { const bx = x0 + s * .6, by = y0 + H - s * .6; c.fillStyle = '#7f878c'; c.beginPath(); c.arc(bx, by, s * .17, 0, 7); c.fill(); c.fillStyle = '#17181a'; c.beginPath(); c.arc(bx, by, s * .1, 0, 7); c.fill(); }
  }
  if (up.gronda) { c.fillStyle = '#7c8a90'; c.fillRect(x0 - s * .24, y0 + s * .1, s * .12, H - s * .2); c.fillStyle = '#4f6f86'; c.beginPath(); c.arc(x0 - s * .18, y0 + H * .5, s * .24, 0, 7); c.fill(); c.fillStyle = '#86abc0'; c.beginPath(); c.arc(x0 - s * .18, y0 + H * .5, s * .16, 0, 7); c.fill(); }
  // un paio di fronde che passano davanti agli angoli
  const P = LEAF[hash(h.x, h.y, 1302) < .5 ? 0 : 1];
  for (const [a, b, k] of [[-1, -1, 0], [1, 1, 1], [1, -1, 2]]) for (let j = 0; j < 3; j++) { c.fillStyle = P[1 + (j + k) % 3]; c.beginPath(); c.arc(x + a * (W / 2 + s * (.12 - j * .16)), y + b * (H / 2 + s * (j * .2 - .18)), s * (.32 - j * .05), 0, 7); c.fill(); }
  if (o.acceso) { const t = performance.now() / 1000, bx = x0 + s * .6, by = y0 + H - s * .6; for (let k = 0; k < 4; k++) { const q = (t * .25 + k / 4) % 1; c.fillStyle = `rgba(190,190,188,${(1 - q) * .28})`; c.beginPath(); c.arc(bx + q * s * 1.3, by - q * s * 1.7, s * (.12 + q * .4), 0, 7); c.fill(); } }
  c.restore();
}
