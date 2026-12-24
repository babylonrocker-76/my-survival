// Le stalle viste da fuori: si devono riconoscere a colpo d'occhio fra case, cascine e capannoni.
// Assito rosso con le croci bianche, mezze porte dei box da cui i cavalli vivi sporgono la testa, insegna e
// testa di cavallo dipinta sul tetto (sopra la neve), paglia sparsa davanti all'ingresso.
import { hash } from './world.js';
import { plate, shade } from './buildings.js';
import { DCOAT } from './npc.js';

const ROSSO = '#a32a20', BIANCO = '#f1e9d8', BOX = 1.7, FONDO = .85; // larghezza di un box e sporgenza dell'assito, in metri
const manto = coat => DCOAT.cavallo[Math.floor(coat * DCOAT.cavallo.length)];

// p: { x, y (centro della soglia, in metri), a (verso l'esterno), w (larghezza della porta), lo, hi (la facciata, a sinistra e a destra della soglia) }
// i box ai due lati della porta: almeno uno, anche se la facciata è corta
export function boxStalla(p) {
  const m = p.w / 2 + .95, out = [];
  for (let k = 0; k < 3; k++) for (const v of [1, -1]) if ((v > 0 ? p.hi : -p.lo) >= m + BOX * (k + 1)) out.push(v * (m + BOX * (k + .5)));
  if (!out.length) out.push((p.hi >= -p.lo ? 1 : -1) * (m + BOX / 2));
  return out;
}

// per terra, sotto i passanti: terra battuta, paglia, il mucchio di letame
export function drawAia(c, b, p, ox, oy, s) {
  c.save(); c.translate(p.x * s - ox, p.y * s - oy); c.rotate(p.a - Math.PI / 2);
  for (let i = 0; i < 9; i++) { const r = hash(b.x0, b.y0, 300 + i), q = hash(b.y0, b.x0, 320 + i); c.fillStyle = 'rgba(94,70,44,.3)'; c.beginPath(); c.ellipse((r - .5) * 6 * s, (.8 + q * 2.2) * s, (1 + q) * s, (.5 + r * .5) * s, 0, 0, 7); c.fill(); }
  for (let i = 0; i < 110; i++) { const r = hash(b.x0 + i, b.y0, 340), q = hash(b.x0, b.y0 + i, 341), a = hash(i, b.x0, 342) * 3.14, d = q * q * 3.6 + .3, x = (r - .5) * 8 * s, y = d * s;
    c.strokeStyle = i % 3 ? 'rgba(226,190,96,.9)' : 'rgba(172,134,58,.9)'; c.lineWidth = Math.max(1, s * .05); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * s * .35, y + Math.sin(a) * s * .35); c.stroke(); }
  c.lineWidth = 1; c.restore();
}

function testa(c, x, y, s, coat, id, t) { // un cavallo che si affaccia: collo, criniera, muso verso l'esterno
  const [col, dark] = manto(coat), o = Math.sin(t / 900 + id * 2.1), u = s * 1.15;
  c.save(); c.translate(x, y); c.rotate(o * .16); c.translate(0, Math.sin(t / 1300 + id) * u * .05);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(u * .1, u * .62, u * .2, u * .42, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(20,12,8,.7)'; c.lineWidth = Math.max(1, s * .05);
  c.fillStyle = col; c.beginPath(); c.moveTo(-u * .25, -u * .3); c.lineTo(u * .25, -u * .3); c.lineTo(u * .18, u * .36); c.lineTo(-u * .18, u * .36); c.closePath(); c.fill(); c.stroke();
  for (const v of [-1, 1]) { c.fillStyle = col; c.beginPath(); c.moveTo(v * u * .08, u * .3); c.lineTo(v * u * .28, u * .14); c.lineTo(v * u * .21, u * .42); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = col; c.beginPath(); c.moveTo(-u * .19, u * .36); c.quadraticCurveTo(-u * .17, u * .7, -u * .12, u * .92); c.quadraticCurveTo(0, u * 1.06, u * .12, u * .92); c.quadraticCurveTo(u * .17, u * .7, u * .19, u * .36); c.quadraticCurveTo(0, u * .2, -u * .19, u * .36); c.fill(); c.stroke();
  c.fillStyle = shade(dark, -.2); c.beginPath(); c.ellipse(0, u * .91, u * .11, u * .08, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,250,240,.9)'; c.beginPath(); c.ellipse(0, u * .6, u * .035, u * .16, 0, 0, 7); c.fill(); // la lista bianca sul muso
  c.fillStyle = '#120c08'; for (const v of [-1, 1]) { c.beginPath(); c.arc(v * u * .145, u * .5, u * .035, 0, 7); c.fill(); }
  c.fillStyle = shade(dark, -.35); c.beginPath(); c.ellipse(0, u * .06, u * .075, u * .36, 0, 0, 7); c.fill();
  c.lineWidth = 1; c.restore();
}

// il medaglione sul tetto: la sagoma di una testa di cavallo di profilo, sempre dritta sullo schermo
function medaglione(c, x, y, r) {
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(r * .1, r * .14, r, 0, 7); c.fill();
  c.fillStyle = ROSSO; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.fillStyle = BIANCO; c.beginPath(); c.arc(0, 0, r * .86, 0, 7); c.fill();
  c.fillStyle = '#3a2016'; c.scale(r, r); c.beginPath(); c.moveTo(-.42, .68); c.quadraticCurveTo(-.5, .1, -.2, -.28); c.lineTo(-.14, -.66); c.lineTo(.06, -.4); c.quadraticCurveTo(.3, -.28, .42, -.02); c.lineTo(.62, .22); c.quadraticCurveTo(.62, .4, .44, .4); c.quadraticCurveTo(.26, .28, .1, .24); c.quadraticCurveTo(.06, .44, .28, .7); c.quadraticCurveTo(-.06, .86, -.42, .68); c.closePath(); c.fill();
  c.fillStyle = BIANCO; c.beginPath(); c.arc(.12, -.12, .055, 0, 7); c.fill();
  c.restore();
}

// info: { nome (dell'insegna), teste: [manto, ...] dei cavalli vivi }
export function drawStalla(c, b, p, info, ox, oy, s, t) {
  const L = boxStalla(p), up = Math.min(b.x1 - b.x0, b.y1 - b.y0) + 1;
  c.save(); c.translate(p.x * s - ox, p.y * s - oy); c.rotate(p.a - Math.PI / 2); // y positivo: verso l'esterno
  L.forEach((q, i) => {
    const x0 = (q - BOX / 2) * s, w = BOX * s, h = FONDO * s;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0 + s * .15, -s * .1, w, h + s * .28);
    c.fillStyle = ROSSO; c.fillRect(x0, -s * .35, w, h + s * .35);
    c.fillStyle = 'rgba(0,0,0,.2)'; for (let k = .2; k < BOX; k += .2) c.fillRect(x0 + k * s, -s * .35, 1, h + s * .35); // le assi
    c.fillStyle = '#1c130d'; c.fillRect(x0 + s * .28, -s * .22, w - s * .56, s * .55); // il buio del box
    c.strokeStyle = BIANCO; c.lineWidth = Math.max(1.5, s * .1); c.strokeRect(x0 + s * .06, -s * .3, w - s * .12, h + s * .24);
    c.strokeRect(x0 + s * .28, s * .33, w - s * .56, s * .4); c.beginPath(); c.moveTo(x0 + s * .28, s * .33); c.lineTo(x0 + w - s * .28, s * .73); c.moveTo(x0 + w - s * .28, s * .33); c.lineTo(x0 + s * .28, s * .73); c.stroke(); // la mezza porta con la croce
    if (info.teste[i] != null) testa(c, q * s, s * .2, s, info.teste[i], i, t);
    else { c.fillStyle = '#d9b553'; for (let k = 0; k < 6; k++) c.fillRect(x0 + s * (.36 + k * .16), s * (.2 + hash(k, i, 9) * .1), s * .1, s * .14); } // un ciuffo di fieno sulla mangiatoia
  });
  c.lineWidth = 1; c.restore();
  // sul tetto, dietro la porta: il medaglione e l'insegna
  const nx = -Math.cos(p.a), ny = -Math.sin(p.a), at = d => [(p.x + nx * d) * s - ox, (p.y + ny * d) * s - oy];
  const r = Math.max(.9, Math.min(1.7, up * .16)), [mx, my] = at(1.9 + r); medaglione(c, mx, my, r * s);
  const hz = Math.abs(Math.sin(p.a)) > .5, [ix, iy] = at(1.25); plate(c, ix, iy, 6 * s, s * 1.35, [info.nome, ROSSO, BIANCO, BIANCO], !hz);
}

// un nitrito appena sentito: cerchi che si allargano dalla porta della stalla. k: 0 (adesso) .. 1 (finito); x, y, s in pixel
export function drawNitrito(c, x, y, s, k) {
  c.save(); c.lineWidth = Math.max(2, s * .12);
  for (let i = 0; i < 3; i++) { const q = (k * 2.4 + i / 3) % 1; c.strokeStyle = `rgba(240,214,138,${(1 - q) * Math.min(1, (1 - k) * 3)})`; c.beginPath(); c.arc(x, y, s * (.6 + q * 4), 0, 7); c.stroke(); }
  c.restore();
}
