// Le papere e i cigni del lago, attorno a Lecco e Pescarenico: dal lungolago fino ai laghi di Garlate e di Olginate.
// Le papere sono da cortile, rimaste senza padrone: si addomesticano col cibo, fanno le uova e si possono portare con sé.
// I cigni sono selvatici e vanno sempre a coppie. Qui numeri, posti, testi e disegni; la logica sta in game.js (cerca «IL LAGO»).
import { hash } from './world.js';
import { distIsola } from './isola.js';

// acqua: nuotano, e non temono il temporale come gli altri. shy: metri a cui si allontanano
export const LAGO = {
  papera: { n: 'Papera', p: 'papere', animal: true, dom: true, acqua: true, hp: 7, speed: 1.1, run: 3.4, sight: 7, shy: 2.5, flee: 1, size: .62 },
  cigno: { n: 'Cigno', p: 'cigni', animal: true, dom: true, wild: true, acqua: true, hp: 22, speed: 1, run: 3.6, sight: 14, shy: 6, flee: 1, size: 1.35 },
};
export const ZONA = 6500; // metri dall'isola di Pescarenico
export const CELLA = 120; // il lago è diviso in riquadri: in ognuno, al massimo un gruppo
export const TANA = { papera: 12, cigno: 38 }; // quanto si allontanano dal loro posto
export const CIBO_DURA = 36 * 60; // minuti: finché sono ben nutrite fanno più uova
export const UOVA_MAX = 4;
export const uovaP = (nutrita, abil) => (nutrita ? .75 : .3) + .04 * abil; // probabilità di un uovo al giorno, per papera

// a quanti metri c'è la riva più vicina (o niente entro max)
function riva(x, y, acqua, max) {
  for (let r = 1; r <= max; r++) for (let i = 0; i < 8; i++) if (!acqua(Math.floor(x + Math.cos(i * .785) * r), Math.floor(y + Math.sin(i * .785) * r))) return r;
  return null;
}
// chi vive in un riquadro: { k, t, n, x, y } o null. Sempre gli stessi, nella stessa partita e in tutte
export function gruppo(cx, cy, acqua) {
  const mx = (cx + .5) * CELLA, my = (cy + .5) * CELLA, d = distIsola(mx, my); if (d > ZONA) return null;
  const h = hash(cx, cy, 1401), t = d < 150 ? ((cx + cy) % 2 ? 'papera' : 'cigno') : h < .3 ? 'papera' : h < .6 ? 'cigno' : null; if (!t) return null; // attorno all'isola ci sono sempre
  for (let i = 0; i < 40; i++) {
    const x = Math.floor((cx + hash(cx, cy, 1410 + i * 2)) * CELLA), y = Math.floor((cy + hash(cx, cy, 1411 + i * 2)) * CELLA); if (!acqua(x, y)) continue;
    const r = riva(x, y, acqua, t === 'papera' ? 5 : 22); if (!r || t === 'cigno' && r < 4) continue;
    return { k: cx + ',' + cy, t, n: t === 'cigno' ? 2 : 3 + Math.floor(hash(cx, cy, 1402) * 4), x: x + .5, y: y + .5 };
  }
  return null;
}
// dove va adesso: di solito resta in acqua; le papere ogni tanto salgono a riva. da: il centro del suo posto
export function meta(n, da, acqua, libera, R = Math.random) {
  const max = TANA[n.type], passo = n.type === 'cigno' ? 14 : 6, terra = n.type === 'papera' && R() < .3; let ripiego = null;
  for (let i = 0; i < 14; i++) {
    const a = R() * 6.283, r = 2 + R() * passo, x = n.x + Math.cos(a) * r, y = n.y + Math.sin(a) * r;
    if (Math.hypot(x - da[0], y - da[1]) > max || !libera(Math.floor(x), Math.floor(y))) continue;
    const w = acqua(Math.floor(x), Math.floor(y)), largo = !w || n.type === 'papera' || [[2, 0], [-2, 0], [0, 2], [0, -2]].every(([p, q]) => acqua(Math.floor(x + p), Math.floor(y + q)));
    if (w ? !terra && largo && acqua(Math.floor((x + n.x) / 2), Math.floor((y + n.y) / 2)) : terra) return [x, y];
    if (n.type === 'papera' || w) ripiego ||= [x, y];
  }
  return ripiego || da;
}

export const TESTI = {
  vistePapere: 'Papere, a pelo d\'acqua vicino alla riva. Sono da cortile: qualcuno le teneva, prima. Con un po\' di semi o di pane si lascerebbero avvicinare, e una papera fa le uova.',
  sbuffa: 'Il cigno inarca il collo, gonfia le ali e sbuffa: non vuole che ti avvicini.',
  solo: 'L\'altro cigno resta lì, da solo. Gira in tondo e chiama.',
  diario: 'Sul lago ho fatto amicizia con delle papere. Mangiano dalla mia mano. Se le tengo bene, avrò uova fresche.',
};

// ---------- il disegno, dall'alto, col becco verso destra ----------
const PIUME = [ // [corpo, ali, testa, becco]
  ['#f3efe4', '#d9d3c2', '#f7f4ec', '#e8a02c'], ['#f3efe4', '#d9d3c2', '#f7f4ec', '#e8a02c'], // bianche
  ['#8f8a80', '#5d564c', '#1f5a3c', '#d9b43a'], // il maschio col capo verde
  ['#8a6a48', '#5c432c', '#7a5b3c', '#c98a3a'], // la femmina bruna
];
export function drawLago(c, x, y, s, n, acqua) {
  const u = s * LAGO[n.type].size, now = performance.now(), cig = n.type === 'cigno', dorme = n.dorme && !n.moving, passo = n.moving && !acqua ? Math.sin((n.walk || 0) * 8) : 0;
  c.save(); c.translate(x, y); c.lineCap = 'round';
  if (acqua) { // i cerchi nell'acqua e, quando nuota, la scia a V
    c.strokeStyle = 'rgba(225,238,244,.34)'; c.lineWidth = Math.max(1, s * .035);
    const k = (now / 2600 + n.id * .37) % 1; c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(0, 0, u * (.5 + k * .4), u * (.36 + k * .36), 0, 0, 6.283); c.stroke(); c.globalAlpha = 1;
  }
  c.rotate(n.dir + (acqua ? Math.sin(now / 900 + n.id) * .04 : passo * .1)); // a terra dondola
  if (acqua && n.moving) { c.beginPath(); for (const q of [-1, 1]) { c.moveTo(u * .3, q * u * .16); c.quadraticCurveTo(-u * .4, q * u * .36, -u * 1.15, q * u * .62); } c.stroke(); }
  const E = (ex, ey, rx, ry, f, rot = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(ex * u, ey * u, rx * u, ry * u, rot, 0, 6.283); c.fill(); };
  const P = (f, pts) => { c.fillStyle = f; c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a * u, b * u) : c.moveTo(a * u, b * u)); c.closePath(); c.fill(); };
  const due = f => { f(-1); f(1); };
  E(.02, .07, .46, .27, acqua ? 'rgba(8,24,34,.3)' : 'rgba(0,0,0,.28)');
  if (!acqua) due(q => E(.1 + q * passo * .12, q * .17, .1, .06, cig ? '#2b2a2a' : '#d98a2a')); // le zampe
  if (cig) {
    P('#dcdcd8', [[-.36, -.1], [-.6, 0], [-.36, .1]]);
    E(-.04, 0, .42, .27, '#f4f4f0');
    due(q => { E(-.12, q * .15, .34, .13, '#ffffff', -q * .1); c.strokeStyle = 'rgba(120,130,140,.35)'; c.lineWidth = Math.max(.7, u * .018); for (const k of [.06, .12, .18]) { c.beginPath(); c.moveTo((-.36 + k) * u, q * (.07 + k * .3) * u); c.lineTo((.02 + k) * u, q * (.12 + k * .4) * u); c.stroke(); } });
    c.strokeStyle = 'rgba(110,120,130,.3)'; c.lineWidth = Math.max(.8, u * .02); c.beginPath(); c.moveTo(-.44 * u, 0); c.lineTo(.12 * u, 0); c.stroke();
    if (dorme) { E(.02, .05, .1, .075, '#fbfbf8', 2.6); c.strokeStyle = '#f7f7f3'; c.lineWidth = u * .1; c.beginPath(); c.moveTo(u * .3, 0); c.quadraticCurveTo(u * .42, u * .12, u * .08, u * .06); c.stroke(); }
    else { // il collo lungo, a S, e il becco arancio col nero alla base
      const o = Math.sin(now / 1400 + n.id) * .05, hx = .74, hy = o;
      c.strokeStyle = 'rgba(100,110,120,.45)'; c.lineWidth = u * .135; c.beginPath(); c.moveTo(u * .28, 0); c.bezierCurveTo(u * .42, -u * .1, u * .54, u * .09, u * hx, u * hy); c.stroke();
      c.strokeStyle = '#fbfbf8'; c.lineWidth = u * .105; c.beginPath(); c.moveTo(u * .28, 0); c.bezierCurveTo(u * .42, -u * .1, u * .54, u * .09, u * hx, u * hy); c.stroke();
      P('#e07a28', [[hx + .06, hy - .045], [hx + .24, hy - .018], [hx + .24, hy + .018], [hx + .06, hy + .045]]);
      E(hx, hy, .1, .07, '#fbfbf8'); E(hx + .085, hy, .035, .045, '#17181a'); due(q => E(hx + .035, hy + q * .05, .014, .014, '#17181a'));
    }
    c.restore(); return;
  }
  const [corpo, ali, testa, becco] = PIUME[Math.min(3, Math.floor((n.coat ?? 0) * 4))];
  P(ali, [[-.34, -.12], [-.58, 0], [-.34, .12]]);
  E(-.02, 0, .42, .27, corpo); due(q => E(-.1, q * .14, .29, .11, ali, -q * .12));
  c.strokeStyle = 'rgba(40,30,20,.28)'; c.lineWidth = Math.max(.7, u * .025); due(q => { c.beginPath(); c.moveTo(-.34 * u, q * .13 * u); c.lineTo(.08 * u, q * .16 * u); c.stroke(); });
  if (dorme) { E(.06, .04, .13, .11, testa); E(-.05, .06, .07, .035, becco, .4); }
  else {
    if (testa === '#1f5a3c') E(.33, 0, .1, .12, '#efece2'); // il collare bianco
    E(.36, 0, .13, .12, testa); P(becco, [[.52, -.07], [.72, -.055], [.72, .055], [.52, .07]]);
    E(.46, 0, .145, .125, testa); due(q => E(.52, q * .085, .02, .02, '#15120f'));
  }
  if (n.tame) { c.strokeStyle = '#b33'; c.lineWidth = Math.max(1.2, u * .05); c.beginPath(); c.moveTo(.27 * u, -.12 * u); c.lineTo(.27 * u, .12 * u); c.stroke(); } // un nastro rosso: è tua
  c.restore();
}
