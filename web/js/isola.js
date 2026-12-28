// L'Isola Viscontea, nell'Adda davanti a Pescarenico: un'isola vera, privata, abbandonata da sessant'anni. Una casa lunga e
// bassa, una torretta sulla punta sud che chiamavano «il Faro», un giardino di alberi enormi, e nessun ponte.
// Qui ci sono la forma, il giardino, i lavori con cui la si rimette a posto e il disegno; la logica sta in game.js.
// Tutte le misure sono in caselle (1 casella = 1 m), a partire dal centro dell'isola: x verso est, y verso sud.
import { hash, toKm, TILE } from './world.js';
import { EDIFICI, PORTE, SPECIALI, BOSCO, PORTONE, TEMPIETTO, MOLO, occupato, sulSentiero, siepe, SIEPI, drawRuota, drawColonne } from './castello.js';

export const ISOLA = [45.847036, 9.394533]; // il centro (lat, lon)
// la riva, come nella mappa vera: serve anche a riconoscere l'isola nei pezzi di mappa in arrivo
const RIVA = [[5, 16], [-20, -17], [-37, -29], [-40, -33], [-40, -36], [-41, -39], [-40, -42], [-37, -45], [-31, -46], [-24, -45], [-22, -46], [-20, -48], [-15, -48], [-12, -48], [-9, -46], [-7, -43], [-3, -40], [3, -39],
  [14, -35], [18, -32], [22, -25], [24, -20], [23, -15], [23, -10], [25, -6], [31, -1], [31, 2], [34, 11], [34, 19], [41, 40], [41, 44], [40, 46], [37, 47], [34, 47], [29, 45], [16, 26], [12, 24]];
const CASA = [[27.5, 13.9], [21.4, 16.6], [32.2, 41], [38.3, 38.4]], FARO = [[35.7, 46.9], [33.8, 46.2], [32.7, 44.2], [33, 42], [34.8, 40.6], [38.1, 40.9], [39.4, 43.5], [38.7, 45.6]];
const chiudi = p => [...p, p[0]];
let C = null;
export const centro = () => { if (!C) { const [x, y] = toKm(ISOLA[1], ISOLA[0]); C = [Math.round(x / TILE), Math.round(y / TILE)]; } return C; };
const qui = p => p.map(([x, y]) => [x + centro()[0], y + centro()[1]]);
export function pip(ring, x, y) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
export const suIsola = (x, y) => { const [cx, cy] = centro(); x -= cx; y -= cy; return x > -45 && x < 45 && y > -52 && y < 52 && pip(RIVA, x, y); };
export const distIsola = (x, y) => Math.hypot(x - centro()[0], y - centro()[1]);
const seg = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const lungoRiva = (x, y) => { let d = 1e9; for (let i = 0, j = RIVA.length - 1; i < RIVA.length; j = i++) d = Math.min(d, seg(x, y, RIVA[j], RIVA[i])); return d; };

// ---------- nella mappa ----------
// Un pezzo di mappa in arrivo: l'edificio grande diventa la casa dell'isola, quello tondo il Faro. Se nei dati mancano, o manca
// l'isola in mezzo al fiume, si aggiungono: il posto c'è sempre.
export function isolaPezzo(t, T) {
  const [cx, cy] = centro(), x0 = t.tile[0] * T, y0 = t.tile[1] * T, mid = r => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of r) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [(a + c) / 2, (b + d) / 2]; };
  for (const w of t.water) if (w[0] === 'area' && pip(w[1], cx, cy) && !w[2]?.some(h => pip(h, cx, cy))) (w[2] ||= []).push(chiudi(qui(RIVA)));
  const B = t.buildings.filter(b => !SPECIALI.has(b[0]) && suIsola(...mid(b[1]))).sort((a, b) => b[2] - a[2]);
  if (B.length) { B[0][0] = 'isola'; for (const b of B.slice(1)) b[0] = b === B[1] ? 'faro' : 'box'; }
  const mia = cx >= x0 && cx < x0 + T && cy >= y0 && cy < y0 + T;
  if (mia && !B.length) t.buildings.push(['isola', chiudi(qui(CASA)), 178]);
  if (mia && B.length < 2) t.buildings.push(['faro', chiudi(qui(FARO)), 35]);
  if (mia) for (const [k, p, a] of EDIFICI) t.buildings.push([k, chiudi(qui(p)), a]); // il castello, l'osservatorio, il mulino (castello.js)
}
export const guardaGiardino = k => k === 'isola' ? [-.5, -.87] : k === 'faro' ? [-1, .1] : PORTE[k] || null; // da che parte sta la porta: qui non ci sono strade

export const portaQui = k => k === 'castello' ? qui([PORTONE])[0] : null; // un punto preciso, dove la facciata è fatta di più pezzi

// il giardino: dove passano i vialetti, dove vanno l'orto, la tettoia dei cavalli, i pannelli e il pontile
export const ORTO = { x: 6, y: -22, w: 3, h: 2 }, STALLA = { x: -15, y: -40, w: 8, h: 4 }, PANNELLI = [[17, 11], [15, 9]], PONTILE = [[29, 4], [45, 1]];
// i recinti del pascolo e del pollaio (varco: le caselle del cancello, sul lato di sotto), i meli, l'aiuola delle erbe
export const PASCOLO = { x: -27, y: -43, w: 24, h: 14, varco: [20, 22] }, POLLAIO = { x: -16, y: -26, w: 7, h: 5 }, FRUTTETO = { x: -6, y: -16, w: 12, h: 9 }, ERBE = { x: 12, y: -21, w: 4, h: 2 };
export const MELI = [0, 1, 2, 3, 4, 5].map(i => [FRUTTETO.x + 2 + (i % 3) * 4, FRUTTETO.y + 2 + (i / 3 | 0) * 5]);
export const inZona = (r, x, y, m = 0) => { const [cx, cy] = centro(); return x >= cx + r.x - m && x < cx + r.x + r.w + m && y >= cy + r.y - m && y < cy + r.y + r.h + m; };
export const recinto = r => { const out = []; for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if ((!i || !j || i === r.w - 1 || j === r.h - 1) && !(r.varco && j === r.h - 1 && i >= r.varco[0] && i <= r.varco[1])) out.push([r.x + i, r.y + j]); return out; };
let bordi = null; // le caselle di quei due recinti: lo steccato lo disegna drawIsola, tutto d'un pezzo
export const suRecinto = (tx, ty) => { if (!suIsola(tx, ty)) return false; const [cx, cy] = centro(); return (bordi ||= new Set([PASCOLO, POLLAIO].flatMap(recinto).map(String))).has((tx - cx) + ',' + (ty - cy)); };
// quello che l'isola dà da sola, un pezzo ogni tanti minuti, fino a un massimo che aspetta te
export const RACCOLTI = {
  uova: { da: 'pollaio', r: POLLAIO, n: 'Raccogli le uova', p: ['uovo', 'uova'], ogni: 480, max: 9, ab: 'allevamento' },
  latte: { da: 'pascolo', r: PASCOLO, n: 'Mungi le capre', p: ['bottiglia di latte', 'bottiglie di latte'], ogni: 720, max: 2, vuoti: 'bottiglia', ab: 'allevamento' },
  mela: { da: 'frutteto', r: FRUTTETO, n: 'Raccogli le mele', p: ['mela', 'mele'], ogni: 360, max: 12, ab: 'coltivazione' },
  erbe_med: { da: 'erbe', r: ERBE, n: 'Taglia le erbe medicinali', p: ['mazzetto', 'mazzetti'], ogni: 960, max: 5, ab: 'coltivazione' },
};
const VIALI = [[[23, 13], [18, 5], [11, -10], [5, -19], [-6, -31], [-11, -34]], [[18, 5], [30, 4]], [[23, 13], [16, 18], [19, 27], [31, 43]]];
const liberi = (x, y) => VIALI.every(v => v.every((p, i) => !i || seg(x, y, v[i - 1], p) > 2.6)) && [ORTO, STALLA, POLLAIO, FRUTTETO, ERBE].every(r => x < r.x - 3 || x > r.x + r.w + 3 || y < r.y - 3 || y > r.y + r.h + 3) && seg(x, y, [24.5, 15], [35, 40]) > 6.5 && Math.hypot(x - 36, y - 43) > 6 && PANNELLI.every(([a, b]) => Math.hypot(x - a, y - b) > 4);
const nelPascolo = (x, y) => x > PASCOLO.x + 2 && x < PASCOLO.x + PASCOLO.w - 2 && y > PASCOLO.y + 2 && y < PASCOLO.y + PASCOLO.h - 2; // il bosco entra anche qui, più rado: le bestie pascolano fra i tronchi, lo steccato resta libero
const bosca = (x, y) => VIALI.every(v => v.every((p, i) => !i || seg(x, y, v[i - 1], p) > 1.5)) && (Math.abs(x - PASCOLO.x - PASCOLO.w / 2) > PASCOLO.w / 2 + 1 || Math.abs(y - PASCOLO.y - PASCOLO.h / 2) > PASCOLO.h / 2 + 1 || nelPascolo(x, y) && (x > STALLA.x + STALLA.w + 1.5 || x < STALLA.x - 1.5 || y > STALLA.y + STALLA.h + 1.5)) && [POLLAIO, FRUTTETO].every(r => x < r.x - 1 || x > r.x + r.w + 1 || y < r.y - 1 || y > r.y + r.h + 1) && seg(x, y, [24.5, 15], [35, 40]) > 4.9 && Math.hypot(x - 36, y - 43) > 5.2 && PANNELLI.every(([a, b]) => Math.hypot(x - a, y - b) > 4);
let alberi = null; // i grandi alberi del giardino: solo dove il gioco ne riconosce uno (vedi `grande` in casetta.js), ben distanti
function piante() {
  if (alberi) return alberi; const [cx, cy] = centro(), S = [];
  for (let y = -46; y <= 44; y++) for (let x = -40; x <= 40; x++) if (hash(cx + x, cy + y, 1301) < .025 && pip(RIVA, x + .5, y + .5) && lungoRiva(x + .5, y + .5) > 2.4 && liberi(x + .5, y + .5)) S.push([hash(cx + x, cy + y, 1311), x, y]);
  const out = []; for (const [, x, y] of S.sort((a, b) => a[0] - b[0])) if (!out.some(q => Math.hypot(q[0] - x, q[1] - y) < 7.5)) out.push([x, y]);
  // via quelli dove ora c'è una costruzione. La scelta qui sopra resta quella di sempre: gli alberi delle partite in corso non si spostano
  const V = out.filter(([x, y]) => !occupato(x + .5, y + .5, 2) && !sulSentiero(x + .5, y + .5, 2.2)), F = [];
  for (let y = -46; y <= 46; y++) for (let x = -42; x <= 40; x++) if (BOSCO(x, y) && bosca(x + .5, y + .5) && pip(RIVA, x + .5, y + .5) && lungoRiva(x + .5, y + .5) > 1.3 && !occupato(x + .5, y + .5, 1.4) && !sulSentiero(x + .5, y + .5, 1.5)) F.push([hash(hash(x, y, 1408) * 1e6 | 0, x * 7 + y * 31, 1409), x, y]);
  for (const [, x, y] of F.sort((a, b) => a[0] - b[0])) if (!V.some(q => Math.hypot(q[0] - x, q[1] - y) < (nelPascolo(x + .5, y + .5) ? 1.45 + hash(y, x, 1415) * .8 : hash(y, x, 1414) < .75 ? 1.42 : 2.1))) V.push([x, y]); // il bosco: fitto, con qualche radura
  return alberi = new Set(V.map(q => (cx + q[0]) + ',' + (cy + q[1])));
}
// terreno e piante di una casella dell'isola: [g, o]
export function suolo(tx, ty, G, O, S) {
  const [cx, cy] = centro(), x = tx - cx + .5, y = ty - cy + .5, d = lungoRiva(x, y), h = hash(tx, ty, 1312);
  const q = siepe(tx - cx, ty - cy); if (q) return q === '#' ? [G.GRASS, O.HEDGE] : [G.GRAVEL, q === '*' ? S('statua') : 0];
  if (piante().has(tx + ',' + ty)) return [G.GRASS, O.TREE];
  if (Math.hypot(x - TEMPIETTO.x, y - TEMPIETTO.y) < TEMPIETTO.r) return [G.CONC, 0];
  if (sulSentiero(x, y)) return [G.GRAVEL, 0];
  if (VIALI.some(v => v.some((p, i) => i && seg(x, y, v[i - 1], p) < 1))) return [G.GRAVEL, 0];
  if (d < 1.1) return [G.GRAVEL, h < .06 ? O.ROCK : h < .16 ? O.BUSH : 0];
  if (occupato(x, y, 1)) return [G.GRASS, 0];
  if (BOSCO(x, y)) return [G.GRASS, h < .1 ? O.BUSH : h > .985 ? O.ROCK : 0];
  return [G.GRASS, d < 3 && h < .2 && liberi(x, y) ? O.BUSH : h < .012 && liberi(x, y) ? O.BUSH : 0];
}

// ---------- i lavori ----------
// in: materiali; att: attrezzi; mins: quanto ci vuole; dopo: cosa serve prima; dentro: [x, y, cosa] nella pianta della casa
// (piante.js), dove cosa è una casella di O oppure 's:' e una struttura; vuoti: i contenitori nascono vuoti
export const RECUPERO = { asse: 8, chiodi: 14, mattoni: 4, sasso: 6, rottame: 5, vetro: 2 };
export const OPERE = {
  sgombero: { n: 'Sgombera le macerie', in: {}, att: ['pala'], mins: 150, d: 'Calcinacci, travi marce, sessant\'anni di foglie. Metti da parte quello che si può riusare: assi, chiodi, mattoni, rottami.' },
  tetto: { n: 'Ripara il tetto', in: { asse: 10, chiodi: 24, plastica: 2 }, att: ['martello'], mins: 240, dopo: ['sgombero'], d: 'Travi nuove e teli sotto le tegole. La ricaduta resta fuori, e così la pioggia.' },
  infissi: { n: 'Porta, finestre e imposte', in: { asse: 5, chiodi: 10, vetro: 4 }, att: ['martello'], mins: 150, dopo: ['sgombero'], d: 'Vetri interi e imposte che chiudono: il caldo resta dentro e la porta tiene.' },
  camino: { n: 'Il camino del soggiorno', in: { mattoni: 6, cemento: 1 }, att: ['martello'], mins: 180, dopo: ['tetto'], d: 'La canna fumaria è crollata: la rifai in mattoni. Con gli infissi a posto scalda tutta la casa.', dentro: [[19, 11, 's:camino']] },
  camere: { n: 'Le camere', in: { asse: 8, chiodi: 16, stoffa: 6, coperta: 2 }, att: ['martello'], mins: 180, dopo: ['tetto'], d: 'Due letti matrimoniali veri, armadi e cassettiere. Si dorme meglio che in qualunque altro posto.',
    dentro: [[1, 1, 'BED'], [2, 1, 'BED'], [1, 2, 'BED'], [2, 2, 'BED'], [5, 1, 'CASSETTO'], [7, 1, 'ARMADIO'], [14, 1, 'BED'], [15, 1, 'BED'], [14, 2, 'BED'], [15, 2, 'BED'], [19, 1, 'ARMADIO'], [19, 4, 'CASSETTO']] },
  cucina: { n: 'La cucina', in: { rottame: 8, viti: 4, tubo: 1, asse: 4 }, att: ['martello'], mins: 180, dopo: ['tetto'], d: 'Una stufa a legna di ghisa, un tavolo per quattro, la dispensa.',
    dentro: [[1, 12, 's:stufa'], [7, 9, 'DISPENSA'], [7, 10, 'DISPENSA'], [4, 11, 'TABLE'], [4, 12, 'TABLE'], [3, 11, 'SEDIA'], [5, 11, 'SEDIA'], [3, 12, 'SEDIA'], [5, 12, 'SEDIA']] },
  acqua: { n: 'Cisterna e lavello', in: { mattoni: 3, sasso: 10, tubo: 2, filtro: 1 }, att: ['martello'], mins: 210, dopo: ['sgombero'], d: 'Rimetti in funzione la cisterna sotto casa: 400 litri. L\'acqua del fiume passa in un filtro di ghiaia, sabbia e carbone. Si pompa a mano.', dentro: [[1, 10, 'LAVELLO']] },
  bagno: { n: 'Il bagno', in: { tubo: 2, viti: 4, lamiera: 1, stoffa: 1 }, att: ['chiave_inglese'], mins: 150, dopo: ['acqua'], d: 'Una doccia, il water che scarica, uno specchio. Con il fuoco acceso, o con la corrente, l\'acqua è calda.', dentro: [[9, 1, 'DOCCIA'], [12, 1, 'WC'], [12, 3, 'BAGNO'], [9, 3, 'LAVELLO']] },
  corrente: { n: 'L\'impianto elettrico', in: { cavi: 5, lampadina: 3 }, att: ['cacciavite'], mins: 150, dopo: ['tetto'], d: 'Cavi nuovi, un quadro, una lampada a basso consumo in ogni stanza. Poi serve qualcosa che dia corrente.', dentro: [[1, 6, 'QUADRO']] },
  pannelli: { n: 'Due impianti solari', in: { pannello: 2, inverter: 2, batt_auto: 2, cavi: 3 }, att: ['chiave_inglese'], mins: 150, dopo: ['corrente'], d: 'In giardino, a mezzogiorno, con le batterie per la notte. Silenziosi: nessuno li sente.' },
  pompa: { n: 'La pompa elettrica', in: { motore: 1, tubo: 1, cavi: 1 }, att: ['chiave_inglese'], mins: 90, dopo: ['acqua', 'corrente'], d: 'Quando c\'è corrente la cisterna si riempie da sola: 90 litri all\'ora.' },
  lavanderia: { n: 'La lavatrice', in: { motore: 1, lamiera: 1, viti: 4, tubo: 1 }, att: ['chiave_inglese'], mins: 90, dopo: ['bagno', 'corrente'], d: 'Vestiti puliti e asciutti in un\'ora.', dentro: [[9, 4, 'LAVATRICE']] },
  magazzino: { n: 'Il magazzino', in: { asse: 10, chiodi: 16 }, att: ['martello'], mins: 120, dopo: ['tetto'], d: 'Quattro casse e tre scaffali: tutta la tua roba in un posto solo, all\'asciutto.', dentro: [[21, 1, 's:cassa'], [22, 1, 's:cassa'], [23, 1, 's:cassa'], [21, 4, 's:cassa'], [27, 1, 'SCAFFALE'], [27, 2, 'SCAFFALE'], [27, 3, 'SCAFFALE']] },
  officina: { n: 'L\'officina', in: { asse: 6, chiodi: 8, rottame: 4 }, att: ['martello', 'sega'], mins: 120, dopo: ['sgombero'], d: 'Un banco da lavoro vero e due pareti di attrezzi: qui costruisci tutto quello che chiede un banco.', dentro: [[21, 11, 's:banco'], [27, 9, 'ATTREZZI'], [27, 10, 'ATTREZZI']] },
  salotto: { n: 'Il salotto e la veranda', in: { asse: 5, chiodi: 10, stoffa: 6 }, att: ['martello'], mins: 120, dopo: ['tetto'], d: 'I divani davanti al camino, la libreria, le poltrone in veranda da cui si vede arrivare chiunque.',
    dentro: [[16, 13, 'SOFA'], [17, 13, 'SOFA'], [9, 9, 'LIBRERIA'], [10, 9, 'LIBRERIA'], [11, 11, 'TABLE'], [10, 11, 'SEDIA'], [12, 11, 'SEDIA'], [4, 15, 'TABLE'], [3, 15, 'SEDIA'], [5, 15, 'SEDIA'], [1, 15, 'PIANTA'], [27, 15, 'PIANTA']] },
  musica: { n: 'Il grammofono', in: { rottame: 2, viti: 3 }, att: ['cacciavite'], mins: 60, dopo: ['salotto'], d: 'Era in cantina, sotto un telo, con quattro dischi. A manovella: non vuole corrente.', dentro: [[9, 13, 's:grammofono']] },
  orto: { n: 'L\'orto', in: { semi: 4, terra: 8, asse: 4 }, att: ['pala'], mins: 150, d: 'Sei aiuole rialzate con terra pulita. Danno verdura ogni tre giorni.' },
  serra: { n: 'La serra', in: { vetro: 6, plastica: 3, asse: 6, chiodi: 12 }, att: ['martello'], mins: 180, dopo: ['orto'], d: 'Vetro e teli sopra le aiuole: niente gelo, niente cenere, e cresce nella metà del tempo.' },
  erbe: { n: 'L\'aiuola delle erbe', in: { semi: 2, terra: 4, sasso: 6 }, att: ['pala'], mins: 90, d: 'Achillea, salvia e piantaggine dentro un bordo di sassi: medicine fresche, sempre a portata di mano.' },
  frutteto: { n: 'Il frutteto', in: { concime: 1, corda: 1 }, att: ['sega'], mins: 180, d: 'Sei vecchi meli soffocati dai rovi. Li poti, li leghi ai tutori e tornano a dare mele.' },
  pascolo: { n: 'Il pascolo', in: { asse: 14, chiodi: 28, semi: 3 }, att: ['martello'], mins: 270, d: 'Uno steccato intorno alla tettoia ed erba seminata: i cavalli pascolano e si saziano da soli. Le due capre inselvatichite dell\'isola ci entrano da sé, e danno latte.' },
  pollaio: { n: 'Il pollaio', in: { rete: 1, asse: 6, chiodi: 12, semi: 1 }, att: ['martello'], mins: 150, d: 'Fra i cespugli razzolano ancora le galline dell\'ultimo custode. Con un riparo e un po\' di becchime tornano: tre uova al giorno.' },
  stalla: { n: 'La tettoia dei cavalli', in: { asse: 12, chiodi: 24, fieno: 4 }, att: ['martello'], mins: 210, d: 'Un tetto, l\'abbeveratoio e la mangiatoia: sull\'isola i cavalli mangiano e bevono da soli.' },
  pontile: { n: 'Il pontile', in: { asse: 12, chiodi: 24, corda: 2, legno: 4 }, att: ['martello'], mins: 240, d: 'Sedici metri nell\'acqua, verso Pescarenico: ci ormeggi il kayak e anche un barcone, e i cavalli ci scendono.' },
  difesa: { n: 'Difese sulla riva', in: { filo_spinato: 3, corda: 2, rottame: 4 }, att: ['martello'], mins: 150, d: 'Filo spinato fra i cespugli e barattoli appesi alle corde: nessuno mette piede sull\'isola senza che tu lo senta.' },
};
export const ACQUA_MAX = 400, FIENO_MAX = 40;
// i calcinacci di quando ci arrivi, nella pianta della casa
export const MACERIE = [[3, 2], [6, 3], [2, 4], [10, 2], [12, 4], [15, 3], [18, 2], [22, 2], [25, 3], [26, 1], [5, 6], [14, 7], [20, 6], [25, 7], [2, 10], [6, 12], [10, 12], [13, 11], [18, 10], [16, 13], [23, 12], [26, 10], [7, 16], [20, 15]];

// ---------- disegno ----------
// quello che nella mappa non c'è: i buchi nel tetto, la tettoia, la serra, il filo spinato. I: st.isola; b: la casa; io(x, y, r): ci sei sotto?
let fatti = null; // i lavori della partita in corso, per chi disegna gli interni
export const segnaFatti = I => { fatti = I?.up; }, rifatta = id => !!fatti?.[id];
// un animale che gironzola: sta fermo, poi va in un altro punto del suo recinto
function gira(k, r, t) {
  const T = 9 + k % 3, i = Math.floor(t / T + k * .37), f = Math.min(1, (t / T + k * .37 - i) * 2.2), P = q => [r.x + 1.6 + hash(q, k, 1320) * (r.w - 3.2), r.y + 1.6 + hash(q, k, 1321) * (r.h - 3.2)], a = P(i), z = P(i + 1);
  return { x: a[0] + (z[0] - a[0]) * f, y: a[1] + (z[1] - a[1]) * f, dir: Math.atan2(z[1] - a[1], z[0] - a[0]), moving: f < 1, walk: t };
}
function steccato(c, r, X, Y, s, alto) { // pali e due traverse; il cancello aperto
  const palo = (x, y) => { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(X(x) - s * .07, Y(y) - s * .02, s * .28, s * .24); c.fillStyle = '#7d5f3f'; c.fillRect(X(x) - s * .12, Y(y) - s * .12, s * .24, s * .24); c.fillStyle = '#a07d55'; c.fillRect(X(x) - s * .12, Y(y) - s * .12, s * .24, s * .08); };
  const x0 = r.x + .5, y0 = r.y + .5, x1 = r.x + r.w - .5, y1 = r.y + r.h - .5, v = r.varco, L = [[x0, y0, x1, y0], [x0, y0, x0, y1], [x1, y0, x1, y1], ...v ? [[x0, y1, r.x + v[0], y1], [r.x + v[1] + 1, y1, x1, y1]] : [[x0, y1, x1, y1]]];
  for (const [a, b, d, e] of L) { const o = b === e;
    if (alto) { c.strokeStyle = 'rgba(190,196,200,.4)'; c.lineWidth = Math.max(.6, s * .03); c.beginPath(); for (let q = 0; q < (o ? d - a : e - b); q += .3) { o ? (c.moveTo(X(a + q), Y(b) - s * .16), c.lineTo(X(a + q + .15), Y(b) + s * .16)) : (c.moveTo(X(a) - s * .16, Y(b + q)), c.lineTo(X(a) + s * .16, Y(b + q + .15))); } c.stroke(); }
    for (const k of [-.07, .07]) { c.strokeStyle = k < 0 ? '#94704a' : '#6f5236'; c.lineWidth = Math.max(1.2, s * .08); c.beginPath(); c.moveTo(X(a) + (o ? 0 : k * s), Y(b) + (o ? k * s : 0)); c.lineTo(X(d) + (o ? 0 : k * s), Y(e) + (o ? k * s : 0)); c.stroke(); }
    const n = Math.max(1, Math.round((o ? d - a : e - b) / 2.4)); for (let k = 0; k <= n; k++) palo(a + (d - a) * k / n, b + (e - b) * k / n); }
  if (v) { const a = r.x + v[0]; c.save(); c.translate(X(a), Y(y1)); c.rotate(1.15); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, s * .1, s * 2.6, s * .14); c.fillStyle = '#94704a'; c.fillRect(0, -s * .1, s * 2.6, s * .08); c.fillRect(0, s * .06, s * 2.6, s * .08); c.restore(); }
}
function drawVivo(c, X, Y, s, up, io, snow, bestia) { // aiuola, meli, recinti, capre e galline
  const [cx, cy] = centro(), t = performance.now() / 1000;
  if (up.erbe) { const { x, y, w, h } = ERBE; c.fillStyle = '#4a3a2a'; c.beginPath(); c.roundRect(X(x), Y(y), w * s, h * s, s * .4); c.fill();
    for (let j = 0; j < h * 3; j++) for (let i = 0; i < w * 3; i++) { const k = hash(i, j, 1322), u = X(x + .3 + i / 3 + k * .1), v = Y(y + .28 + j / 3); c.fillStyle = ['#6f8f5a', '#8aa57a', '#557a48'][(i / 4 | 0) % 3]; c.beginPath(); c.arc(u, v, s * (.13 + k * .05), 0, 7); c.fill(); if (k > .6) { c.fillStyle = i < 4 ? '#f1ecd8' : '#a58ac8'; c.beginPath(); c.arc(u, v - s * .04, s * .05, 0, 7); c.fill(); } }
    const n = 22; for (let k = 0; k < n; k++) { const p = k / n * 2 * (w + h), [u, v] = p < w ? [p, 0] : p < w + h ? [w, p - w] : p < 2 * w + h ? [2 * w + h - p, h] : [0, 2 * (w + h) - p]; c.fillStyle = k & 1 ? '#8d8a84' : '#a3a09a'; c.beginPath(); c.ellipse(X(x + u), Y(y + v), s * .2, s * .15, k, 0, 7); c.fill(); } }
  if (up.pascolo) { const r = PASCOLO; c.save(); c.globalAlpha = .3 * (1 - (snow || 0)); c.fillStyle = '#7fae4a'; for (let j = 1; j < r.h - 1; j++) for (let i = 1; i < r.w - 1; i++) { const k = hash(i, j, 1323); if (k < .55) { c.fillRect(X(r.x + i + k), Y(r.y + j + .2), s * .07, s * .3); c.fillRect(X(r.x + i + k * 1.4), Y(r.y + j + .5), s * .07, s * .26); } } c.restore();
    for (const k of [1, 2]) { const p = gira(k, { x: r.x, y: r.y + 1, w: r.w - 6, h: r.h - 1 }, t); bestia(X(p.x), Y(p.y), { ...p, type: 'capra', coat: k === 1 ? .1 : .5, id: k }); }
    c.save(); c.beginPath(); for (const [x, y] of RIVA) c.lineTo(X(x), Y(y)); c.clip(); steccato(c, r, X, Y, s); c.restore(); } // nell'angolo a nord-est chiude la riva
  if (up.pollaio) { const r = POLLAIO; for (const k of [3, 4, 5, 6]) { const p = gira(k, { x: r.x + 1.6, y: r.y, w: r.w - 1.6, h: r.h }, t); bestia(X(p.x), Y(p.y), { ...p, type: 'gallina', coat: k % 3 / 3 + .1, id: k }); }
    const x = X(r.x + .8), y = Y(r.y + .9), w = s * 1.7, h = s * 2.2; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + s * .14, y + s * .18, w, h); for (let k = 0; k < 6; k++) { c.fillStyle = k < 3 ? '#8c4a35' : '#743b2a'; c.fillRect(x + w * k / 6, y, w / 6 + .5, h); } if (snow) { c.fillStyle = `rgba(240,244,248,${Math.min(.85, snow * 1.3)})`; c.fillRect(x, y, w, h); } c.fillStyle = '#4e281c'; c.fillRect(x + w / 2 - s * .05, y, s * .1, h);
    c.fillStyle = '#7d5f3f'; c.fillRect(x + w, y + h * .55, s * .5, s * .32); steccato(c, r, X, Y, s, true); }
  if (up.frutteto) for (const [mx, my] of MELI) { const u = X(mx + .5), v = Y(my + .5), k = hash(mx, my, 1324), R = s * (1.45 + k * .3);
    c.save(); c.fillStyle = 'rgba(0,0,0,.26)'; c.beginPath(); c.ellipse(u + s * .25, v + s * .35, R, R * .95, 0, 0, 7); c.fill(); c.fillStyle = '#5a4430'; c.beginPath(); c.arc(u, v, s * .22, 0, 7); c.fill(); c.globalAlpha = io(cx + mx + .5, cy + my + .5, 2.2) ? .4 : 1;
    for (const [g, q, m] of [['#4c6b2f', 1, 9], ['#5f8239', .72, 7], ['#75994a', .42, 5]]) { c.fillStyle = g; for (let i = 0; i < m; i++) { const a = i / m * 6.283 + k * 6, d = R * q * .62; c.beginPath(); c.arc(u + Math.cos(a) * d - s * .06, v + Math.sin(a) * d - s * .08, R * q * .4, 0, 7); c.fill(); } }
    for (let i = 0; i < 11; i++) { const a = hash(i, mx, 1325) * 6.283, d = R * (.25 + hash(i, my, 1326) * .6); c.fillStyle = i % 3 ? '#c8372c' : '#dd8a35'; c.beginPath(); c.arc(u + Math.cos(a) * d, v + Math.sin(a) * d, s * .1, 0, 7); c.fill(); }
    if (snow) { c.fillStyle = `rgba(240,244,248,${snow * .45})`; c.beginPath(); c.arc(u, v, R * .8, 0, 7); c.fill(); } c.restore(); }
}
export function drawIsola(c, r, I, b, io, snow, bestia) {
  const [cx, cy] = centro(), s = r.s, X = x => (x + cx) * s - r.ox, Y = y => (y + cy) * s - r.oy, up = I?.up || {};
  drawRuota(c, X, Y, s); drawColonne(c, X, Y, s, (x, y, d) => io(x + cx, y + cy, d));
  c.save();
  if (b && !up.tetto) { // il tetto sfondato: si vedono le travi
    const p = b.poly.slice(0, 4), l = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), corto = l < 12, [o, u, v] = corto ? [p[0], p[2], p[1]] : [p[0], p[1], p[3]], at = (i, j) => corto ? [p[0][0] + (p[3][0] - p[0][0]) * i + (p[1][0] - p[0][0]) * j, p[0][1] + (p[3][1] - p[0][1]) * i + (p[1][1] - p[0][1]) * j] : [o[0] + (u[0] - o[0]) * i + (v[0] - o[0]) * j, o[1] + (u[1] - o[1]) * i + (v[1] - o[1]) * j], G = q => [q[0] * s - r.ox, q[1] * s - r.oy];
    for (const [i, j, w, h] of [[.16, .2, .11, .34], [.44, .52, .15, .3], [.75, .16, .1, .42]]) {
      c.fillStyle = '#17120e'; c.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, q = .75 + hash(k, i * 100 | 0, 1313) * .5, [x, y] = G(at(i + w / 2 + Math.cos(a) * w / 2 * q, j + h / 2 + Math.sin(a) * h / 2 * q)); k ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.fill(); c.lineWidth = s * .12; c.strokeStyle = 'rgba(60,34,22,.9)'; c.stroke();
      c.strokeStyle = '#5a4028'; c.lineWidth = s * .16; for (const k of [.3, .62]) { c.beginPath(); c.moveTo(...G(at(i + w * k, j + h * .06))); c.lineTo(...G(at(i + w * (k + .06), j + h * .94))); c.stroke(); } }
  }
  drawVivo(c, X, Y, s, up, io, snow, bestia);
  if (up.serra) { const { x, y, w, h } = ORTO, x0 = X(x - .4), y0 = Y(y - .4), W = (w + .8) * s, H = (h + .8) * s; // vetri inclinati, col colmo in mezzo
    c.fillStyle = 'rgba(190,220,225,.34)'; c.fillRect(x0, y0, W, H); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x0, y0, W, H / 2);
    if (snow) { c.fillStyle = `rgba(240,244,248,${snow * .5})`; c.fillRect(x0, y0, W, H); }
    c.strokeStyle = '#e4e6e2'; c.lineWidth = Math.max(1.5, s * .09); c.strokeRect(x0, y0, W, H); c.lineWidth = Math.max(1, s * .05); c.beginPath(); for (let k = 1; k < 5; k++) { c.moveTo(x0 + W * k / 5, y0); c.lineTo(x0 + W * k / 5, y0 + H); } c.moveTo(x0, y0 + H / 2); c.lineTo(x0 + W, y0 + H / 2); c.stroke(); }
  if (up.stalla) { const { x, y, w, h } = STALLA, x0 = X(x), y0 = Y(y), W = w * s, H = h * s;
    const n = Math.min(5, Math.ceil((I.hay || 0) / 6)); for (let k = 0; k < n; k++) { const a = X(x + 4.2 + (k % 3) * 1.15), q = Y(y + .3 + (k / 3 | 0) * .8); c.fillStyle = '#b8953f'; c.beginPath(); c.roundRect(a, q, s, s * .7, s * .12); c.fill(); c.strokeStyle = '#8a6a28'; c.lineWidth = Math.max(1, s * .05); c.strokeRect(a + s * .3, q, s * .4, s * .7); }
    c.globalAlpha = io(cx + x + w / 2, cy + y + h / 2, 5) ? .28 : 1; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x0 + s * .2, y0 + s * .3, W, H);
    for (let k = 0; k < h * 2; k++) { c.fillStyle = ['#7a5a3a', '#6f5134', '#836241'][hash(k, 3, 1314) * 3 | 0]; c.fillRect(x0 - s * .2, y0 - s * .2 + k * (H + s * .4) / (h * 2), W + s * .4, (H + s * .4) / (h * 2) - Math.max(1, s * .04)); }
    c.fillStyle = 'rgba(255,240,210,.1)'; c.fillRect(x0 - s * .2, y0 - s * .2, W + s * .4, H / 2); c.fillStyle = 'rgba(20,12,6,.5)'; c.fillRect(x0 - s * .2, y0 + H / 2 - s * .06, W + s * .4, s * .12);
    if (snow) { c.fillStyle = `rgba(240,244,248,${Math.min(.85, snow * 1.3)})`; c.fillRect(x0 - s * .2, y0 - s * .2, W + s * .4, H + s * .4); } c.globalAlpha = 1; }
  if (up.difesa) { c.lineWidth = Math.max(1, s * .05); // le spire lungo la riva, con un varco al pontile
    for (let i = 0, j = RIVA.length - 1; i < RIVA.length; j = i++) { const [a, d] = [RIVA[j], RIVA[i]], l = Math.hypot(d[0] - a[0], d[1] - a[1]); for (let q = .4; q < l; q += .8) { const x = a[0] + (d[0] - a[0]) * q / l, y = a[1] + (d[1] - a[1]) * q / l; if (seg(x, y, ...PONTILE) < 3) continue; const u = X(x * .985), v = Y(y * .985); if (u < -s || v < -s || u > c.canvas.width + s || v > c.canvas.height + s) continue;
      c.strokeStyle = '#a9aeb2'; c.beginPath(); c.arc(u, v, s * .3, 0, 6.283); c.stroke(); if ((q * 10 | 0) % 48 < 8) { c.fillStyle = '#b5743a'; c.fillRect(u - s * .1, v - s * .16, s * .2, s * .32); } } } }
  c.restore();
}
export function drawGrammofono(c, px, py, s) { // mobiletto, piatto col disco, tromba d'ottone
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(px + s * .1, py + s * .14, s * .84, s * .84); c.fillStyle = '#5b3521'; c.fillRect(px + s * .05, py + s * .06, s * .86, s * .86); c.fillStyle = '#744628'; c.fillRect(px + s * .1, py + s * .11, s * .76, s * .76);
  const x = px + s * .42, y = py + s * .56; c.fillStyle = '#151515'; c.beginPath(); c.arc(x, y, s * .28, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = Math.max(.6, s * .02); for (const r of [.22, .16]) { c.beginPath(); c.arc(x, y, s * r, 0, 7); c.stroke(); } c.fillStyle = '#b3352c'; c.beginPath(); c.arc(x, y, s * .09, 0, 7); c.fill();
  c.fillStyle = '#d9ab4a'; c.beginPath(); c.moveTo(px + s * .6, py + s * .46); c.lineTo(px + s * .52, py + s * .02); c.quadraticCurveTo(px + s * .82, py - s * .1, px + s * .98, py + s * .22); c.closePath(); c.fill(); c.fillStyle = '#8f6a22'; c.beginPath(); c.ellipse(px + s * .76, py + s * .09, s * .25, s * .1, .42, 0, 7); c.fill(); c.fillStyle = '#f0cf7e'; c.fillRect(px + s * .6, py + s * .4, s * .05, s * .14);
}
