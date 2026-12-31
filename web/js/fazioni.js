// Lealisti e reazionari: dopo il collasso quello che resta delle forze dell'ordine si è spaccato in due.
// I lealisti restano ai loro compiti e credono che un governo ci sia ancora. I reazionari si sono presi armi ed equipaggiamento e tengono
// l'ordine nelle loro zone, da soli. Nei momenti decisivi si sono sparati, e da tutte e due le parti ci sono stati morti e feriti.
// Lealisti, reazionari, sbandati e bande armate sono tutti nemici fra loro.
//
// La frattura si è consumata nel centro grande, a nord del lago, nella notte fra il giorno 6 e il 7. I lealisti volevano portare i rifugiati in un
// posto protetto, più a nord, come dicevano gli ordini; gli altri volevano aprire l'armeria, restare e difendere la valle. All'alba quel che restava
// dei lealisti è partito verso nord con i rifugiati. I reazionari tengono il centro, che per il resto è vuoto.
// Lassù le scorte finiscono e gli ordini non arrivano più: all'alba del giorno 18 i bunker vengono abbandonati (bunker.js).
//
// Qui ci sono numeri, testi, posizioni e disegni; la logica è in game.js («LEALISTI E REAZIONARI»).
import { hash, elevAt, landAt } from './world.js';
import { bandeVicine, NORD, CROLLO, BANDE_FINE, drawSegno, drawPresidio } from './societa.js';
import { npcLook } from './character.js';

export const T_NOTTE = 6 * 1440 + 22 * 60; // comincia la notte della frattura; finisce con il collasso, all'alba del settimo giorno
export const FAZ = {
  l: { n: 'I lealisti', uno: 'Un lealista', una: 'Una lealista', ruolo: 'lealista', col: '#e4dfcf', segno: 7, d: 'Sono rimasti ai loro compiti: aiutano chi possono, e aspettano gli ordini di un governo che per loro esiste ancora.' },
  r: { n: 'I reazionari', uno: 'Un reazionario', una: 'Una reazionaria', ruolo: 'reazionario', col: '#c07a3a', segno: 8, d: 'Si sono presi armi ed equipaggiamento e si governano da soli. Nella loro zona l\'ordine lo tengono loro.' },
};
export const altra = f => f === 'l' ? 'r' : 'l';
export const NEMICO = -3, AMICO = 3; // da quale reputazione ti sparano, e da quale ti considerano dei loro
export const SCONTRO = { primo: 5 * 60, ogni: [1.4, 2.6], quanti: [3, 4] }; // minuti dal collasso + un giorno; giorni fra uno scontro e l'altro; uomini per parte

// ---------- dove stanno ----------
// Celle da 9 km centrate su casa: quasi sempre un posto dei lealisti e una zona dei reazionari, mai nel territorio di una banda né in montagna.
const CELLA = 9, QUOTA = 700, cache = new Map();
const NR = ['Il Comitato', 'La Ronda', 'La Guardia della Valle', 'I Volontari', 'Il Consiglio dei Nove', 'La Milizia del Mulino', 'Quelli del Municipio', 'I Custodi'];
const NL = ['Posto Quercia', 'Posto Olmo', 'Posto Frassino', 'Posto Acero', 'Posto Tiglio', 'Posto Carpino', 'Posto Ontano', 'Posto Faggio'];
let CX = 0, CY = 0; // casa, in km: le celle partono da lì
export function setCasa(x, y) { x = Math.round(x * 10) / 10; y = Math.round(y * 10) / 10; if (x === CX && y === CY) return; CX = x; CY = y; cache.clear(); }
function cella(ci, cj, seme) {
  const k = ci + ',' + cj + ',' + seme; if (cache.has(k)) return cache.get(k);
  const out = [], qui = !ci && !cj, h = (i, f) => hash(ci * 37 + i, cj * 23 - i * 3, (seme + (f === 'l' ? 71 : 503)) % 9973);
  const bande = bandeVicine(CX + ci * CELLA, CY + cj * CELLA, CELLA + 4, BANDE_FINE + 5, seme);
  for (const f of ['l', 'r']) {
    if (!qui && h(0, f) > .62) continue; const N = qui ? 180 : 60;
    for (let i = 0; i < N; i++) {
      const max = f === 'l' ? .55 : i > 90 ? .8 : 1.1 + .4 * h(1, f), k = qui ? .9 : 1;
      const x = CX + (ci + (h(i * 2 + 2, f) - .5) * k) * CELLA, y = CY + (cj + (h(i * 2 + 3, f) - .5) * k) * CELLA, d = Math.hypot(x - CX, y - CY);
      if (d < 1.4 + max || Math.hypot(x - NORD.x, y - NORD.y) < NORD.max + max + .4 || elevAt(x, y) > QUOTA || (i < 40 ? landAt(x, y) !== 50 : [0, 80].includes(landAt(x, y)))) continue;
      if (bande.some(b => b !== NORD && Math.hypot(b.x - x, b.y - y) < b.max * 1.22 + max) || out.some(q => Math.hypot(q.x - x, q.y - y) < q.max + max + .6)) continue;
      out.push({ id: f + ci + ',' + cj, faz: f, x, y, max, nato: CROLLO + 1, a: h(1, f) * 6.283, segno: FAZ[f].segno, col: FAZ[f].col, n: (f === 'l' ? NL : NR)[(((ci * 3 + cj * 2 + seme) % 8) + 8) % 8] }); break;
    }
  }
  cache.set(k, out); return out;
}
export function postiVicini(x, y, r, g, seme) {
  const out = []; if (g < CROLLO + 1) return out; const c = v => Math.round(v / CELLA), dx = x - CX, dy = y - CY;
  for (let j = c(dy - r); j <= c(dy + r); j++) for (let i = c(dx - r); i <= c(dx + r); i++) for (const p of cella(i, j, seme)) if (Math.hypot(p.x - x, p.y - y) <= r) out.push(p);
  return out.sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y));
}
export const postoDaId = (id, seme) => { const [i, j] = id.slice(1).split(',').map(Number); return cella(i, j, seme).find(p => p.id === id) || null; };

// ---------- le persone ----------
const STORIE = {
  l: [['caporale', '«Siamo rimasti in sei. Il giuramento non ha una scadenza.»'], ['carabiniere', '«La giubba l\'hanno appesa in tanti. Io no. Se la togliamo tutti, chi viene dopo non trova niente.»'],
    ['infermiere militare', '«Curo chi arriva. Anche i loro, quando ce li portano. Loro non fanno lo stesso.»'], ['radiofonista', '«Alle nove di sera c\'è il messaggio del governo. Tutte le sere. Finché c\'è quello, ci siamo anche noi.»']],
  r: [['ex sergente', '«Gli ordini arrivavano da gente che non c\'è più. Ho smesso di obbedire a un fantasma.»'], ['ex poliziotto', '«Qui di notte si dorme. Chiedi a chi vuoi. Fuori da qui, no.»'],
    ['volontario', 'Prima faceva l\'idraulico. «Nessuno mi ha arruolato. Ho alzato la mano in piazza, come gli altri.»'], ['ex alpino', '«Loro contano le razioni. Noi le abbiamo date a chi aveva fame.»']],
};
const SEGNI = {
  l: ['Al braccio ha una fascia bianca con una stella, cucita a mano.', 'La divisa è rattoppata ma in ordine, i gradi sono ancora al loro posto.', 'Ti saluta come si saluta un civile: una mano alla visiera, l\'altra lontana dal fucile.'],
  r: ['Dove c\'erano i gradi restano solo i fili. Al braccio ha una fascia color ruggine.', 'Porta il fucile dell\'esercito e una giacca da lavoro.', 'Ti guarda come si guarda uno che non è di qui.'],
};
export function recluta(p, f, R) { // p: una persona di tipo militare (people.js) che diventa di una fazione
  const [role, story] = STORIE[f][R() * STORIE[f].length | 0]; p.faz = f; p.role = role; p.story = story; p.fem = false;
  p.clues = [SEGNI[f][R() * SEGNI[f].length | 0]]; if (f === 'r') { p.inv = { ...p.inv, mun9: 6, cartucce: 4 }; p.wants = ['bende', 'antibiotici', 'batteria', 'benzina', 'sigarette', 'fagioli', 'tonno', 'antidolorifici']; } return p;
}
export const veste = (f, id) => npcLook('civile', id, null, { kind: 'militare', pid: id, faz: f });

// ---------- quello che raccontano ----------
export const VERSIONI = {
  l: ['«Nel centro grande avevamo un ordine: portare i rifugiati al sicuro, più a nord. Loro volevano aprire l\'armeria e restare. Quella notte ci siamo sparati addosso. Gente che il giorno prima divideva la gavetta.»',
    '«Il governo c\'è. Ogni sera alle nove legge un messaggio alla radio. Loro dicono che è registrato, sempre uguale. Io dico che un messaggio uguale tutte le sere vuol dire che qualcuno, tutte le sere, lo manda.»',
    '«Dicono che tengono l\'ordine. L\'ordine di chi? Nessuno li ha scelti, e chi non è d\'accordo se ne deve andare. Io ho visto come cominciano, queste cose.»'],
  r: ['«Nel centro grande avevamo le armi chiuse a chiave e le bande a due valli di distanza. Loro aspettavano un permesso. Quella notte abbiamo aperto l\'armeria, e loro hanno sparato. O noi. Chiedilo a chi è sotto terra.»',
    '«Il governo? È un nastro. Alle nove di sera la stessa voce, le stesse parole, lo stesso colpo di tosse a metà. Ma vallo a dire a loro.»',
    '«Qui decidiamo in piazza, chi c\'è. Chi ruba lavora il doppio, chi spara se ne va. Non è la legge di prima. È quella che abbiamo.»'],
};
export const DIARIO_V = {
  l: 'Ho sentito i lealisti. Dicono che al centro grande avevano l\'ordine di portare i rifugiati al sicuro, e che gli altri volevano le armi. Credono ancora che ci sia un governo: ogni sera ne ascoltano il messaggio alla radio.',
  r: 'Ho sentito i reazionari. Dicono che il governo è un nastro registrato, e che qualcuno la valle doveva pur difenderla. Nelle loro zone decidono da soli.',
  due: 'Ho sentito tutte e due le campane. Si accusano della stessa cosa, con le stesse parole. Nessuno sa più chi ha sparato per primo.',
};
export const CAPITOLO = {
  titolo: 'Due divise',
  html: (come, visto) => `<p>${come}</p><p>${visto ? 'Adesso ti spieghi molte cose.' : 'Ci pensi per un pezzo.'} Quando tutto è crollato, chi portava una divisa non si è solo disperso. Si è diviso.</p>
    <p><strong>I lealisti</strong> sono rimasti ai loro compiti. Aiutano chi possono, razionano tutto, e credono che da qualche parte un governo ci sia ancora. Portano una fascia bianca con una stella.</p>
    <p><strong>I reazionari</strong> si sono presi le armi e i mezzi. Non aspettano più nessuno: si governano da soli, e tengono l'ordine nelle loro zone. Portano una fascia color ruggine.</p>
    <p>Prima dormivano nelle stesse tende. Poi, nei momenti decisivi, si sono sparati. Ci sono morti e feriti da tutte e due le parti, e adesso nessuno torna indietro.</p>
    <p class="need">Lealisti, reazionari, sbandati e bande armate sono tutti nemici fra loro: se si incontrano, si sparano. Con lealisti e reazionari puoi parlare. Aiutare gli uni o attaccarli cambia come ti trattano, e gli altri lo vengono a sapere. I posti che scopri sono fra gli obiettivi (L) e sulle mappe (M).</p>`,
  diario: 'Chi portava una divisa si è diviso in due. I lealisti sono rimasti ai loro compiti e aspettano un governo. I reazionari si sono presi le armi e comandano nelle loro zone. Si sono già sparati, e ci sono morti da tutte e due le parti.',
};

// ---------- il centro grande dopo la frattura ----------
// x, y: caselle dall'angolo in alto a sinistra dei nove lotti (il cancello è a 45, 88)
export const FRATTURA = {
  registro: { n: 'Il registro dei camion', az: 'Leggi il registro', x: 49.5, y: 83.5, mio: 'Nel registro del centro grande la riga dei miei è intera: arrivati il giorno due, trasferiti la notte del sei. Sono partiti verso nord con i lealisti.',
    html: '<p>Il registro è rimasto sul tavolo, sotto un sasso. Scorri con il dito, paese per paese, finché trovi i tuoi. Accanto ai loro nomi ci sono due scritte, di due mani diverse.</p><p style="font-style:italic">«Arrivati il giorno due.»</p><p style="font-style:italic">«Trasferiti. Notte del sei. Camion quattro, nord.»</p><p>Più avanti le righe smettono di essere dritte. Le ultime sono scritte in piedi, forse sul cofano di un camion.</p>' },
  armeria: { n: 'L\'armeria', az: 'Guarda l\'armeria', x: 45.5, y: 52.5, mio: 'L\'armeria del centro grande l\'hanno aperta da dentro, con la chiave. Non è stato un assalto: è stato uno di loro.',
    html: '<p>Una tenda con dentro un container. Le rastrelliere sono vuote. Il lucchetto è appeso al suo gancio, intero, con la chiave ancora infilata.</p><p>Nessuno ha forzato niente. Ha aperto uno che la chiave ce l\'aveva.</p><p>Sulla lamiera, all\'altezza del petto, ci sono i fori. Entrano da tutte e due le parti.</p>' },
  file: { n: 'Le due file', az: 'Guarda le due file', x: 45.5, y: 68.5, mio: 'Al centro grande i morti stanno in due file. I reazionari hanno sepolto i loro, con una croce e il nome. I lealisti li hanno lasciati sotto i teli.',
    html: '<p>A destra cinque tumuli, con le croci di legno e un nome inciso su ognuna. La terra è battuta bene. Qualcuno ha portato dei rami di pino.</p><p>A sinistra sette teli militari, in riga, con i sassi sui bordi. Nessun nome. Da un telo esce una mano, e al polso c\'è una fascia bianca.</p><p>«Li avrebbero seppelliti i loro», dice una voce alle tue spalle. «Ma i loro sono andati via.»</p>' },
  tende: { n: 'Le tende vuote', az: 'Guarda nelle tende', x: 45.5, y: 38.5, mio: 'Le tende dei rifugiati al centro grande sono vuote. In una c\'era il nastro rosso, con un nodo solo. Quando li hanno portati via stavano bene.',
    html: '<p>Una tenda, poi un\'altra, poi un\'altra ancora. Le brande sono sfatte tutte dalla stessa parte: si sono alzati insieme, di notte, e non sono tornati. Una candela è bruciata fino in fondo.</p><p>In una tenda, legato al piede di una branda, c\'è un pezzo di nastro rosso. Un nodo solo. Sul pavimento, col gesso, una mano piccola ha disegnato un camion e una montagna.</p>' },
  ordine: { n: 'Il foglio degli ordini', az: 'Leggi il foglio', x: 42.5, y: 56.5, mio: 'L\'ordine che ha spaccato il centro grande: portare i civili nelle strutture protette a nord. Sotto, a penna, una domanda: chi l\'ha scritto, se il comando non risponde da giorni?',
    html: '<p>Un foglio inchiodato a un palo, con il timbro sbiadito.</p><p style="font-style:italic">«Trasferire i civili nelle strutture protette a nord. Mantenere chiusa l\'armeria. Attendere disposizioni del governo.»</p><p>Sotto, a penna, tre righe di tre persone diverse:</p><p style="font-style:italic">«Il comando non risponde da tre giorni. Chi l\'ha scritto?»</p><p style="font-style:italic">«È un ordine. Si esegue.»</p><p style="font-style:italic">«Allora eseguilo tu.»</p>' },
};
export const SERVONO = 4, TOT = Object.keys(FRATTURA).length;
export const visti = s => Object.keys(s.frattura?.v || {}).filter(k => FRATTURA[k]);
export const capita = s => visti(s).length >= SERVONO && !!s.frattura?.v.registro;
export const contoF = s => `Hai trovato ${visti(s).length === 1 ? 'un segno' : `${visti(s).length} segni`} su ${TOT}.`;
export const ARRIVO = {
  titolo: 'Il centro grande',
  html: s => (s.grandePrima ? '<p>L\'altra volta ti avevano fermato qui, e non ti avevano detto perché. Adesso il cancello è aperto.</p>' : '<p>Oltre il cancello ci sono file di tende, una dietro l\'altra, fino a dove arrivi a vedere. Attorno un muro di blocchi di cemento e filo spinato. Nella lamiera ci sono dei fori.</p>') +
    '<p>Ti aspettavi una folla. Non c\'è nessuno. I teli sbattono nel vento, e fra le tende vuote ci sono solo pochi uomini armati. Hanno i fucili dell\'esercito, ma si sono strappati i gradi. Al braccio portano una fascia color ruggine.</p><p>Il più vecchio ti accompagna per qualche passo, con il fucile basso. «Se cerchi i rifugiati, arrivi tardi. Qui ci siamo solo noi.»</p><p>«E loro?»</p><p>Indica le montagne con il mento. «A nord. Li hanno portati via gli altri. Quelli rimasti.» Poi guarda verso due file di terra e di teli, dietro i sacchi di sabbia. «Guarda pure in giro. Non abbiamo niente da nascondere.»</p><p>Alle sue spalle è appesa una carta della zona. In mezzo alle montagne qualcuno ha cerchiato una valle, a matita.</p>' +
    '<p class="need">Qui è successo qualcosa. Guardati attorno: i segni da guardare sono indicati in oro. La Rinaldi, che comanda, è vicino al fuoco.</p>',
  diario: s => `Il centro grande è vuoto. ${s.grandePrima ? 'L\'altra volta mi avevano fermato al cancello, adesso è aperto. ' : ''}Lo tengono dei soldati che si sono strappati i gradi. I rifugiati non ci sono più: li hanno portati via gli altri, quelli rimasti, verso nord.`,
  notte: 'Dalla piana arrivano degli spari, tanti, e non smettono. Le tende sono illuminate dai fari, e qualcuno grida dei nomi. Avvicinarsi adesso è una follia.',
};
export const RINALDI = {
  prima: '<p>Sta seduta su una cassa di munizioni, con una mano fasciata. Era tenente, dice. Adesso è la Rinaldi e basta.</p><p>«L\'ordine era di portarli via, più a nord, in certe strutture sotto la montagna. E di tenere le armi sotto chiave. Le bande erano a due valli da qui, e noi dovevamo restare con i bastoni in mano.»</p><p>«Abbiamo detto di no. Eravamo più o meno metà e metà. Uno ha aperto l\'armeria, un altro ha gridato di fermarsi. Poi uno sparo.» Si guarda la mano. «Chi è stato non lo so. Ho smesso di chiederlo.»</p><p>«All\'alba erano rimasti in pochi, i lealisti. Hanno caricato la gente e sono partiti verso nord. Potevamo fermarli. C\'erano i bambini, sui camion.»</p>',
  poi: '<p>«Te l\'ho già detto com\'è andata. Se incontri i lealisti ti diranno il contrario, e forse ci crederanno anche.»</p>',
};
export const VERITA = {
  titolo: 'La notte della frattura',
  html: s => `<p>Rimetti insieme i pezzi: il registro, i teli, quello che dicono loro.</p><p>I camion con i tuoi sono arrivati qui il secondo giorno. Per quattro giorni il centro ha retto. Poi è arrivato un ordine, e nessuno sapeva più da chi: portare i rifugiati in un posto protetto, più a nord, e lasciare le armi chiuse.</p><p>Metà dei soldati voleva obbedire. L'altra metà voleva le armi, e restare. La notte del sesto giorno si sono sparati fra le tende. All'alba quel che restava dei <strong>lealisti</strong> ha caricato i rifugiati ed è partito verso nord. I <strong>reazionari</strong> sono rimasti, padroni di un centro vuoto.</p><p>È cominciato qui. Poi si sono divisi dappertutto.</p>
    <p><strong>I tuoi sono con i lealisti.</strong> ${s.bk?.partiti ? 'Adesso sai come erano finiti in quel bunker, prima di ripartire.' : s.bk?.trovati ? 'Adesso sai come sono finiti dietro quella porta.' : 'Quella valle cerchiata a matita comincia ad avere un senso.'}</p>`,
  diario: s => `Adesso so che cosa è successo al centro grande. La notte del sesto giorno i soldati si sono divisi e si sono sparati. All'alba quel che restava dei lealisti ha portato i rifugiati verso nord, e i miei con loro. I reazionari sono rimasti. ${s.bk?.trovati || s.bk?.partiti ? 'Ecco come sono finiti in quel bunker.' : 'Dove li abbiano portati di preciso non lo so.'}`,
};
// quello che i lealisti sanno dei bunker, dopo l'abbandono
export const LASSU = '«Dalle porte in montagna non risponde più nessuno. Le scorte erano alla fine, e gli ordini non arrivavano più. Prima sono andati via i nostri, uno alla volta. Gli ultimi hanno diviso tutto con i civili, in parti uguali, e hanno aperto. Ogni gruppo ha preso la sua strada.» Si sistema la fascia bianca. «Non so se chiamarlo disertare.»';
export const LASSU_D = 'Un lealista mi ha detto che i posti sotto la montagna sono stati abbandonati. Le scorte erano finite e gli ordini non arrivavano più. Gli ultimi soldati hanno diviso tutto con i rifugiati, e ogni gruppo è andato in una direzione diversa.';
export const POSTI_G = [[43, 86], [47, 86], [43.5, 61], [47.5, 62], [44.5, 75.5], [46.5, 45.5], [48.5, 57]], CAPO_G = [45.5, 58.5], FUOCO_G = [45.5, 60.5];
export function drawFrattura(c, X, Y, s, neve, now) { // (X, Y): l'angolo dei nove lotti sullo schermo
  const at = (x, y, f) => { c.save(); c.translate(X + x * s, Y + y * s); f(); c.restore(); };
  for (let i = 0; i < 7; i++) at(34 + (i % 4) * 1.75, 66.5 + (i / 4 | 0) * 3.1, () => { c.rotate((hash(i, 3, 9) - .5) * .12); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-s * .52, -s * .95, s * 1.2, s * 2.1); c.fillStyle = i % 2 ? '#59603f' : '#4e5538'; c.beginPath(); c.roundRect(-s * .6, -s * 1.05, s * 1.2, s * 2.1, s * .15); c.fill();
    c.fillStyle = 'rgba(255,255,240,.1)'; c.beginPath(); c.ellipse(-s * .08, 0, s * .24, s * .85, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(s * .25, -s * .8, s * .06, s * 1.6);
    c.fillStyle = '#8d8a80'; for (const [a, b] of [[-.55, -1], [.55, -1], [-.55, 1], [.55, 1]]) { c.beginPath(); c.arc(a * s, b * s, s * .12, 0, 7); c.fill(); }
    if (i === 2) { c.fillStyle = '#c39b7c'; c.beginPath(); c.ellipse(s * .72, s * .2, s * .16, s * .08, .3, 0, 7); c.fill(); c.fillStyle = FAZ.l.col; c.fillRect(s * .56, s * .1, s * .08, s * .17); } });
  for (let i = 0; i < 5; i++) at(51 + (i % 3) * 2.1, 66.8 + (i / 3 | 0) * 3.4, () => { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(s * .08, s * .1, s * .62, s * 1.15, 0, 0, 7); c.fill(); c.fillStyle = '#5b4632'; c.beginPath(); c.ellipse(0, 0, s * .6, s * 1.12, 0, 0, 7); c.fill(); c.fillStyle = '#745a40'; c.beginPath(); c.ellipse(-s * .08, -s * .1, s * .4, s * .85, 0, 0, 7); c.fill();
    c.strokeStyle = '#a98a5e'; c.lineWidth = s * .13; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -s * 1.75); c.lineTo(0, -s * .85); c.moveTo(-s * .33, -s * 1.45); c.lineTo(s * .33, -s * 1.45); c.stroke(); c.strokeStyle = '#3f5a38'; c.lineWidth = s * .08; c.beginPath(); c.moveTo(-s * .25, s * .1); c.lineTo(s * .25, s * .35); c.moveTo(-s * .2, s * .4); c.lineTo(s * .22, s * .1); c.stroke(); });
  c.fillStyle = '#c9a34a'; for (let i = 0; i < 90; i++) c.fillRect(X + (40 + hash(i, 1, 77) * 10) * s, Y + (48 + hash(i, 2, 77) * 36) * s, Math.max(1, s * .08), Math.max(1, s * .03)); // bossoli
  for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(80,22,16,.28)'; c.beginPath(); c.ellipse(X + (41 + hash(i, 5, 78) * 8) * s, Y + (50 + hash(i, 6, 78) * 30) * s, s * (.4 + hash(i, 7, 78) * .5), s * .35, hash(i, 8, 78) * 6, 0, 7); c.fill(); }
  at(49.5, 82.6, () => { c.fillStyle = '#6b5236'; c.fillRect(-s * .8, -s * .35, s * 1.6, s * .7); c.fillStyle = '#e6dfc8'; c.fillRect(-s * .3, -s * .25, s * .55, s * .42); c.fillStyle = '#777'; c.beginPath(); c.arc(0, -s * .05, s * .12, 0, 7); c.fill(); });
  at(42.5, 55.6, () => { c.fillStyle = '#5a4630'; c.fillRect(-s * .08, -s * .8, s * .16, s * 1); c.fillStyle = '#e6dfc8'; c.fillRect(-s * .3, -s * .7, s * .6, s * .5); });
  fuoco(c, X + FUOCO_G[0] * s, Y + FUOCO_G[1] * s, s, now);
}
function fuoco(c, x, y, s, now) { const f = .85 + .15 * Math.sin(now / 90) + .08 * Math.sin(now / 37); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x + s * .08, y + s * .1, s * .4, 0, 7); c.fill(); c.fillStyle = '#4a3628'; c.beginPath(); c.arc(x, y, s * .38, 0, 7); c.fill(); c.fillStyle = '#e8701c'; c.beginPath(); c.arc(x, y, s * .28 * f, 0, 7); c.fill(); c.fillStyle = '#ffd36a'; c.beginPath(); c.arc(x, y, s * .14 * f, 0, 7); c.fill(); }

// ---------- i posti: disegno ----------
const bandiera = (c, x, y, s, f, now) => { c.fillStyle = '#2f2a24'; c.fillRect(x - s * .06, y - s * 2.6, s * .12, s * 2.7); const o = Math.sin(now / 500) * s * .12; c.fillStyle = f === 'l' ? '#e4dfcf' : '#a5602a'; c.beginPath(); c.moveTo(x, y - s * 2.6); c.quadraticCurveTo(x + s, y - s * 2.7 + o, x + s * 2, y - s * 2.5 - o); c.lineTo(x + s * 2, y - s * 1.3 - o); c.quadraticCurveTo(x + s, y - s * 1.5 + o, x, y - s * 1.35); c.fill();
  c.save(); c.translate(x + s, y - s * 1.98); drawSegno(c, FAZ[f].segno, f === 'l' ? '#3f5a78' : '#241c14', s * .36); c.restore(); };
export function drawPosto(c, P, X, Y, s, now) { // P: il posto · (X, Y): il suo centro sullo schermo
  if (P.faz === 'l') { drawPresidio(c, { x: 0, y: 0, ang: 0, wd: 5 }, -X, -Y, s, now, true); return bandiera(c, X - 3.2 * s, Y - 2.2 * s, s, 'l', now); }
  c.save(); c.translate(X, Y);
  for (const [x, y, w, h, a] of [[-6.5, -2.5, 1.3, 3, .1], [-6.3, 1, 1.3, 2.6, -.08], [5.6, -2.6, 1.3, 2.8, -.06], [5.8, 1.2, 1.3, 2.4, .12]]) { c.save(); c.translate(x * s, y * s); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(s * .12, s * .15, w * s, h * s); c.fillStyle = '#7a5f3e'; c.fillRect(0, 0, w * s, h * s); c.fillStyle = '#5a4429'; for (let k = 1; k < h * 3; k++) c.fillRect(0, k * s / 3, w * s, s * .07); c.restore(); } // barricate di bancali
  for (const [x, y] of [[-4.8, -2.4], [-4.7, 3.3], [4.9, -2.7], [5, 3.2], [-4.2, -2.9]]) { c.fillStyle = '#1b1a1a'; c.beginPath(); c.arc(x * s, y * s, s * .5, 0, 7); c.fill(); c.fillStyle = '#3b3733'; c.beginPath(); c.arc(x * s, y * s, s * .22, 0, 7); c.fill(); } // gomme
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-1.6 * s, -2.3 * s, 3.4 * s, 1.3 * s); c.fillStyle = '#6b5236'; c.fillRect(-1.8 * s, -2.5 * s, 3.4 * s, 1.2 * s); c.strokeStyle = 'rgba(0,0,0,.4)'; c.strokeRect(-1.8 * s, -2.5 * s, 3.4 * s, 1.2 * s); // il tavolo delle decisioni
  c.fillStyle = '#e6dfc8'; c.fillRect(-1.1 * s, -2.3 * s, .7 * s, .5 * s); c.fillRect(.2 * s, -2.1 * s, .6 * s, .45 * s);
  for (const [x, y] of [[2.4, 2], [3.3, 2.2], [2.8, 1.1]]) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect((x + .08) * s, (y + .1) * s, s * .8, s * .75); c.fillStyle = '#59613d'; c.fillRect(x * s, y * s, s * .8, s * .75); }
  c.restore(); fuoco(c, X - 1.6 * s, Y + 1.8 * s, s, now); bandiera(c, X + 3.2 * s, Y - 2.6 * s, s, 'r', now);
}
export const FUOCO_P = { l: [-4.6, 1.9], r: [-1.6, 1.8] };

// chi è a terra dopo uno scontro
export const caduto = (f, v) => f === 'l' ? ['Un lealista, a terra. La fascia bianca al braccio è sporca di fango.', 'Un lealista. In tasca aveva un foglio piegato: i turni della settimana, compresi quelli che non farà.'][v % 2]
  : f === 'r' ? ['Un reazionario, a terra. Sulla manica ci sono i fili dei gradi strappati.', 'Un reazionario. Accanto ha il fucile dell\'esercito e un paio di guanti da lavoro.'][v % 2]
  : f === 's' ? 'Uno sbandato, a terra. Le tasche sono già rovesciate.' : 'Uno della banda, a terra. La fascia colorata è ancora al braccio.';
export const chi = f => f === 'l' ? 'lealisti' : f === 'r' ? 'reazionari' : f === 's' ? 'sbandati' : 'uomini di una banda';
