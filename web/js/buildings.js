// Aspetto esterno degli edifici visti dall'alto: tetti a falde, tetti piani con impianti,
// capannoni in lamiera, serre, insegne, tende, croci delle farmacie, eliporti, bandiere.
import { hash } from './world.js';

// stile per tipo di edificio
// r: forma del tetto (hip a padiglione, gable a capanna, flat piano, metal lamiera, glass serra, church chiesa)
// sign: [testo, sfondo, testo, bordo]   aw: colori della tenda   pcross: croce luminosa in facciata
const K = {
  casa: { r: 'hip', solar: .35, chim: 1 }, villa: { r: 'hip', solar: .55, chim: 1, sky: .5 }, casa_tua: { r: 'hip', chim: 1, sky: 1 },
  condominio: { r: 'flat', col: '#8e8b85', stair: 1, ant: 1, hvac: 2, solar: .4 },
  alimentari: { r: 'hip', sign: ['ALIMENTARI', '#2f6b3a', '#fff'], aw: ['#2f6b3a', '#e8e2d0'] },
  supermercato: { r: 'flat', col: '#9a9a96', sky: 1, hvac: 4, sign: ['SUPERMERCATO', '#c0392b', '#fff', '#f2c230'], canopy: '#c0392b', carts: 1, roofLogo: 1 },
  farmacia: { r: 'hip', sign: ['FARMACIA', '#1e7a46', '#fff'], pcross: '#27b35f', roofCross: '#27b35f' },
  ferramenta: { r: 'flat', col: '#8a857a', hvac: 1, sign: ['FERRAMENTA', '#2b4f7a', '#f2d14a'], aw: ['#2b4f7a', '#d9d4c8'] },
  bar: { r: 'hip', sign: ['BAR', '#5e231b', '#f3e3b5'], aw: ['#a8322a', '#efe6d2'], tables: 1 },
  capannone: { r: 'metal' }, box: { r: 'flat' }, maneggio: { r: 'gable', metal: 1 }, fienile: { r: 'gable', metal: 1, open: 1 }, cascina: { r: 'gable', old: 1, chim: 1 },
  chiesa: { r: 'church' }, scuola: { r: 'flat', col: '#948d82', hvac: 2, sign: ['SCUOLA', '#6d4f3f', '#fff'], flag: 1, solar: .8 },
  distributore: { r: 'flat', col: '#a5a39c', sign: ['MARKET', '#1d5f8a', '#fff'] },
  municipio: { r: 'flat', col: '#8b867d', sign: ['MUNICIPIO', '#3d3a36', '#e9d9a8', '#b08d3a'], flag: 1, shelter: 1, hvac: 1 },
  armeria: { r: 'flat', col: '#76726a', sign: ['ARMERIA', '#202020', '#d8b45a', '#d8b45a'] },
  brico: { r: 'metal', sign: ['BRICO', '#e07a1f', '#fff'], canopy: '#e07a1f', roofLogo: 1 },
  sport: { r: 'flat', col: '#878780', hvac: 1, sign: ['SPORT & OUTDOOR', '#2f6a4f', '#fff'], aw: ['#2f6a4f', '#dfe8e2'] },
  ospedale: { r: 'flat', col: '#d4d0c6', heli: 1, roofCross: '#d32f2f', hvac: 3, sign: ['OSPEDALE', '#c62828', '#fff'], flag: 1 },
  ambulatorio: { r: 'hip', sign: ['AMBULATORIO', '#1f5f9a', '#fff'], pcross: '#e53935' },
  veterinario: { r: 'hip', sign: ['VETERINARIO', '#2a7a7a', '#fff'], pcross: '#2ec4b6' },
  carabinieri: { r: 'flat', col: '#6e675d', sign: ['CARABINIERI', '#16223a', '#fff', '#b0262a'], flag: 1, mast: 1, wallFence: 1, hvac: 1 },
  pompieri: { r: 'flat', col: '#7d7872', band: '#b3261e', sign: ['VIGILI DEL FUOCO', '#b3261e', '#fff'], garage: 1, flag: 1 },
  officina: { r: 'metal', sign: ['OFFICINA', '#2c2c2c', '#f2c230', '#f2c230'], tyres: 1, garage: 1 },
  elettronica: { r: 'flat', col: '#7f7d78', hvac: 1, sign: ['ELETTRONICA', '#1d3550', '#7fd0ff'] },
  abbigliamento: { r: 'hip', sign: ['ABBIGLIAMENTO', '#5a2d4a', '#fff'], aw: ['#5a2d4a', '#e8dfe6'] },
  panetteria: { r: 'hip', sign: ['PANETTERIA', '#7a4f25', '#fff3d6'], aw: ['#c98a3a', '#f3e6c8'] },
  macelleria: { r: 'hip', sign: ['MACELLERIA', '#8a1f1f', '#fff'], aw: ['#8a1f1f', '#efe7e0'] },
  vivaio: { r: 'glass', sign: ['VIVAIO', '#3f7a3a', '#fff'] },
  agrario: { r: 'metal', sign: ['CONSORZIO AGRARIO', '#4a6a2a', '#fff'], garage: 1 },
  posta: { r: 'flat', col: '#8d887f', sign: ['UFFICIO POSTALE', '#f2c230', '#1d3a7a'], hvac: 1 },
  banca: { r: 'flat', col: '#7d7972', sign: ['BANCA', '#123d35', '#e9d9a8', '#b08d3a'], hvac: 1 },
  centro: { r: 'metal', roofLogo: 1, sign: ['CENTRO DI ACCOGLIENZA', '#1d3f73', '#fff', '#e07a1f'], flag: 1 },
  cantiere: { crane: 1 },
  rifugio_alpino: { r: 'gable', stone: 1, chim: 1, sign: ['RIFUGIO', '#5a3b22', '#f3e3c0', '#d9b77a'], flag: 1, solar: 1 },
  baita: { r: 'gable', stone: 1, chim: 1 },
  bivacco: { r: 'barrel' },
  isola: { r: 'hip', chim: 1 }, faro: { r: 'hip', stone: 1 }, castello: { r: 'flat', stone: 1 }, osservatorio: { r: 'flat', stone: 1 }, mulino: { r: 'gable', stone: 1 },
};
export const buildingStyle = k => K[k] || { r: 'hip' };

const TERRACOTTA = ['#9a4b32', '#a65a3b', '#8e4630', '#93533b', '#7f4a3c', '#a2604a'];

// mescola un colore verso il bianco (f>0) o il nero (f<0)
const cache = new Map();
export function shade(hex, f) {
  const key = hex + f; let v = cache.get(key); if (v) return v;
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = f < 0 ? 0 : 255, p = Math.abs(f);
  r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
  v = `rgb(${r},${g},${b})`; cache.set(key, v); return v;
}
const poly = (c, pts) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); };

// ---------- tetto a padiglione / a capanna ----------
function pitched(c, x, y, w, h, col, s, seed, gable, metal, stone) {
  const horiz = w >= h, half = (horiz ? h : w) / 2;
  // facce: [punti, luce, orientamento delle file di tegole]
  let faces;
  if (horiz) {
    const a = gable ? 0 : half;
    faces = [[[x, y, x + w, y, x + w - a, y + half, x + a, y + half], .1, 'v'], [[x, y + h, x + w, y + h, x + w - a, y + half, x + a, y + half], -.22, 'v']];
    if (!gable) faces.push([[x, y, x + half, y + half, x, y + h], .02, 'h'], [[x + w, y, x + w - half, y + half, x + w, y + h], -.14, 'h']);
  } else {
    const a = gable ? 0 : half;
    faces = [[[x, y, x, y + h, x + half, y + h - a, x + half, y + a], .08, 'h'], [[x + w, y, x + w, y + h, x + half, y + h - a, x + half, y + a], -.2, 'h']];
    if (!gable) faces.push([[x, y, x + w, y, x + half, y + half], .12, 'v'], [[x, y + h, x + w, y + h, x + half, y + h - half], -.24, 'v']);
  }
  const step = metal ? s * .3 : s * .28;
  for (const [pts, lum, dir] of faces) {
    c.save(); poly(c, pts); c.fillStyle = shade(col, lum); c.fill(); c.clip();
    // canali dei coppi o delle lamiere, perpendicolari alla gronda
    c.fillStyle = 'rgba(0,0,0,.13)';
    if (dir === 'v') for (let k = x; k < x + w; k += step) c.fillRect(k, y, step * .42, h);
    else for (let k = y; k < y + h; k += step) c.fillRect(x, k, w, step * .42);
    if (stone) { // piode: lastre di pietra sovrapposte
      for (let k = 0; k < w * h / (s * s) * 3; k++) {
        const r = hash(seed * 1e4 | 0, k, 13), px = x + hash(k, seed * 999 | 0, 14) * w, py = y + hash(seed * 777 | 0, k, 15) * h;
        c.fillStyle = r < .33 ? 'rgba(255,255,255,.08)' : r < .66 ? 'rgba(0,0,0,.14)' : 'rgba(120,110,90,.12)';
        c.fillRect(px, py, s * (.5 + r * .5), s * (.35 + hash(k, 2, 16) * .3));
      }
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.beginPath();
      if (dir === 'v') for (let k = y + s * .3; k < y + h; k += s * .55) { c.moveTo(x, k); c.lineTo(x + w, k + Math.sin(k) * 2); } else for (let k = x + s * .3; k < x + w; k += s * .55) { c.moveTo(k, y); c.lineTo(k + Math.sin(k) * 2, y + h); }
      c.stroke();
    } else if (!metal) { // file di tegole e tegole scolorite
      c.fillStyle = 'rgba(0,0,0,.09)';
      if (dir === 'v') for (let k = y + s * .2; k < y + h; k += s * .42) c.fillRect(x, k, w, 1);
      else for (let k = x + s * .2; k < x + w; k += s * .42) c.fillRect(k, y, 1, h);
      for (let k = 0; k < w * h / (s * s) * 1.4; k++) {
        const r = hash(seed * 1e4 | 0, k, 3); c.fillStyle = r < .5 ? 'rgba(255,230,200,.10)' : 'rgba(40,20,10,.14)';
        c.fillRect(x + hash(k, seed * 999 | 0, 1) * w, y + hash(seed * 777 | 0, k, 2) * h, step * .9, s * .4);
      }
    } else { c.fillStyle = 'rgba(255,255,255,.06)'; if (dir === 'v') for (let k = x + step * .5; k < x + w; k += step) c.fillRect(k, y, 1, h); else for (let k = y + step * .5; k < y + h; k += step) c.fillRect(x, k, w, 1); }
    c.restore();
  }
  // displuvi e colmo
  c.strokeStyle = shade(col, .28); c.lineWidth = Math.max(1.5, s * .09); c.lineCap = 'round';
  c.beginPath();
  if (horiz) { const a = gable ? 0 : half; c.moveTo(x + a, y + half); c.lineTo(x + w - a, y + half); if (!gable) { c.moveTo(x, y); c.lineTo(x + a, y + half); c.lineTo(x, y + h); c.moveTo(x + w, y); c.lineTo(x + w - a, y + half); c.lineTo(x + w, y + h); } }
  else { const a = gable ? 0 : half; c.moveTo(x + half, y + a); c.lineTo(x + half, y + h - a); if (!gable) { c.moveTo(x, y); c.lineTo(x + half, y + a); c.lineTo(x + w, y); c.moveTo(x, y + h); c.lineTo(x + half, y + h - a); c.lineTo(x + w, y + h); } }
  c.stroke(); c.lineCap = 'butt';
  // gronda
  c.strokeStyle = 'rgba(20,14,10,.55)'; c.lineWidth = Math.max(1, s * .06); c.strokeRect(x + .5, y + .5, w - 1, h - 1); c.lineWidth = 1;
}

// ---------- tetto piano con parapetto ----------
function flat(c, x, y, w, h, col, s, seed) {
  c.fillStyle = col; c.fillRect(x, y, w, h);
  // guaina: chiazze, macchie d'acqua
  for (let k = 0; k < w * h / (s * s) * .18; k++) {
    const r = hash(seed * 1e4 | 0, k, 7), px = x + hash(k, 3, seed * 1e3 | 0) * w, py = y + hash(5, k, seed * 1e3 | 0) * h;
    c.fillStyle = r < .5 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.045)'; c.beginPath(); c.ellipse(px, py, s * (.4 + r), s * (.3 + r * .7), r * 6, 0, 7); c.fill();
  }
  // ghiaietto
  for (let k = 0; k < w * h / (s * s) * 6; k++) { c.fillStyle = k & 1 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'; c.fillRect(x + hash(k, 11, seed * 1e3 | 0) * w, y + hash(13, k, seed * 1e3 | 0) * h, 1.5, 1.5); }
  // giunti della guaina
  c.fillStyle = 'rgba(0,0,0,.06)'; for (let k = x + s; k < x + w; k += s) c.fillRect(k, y, 1, h);
  // parapetto
  const p = Math.max(3, s * .28);
  c.fillStyle = shade(col, .22); c.fillRect(x, y, w, p); c.fillRect(x, y, p, h);
  c.fillStyle = shade(col, -.12); c.fillRect(x, y + h - p, w, p); c.fillRect(x + w - p, y, p, h);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + p, y + p, w - p * 2, s * .12); c.fillRect(x + p, y + p, s * .12, h - p * 2);
  c.strokeStyle = 'rgba(15,12,10,.5)'; c.strokeRect(x + .5, y + .5, w - 1, h - 1);
  return p;
}
function box3(c, x, y, w, h, col, s, hgt = .35) { // volume sul tetto con ombra
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + s * hgt, y + s * hgt * 1.2, w, h);
  c.fillStyle = col; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x, y, w, Math.max(1, h * .18));
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeRect(x + .5, y + .5, w - 1, h - 1);
}
function hvac(c, x, y, s) {
  box3(c, x, y, s * 1.6, s * 1.1, '#b9bcbd', s);
  c.fillStyle = '#5d6264'; c.beginPath(); c.arc(x + s * .55, y + s * .55, s * .38, 0, 7); c.fill();
  c.strokeStyle = '#8c9193'; c.beginPath(); for (let k = 0; k < 3; k++) { const a = k * 2.1; c.moveTo(x + s * .55, y + s * .55); c.lineTo(x + s * .55 + Math.cos(a) * s * .34, y + s * .55 + Math.sin(a) * s * .34); } c.stroke();
  c.fillStyle = '#9da1a3'; c.fillRect(x + s * 1.05, y + s * .2, s * .4, s * .7);
}
function solar(c, x, y, cols, rows, s) {
  const pw = s * .9, ph = s * 1.5;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const px = x + i * (pw + 2), py = y + j * (ph + 2);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(px + 2, py + 2, pw, ph);
    c.fillStyle = '#1f2f4a'; c.fillRect(px, py, pw, ph);
    c.strokeStyle = 'rgba(140,170,210,.45)'; c.lineWidth = .7; c.beginPath();
    for (let k = 1; k < 3; k++) { c.moveTo(px + pw * k / 3, py); c.lineTo(px + pw * k / 3, py + ph); }
    for (let k = 1; k < 5; k++) { c.moveTo(px, py + ph * k / 5); c.lineTo(px + pw, py + ph * k / 5); }
    c.stroke(); c.lineWidth = 1;
    c.fillStyle = 'rgba(255,255,255,.12)'; poly(c, [px, py, px + pw * .6, py, px, py + ph * .5]); c.fill();
  }
}
function chimney(c, x, y, s) {
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + s * .25, y + s * .32, s * .7, s * .7);
  c.fillStyle = '#7d6b5e'; c.fillRect(x, y, s * .7, s * .7);
  c.fillStyle = '#5e5047'; c.fillRect(x, y + s * .5, s * .7, s * .2);
  c.fillStyle = '#2a2320'; c.fillRect(x + s * .18, y + s * .14, s * .34, s * .3);
}
function skylight(c, x, y, s, w = .8, h = 1.1) {
  c.fillStyle = '#4a4a48'; c.fillRect(x - 1, y - 1, s * w + 2, s * h + 2);
  const gr = c.createLinearGradient(x, y, x + s * w, y + s * h); gr.addColorStop(0, '#a9c3cf'); gr.addColorStop(1, '#4f6c7a');
  c.fillStyle = gr; c.fillRect(x, y, s * w, s * h);
}
function cross(c, cx, cy, r, col, out = '#fff') {
  const a = r * .36;
  c.fillStyle = out; c.fillRect(cx - a - r * .12, cy - r - r * .12, (a + r * .12) * 2, (r + r * .12) * 2); c.fillRect(cx - r - r * .12, cy - a - r * .12, (r + r * .12) * 2, (a + r * .12) * 2);
  c.fillStyle = col; c.fillRect(cx - a, cy - r, a * 2, r * 2); c.fillRect(cx - r, cy - a, r * 2, a * 2);
}
function flag(c, x, y, s, kind) {
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + s * .9, y + s * .5, s * .25, s * .12, 0, 0, 7); c.fill();
  c.fillStyle = '#d0d0d0'; c.beginPath(); c.arc(x, y, s * .12, 0, 7); c.fill();
  const t = performance.now() / 300, fw = s * 1.3, fh = s * .8;
  const cols = ['#1e8a3e', '#f4f4f0', '#c8282e'];
  for (let k = 0; k < 3; k++) {
    c.fillStyle = cols[k]; c.beginPath();
    const x0 = x + fw * k / 3, x1 = x + fw * (k + 1) / 3, w0 = Math.sin(t + k) * s * .08, w1 = Math.sin(t + k + 1) * s * .08;
    c.moveTo(x0, y + w0); c.lineTo(x1, y + w1); c.lineTo(x1, y + fh + w1); c.lineTo(x0, y + fh + w0); c.closePath(); c.fill();
  }
  if (kind === 'carabinieri') { c.fillStyle = '#16223a'; c.fillRect(x, y + fh * .42, fw, fh * .16); }
}
function holes(c, x, y, w, h, s, destr, seed) {
  const n = Math.floor(destr * 8 * (w * h) / (s * s * 100));
  for (let k = 0; k < n; k++) {
    const cx = x + s + hash(seed * 1e4 | 0, k, 1) * (w - s * 2), cy = y + s + hash(k, seed * 1e4 | 0, 2) * (h - s * 2), r = s * (.7 + hash(k, 9, seed * 99 | 0) * 1.1);
    // tegole smosse attorno
    c.fillStyle = 'rgba(60,40,30,.45)'; for (let j = 0; j < 7; j++) { const a = j * .9 + k, d = r * (1.1 + hash(j, k, 4) * .6); c.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s * .25, s * .18); }
    c.fillStyle = '#17120f'; c.beginPath();
    for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283, d = r * (.65 + hash(j, k, seed * 77 | 0) * .45); j ? c.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .85) : c.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .85); }
    c.closePath(); c.fill();
    c.strokeStyle = '#4a3527'; c.lineWidth = Math.max(1.5, s * .1); c.beginPath(); // travi rotte
    c.moveTo(cx - r * .7, cy - r * .2); c.lineTo(cx + r * .5, cy - r * .3); c.moveTo(cx - r * .5, cy + r * .3); c.lineTo(cx + r * .2, cy + r * .25); c.stroke(); c.lineWidth = 1;
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(cx, cy, r * 1.05, 0, 7); c.stroke();
  }
}

// testo su una targa, adattato alla lunghezza disponibile
export function plate(c, cx, cy, len, s, sign, vertical) {
  const [txt, bg, fg, bd] = sign;
  let fs = s * .52; c.font = `800 ${fs}px "Barlow Condensed", sans-serif`;
  let tw = c.measureText(txt).width; const maxw = len - s * .6;
  if (tw > maxw) { fs *= maxw / tw; c.font = `800 ${fs}px "Barlow Condensed", sans-serif`; tw = maxw; }
  const pw = tw + s * .7, ph = Math.max(fs * 1.25, s * .6);
  c.save(); c.translate(cx, cy); if (vertical) c.rotate(-Math.PI / 2);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-pw / 2 + 2, -ph / 2 + 3, pw, ph);
  c.fillStyle = bg; c.beginPath(); c.roundRect(-pw / 2, -ph / 2, pw, ph, s * .1); c.fill();
  c.strokeStyle = bd || shade(bg, .35); c.lineWidth = Math.max(1, s * .06); c.stroke(); c.lineWidth = 1;
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, fs * .04);
  c.restore();
}

// insegna di un edificio reale: lungo il muro della porta, inclinata come il muro (la sagoma vera non è dritta)
export function drawRealSign(c, b, ox, oy, s) {
  const st = K[b.kind], P = b.poly; if (!st?.sign || !b.door) return;
  const dx = b.door[0] + .5, dy = b.door[1] + .5, mx = (b.x0 + b.x1 + 1) / 2, my = (b.y0 + b.y1 + 1) / 2;
  let best = null;
  for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], ex = bx - ax, ey = by - ay, l = Math.hypot(ex, ey); if (l < 4) continue;
    const t = Math.max(0, Math.min(1, ((dx - ax) * ex + (dy - ay) * ey) / (l * l))), d = Math.hypot(dx - ax - t * ex, dy - ay - t * ey);
    if (!best || d < best.d) best = { d, l, x: (ax + bx) / 2, y: (ay + by) / 2, a: Math.atan2(ey, ex) }; }
  if (!best) return;
  let nx = -Math.sin(best.a), ny = Math.cos(best.a); if (nx * (mx - best.x) + ny * (my - best.y) < 0) { nx = -nx; ny = -ny; }
  let a = best.a; if (Math.cos(a) < -.01) a += Math.PI; if (Math.abs(Math.cos(a)) < .3 && Math.sin(a) > 0) a += Math.PI; // si legge da sinistra a destra, o dal basso in alto
  c.save(); c.translate((best.x + nx * .8) * s - ox, (best.y + ny * .8) * s - oy); c.rotate(a);
  plate(c, 0, 0, best.l * s - s * 2, s * 1.5, st.sign, false); c.restore();
}

// tenda da negozio a strisce, sporgente dalla facciata
function awning(c, x0, y0, x1, y1, facing, s, cols) {
  const d = s * .9; let rx, ry, rw, rh;
  if (facing === 'top') { rx = x0; ry = y0 - d; rw = x1 - x0; rh = d; } else if (facing === 'bottom') { rx = x0; ry = y1; rw = x1 - x0; rh = d; }
  else if (facing === 'left') { rx = x0 - d; ry = y0; rw = d; rh = y1 - y0; } else { rx = x1; ry = y0; rw = d; rh = y1 - y0; }
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(rx + s * .2, ry + s * .3, rw, rh);
  const hz = facing === 'top' || facing === 'bottom', st = s * .5;
  for (let k = 0, i = 0; k < (hz ? rw : rh); k += st, i++) {
    c.fillStyle = cols[i & 1];
    if (hz) c.fillRect(rx + k, ry, Math.min(st, rw - k), rh); else c.fillRect(rx, ry + k, rw, Math.min(st, rh - k));
  }
  const g = hz ? c.createLinearGradient(0, ry, 0, ry + rh) : c.createLinearGradient(rx, 0, rx + rw, 0);
  const near = facing === 'top' || facing === 'left';
  g.addColorStop(near ? 1 : 0, 'rgba(255,255,255,.18)'); g.addColorStop(near ? 0 : 1, 'rgba(0,0,0,.25)');
  c.fillStyle = g; c.fillRect(rx, ry, rw, rh);
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(rx + .5, ry + .5, rw - 1, rh - 1);
}

// gru da cantiere
function crane(c, x, y, w, h, s, seed) {
  const mx = x + w * .2, my = y + h * .75, a = -0.6 + seed * 1.2 + Math.sin(performance.now() / 9000) * .05, L = Math.max(w, h) * 1.1;
  const ex = mx + Math.cos(a) * L, ey = my + Math.sin(a) * L, bx = mx - Math.cos(a) * L * .3, by = my - Math.sin(a) * L * .3;
  c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = s * .45; c.beginPath(); c.moveTo(bx + s * 2.2, by + s * 2.8); c.lineTo(ex + s * 2.2, ey + s * 2.8); c.stroke();
  c.strokeStyle = '#d9a920'; c.lineWidth = s * .4; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke();
  c.strokeStyle = '#8a6a12'; c.lineWidth = 1; c.beginPath();
  for (let t = 0; t < 1; t += .04) { const px = bx + (ex - bx) * t, py = by + (ey - by) * t, nx = -Math.sin(a) * s * .18, ny = Math.cos(a) * s * .18; c.moveTo(px + nx, py + ny); c.lineTo(px - nx + (ex - bx) * .04, py - ny + (ey - by) * .04); } c.stroke();
  c.fillStyle = '#6a6a6a'; c.fillRect(bx - s * .6, by - s * .6, s * 1.2, s * 1.2);
  c.fillStyle = '#e0b52a'; c.fillRect(mx - s * .55, my - s * .55, s * 1.1, s * 1.1); c.strokeStyle = '#7a5d10'; c.strokeRect(mx - s * .55, my - s * .55, s * 1.1, s * 1.1);
  c.fillStyle = '#c9c4b0'; c.fillRect(mx + s * .2, my - s * .9, s * .7, s * .55);
  const hx = mx + Math.cos(a) * L * .7, hy = my + Math.sin(a) * L * .7; c.strokeStyle = '#333'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + s * .2, hy + s * .2); c.stroke();
  c.lineWidth = 1;
}

// Disegna il tetto (e ciò che sta sulla facciata) di un edificio.
// px, py: posizione del giocatore in pixel schermo (per rendere trasparente la pensilina del distributore)
export function drawBuildingTop(c, b, ox, oy, s, destr, snowy) {
  const st = K[b.kind] || { r: 'hip' }, seed = b.seed ?? hash(b.x0, b.y0, 41);
  const x = b.x0 * s - ox, y = b.y0 * s - oy, w = (b.x1 - b.x0 + 1) * s, h = (b.y1 - b.y0 + 1) * s;
  if (st.crane) { crane(c, x, y, w, h, s, seed); return; }
  // ombra portata (morbida)
  const hgt = { condominio: 1.9, ospedale: 1.6, scuola: 1.2, municipio: 1.2, chiesa: 1.5, capannone: 1.2, supermercato: 1.1, brico: 1.2 }[b.kind] || 1;
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + s * .45 * hgt, y + s * .6 * hgt, w + s * .2, h + s * .1);
  c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + s * .25 * hgt, y + s * .35 * hgt, w, h);
  const f = b.facing || 'top';
  if (st.r === 'hip' || st.r === 'gable') {
    const col = b.kind === 'maneggio' ? '#9c3426' : st.metal ? '#8a6248' : st.old ? TERRACOTTA[(seed * 3 | 0) + 3] : TERRACOTTA[seed * TERRACOTTA.length | 0];
    pitched(c, x, y, w, h, st.stone ? ['#6f6c66', '#66635e', '#77736b'][seed * 3 | 0] : b.kind === 'fienile' ? '#7a6a5a' : col, s, seed, st.r === 'gable', st.metal, st.stone);
    const horiz = w >= h;
    if (st.chim) chimney(c, horiz ? x + w * (.25 + seed * .4) : x + w * .22, horiz ? y + h * .2 : y + h * (.3 + seed * .3), s);
    if (st.chim && seed > .5) chimney(c, horiz ? x + w * .72 : x + w * .62, horiz ? y + h * .62 : y + h * .7, s);
    if (st.sky && seed < st.sky) { skylight(c, horiz ? x + w * .4 : x + w * .15, horiz ? y + h * .12 : y + h * .5, s); skylight(c, horiz ? x + w * .55 : x + w * .15, horiz ? y + h * .12 : y + h * .35, s); }
    if (st.solar && hash(seed * 1e3 | 0, 2) < st.solar) { // pannelli sulla falda a sud (in basso)
      if (horiz) solar(c, x + w * .3, y + h * .58, Math.max(2, (w * .4) / (s * .95) | 0), 1, s);
      else solar(c, x + w * .58, y + h * .35, 1, Math.max(1, (h * .3) / (s * 1.55) | 0), s);
    }
  } else if (st.r === 'barrel') { // bivacco: botte di lamiera rossa
    const horiz = w >= h, r2 = s * .45;
    const gr = horiz ? c.createLinearGradient(0, y, 0, y + h) : c.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, '#7a1d14'); gr.addColorStop(.3, '#e0523c'); gr.addColorStop(.45, '#f07a62'); gr.addColorStop(1, '#6a1810');
    c.fillStyle = gr; c.beginPath(); c.roundRect(x, y, w, h, r2); c.fill();
    c.fillStyle = 'rgba(0,0,0,.25)'; for (let k = (horiz ? x : y) + s * .5; k < (horiz ? x + w : y + h); k += s * .5) horiz ? c.fillRect(k, y + 2, 1.5, h - 4) : c.fillRect(x + 2, k, w - 4, 1.5);
    c.strokeStyle = '#3a0d08'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x + .5, y + .5, w - 1, h - 1, r2); c.stroke(); c.lineWidth = 1;
    // cavi d'ancoraggio
    c.strokeStyle = 'rgba(40,40,40,.8)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - s * .8, y - s * .8); c.moveTo(x + w, y); c.lineTo(x + w + s * .8, y - s * .8); c.moveTo(x, y + h); c.lineTo(x - s * .8, y + h + s * .8); c.moveTo(x + w, y + h); c.lineTo(x + w + s * .8, y + h + s * .8); c.stroke();
    c.fillStyle = '#f2c230'; c.font = `800 ${s * .45}px "Barlow Condensed", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BIVACCO', x + w / 2, y + h / 2);
  } else if (st.r === 'church') {
    pitched(c, x, y, w, h, '#a0603f', s, seed, true, false);
    // campanile sul lato della facciata
    const ts = Math.min(w, h) * .32, tx = f === 'left' ? x - ts * .3 : f === 'right' ? x + w - ts * .7 : x + w * .78 - ts / 2, ty = f === 'top' ? y - ts * .3 : f === 'bottom' ? y + h - ts * .7 : y + h * .15;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(tx + s * 1.6, ty + s * 2, ts, ts);
    c.fillStyle = '#cdbfa6'; c.fillRect(tx - s * .15, ty - s * .15, ts + s * .3, ts + s * .3);
    const cx = tx + ts / 2, cy = ty + ts / 2;
    const tris = [[tx, ty, tx + ts, ty, .12], [tx + ts, ty, tx + ts, ty + ts, -.15], [tx + ts, ty + ts, tx, ty + ts, -.25], [tx, ty + ts, tx, ty, .04]];
    for (const [ax, ay, bx2, by2, l] of tris) { c.fillStyle = shade('#8f5a3c', l); poly(c, [ax, ay, bx2, by2, cx, cy]); c.fill(); }
    c.strokeStyle = '#3a2a20'; c.beginPath(); c.moveTo(cx - s * .5, cy); c.lineTo(cx + s * .5, cy); c.moveTo(cx, cy - s * .7); c.lineTo(cx, cy + s * .4); c.lineWidth = Math.max(2, s * .12); c.stroke(); c.lineWidth = 1;
    // croce sul colmo e rosone in facciata
    const rx = f === 'left' || f === 'right' ? (f === 'left' ? x + w * .15 : x + w * .85) : x + w / 2, ry = f === 'top' ? y + h * .1 : f === 'bottom' ? y + h * .9 : y + h / 2;
    c.fillStyle = '#e8e0cf'; c.fillRect(rx - s * .12, ry - s * .5, s * .24, s); c.fillRect(rx - s * .35, ry - s * .25, s * .7, s * .22);
  } else if (st.r === 'metal') {
    const col = b.kind === 'brico' ? '#9a9a96' : b.kind === 'officina' ? '#7f8388' : '#8d9195';
    c.fillStyle = col; c.fillRect(x, y, w, h);
    const horiz = w < h, step = s * .34;
    c.fillStyle = 'rgba(0,0,0,.16)'; if (horiz) for (let k = y; k < y + h; k += step) c.fillRect(x, k, w, step * .45); else for (let k = x; k < x + w; k += step) c.fillRect(k, y, step * .45, h);
    c.fillStyle = 'rgba(255,255,255,.07)'; if (horiz) for (let k = y + step * .55; k < y + h; k += step) c.fillRect(x, k, w, 1); else for (let k = x + step * .55; k < x + w; k += step) c.fillRect(k, y, 1, h);
    // lucernari in policarbonato
    c.fillStyle = 'rgba(210,225,220,.55)';
    if (horiz) for (let k = x + s * 2.5; k < x + w - s * 2; k += s * 4) c.fillRect(k, y + s, s * .9, h - s * 2); else for (let k = y + s * 2.5; k < y + h - s * 2; k += s * 4) c.fillRect(x + s, k, w - s * 2, s * .9);
    // ruggine
    for (let k = 0; k < 5; k++) { c.fillStyle = 'rgba(120,60,30,.18)'; c.beginPath(); c.ellipse(x + hash(k, seed * 1e3 | 0) * w, y + hash(seed * 1e3 | 0, k) * h, s * 1.2, s * .7, 0, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.08)'; if (horiz) c.fillRect(x, y, w / 2, h); else c.fillRect(x, y, w, h / 2);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); if (horiz) { c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); } else { c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); } c.stroke(); c.lineWidth = 1;
    c.strokeStyle = 'rgba(15,12,10,.5)'; c.strokeRect(x + .5, y + .5, w - 1, h - 1);
  } else if (st.r === 'glass') {
    c.fillStyle = 'rgba(200,225,210,.72)'; c.fillRect(x, y, w, h);
    for (let k = 0; k < w * h / (s * s) * .4; k++) { c.fillStyle = k & 1 ? 'rgba(70,120,60,.4)' : 'rgba(110,150,80,.35)'; c.beginPath(); c.arc(x + hash(k, seed * 1e3 | 0, 1) * w, y + hash(seed * 1e3 | 0, k, 2) * h, s * (.2 + hash(k, 3) * .3), 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(240,250,245,.8)'; c.lineWidth = 1; c.beginPath();
    for (let k = x; k <= x + w; k += s * 1.5) { c.moveTo(k, y); c.lineTo(k, y + h); }
    c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x, y, w, h / 2);
    c.strokeStyle = '#d8dfdb'; c.lineWidth = 2; c.strokeRect(x + 1, y + 1, w - 2, h - 2); c.lineWidth = 1;
  } else { // tetto piano
    const p = flat(c, x, y, w, h, st.col || '#8a867e', s, seed);
    const ix = x + p + s * .4, iy = y + p + s * .4, iw = w - 2 * p - s * .8, ih = h - 2 * p - s * .8;
    if (st.band) { c.fillStyle = st.band; c.fillRect(x, y, w, p); c.fillRect(x, y + h - p, w, p); c.fillRect(x, y, p, h); c.fillRect(x + w - p, y, p, h); }
    if (st.sky) for (let j = iy + s * 1.5; j < iy + ih - s * 1.5; j += s * 3) for (let i = ix + s; i < ix + iw - s * 1.2; i += s * 2.6) skylight(c, i, j, s, 1.4, 1.4);
    if (st.heli) { // eliporto
      const r = Math.min(iw, ih) * .26, hx = ix + iw * .7, hy = iy + ih * .62;
      c.fillStyle = '#4b4f52'; c.beginPath(); c.arc(hx, hy, r, 0, 7); c.fill();
      c.strokeStyle = '#e9e6dc'; c.lineWidth = Math.max(2, s * .16); c.beginPath(); c.arc(hx, hy, r * .82, 0, 7); c.stroke();
      c.fillStyle = '#e9e6dc'; c.font = `800 ${r * 1.1}px "Barlow Condensed", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H', hx, hy + r * .05); c.lineWidth = 1;
    }
    if (st.stair) { box3(c, ix + iw * .4, iy + ih * .35, s * 2.6, s * 2.2, shade(st.col || '#8a867e', .12), s, .8); }
    const nh = st.hvac || 0;
    for (let k = 0; k < nh; k++) hvac(c, ix + iw * (.08 + hash(k, seed * 1e3 | 0, 5) * .55), iy + ih * (k % 2 ? .1 : .72), s);
    if (st.solar && hash(seed * 1e3 | 0, 2) < st.solar) solar(c, ix + iw * .1, iy + ih * .3, Math.max(2, (iw * .35) / (s * .95) | 0), Math.max(1, Math.min(2, (ih * .3) / (s * 1.55) | 0)), s);
    if (st.ant) { c.strokeStyle = '#3a3a3a'; c.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const ax = ix + iw * (.2 + k * .17), ay = iy + ih * .2; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + s * .7, ay); c.moveTo(ax + s * .35, ay - s * .25); c.lineTo(ax + s * .35, ay + s * .25); c.stroke(); } c.lineWidth = 1; }
    if (st.mast) { const ax = ix + iw * .85, ay = iy + ih * .25; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = s * .2; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + s * 3, ay + s * 3.6); c.stroke(); c.fillStyle = '#b0b0b0'; c.beginPath(); c.arc(ax, ay, s * .3, 0, 7); c.fill(); c.strokeStyle = '#d32f2f'; c.lineWidth = 2; c.beginPath(); c.arc(ax, ay, s * .5, 0, 7); c.stroke(); c.lineWidth = 1; }
    if (st.roofCross) { const r = Math.min(iw, ih) * (st.heli ? .14 : .2); cross(c, ix + iw * (st.heli ? .25 : .5), iy + ih * (st.heli ? .35 : .5), r, st.roofCross); }
    if (st.roofLogo && st.sign) { c.save(); c.globalAlpha = .9; plate(c, x + w / 2, y + h * .55, Math.min(w * .7, s * 12), s * 1.8, st.sign); c.restore(); }
    if (st.shelter) { const r = s * .9, hx = ix + iw * .25, hy = iy + ih * .55; c.fillStyle = '#e1c43c'; c.beginPath(); c.arc(hx, hy, r, 0, 7); c.fill(); c.fillStyle = '#222'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(hx, hy); c.arc(hx, hy, r * .85, k * 2.094 - .52 - Math.PI / 2, k * 2.094 + .52 - Math.PI / 2); c.fill(); } c.fillStyle = '#e1c43c'; c.beginPath(); c.arc(hx, hy, r * .22, 0, 7); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(hx, hy, r * .14, 0, 7); c.fill(); }
  }
  if (st.roofCross && st.r !== 'flat') cross(c, x + w / 2, y + h / 2, Math.min(w, h) * .13, st.roofCross);
  if (snowy && st.r !== 'barrel') { // neve sul tetto, più sottile sui bordi
    c.fillStyle = 'rgba(236,240,242,.82)'; c.fillRect(x + s * .25, y + s * .25, w - s * .5, h - s * .5);
    for (let k = 0; k < w * h / (s * s) * .6; k++) { c.fillStyle = 'rgba(190,200,210,.35)'; c.beginPath(); c.ellipse(x + hash(k, seed * 1e3 | 0, 21) * w, y + hash(seed * 1e3 | 0, k, 22) * h, s * .6, s * .3, 0, 0, 7); c.fill(); }
    if (st.chim) { c.fillStyle = '#4a3f38'; c.fillRect(x + w * .3, y + h * .3, s * .55, s * .55); }
  } else if (snowy) { c.fillStyle = 'rgba(240,244,246,.6)'; c.fillRect(x + s * .4, y + s * .1, w - s * .8, h * .3); }
  holes(c, x, y, w, h, s, destr, seed);

  // ---- facciata: tende, insegne, croci, bandiere ----
  const hz = f === 'top' || f === 'bottom';
  const fx0 = x + s, fx1 = x + w - s, fy0 = y + s, fy1 = y + h - s;
  if (st.canopy) { // pensilina d'ingresso
    const cw = Math.min((hz ? w : h) * .5, s * 8), d = s * 1.6, mid = hz ? (b.door[0] + .5 + (b.door[2] - 1) / 2) * s - ox : (b.door[1] + .5 + (b.door[2] - 1) / 2) * s - oy;
    let rx, ry, rw, rh; if (f === 'top') [rx, ry, rw, rh] = [mid - cw / 2, y - d, cw, d]; else if (f === 'bottom') [rx, ry, rw, rh] = [mid - cw / 2, y + h, cw, d]; else if (f === 'left') [rx, ry, rw, rh] = [x - d, mid - cw / 2, d, cw]; else [rx, ry, rw, rh] = [x + w, mid - cw / 2, d, cw];
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(rx + s * .4, ry + s * .5, rw, rh);
    c.fillStyle = '#d8d6d0'; c.fillRect(rx, ry, rw, rh); c.fillStyle = st.canopy; if (hz) c.fillRect(rx, f === 'top' ? ry : ry + rh - s * .35, rw, s * .35); else c.fillRect(f === 'left' ? rx : rx + rw - s * .35, ry, s * .35, rh);
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeRect(rx + .5, ry + .5, rw - 1, rh - 1);
  }
  if (st.aw) { // tende sulle vetrine, interrotte sopra la porta
    const dc = hz ? (b.door[0] + .5) * s - ox : (b.door[1] + .5) * s - oy;
    if (hz) { awning(c, fx0, y, dc - s * .8, y + h, f, s, st.aw); awning(c, dc + s * .8, y, fx1, y + h, f, s, st.aw); }
    else { awning(c, x, fy0, x + w, dc - s * .8, f, s, st.aw); awning(c, x, dc + s * .8, x + w, fy1, f, s, st.aw); }
  }
  if (st.garage) { // portoni a strisce
    const n = b.door[2] || 1;
    for (let k = 0; k < n; k++) {
      const gx = (b.door[0] + (hz ? k : 0)) * s - ox, gy = (b.door[1] + (hz ? 0 : k)) * s - oy;
      c.fillStyle = b.kind === 'pompieri' ? '#b3261e' : '#c9a227'; c.fillRect(gx, gy, s, s);
      c.fillStyle = 'rgba(255,255,255,.55)'; for (let j = 0; j < 4; j++) hz ? c.fillRect(gx, gy + j * s / 4, s, s * .07) : c.fillRect(gx + j * s / 4, gy, s * .07, s);
    }
  }
  if (st.sign && !st.roofLogo && !(b.poly && b.kind === 'armeria' && !b.scelta)) { // insegna sul bordo del tetto, lato strada
    const vertical = !hz, len = hz ? w - s * 2 : h - s * 2;
    const dc = hz ? (b.door[0] + .5) * s - ox : (b.door[1] + .5) * s - oy;
    const along = hz ? (Math.abs(dc - (x + w / 2)) < s * 2 ? x + w / 2 : x + w / 2) : y + h / 2;
    if (f === 'top') plate(c, along, y + s * .55, len, s, st.sign, false);
    else if (f === 'bottom') plate(c, along, y + h - s * .55, len, s, st.sign, false);
    else if (f === 'left') plate(c, x + s * .55, along, len, s, st.sign, true);
    else plate(c, x + w - s * .55, along, len, s, st.sign, true);
  } else if (st.sign && st.roofLogo) {
    const len = (hz ? w : h) * .5;
    // al centro di accoglienza la tettoia coprirebbe l'insegna: sta di fianco alla porta
    if (f === 'top') plate(c, x + w / 2, y + s * .55, len, s, st.sign); else if (f === 'bottom') plate(c, x + w * (b.kind === 'centro' ? .25 : .5), y + h - s * .55, len, s, st.sign);
    else if (f === 'left') plate(c, x + s * .55, y + h / 2, len, s, st.sign, true); else plate(c, x + w - s * .55, y + h / 2, len, s, st.sign, true);
  }
  if (st.pcross) { // croce luminosa a bandiera sull'angolo della facciata
    const r = s * .55;
    const [cx, cy] = f === 'top' ? [x + s * .9, y - s * .55] : f === 'bottom' ? [x + w - s * .9, y + h + s * .55] : f === 'left' ? [x - s * .55, y + s * .9] : [x + w + s * .55, y + h - s * .9];
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(cx - r + s * .3, cy - r + s * .4, r * 2, r * 2);
    cross(c, cx, cy, r, st.pcross, '#e8efe9');
  }
  if (st.flag) { const [fx, fy] = f === 'top' ? [x + w - s * 2.6, y - s * .2] : f === 'bottom' ? [x + s * 1.2, y + h + s * .2] : f === 'left' ? [x - s * .2, y + h - s * 1.5] : [x + w + s * .2, y + s * 1.5]; flag(c, fx, fy, s, b.kind); }
  if (st.tyres) { const [tx, ty] = f === 'top' ? [x + w + s * .7, y + s * .8] : [x - s * .7, y + s * .8]; for (let k = 0; k < 4; k++) { c.fillStyle = '#1c1c1c'; c.beginPath(); c.arc(tx + (k % 2) * s * .2, ty + k * s * .75, s * .42, 0, 7); c.fill(); c.fillStyle = '#4a4a4a'; c.beginPath(); c.arc(tx + (k % 2) * s * .2, ty + k * s * .75, s * .17, 0, 7); c.fill(); } }
  if (st.carts && f === 'top') { const cx0 = x + w - s * 5, cy0 = y - s * 2.2; for (let k = 0; k < 6; k++) { c.strokeStyle = '#a8adb0'; c.lineWidth = 1; c.strokeRect(cx0 + k * s * .32, cy0, s * .7, s * 1.1); } c.fillStyle = '#c0392b'; c.fillRect(cx0 - s * .2, cy0 - s * .25, s * 2.6, s * .2); }
  if (st.tables) { const ty = f === 'top' ? y - s * 1.7 : f === 'bottom' ? y + h + s * 1.7 : null; if (ty != null) for (let k = 0; k < 2; k++) { const tx = x + s * (2 + k * 3); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(tx + 2, ty + 3, s * .45, 0, 7); c.fill(); c.fillStyle = '#d9d2c2'; c.beginPath(); c.arc(tx, ty, s * .45, 0, 7); c.fill(); c.fillStyle = '#6a6a6a'; for (const a of [0, 2.1, 4.2]) c.fillRect(tx + Math.cos(a) * s * .7 - s * .16, ty + Math.sin(a) * s * .7 - s * .16, s * .32, s * .32); } }
}

// pensilina del distributore sopra le pompe
export function drawCanopy(c, b, ox, oy, s, pl) {
  const [a, bb, cc, d] = b.canopy, x = a * s - ox, y = bb * s - oy, w = (cc - a + 1) * s, h = (d - bb + 1) * s;
  const under = pl && pl[0] > x && pl[0] < x + w && pl[1] > y && pl[1] < y + h;
  c.save(); if (under) c.globalAlpha = .3;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + s * .8, y + s, w, h);
  c.fillStyle = '#e4e3de'; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(0,0,0,.06)'; for (let k = x + s; k < x + w; k += s) c.fillRect(k, y, 1, h);
  c.fillStyle = '#1d5f8a'; c.fillRect(x, y, w, s * .35); c.fillRect(x, y + h - s * .35, w, s * .35);
  c.fillStyle = '#e1b12c'; c.fillRect(x, y + s * .35, w, s * .12); c.fillRect(x, y + h - s * .47, w, s * .12);
  plate(c, x + w / 2, y + h / 2, w * .6, s, ['CARBURANTI', '#1d5f8a', '#fff', '#e1b12c']);
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.strokeRect(x + .5, y + .5, w - 1, h - 1);
  c.restore();
}
