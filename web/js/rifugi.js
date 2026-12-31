// I rifugi e i bivacchi veri della Lombardia (rifugi_dati.js, da OpenStreetMap): dove sono, quanto è comodo arrivarci da dove
// ti trovi, e la mappa della guida. Lo stato del gioco non si tocca qui: il pannello e gli obiettivi stanno in game.js.
import { DATI, CONFINE } from './rifugi_dati.js';
import { toKm, TILE, elevAt, landAt, slopeAt, radBaseAt, destructionAt, townsKm, snowLine } from './world.js';

// x, y in caselle (metri), kx, ky in km. lock: true chiuso a chiave, false sempre aperto, null dipende
// dove il punto della guida cade sull'edificio sbagliato: il centro di quello giusto, in caselle. Vicino al lago la mappa lo dava per un bar
const CASA = { '46.30387,9.86879': [43224, -67003] };
export const RIFUGI = DATI.map(([n, lat, lon, z, t, beds, f]) => {
  const c = CASA[lat + ',' + lon], [kx, ky] = c ? [c[0] * TILE, c[1] * TILE] : toKm(lon, lat);
  return { id: lat + ',' + lon, n, kx, ky, x: kx / TILE, y: ky / TILE, ele: z, biv: t === 'b', kind: t === 'b' ? 'bivacco' : 'rifugio_alpino', beds, lock: f.includes('x') ? true : f.includes('a') ? false : null, fire: f.includes('c'), water: f.includes('q') };
});
export const rifById = id => RIFUGI.find(r => r.id === id) || null;
export const quota = r => r.ele || Math.round(elevAt(r.kx, r.ky) / 10) * 10;

// ---------- nel mondo: il lotto (30 m) di ogni rifugio ----------
const LOT = 30, lots = new Map();
for (const r of RIFUGI) { const k = Math.floor(r.x / LOT) + ',' + Math.floor(r.y / LOT); if (!lots.has(k)) lots.set(k, r); }
export const rifAtLot = (lx, ly) => lots.get(lx + ',' + ly) || null;
export const rifInBox = (x0, y0, x1, y1) => RIFUGI.filter(r => r.x >= x0 && r.x < x1 && r.y >= y0 && r.y < y1);

// ---------- quanto è comodo da raggiungere ----------
export const DIFFICOLTA = ['facile', 'impegnativo', 'difficile', 'solo per esperti'];
// da: [kx, ky] tu. cost(kx, ky, x, y) = { h, up, down } a piedi. dec = decadimento della ricaduta adesso.
// Il punteggio è in ore: il cammino, più quello che lo rende scomodo o pericoloso, meno quello che trovi quando arrivi.
export function valuta(r, [kx, ky], cost, dec) {
  const d = Math.hypot(r.kx - kx, r.ky - ky), c = cost(kx, ky, r.kx, r.ky), z = quota(r);
  let steep = 0; for (const [a, b] of [[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4]]) steep += Math.hypot(...slopeAt(r.kx + a, r.ky + b, .1)) / 5;
  const diff = Math.min(3, (z > 2600 ? 3 : z > 2000 ? 2 : z > 1400 ? 1 : 0) + (steep > .62 ? 1 : 0));
  const n = Math.max(4, Math.min(400, Math.ceil(d / .25))); let run = 0, lake = 0; // l'acqua più larga sulla linea d'aria
  for (let i = 1; i < n; i++) { const w = landAt(kx + (r.kx - kx) * i / n, ky + (r.ky - ky) * i / n); run = w === 80 || w === 0 ? run + d / n : 0; lake = Math.max(lake, run); }
  const rad = radBaseAt(r.kx, r.ky) * dec, destr = destructionAt(r.kx, r.ky);
  const score = c.h + [0, 1.5, 4, 8][diff] + (lake > .7 ? 3 : 0) + (rad > 5 ? 8 : rad > 1 ? 2 : 0) + (destr > .3 ? 5 : destr > .08 ? 1.5 : 0)
    + (r.lock === true ? 2 : r.lock === false ? -1 : 0) - (r.fire ? .6 : 0) - (r.water ? .4 : 0) - (r.beds >= 8 ? .3 : 0);
  return { r, d, h: c.h, up: c.up, down: c.down, z, diff, lake: lake > .7, rad: rad > 5 ? 2 : rad > 1 ? 1 : 0, destr: destr > .3, snow: z > snowLine, score };
}
export const ORDINI = { comodi: ['Più comodi', (a, b) => a.score - b.score], vicini: ['Più vicini', (a, b) => a.d - b.d], bassi: ['Più bassi di quota', (a, b) => a.z - b.z] };

// ---------- la mappa della guida ----------
const BORDO = CONFINE.map(([la, lo]) => toKm(lo, la));
const xs = BORDO.map(p => p[0]), ys = BORDO.map(p => p[1]);
export const LOMBARDIA = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
// inquadra una lista di punti [kx, ky] in una tela W x H
export function inquadra(P, W, H, pad = 46) {
  const X = P.map(p => p[0]), Y = P.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, sc: Math.max(1.5, Math.min(24, (W - pad * 2) / Math.max(1, x1 - x0), (H - pad * 2) / Math.max(1, y1 - y0))) };
}
export function segno(c, x, y, biv, s = 1) { // casetta rossa: rifugio; botte arancione: bivacco
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath();
  if (biv) { c.moveTo(-5, 4.5); c.lineTo(-5, 0); c.arc(0, 0, 5, Math.PI, 0); c.lineTo(5, 4.5); } else { c.moveTo(-5, 5); c.lineTo(-5, -1); c.lineTo(0, -6); c.lineTo(5, -1); c.lineTo(5, 5); }
  c.closePath(); c.lineWidth = 2.4; c.strokeStyle = '#fff8e6'; c.stroke(); c.fillStyle = biv ? '#d9781f' : '#b3261e'; c.fill(); c.restore();
}
// la mappa satellitare, scritta pixel per pixel e sfumata: copiarla con drawImage da un'altra tela su alcuni PC non disegna niente
function terreno(c, W, H, v, { d, w: mw, h: mh, box: b }) {
  const w = c.canvas.width, h = c.canvas.height, img = c.createImageData(w, h), D = img.data, kx = mw / (b.x1 - b.x0), ky = mh / (b.y1 - b.y0);
  for (let y = 0, o = 0; y < h; y++) { const fy = (((y + .5) * H / h - H / 2) / v.sc + v.cy - b.y0) * ky - .5, j = Math.floor(fy), t = fy - j;
    for (let x = 0; x < w; x++, o += 4) { const fx = (((x + .5) * W / w - W / 2) / v.sc + v.cx - b.x0) * kx - .5, i = Math.floor(fx), u = fx - i; D[o + 3] = 255;
      if (i < 0 || j < 0 || i >= mw - 1 || j >= mh - 1) { D[o] = 233; D[o + 1] = 223; D[o + 2] = 198; continue; }
      const p = (j * mw + i) * 4, q = p + mw * 4; for (let n = 0; n < 3; n++) D[o + n] = (d[p + n] * (1 - u) + d[p + 4 + n] * u) * (1 - t) + (d[q + n] * (1 - u) + d[q + 4 + n] * u) * t; } }
  c.putImageData(img, 0, 0);
}
// v: vista { cx, cy, sc }; o: { me: [kx, ky], list: rifugi da mostrare, top: i primi in classifica, sel, goal, bmp: { d, w, h, box }: i pixel della mappa }
export function disegnaGuida(c, W, H, v, o) {
  const X = x => (x - v.cx) * v.sc + W / 2, Y = y => (y - v.cy) * v.sc + H / 2;
  const line = P => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); };
  terreno(c, W, H, v, o.bmp);
  c.beginPath(); c.rect(0, 0, W, H); BORDO.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath(); c.fillStyle = 'rgba(233,223,198,.78)'; c.fill('evenodd'); // fuori regione: appena accennato
  line(BORDO); c.closePath(); c.fillStyle = 'rgba(243,232,205,.28)'; c.fill();
  line(BORDO); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = '#6b4a2a'; c.lineWidth = 1.6; c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const put = [], text = (t, x, y, font, col, force) => { // un nome solo se non copre gli altri
    c.font = font; const w = c.measureText(t).width / 2 + 3; x = Math.max(w, Math.min(W - w, x)); if (y < 8 || y > H - 8) return; if (!force && put.some(p => Math.abs(p[0] - x) < p[2] + w && Math.abs(p[1] - y) < 14)) return;
    put.push([x, y, w]); c.lineWidth = 3; c.strokeStyle = 'rgba(248,240,220,.92)'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
  const on = (x, y, m = 0) => x > -m && y > -m && x < W + m && y < H + m;
  if (o.sel) { c.setLineDash([7, 6]); c.strokeStyle = '#1a5fb4'; c.lineWidth = 2; line([o.me, [o.sel.kx, o.sel.ky]]); c.stroke(); c.setLineDash([]); }
  const s = v.sc < 3 ? .62 : v.sc < 6 ? .8 : 1.1;
  for (const r of o.list) { const x = X(r.kx), y = Y(r.ky); if (on(x, y, 8)) segno(c, x, y, r.biv, s); }
  o.top.forEach((r, i) => { const x = X(r.kx), y = Y(r.ky); if (!on(x, y, 12)) return; // i consigliati, col loro posto in classifica
    c.beginPath(); c.arc(x, y, 9, 0, 6.283); c.fillStyle = '#2e6b34'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff8e6'; c.stroke(); c.fillStyle = '#fff'; c.font = '700 11px "IBM Plex Sans",sans-serif'; c.fillText(i + 1, x, y + .5); });
  const mark = (r, col) => { const x = X(r.kx), y = Y(r.ky); c.beginPath(); c.arc(x, y, 14, 0, 6.283); c.lineWidth = 3; c.strokeStyle = col; c.stroke(); };
  if (o.goal) mark(o.goal, '#d4a017');
  if (o.sel) { mark(o.sel, '#1a5fb4'); text(o.sel.n, X(o.sel.kx), Y(o.sel.ky) - 24, '700 13px "IBM Plex Sans",sans-serif', '#12407c', true); }
  const [mx, my] = [X(o.me[0]), Y(o.me[1])];
  if (on(mx, my)) { c.beginPath(); c.arc(mx, my, 7, 0, 6.283); c.fillStyle = '#1a5fb4'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); text('Tu', mx, my + 18, '700 13px "IBM Plex Sans",sans-serif', '#12407c', true); }
  for (const t of [...townsKm].sort((a, b) => b.rank - a.rank)) { if (t.rank < 2 && v.sc < 7) continue; const x = X(t.xy[0]), y = Y(t.xy[1]); if (!on(x, y)) continue; c.fillStyle = '#3a2c1c'; c.fillRect(x - 2, y - 2, 4, 4); text(t.n, x, y - 10, `600 ${t.rank > 2 ? 13 : 11}px "IBM Plex Sans",sans-serif`, '#3a2c1c'); }
  if (v.sc > 5) for (const r of [...o.top, ...o.list]) { const x = X(r.kx), y = Y(r.ky); if (r !== o.sel && on(x, y)) text(r.n, x, y + 17, '600 11px "IBM Plex Sans",sans-serif', '#5e1a14'); }
  // scala
  const km = v.sc > 12 ? 2 : v.sc > 5 ? 5 : v.sc > 2.5 ? 10 : 20; c.fillStyle = 'rgba(248,240,220,.9)'; c.fillRect(8, H - 28, km * v.sc + 60, 20); c.fillStyle = '#3a2c1c'; c.fillRect(14, H - 19, km * v.sc, 3); c.textAlign = 'left'; c.font = '600 11px "IBM Plex Sans",sans-serif'; c.fillText(km + ' km', 20 + km * v.sc, H - 17);
}
export function rifugioSotto(list, W, H, v, px, py) { // il rifugio più vicino al puntatore
  let best = null, bd = 14; for (const r of list) { const d = Math.hypot((r.kx - v.cx) * v.sc + W / 2 - px, (r.ky - v.cy) * v.sc + H / 2 - py); if (d < bd) { bd = d; best = r; } } return best;
}
