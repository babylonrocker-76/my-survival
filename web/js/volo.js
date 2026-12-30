// Idrovolanti e deltaplani a motore: dove si trovano, hangar, scivoli e piste, disegno e terreno visto dall'alto.
// Coordinate in caselle (1 casella = 1 m), y verso sud. Come si vola sta in game.js («in volo»).
import { hash, landAt, elevAt, slopeAt, snowLine, toKm, TILE } from './world.js';
import { AEREI, CAMPO as LAGO, drawRuote, ombraRuote, drawAsfalto } from './aerei.js';

const T = (lat, lon) => { const [kx, ky] = toKm(lon, lat); return [kx / TILE, ky / TILE]; };
// Gli hangar della storia, con scivolo e idrovolante: ci sono in ogni partita. riva = dove l'acqua comincia, n = verso l'acqua,
// h = distanza del centro dell'hangar dalla riva, metri attorno al punto dato
const HANGAR = [
  { id: 'como', n: 'Hangar degli idrovolanti di Como', at: [45.8154, 9.0678], riva: [8, -20], v: [.77, -.635], h: 22, w: 22, d: 17 },
  { id: 'lecco', n: 'Hangar degli idrovolanti di Lecco', at: [45.8538, 9.3882], riva: [-19, -14], v: [-.8, -.6], h: 19, w: 20, d: 15 },
  { id: 'novate', n: 'Hangar di Novate Mezzola', at: [46.2090, 9.4530], riva: [6, 66], v: [.41, .91], h: 21, w: 20, d: 15 },
];
export const PILOTA_LAGO = [46.2046, 9.4499]; // dove è fermo, senza benzina, l'idrovolante di Novate
// I campi volo: pochissimi, tutti veri. a, b = i capi della pista in erba, lato = da che parte sta la rimessa
const CAMPI = [
  { id: 'valbrembo', n: 'Campo volo di Valbrembo', at: [45.7206, 9.59355], a: [-60, 143], b: [60, -143], lato: 1 },
  { id: 'alzate', n: 'Campo volo di Alzate Brianza', at: [45.76988, 9.16289], a: [-2, -121], b: [-120, 155], lato: -1 },
  { id: 'samolaco', n: 'Campo volo di Samolaco', at: [46.2347, 9.43276], a: [-90, -118], b: [90, 118], lato: 1 },
  { id: 'caiolo', n: 'Campo volo di Caiolo', at: [46.1544, 9.79505], a: [-130, -7], b: [170, -34], lato: 1 },
  { id: 'iseo', n: 'Campo volo del lago d\'Iseo', at: [45.81634, 10.09636], a: [-80, -60], b: [-143, 180], lato: -1 },
];
// Gli idrovolanti rarissimi: uno per lago, in uno solo di questi porti (lo sceglie la partita, e non cambia più)
export const PORTI_VOLO = {
  maggiore: [['Arona', 45.7600, 8.5610], ['Stresa', 45.8835, 8.5390], ['Verbania', 45.9370, 8.5760], ['Luino', 46.0010, 8.7390]],
  garda: [['Desenzano', 45.4720, 10.5400], ['Salò', 45.6060, 10.5230], ['Riva del Garda', 45.8840, 10.8410], ['Peschiera', 45.4400, 10.6870]],
  iseo: [['Iseo', 45.6610, 10.0500], ['Lovere', 45.8120, 10.0720]],
};
const quad = (o, u, v, x0, x1, y0, y1) => { const P = (a, b) => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b]; return [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1), P(x0, y0)]; };
let sitiC = null;
// dove sta ogni cosa. L'anello dell'hangar comincia dalla facciata: i primi due punti sono il lato del portone
export function sitiVolo() {
  if (sitiC) return sitiC; sitiC = [];
  for (const h of HANGAR) { const [cx, cy] = T(...h.at), l = Math.hypot(...h.v), v = [h.v[0] / l, h.v[1] / l], u = [-v[1], v[0]], r = [cx + h.riva[0], cy + h.riva[1]], c = [r[0] - v[0] * h.h, r[1] - v[1] * h.h], f = h.d / 2;
    sitiC.push({ id: h.id, tipo: 'hangar', n: h.n, x: c[0], y: c[1], v, u, ring: quad(c, u, v, -h.w / 2, h.w / 2, f, -f), area: h.w * h.d,
      piazzale: quad(r, u, v, -h.w / 2 + 1, h.w / 2 - 1, f - h.h - .5, .8), scivolo: quad(r, u, v, -3.5, 3.5, -1.5, 9), riva: r, porta: [c[0] + v[0] * (f + 2), c[1] + v[1] * (f + 2)],
      posto: { x: r[0] + v[0] * 15, y: r[1] + v[1] * 15, ang: Math.atan2(v[1], v[0]) }, barca: { x: r[0] + v[0] * 3.4 + u[0] * 6.5, y: r[1] + v[1] * 3.4 + u[1] * 6.5, ang: Math.atan2(v[1], v[0]) }, manica: [c[0] + u[0] * (h.w / 2 + 2) + v[0] * f, c[1] + u[1] * (h.w / 2 + 2) + v[1] * f] }); }
  for (const k of CAMPI) { const [cx, cy] = T(...k.at), a = [cx + k.a[0], cy + k.a[1]], b = [cx + k.b[0], cy + k.b[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const v = [e[1] * k.lato, -e[0] * k.lato], u = [-v[1], v[0]], c = [m[0] - v[0] * 27, m[1] - v[1] * 27]; // v: dalla rimessa verso la pista
    sitiC.push({ id: k.id, tipo: 'campo', n: k.n, x: c[0], y: c[1], v, u, ring: quad(c, u, v, -7, 7, 5.5, -5.5), area: 154, piazzale: quad(c, u, v, -8, 8, 5, 10), porta: [c[0] + v[0] * 7.5, c[1] + v[1] * 7.5],
      pista: { a, b, w: 18, ang: Math.atan2(e[1], e[0]), ring: quad(m, e, v, -l / 2 - 6, l / 2 + 6, -10, 10) }, largo: quad(c, u, v, -22, 22, 6, 22), posto: { x: c[0] + v[0] * 14 + u[0] * 13, y: c[1] + v[1] * 14 + u[1] * 13, ang: Math.atan2(e[1], e[0]) }, manica: [c[0] + u[0] * 10 + v[0] * 9, c[1] + u[1] * 10 + v[1] * 9] }); }
  { // il campo volo vero e proprio, in cima al lago: pista asfaltata, tre hangar, gli aerei abbandonati (aerei.js)
    const [cx, cy] = T(...LAGO.at), m = LAGO.mezza, R = (x0, y0, x1, y1) => quad([cx, cy], [1, 0], [0, 1], x0, x1, y0, y1), P = ([x, y, ...z]) => [cx + x, cy + y, ...z], v = [0, -1], u = [1, 0], [px0, py0, px1, py1] = LAGO.piazzale;
    sitiC.push({ id: LAGO.id, tipo: 'aeroporto', n: LAGO.n, x: cx, y: cy, v, u, r: m + 60, edifici: LAGO.hangar.map(([x, y, w, d]) => ({ ring: quad([cx + x, cy + y], u, v, -w / 2, w / 2, d / 2, -d / 2), area: w * d })),
      piazzale: R(px0, py0, px1, py1), asfalto: [R(-m, -LAGO.w / 2, m, LAGO.w / 2), R(px0, py0, px1, py1), ...LAGO.raccordi.map(q => R(...q))], porta: [cx + LAGO.hangar[1][0], cy + 66],
      pista: { a: [cx - m, cy], b: [cx + m, cy], w: LAGO.w, ang: 0, ring: R(-m - 50, -34, m + 50, 20) }, largo: R(px0 - 8, 14, px1 + 8, py1 + 4), manica: P(LAGO.manica),
      K: { cisterna: P(LAGO.cisterna), carrello: P(LAGO.carrello), verricello: P(LAGO.verricello), fusti: P(LAGO.fusti) }, aerei: LAGO.aerei.map(([tipo, x, y, ang, q]) => ({ tipo, x: cx + x, y: cy + y, ang, q })) }); }
  return sitiC;
}
export const sitoVolo = id => sitiVolo().find(s => s.id === id);
// Quando arriva un pezzo di mappa: aggiunge hangar, scivolo e pista che ci cadono, e toglie quello che ci sta sopra. Dipende solo dal
// pezzo, quindi vale anche nelle partite già iniziate. Restituisce indice dell'edificio -> quello che ha di suo
export function voloPezzo(t, L) {
  const out = new Map(), [tx, ty] = t.tile;
  for (const s of sitiVolo()) { if (Math.floor(s.x / L) !== tx || Math.floor(s.y / L) !== ty) continue;
    const E = s.edifici || [s], zone = [...E.map(e => e.ring), ...(s.asfalto || []), s.piazzale, ...(s.pista ? [s.pista.ring] : [])]; t.buildings = t.buildings.filter(([, r]) => { let x = 0, y = 0; for (const p of r) { x += p[0] / r.length; y += p[1] / r.length; } return !zone.some(z => dentro(z, x, y)) && !r.some(p => E.some(e => dentro(e.ring, ...p))); });
    if (s.pista) t.areas.push(['pista', s.pista.ring], ['pista', s.largo]); for (const q of s.asfalto || [s.piazzale]) t.areas.push(['industrial', q]);
    if (s.scivolo) (t.piers ||= []).push(['area', 1, s.scivolo, 0]);
  }
  for (const s of sitiVolo()) if (Math.floor(s.x / L) === tx && Math.floor(s.y / L) === ty) for (const e of s.edifici || [s]) { t.buildings.push(['hangar', e.ring, e.area]); out.set(t.buildings.length - 1, { n: s.n, volo: s.id, guarda: s.v }); }
  return out;
}
export function dentro(R, x, y) { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [xi, yi] = R[i], [xj, yj] = R[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }

// ---------- disegno ----------
const shade = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
function elica(c, s, x, r, on, t) { // il disco dell'elica, o la pala ferma
  if (on) { c.fillStyle = 'rgba(225,232,236,.24)'; c.beginPath(); c.ellipse(x * s, 0, s * .2, r * s, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(240,220,150,.5)'; c.lineWidth = Math.max(.7, s * .05); c.beginPath(); const y = Math.sin(t * 47) * r * s; c.moveTo(x * s, -y); c.lineTo(x * s, y); c.stroke(); }
  else { c.strokeStyle = '#2a2520'; c.lineWidth = Math.max(1, s * .13); c.lineCap = 'round'; c.beginPath(); c.moveTo(x * s, -r * s * .94); c.lineTo(x * s, r * s * .94); c.stroke(); }
}
// l'aereo visto da sopra, con la prua verso +x (la tela è già girata). o.on: motore acceso; o.barra: quanto è inclinato, -1..1; o.pilota: ce n'è uno a bordo, o.segnala: sventola il telo
export function drawAereo(c, tipo, col, s, o = {}) {
  if (AEREI[tipo]) return drawRuote(c, tipo, col, s, o);
  const t = performance.now() / 1000, orlo = (w = .06) => { c.strokeStyle = 'rgba(20,18,16,.62)'; c.lineWidth = Math.max(.7, s * w); c.stroke(); }, P = (...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x * s, y * s) : c.moveTo(x * s, y * s)); c.closePath(); };
  c.save(); c.lineJoin = 'round'; c.scale(1, 1 - Math.min(.28, Math.abs(o.barra || 0) * .28)); // in virata l'ala si vede di scorcio
  if (tipo === 'idrovolante') {
    for (const q of [-1, 1]) { // i galleggianti
      c.fillStyle = '#c3c8c8'; c.beginPath(); c.moveTo(4 * s, q * 1.5 * s); c.quadraticCurveTo(3.4 * s, (q * 1.5 - .46) * s, 2.2 * s, (q * 1.5 - .46) * s); c.lineTo(-2.9 * s, (q * 1.5 - .26) * s); c.lineTo(-2.9 * s, (q * 1.5 + .26) * s); c.lineTo(2.2 * s, (q * 1.5 + .46) * s); c.quadraticCurveTo(3.4 * s, (q * 1.5 + .46) * s, 4 * s, q * 1.5 * s); c.fill(); orlo();
      c.strokeStyle = 'rgba(60,66,70,.7)'; c.lineWidth = Math.max(.6, s * .05); c.beginPath(); c.moveTo(3.2 * s, q * 1.5 * s); c.lineTo(-2.6 * s, q * 1.5 * s); c.stroke(); }
    c.strokeStyle = '#6d7378'; c.lineWidth = Math.max(1, s * .1); for (const x of [2.3, -.7]) { c.beginPath(); c.moveTo(x * s, -1.5 * s); c.lineTo(x * s, 1.5 * s); c.stroke(); }
    c.fillStyle = '#ece8dc'; P([-4.2, -1.75], [-3.35, -1.85], [-3.1, 0], [-3.35, 1.85], [-4.2, 1.75], [-4.05, 0]); c.fill(); orlo(); c.fillStyle = col; P([-4.2, -1.75], [-3.85, -1.8], [-3.85, -1.2], [-4.15, -1.2]); c.fill(); P([-4.2, 1.75], [-3.85, 1.8], [-3.85, 1.2], [-4.15, 1.2]); c.fill(); // impennaggio
    const g = c.createLinearGradient(0, -.7 * s, 0, .7 * s); g.addColorStop(0, '#fbf8ee'); g.addColorStop(.5, '#e9e4d6'); g.addColorStop(1, '#a9a498');
    c.fillStyle = g; c.beginPath(); c.moveTo(4.05 * s, -.34 * s); c.quadraticCurveTo(4.4 * s, 0, 4.05 * s, .34 * s); c.lineTo(3.1 * s, .56 * s); c.lineTo(.2 * s, .62 * s); c.lineTo(-4.3 * s, .14 * s); c.lineTo(-4.3 * s, -.14 * s); c.lineTo(.2 * s, -.62 * s); c.lineTo(3.1 * s, -.56 * s); c.closePath(); c.fill(); orlo();
    c.fillStyle = col; c.beginPath(); c.moveTo(4.05 * s, -.34 * s); c.quadraticCurveTo(4.4 * s, 0, 4.05 * s, .34 * s); c.lineTo(3.1 * s, .56 * s); c.lineTo(3.1 * s, -.56 * s); c.closePath(); c.fill(); orlo(); c.fillStyle = 'rgba(20,20,20,.55)'; c.fillRect(3.35 * s, -.2 * s, .45 * s, .4 * s);
    c.fillStyle = '#2b3a44'; P([3, -.44], [2.2, -.58], [2.2, .58], [3, .44]); c.fill(); c.fillStyle = 'rgba(190,220,232,.55)'; P([2.9, -.34], [2.35, -.44], [2.35, -.02], [2.9, -.04]); c.fill();
    c.fillStyle = 'rgba(0,0,0,.25)'; P([-4.3, -.04], [-3, -.07], [-3, .07], [-4.3, .04]); c.fill(); c.strokeStyle = col; c.lineWidth = Math.max(1, s * .12); c.beginPath(); c.moveTo(-4.3 * s, 0); c.lineTo(-3.2 * s, 0); c.stroke(); // la deriva
    const a = c.createLinearGradient(2.2 * s, 0, .5 * s, 0); a.addColorStop(0, '#f8f5ea'); a.addColorStop(.6, '#e4dfd0'); a.addColorStop(1, '#bdb7a8'); // l'ala, alta sopra la cabina
    c.fillStyle = a; c.beginPath(); c.roundRect(.55 * s, -5.5 * s, 1.62 * s, 11 * s, .42 * s); c.fill(); orlo(.07);
    c.fillStyle = col; for (const q of [-1, 1]) { c.beginPath(); c.roundRect(.55 * s, (q > 0 ? 4.35 : -5.5) * s, 1.62 * s, 1.15 * s, .42 * s); c.fill(); c.fillRect(1.72 * s, (q > 0 ? .7 : -4.2) * s, .16 * s, 3.5 * s); }
    c.strokeStyle = 'rgba(40,40,40,.32)'; c.lineWidth = Math.max(.5, s * .04); c.beginPath(); c.moveTo(.95 * s, -5.1 * s); c.lineTo(.95 * s, -.7 * s); c.moveTo(.95 * s, .7 * s); c.lineTo(.95 * s, 5.1 * s); for (const y of [-2.6, 2.6]) { c.moveTo(.55 * s, y * s); c.lineTo(.95 * s, y * s); } c.stroke(); // alettoni e ipersostentatori
    if (s > 7) { c.save(); c.translate(1.33 * s, 2.7 * s); c.rotate(Math.PI / 2); c.fillStyle = 'rgba(30,32,36,.75)'; c.font = `700 ${.62 * s}px "IBM Plex Sans",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.sigla || 'I-SKUA', 0, 0); c.restore(); }
    elica(c, s, 4.42, 1.05, o.on, t);
  } else { // il deltaplano a motore: il carrello a tre ruote, e sopra la grande ala di tela
    c.fillStyle = '#1d1e20'; for (const [x, y] of [[1.35, 0], [-.35, -.85], [-.35, .85]]) { c.beginPath(); c.ellipse(x * s, y * s, .3 * s, .14 * s, 0, 0, 7); c.fill(); }
    c.strokeStyle = '#8b9196'; c.lineWidth = Math.max(1, s * .09); c.beginPath(); c.moveTo(-.35 * s, -.85 * s); c.lineTo(-.35 * s, .85 * s); c.moveTo(-1 * s, 0); c.lineTo(1.5 * s, 0); c.stroke();
    c.fillStyle = shade(col, -.25); c.beginPath(); c.roundRect(-.85 * s, -.3 * s, 2.2 * s, .6 * s, .3 * s); c.fill(); orlo(); c.fillStyle = '#26282b'; c.beginPath(); c.roundRect(-1.25 * s, -.27 * s, .55 * s, .54 * s, .1 * s); c.fill(); elica(c, s, -1.42, .8, o.on, t);
    const vela = () => { c.beginPath(); c.moveTo(2.1 * s, 0); c.quadraticCurveTo(1.4 * s, 1.7 * s, -1.35 * s, 4.95 * s); c.lineTo(-1.75 * s, 5 * s); c.quadraticCurveTo(-.95 * s, 2.5 * s, -.75 * s, 0); c.quadraticCurveTo(-.95 * s, -2.5 * s, -1.75 * s, -5 * s); c.lineTo(-1.35 * s, -4.95 * s); c.quadraticCurveTo(1.4 * s, -1.7 * s, 2.1 * s, 0); c.closePath(); };
    vela(); const g = c.createLinearGradient(0, -5 * s, 0, 5 * s); g.addColorStop(0, shade(col, .12)); g.addColorStop(.5, shade(col, -.06)); g.addColorStop(1, shade(col, -.26)); c.fillStyle = g; c.fill();
    c.save(); vela(); c.clip(); c.fillStyle = '#ece6d4'; c.beginPath(); c.moveTo(2.2 * s, 0); c.quadraticCurveTo(1.4 * s, 1.7 * s, -1.4 * s, 5.1 * s); c.lineTo(-1 * s, 5.4 * s); c.quadraticCurveTo(2 * s, 2 * s, 2.7 * s, 0); c.quadraticCurveTo(2 * s, -2 * s, -1 * s, -5.4 * s); c.lineTo(-1.4 * s, -5.1 * s); c.quadraticCurveTo(1.4 * s, -1.7 * s, 2.2 * s, 0); c.closePath(); c.fill();
    c.lineWidth = .5 * s; c.strokeStyle = '#ece6d4'; c.beginPath(); c.moveTo(2 * s, 0); c.quadraticCurveTo(1.25 * s, 1.7 * s, -1.4 * s, 4.95 * s); c.moveTo(2 * s, 0); c.quadraticCurveTo(1.25 * s, -1.7 * s, -1.4 * s, -4.95 * s); c.stroke(); c.restore(); vela(); orlo(.06);
    c.strokeStyle = 'rgba(25,22,18,.36)'; c.lineWidth = Math.max(.5, s * .045); for (const q of [-1, 1]) for (const [y, x0, x1] of [[.6, 1.55, -.78], [1.4, .95, -.84], [2.2, .35, -.98], [3, -.2, -1.16], [3.8, -.72, -1.4]]) { c.beginPath(); c.moveTo(x0 * s, q * y * s); c.lineTo(x1 * s, q * (y + .06) * s); c.stroke(); } // le stecche
    c.strokeStyle = 'rgba(30,30,30,.6)'; c.lineWidth = Math.max(.7, s * .06); c.beginPath(); c.moveTo(2 * s, 0); c.lineTo(-.75 * s, 0); c.stroke();
  }
  c.restore();
  if (o.segnala) { const y = 2.1 * s, a = Math.sin(t * 5) * .8; c.save(); c.translate(1.1 * s, y); // in piedi sul galleggiante, sventola un telo arancione
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(.08 * s, .1 * s, .34 * s, 0, 7); c.fill(); c.fillStyle = '#5b4a2e'; c.beginPath(); c.ellipse(0, 0, .22 * s, .36 * s, 0, 0, 7); c.fill(); c.fillStyle = '#d9a97e'; c.beginPath(); c.arc(0, 0, .17 * s, 0, 7); c.fill();
    c.rotate(a + 1.2); c.strokeStyle = '#5b4a2e'; c.lineWidth = Math.max(1, .14 * s); c.beginPath(); c.moveTo(0, 0); c.lineTo(.62 * s, 0); c.stroke(); c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(.58 * s, -.05 * s); c.quadraticCurveTo(1.1 * s, -.5 * s + a * .2 * s, 1.75 * s, -.25 * s); c.lineTo(1.7 * s, .5 * s); c.quadraticCurveTo(1.1 * s, .3 * s - a * .2 * s, .58 * s, .2 * s); c.closePath(); c.fill(); c.restore(); }
}
export function ombraAereo(c, tipo, s, a) { // la sagoma, per l'ombra
  if (AEREI[tipo]) return ombraRuote(c, tipo, s, a);
  c.fillStyle = `rgba(10,12,16,${a})`; const P = p => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x * s, y * s) : c.moveTo(x * s, y * s)); c.closePath(); c.fill(); };
  if (tipo === 'idrovolante') P([[4.3, 0], [3.6, .5], [2.17, .6], [2.17, 5.4], [.55, 5.4], [.55, .6], [-3.3, .25], [-3.3, 1.8], [-4.2, 1.75], [-4.2, -1.75], [-3.3, -1.8], [-3.3, -.25], [.55, -.6], [.55, -5.4], [2.17, -5.4], [2.17, -.6], [3.6, -.5]]);
  else P([[2.1, 0], [-1.35, 4.95], [-1.75, 5], [-.8, 1.5], [-1.4, 0], [-.8, -1.5], [-1.75, -5], [-1.35, -4.95]]);
}
// il tetto dell'hangar: una volta di lamiera, col portone scorrevole sul lato della facciata
export function drawHangar(c, b, ox, oy, s, neve) {
  const [A, B, C] = b.ring, w = Math.hypot(B[0] - A[0], B[1] - A[1]), d = Math.hypot(C[0] - B[0], C[1] - B[1]), sito = sitoVolo(b.volo), campo = sito?.tipo === 'campo', W = w * s, D = d * s;
  c.save(); c.translate(A[0] * s - ox, A[1] * s - oy); c.rotate(Math.atan2(B[1] - A[1], B[0] - A[0])); // x lungo la facciata, y verso il retro
  if ((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) < 0) c.scale(1, -1);
  const g = c.createLinearGradient(0, 0, W, 0), K = campo ? ['#5f6a55', '#8c9780', '#b6bfa6', '#7d8872', '#4e5846'] : ['#5b6469', '#8f999d', '#c3cacb', '#868f93', '#50585c']; K.forEach((k, i) => g.addColorStop(i / 4, k)); c.fillStyle = g; c.fillRect(0, 0, W, D);
  c.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 0; y < D; y += s * .5) c.fillRect(0, y, W, Math.max(.6, s * .14));
  c.fillStyle = 'rgba(214,230,228,.5)'; for (const x of [.27, .68]) for (let y = D * .22; y < D * .86; y += s * 3.4) c.fillRect(W * x, y, s * .95, s * 2.2); // lucernari
  for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(122,64,32,.2)'; c.beginPath(); c.ellipse(hash(i, b.i, 3) * W, hash(i, b.i, 4) * D, s * (.5 + hash(i, 9) * 1.4), s * .5, 0, 0, 7); c.fill(); }
  if (neve) { c.fillStyle = 'rgba(238,243,247,.72)'; c.fillRect(W * .1, 0, W * .8, D); }
  c.strokeStyle = 'rgba(20,18,16,.6)'; c.lineWidth = Math.max(1, s * .09); c.strokeRect(0, 0, W, D);
  if (sito?.tipo === 'hangar') { c.save(); c.translate(W / 2, D * .55); c.scale(sito && sito.v[1] > .2 ? -1 : 1, sito && sito.v[1] > .2 ? -1 : 1); c.fillStyle = 'rgba(178,48,34,.9)'; c.font = `800 ${s * 2.5}px "IBM Plex Sans",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (c.getTransform().a * c.getTransform().d - c.getTransform().b * c.getTransform().c < 0) c.scale(1, -1); c.fillText('AERO', 0, 0); c.restore(); }
  c.fillStyle = '#3a4146'; c.fillRect(W * .07, -s * .32, W * .86, s * .42); c.fillStyle = campo ? '#7b8570' : '#94724a'; for (const [x, l] of [[.09, .28], [.63, .28]]) c.fillRect(W * x, -s * .24, W * l, s * .3); // il portone scorrevole
  c.restore();
}
// quello che sta per terra: le strisce dello scivolo, i segni della pista
export function drawVoloSuolo(c, r, vede) {
  const X = x => x * r.s - r.ox, Y = y => y * r.s - r.oy, s = r.s, via = R => { c.beginPath(); R.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath(); };
  for (const q of sitiVolo()) { if (!vede(q.x, q.y, q.r || (q.pista ? 180 : 45))) continue; if (q.asfalto) { drawAsfalto(c, r, q); continue; }
    if (q.scivolo) { const [a, b, d] = q.scivolo, len = Math.hypot(d[0] - b[0], d[1] - b[1]); via(q.scivolo); const g = c.createLinearGradient(X((a[0] + b[0]) / 2), Y((a[1] + b[1]) / 2), X((d[0] + q.scivolo[3][0]) / 2), Y((d[1] + q.scivolo[3][1]) / 2)); g.addColorStop(0, '#8d8a83'); g.addColorStop(.6, '#74766f'); g.addColorStop(1, '#4e5e5e'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(30,30,28,.55)'; c.lineWidth = Math.max(1, s * .08); c.stroke();
      c.strokeStyle = 'rgba(20,24,24,.32)'; for (let k = .8; k < len; k += .8) { const f = k / len; c.beginPath(); c.moveTo(X(a[0] + (q.scivolo[3][0] - a[0]) * f), Y(a[1] + (q.scivolo[3][1] - a[1]) * f)); c.lineTo(X(b[0] + (d[0] - b[0]) * f), Y(b[1] + (d[1] - b[1]) * f)); c.stroke(); }
      c.fillStyle = 'rgba(70,92,58,.35)'; via([...[.72, 1].flatMap(f => [[a[0] + (q.scivolo[3][0] - a[0]) * f, a[1] + (q.scivolo[3][1] - a[1]) * f], [b[0] + (d[0] - b[0]) * f, b[1] + (d[1] - b[1]) * f]].slice()).map((p, i, L) => [L[0], L[1], L[3], L[2]][i])]); c.fill(); } // le alghe in fondo
    if (q.pista) { const { a, b, ang, w } = q.pista, len = Math.hypot(b[0] - a[0], b[1] - a[1]); c.save(); c.translate(X(a[0]), Y(a[1])); c.rotate(ang);
      c.fillStyle = 'rgba(176,184,112,.13)'; for (let k = 0; k < len; k += 14) c.fillRect(k * s, -w / 2 * s, 7 * s, w * s); // l'erba rasata
      c.fillStyle = 'rgba(238,234,220,.85)'; for (let k = 0; k <= len; k += 20) for (const y of [-1, 1]) c.fillRect(k * s, (y * w / 2 - .25) * s, 2.4 * s, .5 * s); // i segnali bianchi ai bordi
      for (const k of [0, len - 5]) for (let y = -3; y <= 3; y++) c.fillRect(k * s, (y * 1.9 - .45) * s, 5 * s, .9 * s); c.restore(); } }
}
export function drawManiche(c, r, vede, da, forza) { // le maniche a vento; da: da dove soffia
  const t = performance.now() / 1000, s = r.s; for (const q of sitiVolo()) { const [x, y] = q.manica; if (!vede(x, y, 6)) continue;
    c.save(); c.translate(x * s - r.ox, y * s - r.oy); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(s * .2, s * .25, s * .2, 0, 7); c.fill(); c.fillStyle = '#d8d4c8'; c.beginPath(); c.arc(0, 0, s * .16, 0, 7); c.fill();
    c.rotate(da + Math.PI + Math.sin(t * 2.3) * .12); const l = s * (1.1 + 1.7 * Math.min(1, forza)); for (let i = 0; i < 5; i++) { const a = i / 5, b = (i + 1) / 5, w = k => s * (.42 - .2 * k), o = k => Math.sin(t * 6 - k * 5) * s * .1 * k; c.fillStyle = i % 2 ? '#f0ebdd' : '#e8641f'; c.beginPath(); c.moveTo(l * a, -w(a) + o(a)); c.lineTo(l * b, -w(b) + o(b)); c.lineTo(l * b, w(b) + o(b)); c.lineTo(l * a, w(a) + o(a)); c.closePath(); c.fill(); } c.restore(); }
}

// ---------- il terreno visto dall'alto ----------
// Un riquadro di terra disegnato una volta sola, dai dati veri: suolo dal satellite con le ombre dei versanti, campi, boschi, acque, strade, tetti.
// D: { acque, aree, strade, case, neve } (le liste di real.js, o quelle della carta a grandi linee, senza case)
const SUOLO = { 0: [58, 88, 104], 10: [62, 70, 46], 20: [104, 100, 66], 30: [122, 122, 78], 40: [138, 122, 84], 50: [134, 128, 118], 60: [142, 135, 122], 70: [226, 231, 236], 80: [58, 88, 104], 90: [92, 102, 74], 100: [110, 112, 78] };
const CAMPO = ['#8f7c50', '#7c7a4a', '#a08d5d', '#6f7345', '#947a56', '#85803f'];
const STRADA = { motorway: '#8b8a86', trunk: '#8b8a86', primary: '#85827b', secondary: '#827f78', tertiary: '#7f7c75', residential: '#7b7871', unclassified: '#7b7871', living_street: '#7b7871', service: '#827e75', track: '#8d7a58', rail: '#5a534b', pedestrian: '#96918a', path: '#93835f', footway: '#93897a', cycleway: '#8a857c' };
export function terra(c, x0, y0, M, px, D) {
  const s = px / M, X = x => (x - x0) * s, Y = y => (y - y0) * s, passo = M / Math.min(48, Math.ceil(M / 5)), n = Math.round(M / passo) + 2, col = new Float32Array(n * n * 3), cls = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + (i - .5) * passo, y = y0 + (j - .5) * passo, kx = x * TILE, ky = y * TILE, v0 = landAt(kx, ky), v = cls[j * n + i] = D.vera && (v0 === 80 || v0 === 0) ? 30 : v0, z = elevAt(kx, ky), [dx, dy] = slopeAt(kx, ky);
    const l = v === 80 || v === 0 ? 1 : Math.max(.5, Math.min(1.42, 1 + (dx + dy) * .62)), h = .94 + hash(Math.round(x / passo), Math.round(y / passo), 61) * .12, p = SUOLO[v] || SUOLO[60];
    const w = v === 80 || v === 0 ? 0 : Math.max(D.neve || 0, Math.min(.86, Math.max(0, (z - snowLine + 260 - (v === 10 ? 200 : 0)) / 420))) * (v === 10 ? .55 : 1); // la neve in quota
    for (let q = 0; q < 3; q++) col[(j * n + i) * 3 + q] = (p[q] * (1 - w) + [228, 233, 239][q] * w) * l * h; }
  const img = c.createImageData(px, px), d = img.data, u = 1 / (passo * s);
  for (let y = 0, o = 0; y < px; y++) { const fy = y * u + .5, j = fy | 0, v = fy - j; for (let x = 0; x < px; x++, o += 4) { const fx = x * u + .5, i = fx | 0, t = fx - i, p = (j * n + i) * 3, q = p + n * 3, r0 = Math.imul(Math.imul(x, 374761393) + Math.imul(y, 668265263) ^ x << 7, 1274126177), g = ((r0 ^ r0 >>> 15) & 15) - 7;
    for (let k = 0; k < 3; k++) d[o + k] = (col[p + k] * (1 - t) + col[p + 3 + k] * t) * (1 - v) + (col[q + k] * (1 - t) + col[q + 3 + k] * t) * v + g; d[o + 3] = 255; } }
  c.putImageData(img, 0, 0); c.lineCap = c.lineJoin = 'round';
  const vede = (b, m = 0) => b && b[2] >= x0 - m && b[0] <= x0 + M + m && b[3] >= y0 - m && b[1] <= y0 + M + m, via = (p, chiudi) => { p.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); if (chiudi) c.closePath(); };
  for (const a of D.aree) { if (!vede(a.box)) continue; const k = a[0], h = hash(Math.round(a[1][0][0]), Math.round(a[1][0][1]), 62);
    if (k === 'farmland' || k === 'orchard') { c.globalAlpha = .5; c.fillStyle = CAMPO[h * CAMPO.length | 0]; } else if (['meadow', 'grass', 'park', 'garden', 'pitch', 'recreation_ground'].includes(k)) { c.globalAlpha = .38; c.fillStyle = k === 'pitch' ? '#6f8a4c' : '#7d8450'; }
    else if (k === 'pista') { c.globalAlpha = .75; c.fillStyle = '#8b9558'; } else if (k === 'industrial' || k === 'plaza') { c.globalAlpha = .4; c.fillStyle = '#a5a198'; } else if (k === 'farmyard') { c.globalAlpha = .4; c.fillStyle = '#8c7450'; } else continue;
    c.beginPath(); via(a[1], true); c.fill(); if (k === 'farmland' && s > 1.5) { c.globalAlpha = .35; c.strokeStyle = '#4e4a30'; c.lineWidth = 1.2; c.stroke(); } }
  c.globalAlpha = 1;
  if (s > 1.5) for (let y = Math.floor(y0 / 5) - 1; y * 5 < y0 + M + 5; y++) for (let x = Math.floor(x0 / 5) - 1; x * 5 < x0 + M + 5; x++) { // le chiome: una ogni cinque metri nei boschi
    const h = hash(x, y, 63), v = landAt((x + .5) * 5 * TILE, (y + .5) * 5 * TILE); if (!(v === 10 && h < .8 || v === 20 && h < .22 || v === 50 && h < .07 || v === 30 && h < .025)) continue;
    const a = X((x + hash(x, y, 64)) * 5), b = Y((y + hash(x, y, 65)) * 5), r = s * (1.5 + hash(x, y, 66) * 1.7), g = hash(x, y, 67), nv = elevAt(x * 5 * TILE, y * 5 * TILE) > snowLine - 150;
    c.fillStyle = 'rgba(18,20,16,.34)'; c.beginPath(); c.arc(a + r * .4, b + r * .5, r, 0, 7); c.fill(); c.fillStyle = nv ? g < .5 ? '#9aa39f' : '#b9c0bf' : g < .34 ? '#4b5836' : g < .62 ? '#5c6038' : g < .85 ? '#6e6442' : '#3f4e35'; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); c.fillStyle = 'rgba(255,250,215,.1)'; c.beginPath(); c.arc(a - r * .3, b - r * .32, r * .5, 0, 7); c.fill(); }
  const acqua = '#3d5d6e'; for (const w of D.acque) if (w[0] !== 'area' && vede(w.box, 10)) { c.strokeStyle = acqua; c.lineWidth = Math.max(s > 1.5 ? 1 : .5, w[1] * s); c.beginPath(); via(w[2]); c.stroke(); }
  for (const w of D.acque) if (w[0] === 'area' && vede(w.box, 8)) { const anelli = [w[1], ...(w[2] || [])], riva = () => { c.beginPath(); for (const p of anelli) { let giu = false; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [e, f] = p[i], g = (v, m) => { const q = Math.abs(v - Math.round(v / 2000) * 2000); return q < 1.5 || Math.abs(q - m) < 1.5; }; if (Math.abs(a - e) < 1.5 && g(a, 31.1) || Math.abs(b - f) < 1.5 && g(b, 44.2)) { giu = false; continue; } if (!giu) { c.moveTo(X(a), Y(b)); giu = true; } c.lineTo(X(e), Y(f)); } } c.stroke(); }; // la riva vera, non il taglio fra un pezzo di mappa e l'altro (i pezzi si accavallano di .0004 gradi: 31 m e 44 m)
    c.strokeStyle = 'rgba(176,166,136,.75)'; c.lineWidth = Math.max(1, s * 3.4); riva(); c.beginPath(); for (const p of anelli) via(p, true); c.fillStyle = acqua; c.fill('evenodd');
    c.save(); c.clip('evenodd'); c.strokeStyle = 'rgba(120,158,166,.3)'; c.lineWidth = Math.max(1.5, s * 9); riva(); c.fillStyle = 'rgba(200,220,228,.09)'; for (let i = 0; i < M * M / 900 && s > 1.5; i++) c.fillRect(hash(x0, y0, 70 + i) * px, hash(y0, x0, 300 + i) * px, 5 + hash(i, x0, 5) * 11, 1); c.restore(); }
  for (const pass of [0, 1]) for (const r of D.strade) { if (r.f === 't' || !vede(r.box, 8) || !STRADA[r[0]]) continue; const lw = r[1] * s; if (lw < .9 && !['track', 'residential', 'unclassified', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway', 'rail'].includes(r[0])) continue;
    if (!pass && lw < 3) continue; c.strokeStyle = pass ? STRADA[r[0]] : 'rgba(46,42,36,.5)'; c.lineWidth = Math.max(.8, lw) + (pass ? 0 : 1.6); c.beginPath(); via(r[2]); c.stroke();
    if (pass && s > 2.5 && ['primary', 'secondary', 'trunk', 'motorway'].includes(r[0])) { c.strokeStyle = 'rgba(232,228,214,.6)'; c.lineWidth = .8; c.setLineDash([s * 3, s * 4]); c.beginPath(); via(r[2]); c.stroke(); c.setLineDash([]); } }
  for (const b of D.case) { if (b.x1 < x0 - 6 || b.x0 > x0 + M || b.y1 < y0 - 6 || b.y0 > y0 + M || b.noRoof) continue; const R = b.ring, gr = b.area > 500 ? 3.4 : 2.2;
    c.fillStyle = 'rgba(16,14,18,.42)'; c.save(); c.translate(gr * s, gr * s); c.beginPath(); via(R, true); c.fill(); c.restore();
    if (b.volo) { drawHangar(c, b, x0 * s, y0 * s, s, (D.neve || 0) > .2); continue; }
    c.fillStyle = shade(b.roof || '#8a4a35', (hash(b.x0, b.y0, 68) - .5) * .28); c.beginPath(); via(R, true); c.fill(); c.strokeStyle = 'rgba(24,16,12,.6)'; c.lineWidth = Math.max(.6, s * .18); c.stroke(); if (s < 1.5) continue;
    let m = 0, a = 0; for (let i = 1; i < R.length; i++) { const dx = R[i][0] - R[i - 1][0], dy = R[i][1] - R[i - 1][1], l = Math.hypot(dx, dy); if (l > m) { m = l; a = Math.atan2(dy, dx); } } // il colmo, lungo il lato più lungo
    c.save(); c.clip(); c.translate(X((b.x0 + b.x1 + 1) / 2), Y((b.y0 + b.y1 + 1) / 2)); c.rotate(a); const l = m * s, su = Math.cos(a) + Math.sin(a) > 0 ? -1 : 1; c.fillStyle = 'rgba(255,238,212,.17)'; c.fillRect(-l, su < 0 ? -l : 0, l * 2, l); c.fillStyle = 'rgba(20,10,8,.4)'; c.fillRect(-l, -.6, l * 2, 1.2); c.restore();
    if (D.neve > .15) { c.fillStyle = `rgba(236,241,246,${Math.min(.75, D.neve)})`; c.beginPath(); via(R, true); c.fill(); } }
  drawVoloSuolo(c, { s, ox: x0 * s, oy: y0 * s }, (x, y, r) => vede([x - r, y - r, x + r, y + r]));
}

// ---------- gli strumenti di bordo ----------
export function drawStrumenti(c, x, y, q) { // 452 x 92
  const F = (px, w = 500) => `${w} ${px}px "IBM Plex Sans",sans-serif`, cx = [x + 48, x + 146, x + 244], cy = y + 46, R = 37, t = (a, px, py, f, col = '#efe7d6') => { c.font = f; c.fillStyle = col; c.fillText(a, px, py); };
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(16,22,27,.88)'; c.strokeStyle = 'rgba(232,210,122,.45)'; c.lineWidth = 1; c.beginPath(); c.roundRect(x, y, 452, 92, 10); c.fill(); c.stroke();
  const quadrante = (i, f, su, giu, tacche, rosso) => { c.fillStyle = '#0c1115'; c.beginPath(); c.arc(cx[i], cy, R, 0, 7); c.fill(); c.strokeStyle = '#6d7780'; c.lineWidth = 2; c.stroke(); const A = k => 2.36 + k * 4.71;
    if (rosso) { c.strokeStyle = '#b8402c'; c.lineWidth = 3.5; c.beginPath(); c.arc(cx[i], cy, R - 4, A(0), A(rosso)); c.stroke(); } c.strokeStyle = '#9aa4ab'; c.lineWidth = 1.2; for (let k = 0; k <= tacche; k++) { const a = A(k / tacche); c.beginPath(); c.moveTo(cx[i] + Math.cos(a) * (R - 3), cy + Math.sin(a) * (R - 3)); c.lineTo(cx[i] + Math.cos(a) * (R - 9), cy + Math.sin(a) * (R - 9)); c.stroke(); }
    const a = A(Math.max(0, Math.min(1, f))); c.strokeStyle = '#f4d35e'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(cx[i] - Math.cos(a) * 6, cy - Math.sin(a) * 6); c.lineTo(cx[i] + Math.cos(a) * (R - 10), cy + Math.sin(a) * (R - 10)); c.stroke(); t(su, cx[i], cy + 13, F(13, 700)); t(giu, cx[i], cy + 26, F(9.5), '#a9b1b6'); };
  quadrante(0, q.kmh / q.vmax, Math.round(q.kmh), 'km/h', 8, q.stallo / q.vmax); quadrante(1, q.quota / q.tang, Math.round(q.quota / 10) * 10, 'm di quota', 6); if (q.vario != null) quadrante(2, .5 + q.vario / 24, (q.vario > 0 ? '+' : '') + q.vario.toFixed(1).replace('.', ','), 'm/s su e giù', 6); else quadrante(2, q.fuel / q.tank, q.fuel < 10 ? q.fuel.toFixed(1).replace('.', ',') : Math.round(q.fuel), 'l di benzina', 4, .14);
  const bx = x + 368, by = cy - 4; c.save(); c.translate(bx, by - 5); c.strokeStyle = '#6d7780'; c.lineWidth = 2; c.fillStyle = '#0c1115'; c.beginPath(); c.arc(0, 0, 27, 0, 7); c.fill(); c.stroke(); for (const [n, a] of [['N', -Math.PI / 2], ['E', 0], ['S', Math.PI / 2], ['O', Math.PI]]) t(n, Math.cos(a) * 20, Math.sin(a) * 20, F(9, 700), n === 'N' ? '#e0573c' : '#a9b1b6');
  if (q.meta != null) { c.save(); c.rotate(q.meta); c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(29, 0); c.lineTo(36, -5); c.lineTo(36, 5); c.closePath(); c.fill(); c.restore(); } c.rotate(q.ang); c.fillStyle = '#f4d35e'; c.beginPath(); c.moveTo(14, 0); c.lineTo(-9, -7); c.lineTo(-5, 0); c.lineTo(-9, 7); c.closePath(); c.fill(); c.restore();
  t(`${Math.round(q.alt / 5) * 5} m dal suolo`, bx, y + 78, F(11, 600), q.alt < 60 ? '#f0a24a' : '#cfd5d8'); c.restore();
}
