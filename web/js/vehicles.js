// Veicoli: tipi, dove si trovano, stato (pezzi, carburante, chiavi) e la guida.
// Coordinate in caselle (1 casella = 1 m). Le velocità sono in km/h di gioco; il gioco le converte.
// Entro 40 km dalle esplosioni l'impulso elettromagnetico ha bruciato le centraline: lì partono solo i mezzi vecchi.
import { hash, rng } from './world.js';

// l = lunghezza, w = larghezza (m); road / dirt / off = velocità massime su asfalto, sterrato e sentieri, prati e campi;
// cons = litri per 100 km; tank = litri; cargo = [litri, kg]; sleep = qualità del sonno a bordo; warm = riparo dal freddo
export const VEH = {
  utilitaria: { n: 'Utilitaria', old: 'Utilitaria anni Settanta', l: 3.6, w: 1.7, road: 90, dirt: 6, off: 4, cons: 6, tank: 35, fuel: 'benzina', cargo: [250, 250], sleep: .45, warm: 12, mass: 1, cols: ['#7b2d26', '#2f4b6e', '#c9c4b8', '#56603f', '#8f7a3a', '#d8c9a3'] },
  berlina: { n: 'Berlina', l: 4.6, w: 1.8, road: 110, dirt: 6, off: 4, cons: 7, tank: 50, fuel: 'gasolio', cargo: [450, 400], sleep: .5, warm: 13, mass: 1.3, cols: ['#3c3c3c', '#5b5f66', '#c9c4b8', '#1d2a44', '#7a1f1f'] },
  fuoristrada: { n: 'Fuoristrada 4x4', old: 'Vecchio fuoristrada 4x4', l: 4.2, w: 1.9, road: 90, dirt: 40, off: 22, cons: 11, tank: 60, fuel: 'gasolio', cargo: [500, 600], sleep: .5, warm: 13, mass: 1.8, x4: true, cols: ['#56603f', '#3f4a36', '#8a7c5a', '#c9c4b8', '#2f2f2f'] },
  furgone: { n: 'Furgone', old: 'Vecchio furgone', l: 5.2, w: 2, road: 80, dirt: 8, off: 4, cons: 10, tank: 70, fuel: 'gasolio', cargo: [2500, 900], sleep: .55, warm: 14, mass: 2, cols: ['#e9e6dc', '#c9c4b8', '#2f4b6e'] },
  camper: { n: 'Camper', old: 'Vecchio camper', l: 6.8, w: 2.3, road: 80, dirt: 6, off: 3, cons: 14, tank: 90, fuel: 'gasolio', cargo: [800, 500], sleep: .9, warm: 26, mass: 2.6, cols: ['#ece8dc'] },
  roulotte: { n: 'Roulotte', l: 5.6, w: 2.2, road: 0, cargo: [600, 350], sleep: .85, warm: 22, mass: 1.2, trailer: true, cols: ['#ece8dc', '#e6dfc8'] },
  rimorchio: { n: 'Rimorchio per cavalli', l: 4.4, w: 2.2, road: 0, cargo: [300, 150], sleep: 0, warm: 0, mass: 1, trailer: true, horses: 2, cols: ['#e4e0d2', '#3f5a48', '#7a2f2a', '#48566a'] },
  trattore: { n: 'Trattore', old: 'Vecchio trattore', l: 3.6, w: 2, road: 30, dirt: 25, off: 18, cons: 18, tank: 80, fuel: 'gasolio', cargo: [60, 80], sleep: 0, warm: 4, mass: 2.4, x4: true, farm: true, cols: ['#b3261e', '#2e6b34', '#c9a23a'] },
  ape: { n: 'Motocarro', old: 'Vecchio motocarro a tre ruote', l: 2.9, w: 1.4, road: 45, dirt: 20, off: 6, cons: 4, tank: 10, fuel: 'benzina', cargo: [500, 400], sleep: 0, warm: 6, mass: .6, cols: ['#3d7bbf', '#b3261e', '#56603f'] },
  motorino: { n: 'Motorino', old: 'Vecchio motorino', l: 1.8, w: .7, road: 60, dirt: 30, off: 12, cons: 3, tank: 6, fuel: 'benzina', cargo: [15, 15], sleep: 0, warm: 0, mass: .2, moto: true, cols: ['#b3261e', '#3c3c3c', '#2f4b6e'] },
};
// le strade che un mezzo segue (classi Overture/OSM)
export const ROADS = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'living_street', 'unclassified', 'service', 'road']);
export const TRACKS = new Set([...ROADS, 'track', 'path', 'bridleway']);
export const roadsFor = d => d.x4 || d.moto ? TRACKS : ROADS;

// quale veicolo, se c'è, accanto a un edificio di un certo tipo: [probabilità, [[tipo, peso]], quota di mezzi vecchi]
const SPAWN = {
  casa: [.22, [['utilitaria', 4], ['berlina', 4], ['motorino', 1], ['camper', .3], ['roulotte', .3], ['fuoristrada', .6]], .04],
  villa: [.35, [['berlina', 4], ['fuoristrada', 2], ['camper', .5], ['roulotte', .4]], .05],
  condominio: [.3, [['utilitaria', 4], ['berlina', 4], ['motorino', 1.5], ['furgone', .5]], .03],
  cascina: [.6, [['trattore', 5], ['fuoristrada', 2], ['ape', 1.5], ['utilitaria', 1], ['roulotte', .8], ['furgone', .6]], .6],
  fienile: [.45, [['trattore', 6], ['ape', 1], ['fuoristrada', 1]], .65],
  box: [.3, [['utilitaria', 3], ['berlina', 2], ['motorino', 1.5], ['fuoristrada', 1]], .15],
  officina: [.7, [['utilitaria', 3], ['berlina', 2], ['fuoristrada', 2], ['furgone', 2], ['ape', 1], ['motorino', 1]], .3],
  capannone: [.3, [['furgone', 5], ['berlina', 1]], .05],
  distributore: [.3, [['berlina', 2], ['utilitaria', 2], ['furgone', 1]], .05],
  maneggio: [.5, [['fuoristrada', 4], ['roulotte', 1], ['furgone', 1]], .3],
  agrario: [.4, [['trattore', 3], ['ape', 2], ['furgone', 1]], .4],
  vivaio: [.35, [['ape', 2], ['furgone', 2]], .3],
  baita: [.15, [['fuoristrada', 3], ['motorino', 1]], .4],
  rifugio_alpino: [.2, [['fuoristrada', 3]], .5],
};
const pick = (R, list) => { let t = list.reduce((a, [, p]) => a + p, 0) * R(); for (const [k, p] of list) if ((t -= p) <= 0) return k; return list[0][0]; };

// stato iniziale, deterministico: lo stesso veicolo ogni volta che passi di lì
export function makeVeh(id, type, x, y, ang, opt = {}) {
  let hs = 2166136261; for (const ch of String(id)) hs = Math.imul(hs ^ ch.charCodeAt(0), 16777619);
  const R = rng((hs >>> 0) || 7);
  const d = VEH[type], old = !!opt.old, emp = !!opt.emp;
  const v = { id, type, x, y, ang, old, c: d.cols[R() * d.cols.length | 0], cond: 70 + (R() * 30 | 0), cargo: {}, home: opt.home || null };
  if (d.horses) { v.cargo = { fieno: 2 + (R() * 4 | 0) }; if (R() < .5) v.cargo.biada = 1; if (R() < .5) v.cargo.corda = 1; }
  if (d.trailer) return v;
  v.fuel = Math.round(d.tank * (opt.road ? R() * .4 : R() * .7));
  v.fuelType = old && d.fuel === 'gasolio' && type === 'utilitaria' ? 'benzina' : type === 'berlina' ? (R() < .5 ? 'gasolio' : 'benzina') : d.fuel;
  v.batt = R() < (old ? .5 : .35) ? 0 : 1;          // batteria: 0 scarica, 1 buona
  v.starter = R() < (opt.shop ? .4 : .1) ? 0 : 1;     // motorino d'avviamento
  v.flat = R() < .15 ? 1 + (R() < .3 ? 1 : 0) : 0;   // gomme a terra
  v.ecu = old ? 2 : emp ? 0 : 1;                      // centralina: 2 non c'è (mezzo vecchio), 1 buona, 0 bruciata dall'impulso
  v.keys = old ? (R() < .5 ? 'in' : 'none') : opt.road ? (R() < .55 ? 'in' : 'none') : R() < .3 ? 'in' : opt.home ? 'home' : 'none';
  v.chains = d.x4 && R() < .3;
  if (opt.road && R() < .25) v.flat = Math.max(v.flat, 1);
  return v;
}
// veicoli parcheggiati accanto a un edificio (al più uno), o null
export function vehForBld(b, empAt) {
  const S = SPAWN[b.kind]; if (!S) return null;
  const h = hash(b.x0, b.y0, 977); if (h > S[0]) return null;
  const R = rng(Math.floor(hash(b.x0, b.y0, 978) * 4294967295) || 3);
  const type = pick(R, S[1]), old = !VEH[type].trailer && R() < S[2];
  return { id: 'b' + b.x0 + '_' + b.y0, type, old, home: b.x0 + ',' + b.y0, shop: b.kind === 'officina', R, emp: empAt };
}
// il rimorchio per cavalli: ogni tanto, accanto a maneggi e fattorie. Lo tirano solo i mezzi robusti
const RIMORCHIO = { maneggio: .6, cascina: .2, fienile: .12 };
export const rimorchioForBld = b => hash(b.x0, b.y0, 985) < (RIMORCHIO[b.kind] || 0) ? { id: 'm' + b.x0 + '_' + b.y0, type: 'rimorchio', home: b.x0 + ',' + b.y0 } : null;
export const canTow = (v, t) => { const d = VEH[v.type]; return !d.trailer && !d.moto && (!VEH[t.type].horses || !!d.x4 || v.type === 'furgone'); };
// auto abbandonate lungo le strade principali: una ogni tanto, ferme dove l'impulso le ha spente
export function roadCarsAlong(r, empAt) {
  const [cls, wd, p] = r; if (!['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'trunk'].includes(cls)) return [];
  const out = []; let acc = 0;
  for (let k = 1; k < p.length; k++) {
    const dx = p[k][0] - p[k - 1][0], dy = p[k][1] - p[k - 1][1], l = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    for (let s = (70 - acc % 70); s < l; s += 70) {
      const x = p[k - 1][0] + dx / l * s, y = p[k - 1][1] + dy / l * s, h = hash(Math.round(x), Math.round(y), 991);
      if (h > (cls === 'residential' ? .1 : .16)) continue;
      const side = (hash(Math.round(x), Math.round(y), 992) < .5 ? 1 : -1) * Math.max(0.4, wd / 4), skew = (hash(Math.round(x), Math.round(y), 993) - .5) * (h < .03 ? 1.6 : .25);
      const type = h < .012 ? 'furgone' : h < .07 ? 'berlina' : 'utilitaria';
      out.push({ id: 'r' + Math.round(x) + '_' + Math.round(y), type, x: x - Math.sin(a) * side, y: y + Math.cos(a) * side, ang: a + (side < 0 ? Math.PI : 0) + skew, road: true, emp: empAt });
    }
    acc += l;
  }
  return out;
}
// gli angoli e i punti di controllo della sagoma
export function vehPts(v, x = v.x, y = v.y, ang = v.ang, grow = 0) {
  const d = VEH[v.type], hl = d.l / 2 + grow, hw = d.w / 2 + grow, c = Math.cos(ang), s = Math.sin(ang), out = [];
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1], [.5, 1], [.5, -1], [-.5, 1], [-.5, -1]]) out.push([x + c * a * hl - s * b * hw, y + s * a * hl + c * b * hw]);
  return out;
}
export function vehHas(v, px, py, grow = 0) {
  const d = VEH[v.type], dx = px - v.x, dy = py - v.y, c = Math.cos(v.ang), s = Math.sin(v.ang);
  return Math.abs(dx * c + dy * s) <= d.l / 2 + grow && Math.abs(-dx * s + dy * c) <= d.w / 2 + grow;
}
// le caselle occupate (per chi va a piedi e per gli animali)
export function vehTiles(v) {
  const d = VEH[v.type], r = Math.ceil(Math.hypot(d.l, d.w) / 2), out = [];
  for (let y = Math.floor(v.y - r); y <= Math.floor(v.y + r); y++) for (let x = Math.floor(v.x - r); x <= Math.floor(v.x + r); x++) if (vehHas(v, x + .5, y + .5, -.15)) out.push(x + ',' + y);
  return out;
}
// perché non parte (o null se parte)
export function cantStart(v, keysOk) {
  const d = VEH[v.type];
  if (d.trailer) return 'Una roulotte non ha motore: va agganciata a un mezzo.';
  if (v.cond <= 0) return 'Il motore è distrutto.';
  if (v.ecu === 0) return 'Il cruscotto resta nero: la centralina è bruciata dall\'impulso. Serve una centralina buona, presa fuori dal raggio delle esplosioni.';
  if (!keysOk) return v.old ? 'Mancano le chiavi. È un mezzo vecchio, senza centralina: puoi collegare i cavi (pannello del mezzo, clic destro).' : `Mancano le chiavi. Con la centralina i cavi non bastano, l'antifurto blocca tutto: servono le sue chiavi${v.keys === 'home' ? ', e sono nell\'edificio qui accanto' : ''}.`;
  if (!v.batt) return 'Giri la chiave: un clic, e niente. La batteria è a terra. Serve una batteria d\'auto carica.';
  if (!v.starter) return 'La batteria c\'è, ma il motorino d\'avviamento non gira. Va cambiato.';
  if (!(v.fuel > 0.05)) return `Il motore gira ma non parte: il serbatoio è vuoto (${v.fuelType}).`;
  return null;
}
// avviare coi cavi un mezzo vecchio, senza centralina: chiunque può provarci. La meccanica aiuta, e a ogni tentativo
// andato male capisci qualcosa in più (v.hotN)
export const hotOdds = (v, lvl) => Math.min(1, .55 + .1 * lvl + .2 * (v.hotN || 0));
// velocità massima (km/h) sul fondo dato
export function vmax(v, g, G, opt) {
  const d = VEH[v.type];
  let k = g === G.ROAD || g === G.CONC || g === G.TILES ? d.road : g === G.WALK ? d.road * .4 : g === G.DIRT || g === G.GRAVEL ? d.dirt : g === G.GRASS || g === G.FIELD || g === G.ASH ? (d.farm ? d.dirt : d.off) : g === G.SNOW ? (d.x4 && v.chains ? 12 : 3) : g === G.MARSH ? (d.x4 ? 4 : 1) : 0;
  if (v.flat) k = Math.min(k, 15);
  if (v.cond < 25) k *= .6;
  if (opt.tow) k = Math.min(k, 60);
  if (opt.horses) k = Math.min(k, g === G.ROAD || g === G.CONC || g === G.TILES ? 50 : 15); // coi cavalli dietro si va piano
  const sd = opt.snow || 0; // neve fresca: le catene fanno la differenza
  if (sd > 8) k = Math.min(k, d.x4 ? (v.chains ? 45 : sd > 45 ? 4 : 25) : v.chains ? 30 : sd > 30 ? 3 : 18);
  return Math.max(0, k);
}
