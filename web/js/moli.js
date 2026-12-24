// I moli. Quelli veri arrivano con la mappa di dettaglio (server/osm_tiles.py, `piers`); qui ci sono quelli che nei dati
// aperti mancano e il disegno. Un molo è ['linea', pietra, punti, larghezza] oppure ['area', pietra, contorno], in caselle.
// Ci si cammina sopra, anche coi cavalli, e ci si ormeggia da tutti i lati (caselle e aggiunte a partita in corso: real.js).
import { toKm, TILE } from './world.js';

// mancano nella mappa: riva di Pescarenico, in piazza Era e di fronte all'isola. [lat, lon] a terra, [lat, lon] in acqua
const IN_PIU = [
  [[45.844668, 9.397543], [45.844532, 9.397260]],
  [[45.846857, 9.395652], [45.846794, 9.395434]],
];
export const MOLO_W = 3;
const tile = ([lat, lon]) => { const [x, y] = toKm(lon, lat); return [x / TILE, y / TILE]; };
export const moliInPiu = (x0, y0, x1, y1) => IN_PIU.map(p => p.map(tile)).filter(([[x, y]]) => x >= x0 && x < x1 && y >= y0 && y < y1).map(p => ['linea', 0, p, MOLO_W]);
// nei dati un molo spesso comincia un passo dopo la riva: ai due capi si allunga un po', così non resta staccato
export function allunga(p, d = 1.6) {
  const via = (a, b) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0] + (a[0] - b[0]) / l * d, a[1] + (a[1] - b[1]) / l * d]; };
  return p.length < 2 ? p : [via(p[0], p[1]), ...p.slice(1, -1), via(p[p.length - 1], p[p.length - 2])];
}

export function drawMoli(c, moli, ox, oy, s) {
  if (!moli.length) return; moli = [...moli].sort((a, b) => (a[0] === 'area') - (b[0] === 'area')); // i pontoni sopra le passerelle
  const via = (p, chiudi) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x * s - ox, y * s - oy) : c.moveTo(x * s - ox, y * s - oy)); if (chiudi) c.closePath(); };
  c.save(); c.lineJoin = 'miter'; c.lineCap = 'butt'; c.setLineDash([]);
  const strato = (col, piu, dx = 0) => { c.save(); c.translate(dx * s, dx * s); for (const [t, pietra, p, w] of moli) { c.strokeStyle = c.fillStyle = col(pietra); via(p, t === 'area'); if (t === 'area') { c.fill(); if (piu < .15) continue; c.lineWidth = piu * 2 * s; } else c.lineWidth = (w + piu) * s; c.stroke(); } c.restore(); };
  strato(() => 'rgba(0,0,0,.35)', .1, .25); strato(q => q ? '#77756f' : '#4b3826', .2); strato(q => q ? '#a19d92' : '#8f7450', -.2);
  for (const [t, pietra, p, w] of moli) { if (pietra) continue; // le assi, di traverso
    c.strokeStyle = 'rgba(40,26,12,.45)';
    if (t === 'linea') { via(p); c.lineWidth = (w - .2) * s; c.setLineDash([Math.max(1, s * .05), s * .3]); c.stroke(); c.setLineDash([]); }
    else { c.save(); via(p, true); c.clip(); c.lineWidth = Math.max(1, s * .05); const ys = p.map(q => q[1]), xs = p.map(q => q[0]); c.beginPath(); for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y += .35) { c.moveTo(Math.min(...xs) * s - ox, y * s - oy); c.lineTo(Math.max(...xs) * s - ox, y * s - oy); } c.stroke(); c.restore(); }
    if (t !== 'linea') continue;
    for (let k = 1; k < p.length; k++) { const [ax, ay] = p[k - 1], dx = p[k][0] - ax, dy = p[k][1] - ay, l = Math.hypot(dx, dy) || 1; // i pali, dove si lega la barca
      for (let d = 1; d < l; d += 5) for (const q of [-1, 1]) { const x = (ax + dx / l * d - dy / l * q * w / 2) * s - ox, y = (ay + dy / l * d + dx / l * q * w / 2) * s - oy; c.fillStyle = '#2e2116'; c.beginPath(); c.arc(x, y, s * .17, 0, 7); c.fill(); c.fillStyle = '#6b5236'; c.beginPath(); c.arc(x, y, s * .1, 0, 7); c.fill(); } } }
  c.restore();
}
