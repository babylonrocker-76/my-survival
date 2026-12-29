// Il castello dell'isola di Pescarenico, e il molo.
// Qui ci sono i posti, la pianta, i lavori di restauro, gli oggetti che si trovano dentro e il disegno; la logica sta in game.js («il castello»).
// Quando lo scopri è una rovina: si rimette in piedi un lavoro alla volta, come la casa. Il gioco: tre sigilli nascosti (il trono,
// una torre, il pozzo) aprono la stanza del tesoro nei sotterranei.
// Misure in caselle dal centro dell'isola, come in isola.js.
import { hash } from './world.js';

// ---------- dove stanno ----------
// Il castello è girato come la riva: a lungo la facciata (verso sud-est), t in profondità, dalla porta verso il fiume. Dietro, le mura scendono nell'acqua.
const U = [.604, .797], A0 = [6.5, -5.2], LA = 14.5, LT = 17.5, TR = 2.6, TC = 1.6, ANG = Math.atan2(U[1], U[0]);
const loc = (a, t) => [A0[0] + U[0] * a - U[1] * t, A0[1] + U[1] * a + U[0] * t];
const TORRI = [[TC, TC], [LA - TC, TC], [LA - TC, LT - TC], [TC, LT - TC]];
const K0 = Math.acos(TC / TR); // dove la torre tonda incontra il muro
export const CASTELLO = TORRI.flatMap(([a, t], i) => { const m = Math.PI * (1.25 + i * .5), h = Math.PI * .75 - (Math.PI / 2 - K0); return [0, 1, 2, 3, 4, 5].map(k => { const g = m - h + 2 * h * k / 5; return loc(a + Math.cos(g) * TR, t + Math.sin(g) * TR); }); });
// il terrazzo al primo piano, sopra il mastio: [a, t] dei due angoli. SCALA_ALTA: la casella da cui esce la scala (lì non si cammina)
const TER = [2.9, 10.4, 11.6, 16], [HX, HY] = loc(7.25, 11.1);
export const SCALA_ALTA = [Math.floor(HX), Math.floor(HY)], SUL_TERRAZZO = loc(7.25, 13);
export function sulTerrazzo(x, y, m = 0) { const p = x - A0[0], q = y - A0[1], a = p * U[0] + q * U[1], t = -p * U[1] + q * U[0]; return a > TER[0] - m && a < TER[2] + m && t > TER[1] - m && t < TER[3] + m && !(m <= 0 && Math.abs(a - 7.25) < 1 && t < 11.9); }
// il molo di pietra: due capi e la larghezza. È già lì, e un barcone ci si accosta
// (sulla riva di ponente, dove l'Adda è larga e profonda: a levante il canale è stretto e una barca di venti metri ci si gira a fatica)
export const MOLO = [[-9.4, -9.6], [-23.5, 1.1]], MOLO_L = 3;
// il bosco fitto: tutta la parte nord dell'isola, la riva di ponente e i dintorni della villa
export const BOSCO = (x, y) => y < -20 || x < -14 && y < -10 || x > 14.5 && y < -7 || y > 17;
export const EDIFICI = [['castello', CASTELLO, 258]];
// dove nelle prime partite c'erano un osservatorio e un mulino (l'angolo in alto a sinistra): chi ci aveva lasciato qualcosa lo ritrova
export const TOLTI = [[-37, -42], [16, -14]];
export const SPECIALI = new Set(EDIFICI.map(e => e[0]));
export const PORTONE = loc(LA / 2, -.3); // in mezzo alla facciata, sotto la torre d'ingresso
export const PORTE = { castello: [U[1], -U[0]] };
export const SENTIERI = [[loc(LA / 2, -.5), [15.5, -1.5]], [[5, -19], [-7.2, -17], [-7.2, -12], MOLO[0]]];
const pip = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const seg = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const vicino = (r, x, y, m) => pip(r, x, y) || r.some((p, i) => seg(x, y, p, r[(i + 1) % r.length]) < m);
export const sulSentiero = (x, y, m = 1) => SENTIERI.some(v => v.some((p, i) => i && seg(x, y, v[i - 1], p) < m));
// una casella presa da una costruzione, con un margine: qui non restano né alberi né roba lasciata a terra
export const occupato = (x, y, m = 0) => EDIFICI.some(e => vicino(e[1], x, y, m));
export const dentroMura = (x, y, m = 0) => EDIFICI.some(e => vicino(e[1], x, y, m));

// ---------- le piante ----------
// Segni in più rispetto a piante.js: s dice che struttura fissa è (indici in local.js)
const S = { '!': 'armatura', '$': 'monete', '%': 'botte', '&': 'alambicco', '(': 'scala_giu', ')': 'scala_su', '=': 'scala_torre', '?': 'statua', '^': 'braciere', '@': 'pozzo', ':': 'stendardo', ';': 'vasca', ',': 'sarcofago', '>': 'organo', '/': 'portale',
  '|': 'colonna', '[': 'forziere', '{': 'trono', q: 'scala_terrazzo', e: 'camino', i: 'stufa', z: 'banco', M: 'cassa' };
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
};
export const righeDi = k => PIANTE_ISOLA[k][0].m.trim().split('\n');
export const trova = (k, c) => { const out = []; righeDi(k).forEach((r, y) => [...r].forEach((q, x) => { if (q === c) out.push([x, y]); })); return out; };

export const TESORO = { porta: trova('castello', '/')[0], r: [16, 54, 34, 58] }; // finché il portale è chiuso quella stanza non si vede

// ---------- cosa c'è nei forzieri ----------
// nell'ordine in cui stanno nella pianta, dall'alto in basso
export const FORZIERI = {
  castello: [{ corno: 1, corda: 2 }, { astrolabio: 1, carta_topografica: 1, binocolo: 1 }, { mantello_lupo: 1, oro: 3 }, { cotta_maglia: 1, elmo_cavaliere: 1 }, { balestra: 1, dardi: 14 }, { lanterna_castello: 1, coperta: 2 }, { oro: 2, vino: 1 },
    { spada_castellano: 1, oro: 6 }, { corona: 1 }, { elisir: 3 }, { erbario: 1, oro: 4 }, { calice: 1, oro: 10 }, { oro: 12 }, { oro: 9, calice: 1 }],
};
export const SIGILLI = { sigillo_sole: 'dove sedeva il signore del castello', sigillo_luna: 'in cima a una torre, dove si guarda il cielo', sigillo_acqua: 'in fondo al pozzo della corte' };

// ---------- la rovina e i lavori ----------
// Come OPERE in isola.js: in: materiali; att: attrezzi; mins: quanto ci vuole; dopo: cosa serve prima. ok: cosa cambia, a lavoro finito.
// Le stanze e quello che contengono ci sono da subito, ma quasi niente funziona finché non lo rimetti a posto (OPERA_DI)
export const RECUPERO_CASTELLO = { asse: 16, chiodi: 30, mattoni: 14, sasso: 20, rottame: 9, vetro: 3, stoffa: 4 };
export const OPERE_CASTELLO = {
  sgombero: { n: 'Sgombera le macerie', in: {}, att: ['pala'], mins: 240, d: 'Pietre, travi, vetri, nidi. Una stanza dopo l\'altra, mettendo da parte tutto quello che si può riusare.', ok: 'Accanto al portone hai ammucchiato quello che si può riusare.' },
  mura: { n: 'Le mura', in: { mattoni: 10, sasso: 16, cemento: 2 }, att: ['martello'], mins: 300, dopo: ['sgombero'], d: 'Via l\'edera, richiudi le brecce, rialzi i merli caduti.', ok: 'Dalla riva adesso sembra di nuovo un castello.' },
  tetto: { n: 'I tetti', in: { asse: 14, chiodi: 30, plastica: 3 }, att: ['martello', 'sega'], mins: 300, dopo: ['mura'], d: 'Travi nuove e ardesia sulle due ali, teli sotto. La pioggia e la ricaduta restano fuori.', ok: 'Per la prima volta da un secolo, dentro non piove.' },
  infissi: { n: 'Portone, finestre e vetrata', in: { asse: 6, chiodi: 14, vetro: 6, rottame: 3 }, att: ['martello'], mins: 210, dopo: ['mura'], d: 'I vetri alle finestre, i cardini al portone, la vetrata sopra la corte: il caldo resta dentro.', ok: 'Il vento resta fuori, e la corte torna un giardino al coperto.' },
  torri: { n: 'Le torri', in: { mattoni: 8, asse: 8, chiodi: 16, corda: 1 }, att: ['martello'], mins: 270, dopo: ['mura'], d: 'Rifai i gradini crollati e i tetti a cono. Dalla cima si vedono i dintorni.', ok: 'Le scale reggono. In cima hai issato le bandiere.' },
  terrazzo: { n: 'Il terrazzo', in: { mattoni: 4, sasso: 8, cemento: 1, asse: 4 }, att: ['martello'], mins: 210, dopo: ['tetto'], d: 'Il pavimento è sfondato e la balaustra è caduta nel cortile. Da lì si tiene sotto controllo tutto il fiume.', ok: 'La scala nelle gallerie adesso porta di nuovo all\'aperto, sopra le mura.' },
  pozzo: { n: 'Il pozzo', in: { corda: 2, asse: 3, rottame: 1 }, att: ['martello'], mins: 90, dopo: ['sgombero'], d: 'È pieno di pietre fino a metà. Lo svuoti, rifai la carrucola: acqua pulita, sempre.', ok: 'Sotto le pietre l\'acqua c\'è ancora. Cala il secchio.' },
  trono: { n: 'La sala del trono', in: { asse: 4, chiodi: 8, stoffa: 6 }, att: ['martello'], mins: 150, dopo: ['tetto'], d: 'Il trono è rovesciato sotto una trave, gli stendardi sono stracci, le armature sparse per terra.', ok: 'Raddrizzi il trono in fondo al tappeto. Adesso manca solo qualcuno che ci si sieda.' },
  camini: { n: 'Camini, stufa e bracieri', in: { mattoni: 6, cemento: 1, rottame: 3 }, att: ['martello'], mins: 180, dopo: ['tetto'], d: 'Le canne fumarie sono otturate e i bracieri spenti da sempre. Con gli infissi a posto un fuoco scalda le stanze.', ok: 'Il primo filo di fumo sale dritto.' },
  camere: { n: 'Le camere', in: { asse: 8, chiodi: 16, stoffa: 6, coperta: 2 }, att: ['martello'], mins: 180, dopo: ['tetto'], d: 'I letti a baldacchino sono marci. Li rifai, con le tende e tutto.', ok: 'Si dorme da re.' },
  bagno: { n: 'Il bagno', in: { tubo: 2, rottame: 3, viti: 4 }, att: ['chiave_inglese'], mins: 150, dopo: ['tetto', 'pozzo'], d: 'La vasca di marmo è intera, il fornello sotto e i tubi no.', ok: 'Un ciocco nel fornello e la vasca è pronta.' },
  biblioteca: { n: 'Biblioteca e cappella', in: { asse: 8, chiodi: 12, stoffa: 2 }, att: ['martello'], mins: 180, dopo: ['tetto'], d: 'Raddrizzi gli scaffali e asciughi i libri che si salvano. Nella cappella rimetti i mantici all\'organo.', ok: 'Provi un tasto: dalle canne escono polvere, un ragno e una nota.' },
  laboratorio: { n: 'Il laboratorio', in: { vetro: 3, tubo: 1, rottame: 2 }, att: ['cacciavite'], mins: 120, dopo: ['sgombero'], d: 'Ampolle nuove e una serpentina: l\'alambicco del castellano torna a distillare.', ok: 'Sullo scaffale ci sono ancora le ricette.' },
};
let fatti = {}; // i lavori fatti nella partita in corso
export const segnaRestauri = up => { fatti = up || {}; }, restaurato = k => !!fatti[k];
// quale lavoro rimette a posto quella cosa (nomi di O, o di struttura). Quello che non è qui funziona così com'è
export const OPERA_DI = { BED: 'camere', SOFA: 'camere', ARMADIO: 'camere', CASSETTO: 'camere', LIBRERIA: 'biblioteca', PEW: 'biblioteca', ALTAR: 'biblioteca', organo: 'biblioteca', WC: 'bagno', LAVELLO: 'bagno', BAGNO: 'bagno', vasca: 'bagno', STOVE: 'camini', stufa: 'camini', camino: 'camini', braciere: 'camini',
  TABLE: 'sgombero', SEDIA: 'sgombero', SGABELLO: 'sgombero', PIANTA: 'sgombero', FARMACIA: 'laboratorio', alambicco: 'laboratorio', trono: 'trono', stendardo: 'trono', armatura: 'trono', pozzo: 'pozzo', scala_torre: 'torri', scala_terrazzo: 'terrazzo' };
// quello che finché è rotto non si usa (i mobili con dentro qualcosa invece si aprono), e cosa si vede
export const ROTTO = { BED: 'Il baldacchino è crollato e il materasso è marcio.', LIBRERIA: 'Gli scaffali sono rovesciati, i libri una pasta sola.', WC: 'È spaccato, e i tubi non ci sono più.', LAVELLO: 'È spaccato, e i tubi non ci sono più.', organo: 'I mantici sono strappati: non esce nemmeno un fischio.', vasca: 'La vasca è intera, ma il fornello è sfondato e i tubi sono spariti.',
  STOVE: 'La canna fumaria è otturata.', stufa: 'La canna fumaria è otturata.', camino: 'La canna fumaria è crollata dentro il camino.', braciere: 'Il braciere è rovesciato, pieno di foglie e acqua.', alambicco: 'Le ampolle sono in pezzi, la serpentina non c\'è più.', trono: 'Il trono è rovesciato sotto una trave. Da lì sotto spunta il velluto rosso.', pozzo: 'Il pozzo è pieno di pietre fino a metà e la carrucola è caduta dentro.', scala_torre: 'I primi gradini ci sono. Dal decimo in su c\'è il cielo.', scala_terrazzo: 'La scala sale fino a un mucchio di pietre: di sopra il pavimento del terrazzo è sfondato.' };
// i calcinacci: caselle della pianta. Restano liberi i passaggi, le porte e i sotterranei, che la roccia ha protetto
export function macerieCastello() {
  const R = righeDi('castello'), out = []; for (let y = 1; y < TETTI; y++) for (let x = 1; x < R[y].length - 1; x++) if (R[y][x] === '.' && hash(x, y, 1420) < .17 && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => '+_E'.includes(R[y + j][x + i]))) out.push([x, y]); return out; }
export const TETTI = 34; // da qui in giù (nella pianta) ci sono i sotterranei
// i punti dove il tetto è sfondato: [x, y, raggio] nella pianta
const BUCHI = [[4, 5, 2.2], [13, 11, 2], [21, 8, 2.6], [26, 4, 1.6], [34, 7, 2.2], [41, 4, 2], [3, 21, 2.2], [12, 17, 2.1], [34, 18, 2.3], [42, 13, 2], [42, 24, 2.2], [12, 32, 2.2], [25, 31, 2], [34, 30, 2.1], [4, 32, 1.8]];
const macchia = (c, x, y, r, k, n = 11) => { c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.283, q = r * (.72 + hash(i, k, 1421) * .45); i ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + q, y); } c.closePath(); };
const trave = (c, x, y, l, w, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-l / 2 + w * .4, -w / 2 + w * .5, l, w); c.fillStyle = '#4d3724'; c.fillRect(-l / 2, -w / 2, l, w); c.fillStyle = '#6d5136'; c.fillRect(-l / 2, -w / 2, l, w * .35); c.restore(); };
function pietre(c, x, y, r, s, k, n = 9) { for (let i = 0; i < n; i++) { const a = hash(i, k, 1422) * 6.283, d = Math.sqrt(hash(k, i, 1423)) * r, q = s * (.14 + hash(i, k, 1424) * .2), u = x + Math.cos(a) * d, v = y + Math.sin(a) * d; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(u + q * .35, v + q * .4, q, q * .8, a, 0, 7); c.fill(); c.fillStyle = ['#8d887d', '#a39d91', '#767167', '#97896f'][i % 4]; c.beginPath(); c.ellipse(u, v, q, q * .75, a, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(u - q * .2, v - q * .25, q * .5, q * .3, a, 0, 7); c.fill(); } }
function edera(c, x, y, r, s, k, n = 16) { for (let i = 0; i < n; i++) { const a = hash(i, k, 1425) * 6.283, d = Math.sqrt(hash(k, i, 1426)) * r; c.fillStyle = ['#2f4d26', '#3d6230', '#4c7539', '#5b8444'][i % 4]; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, s * (.14 + hash(i, k, 1427) * .16), 0, 7); c.fill(); } }
// dentro, dalla scena di render.js. nome(x, y): il nome della cosa che sta su quella casella, o null. muro(x, y): lì c'è un muro
export function drawRovine(c, b, X, Y, s, nome, muro, sopra) {
  const x0 = b.x0, y0 = b.y0;
  if (sopra) { // sui muri: edera e crepe
    if (!fatti.mura) for (let y = 0; y < TETTI; y++) for (let x = 0; x < b.w; x++) { const h = hash(x, y, 1428); if (h > .16 || !muro(x0 + x, y0 + y)) continue;
      const u = X(x0 + x + .5), v = Y(y0 + y + .5); if (h < .09) edera(c, u, v, s * .75, s, x * 61 + y, 13); else { c.strokeStyle = 'rgba(40,32,26,.7)'; c.lineWidth = Math.max(1, s * .05); c.beginPath(); c.moveTo(u - s * .4, v - s * .4); c.lineTo(u - s * .05, v - s * .1); c.lineTo(u - s * .12, v + s * .14); c.lineTo(u + s * .35, v + s * .45); c.stroke(); } }
    return; }
  if (!fatti.sgombero) { c.fillStyle = 'rgba(74,64,48,.3)'; c.fillRect(X(x0), Y(y0), b.w * s, TETTI * s); // polvere, foglie, pietrisco
    for (let y = 1; y < TETTI; y++) for (let x = 1; x < b.w - 1; x++) { const h = hash(x, y, 1429); if (h > .34 || muro(x0 + x, y0 + y)) continue; const u = X(x0 + x + hash(x, y, 1430)), v = Y(y0 + y + hash(y, x, 1430)); if (h < .1) pietre(c, u, v, s * .4, s * .6, x * 53 + y, 4); else for (let k = 0; k < 4; k++) { c.fillStyle = ['#7a5a2c', '#8f6f34', '#5d4a26', '#6c6a3a'][k]; c.beginPath(); c.ellipse(u + (hash(k, x, 1431) - .5) * s, v + (hash(k, y, 1432) - .5) * s, s * .1, s * .055, k * 2 + h * 20, 0, 7); c.fill(); } } }
  for (let y = 0; y < TETTI; y++) for (let x = 0; x < b.w; x++) { const n = nome(x0 + x, y0 + y), op = n && OPERA_DI[n]; if (!op || fatti[op]) continue; // mobili sfasciati
    const u = X(x0 + x), v = Y(y0 + y), k = x * 47 + y; c.fillStyle = 'rgba(46,38,28,.5)'; c.fillRect(u, v, s, s); trave(c, u + s * .5, v + s * .5, s * 1.05, s * .13, hash(x, y, 1433) * 3); if (hash(y, x, 1433) < .5) trave(c, u + s * .45, v + s * .6, s * .8, s * .11, hash(x, y, 1434) * 3); pietre(c, u + s * .5, v + s * .55, s * .42, s * .62, k, 4); }
  if (!fatti.tetto) BUCHI.forEach(([x, y, r], k) => { const u = X(x0 + x + .5), v = Y(y0 + y + .5), R = r * s; // da dove il tetto è caduto entra la luce, e cresce l'erba
    c.save(); macchia(c, u, v, R * 1.15, k); c.fillStyle = 'rgba(74,98,48,.5)'; c.fill(); macchia(c, u, v, R, k + 40); const g = c.createRadialGradient(u, v, 0, u, v, R * 1.15); g.addColorStop(0, 'rgba(206,222,226,.42)'); g.addColorStop(1, 'rgba(206,222,226,.08)'); c.fillStyle = g; c.fill();
    c.strokeStyle = '#6f8f46'; c.lineWidth = Math.max(1, s * .05); c.beginPath(); for (let i = 0; i < 26; i++) { const a = hash(i, k, 1435) * 6.283, d = Math.sqrt(hash(k, i, 1436)) * R, p = u + Math.cos(a) * d, q = v + Math.sin(a) * d; c.moveTo(p, q); c.lineTo(p + (hash(i, k, 1437) - .5) * s * .25, q - s * .25); } c.stroke();
    trave(c, u - R * .2, v, R * 1.7, s * .3, .5 + k); trave(c, u + R * .3, v + R * .2, R * 1.2, s * .24, 1.9 + k); pietre(c, u, v + R * .3, R * .7, s, k + 9, 9); c.restore(); });
}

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
// i crolli visti dall'alto: un tetto con tre squarci e le travi in vista, una torre senza più il cono
const BRECCE = [[4.6, .7, 1.1, 51], [10.6, .5, .8, 52], [.7, 6.4, 1.3, 53], [LA - .7, 9.4, 1.4, 54], [6.2, LT - .7, 1.2, 55], [.7, 12.6, 1, 56], [LA - .7, 5, .9, 57]];
function sfondato(c, x, y, w, h, s, k) {
  const o = w > h, l = o ? w : h, m = Math.min(w, h); for (const [q, r] of [[.2, .42], [.52, .5], [.84, .36]]) { const u = o ? x + l * q : x + w / 2, v = o ? y + h / 2 : y + l * q, R = Math.min(m * r * 1.15, s * 2.1); c.fillStyle = '#17130f'; macchia(c, u, v, R, k * 7 + q * 100 | 0); c.fill(); trave(c, u, v, R * 1.9, s * .22, k + q * 9); trave(c, u + R * .2, v + R * .3, R * 1.4, s * .17, k + q * 5 + 1); pietre(c, u, v + R * .5, R * .7, s * .8, k + q * 50 | 0, 5); }
  edera(c, x + w * .15, y + h * .85, s * .9, s, k + 60, 16);
}
function mozza(c, x, y, r, s, neve, i) {
  c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.arc(x + s * .35, y + s * .25, r, 0, 7); c.fill(); c.fillStyle = '#857f74'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#4c4943'; c.lineWidth = Math.max(1, s * .06); c.stroke();
  for (let k = 0; k < 14; k++) if (hash(k, i, 1439) < .55) { c.save(); c.translate(x, y); c.rotate(k * 6.283 / 14); c.fillStyle = k & 1 ? '#a9a499' : '#9b968b'; c.fillRect(r - s * .42, -s * .22, s * .42, s * .44); c.restore(); }
  c.fillStyle = '#1a1612'; macchia(c, x, y, r * .76, i + 70, 13); c.fill(); for (let k = 0; k < 5; k++) { const a = i + k * .5; c.fillStyle = `hsl(38,7%,${20 + k * 6}%)`; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r * .6, a, a + .45); c.fill(); } // i gradini che restano
  trave(c, x, y, r * 1.5, s * .24, i * 1.3); trave(c, x + r * .1, y + r * .2, r * 1.1, s * .2, i * 1.3 + 1.2); pietre(c, x - r * .2, y + r * .35, r * .5, s, i + 80, 9); edera(c, x + r * .55 * Math.cos(i * 2), y + r * .55 * Math.sin(i * 2), r * .6, s, i + 90, 24);
  if (neve) { c.fillStyle = 'rgba(238,243,248,.45)'; macchia(c, x - r * .2, y - r * .2, r * .5, i + 95); c.fill(); }
}
export function drawSpeciale(c, b, [cx, cy], ox, oy, s, neve) {
  const T = ([x, y]) => [(x + cx) * s - ox, (y + cy) * s - oy], D = c.getTransform?.().a || 1, k = b.kind + s + ',' + D + !!neve + Object.keys(fatti);
  const X = -10, Y = -7.5, W = 28, H = 27, o = T([X, Y]);
  if (foto?.k !== k) { const cv = document.createElement('canvas'), q = Math.min(1, 3000 / (W * s * D)); cv.width = Math.ceil(W * s * D * q); cv.height = Math.ceil(H * s * D * q); const x = cv.getContext('2d'); x.scale(D * q, D * q); tetto(x, b, ([u, v]) => [(u - X) * s, (v - Y) * s], s, neve); foto = { k, cv }; }
  c.drawImage(foto.cv, o[0], o[1], W * s, H * s);
  if (fatti.torri) for (const i of [0, 2, 3]) bandiera(c, ...T(loc(...TORRI[i])), s, i * 2);
}
function bandiera(c, x, y, s, seme) { const w = Math.sin(performance.now() / 420 + seme) * .25; c.save(); c.translate(x, y); c.rotate(-.35); c.fillStyle = '#a3282a'; c.beginPath(); c.moveTo(0, -s * .08); c.quadraticCurveTo(s * .7, -s * (.35 + w), s * 1.5, -s * .1); c.lineTo(s * 1.15, s * .12); c.lineTo(s * 1.5, s * .42); c.quadraticCurveTo(s * .7, s * (.2 - w), 0, s * .4); c.fill(); c.fillStyle = '#e5c158'; c.fillRect(s * .35, -s * .1, s * .3, s * .3); c.restore(); }
function tetto(c, b, T, s, neve) {
  c.save(); c.translate(...T(A0)); c.rotate(ANG); const M = (...v) => v.map(k => k * s);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(...M(.9, .7, LA, LT)); c.fillStyle = '#6f6c66'; c.fillRect(...M(0, 0, LA, LT));
    c.fillStyle = neve ? '#c9cfd3' : '#8b8069'; c.fillRect(...M(1.3, 1.3, LA - 2.6, LT - 2.6)); // il cortile: acciottolato
    for (let k = 0; k < 150; k++) { c.fillStyle = k & 1 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.12)'; c.beginPath(); c.arc((1.5 + hash(k, 1, 1401) * (LA - 3)) * s, (1.5 + hash(k, 2, 1401) * 8.5) * s, s * .13, 0, 7); c.fill(); }
    c.fillStyle = '#5a7a3c'; for (const [a, t] of [[5, 4], [9.5, 4], [5, 7.6], [9.5, 7.6]]) { c.fillRect(...M(a - .8, t - .8, 1.6, 1.6)); c.fillStyle = '#48662f'; c.beginPath(); c.arc(a * s, t * s, s * .5, 0, 7); c.fill(); c.fillStyle = '#5a7a3c'; }
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(7.4 * s, 6 * s, s * .85, 0, 7); c.fill(); c.fillStyle = '#b3aea3'; c.beginPath(); c.arc(7.25 * s, 5.8 * s, s * .8, 0, 7); c.fill(); c.fillStyle = '#2c5672'; c.beginPath(); c.arc(7.25 * s, 5.8 * s, s * .5, 0, 7); c.fill();
    c.fillStyle = fatti.infissi ? 'rgba(176,214,228,.2)' : 'rgba(0,0,0,0)'; c.fillRect(...M(3.2, 2.6, LA - 6.4, 7.6)); c.strokeStyle = 'rgba(40,52,58,.75)'; c.lineWidth = s * .09; for (let k = 0; k <= 6; k++) { c.beginPath(); c.moveTo((3.2 + k * 1.35) * s, 2.6 * s); c.lineTo((3.2 + k * 1.35) * s, 10.2 * s); c.stroke(); } for (let k = 0; k <= 4; k++) { c.beginPath(); c.moveTo(3.2 * s, (2.6 + k * 1.9) * s); c.lineTo((LA - 3.2) * s, (2.6 + k * 1.9) * s); c.stroke(); } if (fatti.infissi) { c.fillStyle = 'rgba(255,255,255,.13)'; for (const k of [0, 2, 5]) c.fillRect(...M(3.2 + k * 1.35, 2.6, .5, 7.6)); } // la vetrata della corte
    else for (let k = 0; k < 24; k++) if (hash(k, 1, 1438) < .3) { c.fillStyle = 'rgba(176,214,228,.3)'; c.fillRect(...M(3.2 + k % 6 * 1.35, 2.6 + (k / 6 | 0) * 1.9, 1.35, 1.9)); } // qualche vetro ancora al suo posto
    if (!fatti.sgombero) { edera(c, 5 * s, 8.4 * s, 2.2 * s, s, 11, 34); edera(c, 9.6 * s, 4 * s, 1.8 * s, s, 12, 26); pietre(c, 7 * s, 7.6 * s, 3 * s, s, 13, 22); }
    for (const x of [.8, LA - 3.4]) { falda(c, ...M(x, 3.6, 2.6, 7), s, neve); if (!fatti.tetto) sfondato(c, x * s, 3.6 * s, 2.6 * s, 7 * s, s, x | 0); } // le due ali
    terrazzo(c, s, neve); if (!fatti.terrazzo) { sfondato(c, TER[0] * s, TER[1] * s, (TER[2] - TER[0]) * s, (TER[3] - TER[1]) * s, s, 5); pietre(c, 4 * s, 11.4 * s, 1.4 * s, s, 31, 12); pietre(c, 10.4 * s, 15 * s, 1.5 * s, s, 32, 14); edera(c, 3.4 * s, 15.4 * s, 1.3 * s, s, 33, 26); }
    merli(c, 0, .65 * s, LA * s, .65 * s, s); merli(c, 0, (LT - .65) * s, LA * s, (LT - .65) * s, s); merli(c, .65 * s, 0, .65 * s, LT * s, s); merli(c, (LA - .65) * s, 0, (LA - .65) * s, LT * s, s);
    c.fillStyle = '#a5a096'; c.fillRect(...M(LA / 2 - 2.1, -.1, 4.2, 2.6)); merli(c, (LA / 2 - 2.1) * s, 2.1 * s, (LA / 2 + 2.1) * s, 2.1 * s, s); if (fatti.mura) { c.fillStyle = '#8c2f2a'; for (const q of [-1.7, 1]) { c.fillRect(...M(LA / 2 + q, .1, .7, 1.4)); } c.fillStyle = '#e0bd5c'; for (const q of [-1.5, 1.2]) c.fillRect(...M(LA / 2 + q, .45, .3, .5)); }
    TORRI.forEach(([a, t], i) => (fatti.torri ? torre : mozza)(c, a * s, t * s, (TR - .02) * s, s, neve, i));
    if (!fatti.mura) for (const [a, t, r, k] of BRECCE) { c.fillStyle = '#5d5548'; macchia(c, a * s, t * s, r * .8 * s, k); c.fill(); pietre(c, a * s, t * s, r * s, s, k, 15); edera(c, (a + .5) * s, (t + .8) * s, r * 1.1 * s, s, k + 3, 30); } // brecce ed edera
    c.restore();
}
export function drawPavimento(c, X, Y, s) { // le lastre e le bitte del molo: sotto chi ci cammina
  { const [[x0, y0], [x1, y1]] = MOLO, l = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / l, v = (y1 - y0) / l; // giunti fra le lastre, bitte di ferro, un anello di pietra in fondo
    c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = Math.max(1, s * .05); for (let k = 1.2; k < l; k += 1.4) { c.beginPath(); c.moveTo(X(x0 + u * k - v * 1.4), Y(y0 + v * k + u * 1.4)); c.lineTo(X(x0 + u * k + v * 1.4), Y(y0 + v * k - u * 1.4)); c.stroke(); }
    for (let k = 3; k < l; k += 3.4) for (const q of [-1.2, 1.2]) { const x = X(x0 + u * k - v * q), y = Y(y0 + v * k + u * q); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x + s * .06, y + s * .08, s * .21, 0, 7); c.fill(); c.fillStyle = '#26282a'; c.beginPath(); c.arc(x, y, s * .2, 0, 7); c.fill(); c.fillStyle = '#4a4e51'; c.beginPath(); c.arc(x - s * .04, y - s * .05, s * .11, 0, 7); c.fill(); } }
}

// ---------- dentro: gli arredi del castello ----------
// (telescopio e macina non ci sono più: il posto resta, i salvataggi tengono il numero)
export const ARREDI = ['armatura', 'monete', 'botte', 'alambicco', 'scala_giu', 'scala_su', 'scala_torre', 'scala_terrazzo', 'statua', 'braciere', 'pozzo', 'stendardo', 'vasca', 'sarcofago', 'organo', 'portale', 'colonna', 'forziere', 'trono', 'telescopio', 'macina'];
const SI = new Set(ARREDI);
let acceso = false; // i bracieri della partita in corso
export const segnaBracieri = v => { acceso = v; };
export function drawArredoCastello(c, id, px, py, s, tx, ty) {
  if (!SI.has(id)) return false; const op = OPERA_DI[id]; if (!op || fatti[op]) return arredo(c, id, px, py, s, tx, ty);
  // rotto: di traverso, sbiadito, con le macerie addosso
  const h = hash(tx & 1023, ty & 1023, 1440), giu = id === 'trono' || id === 'armatura' || id === 'braciere' || id === 'alambicco';
  c.save(); c.translate(px + s * .5, py + s * .5); c.rotate(giu ? .5 + h * .9 : id === 'stendardo' ? (h - .5) * .7 : 0); arredo(c, id, -s * .5, -s * .5, s, tx, ty); c.restore();
  c.fillStyle = 'rgba(66,56,42,.45)'; if (id === 'pozzo') { c.beginPath(); c.arc(px + s * .5, py + s * .5, s * .7, 0, 7); c.fill(); pietre(c, px + s * .5, py + s * .5, s * .42, s * 1.1, 77, 10); return true; }
  c.fillRect(px, py, s, s); if (id === 'stendardo') { c.fillStyle = '#b9b1a1'; for (const k of [.2, .55]) { c.beginPath(); c.moveTo(px + s * k, py + s); c.lineTo(px + s * (k + .14), py + s * (.45 + h * .3)); c.lineTo(px + s * (k + .27), py + s); c.fill(); } return true; }
  if (id === 'trono') { trave(c, px + s * .4, py + s * .8, s * 3, s * .3, .35); pietre(c, px + s * .5, py + s, s * 1.2, s, 78, 13); } else { trave(c, px + s * .5, py + s * .5, s * 1.05, s * .13, h * 3); pietre(c, px + s * .5, py + s * .6, s * .45, s * .65, tx & 1023, 5); }
  return true;
}
function arredo(c, id, px, py, s, tx, ty) {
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
  }
  return true;
}
