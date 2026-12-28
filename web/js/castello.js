// Il castello dell'isola di Pescarenico e le altre costruzioni speciali: l'osservatorio, il mulino, il labirinto, il tempietto.
// Qui ci sono i posti, le piante, gli oggetti che si trovano dentro e il disegno; la logica sta in game.js («il castello»).
// Il gioco: tre sigilli, uno nel labirinto, uno nell'osservatorio e uno nel mulino, aprono la stanza del tesoro nei sotterranei.
// Misure in caselle dal centro dell'isola, come in isola.js.
import { hash } from './world.js';

// ---------- dove stanno ----------
// Il castello è girato come la riva: a lungo la facciata (verso sud-est), t in profondità, dalla porta verso il fiume. Dietro, le mura scendono nell'acqua.
const U = [.604, .797], A0 = [6.5, -5.2], LA = 14.5, LT = 17.5, TR = 2.6, TC = 1.6, ANG = Math.atan2(U[1], U[0]);
const loc = (a, t) => [A0[0] + U[0] * a - U[1] * t, A0[1] + U[1] * a + U[0] * t];
const TORRI = [[TC, TC], [LA - TC, TC], [LA - TC, LT - TC], [TC, LT - TC]];
const K0 = Math.acos(TC / TR); // dove la torre tonda incontra il muro
export const CASTELLO = TORRI.flatMap(([a, t], i) => { const m = Math.PI * (1.25 + i * .5), h = Math.PI * .75 - (Math.PI / 2 - K0); return [0, 1, 2, 3, 4, 5].map(k => { const g = m - h + 2 * h * k / 5; return loc(a + Math.cos(g) * TR, t + Math.sin(g) * TR); }); });
const OSS = [-33, -38], OR = 4.3;
export const OSSERVATORIO = [0, 1, 2, 3, 4, 5, 6, 7].map(k => [OSS[0] + Math.cos((k + .5) * Math.PI / 4) * OR, OSS[1] + Math.sin((k + .5) * Math.PI / 4) * OR]);
export const MULINO = [[16.4, -14], [22.4, -14], [22.4, -7.5], [16.4, -7.5]];
export const TEMPIETTO = { x: -11, y: -15.5, r: 3 };
// il terrazzo al primo piano, sopra il mastio: [a, t] dei due angoli. SCALA_ALTA: la casella da cui esce la scala (lì non si cammina)
const TER = [2.9, 10.4, 11.6, 16], [HX, HY] = loc(7.25, 11.1);
export const SCALA_ALTA = [Math.floor(HX), Math.floor(HY)], SUL_TERRAZZO = loc(7.25, 13);
export function sulTerrazzo(x, y, m = 0) { const p = x - A0[0], q = y - A0[1], a = p * U[0] + q * U[1], t = -p * U[1] + q * U[0]; return a > TER[0] - m && a < TER[2] + m && t > TER[1] - m && t < TER[3] + m && !(m <= 0 && Math.abs(a - 7.25) < 1 && t < 11.9); }
// il molo di pietra: due capi e la larghezza. È già lì, e un barcone ci si accosta
// (sulla riva di ponente, dove l'Adda è larga e profonda: a levante il canale è stretto e una barca di venti metri ci si gira a fatica)
export const MOLO = [[-9.4, -9.6], [-23.5, 1.1]], MOLO_L = 3;
// il bosco fitto, alle due estremità
export const BOSCO = (x, y) => x < -27.6 && y < -20 || x < -14 && y > -28 && y < -10 && !(x > -18 && y < -20) || y > 17 || y < -27.6 || x > 15.5 && y < -23;
export const SIEPI = { x: 2, y: -33, w: 13, h: 9, statua: [8, -29], m: `
#############
#.....#.....#
#.#####.###.#
#.#.#...#.#.#
..#.#...#...#
#.#.#####.###
#...#.....#.#
#.#...###...#
#############`.trim().split('\n') };
export const EDIFICI = [['castello', CASTELLO, 258], ['osservatorio', OSSERVATORIO, 52], ['mulino', MULINO, 39]];
export const SPECIALI = new Set(EDIFICI.map(e => e[0]));
export const PORTONE = loc(LA / 2, -.3); // in mezzo alla facciata, sotto la torre d'ingresso
export const PORTE = { castello: [U[1], -U[0]], osservatorio: [.1, 1], mulino: [-1, 0] };
export const SENTIERI = [[loc(LA / 2, -.5), [15.5, -1.5]], [[-7.2, -17.8], [-7.2, -12], MOLO[0]], [[-3.5, -28.5], [2, -28.5]], [[-3.5, -28.2], [-28, -28], [-32.5, -33.2]], [[12.5, -9.5], [16, -10.5]], [[5, -19], [-8.5, -17.6]]];
const pip = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const seg = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const vicino = (r, x, y, m) => pip(r, x, y) || r.some((p, i) => seg(x, y, p, r[(i + 1) % r.length]) < m);
export const sulSentiero = (x, y, m = 1) => SENTIERI.some(v => v.some((p, i) => i && seg(x, y, v[i - 1], p) < m));
// una casella presa da una costruzione, con un margine: qui non restano né alberi né roba lasciata a terra
export const occupato = (x, y, m = 0) => EDIFICI.some(e => vicino(e[1], x, y, m)) || x > SIEPI.x - m && x < SIEPI.x + SIEPI.w + m && y > SIEPI.y - m && y < SIEPI.y + SIEPI.h + m || Math.hypot(x - TEMPIETTO.x, y - TEMPIETTO.y) < TEMPIETTO.r + m;
export const dentroMura = (x, y, m = 0) => EDIFICI.some(e => vicino(e[1], x, y, m));
export function siepe(x, y) { // x, y caselle intere: '#' siepe, '*' la statua, '.' passaggio, null fuori dal labirinto
  const i = x - SIEPI.x, j = y - SIEPI.y; if (i < 0 || j < 0 || i >= SIEPI.w || j >= SIEPI.h) return null; return x === SIEPI.statua[0] && y === SIEPI.statua[1] ? '*' : SIEPI.m[j][i]; }

// ---------- le piante ----------
// Segni in più rispetto a piante.js: s dice che struttura fissa è (indici in local.js)
const S = { '!': 'armatura', '$': 'monete', '%': 'botte', '&': 'alambicco', '(': 'scala_giu', ')': 'scala_su', '=': 'scala_torre', '?': 'statua', '^': 'braciere', '@': 'pozzo', ':': 'stendardo', ';': 'vasca', ',': 'sarcofago', '>': 'organo', '/': 'portale',
  '|': 'colonna', '[': 'forziere', '{': 'trono', '<': 'telescopio', '}': 'macina', q: 'scala_terrazzo', e: 'camino', i: 'stufa', z: 'banco', M: 'cassa' };
export const BUIO = '~'; // roccia piena fra il castello e i sotterranei
const R = { 1: 'trono', 2: 'cappella', 3: 'biblioteca', 4: 'cucina', 5: 'cantina', 6: 'cortile', 7: 'salone', 8: 'camera', 9: 'bagno', I: 'armeria', O: 'laboratorio', U: 'torre', V: 'galleria', 0: 'sotterraneo', '-': 'cripta', '"': 'tesoro' };
export const PIANTE_ISOLA = {
  castello: [{ fisso: 1, s: S, r: R, m: `
###W#W#####W#W#####W#######W#####W#W#####W#W###
#Z.....=#>>>.a.y#:..:.^{^.:..:#jjjjjjj#jj....=#
#.......#.......#.............#....jj.#.......#
W.......#^.....^#.....1.......#...3...#.......W
#[..U...+...2...#|...........|#jj.....+...U..!#
W.......#pp...pp#e..........?.#...s...#.......W
#.......#.......#.............#...t...#.......#
#K.....K#pp...pp#|...........|#jj...jj#[....R.#
#########.......#.............#.......#########
#ecc.lDD#pp...pp#.............#R.....y#!.T.T.!#
#.......####+####!...........!####+####.......#
W.......#q......_............._V.....q#.......W
#4.ttt..#!.....V######___######.......+...z..S#
#i.ggg..####+####yf.........fy####+####......S#
W......F#e.....y#.............#AA..LL[#!.I....W
#.......+..sts..#.yy.......y..#....LL.#.......#
#SS....y#..sts..#..6..........#.......#[.....S#
####+####7.sts..#.............#e......####+####
#%%%.%%%#..sts..+.............+..8...d#&&..PPP#
#.......#:.sts..#...?..@..?...#......d#.......#
W%.....S#.......#.............#.......#.......W
#%.....S#D.....D#.............#C.....R#e....gt#
#S..5...#########.pp......pp..####+####..O...t#
W.......#jj...yy#.............#BB...l;#.......W
#......K#.......+.............#......;#.......#
#(.....K#...7...#y...........y#..9....#S.....j#
####+####.......######___######.......####+####
#KK...=.#dd...>>#!...........!#w.....y#[.....=#
#.......####+####.............####+####.......#
W.......#YY....!#:...........:#AAA..AA#.......W
#[..U...#.......#V...........:#.......#...U...#
W.......+.....I.+.............+...8...+.......W
#.......#.......#.............#.......#.......#
#M.....M#LL.ttgA#^...........^#MM..CC!#LL...tg#
###W#W#####W#W####W###EEE###W####W#W#####W#W###
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
###############################################
#########K..h#h...#[..h#|,.^^.,|#%%%%%#########
#########....#...?#....#........#.....#########
#########....#....#....#...-....#.....#########
#########....#....#....#|......|#S....#########
##########+####+####+######__######+###########
#########)......^......0.......^......#########
#########............................!#########
#########################/#####################
#################|$[$.[$|$[.$[$|[$#############
#################........"........#############
#################...[....?....[...#############
#################$|$.!.....!.$|$.!#############
###############################################` }],
  osservatorio: [{ fisso: 1, s: S, r: { 1: 'biblioteca' }, m: `
###WWWWW###
##.......##
#..jj.jj..#
W.........W
W...|.|...W
W....<....W
W...|.|...W
W.R.....t.W
#..[..1.sy#
##.......##
####EEE####` }],
  mulino: [{ fisso: 1, s: S, r: { 1: 'magazzino', 2: 'cantina' }, m: `
##W####W###
#KK..#SS..#
#K.2.#..SK#
#....#....#
#%...+..}.W
##_###....#
W...1.....W
#[..t..K..#
####E######` }],
};
export const righeDi = k => PIANTE_ISOLA[k][0].m.trim().split('\n');
export const trova = (k, c) => { const out = []; righeDi(k).forEach((r, y) => [...r].forEach((q, x) => { if (q === c) out.push([x, y]); })); return out; };

export const TESORO = { porta: trova('castello', '/')[0], r: [16, 54, 34, 58] }; // finché il portale è chiuso quella stanza non si vede

// ---------- cosa c'è nei forzieri ----------
// nell'ordine in cui stanno nella pianta, dall'alto in basso
export const FORZIERI = {
  castello: [{ corno: 1, corda: 2 }, { astrolabio: 1, carta_topografica: 1 }, { mantello_lupo: 1, oro: 3 }, { cotta_maglia: 1, elmo_cavaliere: 1 }, { balestra: 1, dardi: 14 }, { lanterna_castello: 1, coperta: 2 }, { oro: 2, vino: 1 },
    { spada_castellano: 1, oro: 6 }, { corona: 1 }, { elisir: 3 }, { erbario: 1, oro: 4 }, { calice: 1, oro: 10 }, { oro: 12 }, { oro: 9, calice: 1 }],
  osservatorio: [{ sigillo_luna: 1, binocolo: 1, batteria: 2 }], mulino: [{ sigillo_acqua: 1, farina: 5, corda: 1 }],
};
export const SIGILLI = { sigillo_sole: 'nel cuore del labirinto di siepi, ai piedi della statua', sigillo_luna: 'nell\'osservatorio, dove si guardano le stelle', sigillo_acqua: 'nel mulino, sulla riva di levante' };

// ---------- fuori: le costruzioni viste dall'alto ----------
const luce = (c, x, y, r, a, b) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
function torre(c, x, y, r, s, neve) { // tonda: merli, e un tetto a cono d'ardesia
  c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.arc(x + s * .5, y + s * .3, r * 1.02, 0, 7); c.fill();
  c.fillStyle = '#8f8b83'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#4c4943'; c.lineWidth = Math.max(1, s * .06); c.stroke();
  for (let k = 0; k < 14; k++) { c.save(); c.translate(x, y); c.rotate(k * 6.283 / 14); c.fillStyle = k & 1 ? '#b5b0a6' : '#a7a298'; c.fillRect(r - s * .42, -s * .22, s * .42, s * .44); c.restore(); }
  const q = r * .76; for (let k = 0; k < 16; k++) { const a = k * 6.283 / 16, l = Math.cos(a + .2 + 2.2); c.fillStyle = `hsl(212,14%,${31 + l * 11 + (k & 1) * 2}%)`; c.beginPath(); c.moveTo(x, y); c.arc(x, y, q, a, a + 6.283 / 16 + .02); c.fill(); }
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = Math.max(.7, s * .03); for (const k of [.35, .62, .85]) { c.beginPath(); c.arc(x, y, q * k, 0, 7); c.stroke(); }
  if (neve) { c.fillStyle = 'rgba(238,243,248,.72)'; c.beginPath(); c.arc(x - s * .1, y - s * .15, q * .8, 0, 7); c.fill(); }
  c.fillStyle = '#d9b15a'; c.beginPath(); c.arc(x, y, s * .14, 0, 7); c.fill();
}
function falda(c, x, y, w, h, s, neve, tinta = 212) { // tetto d'ardesia a due falde, col colmo lungo il lato lungo
  const o = w > h; c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(x + s * .3, y + s * .3, w, h);
  for (const k of [0, 1]) { c.fillStyle = `hsl(${tinta},13%,${k ? 27 : 37}%)`; o ? c.fillRect(x, y + h / 2 * k, w, h / 2) : c.fillRect(x + w / 2 * k, y, w / 2, h); }
  c.fillStyle = 'rgba(0,0,0,.14)'; for (let k = s * .3; k < (o ? h : w); k += s * .42) o ? c.fillRect(x, y + k, w, Math.max(1, s * .05)) : c.fillRect(x + k, y, Math.max(1, s * .05), h);
  if (neve) { c.fillStyle = 'rgba(238,243,248,.7)'; o ? c.fillRect(x, y, w, h * .46) : c.fillRect(x, y, w * .46, h); }
  c.fillStyle = '#6d6f73'; o ? c.fillRect(x, y + h / 2 - s * .07, w, s * .14) : c.fillRect(x + w / 2 - s * .07, y, s * .14, h); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = Math.max(1, s * .05); c.strokeRect(x, y, w, h);
}
function merli(c, x0, y0, x1, y1, s) { // un tratto di mura col camminamento
  const o = y0 === y1, l = o ? x1 - x0 : y1 - y0, W = s * 1.35; c.fillStyle = '#9a958b'; o ? c.fillRect(x0, y0 - W / 2, l, W) : c.fillRect(x0 - W / 2, y0, W, l);
  c.fillStyle = '#7f7b73'; o ? c.fillRect(x0, y0 - W * .22, l, W * .44) : c.fillRect(x0 - W * .22, y0, W * .44, l);
  for (let k = 0; k < l; k += s * .85) for (const q of [-1, 1]) { const m = W / 2 * q - (q > 0 ? s * .32 : 0); c.fillStyle = 'rgba(0,0,0,.25)'; o ? c.fillRect(x0 + k + s * .07, y0 + m + s * .07, s * .46, s * .32) : c.fillRect(x0 + m + s * .07, y0 + k + s * .07, s * .32, s * .46); c.fillStyle = '#bcb7ac'; o ? c.fillRect(x0 + k, y0 + m, s * .46, s * .32) : c.fillRect(x0 + m, y0 + k, s * .32, s * .46); }
}
function terrazzo(c, s, neve) { // il primo piano del mastio: lastre di pietra, balaustra, la scala, un tavolo per chi fa la guardia
  const [a0, t0, a1, t1] = TER, R = (f, a, t, w, h) => { c.fillStyle = f; c.fillRect(a * s, t * s, w * s, h * s); }, O = (f, a, t, r) => { c.fillStyle = f; c.beginPath(); c.arc(a * s, t * s, r * s, 0, 7); c.fill(); };
  R('rgba(0,0,0,.35)', a0 - .1, t0, a1 - a0 + .7, t1 - t0 + .6); R('#8d887e', a0 - .4, t0 - .4, a1 - a0 + .8, t1 - t0 + .8);
  for (let t = t0, j = 0; t < t1 - .01; t += .7, j++) for (let a = a0, i = 0; a < a1 - .01; a += .725, i++) R(['#c4bba8', '#b9b09d', '#cdc5b3', '#beb5a2'][hash(i, j, 1406) * 4 | 0], a + .03, t + .03, .665, .64);
  if (neve) { c.fillStyle = 'rgba(238,243,248,.55)'; for (let k = 0; k < 26; k++) { c.beginPath(); c.ellipse((a0 + .5 + hash(k, 3, 1407) * (a1 - a0 - 1)) * s, (t0 + .4 + hash(k, 4, 1407) * (t1 - t0 - .8)) * s, s * (.5 + hash(k, 5, 1407) * .5), s * .4, k, 0, 7); c.fill(); } }
  for (const [x, y, w, h] of [[a0 - .4, t0 - .4, a1 - a0 + .8, .34], [a0 - .4, t1 + .06, a1 - a0 + .8, .34], [a0 - .4, t0 - .4, .34, t1 - t0 + .8], [a1 + .06, t0 - .4, .34, t1 - t0 + .8]]) { R('#a49e92', x, y, w, h); const o = w > h; for (let k = .12; k < (o ? w : h) - .1; k += .34) O('#e2ddd1', o ? x + k : x + .17, o ? y + .17 : y + k, .11); }
  R('rgba(0,0,0,.3)', 6.5, t0 + .1, 1.9, 1.5); R('#7f7a70', 6.35, t0 - .1, 1.8, 1.5); R('#23201d', 6.55, t0 + .1, 1.4, 1.2); for (let k = 0; k < 4; k++) R(`hsl(38,8%,${22 + k * 11}%)`, 6.55, t0 + .1 + k * .3, 1.4, .24); // la scala
  for (const [a, t] of [[a0 + .55, t0 + .55], [a1 - .55, t0 + .55], [a0 + .55, t1 - .55], [a1 - .55, t1 - .55]]) { O('rgba(0,0,0,.25)', a + .1, t + .12, .42); O('#8c4f34', a, t, .38); O('#4b7038', a, t, .33); O('#6a9450', a - .08, t - .08, .18); }
  O('rgba(0,0,0,.28)', 4.62, 13.32, .62); O('#5b4029', 4.5, 13.2, .58); O('#7c5a3a', 4.5, 13.2, .5); R('#d9cfae', 4.25, 13, .5, .36); R('#a3282a', 4.45, 13.05, .06, .2); R('#6b4a2c', 4.2, 14, .6, .5); R('#6b4a2c', 3.5, 12.95, .45, .55);
  c.save(); c.translate(10.4 * s, 13.2 * s); c.rotate(.9); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-s * .4, 0, s * 1.6, s * .3); c.fillStyle = '#c9a24a'; c.fillRect(-s * .5, -s * .16, s * 1.7, s * .32); c.fillStyle = '#ecd592'; c.fillRect(-s * .5, -s * .16, s * 1.7, s * .1); c.fillStyle = '#8cc4e0'; c.fillRect(s * 1.14, -s * .14, s * .07, s * .28); c.restore(); // il cannocchiale
}
// il tetto di una di queste costruzioni. cx, cy: il centro dell'isola
// Il castello ha centinaia di pezzi e non cambia: si disegna una volta per misura, poi si copia. Le bandiere no: si muovono
let foto = null;
export function drawSpeciale(c, b, [cx, cy], ox, oy, s, neve) {
  const T = ([x, y]) => [(x + cx) * s - ox, (y + cy) * s - oy], D = c.getTransform?.().a || 1, k = b.kind + s + ',' + D + !!neve;
  if (b.kind !== 'castello') return tetto(c, b, T, s, neve);
  const X = -10, Y = -7.5, W = 28, H = 27, o = T([X, Y]);
  if (foto?.k !== k) { const cv = document.createElement('canvas'), q = Math.min(1, 3000 / (W * s * D)); cv.width = Math.ceil(W * s * D * q); cv.height = Math.ceil(H * s * D * q); const x = cv.getContext('2d'); x.scale(D * q, D * q); tetto(x, b, ([u, v]) => [(u - X) * s, (v - Y) * s], s, neve); foto = { k, cv }; }
  c.drawImage(foto.cv, o[0], o[1], W * s, H * s);
  for (const i of [0, 2, 3]) bandiera(c, ...T(loc(...TORRI[i])), s, i * 2);
}
function bandiera(c, x, y, s, seme) { const w = Math.sin(performance.now() / 420 + seme) * .25; c.save(); c.translate(x, y); c.rotate(-.35); c.fillStyle = '#a3282a'; c.beginPath(); c.moveTo(0, -s * .08); c.quadraticCurveTo(s * .7, -s * (.35 + w), s * 1.5, -s * .1); c.lineTo(s * 1.15, s * .12); c.lineTo(s * 1.5, s * .42); c.quadraticCurveTo(s * .7, s * (.2 - w), 0, s * .4); c.fill(); c.fillStyle = '#e5c158'; c.fillRect(s * .35, -s * .1, s * .3, s * .3); c.restore(); }
function tetto(c, b, T, s, neve) {
  if (b.kind === 'castello') { c.save(); c.translate(...T(A0)); c.rotate(ANG); const M = (...v) => v.map(k => k * s);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(...M(.9, .7, LA, LT)); c.fillStyle = '#6f6c66'; c.fillRect(...M(0, 0, LA, LT));
    c.fillStyle = neve ? '#c9cfd3' : '#8b8069'; c.fillRect(...M(1.3, 1.3, LA - 2.6, LT - 2.6)); // il cortile: acciottolato
    for (let k = 0; k < 150; k++) { c.fillStyle = k & 1 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.12)'; c.beginPath(); c.arc((1.5 + hash(k, 1, 1401) * (LA - 3)) * s, (1.5 + hash(k, 2, 1401) * 8.5) * s, s * .13, 0, 7); c.fill(); }
    c.fillStyle = '#5a7a3c'; for (const [a, t] of [[5, 4], [9.5, 4], [5, 7.6], [9.5, 7.6]]) { c.fillRect(...M(a - .8, t - .8, 1.6, 1.6)); c.fillStyle = '#48662f'; c.beginPath(); c.arc(a * s, t * s, s * .5, 0, 7); c.fill(); c.fillStyle = '#5a7a3c'; }
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(7.4 * s, 6 * s, s * .85, 0, 7); c.fill(); c.fillStyle = '#b3aea3'; c.beginPath(); c.arc(7.25 * s, 5.8 * s, s * .8, 0, 7); c.fill(); c.fillStyle = '#2c5672'; c.beginPath(); c.arc(7.25 * s, 5.8 * s, s * .5, 0, 7); c.fill();
    c.fillStyle = 'rgba(176,214,228,.2)'; c.fillRect(...M(3.2, 2.6, LA - 6.4, 7.6)); c.strokeStyle = 'rgba(40,52,58,.75)'; c.lineWidth = s * .09; for (let k = 0; k <= 6; k++) { c.beginPath(); c.moveTo((3.2 + k * 1.35) * s, 2.6 * s); c.lineTo((3.2 + k * 1.35) * s, 10.2 * s); c.stroke(); } for (let k = 0; k <= 4; k++) { c.beginPath(); c.moveTo(3.2 * s, (2.6 + k * 1.9) * s); c.lineTo((LA - 3.2) * s, (2.6 + k * 1.9) * s); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.13)'; for (const k of [0, 2, 5]) c.fillRect(...M(3.2 + k * 1.35, 2.6, .5, 7.6)); // la vetrata della corte
    falda(c, ...M(.8, 3.6, 2.6, 7), s, neve); falda(c, ...M(LA - 3.4, 3.6, 2.6, 7), s, neve); // le due ali
    terrazzo(c, s, neve);
    merli(c, 0, .65 * s, LA * s, .65 * s, s); merli(c, 0, (LT - .65) * s, LA * s, (LT - .65) * s, s); merli(c, .65 * s, 0, .65 * s, LT * s, s); merli(c, (LA - .65) * s, 0, (LA - .65) * s, LT * s, s);
    c.fillStyle = '#a5a096'; c.fillRect(...M(LA / 2 - 2.1, -.1, 4.2, 2.6)); merli(c, (LA / 2 - 2.1) * s, 2.1 * s, (LA / 2 + 2.1) * s, 2.1 * s, s); c.fillStyle = '#8c2f2a'; for (const q of [-1.7, 1]) { c.fillRect(...M(LA / 2 + q, .1, .7, 1.4)); } c.fillStyle = '#e0bd5c'; for (const q of [-1.5, 1.2]) c.fillRect(...M(LA / 2 + q, .45, .3, .5));
    TORRI.forEach(([a, t]) => torre(c, a * s, t * s, (TR - .02) * s, s, neve)); c.restore(); return; }
  if (b.kind === 'osservatorio') { const [x, y] = T(OSS), r = OR * s; c.fillStyle = '#b9b3a6'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.arc(x + s * .25, y + s * .3, r * .8, 0, 7); c.fill();
    c.fillStyle = luce(c, x, y, r * .8, '#9fd0bd', '#2f6a5c'); c.beginPath(); c.arc(x, y, r * .78, 0, 7); c.fill(); c.strokeStyle = 'rgba(16,52,44,.5)'; c.lineWidth = Math.max(1, s * .05); for (let k = 0; k < 12; k++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(k * .5236) * r * .78, y + Math.sin(k * .5236) * r * .78); c.stroke(); }
    if (neve) { c.fillStyle = 'rgba(238,243,248,.6)'; c.beginPath(); c.arc(x, y, r * .6, 0, 7); c.fill(); }
    c.save(); c.translate(x, y); c.rotate(-.9); c.fillStyle = '#14181c'; c.fillRect(0, -s * .42, r * .76, s * .84); c.fillStyle = '#c9a24a'; c.fillRect(s * .6, -s * .2, r * .72, s * .4); c.fillStyle = '#e9cf8a'; c.fillRect(s * .6, -s * .2, r * .72, s * .1); c.fillStyle = '#7fb8d6'; c.fillRect(r * .72 + s * .55, -s * .22, s * .1, s * .44); c.restore(); return; }
  const [x, y] = T(MULINO[0]), [x1, y1] = T(MULINO[2]); falda(c, x, y, x1 - x, y1 - y, s, neve, 18); c.fillStyle = '#7c776e'; c.fillRect(x + s * .8, y + s * 1, s * 1, s * 1); c.fillStyle = '#1d1a18'; c.fillRect(x + s * 1.05, y + s * 1.25, s * .5, s * .5);
}
// quello che non è un edificio: la ruota del mulino, il tempietto
export function drawRuota(c, X, Y, s) {
  { const t = performance.now() / 1400, x0 = X(22.5), y0 = Y(-12.8), w = s * 3.6, h = s * 1.7; c.fillStyle = '#5a4330'; c.fillRect(x0 - s * .2, y0 + s * 1, w * .6, s * .3); c.fillStyle = 'rgba(8,24,36,.4)'; c.fillRect(x0 + s * .3, y0 + s * .5, w, h); // la ruota, vista di taglio: le pale salgono e scendono
    c.fillStyle = '#6b4c30'; c.fillRect(x0 + s * .2, y0 + s * .2, w, s * .16); c.fillRect(x0 + s * .2, y0 + h, w, s * .16);
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI + t % (Math.PI / 9), p = (1 - Math.cos(a)) / 2, l = Math.sin(a); c.fillStyle = `hsl(28,38%,${20 + l * 22}%)`; c.fillRect(x0 + s * .2 + p * (w - s * .2), y0 + s * .3, s * (.1 + l * .22), h - s * .25); }
    c.fillStyle = 'rgba(235,245,250,.5)'; for (let k = 0; k < 7; k++) { const q = (t * .7 + k / 7) % 1; c.beginPath(); c.arc(x0 + w + s * .2 + Math.sin(k * 9) * s * .25, y0 + s * .2 + q * s * 3, s * .13 * (1 - q * .6), 0, 7); c.fill(); } }
}
export function drawPavimento(c, X, Y, s) { // il pavimento del tempietto e le bitte del molo: sotto chi ci cammina
  { const [[x0, y0], [x1, y1]] = MOLO, l = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / l, v = (y1 - y0) / l; // giunti fra le lastre, bitte di ferro, un anello di pietra in fondo
    c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = Math.max(1, s * .05); for (let k = 1.2; k < l; k += 1.4) { c.beginPath(); c.moveTo(X(x0 + u * k - v * 1.4), Y(y0 + v * k + u * 1.4)); c.lineTo(X(x0 + u * k + v * 1.4), Y(y0 + v * k - u * 1.4)); c.stroke(); }
    for (let k = 3; k < l; k += 3.4) for (const q of [-1.2, 1.2]) { const x = X(x0 + u * k - v * q), y = Y(y0 + v * k + u * q); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x + s * .06, y + s * .08, s * .21, 0, 7); c.fill(); c.fillStyle = '#26282a'; c.beginPath(); c.arc(x, y, s * .2, 0, 7); c.fill(); c.fillStyle = '#4a4e51'; c.beginPath(); c.arc(x - s * .04, y - s * .05, s * .11, 0, 7); c.fill(); } }
  { const { x, y, r } = TEMPIETTO, u = X(x), v = Y(y), R1 = r * s; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(u + s * .2, v + s * .25, R1, 0, 7); c.fill(); for (const [k, q] of [[1, '#c9c4b8'], [.9, '#dcd7cb'], [.8, '#ece8de']]) { c.fillStyle = q; c.beginPath(); c.arc(u, v, R1 * k, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(140,60,50,.55)'; c.lineWidth = s * .12; c.beginPath(); c.arc(u, v, R1 * .42, 0, 7); c.stroke(); for (let k = 0; k < 8; k++) { c.fillStyle = k & 1 ? 'rgba(140,60,50,.4)' : 'rgba(60,80,110,.4)'; c.beginPath(); c.moveTo(u, v); c.arc(u, v, R1 * .36, k * .785, k * .785 + .4); c.fill(); } }
}
export function drawColonne(c, X, Y, s, io) {
  { const { x, y, r } = TEMPIETTO, u = X(x), v = Y(y), R1 = r * s;
    const a0 = io(x, y, r) ? .25 : 1; c.save(); c.globalAlpha = a0; if (a0 === 1) { c.strokeStyle = '#d8d3c6'; c.lineWidth = s * .5; c.beginPath(); c.arc(u, v, R1 * .84, 0, 7); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = Math.max(1, s * .05); c.beginPath(); c.arc(u, v, R1 * .75, 0, 7); c.stroke(); } c.restore();
    for (let k = 0; k < 8; k++) { const a = k * .785 + .39, p = u + Math.cos(a) * R1 * .84, q = v + Math.sin(a) * R1 * .84; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(p + s * .1, q + s * .12, s * .33, 0, 7); c.fill(); c.fillStyle = luce(c, p, q, s * .33, '#ffffff', '#aba595'); c.beginPath(); c.arc(p, q, s * .32, 0, 7); c.fill(); }
    }
}
export function drawSiepe(c, px, py, s, tx, ty, h) { // una siepe potata del labirinto. h(dx, dy): di lì continua?
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px + s * .14, py + s * .2, s, s); c.fillStyle = '#2f4f26'; c.fillRect(px - .5, py - .5, s + 1, s + 1);
  for (let k = 0; k < 9; k++) { c.fillStyle = ['#3b6330', '#47753a', '#34582b'][k % 3]; c.beginPath(); c.arc(px + s * (.12 + hash(tx, ty, k) * .76), py + s * (.12 + hash(ty, tx, k) * .76), s * (.13 + hash(k, tx, 3) * .08), 0, 7); c.fill(); }
  c.fillStyle = 'rgba(190,220,140,.25)'; if (!h(0, -1)) c.fillRect(px, py, s, s * .1); if (!h(-1, 0)) c.fillRect(px, py, s * .1, s); c.fillStyle = 'rgba(0,0,0,.35)'; if (!h(0, 1)) c.fillRect(px, py + s * .88, s, s * .12); if (!h(1, 0)) c.fillRect(px + s * .88, py, s * .12, s);
}

// ---------- dentro: gli arredi del castello ----------
export const ARREDI = ['armatura', 'monete', 'botte', 'alambicco', 'scala_giu', 'scala_su', 'scala_torre', 'scala_terrazzo', 'statua', 'braciere', 'pozzo', 'stendardo', 'vasca', 'sarcofago', 'organo', 'portale', 'colonna', 'forziere', 'trono', 'telescopio', 'macina'];
const SI = new Set(ARREDI);
let acceso = false; // i bracieri della partita in corso
export const segnaBracieri = v => { acceso = v; };
export function drawArredoCastello(c, id, px, py, s, tx, ty) {
  if (!SI.has(id)) return false;
  const h = hash(tx, ty, 1405), R = (f, x, y, w, k) => { c.fillStyle = f; c.fillRect(px + x * s, py + y * s, w * s, k * s); }, O = (f, x, y, r, q = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(px + x * s, py + y * s, r * s, q * s, 0, 0, 7); c.fill(); }, L = (f, w, ...p) => { c.strokeStyle = f; c.lineWidth = w * s; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(px + x * s, py + y * s) : c.moveTo(px + x * s, py + y * s)); c.stroke(); }, t = performance.now() / 1000;
  switch (id) {
    case 'armatura': O('rgba(0,0,0,.35)', .55, .58, .4, .34); R('#4a3626', .12, .16, .76, .7); O('#7d868e', .24, .5, .15, .2); O('#7d868e', .76, .5, .15, .2); O('#a9b2b9', .5, .5, .28, .22); O('#c9d0d5', .5, .46, .16); R('#2b3036', .4, .5, .2, .05); L('#a3282a', .09, [.5, .34], [.5, .12]); L('#8a6a44', .06, [.92, .02], [.92, .95]); L('#c9d0d5', .09, [.92, .02], [.92, .2]); break;
    case 'monete': O('rgba(0,0,0,.3)', .55, .62, .46, .34); for (let k = 0; k < 26; k++) { const a = hash(k, tx, 7) * 6.28, d = hash(k, ty, 8) * .38; O(['#d8a530', '#f0c850', '#b98520'][k % 3], .5 + Math.cos(a) * d, .54 + Math.sin(a) * d * .75, .09, .065); } O('#c0392b', .4, .42, .05); O('#3a7fc0', .62, .56, .05); O('#fff6cf', .3 + (t * .3 + h) % 1 * .4, .5, .025); break;
    case 'botte': O('rgba(0,0,0,.35)', .56, .58, .44, .4); O('#5d3d22', .5, .5, .44, .42); O('#7c5430', .5, .5, .37, .35); for (const k of [.3, .43, .57, .7]) R('rgba(0,0,0,.22)', k, .18, .025, .64); c.strokeStyle = '#3c3f42'; c.lineWidth = s * .06; c.beginPath(); c.ellipse(px + s * .5, py + s * .5, s * .41, s * .39, 0, 0, 7); c.stroke(); O('#2a1a10', .5, .5, .07); break;
    case 'alambicco': R('#5b4029', .03, .12, .94, .8); R('#74553a', .06, .15, .88, .7); O('#b9702f', .32, .45, .2); O('#e0a060', .27, .39, .08); L('#c98a48', .06, [.44, .34], [.62, .26], [.74, .5]); O('#6fc0a0', .76, .6, .12); O('#c06fb0', .56, .7, .08); O('#ffffff88', .73, .56, .03); break;
    case 'scala_giu': case 'scala_su': case 'scala_torre': case 'scala_terrazzo': { R('#3a3733', 0, 0, 1, 1); if (id === 'scala_torre') { for (let k = 0; k < 9; k++) { c.fillStyle = `hsl(38,6%,${28 + k * 5}%)`; c.beginPath(); c.moveTo(px + s * .5, py + s * .5); c.arc(px + s * .5, py + s * .5, s * .48, k * .6, k * .6 + .58); c.fill(); } O('#8a857b', .5, .5, .1); }
      else for (let k = 0; k < 6; k++) { const q = id === 'scala_giu' ? 60 - k * 10 : (id === 'scala_su' ? 14 : 30) + k * 9; R(`hsl(38,6%,${q}%)`, .06, .04 + k * .155, .88, .14); R('rgba(0,0,0,.35)', .06, .165 + k * .155, .88, .02); } if (id === 'scala_terrazzo') { R('#a02c38', .3, .04, .4, .92); R('#c9a24a', .28, .04, .03, .92); R('#c9a24a', .69, .04, .03, .92); } break; }
    case 'statua': O('rgba(0,0,0,.35)', .58, .6, .44, .4); R('#8f8b82', .1, .1, .8, .8); R('#a9a59b', .16, .16, .68, .68); O('#d6d2c7', .5, .54, .28, .2); O('#ece9e0', .5, .46, .14); L('#d6d2c7', .1, [.3, .5], [.2, .28]); L('#d6d2c7', .1, [.7, .52], [.8, .7]); break;
    case 'braciere': O('rgba(0,0,0,.35)', .55, .58, .36, .32); O('#2b2927', .5, .5, .34); O('#3f3b37', .5, .5, .26); if (acceso) { for (let k = 0; k < 6; k++) { const a = k + t * 2, q = .06 + Math.sin(t * 7 + k * 2) * .03; O(['#e8641c', '#f7a52c', '#ffe08a'][k % 3], .5 + Math.cos(a) * .1, .48 + Math.sin(a * 1.3) * .08, .12 + q * .5, .11 + q); } } else for (let k = 0; k < 5; k++) O('#191716', .4 + k * .05, .45 + (k % 2) * .1, .06); break;
    case 'pozzo': O('rgba(0,0,0,.35)', .6, .64, .72, .66); O('#8e8a80', .5, .5, .68); for (let k = 0; k < 12; k++) { const a = k * .5236; O(k & 1 ? '#b4afa4' : '#a29d92', .5 + Math.cos(a) * .55, .5 + Math.sin(a) * .55, .13); } O('#173449', .5, .5, .42); O('#2f6484', .46, .46, .3); L('#6b4a2c', .1, [-.2, .5], [1.2, .5]); O('#7c5430', .5, .5, .13); break;
    case 'stendardo': R('rgba(0,0,0,.25)', .2, .16, .7, .8); R('#6b4a2c', .08, .04, .84, .09); R(h < .5 ? '#8c2430' : '#243f70', .15, .1, .7, .72); c.fillStyle = h < .5 ? '#8c2430' : '#243f70'; c.beginPath(); c.moveTo(px + s * .15, py + s * .8); c.lineTo(px + s * .5, py + s * .98); c.lineTo(px + s * .85, py + s * .8); c.fill(); O('#e0bd5c', .5, .45, .16); O(h < .5 ? '#8c2430' : '#243f70', .55, .42, .11); R('#e0bd5c', .15, .1, .04, .7); R('#e0bd5c', .81, .1, .04, .7); break;
    case 'vasca': R('rgba(0,0,0,.25)', .08, .08, .94, .94); R('#e9e6de', .03, .02, .94, .96); R('#5f9cba', .12, .1, .76, .8); O('rgba(255,255,255,.5)', .35, .3, .12, .06); O('rgba(255,255,255,.4)', .6, .65, .1, .05); break;
    case 'sarcofago': R('rgba(0,0,0,.35)', .12, .08, .86, .98); R('#7e7a72', .08, .02, .84, .96); R('#9a958b', .15, .08, .7, .84); O('#b4afa4', .5, .26, .13); R('#b4afa4', .38, .38, .24, .44); L('#6a665f', .05, [.5, .4], [.5, .8]); L('#6a665f', .05, [.4, .5], [.6, .5]); break;
    case 'organo': R('#4a2e1c', 0, 0, 1, 1); R('#6a4329', 0, .6, 1, .4); for (let k = 0; k < 6; k++) { const q = .06 + k * .155, l = .3 + .24 * Math.abs(Math.sin((k + tx * 6) * .7)); R('#8f959a', q, .04, .11, l + .06); R('#d5dade', q + .02, .04, .035, l + .06); } R('#f1ede2', .04, .68, .92, .16); for (let k = 0; k < 7; k++) R('#1c1a19', .1 + k * .125, .68, .05, .09); break;
    case 'portale': R('#4d4a45', 0, 0, 1, 1); R('#2f3338', .08, .06, .84, .88); L('#7d868e', .05, [.5, .06], [.5, .94]); O('#e0b23c', .5, .24, .12); O('#c9d3dc', .5, .5, .12); O('#3f86b8', .5, .76, .12); break;
    case 'colonna': O('rgba(0,0,0,.35)', .58, .6, .42); R('#8c877d', .1, .1, .8, .8); c.fillStyle = luce(c, px + s * .5, py + s * .5, s * .38, '#ded9cd', '#8d887d'); c.beginPath(); c.arc(px + s * .5, py + s * .5, s * .37, 0, 7); c.fill(); break;
    case 'forziere': R('rgba(0,0,0,.35)', .12, .24, .84, .7); R('#5a3a20', .06, .16, .88, .7); R('#7a5230', .06, .16, .88, .3); for (const k of [.12, .46, .8]) R('#b98f3a', k, .16, .08, .7); R('#d9b15a', .43, .4, .14, .16); R('#2a1a10', .48, .46, .04, .07); break;
    case 'trono': R('rgba(0,0,0,.35)', -.02, .06, 1.16, 1.1); R('#c69a35', -.1, -.12, 1.2, .34); R('#8c2430', 0, -.05, 1, .2); R('#c69a35', -.08, .1, .2, .85); R('#c69a35', .88, .1, .2, .85); R('#a02c38', .12, .2, .76, .7); R('#b94250', .2, .28, .6, .5); O('#f0d078', -.02, -.1, .1); O('#f0d078', 1.02, -.1, .1); O('#c0392b', .5, -.08, .07); break;
    case 'telescopio': c.save(); c.translate(px + s * .5, py + s * .5); O('rgba(0,0,0,.35)', .6, .65, .7, .6); O('#54483a', .5, .5, .5); O('#7a6850', .5, .5, .36); c.rotate(-.9); c.fillStyle = '#7d5a20'; c.fillRect(-s * .7, -s * .2, s * 2.3, s * .4); c.fillStyle = '#d1a748'; c.fillRect(-s * .7, -s * .2, s * 2.3, s * .24); c.fillStyle = '#f2dc9a'; for (const k of [-.7, .2, 1.45]) c.fillRect(s * k, -s * .24, s * .14, s * .48); c.fillStyle = '#8cc4e0'; c.fillRect(s * 1.58, -s * .19, s * .08, s * .38); c.restore(); break;
    case 'macina': O('rgba(0,0,0,.35)', .6, .62, .9, .82); O('#6f6a62', .5, .5, .84); O('#a39d92', .5, .5, .72); c.save(); c.translate(px + s * .5, py + s * .5); c.rotate(t * .5); c.strokeStyle = '#7f7a70'; c.lineWidth = s * .06; for (let k = 0; k < 8; k++) { c.rotate(.785); c.beginPath(); c.moveTo(s * .14, 0); c.lineTo(s * .66, s * .12); c.stroke(); } c.restore(); O('#3c2a1c', .5, .5, .14); break;
  }
  return true;
}
