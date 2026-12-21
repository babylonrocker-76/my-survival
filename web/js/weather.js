// Il tempo d'inverno: una catena di situazioni (alta pressione, nebbia in pianura, perturbazioni,
// vento da nord, ondate di gelo, bufere) che si susseguono in modo plausibile per dicembre e gennaio
// al Nord. Tutto è deterministico dato un seme: lo stesso per tutta la partita, così si può prevedere.
// Tempo in minuti di gioco (0 = 19 dicembre, 00:00), quota in metri.
import { rng } from './world.js';

// [nome, ore min, ore max]
const DUR = { sereno: [18, 54], nuvoloso: [6, 20], perturbazione: [8, 30], vento: [8, 24], nebbia: [16, 48], gelo: [24, 60], bufera: [8, 20] };
const NEXT = {
  sereno: [['nuvoloso', .45], ['nebbia', .3], ['gelo', .15], ['vento', .1]],
  nuvoloso: [['perturbazione', .65], ['sereno', .25], ['nebbia', .1]],
  perturbazione: [['vento', .35], ['sereno', .35], ['nuvoloso', .2], ['bufera', .1]],
  vento: [['sereno', .6], ['gelo', .4]],
  nebbia: [['nuvoloso', .5], ['sereno', .3], ['perturbazione', .2]],
  gelo: [['sereno', .45], ['nuvoloso', .35], ['bufera', .2]],
  bufera: [['vento', .4], ['gelo', .4], ['sereno', .2]],
};
// temperature in pianura (250 m): minima e massima
const TEMP = { sereno: [-3, 7], nuvoloso: [1, 5], perturbazione: [1, 4], vento: [-1, 9], nebbia: [-1, 2], gelo: [-8, 0], bufera: [-4, -1], cenere: [-1, 4] };
const WIND = { sereno: .1, nuvoloso: .2, perturbazione: .35, vento: .75, nebbia: 0, gelo: .3, bufera: .9, cenere: .15 };
const CLOUD = { sereno: .1, nuvoloso: .8, perturbazione: 1, vento: .3, nebbia: .9, gelo: .15, bufera: 1, cenere: .9 };

export const WX_T0 = 1440 + 8 * 60 + 30; // dopo il temporale radioattivo del giorno 1 comincia il tempo "normale"
const cache = new Map();
export function wxSits(seed, until) {
  let c = cache.get(seed);
  if (!c) { c = { R: rng(seed >>> 0 || 1), list: [] }; cache.set(seed, c); }
  const { R, list } = c;
  while (!list.length || list[list.length - 1].t1 < until) {
    const prev = list[list.length - 1];
    let type = 'nuvoloso';
    if (prev) { let x = R(); for (const [n, p] of NEXT[prev.type]) { if ((x -= p) <= 0) { type = n; break; } } if (x > 0) type = NEXT[prev.type][0][0]; }
    const [a, b] = DUR[type], t0 = prev ? prev.t1 : WX_T0;
    list.push({ type, t0, t1: t0 + Math.round((a + R() * (b - a)) * 60), k: 0.45 + R() * 0.55, cold: type === 'perturbazione' && R() < 0.3, fog: R() < 0.45, i: list.length });
  }
  return list;
}
export function wxSit(seed, t) {
  if (t < WX_T0) return { type: 'cenere', t0: 0, t1: WX_T0, k: 0, i: -1 };
  const list = wxSits(seed, t + 1);
  let lo = 0, hi = list.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (list[m].t0 <= t) lo = m; else hi = m - 1; }
  return list[lo];
}
const diurnal = t => 0.5 + 0.5 * Math.cos(2 * Math.PI * ((t / 60) % 24 - 14) / 24); // 1 alle 14, 0 alle 2 di notte
function tempOf(s, t, z, day) {
  let [mn, mx] = TEMP[s.type];
  if (s.cold) { mn -= 3; mx -= 3.5; }
  const f = diurnal(t);
  let T = mn + (mx - mn) * f - Math.max(0, z - 250) * 0.0065;
  if ((s.type === 'nebbia' || s.type === 'sereno') && z > 450 && z < 1500) T += 3 * (1 - f) * Math.min(1, (z - 450) / 300); // inversione: in collina di notte fa meno freddo che in pianura
  if (s.type === 'nebbia' && z > 650) T += 4 * f; // sopra la nebbia c'è il sole
  T -= Math.min(4, Math.max(0, day - 1) * 0.12); // il fumo degli incendi oscura il sole: ogni giorno un po' più freddo
  return T;
}
const smooth = (a, b, x) => a + (b - a) * Math.max(0, Math.min(1, x));
// il tempo che fa in un momento e a una quota
export function wxAt(seed, t, z = 250) {
  const s = wxSit(seed, t), day = Math.floor(t / 1440);
  const prev = s.i > 0 ? wxSits(seed, t)[s.i - 1] : null, blend = prev ? Math.min(1, (t - s.t0) / 180) : 1;
  const T = prev && blend < 1 ? smooth(tempOf(prev, t, z, day), tempOf(s, t, z, day), blend) : tempOf(s, t, z, day);
  const n = Math.sin(t * 0.07) * 0.5 + Math.sin(t * 0.023 + 1.3) * 0.5; // raffiche e scrosci
  let precip = 0;
  if (s.type === 'perturbazione' || s.type === 'bufera') precip = s.k * Math.min(1, (t - s.t0) / 60, (s.t1 - t) / 90) * (0.8 + 0.2 * n);
  precip = Math.max(0, precip);
  let wind = (prev && blend < 1 ? smooth(WIND[prev.type], WIND[s.type], blend) : WIND[s.type]);
  if (s.type === 'gelo' && t - s.t0 < 12 * 60) wind = 0.55; // l'aria fredda arriva col vento
  wind = Math.max(0, Math.min(1, wind * (0.85 + 0.15 * n) + Math.max(0, z - 800) / 4000));
  const h = (t / 60) % 24;
  let fog = 0;
  if (s.type === 'nebbia') fog = z < 500 ? (h > 11 && h < 16 ? 0.6 : 0.85) : z < 700 ? 0.85 * (700 - z) / 200 : 0;
  else if (s.type === 'sereno' && s.fog && z < 450 && (h < 10 || h > 21)) fog = 0.4;
  else if ((s.type === 'perturbazione' || s.type === 'nuvoloso') && z > 1300) fog = Math.min(0.6, (z - 1300) / 600); // dentro le nuvole
  const phase = T <= 0.5 || s.type === 'bufera' ? 'neve' : T <= 2 ? 'nevischio' : 'pioggia';
  return { type: s.type, T, precip, phase: precip > 0 ? phase : null, wind, kmh: Math.round(wind * 75), fog, cloud: CLOUD[s.type], sit: s };
}
// il vento si sente come freddo in più
export const feltT = w => w.T - w.wind * 9;
// descrizione breve, per il pannello
export function wxLabel(w) {
  const p = w.precip > 0.05 ? (w.phase === 'neve' ? (w.wind > .7 ? 'bufera di neve' : w.precip > .7 ? 'nevica forte' : 'nevica') : w.phase === 'nevischio' ? 'pioggia e neve' : w.precip > .7 ? 'piove forte' : 'piove') : null;
  const sky = p || (w.fog > .5 ? 'nebbia fitta' : w.fog > .2 ? 'foschia' : { sereno: 'sereno', nuvoloso: 'coperto', vento: 'ventoso', gelo: 'gelo', nebbia: 'nebbia', cenere: 'cielo grigio di cenere', perturbazione: 'coperto', bufera: 'bufera' }[w.type]);
  const wind = w.wind > .65 ? ', vento forte' : w.wind > .4 ? ', vento' : '';
  return `${Math.round(w.T)} °C, ${sky}${p && w.wind > .7 ? '' : wind}`;
}
// la prossima situazione dopo quella in corso
export function wxNext(seed, t) { const s = wxSit(seed, t); return s.i < 0 ? wxSits(seed, WX_T0 + 1)[0] : wxSits(seed, s.t1 + 1)[s.i + 1]; }
