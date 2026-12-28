// Gli incendi dopo il collasso: dal settimo giorno, sempre più spesso, nelle città e dove girano sbandati e predoni.
// Dove e quando scoppiano è deciso dal posto e dall'ora (esagoni da 1 km, turni da 12 ore), così mappe e gioco concordano.
// Qui la probabilità e i disegni; quali case bruciano e cosa succede sta in game.js (cerca «GLI INCENDI»).
import { hash, hexCenter, landAt, SUB } from './world.js';
import { CROLLO } from './societa.js';

const TURNO = 720, PMAX = .8;
export const BRACI = 180; // minuti di fumo e braci dopo che il fuoco è finito
// quanto è probabile, in un turno. g: giorni dall'attacco; costruito: quanta parte dell'esagono è abitata; destr: danni dell'esplosione
export function probIncendio(g, costruito, banda, destr) {
  if (g < CROLLO || costruito < .08) return 0;
  const cresce = Math.min(1, (g - CROLLO) / 10); // da qualcuno al settimo giorno a dappertutto al diciassettesimo
  return Math.min(PMAX, (.18 + .32 * cresce) * Math.min(1.6, costruito * 2.4) * (banda ? 1.6 : 1) * (1 + .5 * destr)); // in una città, al giorno 12, quasi sempre brucia qualcosa in vista
}
// l'incendio dell'esagono (q, r) al minuto t, o null. dati(cx, cy): [costruito, c'è una banda, danni]
export function incendioIn(q, r, t, seme, dati) {
  const h = (i, s) => hash(q * 53 + i, r * 29 - i * 3, (seme % 7919) + s * 7), off = Math.floor(h(1, 0) * TURNO), s = Math.floor((t + off) / TURNO), t0 = s * TURNO - off + h(2, s) * 150, t1 = t0 + 360 + h(3, s) * 200;
  if (t < t0 || t > t1 + BRACI || t0 < CROLLO * 1440 + 360) return null;
  const [cx, cy] = hexCenter(q, r, SUB), k = h(4, s); if (k > PMAX) return null;
  const g = t0 / 1440; if (k >= probIncendio(g, ...dati(cx, cy))) return null;
  let x, y; for (let i = 0; i < 8; i++) { x = cx + (h(5 + i * 10, s) - .5) * SUB * 1.1; y = cy + (h(6 + i * 10, s) - .5) * SUB * 1.1; if (landAt(x, y) === 50) break; } // dove ci sono le case, non in mezzo al lago o al bosco
  return { id: `${q},${r},${s}`, x, y, t0, t1, n: 1 + Math.floor(h(7, s) * (1.2 + 2.4 * Math.min(1, (g - CROLLO) / 10))) };
}
// quanto è forte il fuoco (0-1) al minuto t
export const bruciata = (f, t) => Math.max(.1, Math.min(1, (t - f.t0) / (f.t1 - f.t0) * 1.6)); // quanta parte della casa è presa
export function forzaFuoco(f, t) { const k = (t - f.t0) / (f.t1 - f.t0); return k <= 0 || k >= 1 ? 0 : k < .15 ? .25 + k * 5 : k < .65 ? 1 : 1 - (k - .65) / .35 * .8; }

// ---------- disegni ----------
let SP = null;
function sprites() {
  if (SP) return SP; const mk = stops => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [o, col] of stops) g.addColorStop(o, col); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
  return (SP = { fiamma: mk([[0, 'rgba(255,240,170,1)'], [.22, 'rgba(255,190,64,.9)'], [.5, 'rgba(240,96,20,.6)'], [.75, 'rgba(200,40,8,.25)'], [1, 'rgba(150,20,0,0)']]), fumo: mk([[0, 'rgba(26,24,23,.6)'], [.5, 'rgba(34,31,29,.42)'], [1, 'rgba(45,42,40,0)']]), brace: mk([[0, 'rgba(255,150,50,.9)'], [.4, 'rgba(220,60,10,.5)'], [1, 'rgba(120,10,0,0)']]) });
}
const dot = (c, sp, x, y, r) => c.drawImage(sp, x - r, y - r, r * 2, r * 2);
const PT = new Map();
function punti(b) { // da dove escono le fiamme: punti sparsi dentro la sagoma, dal primo che prende fuoco agli ultimi
  const k = b.x0 + ',' + b.y0 + ',' + b.x1; if (PT.has(k)) return PT.get(k);
  const w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1, n = Math.max(12, Math.min(44, Math.round(w * h / 3.5))), out = [];
  for (let i = 0; i < n * 8 && out.length < n; i++) { const x = b.x0 + w * hash(i, b.x0, 61), y = b.y0 + h * hash(b.y0, i, 62); if (!b.inside || b.inside(Math.floor(x), Math.floor(y))) out.push([x, y, hash(i, b.x1, 63)]); }
  const [ax, ay] = out[0] || [b.x0, b.y0]; out.sort((p, q) => Math.hypot(p[0] - ax, p[1] - ay) - Math.hypot(q[0] - ax, q[1] - ay)); PT.set(k, out); return out;
}
// il tetto annerito, coi buchi e le travi. k: quanto è bruciato (0-1); vivo: forza del fuoco
export function drawBruciato(c, b, ox, oy, s, k, vivo, now) {
  c.save(); c.beginPath(); if (b.poly) b.poly.forEach(([x, y], i) => i ? c.lineTo(x * s - ox, y * s - oy) : c.moveTo(x * s - ox, y * s - oy)); else c.rect(b.x0 * s - ox, b.y0 * s - oy, (b.x1 - b.x0 + 1) * s, (b.y1 - b.y0 + 1) * s);
  c.closePath(); c.clip(); c.fillStyle = `rgba(20,16,14,${.72 * k})`; c.fillRect(b.x0 * s - ox - s, b.y0 * s - oy - s, (b.x1 - b.x0 + 3) * s, (b.y1 - b.y0 + 3) * s);
  const P = punti(b); P.forEach(([x, y, h], i) => { if (i > P.length * k) return; const X = x * s - ox, Y = y * s - oy, r = s * (.7 + h * 1.1);
    c.fillStyle = 'rgba(6,5,5,.85)'; c.beginPath(); for (let j = 0; j < 7; j++) { const a = j * .8976, q = r * (.7 + .45 * hash(i, j, 64)); c.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } c.closePath(); c.fill();
    c.strokeStyle = '#2b211b'; c.lineWidth = Math.max(1, s * .11); c.beginPath(); c.moveTo(X - r, Y - r * .2); c.lineTo(X + r, Y + r * .15); c.stroke();
    if (vivo > 0) { c.globalAlpha = .55 + .35 * Math.sin(now / 260 + i * 2); dot(c, sprites().brace, X, Y, r * 1.2); c.globalAlpha = 1; } });
  c.restore();
}
// fiamme e fumo, sopra il buio. k: quanta casa è già presa dal fuoco (0-1); f: forza (0 = solo braci e fumo); vento (0-1); buio (0-1)
export function drawFiamme(c, b, ox, oy, s, now, f, k, vento, buio) {
  const S = sprites(), P = punti(b), n = Math.ceil(P.length * Math.min(1, k + .08)), wx = .5 + vento * 2.2, wy = -.35 - vento * .5, cx = (b.x0 + b.x1 + 1) / 2 * s - ox, cy = (b.y0 + b.y1 + 1) / 2 * s - oy, T = now / 1000;
  c.save();
  if (f > 0) { c.globalCompositeOperation = 'lighter'; const R = s * (Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2 + 11) * (.95 + .05 * Math.sin(T * 7)), g = c.createRadialGradient(cx, cy, 0, cx, cy, R), a = f * (.1 + .3 * buio); // il riverbero attorno
    g.addColorStop(0, `rgba(255,130,40,${a})`); g.addColorStop(.5, `rgba(230,80,20,${a * .45})`); g.addColorStop(1, 'rgba(160,30,0,0)'); c.fillStyle = g; c.fillRect(cx - R, cy - R, R * 2, R * 2);
    c.globalCompositeOperation = 'source-over'; // le lingue di fuoco coprono il tetto, il riverbero ci si somma
    for (let i = 0; i < n; i++) { const [x, y, h] = P[i]; for (let j = 0; j < 4; j++) { const p = (T * (.75 + h * .5) + j * .25 + h) % 1, r = s * (1.35 - p * 1.05) * (.6 + .6 * h) * (.6 + .5 * f), wob = Math.sin(T * 5 + i * 1.7 + j) * .18;
      c.globalAlpha = Math.min(1, p * 6) * (1 - p * p); dot(c, S.fiamma, (x + (wx * p + wob)) * s - ox, (y + (wy * 1.9 - .5) * p) * s - oy, r); } }
    c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14 * f; i++) { const p = (T * .35 + i * .618) % 1, q = P[i % P.length]; c.globalAlpha = (1 - p) * .9; c.fillStyle = '#ffc261'; c.fillRect((q[0] + wx * p * 5 + Math.sin(T * 3 + i) * .5) * s - ox, (q[1] + wy * p * 5 - p) * s - oy, Math.max(1.5, s * .07), Math.max(1.5, s * .07)); } // faville
    c.globalCompositeOperation = 'source-over'; }
  const m = f > 0 ? 26 : 6; for (let i = 0; i < m; i++) { const p = (T * .055 + i / m) % 1, q = P[(i * 5) % P.length]; // il fumo: si allarga e se ne va col vento
    c.globalAlpha = Math.min(1, p * 5) * (1 - p) * (f > 0 ? .75 + .4 * f : .4) * (1 - .15 * buio); dot(c, S.fumo, (q[0] + wx * p * 9 + Math.sin(i * 2.4 + T * .3) * p * 2) * s - ox, (q[1] + wy * p * 13 - p * 3) * s - oy, s * (1.3 + p * 5.5)); }
  c.restore();
}
// un incendio lontano, fuori dallo schermo: il bagliore e il fumo dal lato giusto, con la distanza
export function drawLontano(c, W, H, a, d, f, buio, now, testo) {
  const near = Math.max(0, 1 - d / 1600), S = sprites(), gx = W / 2 + Math.cos(a) * Math.max(W, H) * .62, gy = H / 2 + Math.sin(a) * Math.max(W, H) * .62, R = Math.max(W, H) * (.3 + near * .28), k = (.05 + buio * .3) * (.35 + near * .65) * f * (.92 + .08 * Math.sin(now / 170 + d));
  c.save(); if (k > .01) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(gx, gy, 0, gx, gy, R); g.addColorStop(0, `rgba(255,110,30,${k})`); g.addColorStop(1, 'rgba(200,50,10,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
  if (testo) { const q = Math.min(W, H) * .44, x = Math.max(24, Math.min(W - 24, W / 2 + Math.cos(a) * q * 1.3)), y = Math.max(40, Math.min(H - 140, H / 2 + Math.sin(a) * q));
    for (let i = 0; i < 5; i++) { const p = (now / 4200 + i / 5) % 1; c.globalAlpha = Math.min(1, p * 4) * (1 - p) * .9; dot(c, S.fumo, x + p * 12, y - 6 - p * 30, 6 + p * 13); }
    c.globalAlpha = 1; fiammella(c, x, y, 11, now); c.font = '600 13px "IBM Plex Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const w = c.measureText(testo).width / 2, tx = Math.max(8 + w, Math.min(W - 8 - w, x)); c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.8)'; c.strokeText(testo, tx, y + 26); c.fillStyle = '#ffc796'; c.fillText(testo, tx, y + 26); }
  c.restore();
}
// il segno di un incendio, sulle mappe e ai bordi dello schermo
export function fiammella(c, x, y, r, now = 0) {
  const k = 1 + .06 * Math.sin(now / 110 + x);
  const f = (q, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - q * 1.25 * k); c.bezierCurveTo(x + q * .25, y - q * .5, x + q * .95, y - q * .2, x + q * .72, y + q * .5); c.quadraticCurveTo(x + q * .4, y + q, x, y + q); c.quadraticCurveTo(x - q * .4, y + q, x - q * .72, y + q * .45); c.bezierCurveTo(x - q * .85, y, x - q * .3, y - q * .1, x, y - q * 1.25 * k); c.fill(); };
  f(r * 1.22, 'rgba(25,10,4,.8)'); f(r, '#e4501a'); f(r * .58, '#ffc24a');
}
