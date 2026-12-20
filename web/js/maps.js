// Mappa principale (Nord Italia, esagoni da 20 km) e mappa secondaria (esagono suddiviso in esagoni da 1 km).
import { map, toKm, BIG, SUB, hexCenter, hexCorners, pixToHex, hexComposition, landColor, landName, strikesKm, townsKm, radBaseAt, destructionAt, key, hexDist, landAt } from './world.js';
import { LAND } from './data.js';
import { poiInArea, BTYPES } from './local.js';

const S3 = Math.sqrt(3);

// --------- bitmap colorata della mappa reale ----------
let mainBmp = null, mainBox = null;
function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
export function buildMainBitmap() {
  const Lr = map.layers.main;
  const c = document.createElement('canvas'); c.width = Lr.W; c.height = Lr.H;
  const g = c.getContext('2d'), img = g.createImageData(Lr.W, Lr.H), d = img.data;
  const pal = {}; for (const k of Object.keys(LAND)) pal[k] = hexToRgb(LAND[k].c);
  for (let i = 0; i < Lr.cls.length; i++) {
    const p = pal[Lr.cls[i]] || pal[0];
    d[i * 4] = p[0]; d[i * 4 + 1] = p[1]; d[i * 4 + 2] = p[2]; d[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  mainBmp = c;
  const [x0, y0] = toKm(Lr.w, Lr.n), [x1, y1] = toKm(Lr.e, Lr.s);
  mainBox = { x0, y0, x1, y1 };
}

// --------- info esagoni principali (calcolata una volta) ----------
const bigInfo = new Map();
export function bigHexInfo(q, r) {
  const k = key(q, r);
  if (!bigInfo.has(k)) {
    const [cx, cy] = hexCenter(q, r, BIG);
    const comp = hexComposition(cx, cy, BIG, 1.6);
    let town = null, best = 1e9;
    for (const t of townsKm) { const [tq, tr] = pixToHex(t.xy[0], t.xy[1], BIG); if (tq === q && tr === r) { const sc = -t.rank * 100 + Math.hypot(t.xy[0] - cx, t.xy[1] - cy); if (sc < best) { best = sc; town = t.n; } } }
    bigInfo.set(k, { q, r, cx, cy, comp, town, rad: radBaseAt(cx, cy), destr: destructionAt(cx, cy), sea: comp.frac(0) > 0.85 });
  }
  return bigInfo.get(k);
}

// ================= MAPPA PRINCIPALE =================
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
      const k = key(q, r);
      if (st.visited[k]) { c.fillStyle = 'rgba(232,210,122,.08)'; c.fill(); }
      if (v.hover && v.hover[0] === q && v.hover[1] === r) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); }
      c.strokeStyle = 'rgba(240,235,220,.28)'; c.stroke();
      if (q === ph[0] && r === ph[1]) { c.strokeStyle = '#e8d27a'; c.lineWidth = 3; c.stroke(); c.lineWidth = 1; }
      else if (hexDist([q, r], ph) === 1) { c.strokeStyle = 'rgba(232,210,122,.45)'; c.setLineDash([6, 6]); c.stroke(); c.setLineDash([]); }
      if (v.sel && v.sel[0] === q && v.sel[1] === r) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.lineWidth = 1; }
    }
  }
  // città
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const t of townsKm) {
    if (t.rank === 1 && v.sc < 6) continue;
    if (t.rank === 2 && v.sc < 1.5) continue;
    const x = X(t.xy[0]), y = Y(t.xy[1]);
    if (x < -50 || y < -20 || x > W + 50 || y > H + 20) continue;
    const hit = strikesKm.find(s => s.n === t.n);
    c.fillStyle = hit ? '#ff8a4a' : '#efe7d6'; c.beginPath(); c.arc(x, y, t.rank === 3 ? 4 : 2.5, 0, 7); c.fill();
    c.font = `${t.rank === 3 ? 600 : 500} ${t.rank === 3 ? 14 : 12}px "IBM Plex Sans", sans-serif`;
    c.lineWidth = 3; c.strokeStyle = 'rgba(15,12,10,.8)'; c.strokeText(t.n, x, y - 12); c.fillText(t.n, x, y - 12);
  }
  for (const s of strikesKm) {
    if (townsKm.some(t => t.n === s.n)) continue;
    const x = X(s.xy[0]), y = Y(s.xy[1]);
    c.fillStyle = '#ff8a4a'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill();
    c.font = '500 12px "IBM Plex Sans", sans-serif'; c.lineWidth = 3; c.strokeStyle = 'rgba(15,12,10,.8)'; c.strokeText(s.n, x, y - 12); c.fillStyle = '#ff8a4a'; c.fillText(s.n, x, y - 12);
  }
  // giocatore
  const px = X(st.kx), py = Y(st.ky);
  c.fillStyle = '#e8d27a'; c.strokeStyle = '#14191d'; c.lineWidth = 2;
  c.beginPath(); c.arc(px, py, 6, 0, 7); c.fill(); c.stroke(); c.lineWidth = 1;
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
export function drawSub(c, W, H, st, big, opts) {
  c.fillStyle = '#14191d'; c.fillRect(0, 0, W, H);
  const sc = Math.min(W / (BIG * 2.1), H / (BIG * S3 * 1.08));
  const X = x => (x - big.cx) * sc + W / 2, Y = y => (y - big.cy) * sc + H / 2;
  const hs = SUB * sc;
  const ph = pixToHex(st.kx, st.ky, SUB);
  for (const h of big.list) {
    const x = X(h.cx), y = Y(h.cy);
    const cs = hexCorners(x, y, hs * 0.985);
    c.beginPath(); cs.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath();
    c.fillStyle = landColor(h.dom); c.fill();
    // seconda classe come mezza tinta
    const sec = h.comp.list[1];
    if (sec && sec[1] > 0.2) { c.save(); c.clip(); c.fillStyle = landColor(sec[0]); c.globalAlpha = 0.55; c.beginPath(); c.moveTo(x - hs, y + hs); c.lineTo(x + hs, y - hs); c.lineTo(x + hs, y + hs); c.closePath(); c.fill(); c.restore(); }
    // simboli
    if (h.built > 0.12) { const n = Math.min(6, Math.round(h.built * 7)); c.fillStyle = 'rgba(40,30,28,.75)'; for (let k = 0; k < n; k++) { const a = k * 2.4, rr = hs * 0.4 * (k ? 1 : 0); c.fillRect(x + Math.cos(a) * rr - hs * .13, y + Math.sin(a) * rr - hs * .13, hs * .26, hs * .26); } }
    else if (h.forest > 0.4) { c.fillStyle = 'rgba(25,40,22,.7)'; for (let k = 0; k < 4; k++) { const a = k * 1.7; c.beginPath(); c.arc(x + Math.cos(a) * hs * .4, y + Math.sin(a) * hs * .4, hs * .16, 0, 7); c.fill(); } }
    if (opts.showRad) { const rv = radBaseAt(h.cx, h.cy) * opts.decay; if (rv > 0.3) { c.fillStyle = `rgba(230,80,30,${Math.min(.5, Math.log10(rv + 1) * .25)})`; c.beginPath(); cs.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); } }
    if (!st.seenSub[key(h.q, h.r)]) { c.fillStyle = 'rgba(15,15,18,.28)'; c.beginPath(); cs.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(240,235,220,.18)'; c.beginPath(); cs.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.stroke();
    const isP = h.q === ph[0] && h.r === ph[1];
    const isH = subView.hover && subView.hover.q === h.q && subView.hover.r === h.r;
    const isS = subView.sel && subView.sel.q === h.q && subView.sel.r === h.r;
    if (isH || isS || isP) { c.lineWidth = isP ? 3 : 2; c.strokeStyle = isP ? '#e8d27a' : '#fff'; c.stroke(); c.lineWidth = 1; }
  }
  // contorno dell'esagono principale
  const bc = hexCorners(X(big.cx), Y(big.cy), BIG * sc);
  c.strokeStyle = 'rgba(232,210,122,.7)'; c.lineWidth = 2; c.beginPath(); bc.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.stroke(); c.lineWidth = 1;
  // paesi
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const t of townsKm) {
    const [tq, tr] = pixToHex(t.xy[0], t.xy[1], BIG);
    if (tq !== big.q || tr !== big.r) continue;
    const x = X(t.xy[0]), y = Y(t.xy[1]);
    c.font = `600 ${t.rank > 1 ? 15 : 12}px "IBM Plex Sans", sans-serif`; c.lineWidth = 3; c.strokeStyle = 'rgba(15,12,10,.85)'; c.strokeText(t.n, x, y); c.fillStyle = '#f2ead8'; c.fillText(t.n, x, y);
  }
  for (const s of strikesKm) { const [tq, tr] = pixToHex(s.xy[0], s.xy[1], BIG); if (tq === big.q && tr === big.r) { const x = X(s.xy[0]), y = Y(s.xy[1]); c.fillStyle = 'rgba(255,120,40,.8)'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.fillStyle = '#ffd08a'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } }
  // giocatore
  const px = X(st.kx), py = Y(st.ky);
  c.fillStyle = '#e8d27a'; c.strokeStyle = '#14191d'; c.lineWidth = 2; c.beginPath(); c.arc(px, py, 6, 0, 7); c.fill(); c.stroke(); c.lineWidth = 1;
  return { X, Y, sc };
}
export function subPick(W, H, big, mx, my) {
  const sc = Math.min(W / (BIG * 2.1), H / (BIG * S3 * 1.08));
  const x = (mx - W / 2) / sc + big.cx, y = (my - H / 2) / sc + big.cy;
  const [q, r] = pixToHex(x, y, SUB);
  return big.list.find(h => h.q === q && h.r === r) || null;
}

export function subHexDetails(h) {
  const inside = (x, y) => { const [q, r] = pixToHex(x, y, SUB); return q === h.q && r === h.r; };
  const poi = poiInArea(h.cx, h.cy, SUB, inside);
  return { poi: Object.entries(poi).map(([k, n]) => `${BTYPES[k].n}${n > 1 ? ' ×' + n : ''}`), destr: destructionAt(h.cx, h.cy), rad: radBaseAt(h.cx, h.cy) };
}
export const compText = comp => comp.list.filter(([, f]) => f >= 0.05).slice(0, 4).map(([c, f]) => `${landName(c)} ${Math.round(f * 100)}%`).join(' · ');
export { landAt };
