// Gli aerei a ruote del campo volo a nord del lago: i numeri, dove stanno, il disegno di ognuno, e le armi del caccia.
// Qui niente stato del gioco. Come si vola sta in game.js («in volo»); la stiva e il caccia armato in «stiva» e «il caccia».
// Le misure del disegno sono metri veri, con la prua verso +x.
import { hash } from './world.js';

// Oltre ai campi di BOATS (barche.js): nome con l'articolo in un; cab = cabina chiusa; posti = quante persone oltre a te; cavalli = quanti ne stanno in stiva;
// volo.acc = spinta nella rincorsa e freni; volo.plan = metri avanti per ogni metro perso a motore spento; w = larghezza della fusoliera (per arrivarci a piedi), non l'apertura alare
const base = { f: 0, kmh: 2, oar: null, terra: true, entro: true, plana: true, raro: true, wind: .2, cons: 60 };
export const AEREI = {
  bimotore: { ...base, n: 'Cessna bimotore', low: 'Cessna bimotore', art: 'il', l: 9.2, w: 2.4, mot: 150, load: 760, dog: true, cab: true, posti: 5, sleep: .6, tank: 360, cols: ['#a8332a'], sigla: 'I-LARI',
    volo: { v: 300, vmin: 115, dec: 105, tang: 5200, sale: 10, giro: .6, cons: 32, spazio: 250, vento: 48, acc: 17, plan: 11 } },
  trasporto: { ...base, n: 'Aereo da trasporto', art: 'l\'', l: 19.4, w: 4, mot: 140, load: 3400, dog: true, tutti: true, cab: true, posti: 10, cavalli: 4, sleep: .8, tank: 1400, cols: ['#59623f'], sigla: '4 6 1',
    volo: { v: 260, vmin: 108, dec: 98, tang: 4600, sale: 8, giro: .42, cons: 95, spazio: 330, vento: 55, acc: 13, plan: 12 } },
  caccia: { ...base, n: 'Spitfire', low: 'Spitfire', art: 'lo', l: 9.1, w: 2.2, mot: 190, load: 230, dog: false, cab: true, posti: 0, tank: 386, cols: ['#55603c'], armi: true,
    volo: { v: 420, vmin: 135, dec: 120, tang: 8000, sale: 17, giro: .95, cons: 60, spazio: 260, vento: 45, acc: 24, plan: 10 } },
  aliante: { ...base, n: 'Aliante', art: 'l\'', l: 7.2, w: 1.8, mot: 90, load: 210, dog: false, cab: true, posti: 0, drag: .5, tank: 0, cons: 0, cols: ['#c8342a'], sigla: 'I-VELA', vele: true,
    volo: { v: 150, vmin: 72, dec: 68, tang: 4200, sale: 5, giro: .7, cons: 0, spazio: 140, vento: 34, acc: 14, plan: 34 } },
  cicogna: { ...base, n: 'Piper', low: 'Piper', art: 'il', l: 6.8, w: 2, mot: 90, load: 330, dog: true, cab: true, posti: 1, tank: 70, cols: ['#e0ac28'], sigla: 'I-PIPA',
    volo: { v: 140, vmin: 62, dec: 56, tang: 3400, sale: 6, giro: .7, cons: 15, spazio: 120, vento: 32, acc: 12, plan: 10 } },
  biplano: { ...base, n: 'Biplano', art: 'il', l: 7.4, w: 2.2, mot: 110, load: 290, dog: true, posti: 1, tank: 90, cols: ['#b5321f'], sigla: 'I-BIPL',
    volo: { v: 150, vmin: 72, dec: 64, tang: 3000, sale: 5, giro: .95, cons: 24, spazio: 150, vento: 30, acc: 13, plan: 8 } },
  catalina: { ...base, terra: false, anfibio: true, n: 'Catalina', low: 'Catalina', art: 'il', l: 19.5, w: 3.2, mot: 130, load: 3600, dog: true, tutti: true, cab: true, posti: 8, cavalli: 3, sleep: .9, tank: 1700, cols: ['#4d6474'], sigla: 'I-CATA',
    volo: { v: 200, vmin: 100, dec: 90, tang: 4200, sale: 6, giro: .4, cons: 90, spazio: 340, vento: 50, acc: 13, plan: 14 } },
};
// Il campo: coordinate in metri dal centro della pista, x verso est, y verso sud. La pista è lunga 700 metri, asfaltata.
export const CAMPO = { id: 'lago', n: 'Campo volo in cima al lago', at: [46.17032, 9.42081], mezza: 350, w: 24,
  hangar: [[-80, 80, 27, 22], [-42, 80, 27, 22], [2, 76, 17, 13]],
  piazzale: [-150, 26, 106, 68.5], raccordi: [[-66, 11, -52, 28], [54, 11, 66, 28]],
  cisterna: [34, 40, .2], carrello: [-73, 53, .5], verricello: [336, -19, Math.PI], manica: [112, 24], fusti: [16, 65],
  // tipo, x, y, direzione, com'è messo
  aerei: [['trasporto', -16, 46, -1.57, { cond: 72, fuel: 110, eng: 1, cargo: { corda: 3, coperta: 4, fieno: 4 } }],
    ['caccia', -84, 47, -1.75, { cond: 88, fuel: 190, eng: 1, cargo: {} }],
    ['bimotore', -44, 48, -1.32, { cond: 76, fuel: 85, eng: 1, cargo: { mappa_carta: 1, acqua: 2 } }],
    ['cicogna', 58, 48, -1.9, { cond: 80, fuel: 28, eng: 1, cargo: { corda: 1 } }],
    ['deltaplano', 88, 47, -1.3, { cond: 82, fuel: 14, eng: 1, cargo: { corda: 1 } }],
    ['biplano', 128, -21, .55, { cond: 58, fuel: 22, eng: -1, cargo: { stoffa: 3 } }],
    ['aliante', 292, -24, 2.7, { cond: 84, fuel: 0, eng: 0, cargo: { coperta: 1 } }],
    ['catalina', -127, 46, -1.57, { asciutto: 1, cond: 74, fuel: 140, eng: 1, cargo: { corda: 2, coperta: 3, fieno: 3 } }]] };
export const SCORTE = { benzina: 1600, colpi: 7200, bombe: 24 }; // nella cisterna e sul carrello del campo
export const ARMI = { colpi: 2400, bombe: 6, cadenza: 60, tiro: 5, danno: 3.2, scoppio: 17, caduta: 1.5 }; // colpi al secondo, raggio della rosa e dello scoppio (m), secondi di caduta

export const VISTO = {
  trasporto: 'Davanti agli hangar c\'è un bimotore enorme, verde militare, con il portellone aperto. È un aereo da trasporto: dentro ci sono due file di panche, posto per <strong>dieci persone</strong>, e in fondo dell\'altro fieno. Ci hanno già fatto salire dei cavalli.',
  caccia: 'Ali ellittiche, coccarde, il muso lungo puntato al cielo: è uno <strong>Spitfire</strong>, un caccia della seconda guerra mondiale. Doveva essere di un collezionista. Sotto le ali ci sono delle bombe, e nei cassoni i nastri di munizioni sono pieni.',
  bimotore: 'Davanti all\'hangar c\'è un bimotore Cessna con i cunei sotto le ruote. Motori a pistoni, strumenti a lancetta: l\'impulso non gli ha fatto niente.',
  cicogna: 'Un piccolo Piper giallo, ala alta e ruotone. Uno di quelli che si posano su qualsiasi prato.',
  biplano: 'Nell\'erba, di traverso, c\'è un vecchio biplano rosso. Il cofano è aperto e gli attrezzi sono ancora per terra: qualcuno ci stava lavorando.',
  aliante: 'Bianco, sottile, con le ali che non finiscono più: un aliante. Lì accanto c\'è il verricello che lo tira su.',
  catalina: 'Un idrovolante enorme, con lo scafo come una nave e due motori sopra l\'ala: è un <strong>Catalina</strong>. Ha anche le ruote, quindi scende sull\'acqua, sulla pista e sui prati lunghi. A bordo c\'è posto per otto persone, tre cavalli, il cane e un bel po\' di merci.',
};

// ---------- disegno ----------
const RU = Math.PI * 2, OMBRA = {
  bimotore: { ali: [[1.1, .5], [.75, 5.6], [-.25, 5.6], [-.95, .5]], coda: [[-3.7, .1], [-4, 2.3], [-4.6, 2.3], [-4.6, .1]], corpo: [[4.6, .1], [3.6, .5], [1.6, .72], [-1.2, .62], [-4.6, .16]] },
  trasporto: { ali: [[3.5, 1.2], [3.5, 4.4], [1.5, 14.1], [.3, 14.4], [-.8, 4.4], [-.9, 1.2]], coda: [[-7, .2], [-7.9, 3.9], [-8.9, 4], [-9.2, .3]], corpo: [[9.6, .3], [8.9, .9], [7, 1.25], [-2.5, 1.25], [-9.7, .2]] },
  caccia: { ell: [.55, 1.28, 5.62], coda: [[-3.1, .1], [-3.5, 1.5], [-4, 1.55], [-4.35, .1]], corpo: [[4.5, .1], [3.4, .45], [.5, .5], [-1.5, .4], [-4.6, .08]] },
  aliante: { ali: [[.75, .3], [.62, 4], [.2, 7.5], [-.12, 7.5], [-.3, .3]], coda: [[-3.05, .05], [-3.15, 1.35], [-3.5, 1.35], [-3.6, .05]], corpo: [[3.55, .05], [2.6, .32], [1, .34], [-.6, .18], [-3.65, .07]] },
  cicogna: { ali: [[1.35, 0], [1.35, 5.1], [1, 5.35], [.05, 5.35], [-.25, 5.1], [-.25, 0]], coda: [[-2.6, .1], [-2.75, 1.4], [-3.35, 1.45], [-3.5, .1]], corpo: [[3.2, .2], [2.2, .42], [-.6, .4], [-3.5, .1]] },
  biplano: { ali: [[1.35, 0], [1.3, 4.6], [1, 4.9], [.2, 4.9], [-.15, 4.6], [-.1, 0]], coda: [[-2.8, .1], [-3, 1.5], [-3.6, 1.5], [-3.7, .1]], corpo: [[3.4, .35], [2.8, .48], [-.8, .42], [-3.7, .1]] },
  catalina: { ali: [[2.7, 0], [2.7, 4.8], [2.1, 15.2], [1.5, 15.85], [.2, 15.85], [-.7, 15.2], [-1.6, 4.8], [-1.6, 0]], coda: [[-7.2, .1], [-7.6, 4.3], [-8.1, 4.7], [-9, 4.5], [-9.3, .1]], corpo: [[9.6, .12], [8.7, 1], [6.5, 1.5], [2, 1.55], [-2.6, 1.35], [-9.7, .16]] },
};
const lati = (c, P) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, -y) : c.moveTo(x, -y)); [...P].reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); };
const ellisse = (c, [x, a, b]) => { c.beginPath(); c.ellipse(x, 0, a, b, 0, 0, RU); }; // l'ala dello Spitfire
const fuso = (c, P) => { // la fusoliera: una curva morbida per i punti dati
  const Q = [...P.map(([x, y]) => [x, -y]), ...[...P].reverse()]; c.beginPath(); const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = Q.length; c.moveTo(...m(Q[n - 1], Q[0])); for (let i = 0; i < n; i++) c.quadraticCurveTo(...Q[i], ...m(Q[i], Q[(i + 1) % n])); c.closePath(); };
export function ombraRuote(c, tipo, s, a) {
  const S = OMBRA[tipo]; c.save(); c.scale(s, s); c.fillStyle = `rgba(10,12,16,${a})`; if (S.ell) ellisse(c, S.ell); else lati(c, S.ali); c.fill(); lati(c, S.coda); c.fill(); fuso(c, S.corpo); c.fill();
  if (['trasporto', 'bimotore', 'catalina'].includes(tipo)) for (const q of [-1, 1]) { const T = tipo !== 'bimotore'; c.fillRect(T ? .5 : -.6, q * (T ? 3 : 1.75) - (T ? .7 : .4), T ? 5 : 2.8, T ? 1.4 : .8); } c.restore();
}
function elica(c, x, y, r, on, t, lw, pale = 2) {
  c.save(); c.translate(x, y); if (on) { c.fillStyle = 'rgba(225,232,236,.22)'; c.beginPath(); c.ellipse(0, 0, .16, r, 0, 0, RU); c.fill(); c.strokeStyle = 'rgba(240,220,150,.5)'; c.lineWidth = lw(.05); const k = Math.sin(t * 47 + y) * r; c.beginPath(); c.moveTo(0, -k); c.lineTo(0, k); c.stroke(); }
  else { c.strokeStyle = '#2a2520'; c.lineCap = 'round'; c.lineWidth = lw(.14); c.beginPath(); c.moveTo(0, -r); c.lineTo(0, pale === 3 ? r * .5 : r); c.stroke(); c.strokeStyle = '#d9b23a'; c.beginPath(); c.moveTo(0, -r); c.lineTo(0, -r * .86); c.stroke(); } c.restore();
}
function coccarda(c, x, y, r, giallo) { for (const [k, col] of [...(giallo ? [[1.22, '#d3a52e']] : []), [1, '#26365e'], ...(giallo ? [[.66, '#d9d5c6']] : []), [giallo ? .42 : .48, '#9a2f26']]) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r * k, 0, RU); c.fill(); } }
const metallo = (c, w, chiaro, medio, scuro) => { const g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, medio); g.addColorStop(.42, chiaro); g.addColorStop(1, scuro); return g; };
// o: come drawAereo di volo.js. Fermo a terra si vedono sporco e foglie
export function drawRuote(c, tipo, col, s, o = {}) {
  const t = performance.now() / 1000, S = OMBRA[tipo], lw = m => Math.max(m, .7 / s), orlo = (m = .05) => { c.strokeStyle = 'rgba(20,18,16,.6)'; c.lineWidth = lw(m); c.stroke(); }, tinta = f => { c.fillStyle = f; c.fill(); }, riga = (...P) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const scritta = (x, y, h, txt, f = 'rgba(30,32,36,.75)', a = Math.PI / 2) => { if (s * h < 4) return; c.save(); c.translate(x, y); c.rotate(a); c.scale(.05, .05); c.fillStyle = f; c.font = `700 ${h * 20}px "IBM Plex Sans",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, 0); c.restore(); }, sigla = AEREI[tipo].sigla;
  const vetro = (P, f = '#26353f') => { lati(c, P); tinta(f); orlo(.03); }, lucido = (x0, x1, y) => { c.fillStyle = 'rgba(200,226,236,.45)'; c.fillRect(x0, -y, x1 - x0, y * .75); };
  const coda = (f, f2) => { lati(c, S.coda); tinta(f); orlo(); if (f2) { c.save(); lati(c, S.coda); c.clip(); c.fillStyle = f2; const x = Math.min(...S.coda.map(p => p[0])); c.fillRect(x, -9, .42, 18); c.restore(); } }, linee = (x, y0, y1) => { c.strokeStyle = 'rgba(30,30,30,.32)'; c.lineWidth = lw(.035); for (const q of [-1, 1]) riga([x, q * y0], [x, q * y1]); };
  c.save(); c.lineJoin = 'round'; c.scale(s, s * (1 - Math.min(.28, Math.abs(o.barra || 0) * .28)));
  const ruota = (x, y, r = .3) => { c.fillStyle = '#17181a'; c.beginPath(); c.ellipse(x, y, r, r * .42, 0, 0, RU); c.fill(); };
  if (tipo === 'bimotore') {
    ruota(3.7, 0, .24); coda('#eceae2', col); lati(c, S.ali); c.fillStyle = (() => { const g = c.createLinearGradient(1.1, 0, -.9, 0); g.addColorStop(0, '#faf8f0'); g.addColorStop(.6, '#e6e3d8'); g.addColorStop(1, '#bcb8ac'); return g; })(); c.fill(); orlo(.06);
    linee(-.42, .8, 5.3); c.strokeStyle = col; c.lineWidth = lw(.16); for (const q of [-1, 1]) riga([.62, q * 2.5], [.34, q * 5.5]);
    for (const q of [-1, 1]) { c.fillStyle = metallo(c, .4, '#f6f4ec', '#dcd8cc', '#9c988c'); c.beginPath(); c.ellipse(.42, q * 5.72, 1.35, .24, 0, 0, RU); c.fill(); orlo(.04); c.fillStyle = col; c.beginPath(); c.ellipse(1.35, q * 5.72, .42, .17, 0, 0, RU); c.fill(); // i serbatoi in punta
      c.save(); c.translate(0, q * 1.75); c.fillStyle = metallo(c, .45, '#f8f6ee', '#e0dccf', '#a19d90'); c.beginPath(); c.moveTo(2.25, -.3); c.quadraticCurveTo(2.45, 0, 2.25, .3); c.lineTo(1.7, .43); c.lineTo(-.8, .3); c.quadraticCurveTo(-1.35, 0, -.8, -.3); c.lineTo(1.7, -.43); c.closePath(); c.fill(); orlo(.045); c.fillStyle = col; c.fillRect(-.7, -.06, 2.7, .12); c.fillStyle = 'rgba(20,18,16,.6)'; c.fillRect(.2, .26, .7, .1); elica(c, 2.38, 0, 1.02, o.on, t, lw); c.restore(); }
    fuso(c, S.corpo); tinta(metallo(c, .72, '#fdfbf3', '#e9e6da', '#a5a195')); orlo(); c.strokeStyle = col; c.lineWidth = lw(.12); for (const q of [-1, 1]) riga([3.6, q * .36], [-3.9, q * .2]);
    vetro([[2.55, .3], [1.95, .52], [1.7, .52], [1.75, .2]]); lucido(2, 2.4, .32); c.fillStyle = '#2b3a44'; for (const x of [1.05, .35, -.35]) for (const q of [-1, 1]) c.fillRect(x - .22, q * .53 - .06, .46, .12);
    c.fillStyle = col; c.beginPath(); c.moveTo(-3.1, 0); c.lineTo(-4.7, -.09); c.lineTo(-4.7, .09); c.closePath(); c.fill(); scritta(.05, 3.7, .75, sigla);
  } else if (tipo === 'trasporto') {
    const V = '#59623f', V2 = '#49522f'; coda(V, V2); lati(c, S.ali); { const g = c.createLinearGradient(3.5, 0, -.9, 0); g.addColorStop(0, '#727b54'); g.addColorStop(.5, V); g.addColorStop(1, '#3e462a'); c.fillStyle = g; } c.fill(); orlo(.08);
    linee(-.1, 4.5, 13.8); linee(1.9, 1.4, 13.2); c.strokeStyle = 'rgba(30,30,30,.25)'; for (const q of [-1, 1]) for (const y of [4.4, 7, 9.6, 12]) riga([3.4 - y * .13, q * y], [-.5 + y * .05, q * y]);
    for (const q of [-1, 1]) { c.fillStyle = '#d9d5c4'; for (const k of [0, 1.1]) c.fillRect(-.55, q * (5.3 + k) - .28, 3.9 - k * .15, .56); c.fillStyle = '#23231f'; c.fillRect(-.55, q * 5.85 - .27, 3.85, .54); } // le strisce d'invasione
    for (const q of [-1, 1]) { c.save(); c.translate(1.15, q * 10.2); c.fillStyle = '#26365e'; c.beginPath(); c.arc(0, 0, 1.02, 0, RU); c.fill(); c.fillStyle = '#d9d5c6'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .38 : .98; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore();
      c.save(); c.translate(0, q * 3); c.fillStyle = metallo(c, .75, '#79825a', '#5c6541', '#363d23'); c.beginPath(); c.moveTo(5.4, -.62); c.lineTo(5.4, .62); c.quadraticCurveTo(4.4, .82, 3.6, .7); c.lineTo(.2, .5); c.quadraticCurveTo(-1.2, 0, .2, -.5); c.lineTo(3.6, -.7); c.quadraticCurveTo(4.4, -.82, 5.4, -.62); c.closePath(); c.fill(); orlo(.06); c.fillStyle = '#25261f'; c.fillRect(5.22, -.58, .22, 1.16); c.fillStyle = 'rgba(20,18,14,.5)'; c.fillRect(-.6, .3, 3.4, .2); c.fillStyle = '#8f8f86'; c.beginPath(); c.arc(5.5, 0, .22, 0, RU); c.fill(); elica(c, 5.66, 0, 1.75, o.on, t, lw, 3); c.restore(); }
    fuso(c, S.corpo); tinta(metallo(c, 1.25, '#7b8459', '#5d6642', '#343b22')); orlo(.07); c.strokeStyle = 'rgba(25,28,16,.35)'; c.lineWidth = lw(.04); for (let x = -7.5; x < 7.5; x += 1.6) riga([x, -1.05 + Math.max(0, -2 - x) * .13], [x, 1.05 - Math.max(0, -2 - x) * .13]);
    vetro([[8.45, .42], [7.75, .92], [7.35, .92], [7.7, .3]]); lucido(7.75, 8.2, .5); c.fillStyle = 'rgba(28,38,44,.85)'; for (let x = 5.6; x > -3; x -= 1.15) for (const q of [-1, 1]) c.fillRect(x - .2, q * 1.1 - .09, .42, .18);
    if (!o.on && !o.vola) { c.fillStyle = '#17170f'; c.fillRect(-4.9, .72, 2.1, .5); c.fillStyle = '#7b7360'; c.fillRect(-4.75, 1.15, 1.8, 1.5); c.strokeStyle = 'rgba(20,18,14,.5)'; for (let y = 1.4; y < 2.6; y += .3) riga([-4.75, y], [-2.95, y]); } // il portellone, con la rampa
    c.fillStyle = V2; c.beginPath(); c.moveTo(-6.2, 0); c.lineTo(-9.6, -.17); c.lineTo(-9.6, .17); c.closePath(); c.fill(); orlo(.04); scritta(3.2, 0, 1.25, sigla, 'rgba(222,216,196,.8)', 0);
  } else if (tipo === 'caccia') { // Supermarine Spitfire: verde e grigio della RAF, coccarde, fascia azzurra in coda
    const V = '#4f5b3b', GR = '#6c7271', mim = f => { c.save(); f(); c.clip(); c.fillStyle = GR; for (const [x, y, a, b, r] of [[.9, 2.3, 1.7, .62, .7], [.2, 4.7, 1.5, .5, -.5], [.8, -1.6, 1.6, .55, -.8], [.3, -3.9, 1.8, .66, .6], [2.5, .2, .8, .6, .4], [-1.2, .1, .75, .6, -.5], [-3.6, 1, .7, .4, .6], [-3.5, -.9, .6, .4, .2]]) { c.beginPath(); c.ellipse(x, y, a, b, r, 0, RU); c.fill(); } c.restore(); };
    lati(c, S.coda); tinta(V); mim(() => lati(c, S.coda)); lati(c, S.coda); orlo();
    if (o.bombe) { c.fillStyle = '#34382e'; for (const q of [-1, 1]) for (let i = 0; i < Math.ceil(o.bombe / 2); i++) { c.beginPath(); c.ellipse(1.72, q * (1.75 + i * .62), .42, .15, 0, 0, RU); c.fill(); } }
    ellisse(c, S.ell); tinta(V); mim(() => ellisse(c, S.ell)); { const g = c.createLinearGradient(1.8, 0, -.8, 0); g.addColorStop(0, 'rgba(255,250,220,.2)'); g.addColorStop(.4, 'rgba(255,250,220,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); ellisse(c, S.ell); c.fillStyle = g; c.fill(); } orlo(.055);
    c.save(); ellisse(c, S.ell); c.clip(); c.strokeStyle = '#c9a22f'; c.lineWidth = .1; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(.55, 0, 1.24, 5.58, 0, q > 0 ? .5 : -.5, q > 0 ? 1.45 : -1.45, q < 0); c.stroke(); } c.restore(); // il bordo giallo
    linee(-.28, 2.4, 4.9); for (const q of [-1, 1]) { c.fillStyle = '#5b615b'; c.fillRect(1.6, q * 2.05 - .06, .95, .12); c.fillStyle = 'rgba(30,30,28,.45)'; c.fillRect(.1, q * 1.35 - .28, .8, .56); c.fillStyle = '#8f2f25'; for (const y of [2.7, 3.05]) c.fillRect(1.52, q * y - .06, .14, .12); coccarda(c, .45, q * 4.05, .56, false); }
    fuso(c, S.corpo); tinta(metallo(c, .5, '#66724c', V, '#2f3722')); mim(() => fuso(c, S.corpo)); fuso(c, S.corpo); { const g = c.createLinearGradient(0, -.5, 0, .5); g.addColorStop(0, 'rgba(255,250,220,.18)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = g; } c.fill(); orlo();
    c.fillStyle = '#9fb7bd'; c.fillRect(-2.95, -.26, .32, .52); c.fillStyle = '#2b2622'; for (const q of [-1, 1]) for (let i = 0; i < 5; i++) c.fillRect(1.75 + i * .27, q * .42 - .05, .17, .1); // gli scarichi, sei per lato
    vetro([[.6, .1], [.35, .27], [-.85, .27], [-1.2, .1]], '#22313a'); c.strokeStyle = 'rgba(190,200,190,.7)'; c.lineWidth = lw(.045); for (const x of [.22, -.62]) riga([x, -.27], [x, .27]); lucido(-.55, .1, .2);
    c.fillStyle = V; c.beginPath(); c.moveTo(-2.9, 0); c.lineTo(-4.55, -.07); c.lineTo(-4.55, .07); c.closePath(); c.fill(); for (const [x, k] of [[-3.5, '#26365e'], [-3.66, '#d9d5c6'], [-3.82, '#9a2f26']]) { c.fillStyle = k; c.fillRect(x - .08, -.06, .16, .12); }
    c.fillStyle = '#9fb7bd'; c.beginPath(); c.moveTo(4.15, -.27); c.quadraticCurveTo(4.85, 0, 4.15, .27); c.closePath(); c.fill(); orlo(.04); elica(c, 4.3, 0, 1.6, o.on, t, lw, 3);
    if (s > 9) { scritta(-1.75, 0, .5, 'LK', 'rgba(170,196,200,.9)', 0); scritta(-2.4, 0, .5, 'A', 'rgba(170,196,200,.9)', 0); }
  } else if (tipo === 'aliante') {
    coda('#f0eee6', col); lati(c, S.ali); { const g = c.createLinearGradient(.75, 0, -.3, 0); g.addColorStop(0, '#fffdf6'); g.addColorStop(1, '#c4c1b6'); c.fillStyle = g; } c.fill(); orlo(.04); linee(-.02, 4.2, 7.2);
    c.save(); lati(c, S.ali); c.clip(); c.fillStyle = col; for (const q of [-1, 1]) c.fillRect(-1, q > 0 ? 6.75 : -7.6, 2, .85); c.restore(); fuso(c, S.corpo); tinta(metallo(c, .34, '#fffef8', '#eae7dd', '#aaa79c')); orlo(.04);
    fuso(c, [[2.9, .04], [2.5, .22], [1.5, .25], [1, .08]]); tinta('#2a3b46'); lucido(1.6, 2.4, .16); c.fillStyle = col; c.fillRect(-3.65, -.05, .75, .1); scritta(.22, 3.2, .42, sigla);
  } else if (tipo === 'cicogna') {
    ruota(1.15, -.95, .36); ruota(1.15, .95, .36); c.strokeStyle = '#55504a'; c.lineWidth = lw(.08); riga([1.15, -.9], [1.15, .9]); coda(col); fuso(c, S.corpo); tinta(metallo(c, .42, '#f3c343', col, '#8f6a12')); orlo();
    c.fillStyle = '#1f1d1a'; c.fillRect(2.35, -.42, .32, .84); c.fillStyle = '#2b2a27'; for (const q of [-1, 1]) c.fillRect(2.45, q * .47 - .08, .5, .16); vetro([[1.9, .3], [1.45, .4], [1.3, .4], [1.4, .15]]); c.strokeStyle = '#1f1d1a'; c.lineWidth = lw(.13); riga([1, 0], [-3.4, 0]);
    c.beginPath(); c.roundRect(-.25, -5.35, 1.6, 10.7, .4); { const g = c.createLinearGradient(1.35, 0, -.25, 0); g.addColorStop(0, '#f6cb52'); g.addColorStop(.6, col); g.addColorStop(1, '#a57b17'); c.fillStyle = g; } c.fill(); orlo(.055); linee(.08, .8, 5.1); c.strokeStyle = 'rgba(60,40,10,.18)'; for (const q of [-1, 1]) for (let y = .9; y < 5.2; y += .55) riga([1.3, q * y], [.1, q * y]);
    c.fillStyle = 'rgba(38,53,63,.8)'; c.fillRect(.25, -.32, .8, .64); scritta(.72, 3, .7, sigla, 'rgba(25,22,18,.8)'); elica(c, 3.3, 0, .95, o.on, t, lw);
  } else if (tipo === 'biplano') {
    ruota(1.6, -.8, .34); ruota(1.6, .8, .34); coda(col, '#e8e2d0'); c.save(); c.translate(-.42, 0); lati(c, S.ali); tinta('#7e2316'); orlo(.05); c.restore(); fuso(c, S.corpo); tinta(metallo(c, .48, '#d8492f', col, '#6e1b10')); orlo();
    c.fillStyle = '#3a3835'; c.beginPath(); c.arc(3.05, 0, .5, 0, RU); c.fill(); c.strokeStyle = '#8f8b82'; c.lineWidth = lw(.09); for (let i = 0; i < 7; i++) { const a = i / 7 * RU; riga([3.05, 0], [3.05 + Math.cos(a) * .44, Math.sin(a) * .44]); }
    lati(c, S.ali); { const g = c.createLinearGradient(1.35, 0, -.15, 0); g.addColorStop(0, '#d9543a'); g.addColorStop(.6, col); g.addColorStop(1, '#7c2012'); c.fillStyle = g; } c.fill(); orlo(.055); c.save(); lati(c, S.ali); c.clip(); c.fillStyle = '#ece6d4'; for (const q of [-1, 1]) for (let i = 0; i < 4; i++) c.fillRect(-.3, q * (3.05 + i * .46) - .1, 1.8, .2); c.restore();
    c.strokeStyle = 'rgba(30,20,16,.2)'; c.lineWidth = lw(.03); for (const q of [-1, 1]) for (let y = .7; y < 4.8; y += .5) riga([1.25, q * y], [0, q * y]); c.fillStyle = '#3b2a20'; for (const q of [-1, 1]) for (const x of [.15, 1.1]) { c.beginPath(); c.arc(x, q * 2.7, .08, 0, RU); c.fill(); }
    for (const x of [-.55, -1.45]) { c.fillStyle = '#1b1512'; c.beginPath(); c.ellipse(x, 0, .33, .27, 0, 0, RU); c.fill(); c.strokeStyle = '#8a5a34'; c.lineWidth = lw(.08); c.stroke(); c.strokeStyle = 'rgba(200,226,236,.7)'; c.lineWidth = lw(.06); riga([x + .4, -.2], [x + .4, .2]); } elica(c, 3.52, 0, 1.15, o.on, t, lw);
  } else { // il Catalina: scafo largo, la torretta e le due bolle di vetro, e l'ala sopra tutto
    const V = '#4d6474', V2 = '#3a4d5b'; coda(V, V2); linee(-8.35, .4, 4.3); fuso(c, S.corpo); tinta(metallo(c, 1.55, '#728a9a', '#566e7f', '#2c3c48')); orlo(.07);
    c.strokeStyle = 'rgba(20,28,34,.35)'; c.lineWidth = lw(.045); for (let x = -8; x < 8; x += 1.5) { const h = x > 6 ? 1.1 : x < -2.6 ? 1.3 + (x + 2.6) * .17 : 1.35; riga([x, -h], [x, h]); } c.strokeStyle = 'rgba(190,206,214,.35)'; riga([9.4, 0], [3, 0]); // la chiglia
    c.fillStyle = '#25333d'; c.beginPath(); c.arc(8.3, 0, .62, 0, RU); c.fill(); orlo(.05); c.fillStyle = 'rgba(200,226,236,.4)'; c.beginPath(); c.arc(8.42, -.18, .24, 0, RU); c.fill(); vetro([[6.6, .7], [5.9, 1.08], [5, 1.08], [5.2, .4]]); lucido(5.5, 6.2, .8); c.strokeStyle = 'rgba(180,196,204,.7)'; c.lineWidth = lw(.06); for (const y of [-.4, .4]) riga([5.1, y], [6.5, y * .8]);
    for (const q of [-1, 1]) { c.fillStyle = '#23323c'; c.beginPath(); c.ellipse(-3.5, q * 1.05, 1.15, .62, 0, 0, RU); c.fill(); orlo(.05); c.fillStyle = 'rgba(200,226,236,.42)'; c.beginPath(); c.ellipse(-3.3, q * 1.05 - .16, .7, .2, 0, 0, RU); c.fill(); c.strokeStyle = 'rgba(150,170,180,.8)'; c.lineWidth = lw(.05); riga([-3.5, q * 1.65], [-3.5, q * .45]); } // le bolle
    lati(c, S.ali); { const g = c.createLinearGradient(2.7, 0, -1.6, 0); g.addColorStop(0, '#7d95a4'); g.addColorStop(.45, '#5a7283'); g.addColorStop(1, '#374955'); c.fillStyle = g; } c.fill(); orlo(.08); linee(-.45, 5.2, 14.6); linee(1.5, 4.6, 14.8); c.strokeStyle = 'rgba(20,28,34,.28)'; c.lineWidth = lw(.045); for (const q of [-1, 1]) for (const y of [4.8, 7.2, 9.6, 12, 14.4]) riga([2.65 - Math.max(0, y - 4.8) * .05, q * y], [-1.5 + Math.max(0, y - 4.8) * .08, q * y]);
    c.save(); lati(c, S.ali); c.clip(); c.fillStyle = '#d0a02e'; for (const q of [-1, 1]) c.fillRect(-2, q > 0 ? 13.6 : -14.7, 5, 1.1); c.restore(); // le fasce gialle
    for (const q of [-1, 1]) { c.fillStyle = metallo(c, .4, '#8ba1af', '#647c8c', '#3a4b57'); c.beginPath(); c.ellipse(.85, q * 15.75, 1.75, .36, 0, 0, RU); c.fill(); orlo(.05); // i galleggianti, ripiegati in punta
      c.save(); c.translate(0, q * 2.75); c.fillStyle = metallo(c, .75, '#879daa', '#5f7787', '#344550'); c.beginPath(); c.moveTo(4.6, -.66); c.lineTo(4.6, .66); c.quadraticCurveTo(3.7, .84, 3, .7); c.lineTo(-.6, .45); c.quadraticCurveTo(-1.7, 0, -.6, -.45); c.lineTo(3, -.7); c.quadraticCurveTo(3.7, -.84, 4.6, -.66); c.closePath(); c.fill(); orlo(.06); c.fillStyle = '#22272a'; c.fillRect(4.42, -.6, .22, 1.2); c.fillStyle = 'rgba(18,18,16,.5)'; c.fillRect(-1, .28, 3, .2); c.fillStyle = '#90989c'; c.beginPath(); c.arc(4.7, 0, .22, 0, RU); c.fill(); elica(c, 4.86, 0, 1.8, o.on, t, lw, 3); c.restore(); }
    c.fillStyle = V2; c.beginPath(); c.moveTo(-6.4, 0); c.lineTo(-9.75, -.18); c.lineTo(-9.75, .18); c.closePath(); c.fill(); orlo(.04); scritta(.5, 9.6, 1.9, sigla, 'rgba(226,226,214,.85)');
  }
  if (!o.on && !o.vola) { const K = AEREI[tipo], n = Math.round(K.l * 2); for (let i = 0; i < n; i++) { const x = (hash(i, K.l * 10 | 0, 5) - .5) * K.l * .9, y = (hash(i, K.l * 10 | 0, 6) - .5) * K.l * .8; if (Math.abs(y) > K.w * .3 && Math.abs(x - .4) > 1) continue; c.fillStyle = i % 3 ? 'rgba(96,84,60,.28)' : 'rgba(122,78,34,.6)'; c.beginPath(); c.ellipse(x, y, i % 3 ? .3 : .11, i % 3 ? .12 : .07, hash(i, 7) * 3, 0, RU); c.fill(); } }
  c.restore();
}

// ---------- per terra ----------
// la pista asfaltata: numeri, mezzeria, crepe con l'erba, segni di frenata; il piazzale con le linee
export function drawAsfalto(c, r, q) {
  const { a, ang, w } = q.pista, s = r.s, len = Math.hypot(q.pista.b[0] - a[0], q.pista.b[1] - a[1]), H2 = (i, k) => hash(i, k, 811);
  c.save(); c.translate(a[0] * s - r.ox, a[1] * s - r.oy); c.rotate(ang); c.scale(s, s);
  const g = c.createLinearGradient(0, -w / 2, 0, w / 2); g.addColorStop(0, '#5f5f5b'); g.addColorStop(.5, '#4e4f4d'); g.addColorStop(1, '#5b5b57'); c.fillStyle = g; c.fillRect(0, -w / 2, len, w);
  const [px0, py0, px1, py1] = CAMPO.piazzale, m = CAMPO.mezza; c.fillStyle = '#6a6964'; c.fillRect(px0 + m, py0, px1 - px0, py1 - py0); for (const [x0, y0, x1, y1] of CAMPO.raccordi) c.fillRect(x0 + m, y0, x1 - x0, y1 - y0);
  c.strokeStyle = 'rgba(30,30,28,.22)'; c.lineWidth = .08; c.beginPath(); for (let x = px0 + 6; x < px1; x += 6) { c.moveTo(x + m, py0); c.lineTo(x + m, py1); } for (let y = py0 + 6; y < py1; y += 6) { c.moveTo(px0 + m, y); c.lineTo(px1 + m, y); } c.stroke(); // le lastre
  for (let i = 0; i < 90; i++) { const x = H2(i, 1) * len, y = (H2(i, 2) - .5) * w * .92; c.fillStyle = i % 3 ? 'rgba(30,30,30,.16)' : 'rgba(150,148,136,.13)'; c.beginPath(); c.ellipse(x, y, 1 + H2(i, 3) * 6, .5 + H2(i, 4) * 1.6, H2(i, 5) * .5, 0, RU); c.fill(); }
  c.strokeStyle = 'rgba(24,24,22,.5)'; c.lineWidth = .1; for (let i = 0; i < 46; i++) { let x = H2(i, 6) * len, y = (H2(i, 7) - .5) * w; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) c.lineTo(x += (H2(i, 8 + k) - .3) * 4, y += (H2(i, 14 + k) - .5) * 3.4); c.stroke(); if (i % 2) { c.fillStyle = 'rgba(92,108,54,.75)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x - k * .9, y + (H2(i, 20 + k) - .5), .18 + H2(i, 25 + k) * .3, 0, RU); c.fill(); } } }
  c.fillStyle = 'rgba(16,16,16,.3)'; for (let i = 0; i < 22; i++) { const x = (i % 2 ? 50 : len - 140) + H2(i, 30) * 90; c.fillRect(x, (H2(i, 31) - .5) * 7, 10 + H2(i, 32) * 22, .32); } // gomma lasciata dalle ruote
  c.fillStyle = 'rgba(232,228,214,.72)'; for (let x = 44; x < len - 44; x += 24) c.fillRect(x, -.35, 13, .7); for (const y of [-w / 2 + .5, w / 2 - .9]) c.fillRect(0, y, len, .4); for (const x of [4, len - 22]) for (let i = 0; i < 8; i++) c.fillRect(x, -w / 2 + 2.1 + i * 2.6 + (i > 3 ? 1 : 0), 18, 1.2);
  if (s > 1.5) for (const [x, k, t] of [[33, Math.PI / 2, '09'], [len - 33, -Math.PI / 2, '27']]) { c.save(); c.translate(x, 0); c.rotate(k); c.font = '800 9px "IBM Plex Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 0); c.restore(); }
  c.strokeStyle = 'rgba(214,178,58,.75)'; c.lineWidth = .28; c.beginPath(); c.moveTo(-59 + m, 0); c.lineTo(-59 + m, 38); c.lineTo(60 + m, 38); c.lineTo(60 + m, 0); c.stroke(); // la riga gialla del rullaggio
  c.restore();
}
const mezzo = (c, r, [x, y, a], f) => { c.save(); c.translate(x * r.s - r.ox, y * r.s - r.oy); c.rotate(a); c.scale(r.s, r.s); f(); c.restore(); };
export function drawAttrezzi(c, r, q, st2 = {}) { // autocisterna, carrello delle bombe, verricello, fusti. st2: quello che resta
  const K = q.K, box = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(18,16,14,.55)'; c.lineWidth = Math.max(.05, .7 / r.s); c.strokeRect(x, y, w, h); };
  mezzo(c, r, K.cisterna, () => { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-3.4, -.9, 7.3, 2.6); box(-3.6, -1.15, 5.1, 2.3, '#3c4042'); const g = c.createLinearGradient(0, -1.1, 0, 1.1); g.addColorStop(0, '#b9b5a4'); g.addColorStop(.4, '#e4e0cf'); g.addColorStop(1, '#8b8776'); c.fillStyle = g; c.beginPath(); c.roundRect(-3.5, -1.05, 4.8, 2.1, .5); c.fill(); c.stroke(); box(1.7, -1.15, 1.9, 2.3, '#a8412e'); c.fillStyle = '#26333b'; c.fillRect(2.75, -.95, .5, 1.9); c.fillStyle = '#a8412e'; c.fillRect(-3.2, -.14, 4.2, .28); c.fillStyle = '#4c4b45'; for (const x of [-2.3, -.7]) { c.beginPath(); c.arc(x, 0, .3, 0, RU); c.fill(); } });
  mezzo(c, r, K.carrello, () => { box(-1.9, -.8, 3.8, 1.6, '#4a5136'); c.strokeStyle = '#2b2f20'; c.lineWidth = .1; c.beginPath(); c.moveTo(1.9, 0); c.lineTo(3, 0); c.stroke(); const n = Math.min(6, Math.ceil((st2.bombe ?? 24) / 4)); for (let i = 0; i < n; i++) { const y = -.62 + (i % 3) * .52, x = i < 3 ? -.95 : .85; c.fillStyle = '#6d7355'; c.beginPath(); c.ellipse(x, y + .1, .72, .2, 0, 0, RU); c.fill(); c.fillStyle = '#c9a22f'; c.fillRect(x + .32, y - .06, .1, .32); c.fillStyle = '#2f3325'; c.fillRect(x - .82, y - .1, .2, .4); }
    if ((st2.colpi ?? 1) > 0) for (const [x, y] of [[-3.1, -.9], [-3, .2]]) { box(x, y, 1, .7, '#5b6139'); c.fillStyle = '#c69b3a'; c.fillRect(x + .15, y + .24, .7, .16); } });
  mezzo(c, r, K.verricello, () => { box(-2.2, -1, 4.2, 2, '#c98f22'); c.fillStyle = '#5a5650'; c.beginPath(); c.arc(-1, 0, .75, 0, RU); c.fill(); c.strokeStyle = '#a9a69c'; c.lineWidth = .08; for (const k of [.3, .5, .68]) { c.beginPath(); c.arc(-1, 0, k, 0, RU); c.stroke(); } box(.5, -.85, 1.2, 1.7, '#3c4448'); });
  for (let i = 0; i < 5; i++) mezzo(c, r, [K.fusti[0] + i % 3 * .95, K.fusti[1] + (i / 3 | 0) * .95, 0], () => { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(.12, .15, .42, 0, RU); c.fill(); c.fillStyle = i % 2 ? '#8a3a26' : '#3f5a66'; c.beginPath(); c.arc(0, 0, .42, 0, RU); c.fill(); c.strokeStyle = 'rgba(16,14,12,.6)'; c.lineWidth = .06; c.stroke(); c.beginPath(); c.arc(.12, .1, .08, 0, RU); c.stroke(); });
}
// i crateri delle bombe: K = [{ x, y }]
export function drawCrateri(c, r, K, vede) { for (const k of K || []) { if (!vede(k.x, k.y, 10)) continue; const x = k.x * r.s - r.ox, y = k.y * r.s - r.oy, R = 5.2 * r.s;
  c.fillStyle = 'rgba(52,40,28,.45)'; for (let i = 0; i < 14; i++) { const a = i / 14 * RU + hash(k.x | 0, i) * .4, l = R * (1.15 + hash(k.y | 0, i, 3) * .9); c.beginPath(); c.moveTo(x + Math.cos(a - .16) * R * .8, y + Math.sin(a - .16) * R * .8); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.lineTo(x + Math.cos(a + .16) * R * .8, y + Math.sin(a + .16) * R * .8); c.fill(); }
  const g = c.createRadialGradient(x + R * .12, y + R * .15, R * .1, x, y, R); g.addColorStop(0, '#17110c'); g.addColorStop(.55, '#33261b'); g.addColorStop(.82, '#6a543a'); g.addColorStop(1, 'rgba(88,70,48,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, RU); c.fill(); } }
// gli uomini a terra visti dall'alto, attorno al loro fuoco. U = [{ x, y, giu }]
export function drawUomini(c, r, G2, now) {
  const s = Math.max(r.s, 4.2), P = (x, y) => [x * r.s - r.ox, y * r.s - r.oy];
  { const [x, y] = P(G2.x, G2.y), f = .85 + .15 * Math.sin(now / 90), g = c.createRadialGradient(x, y, 0, x, y, s * 3.4); g.addColorStop(0, `rgba(255,190,90,${.75 * f})`); g.addColorStop(.25, `rgba(240,110,40,${.35 * f})`); g.addColorStop(1, 'rgba(240,110,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, s * 3.4, 0, RU); c.fill(); }
  for (const u of G2.U) { const [x, y] = P(u.x, u.y); if (u.giu) { c.fillStyle = 'rgba(90,20,14,.5)'; c.beginPath(); c.ellipse(x, y, s * .8, s * .5, u.a, 0, RU); c.fill(); } c.save(); c.translate(x, y); c.rotate(u.a); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(s * .15, s * .2, s * .42, 0, RU); c.fill(); c.fillStyle = u.giu ? '#3a322c' : G2.col; c.beginPath(); c.ellipse(0, 0, s * (u.giu ? .75 : .3), s * (u.giu ? .24 : .5), 0, 0, RU); c.fill(); c.fillStyle = '#c99f78'; c.beginPath(); c.arc(u.giu ? s * .7 : s * .05, 0, s * .2, 0, RU); c.fill(); if (!u.giu) { c.strokeStyle = '#1d1a17'; c.lineWidth = Math.max(1, s * .1); c.beginPath(); c.moveTo(s * .1, s * .3); c.lineTo(s * .8, s * .22); c.stroke(); } c.restore(); }
}
