// Posti di blocco di carabinieri e polizia sulle strade principali.
// Un'auto di servizio messa di traverso, i coni, due o tre agenti e i lampeggianti sempre accesi,
// che di notte si vedono da centinaia di metri. Ogni tanto si spostano, sempre sugli incroci delle strade principali.
import { realCheckpoints, realCovers } from './real.js';
import { L, getLot } from './local.js';
import { hash } from './world.js';

export const CORPS = {
  cc: { n: 'Carabiniere', p: 'carabinieri', post: 'dei carabinieri', body: '#151b2b', stripe: '#b8282a', roof: '#151b2b', word: 'CARABINIERI' },
  ps: { n: 'Poliziotto', p: 'poliziotti', post: 'della polizia', body: '#e9edf1', stripe: '#1f4f97', roof: '#e9edf1', word: 'POLIZIA' },
};
let sites = null, real = null, realP = null;
const proc = new Map();
export function resetCheckpoints() { sites = real = realP = null; proc.clear(); }
// i posti di blocco attivi in un turno: fino a 8 tra tutti gli incroci adatti, ben distanziati, scelti a caso per turno
function pickReal(avoid, period) {
  if (!sites) sites = realCheckpoints(avoid, 250, 30).map((p, i) => ({ ...p, id: 'r' + i, corps: i % 3 === 1 ? 'ps' : 'cc', days: 4 + Math.floor(hash(i, 3, 515) * 6) }));
  const order = sites.map((c, i) => [hash(i, period, 521), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]), out = [];
  for (const c of order) { if (out.some(o => Math.hypot(o.nx - c.nx, o.ny - c.ny) < 450)) continue; c.mil = out.length % 4 === 0; c.fine = 10 + Math.floor(hash(period, out.length, 531) * 5); out.push(c); if (out.length >= 8) break; } // mil: dopo il collasso (societa.js) qui c'è un presidio dell'esercito, fino al giorno «fine»
  return out;
}

// tutti i posti di blocco entro r metri da (x, y), per il turno indicato
export function checkpointsNear(x, y, r, avoid, mods, period = 0) {
  if (!real || realP !== period) { real = pickReal(avoid, period); realP = period; }
  const out = real.filter(c => Math.hypot(c.x - x, c.y - y) < r);
  // fuori dalla zona reale: al massimo un posto di blocco ogni 600 m circa, sulla strada principale di un centro abitato
  const CELL = 20, cx0 = Math.floor((x - r) / L / CELL), cx1 = Math.floor((x + r) / L / CELL), cy0 = Math.floor((y - r) / L / CELL), cy1 = Math.floor((y + r) / L / CELL);
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
    const k = cx + ',' + cy + ',' + period;
    if (!proc.has(k)) {
      let cp = null;
      if (hash(cx, cy, 513) < 0.55) {
        const ox = cx * CELL + Math.floor(hash(cx + period * 7, cy, 518) * CELL), oy = cy * CELL + Math.floor(hash(cx, cy + period * 7, 519) * CELL);
        for (let t = 0; t < 25 && !cp; t++) {
          const lx = ox + (t % 5) - 2, ly = oy + Math.floor(t / 5) - 2;
          if (realCovers(lx, ly)) continue;
          const lot = getLot(lx, ly, mods), rd = lot.roads;
          if (!rd || rd.dirt || lot.cls !== 50 || !(rd.rt || rd.rl)) continue;
          const h = !!rd.rt, bx = lx * L, by = ly * L;
          cp = { id: 'p' + lx + ',' + ly, x: h ? bx + 18 : bx + 2.5, y: h ? by + 2.5 : by + 18, ang: h ? 0 : Math.PI / 2, wd: 5, corps: hash(lx, ly, 514) < 0.35 ? 'ps' : 'cc', days: 4 + Math.floor(hash(lx, ly, 516) * 6), mil: hash(lx, ly, 532) < .22, fine: 10 + Math.floor(hash(lx, ly, 533) * 5) };
        }
      }
      proc.set(k, cp);
    }
    const cp = proc.get(k); if (cp && Math.hypot(cp.x - x, cp.y - y) < r) out.push(cp);
  }
  return out;
}
// lampeggiante: due luci blu alternate, con doppio lampo
export function flashPhase(t, id) {
  const ph = (t / 1000 + id.length * 0.37) % 1, a = ph < 0.13 || (ph > 0.2 && ph < 0.33) ? 1 : 0, b = (ph > 0.5 && ph < 0.63) || (ph > 0.7 && ph < 0.83) ? 1 : 0;
  return [a, b];
}
// auto di servizio di traverso sulla carreggiata, coni ai lati
export function drawCheckpoint(c, cp, ox, oy, s, now, active, carOff = 0) { // carOff: metri percorsi andando via (null: l'auto non c'è)
  const C = CORPS[cp.corps], X = cp.x * s - ox, Y = cp.y * s - oy;
  c.save(); c.translate(X, Y); c.rotate(cp.ang);
  // coni sulla carreggiata, prima e dopo l'auto
  for (const dx of [-7, -5.5, 5.5, 7]) for (const dy of [-1.6, 1.6]) { if ((dx > 0) === (dy > 0) && Math.abs(dx) > 6) continue;
    const x = dx * s, y = dy * s * (cp.wd / 5);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(x + s * .06, y + s * .06, s * .2, 0, 6.283); c.fill();
    c.fillStyle = '#e2621b'; c.beginPath(); c.arc(x, y, s * .19, 0, 6.283); c.fill(); c.fillStyle = '#f1efe8'; c.beginPath(); c.arc(x, y, s * .11, 0, 6.283); c.fill(); c.fillStyle = '#e2621b'; c.beginPath(); c.arc(x, y, s * .05, 0, 6.283); c.fill(); }
  // l'auto: di traverso, a sbarrare metà strada (o in partenza lungo la strada)
  if (carOff === null) { c.restore(); return; }
  if (carOff > 0) c.translate(carOff * s, 0); else c.rotate(Math.PI / 2 * 0.85);
  const Lc = 4.4 * s, B = 1.85 * s, x = -Lc / 2, y = -B / 2;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.roundRect(x + s * .15, y + s * .2, Lc, B, s * .35); c.fill();
  c.fillStyle = '#121212'; for (const [a, b] of [[.18, 0], [.18, 1], [.78, 0], [.78, 1]]) c.fillRect(x + Lc * a - s * .3, y + (b ? B - s * .08 : -s * .08), s * .6, s * .16);
  const g = c.createLinearGradient(0, y, 0, y + B); g.addColorStop(0, shade(C.body, 1.25)); g.addColorStop(.5, C.body); g.addColorStop(1, shade(C.body, .7));
  c.fillStyle = g; c.beginPath(); c.roundRect(x, y, Lc, B, s * .35); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; c.stroke();
  c.fillStyle = C.stripe; c.fillRect(x + s * .2, y, Lc - s * .4, s * .13); c.fillRect(x + s * .2, y + B - s * .13, Lc - s * .4, s * .13); // fasce laterali
  c.fillStyle = '#1d262c'; // parabrezza e lunotto
  c.beginPath(); c.moveTo(x + Lc * .64, y + B * .14); c.lineTo(x + Lc * .74, y + B * .2); c.lineTo(x + Lc * .74, y + B * .8); c.lineTo(x + Lc * .64, y + B * .86); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x + Lc * .2, y + B * .18); c.lineTo(x + Lc * .27, y + B * .22); c.lineTo(x + Lc * .27, y + B * .78); c.lineTo(x + Lc * .2, y + B * .82); c.closePath(); c.fill();
  c.fillStyle = shade(C.roof, 1.1); c.beginPath(); c.roundRect(x + Lc * .28, y + B * .16, Lc * .35, B * .68, s * .15); c.fill();
  // barra luci sul tetto
  const [la, lb] = active ? flashPhase(now, cp.id) : [0, 0];
  c.fillStyle = '#222'; c.fillRect(x + Lc * .42, y + B * .14, s * .32, B * .72);
  c.fillStyle = la ? '#9fd0ff' : '#1d3f8a'; c.fillRect(x + Lc * .42 + 1, y + B * .16, s * .32 - 2, B * .33);
  c.fillStyle = lb ? '#9fd0ff' : '#1d3f8a'; c.fillRect(x + Lc * .42 + 1, y + B * .51, s * .32 - 2, B * .33);
  if (active) { c.fillStyle = 'rgba(255,250,220,.9)'; c.fillRect(x + Lc - s * .12, y + B * .12, s * .1, B * .2); c.fillRect(x + Lc - s * .12, y + B * .68, s * .1, B * .2); } // fari accesi
  c.restore();
}
// bagliore dei lampeggianti sopra il buio
export function drawFlashGlow(c, cp, ox, oy, s, now, dark) {
  const [a, b] = flashPhase(now, cp.id), X = cp.x * s - ox, Y = cp.y * s - oy;
  if (!a && !b) return;
  const k = dark < .3 ? .12 : dark, r = s * (4 + dark * 18);
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(X, Y, 0, X, Y, r);
  g.addColorStop(0, `rgba(120,170,255,${.75 * k})`); g.addColorStop(.25, `rgba(50,100,255,${.35 * k})`); g.addColorStop(1, 'rgba(20,40,160,0)');
  c.fillStyle = g; c.beginPath(); c.arc(X, Y, r, 0, 6.283); c.fill();
  c.restore();
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0');
}
