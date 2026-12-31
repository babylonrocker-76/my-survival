// I luoghi della storia che nessuno ti sa indicare: il centro di accoglienza, il centro grande a nord, i bunker e il rifugio dove è andata la famiglia. Nessuno ne dice il nome: si sa
// solo che stanno in una certa zona, un cerchio sulle mappe, e ogni indizio trovato lungo la strada la stringe, finché il posto è certo.
// Qui ci sono gli indizi, i testi e quanto è larga la zona; quando un indizio si trova lo decide game.js ("GLI INDIZI").
// st.indizi = { centro: { id: minuto }, grande: { id: minuto }, bunker: { id: minuto }, riparo: { id: minuto } }
import { TOWNS } from './data.js';

// r: il raggio della zona, in metri, con 0, 1, 2... indizi. certi: gli indizi che da soli bastano
export const LUOGHI = {
  centro: { n: 'Il centro di accoglienza', r: [2600, 1100, 500], certi: ['vista', 'noto'], vicino: 700 },
  grande: { n: 'Il centro grande, a nord', r: [15000, 7000, 3500, 1800], certi: ['vista', 'pilota'], vicino: 1500 },
  bunker: { n: 'La valle fra le montagne', r: [24000, 14000, 8000, 5000, 3000, 1500], certi: ['vista'], vicino: 4200 },
  riparo: { n: 'Il rifugio dov\'è andata la tua famiglia', r: [9000, 6000, 3000, 1500, 800], certi: ['vista'], vicino: 500 },
};
// c: { dir: da che parte sta il posto, km: quanta strada dalla tappa di prima, quota: a che altezza, z: la quota arrotondata }
// txt: quello che finisce nel diario · da: chi o cosa te l'ha detto
export const INDIZI = {
  centro: {
    freccia: { txt: c => `Sull'asfalto della strada che va a nord c'è una freccia di vernice bianca, con due lettere: «C.A.». Centro di accoglienza. Punta verso ${c.dir}, dove cominciano le colline.`, da: 'una freccia dipinta sulla strada' },
    radio: { txt: () => 'Alla radio i militari dicevano che il centro sta in cima a una collina: un capannone, le tende intorno, i generatori accesi tutta la notte.', da: 'i militari, alla radio' },
    campo: { txt: c => `Su una tavola inchiodata al cancello di un campo di raccolta: «Siamo pieni. Chi ha gambe vada al centro di accoglienza, il capannone sulle colline». E una freccia verso ${c.dir}.`, da: 'una scritta in un campo di raccolta' },
    vista: { txt: c => `Verso ${c.dir}, in cima alla collina, si vedono il tetto lungo di un capannone e dei fari spenti su un traliccio. Dev'essere il centro di accoglienza.`, da: 'quello che ho visto da lontano' },
  },
  grande: {
    foglio: { txt: c => `Sul foglio dei viaggi appeso al centro, accanto all'ora di partenza dei camion, c'è scritto: circa ${c.km} chilometri, un giorno di viaggio. E una freccia verso ${c.dir}.`, da: 'il foglio dei viaggi, al centro di accoglienza' },
    campo: { txt: () => 'Su una tavola inchiodata al cancello di un campo di raccolta: «I superstiti sono partiti con i camion. Centro grande, a nord, risalendo il lago dalla riva. Chi cerca qualcuno chieda là».', da: 'una scritta in un campo di raccolta' },
    autista: { txt: () => 'I camion hanno risalito tutta la riva del lago, fino in cima. Dove l\'acqua finisce c\'è una piana, con le montagne attorno. Il centro grande è lì in mezzo.', da: 'Walter, autista' },
    radio: { txt: () => 'Alla radio i militari dicevano che per il centro grande i camion risalgono il lago, e che ci vuole un giorno.', da: 'i militari, alla radio' },
    nastro1: { txt: () => 'Un pezzo di nastro rosso legato a un paletto, all\'altezza della mano di un bambino. Un nodo solo. Stavano bene, e sono passati di qui.', da: 'un nastro rosso, lungo la strada' },
    pilota: { txt: () => 'In cima al lago, dove si allarga la piana, c\'è un campo pieno di tende, con i camion dei militari fermi al cancello. Dal cielo si vede benissimo: è lì che hanno portato la gente dei paesi.', da: 'Nando, il pilota dell\'idrovolante' },
    vista: { txt: c => `Verso ${c.dir} la valle si allarga, e in mezzo alla piana ci sono file di tende che non finiscono più. Dev'essere il centro grande.`, da: 'quello che ho visto da lontano' },
  },
  bunker: {
    carta: { txt: c => `Su una carta appesa al centro grande qualcuno ha cerchiato una valle fra le montagne, verso ${c.dir}, a circa ${c.km} chilometri. Nessuna scritta. Che cosa ci sia, e che cosa c'entri con i miei, non lo so.`, da: 'una carta della zona, al centro grande' },
    lealisti: { txt: c => `I rifugiati del centro grande li abbiamo portati sotto la montagna, in una valle verso ${c.dir}. Il mio camion non ci è mai arrivato: è ancora lì sulla strada, senza gasolio, con il foglio di marcia in cabina. Non chiedermi altro.`, da: 'un lealista' },
    soldato: { txt: c => `Il camion quattro lo guidava uno che conoscevo. Diceva che andavano verso ${c.dir}, circa ${c.km} chilometri, sempre sull'asfalto. L'ultimo camion della colonna è rimasto senza gasolio sulla strada della valle, e l'autista è tornato a piedi. Il foglio di marcia, con i posti dove scaricare la gente, sarà ancora in cabina.`, da: 'Loris, un soldato del centro grande' },
    libro: { txt: c => `Nel libro delle firme del rifugio, l'ultima pagina: «Stanotte, giù nella valle, una colonna di fari andava verso ${c.dir}. Poi si sono spenti tutti insieme, prima che la strada cominciasse a salire. Laggiù saranno ${c.z} metri».`, da: 'il libro delle firme di un rifugio' },
    voce: { txt: () => 'Mio cugino lavorava in una cava, in montagna. La cava era in basso, accanto alla strada della valle, perché ai camion serve l\'asfalto. Lui diceva che lì dietro, nella roccia, i militari ci avevano scavato qualcosa.', da: 'un sopravvissuto' },
    radio: { txt: () => 'Un autista cercava l\'ingresso nella neve: è in basso, accanto alla strada della valle, un piazzale tenuto sgombro, una parete di roccia, le telecamere.', da: 'i militari, alla radio' },
    nastro2: { txt: () => 'Un altro nastro rosso, su un guardrail coperto di ghiaccio. Il nodo è storto, fatto con le mani fredde. Sono passati anche di qui.', da: 'un nastro rosso, lungo la strada' },
    vista: { txt: c => c.vuoti ? `Sotto la neve nuova si vedono ancora i solchi delle catene, larghi come quelli di un camion. Vanno verso ${c.dir}, sulla strada asfaltata in fondo alla valle. Da qualche giorno non ci passa più nessuno. È lì.` : `Nella neve ci sono solchi di catene freschi, larghi come quelli di un camion. Vanno verso ${c.dir}, sulla strada in fondo alla valle, e qualcuno la tiene pulita. È lì.`, da: 'le tracce che ho trovato nella neve' },
  },
  riparo: { // dal bunker al rifugio
    foglio: { txt: c => `Andiamo con Ivan verso un rifugio qui in zona, isolato, con una stufa, lontano dalle strade. Le orme davanti alla porta vanno verso ${c.dir}.`, da: 'il foglio che mi hanno lasciato al bunker' },
    lealisti: { txt: c => `Quando hanno aperto le porte, uno dei nostri è andato con le famiglie, dietro a un cacciatore di queste parti, Ivan. Parlava di un rifugio verso ${c.dir}. Più di così non ha detto, neanche a noi.`, da: 'un lealista' },
    soldato: { txt: c => `Ivo ha fatto un pezzo di strada con quelli che avevano i ragazzi. Davanti c'era un cacciatore, e sapeva la strada. Li ha lasciati che andavano verso ${c.dir}, sui ${c.z} metri, a cercare un rifugio con una stufa.`, da: 'Loris, un soldato del centro grande' },
    libro: { txt: c => `Nel libro delle firme, una riga di pochi giorni fa: «Passati in quindici, con dei ragazzi. Ci siamo scaldati e siamo ripartiti verso ${c.dir}. Là si sta più tranquilli. Ivan».`, da: 'il libro delle firme di un rifugio' },
    voce: { txt: c => `Un rifugio dove si può stare tranquilli? Mio padre me ne parlava. Sui ${c.z} metri, dove finisce il bosco. D'inverno non ci sale nessuno, ed è per questo che ci andrei anch'io.`, da: 'un sopravvissuto' },
    radio: { txt: c => `Alla radio un soldato diceva che il suo gruppo camminava verso ${c.dir}, con i ragazzi davanti a battere la neve.`, da: 'i militari, alla radio' },
    nastro3: { txt: () => 'Un nastro rosso legato a un ramo, dove il sentiero si divide. Un nodo solo. Stanno bene, e sono passati di qui.', da: 'un nastro rosso, lungo la strada' },
    vista: { txt: c => `Verso ${c.dir}, dove il bosco si apre, si vede un tetto carico di neve. Isolato, lontano da tutto. Dev'essere quello.`, da: 'quello che ho visto da lontano' },
  },
};
// arrivi in mezzo alla zona e non c'è niente: ma guardandoti intorno capisci qualcosa. Così la strada si trova anche senza altri indizi
const GIRI = { centro: c => `Qui non c'è niente. Ma su un muro qualcuno ha scritto «CENTRO DI RACCOLTA» col gesso, e una freccia verso ${c.dir}.`, grande: c => `Qui non c'è niente. Ma sul ciglio della strada ci sono solchi larghi di camion, bende usate e il guanto di un bambino: si sono fermati qui, e poi hanno proseguito verso ${c.dir}.`, bunker: c => `Qui non c'è niente. Ma nella neve c'è un cartello strappato, «ZONA MILITARE», e una strada ${c.vuoti ? 'larga' : 'tenuta pulita'} che va verso ${c.dir}.`, riparo: c => `Qui non c'è niente. Ma nella neve c'è una pista battuta da tante persone in fila, con orme grandi e orme piccole. Va verso ${c.dir}.` };
export const giro = (id, c) => ({ txt: () => GIRI[id](c), da: 'quello che ho trovato cercando' });

export const noti = (s, id) => Object.keys(s.indizi?.[id] || {});
export const certo = (s, id) => noti(s, id).some(k => LUOGHI[id].certi.includes(k));
export function raggioZona(s, id) { const R = LUOGHI[id].r; return certo(s, id) ? 0 : R[Math.min(R.length - 1, noti(s, id).length)]; }
// il cerchio in cui cercare, in caselle (1 casella = 1 m). Ogni cerchio sta dentro quello di prima, e il posto vero non è mai nel mezzo
export function zona(s, id, [x, y]) {
  const r = raggioZona(s, id), a = { centro: 2.5, grande: 4.2, bunker: .6, riparo: 3.7 }[id];
  return { x: x + Math.cos(a) * r * .55, y: y + Math.sin(a) * r * .55, r };
}
// dove si possono ancora trovare indizi
const DOVE = {
  centro: { freccia: 'guarda l\'asfalto sulla strada che va a nord', campo: 'fruga i campi di raccolta lungo la strada', radio: 'ascolta la radio militare' },
  grande: { campo: 'fruga i campi di raccolta lungo la strada', autista: 'trova chi guidava i pullman', radio: 'ascolta la rete presidi con la radio militare', nastro1: s => s.abb?.v.messaggio && 'cerca i nastri rossi lungo le strade' },
  bunker: { libro: 'leggi il libro delle firme in un rifugio o in un bivacco, quando sei fra le montagne', voce: 'chiedi ai sopravvissuti', radio: 'ascolta la rete alpina con la radio militare', nastro2: s => s.abb?.v.messaggio && 'cerca i nastri rossi lungo le strade che portano alla valle' },
  riparo: { voce: 'chiedi ai sopravvissuti', radio: 'ascolta la rete alpina con la radio militare', libro: 'leggi il libro delle firme negli altri rifugi e bivacchi lì attorno', lealisti: 'chiedi ai lealisti', nastro3: 'cerca i nastri rossi lungo la strada' },
};
export function consiglio(s, id) {
  if (certo(s, id)) return ''; const N = noti(s, id), L = Object.entries(DOVE[id]).filter(([k]) => !N.includes(k)).map(([, t]) => typeof t === 'function' ? t(s) : t).filter(Boolean);
  return L.length ? `Per stringere la zona: ${L.join('; ')}. Oppure vai a vedere.` : 'Di più non te lo dirà nessuno: vai a vedere.';
}

// ---------- le partite iniziate quando la storia diceva i nomi dei luoghi ----------
const CAMBI = [
  [', in Valtellina, sulle montagne sopra Sondrio verso il confine con la Svizzera. Dicono', ', fra le montagne, in una valle dove non passa quasi nessuno. Dicono'],
  ['più a nord, oltre Sondrio, verso il confine svizzero: lassù', 'più a nord, fra le montagne: lassù'],
  ['Il bunker è sopra Sondrio, verso il confine, dove', 'Il bunker è dove'], ['Al cancello sopra Sondrio c\'erano', 'All\'ultimo cancello, in montagna, c\'erano'],
  ['unker sopra Sondrio', 'unker'], ['a ovest, verso Chiavenna', 'a ovest, verso un\'altra valle'], ['galleria della Valchiavenna', 'galleria, qualche valle più a ovest'], ['«Quarzo», in Valchiavenna', '«Quarzo»'],
  ['Dicono che in Valtellina ci siano', 'Dicono che in certe valli ci siano'], ['al confine con la Svizzera di notte', 'al confine, di notte,'],
  ['Davanti a Pescarenico c\'è un\'isola, in mezzo all\'Adda', 'C\'è un\'isola, in mezzo al fiume'], ['Un atlante stradale del Nord Italia', 'Un atlante stradale'], ['La guida ai rifugi della Lombardia', 'Una guida ai rifugi'],
];
// le partite in cui il bunker era uno solo, e la famiglia era finita «qualche valle più a ovest»: adesso le porte sono cinque, vicine fra loro
const CAMBI_BK = [['sono scesi a valle e hanno girato a ovest, verso un\'altra valle.', 'hanno fatto pochi chilometri, fino a un\'altra porta.'], [', qualche valle più a ovest', ', poco lontano']];
export function cinqueBunker(s) { for (const x of [...(s.diary || []), ...(s.racconto?.v || [])]) for (const [a, b] of CAMBI_BK) if (typeof x.txt === 'string') x.txt = x.txt.replaceAll(a, b); }
// le partite in cui i bunker stavano in alta montagna, dove finisce la strada: adesso sono in fondo alla valle, accanto all'asfalto
const GIU = 'Vanno verso il fondo della valle, sulla strada asfaltata.';
const CAMBI_VALLE = [
  [/fin dove la strada finisce contro la roccia/g, 'sempre sull\'asfalto. Con quei camion, su per i sentieri non ci vai'],
  [/«Stanotte una colonna di fari saliva verso ([^.»]+)\. Non sono scesi più\. Lassù saranno \d+ metri, e d'inverno non ci abita nessuno»/g, '«Stanotte, giù nella valle, una colonna di fari andava verso $1. Poi si sono spenti tutti insieme, prima che la strada cominciasse a salire»'],
  [/Dopo la cava la strada va avanti ancora, e finisce contro la roccia\. Lui diceva che lì dietro i militari/g, 'La cava era in basso, accanto alla strada della valle, perché ai camion serve l\'asfalto. Lui diceva che lì dietro, nella roccia, i militari'],
  [/è dove la strada finisce, un piazzale tenuto sgombro/g, 'è in basso, accanto alla strada della valle, un piazzale tenuto sgombro'],
  [/in fondo a una valle stretta, dove la strada finisce: un piazzale/g, 'in basso, accanto alla strada asfaltata che percorre la valle: un piazzale'],
  [/Vanno verso [^.,]+, dove la strada finisce\./g, GIU], [/Vanno verso [^.,]+, e lassù qualcuno tiene la strada pulita\./g, GIU],
  [/Ma lassù non si vede una luce/g, 'Ma nella valle non si vede una luce'],
];
export function valleBassa(s) { const T = t => { if (typeof t === 'string') for (const [a, b] of CAMBI_VALLE) t = t.replace(a, b); return t; }; for (const x of [...(s.diary || []), ...(s.racconto?.v || [])]) x.txt = T(x.txt); for (const x of s.capt?.sentite || []) x.t = T(x.t); }
export const PIU_GIU = 'Ho riguardato i solchi delle catene. Ho sbagliato a cercare in alto: un camion carico non sale fin quassù. Dove si sono fermati è più in basso, in fondo alla valle, lungo la strada asfaltata.';
const PAESI = new Map(TOWNS.map(([n, lat, lon]) => [n, [lat, lon]]));
// casa: il paese di casa; dove(lat, lon): il posto detto senza nominarlo ("4,2 km a nord di casa")
export function senzaNomi(s, casa, dove) {
  const T = t => { if (typeof t !== 'string') return t; for (const [a, b] of CAMBI) t = t.replaceAll(a, b);
    if (casa) t = t.replaceAll(`sulla piazza di ${casa}`, 'sulla piazza del paese').replaceAll(`partiti da ${casa}`, 'partiti dal paese').replaceAll(`Da ${casa} è arrivata`, 'Dal nostro paese è arrivata');
    return t.replace(/ dalle parti di ([A-ZÀ-Ü][^.,:]*?)(?=\.|,|:| c'è| ha | adesso)/g, (m, n) => PAESI.has(n) ? ' da quelle parti' : m); };
  const L = l => PAESI.has(l) ? dove(...PAESI.get(l)) : l;
  for (const x of s.diary || []) { x.txt = T(x.txt); if (x.l) x.l = L(x.l); }
  for (const x of s.racconto?.v || []) { const p = /^Per la prima volta a (.+)$/.exec(x.txt); if (p && PAESI.has(p[1])) { x.txt = NUOVO_PAESE; x.l = L(p[1]); } else { x.txt = T(x.txt); if (x.l) x.l = L(x.l); } }
  for (const x of s.capt?.sentite || []) x.t = T(x.t);
  for (const x of s.capt?.luoghi || []) if (/ di cui parlavano \(/.test(x.n)) x.n = x.n.replace(/ \([^)]*\)$/, '');
}
export const NUOVO_PAESE = 'Un paese dove non ero ancora passato';


// ---------- le partite iniziate quando la storia era un'altra: i rifugiati venduti, il capitano Ferri, Fondovalle ----------
// quello che si era scoperto di quella trama si toglie, quello che è cambiato si riscrive. Dove sei stato resta. N: le parole nuove
const VENDUTI = /Fondovalle|segno di un esagono|con un esagono|dell'esagono|capitano Ferri|quarantatré|Due nodi|mezzi senza targa|I pullman hanno risalito una valle larga|Sul foglio dei viaggi appeso|sbarra le famiglie sono state divise|quelle persone per nome/i;
export function notteZero(s, N) {
  const cambia = t => { const n = N.find(([a]) => t.startsWith(a)); return n ? n[1] : /col nastro rosso allo specchietto|^Quel pullman/.test(t) ? t.replace(/pullman/g, 'camion') : t; };
  const giusta = x => typeof x.txt !== 'string' || !VENDUTI.test(x.txt = cambia(x.txt)) && !/capitano Ferri/.test(x.from || '');
  if (s.diary) s.diary = s.diary.filter(giusta);
  if (s.racconto?.v) s.racconto.v = s.racconto.v.filter(x => !/^(abb|bkTrovati|centroDubbio|miss:ferri)/.test(x.k || '') && giusta(x));
  for (const x of s.capt?.sentite || []) x.t = cambia(x.t);
  if (s.radioMil) for (const k of ['caccia', 'smista']) { delete s.radioMil.ok[k]; s.radioMil.sentite = s.radioMil.sentite.filter(([id]) => id !== k); }
  if (s.miss) { delete s.miss.q?.ferri; delete s.miss.rip?.ferri; for (const k of ['elenco', 'parola']) delete s.miss.mem?.[k]; if (s.miss.segui === 'ferri') s.miss.segui = null; }
  if (s.indizi?.bunker) for (const k of ['foglio', 'capitano']) if (k in s.indizi.bunker) { s.indizi.bunker[k === 'foglio' ? 'carta' : 'strada'] = s.indizi.bunker[k]; delete s.indizi.bunker[k]; } // la zona resta stretta come l'avevi stretta
  if (s.bk?.trovati) { delete s.bk.trovati; if (s.inv?.nastro_rosso) delete s.inv.nastro_rosso; }
  if (/^(perche|miss:ferri)$/.test(s.goal?.id || '')) s.goal = null;
  delete s.abb;
}
