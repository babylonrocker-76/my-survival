// Barche: tipi, dove si trovano, stato (scafo, remi, catena, motore) e disegno visto dall'alto.
// Coordinate in caselle (1 casella = 1 m), velocità in km/h di gioco. Il gioco (game.js) le mette sulle rive e le fa muovere.
import { hash, rng } from './world.js';
import { drawBarge, DECK } from './barcone.js';
import { drawVele } from './vela.js';
import { drawAereo, ombraAereo } from './volo.js';
import { AEREI } from './aerei.js';

// l = lunghezza, w = larghezza (m); kmh = a remi (o a pedali); mot = a motore; load = kg che regge, te compreso;
// oar = cosa serve per spingerla; dog = c'è posto per il cane; land = si trova tirata in secco; drag = si può trascinare a terra;
// deck = si issa a bordo di un barcone: 'sella' (leggera, sulle selle lungo il fianco) o 'gru' (appesa alle gruette, dall'altra parte); sleep = come ci si dorme; wind = quanto la frena il vento
export const BOATS = {
  kayak: { n: 'Kayak', f: 0, deck: 'sella', l: 3.9, w: .75, kmh: 10, sprint: 1.15, load: 130, oar: 'pagaia', land: true, drag: .75, wind: .35, cols: ['#c9482e', '#d9a521', '#2f7f9e', '#5c8a3a'] },
  canoa: { n: 'Canoa', f: 1, deck: 'sella', l: 4.8, w: .95, kmh: 6.5, load: 250, oar: 'pagaia', dog: true, land: true, drag: .6, wind: .45, sleep: .3, cols: ['#3f6b45', '#8c2f26', '#a9743c'] },
  barca: { n: 'Barca a remi', f: 1, deck: 'gru', l: 4.2, w: 1.5, kmh: 5, load: 380, oar: 'remi', dog: true, lock: .45, wind: .3, sleep: .45, cols: ['#4d7391', '#7f9a78', '#b9b2a0', '#8c4a35'] },
  lucia: { n: 'Lucia', f: 1, l: 5.8, w: 1.8, kmh: 4.2, load: 700, oar: 'remi', dog: true, lock: .4, wind: .3, sleep: .6, cols: ['#7a5230', '#6a4526'] },
  pedalo: { n: 'Pedalò', f: 0, l: 3.4, w: 1.7, kmh: 4.5, load: 320, oar: null, dog: true, lock: .55, wind: .4, sleep: .4, cols: ['#e2c23a', '#d8654a', '#5aa3bd'] },
  gommone: { n: 'Gommone', f: 0, l: 3.2, w: 1.6, kmh: 3, mot: 18, load: 400, oar: 'pagaia', dog: true, land: true, drag: .55, wind: .55, sleep: .5, tank: 12, cons: 25, cols: ['#4a4f55', '#6d7a4c', '#b8bcbd'] },
  lancia: { n: 'Lancia a motore', f: 1, l: 5, w: 1.9, kmh: 2.5, mot: 20, load: 500, oar: 'remi', dog: true, lock: .5, wind: .35, sleep: .55, tank: 25, cons: 40, cols: ['#d9d5c8', '#7a4a2a', '#c4cdd2'] },
  // il motoscafo di mogano, rarissimo (i posti in AQUARAMA). entro = motori entrobordo; plana = va di corsa: timone, gas e inerzia (planaStep in game.js); raro = si saluta con una frase sua
  aquarama: { n: 'Riva Aquarama', f: 1, l: 8.8, w: 2.6, kmh: 1.2, mot: 80, load: 900, oar: 'pagaia', dog: true, wind: .15, sleep: .7, tank: 380, cons: 170, entro: true, plana: true, raro: true, cols: ['#7a2f14'] },
  // quelli che volano (volo.js, e «in volo» in game.js). mot = di corsa sull'acqua o sull'erba; terra = ha le ruote; volo: v = crociera, dec = a che velocità si stacca,
  // tang = quota massima, sale = salita (m al secondo), giro = quanto vira stretto, cons = litri ogni 100 km in aria, spazio = metri liberi per staccarsi e per posarsi, vento = quanto ne regge (km/h)
  idrovolante: { n: 'Idrovolante', f: 0, l: 8.6, w: 5, kmh: 1.4, mot: 96, load: 520, oar: null, dog: true, wind: .5, sleep: .6, tank: 90, cons: 60, entro: true, plana: true, raro: true, cols: ['#c0392b', '#2f6f9e', '#d98a1f'], volo: { v: 165, vmin: 85, dec: 76, tang: 3000, sale: 7, giro: .5, cons: 24, spazio: 240, vento: 40 } },
  deltaplano: { n: 'Deltaplano a motore', f: 0, l: 3.8, w: 7, kmh: 2, mot: 62, load: 260, oar: null, dog: true, terra: true, wind: .3, tank: 40, cons: 40, entro: true, plana: true, raro: true, cols: ['#c8452e', '#2f7f9e', '#d9a521', '#5c8a3a', '#8a4fa0'], volo: { v: 75, vmin: 48, dec: 42, tang: 1900, sale: 4, giro: .75, cons: 18, spazio: 130, vento: 24 } },
  ...AEREI, // quelli a ruote del campo volo in cima al lago (aerei.js)
  // a vela (vela.js): v = km/h al massimo, w = quanto vento le serve, h = vento (km/h) a cui si sdraia, albero e boma in parti di lunghezza, giro = timone, scuffia = può rovesciarsi
  deriva: { n: 'Deriva a vela', f: 1, l: 4.4, w: 1.65, kmh: 2.8, load: 260, oar: 'pagaia', dog: true, land: true, drag: .5, wind: .5, sleep: .35, vela: { v: 15, w: 16, h: 38, albero: .16, boma: .56, giro: 1.15, scuffia: true }, cols: ['#e4e0d4', '#b8452f', '#2f6f8e'] },
  cabinato: { n: 'Barca a vela con cabina', f: 1, l: 7, w: 2.5, kmh: 2, mot: 9, load: 1100, oar: 'remi', dog: true, lock: .5, wind: .35, sleep: .95, tank: 12, cons: 22, vela: { v: 12, w: 19, h: 62, albero: .1, boma: .46, giro: .7, fiocco: true }, cols: ['#ece8dc', '#27465c', '#7a2f2a'] },
  barcone: { n: 'Barcone', f: 0, l: 20, w: 5, kmh: 0, mot: 5, load: 9000, oar: null, dog: true, stable: true, wide: 3, wind: 0, tank: 400, cons: 80, cols: ['#27465c'] }, // i tre di Lecco: vedi barcone.js
  zattera: { n: 'Zattera', f: 1, l: 3, w: 2.2, kmh: 2.4, load: 280, oar: 'pagaia', dog: true, wind: .5, sleep: .45, cols: ['#8a6a45'] },
};
// Gli Aquarama rimasti: uno sul lago di Como, in una sola di queste darsene (la sceglie la partita, e non cambia più), e uno a Sarnico, sul lago d'Iseo, dove li costruivano
export const AQUARAMA = { como: [['Cernobbio', 45.8405, 9.0790], ['Argegno', 45.9425, 9.1290], ['Bellagio', 45.9870, 9.2605], ['Menaggio', 46.0200, 9.2420], ['Varenna', 46.0095, 9.2815], ['Mandello del Lario', 45.9150, 9.3130]], iseo: [['Sarnico', 45.6670, 9.9560]] };
export const YOU_KG = 75, DOG_KG = 30;

// quante ce ne sono: una casella di riva ogni CELL metri; più vicino alle case e sui laghi
export const CELL = 100;
export const boatChance = (open, houses) => (open >= 130 ? .15 : .09) * (houses ? 1.8 : 1);
const MIX = {
  lago: [['barca', 4], ['kayak', 2], ['pedalo', 1.7], ['canoa', 1.5], ['gommone', 1.5], ['lucia', 1.3], ['lancia', 1.1]],
  fiume: [['kayak', 3], ['canoa', 3], ['barca', 3], ['gommone', 1.2]],
};
const pick = (R, list) => { let t = list.reduce((a, [, p]) => a + p, 0) * R(); for (const [k, p] of list) if ((t -= p) <= 0) return k; return list[0][0]; };

// stato iniziale, deterministico: la stessa barca ogni volta che passi di lì
export function makeBoat(id, seed, open) {
  const R = rng(Math.floor(seed * 4294967295) || 5), T = pick(R, open >= 130 ? MIX.lago : MIX.fiume), v = seed * 7919 % 1, type = open >= 130 && v < .22 ? v < .13 ? 'deriva' : 'cabinato' : T, d = BOATS[type]; // al largo, una su cinque è a vela
  const b = { id, type, x: 0, y: 0, ang: 0, c: d.cols[R() * d.cols.length | 0], cond: 25 + Math.round(R() * 75), fill: 0, cargo: {} };
  b.oar = !!d.oar && R() < .6;
  b.lock = R() < (d.lock || .1);
  b.eng = d.mot && (type === 'lancia' || R() < .45) ? (R() < .7 ? 1 : -1) : 0; // fuoribordo: 1 buono, -1 guasto, 0 non c'è
  if (b.eng) b.fuel = Math.round(d.tank * R() * .6);
  if (d.vela && R() < .3) b.strappo = 1;
  for (const [k, p, n] of [['corda', .3, 1], ['bottiglia', .25, 1], ['canna_pesca', .18, 1], ['lenza', .2, 2], ['ami', .2, 3], ['cucchiaino', .1, 1], ['guadino', .08, 1], ['nastro', .1, 1], ['coperta', .06, 1], ['plastica', .15, 1]]) if (R() < p) b.cargo[k] = n;
  if (b.eng && R() < .4) b.cargo.benzina = 1 + (R() * 4 | 0);
  if (d.vela && R() < .25) b.cargo.manuale_vela = 1;
  return b;
}
export const cellRoll = (cx, cy) => hash(cx, cy, 1201);
export const cellSeed = (cx, cy) => hash(cx, cy, 1202);
export const cellPoint = (cx, cy) => [(cx + hash(cx, cy, 1203)) * CELL, (cy + hash(cx, cy, 1204)) * CELL];

// acqua che entra (punti su 100 al minuto di gioco): scafo malridotto o troppo carico
export const leakOf = (b, kg) => Math.max(0, 50 - b.cond) / 50 * 10 + (kg > BOATS[b.type].load ? 4 + (kg / BOATS[b.type].load - 1) * 20 : 0);
export const hullTxt = b => AEREI[b.type] || BOATS[b.type]?.terra ? b.cond >= 75 ? 'buono' : b.cond >= 50 ? 'consumato, ma tiene' : b.cond >= 35 ? 'malridotto' : 'troppo malridotto per volare' : b.cond >= 75 ? 'buono' : b.cond >= 50 ? 'consumato, ma tiene' : b.cond >= 30 ? 'crepato: fa acqua' : 'malridotto: fa molta acqua';
// velocità massima (km/h). oars = ha di che remare; o.sneak, o.hard, o.winded, o.wind (0..1), o.kg
export function boatKmh(b, oars, o) {
  const d = BOATS[b.type], motor = b.on && b.eng === 1;
  let v = motor ? d.mot : d.kmh * (d.oar && !oars ? .3 : 1);
  if (!motor) v *= (o.sneak ? .55 : o.hard && !o.winded ? d.sprint || 1.35 : 1) * (o.winded ? .6 : 1);
  else if (o.sneak) v *= .35;
  v *= 1 - d.wind * Math.max(0, o.wind - .3) * (motor ? .5 : 1);
  if (o.kg > d.load) v *= .6;
  return v * (1 - .5 * (b.fill || 0) / 100);
}
// distanza di un punto dalla sagoma
export function boatDist(b, x, y) {
  const d = BOATS[b.type], dx = x - b.x, dy = y - b.y, c = Math.cos(b.ang), s = Math.sin(b.ang);
  return Math.hypot(Math.max(0, Math.abs(dx * c + dy * s) - d.l / 2), Math.max(0, Math.abs(-dx * s + dy * c) - d.w / 2));
}

// ---------- disegno (la prua è verso +x) ----------
const shade = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
function hull(c, l, w, bow, stern) { // scafo a punta: bow e stern dicono dove comincia a stringersi, da 0 (tozzo) a 1
  const a = l / 2, b = w / 2; c.beginPath(); c.moveTo(a, 0);
  c.quadraticCurveTo(a - l * bow * .45, -b, a - l * bow, -b); c.lineTo(-a + l * stern, -b);
  if (stern > .15) { c.quadraticCurveTo(-a + l * stern * .45, -b, -a, 0); c.quadraticCurveTo(-a + l * stern * .45, b, -a + l * stern, b); }
  else { c.lineTo(-a, -b * .8); c.lineTo(-a, b * .8); c.lineTo(-a + l * stern, b); }
  c.lineTo(a - l * bow, b); c.quadraticCurveTo(a - l * bow * .45, b, a, 0); c.closePath();
}
const LOOK = { kayak: [.5, .5], canoa: [.36, .36], barca: [.42, .08], lucia: [.42, .36], lancia: [.42, .06], deriva: [.55, .06], cabinato: [.55, .1], aquarama: [.62, .1] };
export function drawBoat(c, b, px, py, s, o = {}) { // o.wake: velocità 0..1; o.cima: dove è legata (mondo); o.afloat: è in acqua
  const d = BOATS[b.type]; if (!d) return;
  const l = d.l * s, w = d.w * s, col = b.c || d.cols[0], t = performance.now() / 1000, wood = '#a98556';
  if (o.cima && d.volo) { // l'aereo: due cime, una per galleggiante, che si riuniscono a poppa di chi traina
    const hx = px + (o.cima[0] - b.x) * s, hy = py + (o.cima[1] - b.y) * s, C = Math.cos(b.ang) * s, S = Math.sin(b.ang) * s;
    c.lineCap = 'round'; for (const [col2, w2] of [['rgba(0,0,0,.45)', .14], ['#d8c9a0', .08]]) { c.strokeStyle = col2; c.lineWidth = Math.max(1, s * w2); c.beginPath(); for (const q of [-1.5, 1.5]) { c.moveTo(hx, hy); c.lineTo(px + C * 3.8 - S * q, py + S * 3.8 + C * q); } c.stroke(); }
  } else if (o.cima) { // la cima tesa verso il barcone, o verso la barca davanti
    const hx = px + (o.cima[0] - b.x) * s, hy = py + (o.cima[1] - b.y) * s, x = px + Math.cos(b.ang) * l * .46, y = py + Math.sin(b.ang) * l * .46;
    c.lineCap = 'round'; for (const [col2, w2] of [['rgba(0,0,0,.45)', .14], ['#d8c9a0', .08]]) { c.strokeStyle = col2; c.lineWidth = Math.max(1, s * w2); c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + x) / 2 + s * .12, (hy + y) / 2 + s * .12, x, y); c.stroke(); } }
  c.save(); c.translate(px, py); c.rotate(b.ang); c.lineJoin = 'round';
  if (o.afloat && d.plana && o.corsa > .12) { // in planata: baffi di schiuma dalla prua e una scia bianca lunga
    const k = Math.min(1, o.corsa), L = l * (1 + 3.4 * k), x0 = -l * .42;
    const g = c.createLinearGradient(x0, 0, x0 - L, 0); g.addColorStop(0, `rgba(226,240,244,${.5 * k})`); g.addColorStop(.35, `rgba(214,232,238,${.22 * k})`); g.addColorStop(1, 'rgba(214,232,238,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x0, -w * .36); c.quadraticCurveTo(x0 - L * .3, -w * .4, x0 - L, -w * .95); c.lineTo(x0 - L, w * .95); c.quadraticCurveTo(x0 - L * .3, w * .4, x0, w * .36); c.closePath(); c.fill();
    for (const q of [-1, 1]) for (const [a, b2] of [[.85, .1], [.4, .24]]) { // le due onde che si aprono
      const h = c.createLinearGradient(l * .24, 0, x0 - L, 0); h.addColorStop(0, `rgba(246,251,252,${a * k})`); h.addColorStop(.5, `rgba(232,243,247,${a * .4 * k})`); h.addColorStop(1, 'rgba(232,243,247,0)');
      c.fillStyle = h; c.beginPath(); c.moveTo(l * .26, q * w * .42); c.quadraticCurveTo(-l * .35, q * w * (.62 + .25 * k), x0 - L, q * w * (1.5 + 1.3 * k)); c.quadraticCurveTo(-l * .3, q * w * (.6 + .25 * k - b2), l * .26, q * w * .42); c.fill(); }
    for (let i = 0; i < 90; i++) { // schiuma: dietro le eliche e lungo i baffi
      const f = (t * (.7 + hash(i, 5) * .5) + hash(i, 6)) % 1, q = i % 2 ? 1 : -1, die = i % 3 > 0, r = s * (.05 + .17 * hash(i, 8)) * (die ? .7 + f * 1.5 : 1 - f * .4);
      const x = die ? x0 - f * L * .85 : l * .24 - f * l * (.8 + 1.5 * k), y = die ? (hash(i, 7) - .5) * w * (.6 + f * 1.1) : q * w * (.46 + f * (.35 + hash(i, 7) * .55));
      c.fillStyle = `rgba(248,252,253,${(1 - f) * (die ? .42 : .7) * k})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  } else if (o.afloat) { // cerchi e scia
    c.lineWidth = Math.max(1, s * .05);
    if (o.wake > .05) for (let i = 0; i < 5; i++) { const k = (t * .8 + i / 5) % 1; c.strokeStyle = `rgba(215,232,238,${(1 - k) * .5 * Math.min(1, .35 + o.wake)})`; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(l * .32 - k * l * .9, q * w * (.45 + k * .5)); c.quadraticCurveTo(-l * .3 - k * l * .9, q * w * (.6 + k * .8), -l * .55 - k * l * 1.1, q * w * (.8 + k * 1.3)); c.stroke(); } }
    else { const k = (t * .3) % 1; c.strokeStyle = `rgba(200,225,235,${(1 - k) * .3})`; c.beginPath(); c.ellipse(0, 0, l * (.52 + k * .08), w * (.6 + k * .35), 0, 0, 6.283); c.stroke(); }
  }
  if (b.type === 'barcone') { drawBarge(c, b, l, w, s, shade, o);
    if (o.deck) { const [x, y] = DECK.boat; c.fillStyle = '#4a3220'; for (const k of [-1.2, 1.2]) c.fillRect((x + k - .1) * s, (y - .75) * s, .2 * s, 1.15 * s); drawBoat(c, { ...o.deck, ang: 0 }, x * s, y * s, s); } // la barca issata, sulle sue selle
    if (o.gru) { const [x, y] = DECK.gru; c.save(); c.translate(s * .3, -s * .1); c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x * s, y * s, 2.1 * s, .72 * s, 0, 0, 7); c.fill(); c.restore(); drawBoat(c, { ...o.gru, ang: 0 }, x * s, y * s, s); // la barca a remi, appesa alle gruette
      for (const k of [-1.45, 1.25]) { c.lineCap = 'round'; for (const [col2, w2] of [['#1f2326', .2], ['#c9ced1', .11]]) { c.strokeStyle = col2; c.lineWidth = w2 * s; c.beginPath(); c.moveTo((x + k) * s, -2.2 * s); c.lineTo((x + k) * s, y * s); c.stroke(); } c.fillStyle = '#2b2f32'; c.beginPath(); c.arc((x + k) * s, -2.2 * s, .17 * s, 0, 7); c.fill(); c.fillStyle = '#d8c9a0'; c.beginPath(); c.arc((x + k) * s, y * s, .12 * s, 0, 7); c.fill(); } }
    c.restore(); return; }
  if (d.volo) { c.save(); c.rotate(-b.ang); c.translate(s * .35, s * .45); c.rotate(b.ang); ombraAereo(c, b.type, s, .3); c.restore(); drawAereo(c, b.type, col, s, { on: b.on, segnala: o.segnala, bombe: b.bombe }); c.restore(); return; }
  c.save(); c.translate(s * .08, s * .1); c.fillStyle = 'rgba(0,0,0,.28)'; if (LOOK[b.type]) hull(c, l, w, ...LOOK[b.type]); else { c.beginPath(); c.roundRect(-l / 2, -w / 2, l, w, w * .2); } c.fill(); c.restore();
  const edge = () => { c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = Math.max(1, s * .04); c.stroke(); };
  const bench = (x, h = .2) => { c.fillStyle = wood; c.fillRect(x * l - h * s / 2, -w * .4, h * s, w * .8); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x * l + h * s / 2, -w * .4, s * .05, w * .8); };
  const timone = () => { c.strokeStyle = '#6b4e2e'; c.lineWidth = s * .08; c.lineCap = 'round'; c.beginPath(); c.moveTo(-l * .5, 0); c.lineTo(-l * .34, (o.barra || 0) * s * .4); c.stroke(); c.lineWidth = s * .1; c.beginPath(); c.moveTo(-l * .5, 0); c.lineTo(-l * .5 - s * .3, -(o.barra || 0) * s * .15); c.stroke(); };
  if (b.type === 'kayak') {
    const g = c.createLinearGradient(0, -w / 2, 0, w / 2); g.addColorStop(0, shade(col, .2)); g.addColorStop(.5, col); g.addColorStop(1, shade(col, -.3));
    hull(c, l, w, .5, .5); c.fillStyle = g; c.fill(); edge();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = s * .04; c.beginPath(); c.moveTo(l * .2, 0); c.lineTo(l * .46, 0); c.moveTo(-l * .2, 0); c.lineTo(-l * .46, 0); c.stroke();
    c.fillStyle = '#17191b'; c.beginPath(); c.ellipse(-s * .05, 0, s * .52, w * .34, 0, 0, 6.283); c.fill(); c.strokeStyle = shade(col, -.45); c.lineWidth = s * .06; c.stroke();
    c.strokeStyle = 'rgba(20,20,20,.7)'; c.lineWidth = s * .03; for (const q of [.24, .3]) { c.beginPath(); c.moveTo(l * q, -w * .28); c.lineTo(l * (q + .05), w * .22); c.stroke(); } // elastici
  } else if (b.type === 'pedalo') {
    for (const q of [-1, 1]) { c.fillStyle = col; c.beginPath(); c.roundRect(-l / 2, q * w * .34 - w * .16, l, w * .32, w * .16); c.fill(); edge(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-l * .4, q * w * .34 - w * .1, l * .8, w * .06); }
    c.fillStyle = '#e8e6de'; c.beginPath(); c.roundRect(-l * .36, -w * .34, l * .62, w * .68, s * .1); c.fill(); edge();
    for (const q of [-1, 1]) { c.fillStyle = shade(col, -.15); c.beginPath(); c.roundRect(-l * .2, q * w * .17 - w * .13, l * .2, w * .26, s * .08); c.fill(); c.fillStyle = shade(col, -.4); c.fillRect(-l * .22, q * w * .17 - w * .13, l * .05, w * .26); }
    c.fillStyle = '#333'; c.fillRect(l * .1, -w * .22, s * .08, w * .44); c.fillStyle = '#555'; c.fillRect(-l * .46, -w * .13, l * .1, w * .26); // pedali e ruota a pale
  } else if (b.type === 'gommone') {
    c.fillStyle = shade(col, -.1); c.beginPath(); c.moveTo(-l / 2, -w / 2); c.lineTo(l * .2, -w / 2); c.quadraticCurveTo(l / 2, -w * .42, l / 2, 0); c.quadraticCurveTo(l / 2, w * .42, l * .2, w / 2); c.lineTo(-l / 2, w / 2); c.closePath(); c.fill(); edge();
    c.strokeStyle = shade(col, .22); c.lineWidth = w * .07; c.beginPath(); c.moveTo(-l * .46, -w * .4); c.lineTo(l * .18, -w * .4); c.quadraticCurveTo(l * .42, -w * .33, l * .42, 0); c.stroke();
    c.fillStyle = shade(col, -.5); c.beginPath(); c.moveTo(-l * .43, -w * .27); c.lineTo(l * .16, -w * .27); c.quadraticCurveTo(l * .32, -w * .2, l * .32, 0); c.quadraticCurveTo(l * .32, w * .2, l * .16, w * .27); c.lineTo(-l * .43, w * .27); c.closePath(); c.fill();
    c.fillStyle = shade(col, .1); c.fillRect(-l * .1, -w * .28, l * .11, w * .56);
    c.strokeStyle = 'rgba(230,226,210,.7)'; c.lineWidth = s * .04; c.beginPath(); c.moveTo(-l * .3, -w * .49); c.lineTo(l * .2, -w * .49); c.moveTo(-l * .3, w * .49); c.lineTo(l * .2, w * .49); c.stroke();
  } else if (b.type === 'aquarama') { // mogano lucido, coperta a doghe chiare, divano bianco e acquamarina, cromature
    const mog = c.createLinearGradient(0, -w / 2, 0, w / 2); mog.addColorStop(0, shade(col, .24)); mog.addColorStop(.5, shade(col, .04)); mog.addColorStop(1, shade(col, -.4));
    hull(c, l, w, .62, .1); c.fillStyle = mog; c.fill(); edge();
    c.save(); c.scale(.965, .9); hull(c, l, w, .62, .1); c.strokeStyle = 'rgba(244,238,222,.85)'; c.lineWidth = Math.max(1, s * .035); c.stroke(); c.clip(); // il filetto bianco
    c.strokeStyle = 'rgba(238,196,140,.42)'; c.lineWidth = Math.max(.6, s * .022); for (let y = -.46; y < .47; y += .066) { c.beginPath(); c.moveTo(-l / 2, y * w); c.lineTo(l / 2, y * w); c.stroke(); } // le doghe
    c.fillStyle = 'rgba(255,226,190,.16)'; c.beginPath(); c.ellipse(l * .24, -w * .16, l * .2, w * .07, .06, 0, 7); c.fill(); c.restore(); // il riflesso della vernice
    if (b.lock) { // sotto il telo
      c.save(); c.scale(.95, .86); hull(c, l, w, .62, .1); c.restore(); c.fillStyle = '#5d6660'; c.fill(); edge();
      c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = s * .06; for (const x of [-.34, -.16, .03, .2]) { c.beginPath(); c.moveTo(x * l, -w * .4); c.quadraticCurveTo(x * l + s * .22, 0, x * l, w * .4); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.moveTo(-l * .44, 0); c.lineTo(l * .4, 0); c.stroke();
    } else {
      const R = (x, y, a, h, f, q = .06) => { c.fillStyle = f; c.beginPath(); c.roundRect(x * l, y * w, a * l, h * w, q * s); c.fill(); };
      R(-.13, -.36, .27, .72, '#2c1a12', .16); // il pozzetto
      R(-.44, -.36, .29, .72, '#efe9da', .14); for (const y of [-.24, 0, .24]) R(-.43, y - .055, .27, .11, '#58b3ae', .05); // il prendisole sopra i motori
      R(-.12, -.33, .075, .66, '#efe9da', .1); R(-.105, -.3, .05, .6, '#58b3ae', .08); // divano dietro
      for (const y of [-.33, .03]) { R(.0, y, .06, .3, '#efe9da', .1); R(.012, y + .03, .04, .24, '#58b3ae', .06); } // i due sedili davanti
      R(.105, -.35, .035, .7, '#7a2f14', .05); c.fillStyle = '#e8e3d2'; for (const y of [.1, .17, .24]) { c.beginPath(); c.arc(l * .122, y * w, s * .055, 0, 7); c.fill(); } // cruscotto e strumenti
      c.strokeStyle = '#f4f0e4'; c.lineWidth = Math.max(1, s * .05); c.beginPath(); c.arc(l * .092, w * .18, s * .17, 0, 7); c.stroke(); // il volante
      c.fillStyle = 'rgba(170,212,222,.5)'; c.strokeStyle = '#e4e8ea'; c.lineWidth = Math.max(1, s * .05); c.beginPath(); c.moveTo(l * .06, -w * .41); c.quadraticCurveTo(l * .19, -w * .36, l * .2, 0); c.quadraticCurveTo(l * .19, w * .36, l * .06, w * .41); c.quadraticCurveTo(l * .14, w * .32, l * .15, 0); c.quadraticCurveTo(l * .14, -w * .32, l * .06, -w * .41); c.fill(); c.stroke(); // il parabrezza avvolgente
    }
    c.fillStyle = '#dfe4e6'; c.beginPath(); c.roundRect(l * .455, -s * .06, s * .3, s * .12, s * .05); c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.arc(l * .3, q * w * .2, s * .06, 0, 7); c.arc(-l * .46, q * w * .36, s * .06, 0, 7); c.fill(); } // musone, bitte
    c.fillStyle = '#c9ced1'; for (const q of [-1, 1]) c.fillRect(-l * .5 - s * .08, q * w * .2 - s * .06, s * .12, s * .12); // gli scarichi
  } else if (b.type === 'zattera') {
    for (let i = 0; i < 6; i++) { const y = -w / 2 + (i + .5) * w / 6, k = hash(i, 7, 3); c.fillStyle = shade(col, k * .3 - .2); c.beginPath(); c.roundRect(-l / 2 + k * s * .2, y - w / 12, l - k * s * .3, w / 6.3, w * .06); c.fill(); edge(); c.fillStyle = '#c9a878'; c.beginPath(); c.arc(l / 2 - k * s * .15, y, w * .05, 0, 7); c.fill(); }
    c.strokeStyle = '#d8c79a'; c.lineWidth = s * .08; for (const x of [-.33, .33]) { c.beginPath(); c.moveTo(x * l, -w / 2); c.lineTo(x * l, w / 2); c.stroke(); }
  } else { // scafi aperti: canoa, barca, lucia, lancia
    const [bow, st] = LOOK[b.type], inner = b.type === 'cabinato' ? '#c9b48c' : b.type === 'lancia' ? '#8d8678' : shade(wood, -.35);
    hull(c, l, w, bow, st); c.fillStyle = col; c.fill(); edge();
    c.save(); c.scale(.9, .8); hull(c, l, w, bow, st); c.fillStyle = inner; c.fill(); c.clip();
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = s * .04; for (let x = -.45; x < .48; x += .09) { c.beginPath(); c.moveTo(x * l, -w / 2); c.lineTo(x * l, w / 2); c.stroke(); } // ordinate
    c.strokeStyle = 'rgba(255,230,190,.14)'; for (const y of [-.2, 0, .2]) { c.beginPath(); c.moveTo(-l / 2, y * w); c.lineTo(l / 2, y * w); c.stroke(); }
    if (b.type === 'lancia') { c.fillStyle = shade(col, -.08); c.fillRect(l * .16, -w / 2, l * .4, w); }
    c.restore();
    if (b.type === 'canoa') { bench(-.3, .16); bench(.28, .16); bench(0, .07); }
    else if (b.type === 'barca') { bench(-.34); bench(-.02); bench(.26); }
    else if (b.type === 'deriva') { bench(-.36, .2); bench(.06, .14); c.fillStyle = shade(col, -.12); c.beginPath(); c.moveTo(l * .46, 0); c.lineTo(l * .2, -w * .36); c.lineTo(l * .2, w * .36); c.closePath(); c.fill(); edge(); c.fillStyle = '#5b4a34'; c.fillRect(-l * .1, -s * .05, l * .22, s * .1); timone(); } // prua coperta, deriva mobile
    else if (b.type === 'cabinato') { c.fillStyle = shade(col, .15); c.beginPath(); c.moveTo(l * .36, 0); c.quadraticCurveTo(l * .3, -w * .27, l * .16, -w * .3); c.lineTo(-l * .12, -w * .3); c.lineTo(-l * .12, w * .3); c.lineTo(l * .16, w * .3); c.quadraticCurveTo(l * .3, w * .27, l * .36, 0); c.fill(); edge(); // la tuga, coi vetri e il tambuccio
      c.fillStyle = 'rgba(60,84,98,.85)'; for (const q of [-1, 1]) c.fillRect(-l * .06, q * w * .23 - s * .06, l * .2, s * .12); c.fillStyle = '#7a5a3c'; c.fillRect(-l * .12, -w * .12, l * .08, w * .24);
      for (const q of [-1, 1]) { c.fillStyle = wood; c.fillRect(-l * .42, q * w * .28 - w * .06, l * .28, w * .12); } timone(); }
    else if (b.type === 'lancia') { bench(-.3, .3); bench(-.02, .26); c.fillStyle = 'rgba(150,190,205,.75)'; c.fillRect(l * .14, -w * .34, s * .1, w * .68); }
    else { bench(-.3, .24); bench(0); bench(.24); // la Lucia: i tre archi di legno che reggevano il telo
      c.strokeStyle = '#caa36a'; c.lineWidth = s * .09; for (const x of [-.2, .06, .3]) { const h = w * (x > .2 ? .36 : .5); c.beginPath(); c.moveTo(x * l, -h); c.quadraticCurveTo(x * l + s * .3, 0, x * l, h); c.stroke(); } }
  }
  if (b.eng && !d.entro) { c.fillStyle = '#26282b'; c.beginPath(); c.roundRect(-l / 2 - s * .32, -s * .17, s * .45, s * .34, s * .08); c.fill(); c.fillStyle = '#b3261e'; c.fillRect(-l / 2 - s * .22, -s * .12, s * .08, s * .24); c.strokeStyle = '#444'; c.lineWidth = s * .06; c.beginPath(); c.moveTo(-l / 2 + s * .1, 0); c.lineTo(-l / 2 + s * .55, s * .1); c.stroke(); }
  if (b.fill > 8) { c.fillStyle = `rgba(52,104,134,${Math.min(.75, b.fill / 110)})`; c.beginPath(); c.ellipse(0, 0, l * (.2 + b.fill / 500), w * (.16 + b.fill / 600), 0, 0, 6.283); c.fill(); }
  if (b.oar && !o.crew && !d.entro) for (const q of d.oar === 'remi' ? [-1, 1] : [1]) { c.save(); c.translate(-l * .05, q * w * .24); c.rotate(q * .06); paddle(c, s, d.oar === 'remi' ? 2.2 : 1.7, b.type === 'kayak'); c.restore(); }
  if (b.lock) { c.strokeStyle = '#9aa0a5'; c.lineWidth = s * .07; c.setLineDash([s * .12, s * .07]); c.beginPath(); c.moveTo(l * .44, 0); c.quadraticCurveTo(l * .56, -w * .3, l * .5 + s * .7, -w * .1); c.stroke(); c.setLineDash([]); c.fillStyle = '#5a4630'; c.beginPath(); c.arc(l * .5 + s * .75, -w * .1, s * .13, 0, 7); c.fill(); c.fillStyle = '#d8b53c'; c.fillRect(l * .5 + s * .3, -w * .28, s * .16, s * .16); }
  c.restore();
  if (d.vela && !o.crew) drawVele(c, d, px, py, s, b.ang, { su: false }); // la tua la disegna drawCrew, sopra di te
}
function paddle(c, s, len, twin) {
  c.strokeStyle = '#caa872'; c.lineCap = 'round'; c.lineWidth = Math.max(1.5, s * .07); c.beginPath(); c.moveTo(-len / 2 * s, 0); c.lineTo(len / 2 * s, 0); c.stroke();
  c.fillStyle = '#e0c48e'; for (const q of twin ? [-1, 1] : [1]) { c.beginPath(); c.ellipse(q * len * .47 * s, 0, s * .22, s * .1, 0, 0, 6.283); c.fill(); }
}
// sopra il personaggio: remi e pagaia in movimento. stroke = fase della vogata, rowing = sta remando
// solo il contorno, tratteggiato: la barca coperta da un ponte
export function drawSagoma(c, b, px, py, s) {
  const d = BOATS[b.type], l = d.l * s, w = d.w * s; c.save(); c.translate(px, py); c.rotate(b.ang);
  if (LOOK[b.type]) hull(c, l, w, ...LOOK[b.type]); else { c.beginPath(); c.roundRect(-l / 2, -w / 2, l, w, w * .3); }
  c.setLineDash([s * .3, s * .25]); c.lineWidth = Math.max(1.2, s * .06); c.strokeStyle = 'rgba(214,232,240,.6)'; c.stroke(); c.restore();
}
export function drawCrew(c, b, px, py, s, stroke, rowing, oars, q) {
  const d = BOATS[b.type]; if (d.vela) drawVele(c, d, px, py, s, b.ang, q || { su: false }); if (!d.oar || !oars || b.on || b.vela) return;
  c.save(); c.translate(px, py); c.rotate(b.ang);
  const a = rowing ? Math.sin(stroke) : 0;
  if (d.oar === 'remi') for (const q of [-1, 1]) { c.save(); c.translate(s * .1, q * d.w * .46 * s); c.rotate(q * (1.35 + a * .5)); c.translate(s * .45, 0); paddle(c, s, 2.3); c.restore(); }
  else if (b.type === 'kayak') { c.translate(s * .3, 0); c.rotate(Math.PI / 2 + a * .6); paddle(c, s, 2.2, true); }
  else { const q = Math.sin(stroke / 6) >= 0 ? 1 : -1; c.translate(s * .3, q * s * .5); c.rotate(q * (1.2 + a * .55)); c.translate(s * .3, 0); paddle(c, s, 1.7); }
  c.restore();
}
