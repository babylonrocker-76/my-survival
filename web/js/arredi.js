// Gli arredi degli interni, visti dall'alto. Le caselle vicine dello stesso mobile diventano un mobile solo
// (letto matrimoniale, tavolo lungo, bancone, fila di scaffali) con lo schienale verso il muro.
import { O } from './local.js';
import { hash } from './world.js';

const N4 = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // 0 dietro in alto, 1 a destra, 2 in basso, 3 a sinistra
// i mobili che si uniscono a quelli uguali (chi non c'è si disegna casella per casella)
const UNITI = new Set([O.BED, O.TABLE, O.SOFA, O.PEW, O.SCAFFALE, O.ALTAR, O.LIBRERIA, O.ARMADIO, O.LAVAGNA, O.FARMACIA, O.ATTREZZI]);
const PIANI = new Set([O.COUNTER, O.CASSA, O.CAFFE, O.LAVELLO, O.STOVE]); // piani di lavoro: accostati fanno un bancone unico
const VECCHI = new Set([O.FRIGO, O.DISPENSA, O.CASSETTO, O.BAGNO, O.BANCALE, O.SACRESTIA, O.RIFUGIO, O.WC]); // già disegnati bene: basta girarli
const SOLI = new Set([O.SEDIA, O.SGABELLO, O.SCRIVANIA, O.PIANTA, O.TV, O.LAVATRICE, O.FORNO, O.DOCCIA, O.CARRELLO, O.FENCE]);
export const isArredo = o => UNITI.has(o) || PIANI.has(o) || VECCHI.has(o) || SOLI.has(o);

const MURO = o => o === O.WALL || o === O.WINDOW;
const ALTI = new Set([O.ARMADIO, O.SCAFFALE, O.LIBRERIA, O.FRIGO, O.DISPENSA, O.FARMACIA]);
const LEGNO = ['#7a5a3c', '#6d4c30', '#86684a', '#8f7350'], COPERTE = ['#5d728f', '#8a4a4a', '#5f7a52', '#a08a55', '#6b5a7a', '#a5674a'], STOFFE = ['#5d4a6a', '#7a5a45', '#46586a', '#4f6650', '#7d6a55'];
const REPARTI = [['#c9a64a', '#b5503c', '#e6e2d6', '#d98a3a'], ['#3e6e8e', '#7fb0c8', '#e6e2d6', '#2f8a6c'], ['#6a8a4a', '#c9a64a', '#a8c06a', '#8a4a2a'], ['#8a4a6a', '#d8b0c0', '#e6e2d6', '#5a5a8a'], ['#b5503c', '#e8e0c8', '#7a2f2a', '#c9a64a'], ['#d8d8d4', '#9ab0b8', '#5b6d86', '#c4c0a8']];
const LIBRI = ['#7a2f2a', '#2f4a63', '#5a6a3a', '#8a6a3a', '#4a3a5a', '#a89878', '#33454a'];
const VESTITI = new Set(['abbigliamento', 'sport']);

const pick = (A, h) => A[Math.floor(h * A.length) % A.length];
const scuro = (hex, k) => { const v = parseInt(hex.slice(1), 16), f = x => Math.max(0, Math.min(255, Math.round(x * k))); return `rgb(${f(v >> 16)},${f((v >> 8) & 255)},${f(v & 255)})`; };

// i gruppi non cambiano finché non cambia una casella: si ricalcolano solo allora
function gruppi(b, at) {
  let sig = ''; const W = b.x1 - b.x0 + 1, H = b.y1 - b.y0 + 1, o = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = o[y * W + x] = at(b.x0 + x, b.y0 + y).o; sig = (sig * 31 + v) | 0; }
  if (b.arr?.sig === sig) return b.arr.list;
  const get = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? O.WALL : o[y * W + x], seen = new Uint8Array(W * H), list = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = get(x, y); if (seen[y * W + x] || !isArredo(v)) continue;
    const same = PIANI.has(v) ? q => PIANI.has(q) : UNITI.has(v) ? q => q === v : () => false, T = [[x, y]]; seen[y * W + x] = 1;
    for (let i = 0; i < T.length; i++) for (const [a, c] of N4) { const nx = T[i][0] + a, ny = T[i][1] + c; if (nx >= 0 && ny >= 0 && nx < W && ny < H && !seen[ny * W + nx] && same(get(nx, ny))) { seen[ny * W + nx] = 1; T.push([nx, ny]); } }
    for (const g of dividi(v, T)) list.push({ o: v, ...g, dietro: schiena(v, g, get), get });
  }
  b.arr = { sig, list }; return list;
}
// un gruppo irregolare (o una camerata di letti) si divide in pezzi rettangolari
function dividi(v, T) {
  const K = new Set(T.map(t => t + '')), out = [];
  const lim = v === O.BED ? [2, 2] : v === O.ARMADIO ? [3, 1] : v === O.SOFA ? [3, 1] : v === O.TABLE ? [8, 3] : [30, 1];
  for (const [x, y] of T.sort((a, c) => a[1] - c[1] || a[0] - c[0])) {
    if (!K.has(x + ',' + y)) continue;
    const run = (dx, dy, m) => { let n = 1; while (n < m && K.has((x + dx * n) + ',' + (y + dy * n))) n++; return n; };
    let w = run(1, 0, 30), h = run(0, 1, 30);
    if (v === O.BED) { w = Math.min(w, 2); h = Math.min(h, 2); }
    else if (w >= h) { w = Math.min(w, lim[0]); h = Math.min(h, lim[1]); } else { h = Math.min(h, lim[0]); w = Math.min(w, lim[1]); }
    // quanto del rettangolo c'è davvero
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!K.has((x + i) + ',' + (y + j))) { if (i === 0) h = j; else if (j === 0) w = i; else h = j; }
    w = Math.max(1, w); h = Math.max(1, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) K.delete((x + i) + ',' + (y + j));
    out.push({ x, y, w, h });
  }
  return out;
}
// da che parte sta il muro: conta quante caselle del lato lo toccano (un mobile alto vale come mezzo muro)
function schiena(v, g, get) {
  const lato = d => { let n = 0; for (let i = 0; i < (d % 2 ? g.h : g.w); i++) { const [x, y] = d === 0 ? [g.x + i, g.y - 1] : d === 1 ? [g.x + g.w, g.y + i] : d === 2 ? [g.x + i, g.y + g.h] : [g.x - 1, g.y + i], q = get(x, y); n += MURO(q) ? 1 : ALTI.has(q) ? .4 : 0; } return n / (d % 2 ? g.h : g.w); };
  const S = [0, 1, 2, 3].map(lato);
  if (v === O.BED) { for (const d of g.h >= g.w ? (g.h > g.w ? [0, 2] : [0, 2, 1, 3]) : [3, 1]) if (S[d] >= .5) return d; return g.h >= g.w ? 0 : 3; }
  if (v === O.SEDIA || v === O.SGABELLO) { for (let d = 0; d < 4; d++) { const q = get(g.x + N4[d][0], g.y + N4[d][1]); if (q === O.TABLE || q === O.SCRIVANIA || PIANI.has(q)) return (d + 2) % 4; } return S.indexOf(Math.max(...S)); }
  if (v === O.SOFA) for (let r = 2; r < 7; r++) for (let d = 0; d < 4; d++) if (d % 2 === (g.w >= g.h ? 0 : 1)) for (let i = -1; i <= Math.max(g.w, g.h); i++) { const q = d % 2 ? get(g.x + N4[d][0] * r, g.y + i) : get(g.x + i, g.y + N4[d][1] * r); if (q === O.TV) return (d + 2) % 4; }
  const lunghi = g.w > g.h ? [0, 2] : g.h > g.w ? [3, 1] : [0, 2, 3, 1]; // lo schienale sta sul lato lungo
  let best = lunghi[0]; for (const d of lunghi) if (S[d] > S[best] + .01) best = d;
  return best;
}

// vecchio(o, s, tx, ty): il disegno di una casella singola con l'angolo in alto a sinistra in (0, 0)
export function drawArredi(c, b, ox, oy, s, at, vecchio) {
  const L = gruppi(b, at);
  for (const g of L) {
    const tx = b.x0 + g.x, ty = b.y0 + g.y, h = hash(tx & 4095, ty & 4095, 8), d = g.dietro, w = (d % 2 ? g.h : g.w) * s, p = (d % 2 ? g.w : g.h) * s;
    c.save(); c.translate((tx + g.w / 2) * s - ox, (ty + g.h / 2) * s - oy); c.rotate([0, Math.PI / 2, Math.PI, -Math.PI / 2][d]);
    // da qui: x lungo il mobile, y dalla schiena (-p/2) al davanti (p/2)
    const F = DISEGNI[g.o];
    if (PIANI.has(g.o)) c.restore(); // i banconi si disegnano casella per casella, più sotto
    else if (F) { F(c, w, p, s, h, b, g, tx, ty); c.restore(); }
    else { const f = VECCHI.has(g.o) && vecchio; c.translate(-s / 2, -s / 2); if (f) f(g.o, s, tx, ty); c.restore(); }
  }
  piani(c, b, ox, oy, s, at);
}
const ombra = (c, x, y, w, h, s, r = 0) => { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.roundRect(x + s * .08, y + s * .1, w, h, r); c.fill(); };
const rett = (c, x, y, w, h, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const tondo = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

const DISEGNI = {
  [O.BED](c, w, p, s, h) {
    const m = s * .06, x = -w / 2 + m, y = -p / 2 + m, W = w - 2 * m, P = p - 2 * m, col = pick(COPERTE, h), due = w > s * 1.5;
    ombra(c, x, y, W, P, s, s * .08); rett(c, x, y, W, P, '#5f4632', s * .06); rett(c, x, y, W, s * .14, '#4a3524', s * .05); // testiera
    rett(c, x + s * .07, y + s * .13, W - s * .14, P - s * .2, '#ded8ca', s * .08);
    const n = due ? 2 : 1, pw = (W - s * .2) / n; for (let i = 0; i < n; i++) { const px = x + s * .1 + i * pw; rett(c, px + s * .05, y + s * .2, pw - s * .1, s * .36, '#f3efe6', s * .1); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(px + s * .12, y + s * .45, pw - s * .24, s * .04); }
    const cy = y + s * .68, ch = P - s * .75; rett(c, x + s * .05, cy, W - s * .1, ch, col, s * .07);
    rett(c, x + s * .05, cy, W - s * .1, s * .2, '#e8e2d4', s * .05); // risvolto
    c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = Math.max(1, s * .04); c.beginPath(); for (let k = 1; k < 4; k++) { c.moveTo(x + W * k / 4, cy + s * .3); c.quadraticCurveTo(x + W * (k / 4 + .03), cy + ch * .6, x + W * k / 4, cy + ch - s * .05); } c.stroke();
    if (h * 7 % 1 < .5) { c.fillStyle = 'rgba(222,216,202,.95)'; c.beginPath(); c.moveTo(x + W - s * .05, cy + s * .2); c.lineTo(x + W - s * .05, cy + ch * .7); c.lineTo(x + W * .55, cy + s * .2); c.fill(); } // coperta scostata
  },
  [O.TABLE](c, w, p, s, h, b, g, tx, ty) {
    const m = s * .1, x = -w / 2 + m, y = -p / 2 + m, W = w - 2 * m, P = p - 2 * m, bimbi = b.kind === 'scuola', col = bimbi ? '#b99a68' : b.kind === 'bar' ? '#6b4630' : pick(LEGNO, h);
    if (VESTITI.has(b.kind)) { ombra(c, x, y, W, P, s, s * .05); rett(c, x, y, W, P, '#b9b0a0', s * .05); const nx = Math.max(1, Math.round(W / (s * .5))), ny = Math.max(1, Math.round(P / (s * .45))); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (hash(tx + i, ty + j, 5) > .25) rett(c, x + (i + .12) * W / nx, y + (j + .12) * P / ny, W / nx * .76, P / ny * .76, pick(['#46586a', '#7a2f2a', '#e0dccf', '#4f6650', '#2e2f35', '#c9a36a'], hash(tx + i, ty + j, 6)), s * .04); return; }
    const uno = w < s * 1.2 && p < s * 1.2 && ['bar', 'panetteria'].includes(b.kind);
    if (uno) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(s * .06, s * .08, s * .44, 0, 7); c.fill(); tondo(c, 0, 0, s * .44, scuro(col, .75)); tondo(c, 0, 0, s * .4, col); }
    else { ombra(c, x, y, W, P, s, s * .08); rett(c, x, y, W, P, scuro(col, .72), s * .07); rett(c, x + s * .04, y + s * .04, W - s * .08, P - s * .1, col, s * .05);
      c.strokeStyle = 'rgba(40,24,12,.22)'; c.lineWidth = 1; c.beginPath(); for (let k = y + s * .25; k < y + P - s * .1; k += s * .24) { c.moveTo(x + s * .08, k); c.lineTo(x + W - s * .08, k); } c.stroke(); }
    c.fillStyle = 'rgba(255,240,215,.08)'; c.fillRect(x + s * .05, y + s * .05, W * .5, P * .4);
    // quello che è rimasto sul tavolo
    const n = Math.max(1, Math.round(W * P / (s * s) * .8));
    for (let i = 0; i < n; i++) { const k = hash(tx + i * 3, ty, 21), ax = x + W * (.18 + .64 * hash(tx + i, ty, 22)), ay = y + P * (.22 + .56 * hash(tx, ty + i, 23));
      if (bimbi || ['municipio', 'posta', 'banca', 'carabinieri'].includes(b.kind)) { if (k < .7) { c.save(); c.translate(ax, ay); c.rotate(k * 2 - .7); rett(c, -s * .13, -s * .17, s * .26, s * .34, '#ece7da'); c.fillStyle = 'rgba(0,0,0,.2)'; for (let q = 0; q < 3; q++) c.fillRect(-s * .08, -s * .08 + q * s * .07, s * .16, 1); c.restore(); } }
      else if (k < .4) { tondo(c, ax, ay, s * .15, '#d8d3c6'); tondo(c, ax, ay, s * .1, '#ece8de'); }
      else if (k < .6) { tondo(c, ax, ay, s * .075, '#e8e4da'); tondo(c, ax, ay, s * .05, '#4a3020'); }
      else if (k < .72) { tondo(c, ax, ay, s * .07, '#3f6b4a'); tondo(c, ax, ay, s * .03, '#22382a'); } }
  },
  [O.SEDIA](c, w, p, s, h, b) {
    if (h < .1) c.rotate(h * 30); // rovesciata nella fretta
    const col = b.kind === 'scuola' ? '#4a6a8a' : ['ospedale', 'ambulatorio', 'municipio', 'posta', 'veterinario'].includes(b.kind) ? '#5f6a72' : '#7a5638';
    ombra(c, -s * .27, -s * .22, s * .54, s * .52, s, s * .06); rett(c, -s * .27, -s * .22, s * .54, s * .52, col, s * .07); rett(c, -s * .2, -s * .1, s * .4, s * .34, 'rgba(255,255,255,.12)', s * .05); rett(c, -s * .3, -s * .32, s * .6, s * .13, scuro(col, .7), s * .05);
  },
  [O.SGABELLO](c, w, p, s) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(s * .06, s * .08, s * .25, 0, 7); c.fill(); tondo(c, 0, 0, s * .25, '#2f2a28'); tondo(c, 0, 0, s * .21, '#8a3a2e'); tondo(c, -s * .05, -s * .05, s * .09, 'rgba(255,255,255,.16)'); },
  [O.SOFA](c, w, p, s, h) {
    const col = pick(STOFFE, h), m = s * .04, x = -w / 2 + m, y = -p / 2 + m, W = w - 2 * m, P = p - 2 * m, n = Math.max(1, Math.round(w / s));
    ombra(c, x, y, W, P, s, s * .15); rett(c, x, y, W, P, scuro(col, .7), s * .15); rett(c, x, y, W, s * .28, scuro(col, .85), s * .12);
    for (let i = 0; i < n; i++) { const cw = (W - s * .4) / n; rett(c, x + s * .2 + i * cw + 1, y + s * .3, cw - 2, P - s * .38, col, s * .08); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + s * .25 + i * cw, y + s * .34, cw - s * .1, s * .12); }
    rett(c, x + s * .22, y + s * .18, s * .34, s * .3, pick(['#c9a36a', '#a5674a', '#8f9a7a'], h * 3 % 1), s * .08);
  },
  [O.PEW](c, w, p, s) { const y = -s * .2; c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-w / 2 + s * .06, y + s * .1, w, s * .42); rett(c, -w / 2, y, w, s * .42, '#6b4a30', s * .04); c.fillStyle = '#53381f'; c.fillRect(-w / 2, y, w, s * .11); c.fillStyle = 'rgba(255,230,190,.12)'; c.fillRect(-w / 2, y + s * .16, w, s * .05); },
  [O.SCAFFALE](c, w, p, s, h, b, g, tx, ty) {
    const muro = MURO(g.get(g.x + (g.dietro === 1 ? g.w : g.dietro === 3 ? -1 : 0), g.y + (g.dietro === 2 ? g.h : g.dietro === 0 ? -1 : 0))), n = Math.round(w / s), rep = pick(REPARTI, hash(tx & 4095, ty & 4095, 71));
    const P = muro ? s * .82 : s * .94, y0 = muro ? -p / 2 : -P / 2, vest = VESTITI.has(b.kind);
    ombra(c, -w / 2, y0, w, P, s); rett(c, -w / 2, y0, w, P, '#5a5d60'); 
    const file = muro ? [[y0 + s * .08, s * .32], [y0 + s * .44, s * .32]] : [[y0 + s * .06, s * .38], [y0 + P / 2 + s * .03, s * .38]];
    c.fillStyle = '#7d8184'; c.fillRect(-w / 2, muro ? y0 : -s * .03, w, muro ? s * .06 : s * .06); // spalliera
    file.forEach(([fy, fh], r) => { c.fillStyle = '#3f4144'; c.fillRect(-w / 2 + 1, fy, w - 2, fh);
      if (vest) { for (let i = 0; i < n * 7; i++) { const k = hash(tx + i, ty + r, 9); if (k < .2) continue; c.fillStyle = pick(['#46586a', '#7a2f2a', '#d8d2c4', '#4f6650', '#2e2f35', '#8f7350'], k); c.fillRect(-w / 2 + s * .06 + i * s * .14, fy + s * .03, s * .1, fh - s * .06); } return; }
      for (let i = 0; i < n * 5; i++) { const k = hash(tx * 7 + i, ty * 3 + r, 9); if (k < .3) continue; const x = -w / 2 + s * .05 + i * s * .195; c.fillStyle = pick(rep, k * 5 % 1); if (k > .82) { c.beginPath(); c.arc(x + s * .08, fy + fh / 2, s * .08, 0, 7); c.fill(); } else c.fillRect(x, fy + s * .04 + (k > .6 ? s * .05 : 0), s * .155, fh - s * .1); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x, fy + s * .05, s * .15, s * .03); } });
    c.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 1; i < n; i++) c.fillRect(-w / 2 + i * s - 1, y0, 2, P);
    c.fillStyle = '#c9c4b4'; c.fillRect(-w / 2, y0 + P - s * .04, w, s * .04); if (!muro) c.fillRect(-w / 2, y0, w, s * .04); // il bordo con i cartellini
  },
  [O.LIBRERIA](c, w, p, s, h, b, g, tx, ty) {
    const y = -p / 2, P = s * .62; ombra(c, -w / 2, y, w, P, s); rett(c, -w / 2, y, w, P, '#4f3826'); c.fillStyle = '#3a2819'; c.fillRect(-w / 2 + s * .05, y + s * .1, w - s * .1, P - s * .18);
    for (let x = -w / 2 + s * .07, i = 0; x < w / 2 - s * .14; i++) { const k = hash(tx + i, ty, 9), bw = s * (.06 + k * .08); if (k > .12) { c.fillStyle = pick(LIBRI, k * 7 % 1); c.fillRect(x, y + s * (.12 + (k * 3 % 1) * .08), bw, P - s * .24); } x += bw + 1; }
    c.fillStyle = '#6b4c34'; c.fillRect(-w / 2, y + P - s * .07, w, s * .07);
  },
  [O.ARMADIO](c, w, p, s, h) {
    const y = -p / 2 + s * .02, P = s * .82, n = Math.round(w / s) * 2, col = pick(['#5f4530', '#6d5138', '#57412f'], h); ombra(c, -w / 2 + s * .03, y, w - s * .06, P, s); rett(c, -w / 2 + s * .03, y, w - s * .06, P, col, s * .03);
    c.fillStyle = 'rgba(255,235,200,.08)'; c.fillRect(-w / 2 + s * .08, y + s * .06, w - s * .16, P - s * .3); const dw = (w - s * .06) / n;
    for (let i = 0; i < n; i++) { const x = -w / 2 + s * .03 + i * dw; if (hash(i, Math.floor(h * 999), 4) < .22) { c.save(); c.translate(i % 2 ? x + dw : x, y + P); c.rotate(i % 2 ? -.9 : .9); c.fillStyle = scuro(col, 1.15); c.fillRect(i % 2 ? -dw : 0, -s * .05, dw, s * .09); c.restore(); c.fillStyle = '#241910'; c.fillRect(x + 2, y + P - s * .14, dw - 4, s * .12); }
      else { c.fillStyle = scuro(col, 1.22); c.fillRect(x + 1, y + P - s * .13, dw - 2, s * .13); c.fillStyle = '#d0ac6c'; c.fillRect(i % 2 ? x + dw * .12 : x + dw * .76, y + P - s * .09, s * .06, s * .05); } }
  },
  [O.FARMACIA](c, w, p, s, h, b, g, tx, ty) {
    const y = -p / 2, P = s * .8, n = Math.round(w / s); ombra(c, -w / 2, y, w, P, s); rett(c, -w / 2, y, w, P, '#dfe4e0'); c.fillStyle = '#c3cbc6'; c.fillRect(-w / 2, y, w, s * .06);
    for (let r = 0; r < 2; r++) for (let i = 0; i < n * 5; i++) { const k = hash(tx + i, ty * 3 + r, 9); if (k < .3) continue; c.fillStyle = pick(['#ffffff', '#cfe2f2', '#f2d9cf', '#d8ecd4', '#f4ecc0'], k * 5 % 1); c.fillRect(-w / 2 + s * .06 + i * s * .19, y + s * (.11 + r * .32), s * .15, s * .24); c.fillStyle = 'rgba(40,90,70,.45)'; c.fillRect(-w / 2 + s * .08 + i * s * .19, y + s * (.2 + r * .32), s * .1, s * .03); }
    rett(c, -s * .16, y + P - s * .1, s * .32, s * .1, '#2f8a4c'); c.fillStyle = '#fff'; c.fillRect(-s * .06, y + P - s * .07, s * .12, s * .03); c.fillRect(-s * .015, y + P - s * .1, s * .03, s * .09);
  },
  [O.ATTREZZI](c, w, p, s, h, b, g, tx, ty) {
    const y = -p / 2, P = s * .88, n = Math.round(w / s); ombra(c, -w / 2, y, w, P, s); rett(c, -w / 2, y, w, P, '#8a6b45', s * .03); c.fillStyle = '#4c5a63'; c.fillRect(-w / 2, y, w, s * .2); // pannello con gli attrezzi appesi
    c.strokeStyle = 'rgba(50,30,14,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-w / 2, y + s * .45); c.lineTo(w / 2, y + s * .45); c.moveTo(-w / 2, y + s * .68); c.lineTo(w / 2, y + s * .68); c.stroke();
    for (let i = 0; i < n * 3; i++) { const k = hash(tx + i, ty, 9), x = -w / 2 + (i + .5) * s / 3; c.fillStyle = pick(['#c34a2c', '#aab0b4', '#e1c43c', '#8d9296'], k); c.fillRect(x - s * .04, y + s * .03, s * .08, s * (.1 + k * .07));
      if (k < .33) { c.save(); c.translate(x, y + s * .55); c.rotate(k * 9); c.fillStyle = '#6b4a2c'; c.fillRect(-s * .15, -s * .03, s * .3, s * .06); c.fillStyle = '#8d9296'; c.fillRect(s * .08, -s * .09, s * .1, s * .18); c.restore(); } else if (k < .6) rett(c, x - s * .13, y + s * .4, s * .26, s * .3, '#b23c28', s * .03); }
  },
  [O.ALTAR](c, w, p, s) { const y = -p / 2 + s * .08, P = p - s * .16; ombra(c, -w / 2, y, w, P, s); rett(c, -w / 2, y, w, P, '#cfc7b6', s * .04); rett(c, -w / 2 + s * .08, y + s * .06, w - s * .16, P - s * .12, '#efeade'); c.fillStyle = '#8a2b22'; c.fillRect(-s * .22, y, s * .44, P); c.fillStyle = '#c9a24a'; c.fillRect(-s * .035, y + s * .12, s * .07, P - s * .3); c.fillRect(-s * .13, y + s * .24, s * .26, s * .07); for (const k of [-1, 1]) if (w > s * 1.5) { tondo(c, k * w * .36, 0, s * .09, '#e9dfc4'); tondo(c, k * w * .36, 0, s * .035, '#6a5030'); } },
  [O.LAVAGNA](c, w, p, s) { const y = -p / 2; rett(c, -w / 2, y, w, s * .22, '#7a5a3a'); rett(c, -w / 2 + s * .06, y + s * .05, w - s * .12, s * .13, '#24443a'); c.fillStyle = 'rgba(240,240,230,.6)'; for (let i = 0; i < w / s * 3; i++) c.fillRect(-w / 2 + s * .15 + i * s * .3, y + s * .1, s * .18, 1.5); c.fillStyle = '#5a4230'; c.fillRect(-w / 2 + s * .1, y + s * .22, w - s * .2, s * .05); },
  [O.SCRIVANIA](c, w, p, s, h) {
    const x = -s * .47, y = -s * .38, W = s * .94, P = s * .74; ombra(c, x, y, W, P, s, s * .04); rett(c, x, y, W, P, '#7a6348', s * .04); c.fillStyle = 'rgba(255,240,215,.1)'; c.fillRect(x + 2, y + 2, W - 4, P * .4);
    rett(c, -s * .22, y + s * .07, s * .44, s * .1, '#26282b', s * .02); c.fillStyle = '#1a1c1e'; c.fillRect(-s * .05, y + s * .15, s * .1, s * .06); rett(c, -s * .18, y + s * .32, s * .36, s * .12, '#3a3c40', s * .02);
    c.save(); c.translate(s * .32, s * .08); c.rotate(h - .5); rett(c, -s * .1, -s * .14, s * .2, s * .28, '#eee8da'); c.restore(); tondo(c, -s * .34, s * .1, s * .06, '#a5674a');
  },
  [O.TV](c, w, p, s) { rett(c, -s * .46 + s * .06, -s * .4 + s * .08, s * .92, s * .5, 'rgba(0,0,0,.3)', s * .04); rett(c, -s * .46, -s * .42, s * .92, s * .5, '#5a4533', s * .04); rett(c, -s * .4, -s * .3, s * .8, s * .14, '#17191b', s * .02); c.fillStyle = 'rgba(150,180,200,.35)'; c.fillRect(-s * .36, -s * .19, s * .5, s * .02); c.fillStyle = '#2b2d30'; c.fillRect(s * .1, -s * .04, s * .24, s * .07); },
  [O.PIANTA](c, w, p, s, h, b, g, tx, ty) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(s * .08, s * .1, s * .36, 0, 7); c.fill(); tondo(c, 0, 0, s * .22, '#8a5232'); tondo(c, 0, 0, s * .17, '#3a2a1c'); for (let k = 0; k < 9; k++) { const a = k * .7 + h * 6, r = s * (.2 + hash(k, tx, 8) * .16); c.fillStyle = h < .35 ? (k % 2 ? '#6b6a3a' : '#7d7442') : k % 2 ? '#3f6b35' : '#56853f'; c.beginPath(); c.ellipse(Math.cos(a) * r * .7, Math.sin(a) * r * .7, r * .7, r * .26, a, 0, 7); c.fill(); } },
  [O.LAVATRICE](c, w, p, s) { ombra(c, -s * .42, -s * .46, s * .84, s * .86, s, s * .06); rett(c, -s * .42, -s * .46, s * .84, s * .86, '#d9dcda', s * .06); c.fillStyle = '#b9bebc'; c.fillRect(-s * .42, s * .2, s * .84, s * .2); tondo(c, 0, s * .3, s * .08, '#5d6a70'); c.fillStyle = '#5d6a70'; c.fillRect(s * .2, s * .26, s * .12, s * .06); rett(c, -s * .3, -s * .34, s * .34, s * .22, '#8fa6b5', s * .04); },
  [O.FORNO](c, w, p, s) { ombra(c, -s * .48, -s * .48, s * .96, s * .92, s, s * .04); rett(c, -s * .48, -s * .48, s * .96, s * .92, '#8f5a42', s * .04); c.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 4; i++) c.fillRect(-s * .48, -s * .3 + i * s * .2, s * .96, 1.5); rett(c, -s * .3, s * .22, s * .6, s * .22, '#1c1614', s * .08); c.fillStyle = '#b8b4ac'; c.fillRect(-s * .32, s * .4, s * .64, s * .05); },
  [O.DOCCIA](c, w, p, s) { rett(c, -s * .48, -s * .48, s * .96, s * .96, '#cfd6d8', s * .04); rett(c, -s * .4, -s * .4, s * .8, s * .8, '#e9eef0', s * .08); tondo(c, 0, 0, s * .06, '#8d9698'); tondo(c, 0, -s * .3, s * .11, '#a9b3b6'); c.strokeStyle = 'rgba(150,190,205,.9)'; c.lineWidth = Math.max(1.5, s * .06); c.beginPath(); c.moveTo(-s * .46, s * .46); c.lineTo(s * .2, s * .46); c.stroke(); },
  [O.CARRELLO](c, w, p, s, h) { c.rotate(h * 3); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-s * .28, -s * .2, s * .7, s * .5); c.strokeStyle = '#aab0b4'; c.lineWidth = Math.max(1, s * .05); c.strokeRect(-s * .34, -s * .25, s * .64, s * .5); c.beginPath(); for (let i = 1; i < 5; i++) { c.moveTo(-s * .34 + i * s * .128, -s * .25); c.lineTo(-s * .34 + i * s * .128, s * .25); } c.moveTo(-s * .34, 0); c.lineTo(s * .3, 0); c.stroke(); c.fillStyle = '#b3382b'; c.fillRect(s * .32, -s * .25, s * .07, s * .5); },
  [O.FENCE](c, w, p, s, h, b, g) { // staccionata dei box: si unisce a quelle vicine e ai muri
    c.rotate(-[0, Math.PI / 2, Math.PI, -Math.PI / 2][g.dietro]); const lega = N4.map(([a, d]) => { const q = g.get(g.x + a, g.y + d); return q === O.FENCE || MURO(q); });
    for (const [col, k, dd] of [['rgba(0,0,0,.3)', .16, .07], ['#7a5a3a', .15, 0], ['#94724c', .05, -.03]]) { c.strokeStyle = col; c.lineWidth = s * k; c.lineCap = 'butt'; c.beginPath(); N4.forEach(([a, d], i) => { if (lega[i]) { c.moveTo(dd * s, dd * s); c.lineTo(a * s / 2 + dd * s, d * s / 2 + dd * s); } }); c.stroke(); }
    rett(c, -s * .12, -s * .12, s * .24, s * .24, '#5f4429', s * .04); c.lineWidth = 1; },
};

// banconi, piani di cucina, casse: una superficie unica, con sopra quello che serve
const PIANO = { bar: ['#5a3826', '#7d5233'], panetteria: ['#8f7350', '#b5966a'], macelleria: ['#c9ccc9', '#e6e8e4'], farmacia: ['#a9bdb2', '#dfe8e2'], supermercato: ['#7d8184', '#a4a8aa'], alimentari: ['#8a6b45', '#b08f63'], banca: ['#4a3f38', '#7d6a55'], posta: ['#8a8a3a', '#d2c25a'], casa: ['#77695a', '#b3a793'] };
const CUCINA = new Set([O.LAVELLO, O.STOVE]);
function piani(c, b, ox, oy, s, at) {
  const P = (x, y) => PIANI.has(at(x, y).o), T = [];
  for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (P(x, y)) T.push([x, y, at(x, y).o]);
  if (!T.length) return;
  const cuc = ([x, y, o]) => CUCINA.has(o) || (o === O.COUNTER && N4.some(([a, d]) => CUCINA.has(at(x + a, y + d).o))), col = t => cuc(t) ? PIANO.casa : PIANO[b.kind] || ['#7d6a55', '#a8947a'];
  const dietro = (x, y) => { let best = 0, bs = -9; for (let d = 0; d < 4; d++) { const q = at(x + N4[d][0], y + N4[d][1]).o, f = at(x - N4[d][0], y - N4[d][1]).o, v = (MURO(q) ? 2 : ALTI.has(q) ? 1 : 0) - (PIANI.has(q) ? 1 : 0) - (PIANI.has(f) || MURO(f) ? 1 : 0); if (v > bs) { bs = v; best = d; } } return best; };
  for (const [x, y] of T) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x * s - ox + s * .08, y * s - oy + s * .1, s, s); }
  for (const t of T) { const [x, y] = t, [a, k] = col(t), X = x * s - ox, Y = y * s - oy, e = s * .1; c.fillStyle = a; c.fillRect(X, Y, s + .5, s + .5); c.fillStyle = k;
    const u = !P(x, y - 1), r = !P(x + 1, y), g = !P(x, y + 1), l = !P(x - 1, y); c.fillRect(X + (l ? e : 0), Y + (u ? e : 0), s + .5 - (l ? e : 0) - (r ? e : 0), s + .5 - (u ? e : 0) - (g ? e : 0));
    c.fillStyle = 'rgba(255,255,255,.1)'; if (u) c.fillRect(X + (l ? e : 0), Y + e, s - (l ? e : 0) - (r ? e : 0), s * .06); }
  for (const t of T) { const [x, y, o] = t, h = hash(x & 4095, y & 4095, 8); c.save(); c.translate((x + .5) * s - ox, (y + .5) * s - oy); c.rotate([0, Math.PI / 2, Math.PI, -Math.PI / 2][dietro(x, y)]);
    if (o === O.LAVELLO) { rett(c, -s * .36, -s * .24, s * .72, s * .5, '#c3c8ca', s * .06); rett(c, -s * .3, -s * .18, s * .6, s * .38, '#8d969a', s * .06); tondo(c, 0, 0, s * .04, '#4a5054'); c.strokeStyle = '#e4e8ea'; c.lineWidth = s * .07; c.beginPath(); c.moveTo(0, -s * .36); c.lineTo(0, -s * .1); c.stroke(); }
    else if (o === O.STOVE) { rett(c, -s * .42, -s * .4, s * .84, s * .76, '#2d2f32', s * .04); for (const [i, j, r] of [[-.2, -.2, .13], [.2, -.2, .1], [-.2, .12, .1], [.2, .12, .13]]) { tondo(c, i * s, j * s, r * s, '#55595d'); tondo(c, i * s, j * s, r * s * .6, '#17181a'); } c.fillStyle = '#c9ccce'; for (let i = 0; i < 4; i++) c.fillRect(-s * .3 + i * s * .18, s * .29, s * .07, s * .05); }
    else if (o === O.CASSA) { rett(c, -s * .3, -s * .28, s * .6, s * .5, '#2b2d30', s * .05); rett(c, -s * .24, -s * .24, s * .48, s * .14, '#7fbf8f', s * .02); c.fillStyle = '#8b9094'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) c.fillRect(-s * .22 + i * s * .12, -s * .05 + j * s * .08, s * .08, s * .05); if (h < .6) { c.fillStyle = '#4a4e52'; c.fillRect(-s * .3, s * .22, s * .6, s * .12); } } // il cassetto lasciato aperto
    else if (o === O.CAFFE) { rett(c, -s * .44, -s * .36, s * .88, s * .56, '#b9bfc3', s * .06); c.fillStyle = '#8a2b22'; c.fillRect(-s * .44, -s * .36, s * .88, s * .12); for (const i of [-.24, 0, .24]) { tondo(c, i * s, s * .06, s * .08, '#33363a'); c.fillStyle = '#1c1d1f'; c.fillRect(i * s - s * .025, s * .06, s * .05, s * .22); } }
    else if (cuc(t)) { if (h < .5) { rett(c, -s * .22, -s * .15, s * .4, s * .3, '#a5794a', s * .04); c.fillStyle = '#c9ccce'; c.fillRect(-s * .1, -s * .02, s * .26, s * .05); } }
    else if (b.kind === 'bar') { for (let i = 0; i < 3; i++) { const k = hash(x * 3 + i, y, 12); if (k < .45) { tondo(c, (-.28 + i * .28) * s, (k - .2) * s, s * .07, '#e8e4da'); tondo(c, (-.28 + i * .28) * s, (k - .2) * s, s * .045, '#4a3020'); } else if (k < .62) { tondo(c, (-.28 + i * .28) * s, -s * .1, s * .06, '#3f6b4a'); tondo(c, (-.28 + i * .28) * s, -s * .1, s * .025, '#1d2f24'); } } }
    else if (b.kind === 'macelleria') { rett(c, -s * .4, -s * .3, s * .8, s * .5, 'rgba(190,215,225,.6)', s * .03); for (let i = 0; i < 3; i++) if (hash(x + i, y, 13) < .5) rett(c, (-.32 + i * .24) * s, -s * .2, s * .18, s * .28, '#8a3a34', s * .06); }
    else if (b.kind === 'panetteria') { for (let i = 0; i < 3; i++) if (hash(x + i, y, 13) < .5) { c.fillStyle = '#c08a48'; c.beginPath(); c.ellipse((-.28 + i * .28) * s, 0, s * .09, s * .2, .3, 0, 7); c.fill(); } }
    else if (h < .35) { c.rotate(h * 3 - .5); rett(c, -s * .13, -s * .17, s * .26, s * .34, '#ece7da'); c.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 3; i++) c.fillRect(-s * .08, -s * .1 + i * s * .08, s * .16, 1); }
    c.restore(); }
}

// ---------- la porta d'ingresso vista da fuori ----------
const LEGNI = ['#8f4a2c', '#2f5d4a', '#2f4c74', '#7a3030', '#6b4a2c', '#47603a'];
const VETRINE = new Set(['bar', 'alimentari', 'supermercato', 'farmacia', 'ferramenta', 'armeria', 'brico', 'sport', 'elettronica', 'abbigliamento', 'panetteria', 'macelleria', 'vivaio', 'agrario', 'posta', 'banca', 'ospedale', 'ambulatorio', 'veterinario', 'municipio', 'scuola']);
const PORTONI = new Set(['hangar', 'capannone', 'officina', 'pompieri', 'box', 'fienile', 'maneggio']);
// x, y: il centro della soglia sul filo della facciata; a: la direzione verso l'esterno; w: larghezza in metri; stato: 'chiusa' | 'aperta' | 'rotta' | 'serratura'
export function drawIngresso(c, x, y, a, w, s, b, stato, t = 0) {
  const W = w * s, col = LEGNI[Math.floor(hash(b.x0, b.y0, 47) * LEGNI.length)], tenda = { bar: '#7a2f2a', farmacia: '#2f8a4c', posta: '#d2b93a', banca: '#2f4c74', carabinieri: '#1f2f55' }[b.kind] || col;
  c.save(); c.translate(x, y); c.rotate(a - Math.PI / 2); // y positivo: verso l'esterno
  // il vialetto e lo zerbino: si vede da dove si entra
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-W / 2 - s * .22, s * .06, W + s * .56, s * 1.0);
  rett(c, -W / 2 - s * .32, 0, W + s * .64, s * .95, '#a9a49a', s * .05); c.fillStyle = '#c4bfb4'; c.fillRect(-W / 2 - s * .32, 0, W + s * .64, s * .1); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(-W / 2 - s * .32, s * .86, W + s * .64, s * .09);
  rett(c, -W / 2 + s * .08, s * .28, W - s * .16, s * .42, '#5a4a34', s * .04); c.strokeStyle = 'rgba(230,205,150,.55)'; c.lineWidth = Math.max(1, s * .05); c.strokeRect(-W / 2 + s * .15, s * .35, W - s * .3, s * .28);
  // il vano: cornice chiara, battente colorato
  rett(c, -W / 2 - s * .2, -s * .42, W + s * .4, s * .56, '#efe8d8', s * .03); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-W / 2 - s * .2, s * .09, W + s * .4, s * .05);
  c.fillStyle = '#17120e'; c.fillRect(-W / 2, -s * .34, W, s * .46);
  const ante = w > 1.5 ? 2 : 1;
  if (stato === 'aperta') { for (let i = 0; i < ante; i++) { c.save(); c.translate(i ? W / 2 : -W / 2, s * .06); c.rotate(i ? -1.25 : 1.25); rett(c, i ? -W / ante : 0, -s * .06, W / ante, s * .13, col, s * .02); c.restore(); } }
  else if (stato === 'rotta') { c.save(); c.rotate(.25); rett(c, -W * .4, s * .02, W * .75, s * .16, col, s * .02); c.restore(); c.fillStyle = '#8a7660'; c.fillRect(-W * .3, s * .5, s * .16, s * .06); c.fillRect(W * .2, s * .42, s * .1, s * .08); }
  else for (let i = 0; i < ante; i++) { const x0 = -W / 2 + i * W / ante + 1, aw = W / ante - 2; if (PORTONI.has(b.kind)) { rett(c, x0, -s * .2, aw, s * .3, '#7d8488'); c.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 3; k++) c.fillRect(x0, -s * .14 + k * s * .09, aw, 1.5); }
    else if (VETRINE.has(b.kind)) { rett(c, x0, -s * .2, aw, s * .3, col); rett(c, x0 + aw * .16, -s * .14, aw * .68, s * .18, '#a8c8d2'); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x0 + aw * .22, -s * .12, aw * .2, s * .05); }
    else { rett(c, x0, -s * .2, aw, s * .3, col); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x0 + aw * .12, -s * .14, aw * .3, s * .17); c.fillRect(x0 + aw * .56, -s * .14, aw * .3, s * .17); }
    tondo(c, i ? x0 + aw * .12 : x0 + aw * .88, s * .02, s * .055, '#f0d080'); }
  // la tettoia (o la tenda del negozio), che sporge dal tetto e stacca dalle tegole
  const tw = W + s * .7; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-tw / 2 + s * .08, -s * .46, tw, s * .32);
  if (VETRINE.has(b.kind)) { const n = Math.max(4, Math.round(tw / (s * .3))); for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#ece6d8' : tenda; c.fillRect(-tw / 2 + i * tw / n, -s * .72, tw / n + .5, s * .5); } c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-tw / 2, -s * .3, tw, s * .08); }
  else { rett(c, -tw / 2, -s * .72, tw, s * .5, '#d9d0bd', s * .04); c.fillStyle = tenda; c.fillRect(-tw / 2 + s * .06, -s * .66, tw - s * .12, s * .32); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-tw / 2 + s * .06, -s * .66, tw - s * .12, s * .09); }
  if (stato === 'serratura') { rett(c, -s * .15, s * .02, s * .3, s * .25, '#f2c230', s * .04); c.strokeStyle = '#f2c230'; c.lineWidth = s * .07; c.beginPath(); c.arc(0, s * .02, s * .1, Math.PI, 0); c.stroke(); tondo(c, 0, s * .13, s * .035, '#3a2c08'); }
  c.lineWidth = 1; c.restore();
}
