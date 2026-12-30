// I nomi dei paesi sulle mappe: quelli veri di OpenStreetMap (paesi_dati.js) più le città di data.js, che decidono anche il resto del gioco.
// Servono solo a leggere le mappe: la storia non li nomina, e distruzione, incendi e luoghi restano legati alle città di data.js.
import { townsKm, toKm } from './world.js';
import { DATI } from './paesi_dati.js';

const piatto = n => n.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '') + ' ';
// liv: 4 metropoli, 3 città, 2 cittadine e paesi vicino a casa, 1 capoluoghi di comune, 0 frazioni. In ordine: prima chi conta di più
export const PAESI = (() => {
  const out = townsKm.map(t => ({ n: t.n, liv: t.rank + 1, xy: t.xy })), gia = out.map(t => [piatto(t.n), t.xy]);
  for (const liv of [3, 2, 1, 0]) for (const r of DATI[liv].split(';')) {
    const [n, la, lo] = r.split('|'), xy = toKm(lo / 1e4, la / 1e4), p = piatto(n);
    // lo stesso paese c'è già: anche «Monticello» per Monticello Brianza, o Milano col centro spostato di poco
    if (gia.some(([q, [x, y]]) => Math.abs(x - xy[0]) < 4 && Math.abs(y - xy[1]) < 4 && (q === p || q.startsWith(p) || p.startsWith(q)))) continue;
    out.push({ n, liv, xy });
  }
  return out.sort((a, b) => b.liv - a.liv);
})();
export const paeseVicino = (x, y, km) => { let b = null, bd = km; for (const t of PAESI) { if (!t.liv) break; const d = Math.hypot(t.xy[0] - x, t.xy[1] - y); if (d < bd) { bd = d; b = t.n; } } return b; };

const larghe = new Map(); // larghezze già misurate, per carattere e nome
// I nomi da scrivere in un riquadro, senza che uno copra l'altro. o: { X, Y: da km a pixel; min: livello minimo; font: liv => carattere;
// testo: come scriverlo; aria: [x, y] pixel liberi attorno; vede: (t) => si può leggere?; presi: riquadri già occupati [x, y, mezza larghezza] }
export function nomiPaesi(c, W, H, o) {
  const out = [], [ax, ay] = o.aria, M = 120; // si contano anche quelli appena fuori, così spostando la mappa i nomi non saltano
  for (const t of PAESI) {
    if (t.liv < o.min) break;
    const x = o.X(t.xy[0]), y = o.Y(t.xy[1]); if (x < -M || y < -M || x > W + M || y > H + M || o.vede && !o.vede(t)) continue;
    const font = o.font(t.liv), n = o.testo ? o.testo(t) : t.n, k = font + n; let w = larghe.get(k);
    if (!w) { c.font = font; larghe.set(k, w = c.measureText(n).width / 2); }
    if (o.presi?.some(p => Math.abs(p[0] - x) < p[2] + w + 4 && Math.abs(p[1] - y) < 14) || out.some(p => Math.abs(p.x - x) < p.w + w + ax && Math.abs(p.y - y) < ay)) continue;
    out.push({ t, n, x, y, w, font });
  }
  return out;
}
