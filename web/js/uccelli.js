// Gli uccelli: corvi, cornacchie, corvi imperiali, gazze, ghiandaie, rapaci, uccelli piccoli e d'acqua.
// Qui ci sono le specie (misure vere, colori, abitudini, chi vive dove), come volano e come si disegnano, visti dall'alto.
// Il gioco (game.js) dice com'è il posto: dove ci si può posare, chi fa paura, dove sono i corpi. Vivono solo vicino a te:
// non si salvano. Quelli addomesticati sono in falconeria.js, e usano lo stesso volo e lo stesso disegno.
// Una voce vale per tutti: il numero di metri è vero, x e y sono caselle da 1 m, z è l'altezza da terra.

const TAU = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a), RI = (a, b) => Math.floor(R(a, b + 1)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// n, p: nome e plurale; l, ap: lunghezza e apertura alare (m); v: velocità in volo (m/s); batte: battiti d'ala al secondo;
// ala: larga (con le remiganti aperte a dita), punta, corta; coda: ventaglio, cuneo, lunga, corta;
// col: corpo, testa, copritrici, remiganti, coda, becco; timore: a quanti metri scappa; ogni: ogni quanti secondi si fa sentire;
// verso: la registrazione (tono: più basso di 1 è rallentata); modi: cosa fa quando non è disturbato
export const SPECIE = {
  corvo: { n: 'Corvo', p: 'corvi', l: .47, ap: .95, v: 11, batte: 3.6, ala: 'larga', coda: 'ventaglio', col: ['#17181d', '#14151a', '#20222b', '#0f1014', '#14151a', '#3a3a3e'], timore: 11, ogni: [7, 20], verso: 'corvo', modi: ['terra', 'terra', 'posati'], carogne: 1 },
  cornacchia: { n: 'Cornacchia grigia', p: 'cornacchie grigie', l: .47, ap: .94, v: 11, batte: 3.6, ala: 'larga', coda: 'ventaglio', col: ['#8f8d8a', '#17181b', '#1c1d22', '#111216', '#141519', '#2c2c30'], timore: 11, ogni: [7, 20], verso: 'corvo', modi: ['terra', 'terra', 'posati'], carogne: 1 },
  imperiale: { n: 'Corvo imperiale', p: 'corvi imperiali', l: .64, ap: 1.25, v: 13, batte: 2.8, ala: 'larga', coda: 'cuneo', col: ['#121318', '#101116', '#1a1c25', '#0c0d11', '#101116', '#2b2b30'], timore: 18, ogni: [9, 24], verso: 'imperiale', modi: ['giro', 'posati', 'terra'], carogne: 1, quota: [18, 40] },
  gazza: { n: 'Gazza', p: 'gazze', l: .46, ap: .56, v: 9, batte: 5.5, ala: 'corta', coda: 'lunga', col: ['#15161b', '#101115', '#eef0ee', '#1c2a44', '#16443f', '#1b1b1e'], timore: 10, ogni: [9, 26], verso: 'gazza', modi: ['terra', 'posati'], carogne: 1, punte: '#eceeec' },
  ghiandaia: { n: 'Ghiandaia', p: 'ghiandaie', l: .34, ap: .55, v: 8, batte: 5, ala: 'corta', coda: 'ventaglio', col: ['#a98a78', '#b89a88', '#7d6558', '#24211f', '#1b1a1a', '#2a2624'], timore: 14, ogni: [12, 34], verso: 'ghiandaia', modi: ['posati', 'terra', 'posati'], macchia: '#4f9be0', groppa: '#eeebe4' },
  gracchio: { n: 'Gracchio alpino', p: 'gracchi alpini', l: .38, ap: .78, v: 11, batte: 3.4, ala: 'larga', coda: 'ventaglio', col: ['#16161a', '#141418', '#1d1e24', '#101014', '#131317', '#e8c33a'], timore: 6, ogni: [6, 16], verso: 'gracchio', modi: ['giro', 'terra'], quota: [10, 28] },
  poiana: { n: 'Poiana', p: 'poiane', l: .54, ap: 1.22, v: 11, batte: 2.6, ala: 'larga', coda: 'ventaglio', col: ['#5d452f', '#6b5139', '#6a5038', '#35271b', '#8c7455', '#3a3a3a'], timore: 24, ogni: [14, 36], verso: 'poiana', modi: ['giro', 'giro', 'posati'], rapace: 1, quota: [25, 55], barre: '#4d3a27', becco: '#e0b63a' },
  gheppio: { n: 'Gheppio', p: 'gheppi', l: .34, ap: .75, v: 10, batte: 4.6, ala: 'punta', coda: 'lunga', col: ['#a9572e', '#8894a0', '#b4622f', '#2b2421', '#8c98a4', '#4a4a4e'], timore: 18, ogni: [16, 40], verso: 'gheppio', modi: ['spirito', 'spirito', 'posati'], rapace: 1, quota: [12, 22], banda: '#1b1b1d', macchie: '#3a231a', becco: '#e0b63a' },
  falco: { n: 'Falco pellegrino', p: 'falchi pellegrini', l: .45, ap: 1.05, v: 18, batte: 4.2, ala: 'punta', coda: 'corta', col: ['#57636f', '#20242a', '#5d6a77', '#333b45', '#5a6672', '#3b4046'], timore: 26, ogni: [18, 44], verso: 'gheppio', tono: .74, modi: ['giro', 'posati'], rapace: 1, quota: [35, 65], barre: '#3a434d', becco: '#e6bd3c' },
  aquila: { n: 'Aquila reale', p: 'aquile reali', l: .88, ap: 2.1, v: 14, batte: 1.9, ala: 'larga', coda: 'ventaglio', col: ['#46321f', '#b1823f', '#4f3a26', '#271b12', '#3a2919', '#3a3a3a'], timore: 40, ogni: [22, 50], verso: 'aquila', modi: ['giro', 'giro', 'posati'], rapace: 1, quota: [40, 80], becco: '#dfb238' },
  pescatore: { n: 'Falco pescatore', p: 'falchi pescatori', l: .57, ap: 1.6, v: 12, batte: 2.6, ala: 'larga', coda: 'corta', col: ['#4b3a2b', '#f0ede4', '#56432f', '#2c2219', '#6d5a44', '#2b2b2e'], timore: 28, ogni: [18, 44], verso: 'gheppio', tono: .86, modi: ['giro', 'posati'], rapace: 1, quota: [18, 40], becco: '#3a3a3e' },
  passero: { n: 'Passero', p: 'passeri', l: .15, ap: .24, v: 8, batte: 11, ala: 'corta', coda: 'corta', col: ['#8a6a48', '#6d5a48', '#7a5434', '#4a3524', '#5a4530', '#3a322a'], timore: 5, ogni: [5, 14], verso: 'passero', modi: ['terra', 'posati', 'terra'] },
  piccione: { n: 'Piccione', p: 'piccioni', l: .33, ap: .66, v: 13, batte: 6, ala: 'punta', coda: 'ventaglio', col: ['#8b95a1', '#57636e', '#a9b2bc', '#6f7984', '#7b858f', '#4a4540'], timore: 4.5, ogni: null, modi: ['terra', 'posati', 'terra'], groppa: '#e6eaee', barre: '#30363d', collo: '#4f7a68' },
  merlo: { n: 'Merlo', p: 'merli', l: .25, ap: .37, v: 9, batte: 7, ala: 'corta', coda: 'lunga', col: ['#17171a', '#141416', '#1c1c20', '#111114', '#131316', '#f0a326'], timore: 7, ogni: [14, 34], verso: 'merlo', modi: ['terra', 'posati'] },
  pettirosso: { n: 'Pettirosso', p: 'pettirossi', l: .14, ap: .21, v: 7, batte: 11, ala: 'corta', coda: 'corta', col: ['#7a6a4e', '#d5702c', '#75654a', '#5a4d38', '#62543d', '#2f2a24'], timore: 4, ogni: [10, 26], verso: 'pettirosso', modi: ['terra', 'posati'] },
  storno: { n: 'Storno', p: 'storni', l: .21, ap: .39, v: 14, batte: 8, ala: 'punta', coda: 'corta', col: ['#24242e', '#22222c', '#2e2c38', '#191820', '#1e1d26', '#5a5240'], timore: 9, ogni: [8, 20], verso: 'storno', modi: ['terra', 'posati'], macchie: '#8d8a7c' },
  gabbiano: { n: 'Gabbiano', p: 'gabbiani', l: .42, ap: 1.05, v: 10, batte: 2.8, ala: 'punta', coda: 'ventaglio', col: ['#f0f1f0', '#f4f4f2', '#b6c1cb', '#9fabb6', '#f4f5f4', '#c2442e'], timore: 8, ogni: [8, 22], verso: 'gabbiano', modi: ['giro', 'giro', 'terra'], quota: [8, 24], punte: '#1c1d20', acqua: 1 },
  airone: { n: 'Airone cenerino', p: 'aironi cenerini', l: .92, ap: 1.8, v: 10, batte: 2, ala: 'larga', coda: 'corta', col: ['#8f9aa5', '#e4e6e4', '#96a1ac', '#3a434d', '#87919b', '#e0a73a'], timore: 26, ogni: null, modi: ['terra'], acqua: 1, zampe: '#7a6a45' },
  picchio: { n: 'Picchio rosso', p: 'picchi rossi', l: .23, ap: .36, v: 8, batte: 6, ala: 'corta', coda: 'corta', col: ['#1a1a1d', '#c8322a', '#1f1f23', '#1d1d21', '#1a1a1d', '#3a3a3e'], timore: 12, ogni: [9, 24], verso: 'picchio', modi: ['posati'], macchia: '#f0efe9', groppa: '#b03028' },
  allocco: { n: 'Allocco', p: 'allocchi', l: .39, ap: .98, v: 8, batte: 3, ala: 'larga', coda: 'corta', col: ['#6b5540', '#7c654c', '#75604a', '#4a3a2a', '#5a4733', '#b9a05a'], timore: 12, ogni: [30, 70], verso: 'allocco', modi: ['posati'], macchie: '#3a2c1f', muto: 1 },
};
export const nomeUccelli = (k, n) => n > 1 ? `${n} ${SPECIE[k].p}` : SPECIE[k].n;

// ---------- chi vive dove ----------
// a: { cls (tipo di terreno), z (quota), notte, sera (vicino al tramonto), acqua (ce n'è vicino) } → [specie, peso, da, a quanti]
export function chiCe(a) {
  const { cls, z } = a, L = [];
  if (a.notte) return cls === 10 || cls === 20 || cls === 30 || cls === 40 ? [['allocco', 1, 1, 1]] : [];
  const alto = z > 1500, monte = z > 700; // i pesi: i corvidi e i passeri sono comuni; un rapace è un incontro
  if (a.acqua) L.push(['gabbiano', alto ? 0 : 3, 1, 6], ['airone', monte ? .15 : 1, 1, 1], ['pescatore', monte ? 0 : .3, 1, 1]);
  if (alto) L.push(['gracchio', 3, 3, 10], ['imperiale', 2, 1, 2], ['aquila', .25, 1, 1]);
  else if (cls === 10) L.push(['ghiandaia', 2.4, 1, 2], ['picchio', 1.4, 1, 1], ['pettirosso', 2.4, 1, 1], ['merlo', 2, 1, 1], ['corvo', monte ? 0 : .8, 1, 3], ['cornacchia', 1, 1, 2], ['poiana', .35, 1, 1], ['imperiale', monte ? 1.2 : 0, 1, 2], ['aquila', monte ? .06 : 0, 1, 1]);
  else if (cls === 50) L.push(['passero', 3, 2, 7], ['piccione', 3, 2, 8], ['merlo', 1.6, 1, 1], ['pettirosso', 1.6, 1, 1], ['cornacchia', 1.8, 1, 3], ['gazza', 1.4, 1, 2], ['corvo', .8, 1, 3], ['storno', .4, 5, 14], ['gheppio', .12, 1, 1], ['falco', .04, 1, 1]);
  else L.push(['corvo', monte ? .7 : 2.6, 2, 9], ['cornacchia', 2.4, 1, 4], ['gazza', 1.6, 1, 2], ['poiana', .45, 1, 1], ['gheppio', .4, 1, 1], ['storno', monte ? .1 : .7, 6, 20], ['falco', .05, 1, 1], ['piccione', .7, 2, 6], ['pettirosso', .9, 1, 1], ['imperiale', monte ? .9 : 0, 1, 2], ['aquila', monte ? .06 : 0, 1, 1]);
  if (a.sera && !monte && cls !== 10) L.push(['danza', .5, 30, 60]); // gli storni a nuvola, prima di andare a dormire: non tutte le sere
  return L.filter(l => l[1] > 0);
}
// i versi lontani, di chi non si vede: probabilità al secondo per sfx.js
// Quanti gruppi ci sono qui adesso. Non dappertutto: ogni pezzo di campagna (260 m) ha la sua sorte, che cambia ogni tre ore.
// caso: 0..1, fisso per quel posto e quelle ore. Un posto su tre è vuoto, due gruppi insieme sono rari
export function presenze(a, caso) {
  if (a.fermi) return 0; if (a.notte) return caso > .75 ? 1 : 0; if (a.zitti) return caso > .85 ? 1 : 0;
  const c = caso - (a.brutto ? .2 : 0); return (c < .35 ? 0 : c < .82 ? 1 : 2) || (a.corpi && caso > .2 ? 1 : 0); // un cadavere, prima o poi, qualcuno lo trova
}
export function versiLontani(a) {
  if (a.notte || a.zitti) return {};
  const o = {}, L = chiCe(a), tot = L.reduce((s, l) => s + l[1], 0) || 1;
  for (const [k, w] of L) { const s = SPECIE[k]; if (s?.verso && !s.tono && s.verso !== 'allocco' && s.verso !== 'picchio') o[s.verso] = (o[s.verso] || 0) + w / tot / 75; }
  return o;
}

// ---------- il volo ----------
let ID = 0;
export function nuovo(k, x, y, z = 0) { return { id: ++ID, k, x, y, z, dir: R(0, TAU), v: 0, giu: z === 0, fase: R(0, TAU), batte: 0, ali: z ? 1 : 0, sc: R(.94, 1.06), a: 0, pec: R(0, 3), becca: 0, gira: 0, eta: 0 }; }
const giraVerso = (b, a, q) => { const d = Math.atan2(Math.sin(a - b.dir), Math.cos(a - b.dir)); b.dir += clamp(d, -q, q); return d; };
// un passo verso (tx, ty) alla quota tz; vero quando è arrivato. Non si può girare di colpo: curva larga da lontano, stretta vicino
export function vola(b, dt, tx, ty, tz, { v, posa = false, plana = false } = {}) {
  const S = SPECIE[b.k], dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy), vm = v || S.v;
  b.giu = false; b.ali = Math.min(1, b.ali + dt * 4);
  const vuole = posa && d < 9 ? Math.max(1.3, vm * d / 9) : vm; b.v += clamp(vuole - b.v, -dt * 14, dt * 9);
  const da = giraVerso(b, Math.atan2(dy, dx), dt * (1.9 + 14 / (d + 1.5)) * Math.max(1, vm / 14));
  b.incl = (b.incl || 0) + (clamp(da, -1, 1) - (b.incl || 0)) * Math.min(1, dt * 4);
  const q = Math.min(b.v * dt, posa ? d : 1e9); b.x += Math.cos(b.dir) * q; b.y += Math.sin(b.dir) * q;
  const vuoleZ = posa && d < 14 ? Math.max(tz, Math.min(b.z, tz + d * .55)) : tz, su = vuoleZ > b.z + .3;
  b.z += clamp(vuoleZ - b.z, -dt * (posa ? 6 : 9), dt * (2.6 + S.v * .16));
  b.batte += ((su ? 1 : plana ? .04 : posa && d < 5 ? 1 : .72) - b.batte) * Math.min(1, dt * 3);
  b.fase += dt * TAU * S.batte * (.45 + .55 * b.batte);
  if (posa && d < .5 && Math.abs(b.z - tz) < .7) { b.x = tx; b.y = ty; b.z = tz; b.giu = true; b.v = 0; b.incl = 0; b.gira = b.dir; return true; }
  return d < 2.5;
}
// fermo a terra o su un ramo: chiude le ali, becca, si guarda intorno, ogni tanto saltella
export function fermo(b, dt, { becca = true, salta = null } = {}) {
  b.ali = Math.max(0, b.ali - dt * 3.5); b.batte = 0; b.v = 0;
  if ((b.pec -= dt) < 0) {
    b.pec = R(.5, 2.6); const q = Math.random();
    if (becca && q < .6) b.becca = .001; else if (q < .8) b.gira = b.dir + R(-1.5, 1.5);
    if (salta && q > .62) { const a = b.dir + R(-.9, .9), l = R(.15, .5), x = b.x + Math.cos(a) * l, y = b.y + Math.sin(a) * l; if (salta(x, y)) { b.gira = a; b.salto = { x0: b.x, y0: b.y, x, y, t: 0 }; } }
  }
  if (b.becca) { b.becca += dt * 2.6; if (b.becca > 1) b.becca = Math.random() < .5 ? .001 : 0; }
  if (b.salto) { const s = b.salto; s.t += dt * 4; const k = Math.min(1, s.t); b.x = s.x0 + (s.x - s.x0) * k; b.y = s.y0 + (s.y - s.y0) * k; if (k === 1) b.salto = null; }
  giraVerso(b, b.gira, dt * 5);
}

// ---------- gli stormi ----------
// M, dal gioco: { x, y (attorno a dove), amb (come in chiCe), max (quanti stormi), suolo(x, y, S), posatoio(x, y, r) → [x, y, z],
//   paure: [{ x, y, k }] (k: quanto spaventano), corpi: [[x, y]], verso(nome, uccello, tono) }
export const VICINO = 78, VIA = 135;
export const cielo = () => ({ stormi: [], t: R(3, 14) });
const tutti = U => U.stormi.flatMap(f => f.uc);
export const uccelliIn = tutti;
function sitoTerra(M, S, x, y, r0, r1) {
  for (let i = 0; i < 14; i++) { const a = R(0, TAU), r = R(r0, r1), X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (M.suolo(X, Y, S) && !M.paure.some(p => Math.hypot(p.x - X, p.y - Y) < S.timore * p.k * 1.25)) return [X, Y]; }
  return null;
}
function assegna(f, st, M, extra) { // tutto lo stormo cambia attività
  const S = SPECIE[f.k]; Object.assign(f, { st, t: 0, dura: R(18, 55), corpo: 0 });
  if (st === 'terra') {
    const c = !extra?.sito && S.carogne && M.corpi.length && Math.random() < .65 ? M.corpi[Math.random() * M.corpi.length | 0] : null, libero = c && !M.paure.some(p => Math.hypot(p.x - c[0], p.y - c[1]) < S.timore * p.k * 1.2);
    const s = extra?.sito || (libero ? c : sitoTerra(M, S, ...f.casa, 0, 18)); if (!s) return extra?.ultima ? assegna(f, 'via', M) : assegna(f, 'posati', M, { ultima: 1 });
    if (libero) { f.corpo = 1; f.dura = R(50, 110); }
    [f.x, f.y] = s; const largo = f.corpo ? 1.3 : Math.min(9, 1.2 + Math.sqrt(f.uc.length) * (S.l > .3 ? 1.7 : .9));
    for (const b of f.uc) { let q = null; for (let i = 0; i < 8 && !q; i++) { const a = R(0, TAU), r = (f.corpo ? .7 : 0) + Math.sqrt(Math.random()) * largo, X = f.x + Math.cos(a) * r, Y = f.y + Math.sin(a) * r; if (M.suolo(X, Y, S)) q = [X, Y, 0]; } b.meta = q || [f.x, f.y, 0]; b.attesa = b.giu ? R(0, .7) : 0; }
  } else if (st === 'posati') {
    let qualcuno = 0; const p0 = M.posatoio(extra?.presso?.[0] ?? f.casa[0] + R(-14, 14), extra?.presso?.[1] ?? f.casa[1] + R(-14, 14), 14);
    if (p0) for (const b of f.uc) { const p = f.uc.length > 1 ? M.posatoio(p0[0] + R(-7, 7), p0[1] + R(-7, 7), 5) || p0 : p0; b.meta = [p[0] + R(-.7, .7), p[1] + R(-.7, .7), p[2]]; b.attesa = b.giu ? R(0, .7) : 0; qualcuno++; }
    if (!qualcuno) return S.modi.includes('terra') && !extra?.ultima ? assegna(f, 'terra', M, { ultima: 1 }) : S.quota ? assegna(f, 'giro', M) : f.nato ? assegna(f, 'via', M) : void (f.st = 'via');
    [f.x, f.y] = p0;
  } else if (st === 'giro') { f.dura = R(40, 95); f.cx = f.casa[0] + R(-8, 8); f.cy = f.casa[1] + R(-8, 8); f.uc.forEach((b, i) => { b.r = R(9, 17) + (S.ap > 1.1 ? 5 : 0) + i * (S.rapace ? 6 : .7); b.ph = R(0, TAU); b.h = R(...S.quota); b.verso = f.senso || 1; b.attesa = b.giu ? R(0, .8) : 0; });
  } else if (st === 'spirito') { f.dura = R(35, 80); f.hover = 0;
  } else if (st === 'via') { const a = extra?.a ?? R(0, TAU); f.dura = 60; for (const b of f.uc) { b.meta = [b.x + Math.cos(a) * 260 + R(-12, 12), b.y + Math.sin(a) * 260 + R(-12, 12), R(14, 30)]; b.attesa = b.giu ? R(0, .6) : 0; } }
}
export function nasce(U, M, forza) { // un nuovo stormo arriva da fuori vista
  const L = chiCe(M.amb); if (!forza && !L.length) return null;
  let e = L.find(l => l[0] === forza) || forza && [forza, 1, ...(forza === 'danza' ? [45, 80] : [1, 3])];
  if (!e) { const pres = new Set(U.stormi.map(f => f.danza ? 'danza' : f.k)), l2 = L.filter(l => !pres.has(l[0])), tot = l2.reduce((s, l) => s + l[1], 0); let q = Math.random() * tot; e = l2.find(l => (q -= l[1]) <= 0); if (!e) return null; }
  const danza = e[0] === 'danza', k = danza ? 'storno' : e[0], S = SPECIE[k], a = R(0, TAU), n = e[2] + Math.round((e[3] - e[2]) * Math.random() ** 1.8), X = M.x + Math.cos(a) * VICINO, Y = M.y + Math.sin(a) * VICINO;
  const f = { id: ++ID, k, uc: [], st: '', t: 0, dura: 0, zitto: R(2, 8), senso: Math.random() < .5 ? 1 : -1, danza }; // casa: il posto che ha scelto. Resta da quelle parti: non viene dietro a te
  { const b = R(0, TAU), d = R(10, 42); f.casa = [M.x + Math.cos(b) * d, M.y + Math.sin(b) * d]; }
  for (let i = 0; i < n; i++) { const b = nuovo(k, X + R(-4, 4) * Math.sqrt(n) * .5, Y + R(-4, 4) * Math.sqrt(n) * .5, S.quota ? R(...S.quota) : R(7, 14)); b.dir = a + Math.PI; b.v = S.v; f.uc.push(b); }
  if (danza) { f.st = 'danza'; f.dura = R(60, 120); f.cx = M.x; f.cy = M.y; for (const b of f.uc) { b.ph = R(0, TAU); b.q = Math.sqrt(Math.random()); b.h = R(16, 26); } } else assegna(f, S.modi[Math.random() * S.modi.length | 0], M);
  f.nato = 1; if (f.st === 'via') return null;
  if (f.st === 'terra' || f.st === 'posati') if (f.uc.every(b => b.meta && Math.hypot(b.meta[0] - M.x, b.meta[1] - M.y) > 46)) for (const b of f.uc) { [b.x, b.y, b.z] = b.meta; b.giu = true; b.ali = 0; b.v = 0; b.gira = b.dir; } // fuori vista: erano già lì
  U.stormi.push(f); return f;
}
function scappa(U, f, M, p) { // qualcuno troppo vicino, o un botto
  const S = SPECIE[f.k], c = f.uc.find(b => b.giu) || f.uc[0], a = Math.atan2(c.y - p.y, c.x - p.x) + R(-.5, .5);
  if (f.uc.some(b => b.giu) && !S.muto) M.verso(f.uc.length > 4 && S.l < .5 ? 'ali-stormo' : 'ali', c);
  if (S.verso && Math.random() < .75) { f.zitto = R(3, 8); M.verso(S.verso, c, S.tono); }
  const lontano = p.k > 3 || f.scappa > 1 || Math.random() < .35; f.scappa = (f.scappa || 0) + 1; f.amico = 0;
  if (lontano) return assegna(f, 'via', M, { a });
  const x = c.x + Math.cos(a) * R(26, 44), y = c.y + Math.sin(a) * R(26, 44); f.casa = [x, y];
  if (S.modi.includes('giro') && Math.random() < .4) return assegna(f, 'giro', M);
  if (S.modi.includes('terra') && Math.random() < .5) { const s = sitoTerra(M, S, x, y, 0, 9); if (s) return assegna(f, 'terra', M, { sito: s }); }
  const po = M.posatoio(x, y, 12); po ? assegna(f, 'posati', M, { presso: [po[0], po[1]] }) : assegna(f, 'via', M, { a });
}
// un rumore forte: tutti quelli entro r metri si alzano; da vicino se ne vanno del tutto. Restituisce quanti stormi si sono alzati
export function spaventa(U, x, y, r, M) { let n = 0; for (const f of U.stormi) if (f.st !== 'via' && f.st !== 'danza' && f.uc.some(b => b.giu && Math.hypot(b.x - x, b.y - y) < r)) { n++; scappa(U, f, M, { x, y, k: Math.hypot(f.uc[0].x - x, f.uc[0].y - y) < r * .6 ? 9 : 1 }); } return n; }

export function passo(U, dt, M) {
  if ((U.t -= dt) < 0) {
    U.t = R(8, 30); // arrivano e se ne vanno con calma
    const vivi = U.stormi.filter(f => f.st !== 'via').length;
    if (vivi < M.max) nasce(U, M); else if (vivi > M.max) { const f = U.stormi.find(f => f.st !== 'via' && !f.amico); if (f) assegna(f, 'via', M); }
  }
  for (const f of U.stormi) {
    const S = SPECIE[f.k]; f.t += dt; f.scappa = Math.max(0, (f.scappa || 0) - dt / 25);
    // paura: solo chi è fermo a terra o posato
    if (f.st !== 'via' && f.st !== 'danza') { let p = null; const su = f.st === 'posati' ? .55 : 1; for (const b of f.uc) if (b.giu && (p = M.paure.find(q => !(f.amico && q.tu) && Math.hypot(q.x - b.x, q.y - b.y) < S.timore * q.k * su))) break; if (p) scappa(U, f, M, p); }
    if (f.st !== 'via' && f.t > f.dura && !f.amico) assegna(f, Math.random() < .45 || f.danza ? 'via' : S.modi[Math.random() * S.modi.length | 0], M);
    if ((f.zitto -= dt) < 0 && S.verso) { f.zitto = 1.5 * R(...S.ogni) / (f.danza ? 2 : Math.min(2, .7 + f.uc.length * .08)); const b = f.uc[Math.random() * f.uc.length | 0]; if (S.verso !== 'picchio' || b.giu) M.verso(S.verso, b, S.tono); }
    // le cornacchie e i corvi scacciano i rapaci
    if (S.carogne && f.st !== 'via' && f.st !== 'assalto' && f.uc.length > 1 && !f.amico && Math.random() < dt * .05) { const g = U.stormi.find(g => ['poiana', 'aquila', 'falco'].includes(g.k) && g.st === 'giro' && Math.hypot(g.uc[0].x - f.uc[0].x, g.uc[0].y - f.uc[0].y) < 60); if (g) { Object.assign(f, { st: 'assalto', t: 0, dura: R(9, 16), bersaglio: g }); f.zitto = .5; for (const b of f.uc) b.attesa = R(0, 1.5); } }
    if (f.st === 'spirito') spirito(f, dt, M);
    else for (const b of f.uc) {
      b.eta += dt; if (b.attesa > 0) { b.attesa -= dt; if (b.giu) { fermo(b, dt, { becca: false }); continue; } }
      if (f.st === 'terra' || f.st === 'posati') {
        if (!b.meta) b.meta = [b.x, b.y, 0];
        if (b.giu && Math.hypot(b.x - b.meta[0], b.y - b.meta[1]) < 5 && Math.abs(b.z - b.meta[2]) < 1) { fermo(b, dt, f.st === 'terra' ? { salta: (x, y) => M.suolo(x, y, S), becca: f.k !== 'airone' } : { becca: f.k === 'picchio' }); if (f.corpo && Math.random() < dt) b.gira = Math.atan2(f.y - b.y, f.x - b.x); }
        else { const d = Math.hypot(b.x - b.meta[0], b.y - b.meta[1]); vola(b, dt, b.meta[0], b.meta[1], d > 14 ? Math.max(7, b.meta[2] + 3) : b.meta[2], { posa: true }); }
      } else if (f.st === 'giro') {
        b.ph += b.verso * dt * S.v * .72 / b.r; const w = f.cx + Math.sin(f.t * .07) * 9, q = f.cy + Math.cos(f.t * .05) * 9, a = b.ph + b.verso * .55; // in termica: si alza piano, quasi senza battere
        vola(b, dt, w + Math.cos(a) * b.r, q + Math.sin(a) * b.r, b.h + Math.sin(f.t * .13 + b.id) * 4, { v: S.v * .75, plana: Math.sin(f.t * .45 + b.id * 2) < (S.rapace ? .93 : .4) });
      } else if (f.st === 'danza') { // la nuvola: ognuno insegue il proprio posto in una forma che si stira e si torce
        const t = f.t * .55, cx = f.cx + Math.sin(t * .9) * 20 + Math.sin(t * .37) * 9, cy = f.cy + Math.sin(t * 1.27 + 1) * 13, u = b.ph + t * .8, st2 = 1 + .7 * Math.sin(t * 1.7), g = t * .6, ex = Math.cos(u) * b.q * 11 * st2, ey = Math.sin(u) * b.q * 7 / st2 + Math.sin(ex * .25 + t * 2) * 3;
        vola(b, dt, cx + ex * Math.cos(g) - ey * Math.sin(g), cy + ex * Math.sin(g) + ey * Math.cos(g), b.h + Math.sin(t * 2 + ex * .1) * 5, { v: S.v });
      } else if (f.st === 'assalto') { const g = f.bersaglio, o = g.uc[0]; if (o) vola(b, dt, o.x + Math.cos(b.id * 2.1 + f.t * 2) * 2.2, o.y + Math.sin(b.id * 2.1 + f.t * 2) * 2.2, o.z + Math.sin(f.t * 3 + b.id) * 2, { v: S.v * 1.25 }); }
      else vola(b, dt, ...b.meta);
    }
    if (f.st === 'assalto') { if (f.t > f.dura - .1) { if (f.bersaglio.st !== 'via') assegna(f.bersaglio, 'via', M); assegna(f, 'terra', M); } if (!U.stormi.includes(f.bersaglio)) assegna(f, 'terra', M); }
  }
  U.stormi = U.stormi.filter(f => { f.uc = f.uc.filter(b => Math.hypot(b.x - M.x, b.y - M.y) < VIA); return f.uc.length > 0; });
}
// il gheppio: fermo controvento a scrutare l'erba, poi giù in picchiata, poi di nuovo su
function spirito(f, dt, M) {
  const b = f.uc[0], S = SPECIE[f.k]; b.eta += dt; f.hover -= dt;
  if (!b.meta || f.fase === undefined) { b.meta = [f.casa[0] + R(-12, 12), f.casa[1] + R(-12, 12), R(...S.quota)]; f.fase = 'va'; }
  if (f.fase === 'va') { if (vola(b, dt, ...b.meta, { v: S.v * (Math.hypot(b.x - b.meta[0], b.y - b.meta[1]) < 8 ? .5 : 1) })) { f.fase = 'fermo'; f.hover = R(5, 11); f.vento = b.dir; } }
  else if (f.fase === 'fermo') {
    b.v = 0; b.ali = 1; b.batte = .55 + .4 * Math.sin(f.t * 1.7); b.fase += dt * TAU * S.batte * 1.5; b.x += Math.sin(f.t * 2.1) * dt * .4; b.y += Math.cos(f.t * 1.6) * dt * .4; giraVerso(b, f.vento, dt * 2); b.incl = 0; b.spirito = 1;
    if (f.hover < 0) { b.spirito = 0; if (Math.random() < .45 && M.suolo(b.x, b.y, S) && !M.paure.some(p => Math.hypot(p.x - b.x, p.y - b.y) < S.timore * p.k)) f.fase = 'giu'; else { f.fase = 'va'; b.meta = [clamp(b.x + R(-26, 26), f.casa[0] - 30, f.casa[0] + 30), clamp(b.y + R(-20, 20), f.casa[1] - 30, f.casa[1] + 30), R(...S.quota)]; } }
  } else if (f.fase === 'giu') { b.batte = 0; b.ali = .55; b.z -= dt * 15; if (b.z <= 0) { b.z = 0; b.giu = true; b.gira = b.dir; f.fase = 'preda'; f.hover = R(2, 6); } }
  else { fermo(b, dt); if (f.hover < 0) { f.fase = 'va'; b.meta = [b.x + R(-20, 20), b.y + R(-16, 16), R(...S.quota)]; } }
}

// ---------- il disegno, dall'alto ----------
// più è in alto, più è vicino a chi guarda: si ingrandisce; l'ombra resta a terra, si stacca e sbiadisce
export const ingrandito = z => 1 + Math.min(.85, z / 70);
const piccolo = S => S.l < .3 ? 1.45 : S.l < .4 ? 1.2 : 1.06; // i piccoli un po' più grandi del vero, se no sarebbero tre punti
function poli(c, P, col) { c.fillStyle = col; c.beginPath(); P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); c.fill(); }
function ellisse(c, x, y, a, b, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); }
// mezza ala: punti (lungo il corpo, verso la punta); l: lunghezza del corpo, h: mezza apertura di adesso, w: indietro la punta
function ala(S, l, h, w) {
  if (S.ala === 'punta') return [[.2 * l, .05 * h], [.34 * l, .42 * h], [.2 * l - w, .74 * h], [-.16 * l - w * 1.6, h], [-.1 * l - w, .7 * h], [-.12 * l, .42 * h], [-.2 * l, .06 * h]];
  if (S.ala === 'corta') return [[.2 * l, .06 * h], [.27 * l, .5 * h], [.16 * l - w, .86 * h], [-.02 * l - w, h], [-.17 * l - w, .84 * h], [-.22 * l, .5 * h], [-.2 * l, .06 * h]];
  const P = [[.2 * l, .05 * h], [.29 * l, .45 * h], [.24 * l - w * .5, .72 * h]]; // le dita delle remiganti
  for (let i = 0; i < 5; i++) { const y = 1 - i * .055 - (i === 0 ? .02 : 0), x = .15 * l - i * .085 * l - w; P.push([x, y * h], [x - .05 * l, (y - .15) * h]); }
  return P.concat([[-.24 * l, .6 * h], [-.25 * l, .3 * h], [-.2 * l, .05 * h]]);
}
const specchio = P => P.map(([x, y]) => [x, -y]);
function coda(c, S, l, ap, col) { // ap: quanto è aperta
  const L2 = S.coda === 'lunga' ? .62 : S.coda === 'corta' ? .26 : .36, w = (S.coda === 'lunga' ? .09 : .13) + ap * .12, x0 = -.3 * l, x1 = x0 - L2 * l;
  const P = [[x0, -.06 * l], [x1 + .05 * l, -w * l], S.coda === 'cuneo' ? [x1 - .08 * l, 0] : [x1, 0], [x1 + .05 * l, w * l], [x0, .06 * l]]; poli(c, P, col);
  if (S.banda) poli(c, [[x1 + .12 * l, -w * l * .93], [x1 + .05 * l, -w * l], [x1, 0], [x1 + .05 * l, w * l], [x1 + .12 * l, w * l * .93]], S.banda);
  if (S.barre && l > 12) { c.strokeStyle = S.barre; c.lineWidth = Math.max(.6, l * .03); c.beginPath(); for (const t of [.35, .62, .88]) { const x = x0 + (x1 - x0) * t, q = (.06 + (w - .06) * t) * l * .9; c.moveTo(x, -q); c.lineTo(x, q); } c.stroke(); }
}
function testa(c, S, l, x) {
  const r = (S.rapace ? .115 : .105) * l;
  poli(c, [[x + r * .6, -r * .42], [x + r * (S.k === 'airone' ? 4 : S.rapace ? 1.55 : 2.1), 0], [x + r * .6, r * .42]], S.becco || S.col[5]);
  if (S.rapace) poli(c, [[x + r * 1.15, -r * .22], [x + r * 1.7, 0], [x + r * 1.15, r * .22]], '#26272b');
  ellisse(c, x, 0, r * 1.12, r, S.col[1]);
  if (l > 15) { c.fillStyle = S.rapace ? '#e9b93a' : S.col[1] === '#14151a' || S.col[1] === '#101116' ? '#5a5f6a' : '#101012'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + r * .35, s * r * .62, Math.max(.5, r * .2), 0, TAU); c.fill(); } }
}
for (const [k, S] of Object.entries(SPECIE)) S.k = k;
export function drawOmbra(c, x, y, s, b) { // x, y: dove si trova l'uccello, in pixel
  const S = SPECIE[b.k], z = b.z, l = S.l * s * piccolo(S) * b.sc, h = S.ap * s * piccolo(S) * .5 * b.sc, a = b.ali, k = clamp(1 - z / 95, 0, 1); if (k <= 0) return;
  c.save(); c.translate(x + Math.min(z, 26) * s * .42, y + Math.min(z, 26) * s * .3); c.rotate(b.dir); c.globalAlpha *= (.12 + .2 * k) * (z > 0 ? .55 + .45 * k : 1); c.fillStyle = '#000';
  c.beginPath(); c.ellipse(-.05 * l, 0, .46 * l, .17 * l, 0, 0, TAU); c.fill();
  if (a > .3) for (const g of [-1, 1]) { c.beginPath(); c.moveTo(.2 * l, 0); c.lineTo(.2 * l, g * h * .5 * a); c.lineTo(-.05 * l, g * h * a); c.lineTo(-.2 * l, g * h * .5 * a); c.lineTo(-.2 * l, 0); c.fill(); }
  c.restore();
}
export function drawUccello(c, x, y, s, b, { alfa = 1, geti = false, k = ingrandito(b.z) } = {}) {
  const S = SPECIE[b.k], u = s * piccolo(S) * b.sc * k, l = S.l * u, [corpo, , cop, rem, cod] = S.col;
  c.save(); c.globalAlpha *= alfa * Math.min(1, b.eta === undefined ? 1 : b.eta * 1.4 + .05); c.translate(x, y); c.rotate(b.dir);
  if (b.ali > .02) {
    const ang = b.batte * .98 * Math.sin(b.fase), h = S.ap * .5 * u * (.25 + .75 * b.ali) * Math.cos(ang), indietro = l * (.05 + .16 * Math.max(0, Math.sin(b.fase)) * b.batte + (1 - b.ali) * .5);
    if (S.zampe) { c.strokeStyle = S.zampe; c.lineWidth = Math.max(.8, l * .035); c.beginPath(); c.moveTo(-.3 * l, -.03 * l); c.lineTo(-.78 * l, -.03 * l); c.moveTo(-.3 * l, .03 * l); c.lineTo(-.78 * l, .03 * l); c.stroke(); }
    coda(c, S, l, b.spirito ? 1 : clamp(Math.abs(b.incl || 0) * .5 + (b.batte < .2 ? .5 : .15), 0, 1), cod);
    for (const g of [1, -1]) {
      const hh = h * (1 + g * clamp(b.incl || 0, -1, 1) * -.12), P = ala(S, l, hh, indietro); poli(c, g > 0 ? P : specchio(P), rem); // in virata un'ala si accorcia
      const C = [[.2 * l, 0], [.28 * l, .44 * hh], [.17 * l - indietro * .4, .7 * hh], [.02 * l, .62 * hh], [-.08 * l, .3 * hh], [-.1 * l, 0]]; poli(c, g > 0 ? C : specchio(C), cop);
      if (S.punte && l > 5) { const p = S.ala === 'punta' ? [P[2], P[3], P[4]] : [P[2], P[3], P[4], [(P[2][0] + P[4][0]) / 2, .62 * hh]]; poli(c, g > 0 ? p : specchio(p), S.punte); }
      if (S.macchia && l > 5) poli(c, (g > 0 ? q => q : specchio)([[.24 * l, .5 * hh], [.16 * l, .72 * hh], [.08 * l, .68 * hh], [.13 * l, .46 * hh]]), S.macchia);
      if (S.barre && l > 9 && !S.rapace) { c.strokeStyle = S.barre; c.lineWidth = l * .04; c.beginPath(); c.moveTo(-.06 * l, g * .1 * hh); c.lineTo(-.04 * l, g * .5 * hh); c.stroke(); }
      if (l > 16) { c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = Math.max(.5, l * .012); c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo(-.02 * l, g * hh * (.12 + i * .1)); c.lineTo(-.19 * l, g * hh * (.1 + i * .115)); } c.stroke(); } // le remiganti
    }
    ellisse(c, 0, 0, .34 * l, .125 * l, corpo); if (S.groppa) ellisse(c, -.24 * l, 0, .11 * l, .08 * l, S.groppa); if (S.collo) ellisse(c, .24 * l, 0, .1 * l, .09 * l, S.collo);
    testa(c, S, l, .38 * l);
  } else { // ad ali chiuse
    const p = b.becca ? Math.sin(Math.min(1, b.becca) * Math.PI) : 0, sa = b.salto ? 1 + Math.sin(Math.min(1, b.salto.t) * Math.PI) * .12 : 1, q = l * sa;
    coda(c, S, q, 0, cod);
    ellisse(c, 0, 0, .35 * q, .225 * q, corpo);
    for (const g of [1, -1]) { // le ali piegate, con le punte che si incrociano sulla coda
      const P = [[.2 * q, g * .1 * q], [.08 * q, g * .2 * q], [-.2 * q, g * .17 * q], [-.44 * q, g * .03 * q], [-.2 * q, 0], [.12 * q, g * .02 * q]]; poli(c, P, S.punte && S.ala === 'corta' ? rem : cop);
      poli(c, [[-.02 * q, g * .19 * q], [-.2 * q, g * .17 * q], [-.46 * q, g * .02 * q], [-.22 * q, g * .07 * q]], rem);
      if (S.punte && S.ala === 'corta') poli(c, [[.16 * q, g * .09 * q], [.06 * q, g * .17 * q], [-.12 * q, g * .13 * q], [0, g * .06 * q]], '#eef0ee');
      if (S.macchia) poli(c, [[.08 * q, g * .19 * q], [-.06 * q, g * .2 * q], [-.05 * q, g * .15 * q], [.06 * q, g * .15 * q]], S.macchia);
      if (S.barre && !S.rapace && l > 7) { c.strokeStyle = S.barre; c.lineWidth = q * .035; c.beginPath(); c.moveTo(-.1 * q, g * .19 * q); c.lineTo(-.08 * q, g * .05 * q); c.moveTo(-.2 * q, g * .17 * q); c.lineTo(-.18 * q, g * .04 * q); c.stroke(); }
    }
    if (S.macchie && l > 9) { c.fillStyle = S.macchie; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc((.15 - i * .045) * q, (((i * 5) % 9) / 8 - .5) * .28 * q, Math.max(.4, q * .018), 0, TAU); c.fill(); } }
    if (S.collo) ellisse(c, .22 * q, 0, .1 * q, .1 * q, S.collo);
    if (S.k === 'airone') { c.strokeStyle = '#d4d8d8'; c.lineWidth = q * .07; c.lineCap = 'round'; c.beginPath(); c.moveTo(.26 * q, 0); c.lineTo(.5 * q, 0); c.stroke(); }
    c.save(); if (p) c.scale(1 - p * .06, 1); testa(c, S, q, (S.k === 'airone' ? .52 : .3 + p * .1) * q); c.restore();
  }
  if (geti && l > 8) { c.strokeStyle = '#8a5a30'; c.lineWidth = Math.max(.8, l * .03); c.beginPath(); c.moveTo(-.12 * l, .05 * l); c.quadraticCurveTo(-.3 * l, .14 * l, -.42 * l, .06 * l); c.moveTo(-.12 * l, -.05 * l); c.quadraticCurveTo(-.3 * l, -.12 * l, -.46 * l, -.08 * l); c.stroke(); } // i geti di cuoio alle zampe
  c.restore();
}
