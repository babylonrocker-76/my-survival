// Illustrazioni animate dell'antefatto. Ogni scena: (c, w, h, t) con t = secondi dall'inizio del pannello.
import { STRIKES } from './data.js';
const TAU = Math.PI * 2;
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - (1 - x) ** 3;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
function rnd(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }

// ---------- mappa notturna (luci delle città) ----------
const CITIES = [
  ['Londra', -0.12, 51.5, 3], ['Parigi', 2.35, 48.86, 3], ['Madrid', -3.7, 40.4, 3], ['Barcellona', 2.17, 41.39, 2], ['Lisbona', -9.14, 38.72, 2], ['Roma', 12.5, 41.9, 3],
  ['Milano', 9.19, 45.46, 3], ['Torino', 7.69, 45.07, 2], ['Genova', 8.95, 44.4, 2], ['Venezia', 12.32, 45.44, 2], ['Firenze', 11.26, 43.77, 2], ['Napoli', 14.27, 40.85, 2], ['Bologna', 11.34, 44.49, 2],
  ['Berlino', 13.4, 52.52, 3], ['Monaco', 11.58, 48.14, 2], ['Vienna', 16.37, 48.21, 2], ['Zurigo', 8.54, 47.37, 2], ['Bruxelles', 4.35, 50.85, 2], ['Amsterdam', 4.9, 52.37, 2], ['Varsavia', 21.0, 52.23, 2],
  ['Praga', 14.42, 50.08, 2], ['Budapest', 19.04, 47.5, 2], ['Atene', 23.73, 37.98, 2], ['Istanbul', 28.98, 41.0, 3], ['Ankara', 32.85, 39.93, 2], ['Bucarest', 26.1, 44.43, 2], ['Belgrado', 20.46, 44.79, 2],
  ['Kiev', 30.52, 50.45, 2], ['Mosca', 37.62, 55.75, 3], ['Il Cairo', 31.24, 30.04, 3], ['Alessandria', 29.9, 31.2, 2], ['Tel Aviv', 34.78, 32.08, 2], ['Gerusalemme', 35.21, 31.77, 2], ['Haifa', 34.99, 32.79, 1],
  ['Beirut', 35.5, 33.89, 2], ['Damasco', 36.29, 33.51, 2], ['Amman', 35.93, 31.95, 2], ['Baghdad', 44.36, 33.31, 3], ['Teheran', 51.39, 35.69, 3], ['Riad', 46.72, 24.71, 2], ['Isfahan', 51.67, 32.65, 2],
  ['Tunisi', 10.18, 36.8, 2], ['Algeri', 3.06, 36.75, 2], ['Marsiglia', 5.37, 43.3, 2], ['Lione', 4.83, 45.76, 2], ['Amburgo', 9.99, 53.55, 2], ['Sofia', 23.32, 42.7, 2], ['Palermo', 13.36, 38.12, 2],
  ['Bari', 16.87, 41.12, 1], ['Siviglia', -5.98, 37.39, 2], ['Valencia', -0.38, 39.47, 2], ['Copenaghen', 12.57, 55.68, 2], ['Stoccolma', 18.07, 59.33, 2], ['Minsk', 27.56, 53.9, 2], ['Izmir', 27.14, 38.42, 2],
  ['Tabriz', 46.29, 38.08, 2], ['Mashhad', 59.6, 36.3, 2], ['Kuwait', 47.98, 29.37, 2], ['Gedda', 39.17, 21.49, 2], ['Mosul', 43.13, 36.34, 1], ['Aleppo', 37.16, 36.2, 2], ['Odessa', 30.73, 46.48, 2],
];

// ---------- geografia semplificata (lon, lat) ----------
const SEAS = [
  [[-5.6,36],[-4.4,36.7],[-2.1,36.7],[-0.5,38.3],[0.2,38.8],[-0.3,39.5],[0.9,41],[3.2,41.9],[3,43.3],[4.8,43.4],[6.6,43.1],[7.5,43.8],[8.9,44.4],[10.2,43.9],[10.5,42.9],[11.1,42.4],[12.4,41.7],[13.6,41.2],[14.3,40.8],[15.6,40],[15.6,38.2],[16.1,37.9],[16.6,38.4],[17.1,38.9],[16.6,39.6],[17.2,40.4],[18.5,40.1],[18,40.6],[16.9,41.2],[15.9,41.9],[14,42.8],[13.6,43.5],[12.4,44.2],[12.3,45.3],[13,45.7],[13.7,45.6],[13.6,45.1],[14.5,45.2],[15.2,44.3],[16.4,43.5],[18,42.7],[19.4,41.9],[19.5,40.5],[20.1,39.5],[21.1,38.3],[21.6,37],[22.6,36.4],[23.2,36.4],[23,37.5],[24,37.7],[23.5,38.5],[22.9,40.5],[23.9,40.4],[24.4,40.9],[26,40.8],[26.7,40.4],[26.2,39.9],[26.7,39.3],[26.9,38.4],[27.3,37.4],[28,36.8],[29.7,36.2],[30.6,36.8],[32.5,36.1],[34,36.3],[35.9,36.7],[35.8,35.8],[35.9,34.5],[35.5,33.9],[35,32.8],[34.6,31.8],[34.2,31.3],[32.3,31.2],[31,31.6],[29.9,31.2],[25.2,31.6],[23,32.6],[21,32.8],[20,31],[19,30.3],[15.4,31.6],[13,32.9],[11.5,33.1],[10.1,33.8],[10.4,34.6],[11.1,35.2],[10.5,36.1],[11.1,36.9],[10.2,37.2],[8.6,36.9],[5,36.8],[1,36.5],[-2,35.1],[-5.3,35.9]],
  [[28,41.6],[29,41.2],[31.4,41.2],[33.5,42],[35.2,42],[38,41],[41.5,41.5],[41.6,42.6],[39.8,43.6],[37.5,44.7],[36.6,45.3],[35.4,45],[33.5,44.5],[32.5,45.4],[33.6,46],[31.5,46.6],[30.2,45.8],[29.6,45.2],[28.6,44.3],[27.9,43]],
  [[47,44.9],[48.8,46.3],[51.2,47],[53,46.7],[53.2,45],[51.2,44.5],[52.8,41.7],[54,40.5],[53.8,38],[54,37.3],[51.5,36.8],[49,37.6],[48.9,38.4],[49.5,40.2],[48.5,42],[47.5,43]],
  [[48,30],[49.5,29.9],[50.8,28.8],[51.5,27.9],[53.5,26.7],[56.3,27.1],[57.5,25.5],[60,25],[60,20],[55.5,22],[54,24.1],[52,24],[51.4,25.3],[50.8,24.8],[50.1,26.2],[49.4,27],[48.4,28.4]],
  [[32.6,29.9],[33.2,28.4],[34,26.6],[35.6,23.9],[37.2,21],[38.5,18],[40.5,15],[42.5,15],[41,18],[39.1,21.5],[38.2,24],[36.6,25.8],[35.2,28],[34.6,29.5],[34.4,28],[33.6,28.2]],
  [[-30,20],[-30,70],[5,70],[8,58],[10.5,57.5],[8.5,55],[8.5,53.6],[5,53.4],[4,51.8],[1.6,51],[-1.6,49.7],[-4.7,48.4],[-1.2,46.2],[-1.8,43.4],[-8,43.7],[-9.3,43],[-8.8,41],[-9.5,38.8],[-8.8,37],[-6.3,36.8],[-5.6,36],[-5.9,35.8],[-6.8,34],[-9.8,30.5],[-13,27.6],[-17,21]],
  [[10,54.4],[12.5,54.4],[14.2,53.9],[18.5,54.8],[21,55],[21.2,56.8],[23.9,57],[24.3,57.9],[23.4,59.2],[29.9,59.9],[26,60.4],[22.9,59.8],[21.3,60.8],[21.3,63],[25.4,65],[21,65],[17.5,62.5],[18.9,60.1],[16.5,57],[16,56],[14,55.4],[12.7,56],[10.6,57.6],[10,55]],
];
const ISLES = [
  [[12.4,38],[13.3,38.2],[15.6,38.3],[15.1,37],[14.3,37],[12.6,37.6]],
  [[8.2,41],[9.2,41.2],[9.8,40.5],[9.6,39.1],[9,39],[8.4,39],[8.4,40.6]],
  [[8.6,42.9],[9.4,43],[9.5,42],[9.2,41.4],[8.7,41.7]],
  [[23.5,35.5],[26.3,35.3],[26.1,35],[24.8,34.9],[23.5,35.2]],
  [[32.3,35],[34.6,35.7],[34,35],[33,34.6]],
  [[-5.7,50],[1.4,51.2],[1.7,52.7],[0.2,53.5],[-1.6,55.6],[-2,57.6],[-3,58.6],[-5,58.6],[-6.2,56.7],[-4.9,55],[-3,53.4],[-4.7,52.8],[-5.2,51.7],[-3,51.5]],
  [[-6,52.2],[-6.2,53.9],[-5.8,55.2],[-8.2,55.2],[-10,54.2],[-9.9,51.8],[-8.5,51.6]],
];
const geoPath = polys => { const p = new Path2D(); for (const poly of polys) { poly.forEach(([lo, la], i) => i ? p.lineTo(lo, -la) : p.moveTo(lo, -la)); p.closePath(); } return p; };
const SEA_P = geoPath(SEAS), ISLE_P = geoPath(ISLES);
const onLand = (() => { const cx = document.createElement('canvas').getContext('2d'); return (lon, lat) => !cx.isPointInPath(SEA_P, lon, -lat, 'nonzero') || cx.isPointInPath(ISLE_P, lon, -lat); })();
const DOTS = (() => { // costellazioni di luci attorno alle città
  const R = rnd(42), out = [];
  for (const [, lon, lat, r] of CITIES) for (let k = 0; k < 18 * r; k++) { const a = R() * TAU, d = (R() ** 1.8) * r * 1.4; out.push([lon + Math.cos(a) * d * 1.3, lat + Math.sin(a) * d, 0.25 + R() * 0.75]); }
  for (let k = 0; k < 2600; k++) { const lo = -10 + R() * 62, la = 28 + R() * 30; if (onLand(lo, la)) out.push([lo, la, R() * 0.35]); } // campagna sparsa
  return out.filter(([lo, la, b]) => b < .35 ? true : onLand(lo, la) || Math.random() < .3);
})();
function mapProj(view, w, h) { const [lon0, lat0, lon1, lat1] = view; return (lon, lat) => [(lon - lon0) / (lon1 - lon0) * w, (lat1 - lat) / (lat1 - lat0) * h]; }
function nightMap(c, w, h, view, dim = 1, killed = []) {
  const P = mapProj(view, w, h);
  const g = c.createRadialGradient(w * .5, h * .55, 0, w * .5, h * .55, w * .8); g.addColorStop(0, '#0d1622'); g.addColorStop(1, '#04070b');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  // mari e coste
  const [lon0, lat0, lon1, lat1] = view, sx = w / (lon1 - lon0), sy = h / (lat1 - lat0);
  c.save(); c.scale(sx, sy); c.translate(-lon0, lat1);
  c.fillStyle = 'rgba(2,4,8,.82)'; c.fill(SEA_P);
  c.fillStyle = '#0c141d'; c.fill(ISLE_P);
  c.lineJoin = 'round'; c.lineWidth = 1.3 / sx; c.strokeStyle = `rgba(110,150,190,${.28 * dim})`; c.stroke(SEA_P); c.stroke(ISLE_P);
  c.restore();
  c.globalCompositeOperation = 'lighter';
  const sc = w / 900;
  for (const [lon, lat, b] of DOTS) {
    const [x, y] = P(lon, lat); if (x < -5 || y < -5 || x > w + 5 || y > h + 5) continue;
    let k = 1; for (const [kx, ky, kr] of killed) { const d = Math.hypot(x - kx, y - ky); if (d < kr) k = Math.min(k, d / kr * 0.4); }
    c.fillStyle = `rgba(255,${190 + b * 40 | 0},${110 + b * 60 | 0},${b * 0.55 * dim * k})`; c.fillRect(x, y, 1.6 * sc + b * sc, 1.6 * sc + b * sc);
  }
  c.globalCompositeOperation = 'source-over';
  return P;
}
function glow(c, x, y, r, col, a = 1) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function arcPath(x0, y0, x1, y1, lift) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - lift; return u => [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * my + u * u * y1]; }
function trail(c, f, p, col, wid, len = 0.35) {
  const p0 = Math.max(0, p - len); c.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const a = p0 + (p - p0) * i / 14, b = p0 + (p - p0) * (i + 1) / 14; const [x0, y0] = f(a), [x1, y1] = f(b); c.strokeStyle = col.replace('A', (i / 14) ** 1.5); c.lineWidth = wid * (0.3 + i / 14); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  const [hx, hy] = f(p); glow(c, hx, hy, wid * 5, 'rgba(255,240,200,A)', 0.9);
}
function flash(c, x, y, t, size) { // esplosione su mappa
  if (t < 0) return; const a = Math.exp(-t * 1.4);
  glow(c, x, y, size * (0.6 + t * 1.6), 'rgba(255,245,220,A)', a);
  glow(c, x, y, size * (1.2 + t * 2.2), 'rgba(255,120,40,A)', 0.55 * Math.exp(-t * 0.5));
  c.strokeStyle = `rgba(255,200,150,${0.6 * Math.exp(-t * 1.2)})`; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, size * (1 + t * 5), 0, TAU); c.stroke();
}
function label(c, x, y, text, col = 'rgba(240,230,210,.85)', size = 13) { if (!SHOW_NAMES) return; c.font = `600 ${size}px "IBM Plex Sans", sans-serif`; c.fillStyle = col; c.textAlign = 'left'; c.fillText(text, x + 8, y - 6); }
function vignette(c, w, h, a = .65) { const g = c.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, w * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); }
let grainC;
function grain(c, w, h, t) {
  if (!grainC) { grainC = document.createElement('canvas'); grainC.width = grainC.height = 256; const g = grainC.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 18; } g.putImageData(d, 0, 0); }
  c.save(); c.globalCompositeOperation = 'overlay'; const ox = (t * 997 % 256) | 0, oy = (t * 613 % 256) | 0; c.translate(-ox, -oy); c.fillStyle = c.createPattern(grainC, 'repeat'); c.fillRect(ox, oy, w + 256, h + 256); c.restore();
}
function skyline(c, w, baseY, seed, col, maxH, density = 1) {
  const R = rnd(seed); c.fillStyle = col; c.beginPath(); c.moveTo(0, baseY);
  let x = 0; while (x < w) { const bw = (8 + R() * 30) / density, bh = (R() ** 2) * maxH + maxH * 0.1; c.lineTo(x, baseY - bh); c.lineTo(x + bw, baseY - bh); if (R() < 0.12) { c.lineTo(x + bw / 2, baseY - bh - maxH * .35); c.lineTo(x + bw / 2 + 2, baseY - bh); } x += bw; }
  c.lineTo(w, baseY); c.closePath(); c.fill();
}
function hills(c, w, baseY, amp, seed, col) {
  const R = rnd(seed), ph = [R() * 6, R() * 6, R() * 6]; c.fillStyle = col; c.beginPath(); c.moveTo(0, baseY + amp * 3);
  for (let x = 0; x <= w; x += 6) c.lineTo(x, baseY - amp * (Math.sin(x / w * 5 + ph[0]) * .5 + Math.sin(x / w * 13 + ph[1]) * .3 + Math.sin(x / w * 29 + ph[2]) * .12));
  c.lineTo(w, baseY + amp * 3); c.closePath(); c.fill();
}
function mushroom(c, x, groundY, s, t, bright = 1) {
  // fungo atomico: s = scala, t = crescita 0..1+
  const g = ease(clamp(t)), H = s * (0.35 + g * 0.65), capY = groundY - H;
  // colonna
  const stem = c.createLinearGradient(0, groundY, 0, capY);
  stem.addColorStop(0, `rgba(120,70,50,${.9})`); stem.addColorStop(.6, `rgba(200,120,70,.9)`); stem.addColorStop(1, `rgba(255,190,120,${.95 * bright})`);
  c.fillStyle = stem; c.beginPath();
  c.moveTo(x - s * .09, groundY); c.bezierCurveTo(x - s * .04, groundY - H * .4, x - s * .07, capY + s * .1, x - s * .05, capY); c.lineTo(x + s * .05, capY);
  c.bezierCurveTo(x + s * .07, capY + s * .1, x + s * .04, groundY - H * .4, x + s * .09, groundY); c.closePath(); c.fill();
  // base
  for (let k = 0; k < 9; k++) { const a = k / 9; c.fillStyle = `rgba(110,75,60,${.55})`; c.beginPath(); c.ellipse(x + (a - .5) * s * .9 * g, groundY - s * .02, s * .13 * g, s * .05, 0, 0, TAU); c.fill(); }
  // cappello
  const cw = s * (0.22 + g * 0.3), ch = s * (0.13 + g * 0.12);
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * TAU, rx = Math.cos(a) * cw * .75, ry = Math.sin(a) * ch * .55;
    const col = k % 3 === 0 ? `rgba(255,${170 + (k * 7) % 50},${100},${.95 * bright})` : `rgba(${190 - k * 3},${110 - k * 2},${70},.95)`;
    c.fillStyle = col; c.beginPath(); c.arc(x + rx, capY + ry, ch * .55, 0, TAU); c.fill();
  }
  glow(c, x, capY + ch * .1, cw * .9, `rgba(255,230,170,A)`, .8 * bright);
  // anello di condensazione
  c.strokeStyle = `rgba(230,220,210,${.35 * g})`; c.lineWidth = s * .02; c.beginPath(); c.ellipse(x, capY + H * .35, cw * .9, ch * .25, 0, 0, TAU); c.stroke();
}
function ash(c, w, h, t, n, col = 'rgba(210,200,185,A)') { const R = rnd(7); for (let i = 0; i < n; i++) { const sp = .3 + R() * .7, x = (R() * w + Math.sin(t * sp + i) * 20 + t * 15 * sp) % w, y = (R() * h + t * 40 * sp) % h; c.fillStyle = col.replace('A', .3 + R() * .5); c.fillRect(x, y, 1.5 + sp * 2, 1.5 + sp * 2); } }
function person(c, x, y, s, ph, col = '#0b0b0c') { // sagoma che corre
  c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = s * .14;
  c.beginPath(); c.arc(x, y - s * 1.55, s * .2, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(x, y - s * 1.35); c.lineTo(x + s * .1, y - s * .7); c.stroke();
  const a = Math.sin(ph) * .9;
  c.beginPath(); c.moveTo(x + s * .1, y - s * .7); c.lineTo(x + s * .1 + Math.sin(a) * s * .5, y); c.moveTo(x + s * .1, y - s * .7); c.lineTo(x + s * .1 - Math.sin(a) * s * .5, y); c.stroke();
  c.beginPath(); c.moveTo(x + s * .03, y - s * 1.2); c.lineTo(x + s * .03 + Math.sin(-a) * s * .45, y - s * .8); c.moveTo(x + s * .03, y - s * 1.2); c.lineTo(x + s * .03 - Math.sin(-a) * s * .45, y - s * .85); c.stroke();
}

// ================= SCENE =================
const SHOW_NAMES = false; // l'antefatto non nomina luoghi né persone reali
export const SCENES = {
  // 1. L'Iran attacca Israele
  missili(c, w, h, t) {
    const view = [28, 26, 56, 40];
    const P = mapProj(view, w, h);
    const hitTA = P(34.78, 32.08), hitHA = P(34.99, 32.79), hitJ = P(35.21, 31.77);
    const fires = [[...hitTA, 3.2], [...hitHA, 4], [...hitJ, 5]];
    nightMap(c, w, h, view, 1, fires.filter(f => t > f[2]).map(([x, y]) => [x, y, w * .02]));
    const srcs = [[51.39, 35.69], [51.67, 32.65], [46.29, 38.08], [48.5, 34.3]];
    const tgts = [[34.78, 32.08], [34.99, 32.79], [35.21, 31.77], [34.9, 31.3], [35.1, 32.4]];
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const [sl, sa] = srcs[i % 4], [tl, ta] = tgts[i % 5], [x0, y0] = P(sl, sa), [x1, y1] = P(tl, ta);
      const start = 0.2 + i * 0.22, p = clamp((t - start) / 2.6);
      if (p <= 0) continue;
      const f = arcPath(x0, y0, x1, y1, h * (.25 + (i % 3) * .08));
      const intercepted = i % 3 === 1;
      const pe = intercepted ? Math.min(p, .82) : p;
      if (pe < 1) trail(c, f, pe, 'rgba(255,170,90,A)', 2.2);
      if (intercepted && p >= .82) { const [ix, iy] = f(.82); flash(c, ix, iy, (t - start - 2.6 * .82) * 1.5, w * .006); }
      if (!intercepted && p >= 1) { const [ix, iy] = f(1); flash(c, ix, iy, t - start - 2.6, w * .012); }
    }
    // intercettori dal basso
    for (let i = 0; i < 6; i++) { const start = 1 + i * .5, p = clamp((t - start) / 1.2); if (p <= 0 || p >= 1) continue; const [x0, y0] = P(34.9, 31.6); const f = arcPath(x0, y0, x0 + w * (.08 + i * .03), y0 - h * (.18 + (i % 2) * .05), h * .05); trail(c, f, p, 'rgba(150,200,255,A)', 1.4, .5); }
    c.globalCompositeOperation = 'source-over';
    for (const [n, lon, lat] of [['Teheran', 51.39, 35.69], ['Tel Aviv', 34.78, 32.08], ['Baghdad', 44.36, 33.31], ['Damasco', 36.29, 33.51]]) { const [x, y] = P(lon, lat); label(c, x, y, n); }
    vignette(c, w, h);
  },
  // 2. L'isolamento
  isolato(c, w, h, t) {
    const view = [-14, 24, 44, 60];
    const P = nightMap(c, w, h, view, .7);
    const tgt = P(34.9, 31.9);
    const allies = [['Washington', -20, 44, 1.2], ['Londra', -0.12, 51.5, 2.2], ['Berlino', 13.4, 52.52, 3.0], ['Parigi', 2.35, 48.86, 3.6], ['Roma', 12.5, 41.9, 4.2]];
    for (const [n, lon, lat, cut] of allies) {
      const [x, y] = P(lon, lat), f = arcPath(x, y, tgt[0], tgt[1], h * .12);
      const broken = t > cut, k = broken ? Math.max(0, 1 - (t - cut) * .8) : 1;
      c.setLineDash([6, 6]); c.lineDashOffset = -t * 30; c.lineWidth = 2;
      c.strokeStyle = `rgba(120,180,255,${.75 * k})`; c.beginPath(); for (let u = 0; u <= 1.001; u += .02) { const [px, py] = f(u); u ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.setLineDash([]);
      if (broken) { const [bx, by] = f(.5), a = clamp((t - cut) * 3); glow(c, bx, by, 26 * (1 - a * .5), 'rgba(255,90,60,A)', .9 * (1 - a * .6)); c.strokeStyle = `rgba(255,90,60,${1 - a * .3})`; c.lineWidth = 3; const s2 = 9; c.beginPath(); c.moveTo(bx - s2, by - s2); c.lineTo(bx + s2, by + s2); c.moveTo(bx + s2, by - s2); c.lineTo(bx - s2, by + s2); c.stroke(); }
      glow(c, x, y, 10, 'rgba(160,200,255,A)', .8); label(c, x, y, n === 'Washington' ? '← Washington' : n, 'rgba(200,220,255,.9)');
    }
    glow(c, tgt[0], tgt[1], 18 + Math.sin(t * 3) * 3, 'rgba(255,200,120,A)', .9);
    label(c, tgt[0], tgt[1], 'Israele', 'rgba(255,220,170,.95)', 14);
    if (t > 5) { c.font = `800 ${w * .07}px "Barlow Condensed", sans-serif`; c.textAlign = 'center'; c.fillStyle = `rgba(240,230,210,${clamp((t - 5) * .8) * .9})`; c.fillText('SOLO', w / 2, h * .2); }
    vignette(c, w, h);
  },
  // 3. Sansone
  sansone(c, w, h, t) {
    c.fillStyle = '#07080a'; c.fillRect(0, 0, w, h);
    // luce d'allarme rotante
    const a = t * 2.4; const lx = w / 2 + Math.cos(a) * w * .6, ly = h * .1;
    const g = c.createRadialGradient(lx, ly, 0, lx, ly, w * .7); g.addColorStop(0, 'rgba(200,20,10,.45)'); g.addColorStop(1, 'rgba(200,20,10,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    // colonne che si spaccano
    const crack = clamp((t - 1.5) / 3);
    for (const side of [-1, 1]) {
      const cx = w / 2 + side * w * .27, cw = w * .1;
      c.save(); c.translate(cx, h); c.rotate(side * crack * 0.07);
      const pg = c.createLinearGradient(-cw / 2, 0, cw / 2, 0); pg.addColorStop(0, '#3a3633'); pg.addColorStop(.5, '#6d6660'); pg.addColorStop(1, '#2a2725'); c.fillStyle = pg;
      c.fillRect(-cw / 2, -h * .85, cw, h * .85); c.fillRect(-cw * .7, -h * .88, cw * 1.4, h * .05); c.fillRect(-cw * .7, -h * .06, cw * 1.4, h * .06);
      c.strokeStyle = 'rgba(0,0,0,.35)'; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(-cw / 2 + k * cw / 5, -h * .83); c.lineTo(-cw / 2 + k * cw / 5, -h * .06); c.stroke(); }
      if (crack > 0) { c.strokeStyle = '#0a0a0a'; c.lineWidth = 2.5; c.beginPath(); let y = -h * .8, x = 0; c.moveTo(x, y); const R = rnd(side + 5); while (y < -h * .1 && (y + h * .8) / (h * .7) < crack) { y += h * .04; x += (R() - .5) * cw * .5; c.lineTo(x, y); } c.stroke(); }
      c.restore();
    }
    // polvere che cade
    if (crack > .2) ash(c, w, h, t, 120, 'rgba(160,150,140,A)');
    // parola cifrata
    const word = 'SANSONE', R = rnd((t * 12) | 0);
    const reveal = clamp((t - .5) / 2.2);
    let txt = ''; for (let i = 0; i < word.length; i++) txt += i / word.length < reveal && R() > (t < 3.5 || (t % 2.3) < .12 ? .1 : 0) ? word[i] : '#@%&$*0X'[(R() * 8) | 0];
    c.font = `${w * .13}px "Black Ops One", "Barlow Condensed", sans-serif`; c.textAlign = 'center';
    const jx = (R() - .5) * 6 * (1 - reveal * .7);
    c.fillStyle = 'rgba(255,40,30,.5)'; c.fillText(txt, w / 2 + jx + 4, h * .56);
    c.fillStyle = 'rgba(40,220,255,.35)'; c.fillText(txt, w / 2 + jx - 4, h * .56);
    c.fillStyle = '#f2ead8'; c.fillText(txt, w / 2 + jx, h * .56);
    c.font = `500 ${w * .02}px "IBM Plex Sans", sans-serif`; c.fillStyle = `rgba(242,234,216,${clamp((t - 3) * .6) * .8})`; c.fillText('«Che io muoia insieme ai Filistei»  ·  Giudici 16,30', w / 2, h * .68);
    // scanline
    c.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    vignette(c, w, h, .8);
  },
  // 4. Il lancio dai sottomarini
  lancio(c, w, h, t) {
    const sky = c.createLinearGradient(0, 0, 0, h * .62); sky.addColorStop(0, '#10141f'); sky.addColorStop(.6, '#3a2a35'); sky.addColorStop(1, '#a0523a'); c.fillStyle = sky; c.fillRect(0, 0, w, h * .62);
    const sea = c.createLinearGradient(0, h * .62, 0, h); sea.addColorStop(0, '#2a2230'); sea.addColorStop(1, '#07090c'); c.fillStyle = sea; c.fillRect(0, h * .62, w, h * .38);
    for (let k = 0; k < 40; k++) { const y = h * .63 + (k / 40) ** 1.5 * h * .37, x = (k * 97 + t * 20 * (1 + k / 20)) % (w + 200) - 100; c.fillStyle = `rgba(255,160,110,${.12 - k * .002})`; c.fillRect(x, y, 60 + k * 4, 1.5); }
    // sottomarino
    const sx = w * .2, sy = h * .64;
    c.fillStyle = '#0b0c0e'; c.beginPath(); c.ellipse(sx + w * .12, sy + 4, w * .2, h * .018, 0, 0, TAU); c.fill(); c.fillRect(sx + w * .02, sy - h * .07, w * .06, h * .075); c.fillRect(sx + w * .01, sy - h * .05, w * .08, h * .008);
    // missili
    for (let i = 0; i < 7; i++) {
      const st0 = .4 + i * .55, p = (t - st0) / 3.6; if (p <= 0) continue;
      const x0 = sx + w * (.15 + i * .035), y0 = sy;
      const f = u => [x0 + Math.pow(u, 1.8) * w * (.35 + i * .05), y0 - u * h * .95];
      const pp = Math.min(p, 1.2);
      // fumo
      for (let k = 0; k < 30; k++) { const u = pp * k / 30; if (u > 1) continue; const [x, y] = f(u); const age = (pp - u) * 3; c.fillStyle = `rgba(220,205,200,${Math.max(0, .22 - age * .05)})`; c.beginPath(); c.arc(x + Math.sin(k + i) * age * 8, y, 2 + age * 4.5, 0, TAU); c.fill(); }
      if (pp < 1) { const [x, y] = f(pp); glow(c, x, y + 6, 22, 'rgba(255,220,150,A)', 1); glow(c, x, y + 6, 60, 'rgba(255,140,60,A)', .5); }
      if (p < .08) glow(c, x0, y0, 80, 'rgba(255,200,140,A)', (1 - p / .08) * .8);
    }
    vignette(c, w, h, .55);
  },
  // 4b. La rete crolla: arrivano solo gli allarmi IT-alert
  blackout(c, w, h, t) {
    const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#0d0f14'); bg.addColorStop(1, '#050506'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    // abitacolo: parabrezza con le luci della provinciale
    c.fillStyle = '#16181d'; c.beginPath(); c.moveTo(0, h * .12); c.quadraticCurveTo(w * .5, h * .02, w, h * .12); c.lineTo(w, h * .55); c.lineTo(0, h * .55); c.fill();
    for (let i = 0; i < 7; i++) { const x = w * (.08 + i * .14), y = h * (.36 + (i % 2) * .03); glow(c, x, y, 14 + (i % 3) * 6, i % 3 ? 'rgba(255,60,40,A)' : 'rgba(255,230,170,A)', .55); }
    c.fillStyle = '#07080a'; c.fillRect(0, h * .55, w, h * .45); c.beginPath(); c.ellipse(w * .2, h * .66, w * .17, h * .1, 0, 0, TAU); c.fill();
    // il telefono in mano
    const pw = Math.min(w * .24, h * .37), ph = pw * 1.5, px = w * .5 - pw / 2, py = h * .06 + Math.sin(t * 1.3) * 3;
    c.fillStyle = '#0a0a0b'; c.beginPath(); c.roundRect(px - 8, py - 8, pw + 16, ph + 16, pw * .12); c.fill();
    const scr = c.createLinearGradient(0, py, 0, py + ph); scr.addColorStop(0, '#1b2030'); scr.addColorStop(1, '#10131b'); c.fillStyle = scr; c.beginPath(); c.roundRect(px, py, pw, ph, pw * .09); c.fill();
    glow(c, w * .5, py + ph * .4, pw * 1.4, 'rgba(120,150,220,A)', .12);
    c.save(); c.beginPath(); c.roundRect(px, py, pw, ph, pw * .09); c.clip();
    const f = pw / 14; c.textAlign = 'left'; c.fillStyle = '#dfe4ee'; c.font = `600 ${f * .9}px "IBM Plex Sans", sans-serif`;
    c.fillText('16:0' + Math.min(9, 4 + Math.floor(t / 4)), px + f, py + f * 1.4);
    c.textAlign = 'right'; c.fillStyle = '#ff6b5a'; c.fillText('Nessun servizio', px + pw - f, py + f * 1.4);
    // messaggi che non partono
    const msgs = ['Dove sei?? Rispondi', 'Sto arrivando, aspettami', 'Mamma stai bene?'];
    c.textAlign = 'left';
    msgs.forEach((m, i) => { const y = py + f * (3.4 + i * 2.6); c.fillStyle = 'rgba(70,110,90,.55)'; c.beginPath(); c.roundRect(px + pw * .3, y - f, pw * .62, f * 1.8, f * .5); c.fill();
      c.fillStyle = '#e9efe9'; c.font = `500 ${f * .72}px "IBM Plex Sans", sans-serif`; c.fillText(m, px + pw * .33, y + f * .1);
      c.fillStyle = '#ff5a4a'; c.beginPath(); c.arc(px + pw * .22, y - f * .1, f * .42, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = `800 ${f * .6}px sans-serif`; c.textAlign = 'center'; c.fillText('!', px + pw * .22, y + f * .12); c.textAlign = 'left'; });
    // tentativo di chiamata
    c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(px, py + f * 11.2, pw, f * 2.2); c.fillStyle = '#c9ced8'; c.font = `500 ${f * .72}px "IBM Plex Sans", sans-serif`;
    c.fillText('Chiamata non riuscita', px + f, py + f * 12.55);
    // allarme IT-alert che rientra a ripetizione
    const cyc = t % 5, drop = ease(clamp(cyc / .6)), pulse = .5 + .5 * Math.sin(t * 9);
    const ay = py - f * 7 + drop * f * 9.2, ah = f * 6.4;
    c.fillStyle = `rgba(190,30,30,.96)`; c.beginPath(); c.roundRect(px + f * .5, ay, pw - f, ah, f * .6); c.fill();
    c.strokeStyle = `rgba(255,200,180,${.4 + pulse * .5})`; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#fff'; c.font = `800 ${f * .8}px "IBM Plex Sans", sans-serif`; c.fillText('⚠ ALLARME PUBBLICO', px + f * 1.1, ay + f * 1.3);
    c.font = `500 ${f * .66}px "IBM Plex Sans", sans-serif`;
    ['Coprifuoco immediato su tutto il', 'territorio nazionale. Restate in casa,', 'lontano dalle finestre. Non uscite.', 'Messaggio ripetuto.'].forEach((l, i) => c.fillText(l, px + f * 1.1, ay + f * (2.5 + i * 1)));
    c.restore();
    // la mano
    c.fillStyle = '#100c0b'; c.beginPath(); c.ellipse(px - pw * .02, py + ph * .8, pw * .12, ph * .2, .25, 0, TAU); c.fill(); c.beginPath(); c.ellipse(px + pw * 1.01, py + ph * .74, pw * .06, ph * .12, -.25, 0, TAU); c.fill();
    if (cyc < .5) { c.fillStyle = `rgba(255,40,40,${(.5 - cyc) * .25})`; c.fillRect(0, 0, w, h); }
    vignette(c, w, h, .65);
  },
  // 5. La guerra totale
  guerra(c, w, h, t) {
    const view = [-12, 26, 58, 64];
    const P = mapProj(view, w, h);
    const targets = [['Roma', 12.5, 41.9], ['Milano', 9.19, 45.46], ['Napoli', 14.27, 40.85], ['Torino', 7.69, 45.07], ['Palermo', 13.36, 38.12], ['Genova', 8.95, 44.4], ['Bologna', 11.34, 44.49], ['Firenze', 11.26, 43.77], ['Bari', 16.87, 41.12], ['Catania', 15.08, 37.51], ['Verona', 10.99, 45.44], ['Venezia', 12.32, 45.44], ['Aviano', 12.6, 46.03], ['Ghedi', 10.27, 45.43], ['Sigonella', 14.92, 37.4], ['Teheran', 51.39, 35.69], ['Damasco', 36.29, 33.51], ['Baghdad', 44.36, 33.31],
      ['Londra', -0.12, 51.5], ['Parigi', 2.35, 48.86], ['Berlino', 13.4, 52.52], ['Mosca', 37.62, 55.75], ['Kiev', 30.52, 50.45], ['Varsavia', 21.0, 52.23], ['Istanbul', 28.98, 41.0], ['Tel Aviv', 34.78, 32.08], ['Amburgo', 9.99, 53.55], ['Madrid', -3.7, 40.4], ['Il Cairo', 31.24, 30.04]];
    const hits = targets.map(([n, lon, lat], i) => { const [x, y] = P(lon, lat); return [x, y, 1.2 + i * .23, n]; });
    nightMap(c, w, h, view, 1, hits.filter(hh => t > hh[2] + .3).map(([x, y]) => [x, y, w * .035]));
    c.globalCompositeOperation = 'lighter';
    const origins = [[w * .5, -h * .2], [-w * .2, h * .3], [w * 1.2, -h * .1], [w * .3, h * 1.2], [-w * .1, -h * .2], [w * 1.1, h * .5]];
    hits.forEach(([x, y, at], i) => {
      const [ox, oy] = origins[i % origins.length], f = arcPath(ox, oy, x, y, h * .3);
      const p = clamp((t - (at - 1.2)) / 1.2);
      if (p > 0 && p < 1) trail(c, f, p, i % 2 ? 'rgba(255,140,90,A)' : 'rgba(170,200,255,A)', 1.8, .4);
      flash(c, x, y, t - at, w * .01);
    });
    c.globalCompositeOperation = 'source-over';
    for (const [x, y, at, n] of hits.slice(0, 6)) if (t > at) label(c, x, y, n, 'rgba(255,210,170,.85)', 12);
    vignette(c, w, h);
    if (t > 6.5) { c.fillStyle = `rgba(255,250,240,${clamp((t - 6.5) * .5) * .25})`; c.fillRect(0, 0, w, h); }
  },
  // 6. Il lampo sulla provinciale
  flash(c, w, h, t) {
    const F = 1.6; // istante del lampo
    const sky = c.createLinearGradient(0, 0, 0, h * .55); sky.addColorStop(0, '#1b1e2c'); sky.addColorStop(.7, '#5a3a3c'); sky.addColorStop(1, '#c0704a'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    const gr = c.createLinearGradient(0, h * .53, 0, h); gr.addColorStop(0, '#2b1e20'); gr.addColorStop(1, '#0b0a0b'); c.fillStyle = gr; c.fillRect(0, h * .53, w, h * .47);
    hills(c, w, h * .5, h * .05, 3, '#2a2228');
    skyline(c, w, h * .53, 11, '#1a1519', h * .06, 2);
    if (t > F) { glow(c, w * .55, h * .5, w * .5, 'rgba(255,140,60,A)', .35); mushroom(c, w * .55, h * .53, h * .44, (t - F) / 5, 1); }
    // strada in prospettiva
    c.fillStyle = '#121214'; c.beginPath(); c.moveTo(w * .48, h * .53); c.lineTo(w * .52, h * .53); c.lineTo(w * .95, h); c.lineTo(w * .05, h); c.closePath(); c.fill();
    c.fillStyle = '#d9cf9a'; for (let k = 0; k < 8; k++) { const z = ((k / 8) + (t < F ? t * .35 : F * .35)) % 1, y0 = h * .53 + (h * .47) * z * z, y1 = y0 + h * .03 * (z + .1), x = w / 2; c.fillRect(x - 1 - z * 4, y0, 2 + z * 8, y1 - y0); }
    // cruscotto
    c.fillStyle = '#0a0a0b'; c.beginPath(); c.moveTo(0, h * .78); c.quadraticCurveTo(w / 2, h * .7, w, h * .78); c.lineTo(w, h); c.lineTo(0, h); c.closePath(); c.fill();
    const dashOn = t < F;
    c.fillStyle = dashOn ? 'rgba(120,200,255,.7)' : 'rgba(40,40,45,1)'; c.beginPath(); c.arc(w * .38, h * .86, h * .045, 0, TAU); c.fill(); c.beginPath(); c.arc(w * .5, h * .86, h * .045, 0, TAU); c.fill();
    c.fillStyle = dashOn ? 'rgba(255,170,80,.8)' : 'rgba(40,40,45,1)'; c.font = `600 ${h * .025}px "IBM Plex Sans", sans-serif`; c.textAlign = 'center'; c.fillText(dashOn ? 'RADIO · 16:12' : '', w * .68, h * .87);
    // volante
    c.strokeStyle = '#050505'; c.lineWidth = h * .035; c.beginPath(); c.arc(w * .3, h * 1.02, h * .2, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    // parabrezza che si crepa
    if (t > F + 2.2) {
      const k = clamp((t - F - 2.2) * 3), R = rnd(9), ox = w * .62, oy = h * .34;
      c.strokeStyle = `rgba(230,235,240,${.55 * k})`; c.lineWidth = 1.2;
      for (let i = 0; i < 18; i++) { let x = ox, y = oy, a = i / 18 * TAU + R() * .3; c.beginPath(); c.moveTo(x, y); for (let s = 0; s < 8 * k; s++) { x += Math.cos(a) * w * .03; y += Math.sin(a) * w * .03; a += (R() - .5) * .5; c.lineTo(x, y); } c.stroke(); }
      for (let r = 1; r < 4; r++) { c.beginPath(); c.arc(ox, oy, r * w * .03 * k, 0, TAU); c.stroke(); }
    }
    // lampo bianco
    if (t > F) { const a = Math.max(0, 1 - (t - F) * .7); c.fillStyle = `rgba(255,252,245,${a})`; c.fillRect(0, 0, w, h); }
    vignette(c, w, h, .6);
  },
  // 7. Coprifuoco
  // 8. Il bilancio delle prime 24 ore
  bilancio(c, w, h, t) {
    const latS = 36.3, latN = 47.4, span = (latN - latS) * (w / h) / 0.74, view = [12.3 - span / 2, latS, 12.3 + span / 2, latN];
    const P = mapProj(view, w, h);
    const pts = STRIKES.map((s, i) => { const [x, y] = P(s.lon, s.lat); return [x, y, .2 + i * .12, s]; });
    nightMap(c, w, h, view, .9, pts.filter(p => t > p[2]).map(([x, y]) => [x, y, w * .03]));
    c.globalCompositeOperation = 'lighter';
    for (const [x, y, at, s] of pts) {
      if (t < at) continue; const k = t - at;
      flash(c, x, y, k, w * .006);
      glow(c, x, y, w * (.012 + .004 * Math.sin(t * 3 + x)), 'rgba(255,90,30,A)', .45); // incendi
    }
    c.globalCompositeOperation = 'source-over';
    for (const [x, y, at, s] of pts) if (t > at + .3 && !s.base) label(c, x, y, s.n, `rgba(255,190,150,${clamp((t - at - .3) * 1.5) * .75})`, Math.max(10, w * .011));
    // contatori
    const p = ease((t - 1.5) / 6), fmt = n => Math.round(n).toLocaleString('it-IT');
    const x0 = w * .62, y0 = h * .5, big = Math.max(26, w * .045);
    c.textAlign = 'left'; c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x0 - w * .02, y0 - big * 1.3, w * .36, big * 4.6);
    c.font = `800 ${big * .38}px "Barlow Condensed", sans-serif`; c.fillStyle = '#c9b9a6'; c.fillText('MORTI NELLE PRIME 24 ORE', x0, y0 - big * .75);
    c.font = `800 ${big}px "Barlow Condensed", sans-serif`; c.fillStyle = '#ff6a3a'; c.fillText(fmt(6800000 * p), x0, y0 + big * .2);
    c.font = `800 ${big * .38}px "Barlow Condensed", sans-serif`; c.fillStyle = '#c9b9a6'; c.fillText('FERITI E USTIONATI', x0, y0 + big * 1.05);
    c.font = `800 ${big * .7}px "Barlow Condensed", sans-serif`; c.fillStyle = '#e8d27a'; c.fillText(fmt(11500000 * ease((t - 2.5) / 6)), x0, y0 + big * 1.75);
    c.font = `600 ${big * .3}px "IBM Plex Sans", sans-serif`; c.fillStyle = `rgba(220,210,195,${clamp(t - 8)})`; c.fillText('stime diffuse dalla radio nei giorni seguenti', x0, y0 + big * 2.35);
    vignette(c, w, h, .5);
  },
  coprifuoco(c, w, h, t) {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#2a1810'); sky.addColorStop(.5, '#6a2c18'); sky.addColorStop(1, '#120c0a'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    glow(c, w * .8, h * .55, w * .5, 'rgba(255,110,40,A)', .4);
    skyline(c, w, h * .7, 21, '#140d0b', h * .32, 1.2);
    // lampeggiante semaforo
    const blink = Math.floor(t * 2) % 2 === 0;
    c.fillStyle = '#060606'; c.fillRect(w * .18, h * .3, w * .008, h * .45); c.fillRect(w * .175, h * .3, w * .02, h * .07);
    glow(c, w * .185, h * .34, 30, 'rgba(255,170,40,A)', blink ? .9 : .1);
    // strada
    { const rg = c.createLinearGradient(0, h * .7, 0, h); rg.addColorStop(0, '#5a2a18'); rg.addColorStop(.5, '#2a1610'); rg.addColorStop(1, '#0e0908'); c.fillStyle = rg; c.fillRect(0, h * .7, w, h * .3); }
    // persone che corrono
    for (let i = 0; i < 9; i++) { const sp = 60 + (i * 37) % 50, x = ((i * 173 + t * sp) % (w + 200)) - 100, y = h * (.78 + (i % 3) * .05), s = h * (.05 + (i % 3) * .012); person(c, x, y, s, t * 9 + i, '#050303'); }
    // auto ferme con fari
    for (let i = 0; i < 3; i++) { const x = w * (.35 + i * .22), y = h * .86; c.fillStyle = '#080808'; c.beginPath(); c.roundRect(x, y - h * .06, w * .14, h * .06, 6); c.fill(); c.fillRect(x + w * .025, y - h * .1, w * .08, h * .045); glow(c, x + w * .135, y - h * .03, 40, 'rgba(255,240,200,A)', .5); }
    // display della radio
    const pw = w * .62, ph = h * .12, px = (w - pw) / 2, py = h * .06;
    c.fillStyle = 'rgba(5,10,6,.92)'; c.beginPath(); c.roundRect(px, py, pw, ph, 8); c.fill(); c.strokeStyle = 'rgba(120,255,150,.35)'; c.lineWidth = 2; c.stroke();
    c.save(); c.beginPath(); c.rect(px + 10, py, pw - 20, ph); c.clip();
    const msg = '+++ COMUNICATO DEL GOVERNO +++ COPRIFUOCO IMMEDIATO SU TUTTO IL TERRITORIO NAZIONALE +++ CHIUNQUE VENGA TROVATO IN STRADA SARÀ FERMATO DALLE FORZE ARMATE +++ RESTATE NELLE VOSTRE CASE +++ ';
    c.font = `700 ${ph * .45}px "IBM Plex Sans", monospace`; c.fillStyle = '#7dff9a'; c.textAlign = 'left'; c.shadowColor = '#3dff6a'; c.shadowBlur = 12;
    const tw = c.measureText(msg).width, off = (t * w * .18) % tw; c.fillText(msg + msg, px + 10 - off, py + ph * .66); c.shadowBlur = 0;
    c.restore();
    ash(c, w, h, t, 60);
    vignette(c, w, h, .6);
  },
  // 8. Casatenovo, 16:15
  casa(c, w, h, t) {
    const sky = c.createLinearGradient(0, 0, 0, h * .7); sky.addColorStop(0, '#1a1518'); sky.addColorStop(.55, '#5a2a1e'); sky.addColorStop(1, '#b0502a'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
    mushroom(c, w * .74, h * .66, h * .5, 1 + t * .02, .55);
    glow(c, w * .74, h * .66, w * .45, 'rgba(255,120,50,A)', .3);
    hills(c, w, h * .62, h * .04, 8, '#2a1a18');
    // case di Brianza: tetti a capanna, finestre spente
    const R = rnd(31); let x = -20;
    while (x < w) { const bw = w * (.07 + R() * .06), bh = h * (.12 + R() * .1), base = h * .78; c.fillStyle = '#120d0c'; c.fillRect(x, base - bh, bw, bh); c.beginPath(); c.moveTo(x - 4, base - bh); c.lineTo(x + bw / 2, base - bh - h * .06); c.lineTo(x + bw + 4, base - bh); c.fill();
      c.fillStyle = 'rgba(60,40,35,.8)'; for (let k = 0; k < 3; k++) c.fillRect(x + bw * (.15 + k * .3), base - bh * .7, bw * .14, bh * .2); if (R() < .3) { c.fillStyle = '#120d0c'; c.fillRect(x + bw * .7, base - bh - h * .08, bw * .08, h * .05); } x += bw + w * .01; }
    // campanile
    c.fillStyle = '#100b0a'; c.fillRect(w * .22, h * .4, w * .035, h * .38); c.beginPath(); c.moveTo(w * .215, h * .4); c.lineTo(w * .2375, h * .34); c.lineTo(w * .26, h * .4); c.fill();
    c.fillStyle = '#0a0807'; c.fillRect(0, h * .78, w, h * .22);
    // l'auto ferma e il protagonista
    const cx = w * .38, cy = h * .9; c.fillStyle = '#050404'; c.beginPath(); c.roundRect(cx, cy - h * .06, w * .16, h * .06, 8); c.fill(); c.beginPath(); c.roundRect(cx + w * .03, cy - h * .1, w * .09, h * .05, 8); c.fill();
    c.fillStyle = '#050404'; c.beginPath(); c.arc(cx + w * .035, cy, h * .02, 0, TAU); c.arc(cx + w * .125, cy, h * .02, 0, TAU); c.fill();
    const px = w * .58, py = h * .93, s = h * .1;
    c.fillStyle = '#030303'; c.beginPath(); c.arc(px, py - s * 1.55, s * .2, 0, TAU); c.fill(); c.fillRect(px - s * .22, py - s * 1.35, s * .44, s * .75); c.fillRect(px - s * .2, py - s * .62, s * .16, s * .62); c.fillRect(px + s * .04, py - s * .62, s * .16, s * .62);
    c.fillRect(px + s * .2, py - s * 1.3, s * .1, s * .55); c.fillRect(px - s * .3, py - s * 1.3, s * .1, s * .55);
    ash(c, w, h, t, 220);
    vignette(c, w, h, .7);
    if (t > 3.5) { c.font = `800 ${w * .055}px "Barlow Condensed", sans-serif`; c.textAlign = 'left'; c.fillStyle = `rgba(242,234,216,${clamp((t - 3.5) * .6) * .9})`; c.fillText('CASA È A UN CHILOMETRO', w * .05, h * .16); }
  },
};

// esegue l'animazione di una scena in un canvas
export function playScene(canvas, name) {
  const c = canvas.getContext('2d');
  let start = performance.now(), raf = 0, stopped = false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = now => {
    if (stopped) return;
    const dpr = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t = reduce ? 8 : (now - start) / 1000;
    try { SCENES[name](c, w, h, t); grain(c, w, h, t); } catch (e) { console.error(e); }
    if (!reduce) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => { stopped = true; cancelAnimationFrame(raf); };
}
