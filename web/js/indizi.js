// I luoghi della storia che nessuno ti sa indicare: il centro di accoglienza e il bunker. Nessuno ne dice il nome: si sa solo che
// stanno in una certa zona, un cerchio sulle mappe, e ogni indizio trovato lungo la strada la stringe, finché il posto è certo.
// Qui ci sono gli indizi, i testi e quanto è larga la zona; quando un indizio si trova lo decide game.js ("GLI INDIZI").
// st.indizi = { centro: { id: minuto }, bunker: { id: minuto } }
import { TOWNS } from './data.js';

// r: il raggio della zona, in metri, con 0, 1, 2... indizi. certi: gli indizi che da soli bastano
export const LUOGHI = {
  centro: { n: 'Il centro di accoglienza', r: [2600, 1100, 500], certi: ['vista', 'noto'], vicino: 700 },
  bunker: { n: 'I bunker fra le montagne', r: [24000, 14000, 8000, 5000, 3000, 1500], certi: ['vista'], vicino: 3500 },
};
// c: { dir: da che parte sta il posto, km: quanta strada dal centro al bunker, quota: a che altezza, z: la quota arrotondata }
// txt: quello che finisce nel diario · da: chi o cosa te l'ha detto
export const INDIZI = {
  centro: {
    freccia: { txt: c => `Sull'asfalto della strada che va a nord c'è una freccia di vernice bianca, con due lettere: «C.A.». Centro di accoglienza. Punta verso ${c.dir}, dove cominciano le colline.`, da: 'una freccia dipinta sulla strada' },
    radio: { txt: () => 'Alla radio i militari dicevano che il centro sta in cima a una collina: un capannone, le tende intorno, i generatori accesi tutta la notte.', da: 'i militari, alla radio' },
    vista: { txt: c => `Verso ${c.dir}, in cima alla collina, si vedono il tetto lungo di un capannone e dei fari spenti su un traliccio. Dev'essere il centro di accoglienza.`, da: 'quello che ho visto da lontano' },
  },
  bunker: {
    foglio: { txt: c => `Sul foglio dei viaggi appeso al centro ogni autista ha segnato i chilometri: circa ${c.km} fino all'arrivo. Accanto, una freccia verso ${c.dir} e una parola: «Vetta».`, da: 'il foglio dei viaggi, al centro di accoglienza' },
    autista: { txt: () => 'I pullman hanno risalito una valle larga, poi hanno lasciato il fondovalle per una valle stretta che va verso nord. L\'ultimo cancello è in fondo a quella.', da: 'Walter, autista' },
    libro: { txt: c => `Nel libro delle firme del rifugio, l'ultima pagina: «Stanotte una colonna di fari saliva verso ${c.dir}. Non sono scesi più. Lassù saranno ${c.z} metri, e d'inverno non ci abita nessuno».`, da: 'il libro delle firme di un rifugio' },
    voce: { txt: () => 'Mio cugino lavorava in una cava, in montagna. Dopo la cava la strada va avanti ancora, e finisce contro la roccia. Lui diceva che lì dietro i militari ci avevano scavato qualcosa.', da: 'un sopravvissuto' },
    radio: { txt: () => 'Un autista cercava l\'ingresso nella neve: è dove la strada finisce, un piazzale tenuto sgombro, una parete di roccia, le telecamere.', da: 'i militari, alla radio' },
    nastro1: { txt: () => 'Un pezzo di nastro rosso legato a un paletto della neve, all\'altezza della mano di un bambino. Un nodo solo. Stavano bene, e sono passati di qui.', da: 'un nastro rosso, lungo la strada' },
    nastro2: { txt: () => 'Un altro nastro rosso, su un guardrail. Questo ha due nodi, stretti con rabbia. Due nodi vuol dire: non fidarti di nessuno.', da: 'un nastro rosso, con due nodi' },
    capitano: { txt: () => 'I pullman dovevano risalire la valle fino a una sbarra rossa. Oltre la sbarra ci sono i militari di Vetta, e ognuno ha l\'ordine di dire che lassù non c\'è nessuno.', da: 'il capitano Ferri' },
    vista: { txt: c => `Nella neve ci sono solchi di catene freschi, larghi come quelli di un camion. Vanno verso ${c.dir}, e lassù qualcuno tiene la strada pulita. È lì.`, da: 'le tracce che ho trovato nella neve' },
  },
};
// arrivi in mezzo alla zona e non c'è niente: ma guardandoti intorno capisci qualcosa. Così la strada si trova anche senza altri indizi
const GIRI = { centro: c => `Qui non c'è niente. Ma su un muro qualcuno ha scritto «PULLMAN» col gesso, e una freccia verso ${c.dir}.`, bunker: c => `Qui non c'è niente. Ma sul ciglio della strada ci sono bottiglie vuote, coperte dell'esercito e il guanto di un bambino: i pullman si sono fermati qui, e poi hanno proseguito verso ${c.dir}.` };
export const giro = (id, c) => ({ txt: () => GIRI[id](c), da: 'quello che ho trovato cercando' });

export const noti = (s, id) => Object.keys(s.indizi?.[id] || {});
export const certo = (s, id) => noti(s, id).some(k => LUOGHI[id].certi.includes(k));
export function raggioZona(s, id) { const R = LUOGHI[id].r; return certo(s, id) ? 0 : R[Math.min(R.length - 1, noti(s, id).length)]; }
// il cerchio in cui cercare, in caselle (1 casella = 1 m). Ogni cerchio sta dentro quello di prima, e il posto vero non è mai nel mezzo
export function zona(s, id, [x, y]) {
  const r = raggioZona(s, id), a = id === 'centro' ? 2.5 : .6;
  return { x: x + Math.cos(a) * r * .55, y: y + Math.sin(a) * r * .55, r };
}
// dove si possono ancora trovare indizi
const DOVE = {
  centro: { freccia: 'guarda l\'asfalto sulla strada che va a nord', radio: 'ascolta la radio militare' },
  bunker: { foglio: 'fruga gli uffici del centro di accoglienza', libro: 'leggi il libro delle firme in un rifugio o in un bivacco, quando sei fra le montagne', voce: 'chiedi ai sopravvissuti', autista: 'trova chi guidava i pullman', radio: 'ascolta la rete alpina con la radio militare', nastro1: s => s.abb?.v.messaggio && 'cerca i nastri rossi lungo le strade che salgono' },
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
