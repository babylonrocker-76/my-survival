// Il drone: sale a 100 m, gira in cerchio sopra il punto di partenza e perlustra tutto intorno: un chilometro, di più se chi lo guida è pratico.
// Qui i numeri, le posizioni e i disegni; cosa c'è da vedere lo decide game.js.
import { landAt, TILE } from './world.js';
import { ctxPannello } from './compat.js';

const TAU = Math.PI * 2;
export const DRONE = { alt: 100, ring: 9, up: 4, hear: 12, hearP: .1, rientro: 80, avanzo: 3 }; // quota (m), raggio del cerchio (m), secondi per salire; entro quanti metri lo si può notare al decollo, e con che probabilità; metri al secondo quando torna da te; sotto quanti minuti la carica avanzata non basta per ripartire
// quello che migliora con l'abilità «Pilota di droni», dal livello 0 al 5. Se cambi un numero, cambialo anche in skills.js
const PILOT = {
  R: [1000, 1150, 1300, 1450, 1600, 1750], // raggio visto (m). Oltre i 2 km i pezzi di mappa attorno a te potrebbero non esserci ancora
  batt: [30, 33, 36, 39, 42, 45],          // minuti di gioco in volo
  lap: [16, 15, 14, 12, 11, 10],           // secondi per un giro
  voli: [2, 2, 2, 2, 3, 3],                // voli con una carica
  case: [8, 8, 10, 14, 14, 18],            // quante case abitate si notano al massimo
};
export const pilot = l => Object.fromEntries(Object.entries(PILOT).map(([k, v]) => [k, v[l]]));
export const SILENZIO = 2; // da questo livello il decollo non lo sente nessuno
export const PRATICA = { giro: 5, nuovo: 3, dist: 500 }; // punti per il primo giro completo di un volo, e in più se è un posto nuovo: a più di tot metri dai voli precedenti
export const raggio = D => D.R || 1000; // i voli salvati prima dell'abilità non ce l'hanno
export const MARK = { danger: ['Pericoli', '#ff5a45'], people: ['Persone', '#ffb347'], animal: ['Animali', '#c79bf2'], place: ['Luoghi di interesse', '#8fe0c8'] };
export const START_A = -Math.PI / 2; // il giro comincia da nord e va in senso orario
export const DRONE_LAP = TAU;

// il fascio della telecamera, passando dall'angolo a0 ad a1 (contati dall'inizio del volo), ha inquadrato (x, y)?
export function sweptOver(D, x, y, a0, a1) {
  if (Math.hypot(x - D.x, y - D.y) > raggio(D)) return false;
  const th = ((Math.atan2(y - D.y, x - D.x) - START_A) % TAU + TAU) % TAU;
  return Math.floor((a1 - th) / TAU) > Math.floor((a0 - th) / TAU);
}
export function dronePos(D) { if (D.land) return D.land.p; const k = Math.max(0, D.h / DRONE.alt), a = START_A + D.a, r = DRONE.ring * k * k; return [D.x + Math.cos(a) * r, D.y + Math.sin(a) * r]; }

// l'atterraggio: scende piano e intanto torna verso chi lo guida, anche se si è spostato
export function startLanding(D) { const from = dronePos(D); D.land = { from, p: from, h: D.h, e: 0 }; }
export function landingStep(D, me, dt) { // true quando ha toccato terra
  const l = D.land, T = Math.max(1, DRONE.up * l.h / DRONE.alt, Math.hypot(me[0] - l.from[0], me[1] - l.from[1]) / DRONE.rientro);
  l.e = Math.min(1, l.e + dt / T); const k = l.e * l.e * (3 - 2 * l.e);
  l.p = [l.from[0] + (me[0] - l.from[0]) * k, l.from[1] + (me[1] - l.from[1]) * k]; D.h = l.h * (1 - k);
  return l.e >= 1;
}

// il drone visto dall'alto: più sale, più è vicino a chi guarda e più l'ombra si stacca
export function drawDrone(c, D, ox, oy, s, now) {
  const [x, y] = dronePos(D), k = D.h / DRONE.alt, X = x * s - ox, Y = y * s - oy, r = s * (.3 + .4 * k), a = START_A + D.a;
  c.save();
  if (k >= 1) { // dove sta guardando
    const g = c.createRadialGradient(X, Y, r, X, Y, s * 22); g.addColorStop(0, 'rgba(143,224,200,.16)'); g.addColorStop(1, 'rgba(143,224,200,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, s * 22, a - .3, a + .3); c.fill();
  }
  c.fillStyle = `rgba(0,0,0,${.35 - .2 * k})`; c.beginPath(); c.arc(X + s * 1.6 * k, Y + s * 2.2 * k, r * .8, 0, TAU); c.fill();
  c.translate(X, Y); c.rotate(a + Math.PI / 2);
  c.strokeStyle = '#15181a'; c.lineWidth = r * .2; c.lineCap = 'round';
  c.beginPath(); for (const q of [-1, 1]) { c.moveTo(-r * .75, -r * .75 * q); c.lineTo(r * .75, r * .75 * q); } c.stroke();
  for (const [px, py] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const hx = px * r * .75, hy = py * r * .75, b = now / 28 + px;
    c.fillStyle = 'rgba(210,220,225,.28)'; c.beginPath(); c.arc(hx, hy, r * .5, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(235,240,240,.6)'; c.lineWidth = r * .07; c.beginPath(); c.moveTo(hx - Math.cos(b) * r * .48, hy - Math.sin(b) * r * .48); c.lineTo(hx + Math.cos(b) * r * .48, hy + Math.sin(b) * r * .48); c.stroke(); }
  c.fillStyle = '#7d858a'; c.beginPath(); c.roundRect(-r * .28, -r * .42, r * .56, r * .84, r * .16); c.fill();
  c.fillStyle = Math.floor(now / 400) % 2 ? '#ff4a3a' : '#5a1a16'; c.beginPath(); c.arc(0, r * .28, r * .1, 0, TAU); c.fill();
  c.restore();
}

// la ripresa dall'alto: il terreno nel raggio del volo come lo vede la telecamera, disegnato una volta sola
let base = null, baseK = '';
function aerial(D, md) {
  const R = raggio(D), k = [D.x, D.y, R, md?.blds.length].join(); if (k === baseK) return base;
  const S = 680, sc = S / (2 * R), ox = D.x - R, oy = D.y - R, X = x => (x - ox) * sc, Y = y => (y - oy) * sc;
  base = document.createElement('canvas'); base.width = base.height = S; baseK = k;
  const c = ctxPannello(base), G = { 10: '#1d2f24', 20: '#26362a', 30: '#2c3b2e', 40: '#34402f', 50: '#363a37', 60: '#3d3f3c', 70: '#6a7270', 80: '#234050' };
  for (let y = 0; y < S; y += 5) for (let x = 0; x < S; x += 5) { c.fillStyle = G[landAt((ox + (x + 2.5) / sc) * TILE, (oy + (y + 2.5) / sc) * TILE)] || '#2c352e'; c.fillRect(x, y, 5, 5); }
  if (!md) return base;
  const see = b => b && b[2] >= ox && b[0] <= ox + 2 * R && b[3] >= oy && b[1] <= oy + 2 * R;
  const line = P => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); };
  c.lineCap = c.lineJoin = 'round';
  for (const w of md.water) { if (!see(w.box)) continue; if (w[0] === 'area') { c.fillStyle = '#2a5266'; c.beginPath(); for (const p of [w[1], ...(w[2] || [])]) { p.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath(); } c.fill('evenodd'); } else { c.strokeStyle = '#2f5a70'; c.lineWidth = Math.max(1, w[1] * sc); line(w[2]); c.stroke(); } }
  for (const r of md.roads) { if (r.f === 't' || !see(r.box)) continue; c.strokeStyle = /track|path|foot|cycle|bridle|steps/.test(r[0]) ? '#4c5148' : '#78807a'; c.lineWidth = Math.max(1, r[1] * sc); line(r[2]); c.stroke(); }
  for (const b of md.blds) { if (!see([b.x0, b.y0, b.x1, b.y1])) continue; c.fillStyle = '#a3a89d'; line(b.ring); c.closePath(); c.fill(); }
  return base;
}
// ripresa e segnalazioni in un cerchio di raggio r (in pixel). swept: radianti già inquadrati; beam: angolo del fascio, se è in volo
export function drawScan(c, cx, cy, r, D, md, marks, me, { swept = TAU, beam = null, labels = false } = {}) {
  const R = raggio(D), sc = r / R, X = x => cx + (x - D.x) * sc, Y = y => cy + (y - D.y) * sc;
  c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = '#0e1312'; c.fill(); c.clip();
  if (swept > 0) { c.save(); c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, START_A, START_A + Math.min(TAU, swept)); c.closePath(); c.clip(); c.drawImage(aerial(D, md), cx - r, cy - r, r * 2, r * 2); c.restore(); }
  c.strokeStyle = 'rgba(143,224,200,.22)'; c.lineWidth = 1; for (const q of [.25, .5, .75]) { c.beginPath(); c.arc(cx, cy, r * q, 0, TAU); c.stroke(); }
  if (beam != null) for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(143,224,200,${.2 * (1 - i / 14)})`; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, beam - (i + 1) * .045, beam - i * .045); c.fill(); }
  const order = { place: 0, animal: 1, people: 2, danger: 3 }, k = labels ? 1 : .62, taken = [];
  const L = [...marks].filter(m => Math.hypot(m.x - D.x, m.y - D.y) <= R).sort((a, b) => order[a.c] - order[b.c]);
  for (const m of L) { const x = X(m.x), y = Y(m.y); c.fillStyle = MARK[m.c][1]; c.strokeStyle = 'rgba(0,0,0,.75)'; c.lineWidth = 1.5; c.beginPath();
    if (m.c === 'danger') { const t = 8 * k; c.moveTo(x, y - t); c.lineTo(x + t, y + t * .8); c.lineTo(x - t, y + t * .8); c.closePath(); } else if (m.c === 'place') c.rect(x - 4 * k, y - 4 * k, 8 * k, 8 * k); else c.arc(x, y, 5 * k, 0, TAU);
    c.stroke(); c.fill(); }
  if (labels) { c.restore(); c.save(); c.font = '600 11px "IBM Plex Sans",sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(8,12,11,.9)';
    for (const m of L.slice().reverse()) { if (m.home) continue; const w = c.measureText(m.n).width / 2 + 3, x = Math.max(w, Math.min(cx * 2 - w, X(m.x))), y = Y(m.y) - 10; if (taken.some(([a, b, q]) => Math.abs(a - x) < q + w && Math.abs(b - y) < 13)) continue; taken.push([x, y, w]); c.strokeText(m.n, x, y); c.fillStyle = MARK[m.c][1]; c.fillText(m.n, x, y); } }
  if (me) { const d = Math.hypot(me[0] - D.x, me[1] - D.y), q = Math.min(1, R * .97 / (d || 1)); c.fillStyle = '#4da3ff'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx + (me[0] - D.x) * sc * q, cy + (me[1] - D.y) * sc * q, labels ? 6 : 4, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
  c.strokeStyle = 'rgba(143,224,200,.7)'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
}
