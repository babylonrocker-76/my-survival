// La neve ferma in montagna: sui rami, sulle chiome, sui cespugli e a chiazze per terra.
// Le forme si disegnano una volta sola e poi si timbrano: nel bosco gli alberi in vista sono centinaia.
import { hash } from './world.js';

const OMBRA = 'rgba(150,170,190,.9)', NEVE = '#e4eaef', LUCE = '#f7fafb', N = 8, R = 60, C = R * 1.25; // R: raggio dell'albero nel timbro; C: il suo centro
export const innevato = lot => !!lot.snowy && lot.elev > 900; // qui gli alberi sono carichi di neve

// una chiazza dal bordo irregolare, mai tonda
function chiazza(c, x, y, rx, ry, rot, q) {
  const n = 11, p = [], co = Math.cos(rot), si = Math.sin(rot);
  for (let k = 0; k < n; k++) { const a = (k + (hash(k, q, 1401) - .5) * .5) / n * 6.283, d = .62 + hash(q, k, 1402) * .5, u = Math.cos(a) * rx * d, v = Math.sin(a) * ry * d; p.push([x + u * co - v * si, y + u * si + v * co]); }
  const m = k => [(p[k % n][0] + p[(k + 1) % n][0]) / 2, (p[k % n][1] + p[(k + 1) % n][1]) / 2];
  c.beginPath(); c.moveTo(...m(0)); for (let k = 1; k <= n; k++) c.quadraticCurveTo(...p[k % n], ...m(k)); c.closePath(); c.fill();
}
// un mucchietto: l'ombra azzurra sotto, a sud-est, la neve, il lato in luce
function mucchio(c, x, y, rx, ry, rot, q) {
  c.fillStyle = OMBRA; chiazza(c, x + R * .035, y + R * .045, rx, ry, rot, q);
  c.fillStyle = NEVE; chiazza(c, x, y, rx, ry, rot, q);
  c.fillStyle = LUCE; chiazza(c, x - rx * .1 - R * .01, y - ry * .1 - R * .015, rx * .6, ry * .55, rot, q + 1);
}
const timbri = {};
const timbro = (tipo, v, lato, fn) => (timbri[tipo] ||= [])[v] ||= (() => { const k = document.createElement('canvas'); k.width = k.height = lato; fn(k.getContext('2d'), v); return k; })();

// un palco di rami visto dall'alto: la stella verde e la neve distesa lungo ogni ramo, con le punte che restano fuori
function palco(c, x, y, col, r, dentro, giro, q) {
  const n = 9; c.fillStyle = col; c.beginPath();
  for (let k = 0; k < n * 2; k++) { const a = k / (n * 2) * 6.283 + giro, d = k & 1 ? dentro : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  c.closePath(); c.fill();
  for (let k = 0; k < n; k++) {
    const a = k / n * 6.283 + giro, h = hash(k, q, 1403); if (h < .1) continue; // un ramo ogni tanto si è scrollato
    const d = r * (.56 + h * .1), l = r * (.2 + h * .12); mucchio(c, x + Math.cos(a) * d, y + Math.sin(a) * d, l, r * (.1 + hash(q, k, 1404) * .06), a + (h - .5) * .3, q * 40 + k);
  }
}
function abete(c, v) {
  palco(c, C, C, '#243a26', R, R * .55, 0, v * 3 + 1);
  palco(c, C - R * .1, C - R * .1, '#2f4b30', R * .65, R * .32, .3, v * 3 + 2);
  mucchio(c, C - R * .12, C - R * .12, R * .17, R * .13, v, v * 40 + 30);
}
// neve posata su una chioma tonda: tanti ciuffi che si fondono in chiazze frastagliate, con il verde che spunta in mezzo
function chioma(c, v) {
  const n = 260, p = [];
  for (let k = 0; k < n; k++) { const a = k * 2.4, d = R * .95 * Math.sqrt((k + .5) / n), x = Math.cos(a) * d, y = Math.sin(a) * d, m = onde(x / R * 3.4 + v * 9.3 + 20, y / R * 3.4 + 20) * .7 + onde(x / R * 8 + v * 5 + 60, y / R * 8 + 60) * .3;
    if (m - (x + y) / R * .1 > .47) p.push([C + x, C + y, R * (.045 + hash(k, v, 1405) * .06), k, m]); } // un po' di più verso nord-ovest
  for (const [col, d, min] of [[OMBRA, .03, 0], [NEVE, 0, 0], [LUCE, -.012, .56]]) { c.fillStyle = col; for (const [x, y, r, k, m] of p) if (m > min) chiazza(c, x + R * d, y + R * d * 1.2, r * 1.35, r, k, k + v); }
}
const scelta = (tx, ty) => hash(tx, ty, 1406) * N | 0;
const posa = (c, img, x, y, r) => { const l = r * 2 * C / R; c.drawImage(img, x - l / 2, y - l / 2, l, l); };
export const drawAbeteInnevato = (c, x, y, r, tx, ty) => posa(c, timbro('abete', scelta(tx, ty), C * 2, abete), x, y, r);
export const drawNeveChioma = (c, x, y, r, tx, ty) => posa(c, timbro('chioma', scelta(tx, ty), C * 2, chioma), x, y, r);

// per terra: chiazze sfrangiate, sempre più unite salendo di quota
function terra(c, v) {
  c.fillStyle = 'rgba(222,229,235,.2)'; for (let k = 0; k < 9; k++) chiazza(c, 48, 48, 46 * (1 - k * .07), 40 * (1 - k * .07), v * 1.7, v + 900);
}
const liscio = t => t * t * (3 - 2 * t);
function onde(x, y) { const i = Math.floor(x), j = Math.floor(y), u = liscio(x - i), v = liscio(y - j), h = (a, b) => hash(a, b, 1407); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; }
export function drawNeveTerra(c, px, py, s, tx, ty, quota, piena) { // piena: casella già tutta di neve, qui serve solo a sfrangiarne il bordo
  let l = s * 2.5;
  if (piena) { if (tx + ty & 1) return; } // le chiazze si sovrappongono: ne basta una casella sì e una no
  else {
    const n = onde(tx / 5, ty / 5) * .75 + onde(tx / 2 + 40, ty / 2) * .25, soglia = .56 - Math.min(1, (quota - 900) / 700) * .22;
    if (n < soglia) return;
    l = s * (1.5 + Math.min(1, (n - soglia) * 6) * .9);
  }
  const h = hash(tx, ty, 1408);
  c.drawImage(timbro('terra', h * N | 0, 96, terra), px + s * (.5 + (h - .5) * .5) - l / 2, py + s * (.5 + (hash(ty, tx, 1409) - .5) * .5) - l / 2, l, l);
}
