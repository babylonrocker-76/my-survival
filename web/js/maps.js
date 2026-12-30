// Mappa principale (Nord Italia, esagoni da 20 km) e mappa secondaria (esagono suddiviso in esagoni da 1 km).
import { map, TILE, toKm, BIG, SUB, hexCenter, hexCorners, pixToHex, hexComposition, landColor, landName, strikesKm, townsKm, radBaseAt, destructionAt, key, hexDist, landAt, elevAt } from './world.js';
import { LAND, EMP_KM } from './data.js';
import { poiInArea, BTYPES } from './local.js';
import { realCovers, realBldsIn } from './real.js';
import { segno } from './rifugi.js';
import { drawTerritori } from './societa.js';
import { fiammella } from './incendi.js';
import { drawMete, drawTu } from './carta.js';
import { ctxPannello } from './compat.js';
import { PAESI, nomiPaesi } from './paesi.js';

const S3 = Math.sqrt(3);

// --------- bitmap colorata della mappa reale ----------
let mainBmp = null, mainPx = null, mainBox = null;
function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
export function buildMainBitmap() {
  const Lr = map.layers.main;
  const c = document.createElement('canvas'); c.width = Lr.W; c.height = Lr.H;
  const g = ctxPannello(c), img = g.createImageData(Lr.W, Lr.H), d = img.data;
  const pal = {}; for (const k of Object.keys(LAND)) pal[k] = hexToRgb(LAND[k].c);
  const D = map.dem.main && map.dem.main.W === Lr.W ? map.dem.main : null; // rilievo ombreggiato dalla quota reale
  const cx = Lr.res * 111320 * Math.cos(45.5 * Math.PI / 180), cy = Lr.res * 110570;
  for (let i = 0; i < Lr.cls.length; i++) {
    const p = pal[Lr.cls[i]] || pal[0];
    let k = 1;
    if (D) { const x = i % Lr.W, y = (i / Lr.W) | 0;
      if (x > 0 && y > 0 && x < Lr.W - 1 && y < Lr.H - 1) { const z = D.z, gx = (z[i + 1] - z[i - 1]) / (2 * cx), gy = (z[i + Lr.W] - z[i - Lr.W]) / (2 * cy); k = Math.max(.45, Math.min(1.45, 1 + (-gx - gy) * 1.6)); } }
    d[i * 4] = Math.min(255, p[0] * k); d[i * 4 + 1] = Math.min(255, p[1] * k); d[i * 4 + 2] = Math.min(255, p[2] * k * (k < 1 ? 1.08 : 1)); d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  mainBmp = c; mainPx = d;
  const [x0, y0] = toKm(Lr.w, Lr.n), [x1, y1] = toKm(Lr.e, Lr.s);
  mainBox = { x0, y0, x1, y1 };
}

export const mainBitmap = () => ({ d: mainPx, w: mainBmp.width, h: mainBmp.height, box: mainBox });

// --------- info esagoni principali (calcolata una volta) ----------
const bigInfo = new Map();
export function bigHexInfo(q, r) {
  const k = key(q, r);
  if (!bigInfo.has(k)) {
    const [cx, cy] = hexCenter(q, r, BIG);
    const comp = hexComposition(cx, cy, BIG, 1.6);
    let town = null, best = 1e9;
    for (const t of townsKm) { const [tq, tr] = pixToHex(t.xy[0], t.xy[1], BIG); if (tq === q && tr === r) { const sc = -t.rank * 100 + Math.hypot(t.xy[0] - cx, t.xy[1] - cy); if (sc < best) { best = sc; town = t.n; } } }
    town ||= PAESI.find(t => { const [tq, tr] = pixToHex(t.xy[0], t.xy[1], BIG); return tq === q && tr === r; })?.n || null; // il più grande
    bigInfo.set(k, { q, r, cx, cy, comp, town, rad: radBaseAt(cx, cy), destr: destructionAt(cx, cy), sea: comp.frac(0) > 0.85 });
  }
  return bigInfo.get(k);
}

// ================= MAPPA PRINCIPALE =================
const cittaGrandi = new Set(townsKm.filter(t => t.rank > 1).map(t => t.n)); // hanno già il loro segno
export const mainView = { cx: 0, cy: 0, sc: 3, hover: null, sel: null };

export function drawMain(c, W, H, st, opts) {
  const v = mainView;
  c.fillStyle = '#14191d'; c.fillRect(0, 0, W, H);
  const X = x => (x - v.cx) * v.sc + W / 2, Y = y => (y - v.cy) * v.sc + H / 2;
  c.imageSmoothingEnabled = v.sc < 4;
  c.drawImage(mainBmp, X(mainBox.x0), Y(mainBox.y0), (mainBox.x1 - mainBox.x0) * v.sc, (mainBox.y1 - mainBox.y0) * v.sc);
  c.imageSmoothingEnabled = true;
  // velo seppia post-atomico
  c.fillStyle = 'rgba(40,28,20,.28)'; c.fillRect(0, 0, W, H);
  // zone colpite
  for (const s of strikesKm) {
    const k = Math.cbrt(s.kt / 100), x = X(s.xy[0]), y = Y(s.xy[1]);
    const gr = c.createRadialGradient(x, y, 0, x, y, 16 * k * v.sc);
    gr.addColorStop(0, 'rgba(255,120,40,.55)'); gr.addColorStop(0.25, 'rgba(160,40,20,.35)'); gr.addColorStop(1, 'rgba(60,10,5,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, 16 * k * v.sc, 0, 7); c.fill();
  }
  // pennacchi di ricaduta (stimati)
  if (opts.showRad) {
    const step = 6;
    for (let py = 0; py < H; py += step) for (let px = 0; px < W; px += step) {
      const x = (px - W / 2) / v.sc + v.cx, y = (py - H / 2) / v.sc + v.cy;
      const r = radBaseAt(x, y) * opts.decay;
      if (r < 0.3) continue;
      c.fillStyle = `rgba(220,${Math.max(0, 200 - r * 8)},40,${Math.min(.45, Math.log10(r + 1) * .22)})`; c.fillRect(px, py, step, step);
    }
  }
  // esagoni
  const qMin = Math.floor(((-W / 2) / v.sc + v.cx) / (BIG * 1.5)) - 1, qMax = Math.ceil(((W / 2) / v.sc + v.cx) / (BIG * 1.5)) + 1;
  const ph = pixToHex(st.kx, st.ky, BIG);
  c.lineWidth = 1;
  for (let q = qMin; q <= qMax; q++) {
    const rMin = Math.floor(((-H / 2) / v.sc + v.cy) / (BIG * S3) - q / 2) - 1, rMax = Math.ceil(((H / 2) / v.sc + v.cy) / (BIG * S3) - q / 2) + 1;
    for (let r = rMin; r <= rMax; r++) {
      const [hx, hy] = hexCenter(q, r, BIG);
      const cs = hexCorners(hx, hy, BIG);
      c.beginPath(); cs.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath();
      const k = key(q, r), kn = st.know ? st.know(q, r) : 3;
      if (kn === 1) { c.fillStyle = 'rgba(22,24,28,.86)'; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(200,190,170,.05)'; c.beginPath(); for (let d = -BIG * 2; d < BIG * 2; d += 2.5) { c.moveTo(X(hx + d - BIG), Y(hy - BIG)); c.lineTo(X(hx + d + BIG), Y(hy + BIG)); } c.stroke(); c.restore(); }
      else if (kn === 2) { c.fillStyle = 'rgba(22,24,28,.3)'; c.fill(); }
      if (st.visited[k]) { c.fillStyle = 'rgba(232,210,122,.08)'; c.fill(); }
      if (v.hover && v.hover[0] === q && v.hover[1] === r) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); }
      c.strokeStyle = 'rgba(240,235,220,.28)'; c.stroke();
      if (q === ph[0] && r === ph[1]) { c.strokeStyle = '#e8d27a'; c.lineWidth = 3; c.stroke(); c.lineWidth = 1; }
      else if (hexDist([q, r], ph) === 1) { c.strokeStyle = 'rgba(232,210,122,.45)'; c.setLineDash([6, 6]); c.stroke(); c.setLineDash([]); }
      if (v.sel && v.sel[0] === q && v.sel[1] === r) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.lineWidth = 1; }
    }
  }
  if (st.bande?.length) drawTerritori(c, st.bande, st.giorno, X, Y, v.sc);
  for (const f of st.fuochi || []) { const x = X(f.x), y = Y(f.y); if (x > -20 && y > -20 && x < W + 20 && y < H + 20) fiammella(c, x, y, Math.max(4, Math.min(9, v.sc * 1.2)), performance.now()); }
  // città
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const t of townsKm) {
    if (t.rank === 1) continue; // con gli altri paesi, qui sotto
    if (t.rank === 2 && v.sc < 1.5) continue;
    if (st.names && !st.names(t.xy[0], t.xy[1])) continue; // i nomi si leggono solo su una carta
    const x = X(t.xy[0]), y = Y(t.xy[1]);
    if (x < -50 || y < -20 || x > W + 50 || y > H + 20) continue;
    const hit = strikesKm.find(s => s.n === t.n);
    c.fillStyle = hit ? '#ff8a4a' : '#efe7d6'; c.beginPath(); c.arc(x, y, t.rank === 3 ? 4 : 2.5, 0, 7); c.fill();
    c.font = `${t.rank === 3 ? 600 : 500} ${t.rank === 3 ? 14 : 12}px "IBM Plex Sans", sans-serif`;
    c.lineWidth = 3; c.strokeStyle = 'rgba(15,12,10,.8)'; c.strokeText(t.n, x, y - 12); c.fillText(t.n, x, y - 12);
  }
  // gli altri paesi, avvicinandosi: prima le cittadine, poi i comuni, poi le frazioni, dove c'è posto
  if (v.sc >= 6) {
    const presi = [...townsKm.filter(t => t.rank > 1), ...strikesKm].map(t => [X(t.xy[0]), Y(t.xy[1]) - 6, t.n.length * 4]).filter(([x, y]) => x > -200 && y > -50 && x < W + 200 && y < H + 50);
    for (const p of nomiPaesi(c, W, H, { X, Y: y => Y(y) - 11, min: v.sc >= 26 ? 0 : v.sc >= 11 ? 1 : 2, aria: [16, 28], presi, vede: t => !cittaGrandi.has(t.n) && (!st.names || st.names(...t.xy)), font: () => '500 11px "IBM Plex Sans", sans-serif' })) {
      c.font = p.font; c.fillStyle = '#d5ccb8'; c.beginPath(); c.arc(p.x, p.y + 11, 2, 0, 7); c.fill();
      c.lineWidth = 3; c.strokeStyle = 'rgba(15,12,10,.8)'; c.strokeText(p.n, p.x, p.y); c.fillText(p.n, p.x, p.y);
    }
  }
  for (const s of strikesKm) {
    if (townsKm.some(t => t.n === s.n)) continue;
    const x = X(s.xy[0]), y = Y(s.xy[1]);
    c.fillStyle = '#ff8a4a'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill();
    if (st.names && !st.names(s.xy[0], s.xy[1])) continue;
    c.font = '500 12px "IBM Plex Sans", sans-serif'; c.lineWidth = 3; c.strokeStyle = 'rgba(15,12,10,.8)'; c.strokeText(s.n, x, y - 12); c.fillStyle = '#ff8a4a'; c.fillText(s.n, x, y - 12);
  }
  if (v.sc >= 3) for (const r of st.huts || []) { const x = X(r.kx), y = Y(r.ky); if (x > -8 && y > -8 && x < W + 8 && y < H + 8) segno(c, x, y, r.biv, v.sc < 6 ? .6 : .9); } // dalla guida ai rifugi
  // raggio dell'impulso elettromagnetico (40 km): dentro, ogni chip è bruciato
  c.save(); c.setLineDash([6, 6]); c.strokeStyle = 'rgba(140,190,255,.7)'; c.lineWidth = 1.5;
  for (const s of strikesKm) { c.beginPath(); c.arc(X(s.xy[0]), Y(s.xy[1]), EMP_KM * v.sc, 0, 7); c.stroke(); }
  c.restore();
  // giocatore
  const px = X(st.kx), py = Y(st.ky);
  if (st.goal) drawMete(c, W, H, { X: x => X(x * TILE), Y: y => Y(y * TILE), me: [px, py], mete: [], goal: st.goal });
  drawTu(c, px, py, null); c.lineWidth = 1;
  return { X, Y };
}
export function mainPick(W, H, mx, my) {
  const v = mainView;
  const x = (mx - W / 2) / v.sc + v.cx, y = (my - H / 2) / v.sc + v.cy;
  return pixToHex(x, y, BIG);
}

// ================= MAPPA SECONDARIA =================
const subCache = new Map();
export function subHexes(q, r) {
  const k = key(q, r);
  if (subCache.has(k)) return subCache.get(k);
  const [cx, cy] = hexCenter(q, r, BIG);
  const [sq, sr] = pixToHex(cx, cy, SUB);
  const R = Math.ceil(BIG / SUB) + 2;
  const list = [];
  for (let dq = -R; dq <= R; dq++) for (let dr = Math.max(-R, -dq - R); dr <= Math.min(R, -dq + R); dr++) {
    const [hx, hy] = hexCenter(sq + dq, sr + dr, SUB);
    const [bq, br] = pixToHex(hx, hy, BIG);
    if (bq !== q || br !== r) continue;
    const comp = hexComposition(hx, hy, SUB, 0.22);
    list.push({ q: sq + dq, r: sr + dr, cx: hx, cy: hy, comp, dom: comp.dom, built: comp.frac(50), forest: comp.frac(10), water: comp.frac(80) + comp.frac(0) });
  }
  const out = { q, r, cx, cy, list };
  subCache.set(k, out);
  return out;
}

export const subView = { hover: null, sel: null };
// zoom e spostamento della mappa secondaria (rotellina del mouse)
export const subCam = { z: 1, dx: 0, dy: 0 };
function subTf(W, H, big) { const sc = Math.min(W / (BIG * 2.1), H / (BIG * S3 * 1.08)) * subCam.z; return { sc, cx: big.cx + subCam.dx, cy: big.cy + subCam.dy }; }
export function drawSub(c, W, H, st, big, opts) {
  c.fillStyle = '#14191d'; c.fillRect(0, 0, W, H);
  const { sc, cx: ccx, cy: ccy } = subTf(W, H, big);
  const X = x => (x - ccx) * sc + W / 2, Y = y => (y - ccy) * sc + H / 2;
  const hs = SUB * sc;
  const ph = pixToHex(st.kx, st.ky, SUB);
  for (const h of big.list) {
    const x = X(h.cx), y = Y(h.cy);
    const cs = hexCorners(x, y, hs * 0.985), kn = st.know ? st.know(h.q, h.r, h.cx, h.cy) : 3;
    h.kn = kn;
    c.beginPath(); cs.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath();
    if (kn === 0) { // mai visto: nebbia
      c.fillStyle = '#1d2024'; c.fill(); c.fillStyle = 'rgba(200,190,170,.04)'; c.beginPath(); c.arc(x + hs * .2, y - hs * .1, hs * .5, 0, 7); c.fill();
      const isP0 = h.q === ph[0] && h.r === ph[1], isS0 = subView.sel && subView.sel.q === h.q && subView.sel.r === h.r, isH0 = subView.hover && subView.hover.q === h.q && subView.hover.r === h.r;
      c.strokeStyle = isS0 || isH0 ? '#fff' : 'rgba(240,235,220,.06)'; c.lineWidth = isS0 || isH0 ? 2 : 1; c.beginPath(); cs.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.stroke(); c.lineWidth = 1;
      continue;
    }
    c.fillStyle = landColor(h.dom); c.fill();
    // seconda classe come mezza tinta
    const sec = h.comp.list[1];
    if (sec && sec[1] > 0.2) { c.save(); c.clip(); c.fillStyle = landColor(sec[0]); c.globalAlpha = 0.35; c.beginPath(); c.moveTo(x - hs, y + hs); c.lineTo(x + hs, y - hs); c.lineTo(x + hs, y + hs); c.closePath(); c.fill(); c.restore(); }
    // simboli
    if (h.built > 0.12) { const n = Math.min(6, Math.round(h.built * 7)); c.fillStyle = 'rgba(40,30,28,.42)'; for (let k = 0; k < n; k++) { const a = k * 2.4, rr = hs * 0.4 * (k ? 1 : 0); c.fillRect(x + Math.cos(a) * rr - hs * .13, y + Math.sin(a) * rr - hs * .13, hs * .26, hs * .26); } }
    else if (h.forest > 0.4 && kn === 3) { c.fillStyle = 'rgba(25,40,22,.4)'; for (let k = 0; k < 4; k++) { const a = k * 1.7; c.beginPath(); c.arc(x + Math.cos(a) * hs * .4, y + Math.sin(a) * hs * .4, hs * .16, 0, 7); c.fill(); } }
    if (opts.showRad) { const rv = radBaseAt(h.cx, h.cy) * opts.decay; if (rv > 0.3) { c.fillStyle = `rgba(230,80,30,${Math.min(.5, Math.log10(rv + 1) * .25)})`; c.beginPath(); cs.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); } }
    if (kn === 2) { c.fillStyle = 'rgba(28,26,24,.42)'; c.beginPath(); cs.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(240,235,220,.18)'; c.beginPath(); cs.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.stroke();
    const isP = h.q === ph[0] && h.r === ph[1];
    const isH = subView.hover && subView.hover.q === h.q && subView.hover.r === h.r;
    const isS = subView.sel && subView.sel.q === h.q && subView.sel.r === h.r;
    if (isH || isS || isP) { c.lineWidth = isP ? 3 : 2; c.strokeStyle = isP ? '#e8d27a' : '#fff'; c.stroke(); c.lineWidth = 1; }
  }
  // contorno dell'esagono principale
  const bc = hexCorners(X(big.cx), Y(big.cy), BIG * sc);
  c.strokeStyle = 'rgba(232,210,122,.7)'; c.lineWidth = 2; c.beginPath(); bc.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.stroke(); c.lineWidth = 1;
  if (st.bande?.length) { c.save(); c.beginPath(); bc.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.clip(); drawTerritori(c, st.bande, st.giorno, X, Y, sc); c.restore(); }
  for (const f of st.fuochi || []) { const [tq, tr] = pixToHex(f.x, f.y, BIG); if (tq === big.q && tr === big.r) fiammella(c, X(f.x), Y(f.y), Math.max(5, Math.min(13, sc * .3)), performance.now()); }
  // paesi
  c.textAlign = 'center'; c.textBaseline = 'middle';
  // prima i centri più grandi: un nome che ne coprirebbe un altro compare con lo zoom, e così le frazioni
  const quiDentro = t => { const [q, r] = pixToHex(t.xy[0], t.xy[1], BIG); return q === big.q && r === big.r && (!st.names || st.names(...t.xy)); };
  for (const p of nomiPaesi(c, W, H, { X, Y, min: subCam.z >= 2.2 ? 0 : 1, aria: [20, 34], vede: quiDentro, font: l => `${l ? 600 : 500} ${l > 2 ? 15 : l ? 12 : 11}px "IBM Plex Sans", sans-serif` })) {
    c.font = p.font; c.lineWidth = 3; c.strokeStyle = 'rgba(15,12,10,.85)'; c.strokeText(p.n, p.x, p.y); c.fillStyle = p.t.liv ? '#f2ead8' : '#d5ccb8'; c.fillText(p.n, p.x, p.y);
  }
  for (const r of st.huts || []) { // dalla guida ai rifugi: il nome con lo zoom o scegliendo l'esagono
    const [tq, tr] = pixToHex(r.kx, r.ky, BIG); if (tq !== big.q || tr !== big.r) continue;
    const x = X(r.kx), y = Y(r.ky), [hq, hr] = pixToHex(r.kx, r.ky, SUB); segno(c, x, y, r.biv, 1.1);
    if (subCam.z >= 2 || subView.sel?.q === hq && subView.sel.r === hr) { c.font = '600 12px "IBM Plex Sans", sans-serif'; c.lineWidth = 3; c.strokeStyle = 'rgba(15,12,10,.85)'; c.strokeText(r.n, x, y + 17); c.fillStyle = '#ffd9a8'; c.fillText(r.n, x, y + 17); }
  }
  for (const s of strikesKm) { const [tq, tr] = pixToHex(s.xy[0], s.xy[1], BIG); if (tq === big.q && tr === big.r) { const x = X(s.xy[0]), y = Y(s.xy[1]); c.fillStyle = 'rgba(255,120,40,.8)'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.fillStyle = '#ffd08a'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } }
  // giocatore
  const px = X(st.kx), py = Y(st.ky);
  drawMete(c, W, H, { X: x => X(x * TILE), Y: y => Y(y * TILE), me: [px, py], mete: st.mete || [], goal: st.goal });
  drawTu(c, px, py, null); c.lineWidth = 1;
  return { X, Y, sc };
}
export function subZoomAt(W, H, big, mx, my, f) { // zoom verso il punto sotto il mouse
  const a = subTf(W, H, big), px = (mx - W / 2) / a.sc + a.cx, py = (my - H / 2) / a.sc + a.cy;
  subCam.z = Math.max(1, Math.min(6, subCam.z * f));
  if (subCam.z === 1) { subCam.dx = subCam.dy = 0; return; }
  const b = subTf(W, H, big); subCam.dx += px - ((mx - W / 2) / b.sc + b.cx); subCam.dy += py - ((my - H / 2) / b.sc + b.cy);
}
export function subPick(W, H, big, mx, my) {
  const { sc, cx, cy } = subTf(W, H, big);
  const x = (mx - W / 2) / sc + cx, y = (my - H / 2) / sc + cy;
  const [q, r] = pixToHex(x, y, SUB);
  return big.list.find(h => h.q === q && h.r === r) || null;
}

// I luoghi notevoli sono quelli che trovi davvero: gli edifici della mappa reale dove il pezzo è arrivato, quelli generati solo
// dove la mappa reale non si può avere (senzaRete). Gli altri lotti restano in `mancano`, finché non arriva il loro pezzo.
const NON_NOTEVOLI = new Set(['casa', 'villa', 'condominio', 'box', 'casa_tua']), DA_SCOPRIRE = ['armeria', 'carabinieri', 'centro'];
export function subHexDetails(h, senzaRete = () => true) {
  const inside = (x, y) => { const [q, r] = pixToHex(x, y, SUB); return q === h.q && r === h.r; };
  const mancano = [], poi = poiInArea(h.cx, h.cy, SUB, inside, (lx, ly) => { if (realCovers(lx, ly)) return true; if (senzaRete(lx, ly)) return false; mancano.push([lx, ly]); return true; });
  const R = SUB / TILE, X = h.cx / TILE, Y = h.cy / TILE;
  for (const b of realBldsIn(X - R, Y - R, X + R, Y + R)) if (!NON_NOTEVOLI.has(b.kind) && inside((b.x0 + b.x1) / 2 * TILE, (b.y0 + b.y1) / 2 * TILE)) poi[b.kind] = (poi[b.kind] || 0) + 1;
  for (const k of DA_SCOPRIRE) delete poi[k]; // si segnano fra le mete, quando li scopri
  let zmin = 1e9, zmax = 0; // quote minima e massima su una griglia di punti
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = h.cx + i * SUB * .22, y = h.cy + j * SUB * .22; if (!inside(x, y)) continue; const z = elevAt(x, y); zmin = Math.min(zmin, z); zmax = Math.max(zmax, z); }
  return { mancano, poiK: poi, poi: Object.entries(poi).map(([k, n]) => `${BTYPES[k].n}${n > 1 ? ' ×' + n : ''}`), destr: destructionAt(h.cx, h.cy), rad: radBaseAt(h.cx, h.cy), zmin: zmin > 1e8 ? 0 : zmin, zmax };
}
export const compText = comp => comp.list.filter(([, f]) => f >= 0.05).slice(0, 4).map(([c, f]) => `${landName(c)} ${Math.round(f * 100)}%`).join(' · ');
export { landAt };
