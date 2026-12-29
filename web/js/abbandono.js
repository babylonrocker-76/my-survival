// La notte del giorno zero nei centri di raccolta. Nessuno la racconta: la si capisce frugando il centro di accoglienza, un segno alla volta.
// Qui ci sono i segni, le parole, i corpi e i disegni; quando si trovano lo decide game.js ("IL MISTERO DEL CENTRO" e "I CENTRI DI RACCOLTA").
// st.abb = { v: { id: minuto } i segni trovati, vero: quando hai capito }
//
// Quello che è successo: il giorno zero l'esercito mette in piedi vari centri di raccolta e smistamento. Ci arriva di sua volontà molta più gente
// del previsto, e in poche ore finiscono acqua, cibo e medicine. Di notte sta per piovere e centinaia di persone sono ancora fuori: scoppia una
// rissa, poi uno scontro con i soldati. Chi era fuori viene respinto e si disperde; molti muoiono lì, per gli spari o sotto la pioggia.
// La mattina del giorno 1 si contano i morti e i feriti. I pochi soldati rimasti caricano i superstiti sui camion e vanno verso il centro più
// grande, a nord. Ci arrivano il giorno 2. Là, la notte fra il giorno 6 e il 7, i soldati si dividono e si sparano: vedi fazioni.js.
import { hash } from './world.js';

const p = (...L) => L.map(t => `<p>${t}</p>`).join('');
const foglio = (...L) => `<div style="border-left:3px solid var(--rust);padding-left:12px;font-style:italic">${p(...L)}</div>`;
export const CONTA = 1440 + 11 * 60; // la mattina del giorno 1: i camion sono partiti, e nei centri non c'è più nessuno

// stanza: quella della pianta dove sta il segno, [quanto da sinistra, quanto dall'alto] da 0 a 1 · letto: accanto a una branda · fuori: la casella nel lotto
// mio: quello che il personaggio scrive nel diario · X: { nome }
export const SEGNI = {
  pentole: { n: 'Trecento razioni', az: 'Guarda la cucina della mensa', stanza: 'mensa', a: [.5, .5], mio: 'Il centro era fatto per trecento persone. In poche ore ne sono arrivate più di duemila, e prima di mezzanotte non c\'era più niente da mangiare né da bere.',
    html: () => p('I pentoloni sono puliti. Non lavati: raschiati, fino al metallo. Accanto ci sono i bidoni dell\'acqua, tagliati a metà per arrivare alle ultime gocce.', 'Sulla lavagna dei turni qualcuno ha tenuto il conto:') +
      foglio('«Previsti: 300.»', '«Ore 19: 900.»', '«Ore 21: 1.600. Mezza razione a testa.»', '«Ore 23: più di 2.000. Acqua finita.»') + p('Sotto non c\'è scritto altro. Solo il segno del gesso, spezzato contro il legno.') },
  nafta: { n: 'I camion rimasti', az: 'Guarda i camion', fuori: [14, 21], mio: 'I soldati hanno travasato il gasolio da due camion per riempire gli altri. Le casse le hanno scaricate: al loro posto sono salite le persone.',
    html: () => p('I tappi dei serbatoi pendono dalle catenelle. Dentro non c\'è più niente. Un tubo di gomma arriva fino al piazzale, dove le macchie scure stanno in fila: lì c\'erano altri camion, e hanno fatto il pieno.',
      'Attorno ci sono le casse, scaricate di corsa. Sulla sponda del cassone una scritta fatta con la vernice:', '<strong>«NIENTE CASSE. SOLO PERSONE.»</strong>') },
  cartellini: { n: 'Lo scaffale vuoto', az: 'Fruga fra i cartellini', stanza: 'infermeria', a: [.45, .6], mio: 'All\'infermeria del centro le medicine sono finite in tre ore. Dopo, chi stava male lo segnavano su un cartellino, e basta.',
    html: () => p('Sullo scaffale più in basso ci sono solo scatole vuote, schiacciate per fare posto ad altre scatole vuote. Per terra, un mucchio di cartellini da appendere al collo. Verdi, gialli, rossi. Verso la fine qualcuno ha smesso di scegliere il colore.', 'Sul retro di uno, in stampatello:') +
      foglio('«Iodio finito alle 20. Bende finite alle 21. Morfina finita alle 22. Ne arrivano cento all\'ora e io ho solo le mani.»') },
  ordine: { n: 'Il registro delle chiamate', az: 'Leggi il registro sulla scrivania', stanza: 'ufficio', a: [.5, 1], mio: 'Il centro ha chiesto aiuto al Comando per tutta la notte. Alle dieci hanno risposto «arrangiatevi». Dopo la pioggia non ha risposto più nessuno.',
    html: () => p('Un quaderno a righe accanto alla radio. Una riga per ogni chiamata al Comando, la risposta di fianco.') +
      foglio('«19:10. Chiesta acqua. <em>In arrivo.</em>»', '«20:40. Chieste medicine. <em>In arrivo.</em>»', '«22:15. Chiesti rinforzi, siamo in quaranta contro una folla. <em>Arrangiatevi.</em>»',
        '«01:30. Cancello chiuso. Fuori sono ancora centinaia, e non se ne vanno.»', '«04:10. Fra poco piove. Chiesto cosa devo fare di quelli fuori. <em>Nessuna risposta.</em>»', '«05:40. Nessuna risposta.»') },
  messaggio: { n: 'Il foglio sotto la branda', az: 'Cerca la branda dei tuoi', stanza: 'atrio', letto: 1, a: [.5, .5], mio: 'Sotto una branda del centro c\'era un foglio dei miei. Quella notte erano dentro, al riparo. La mattina dopo li hanno fatti salire su un camion. Legano un nastro rosso dove si fermano: un nodo vuol dire che stanno bene.',
    html: X => p('Le brande sono divise per paese, col gesso sul pavimento. Quando trovi il nome del tuo ti inginocchi e passi la mano sotto le reti, una per una. Alla quarta le dita toccano della carta.', 'È la stessa matita del biglietto di casa.') +
      foglio(`«${X.nome}, siamo vivi. Noi eravamo dentro. Fuori hanno gridato tutta la notte di aprire. Poi ha cominciato a piovere, e dopo un po' non gridava più nessuno. Ho tenuto le mani sulle orecchie al più piccolo.`,
        'Adesso è mattina e ci fanno salire sui camion. Dicono che andiamo nel centro più grande di tutti, a nord, e che ci vorrà fino a domani.', 'Ho trovato un nastro rosso. Ne lego un pezzo dove ci fermiamo, con un nodo. Vuol dire che stiamo bene. Ti aspettiamo.»') },
  gomme: { n: 'Il cancello', az: 'Guarda il cancello', fuori: [14, 27], mio: 'Le transenne del cancello sono piegate da tutte e due le parti. Chi era fuori voleva entrare, i soldati spingevano per tenerli lontani. Poi qualcuno ha sparato.',
    html: () => p('Le transenne sono piegate verso l\'interno. E poi, più in basso, verso l\'esterno. Le hanno spinte da tutte e due le parti, per ore.', 'Per terra ci sono scarpe spaiate, borse calpestate, un ombrello aperto. Su un cartone legato alla rete c\'è scritto <strong>«COMPLETO. TORNATE A CASA»</strong>, e sotto, a penna, un\'altra mano: <em>«quale casa?»</em>',
      'Dietro i sacchi di sabbia l\'asfalto luccica di bossoli. Davanti ai sacchi ci sono i morti. Alcuni hanno la divisa.') },
  quaderno: { n: 'La conta', az: 'Leggi il quaderno', stanza: 'armeria', a: [.5, .5], mio: 'Ho letto il quaderno di chi comandava il centro. La notte ha chiuso il cancello con la gente fuori. La mattina ha contato i morti, ha caricato i superstiti sui camion e li ha portati a nord.',
    html: () => p('Un quaderno a quadretti, aperto sopra una cassa. La scrittura comincia dritta e finisce storta.') +
      foglio('«Notte. Hanno provato a sfondare per mettersi al riparo. Prima i pugni, poi le pietre, poi un colpo. Non so chi ha sparato per primo. So che dopo abbiamo sparato tutti. Li abbiamo respinti. Si sono dispersi nei campi, e dieci minuti dopo ha cominciato a piovere.»',
        '«Mattina del primo giorno. La conta. Dentro: diciannove morti, sessantatré feriti. Fuori ho smesso a centoquaranta. Dei miei quaranta ne restano nove.»',
        '«Qui non c\'è più niente da dare a nessuno. Carichiamo i vivi sui camion e andiamo a nord, al centro di raccolta e smistamento più grande. Se la strada tiene, ci arriviamo domani. Le armi pesanti restano: ogni cassa sono due persone.»',
        '«Avevo l\'ordine di proteggerli. Non mi hanno detto quali.»') },
};
export const TOT = Object.keys(SEGNI).length, SERVONO = 5; // il quaderno, da solo, basta
export const trovati = s => Object.keys(s.abb?.v || {}).filter(k => SEGNI[k]);
export const capito = s => !!s.abb?.v.quaderno || trovati(s).length >= SERVONO;
export const VERITA = {
  titolo: 'La notte del giorno zero',
  html: s => p('Rimetti in fila i pezzi, e stavolta stanno insieme.', 'Era un centro per trecento persone. Ne sono arrivate più di duemila, a piedi, da sole, perché avevano paura e non sapevano dove altro andare. In poche ore sono finite l\'acqua, il cibo e le medicine.',
    'Quando è stato chiaro che stava per piovere, fuori dal cancello ce n\'erano ancora centinaia. Hanno provato a entrare. È cominciata con gli spintoni ed è finita con gli spari. Poi la pioggia ha preso quelli che erano rimasti fuori.',
    'La mattina i soldati ancora in piedi hanno contato i morti, hanno caricato i superstiti sui camion e sono partiti verso nord, per il centro più grande di tutti. <strong>I tuoi erano su uno di quei camion.</strong>') +
    (s.grande ? '' : '<p class="need">Il centro più grande è a nord, a un giorno di camion da qui. Dove di preciso non c\'è scritto: segui gli indizi. È una zona sulle mappe (M) e un obiettivo (L).</p>'),
  diario: 'Adesso so che cosa è successo. Il centro era pieno, senz\'acqua e senza medicine, e centinaia di persone sono rimaste fuori. Prima della pioggia hanno provato a entrare e i soldati hanno sparato. La mattina hanno contato i morti, hanno caricato i superstiti sui camion e sono andati a nord, al centro più grande. I miei erano con loro.',
};
const nOf = s => trovati(s).length;
export const DUBBIO = 'Continuo a pensare al centro di accoglienza. Morti da una parte e dall\'altra del cancello, civili e soldati. Che cosa è successo quella notte?';
export const conto = s => `Hai trovato ${nOf(s) === 1 ? 'un segno' : `${nOf(s)} segni`} su ${TOT}.`;
export function diarioHtml(s, esc) { // nella scheda «La tua famiglia»
  if (!s.centro && !s.centroSeen) return '';
  const T = trovati(s);
  return `<h4>Che cosa è successo al centro?</h4>${s.abb?.vero ? `<p>${esc(VERITA.diario)}</p>` : `<p class="k">${T.length ? conto(s) : 'Al cancello ci sono i morti, civili e soldati.'} La risposta è ancora là, fra il capannone e il piazzale.</p>`}${T.length ? `<ul>${T.map(k => `<li><strong>${esc(SEGNI[k].n)}.</strong> ${esc(SEGNI[k].mio)}</li>`).join('')}</ul>` : ''}`;
}

// ---------- gli altri centri di raccolta, lungo la strada verso nord ----------
// t: quello che vedi arrivando · mio: quello che scrivi nel diario
export const CAMPI = [
  { n: 'Il campo di raccolta nei prati', t: p('Quattro tende in un prato, una rete, un cancello largo quanto un\'auto. Un campo di raccolta, uno dei tanti messi in piedi in un pomeriggio.', 'I corpi cominciano prima della rete. Sono a gruppi, vicini, con le coperte tirate sulla testa. Hanno aspettato fuori tutta la notte che qualcuno aprisse, e poi è venuta la pioggia.'),
    mio: 'Un campo di raccolta in mezzo ai prati. Quattro tende, e fuori dalla rete decine di morti. Hanno aspettato tutta la notte che li facessero entrare.' },
  { n: 'Il campo di raccolta sotto le colline', t: p('Le tende sono a terra. Non le ha buttate giù il vento: qualcuno le ha tagliate per prendersi un pezzo di telo e ripararsi dalla pioggia.', 'Vicino ai sacchi di sabbia ci sono due soldati, e davanti a loro quelli che volevano passare. Un megafono è rimasto acceso finché ha avuto le pile.'),
    mio: 'Un altro campo di raccolta, sotto le colline. Hanno tagliato le tende per coprirsi. I soldati e quelli che volevano entrare sono caduti gli uni davanti agli altri.' },
  { n: 'Il campo di raccolta lungo la strada dei camion', t: p('Un campo più piccolo degli altri. Il cancello è aperto, spalancato dall\'interno: qui i soldati, alla fine, hanno fatto entrare tutti quelli che ci stavano.', 'Non è bastato. Chi non ci stava è ancora lì attorno, dove la pioggia l\'ha trovato.'),
    mio: 'In un campo lungo la strada i soldati avevano aperto il cancello a tutti. Non ci stavano. Quelli rimasti fuori sono ancora lì.' },
  { n: 'Il campo di raccolta in fondo alla valle', t: p('Qui qualcuno, la mattina, ha avuto il tempo di coprirne alcuni prima di partire. Una coperta a testa, tirata su fino ai capelli.', 'Poi le coperte sono finite.'),
    mio: 'Un campo in fondo alla valle. Qualcuno, la mattina dopo, ha coperto i morti prima di ripartire. Le coperte non sono bastate.' },
];
export const PRIMA = { // se ci arrivi prima che sia finita
  notte: 'Da lontano vedi i fari, e una folla che non finisce più. Gridano. Ogni tanto uno sparo, e la folla si sposta tutta insieme come l\'acqua in un secchio. Avvicinarsi adesso è una follia.',
  mattina: 'Più avanti si sentono dei motori diesel, tanti, e ordini gridati. Stanno caricando i camion. Con quella gente armata e stremata in giro è meglio aspettare che se ne vadano.',
};

// ---------- il centro grande, a nord: prima della frattura ----------
export const GRANDE = {
  titolo: 'Il centro grande',
  html: s => p('La piana si apre all\'improvviso, piatta fra le montagne, e il centro ne occupa un bel pezzo. File di tende, una dietro l\'altra, fino a dove arrivi a vedere. Attorno un muro di blocchi di cemento e filo spinato. Davanti al cancello i camion con il cassone ancora sporco di fango.',
    'Un soldato ti ferma da dietro i sacchi di sabbia. Non alza la voce, non ne ha più. Gli dici i loro nomi, il paese, il centro sulle colline. Lui apre un registro, scorre con il dito e si ferma.',
    '«Arrivati il giorno due. Una donna con dei ragazzi.» Guarda la riga ancora un momento, poi chiude il registro.', '«E adesso?» chiedi.', '«Adesso di qui non entra nessuno. Di più non posso dirti.»',
    'Alle sue spalle due soldati litigano a voce bassa. «L\'ordine è di portarli via», dice uno. «E noi con cosa ci difendiamo?», dice l\'altro. Lui si gira, e quelli smettono.',
    'Sul palo del cancello, all\'altezza della mano di un bambino, c\'è un pezzo di nastro rosso. Un nodo solo.',
    'Dietro il soldato è appesa una carta della zona. In mezzo alle montagne qualcuno ha cerchiato una valle, a matita. Lui vede che la guardi, e si sposta quel tanto che basta per coprirla.') +
    `<p class="need">I tuoi sono arrivati fin qui, il secondo giorno. ${s.bk?.trovati ? 'Adesso sono dietro la porta di un bunker, fra le montagne. Come ci siano finiti' : 'Che cosa sia successo dopo'}, ancora non lo sai.</p>`,
  diario: s => 'Ho trovato il centro grande, a nord. I miei ci sono arrivati il secondo giorno, con i camion: c\'erano i loro nomi sul registro e un nastro rosso al cancello. Non mi hanno fatto entrare, e fra di loro i soldati litigavano. ' + (s.bk?.trovati ? 'Come siano finiti da lì a quel bunker non lo so.' : 'Che cosa sia successo dopo non lo so.'),
};

// ---------- i morti attorno ai centri ----------
// Sempre gli stessi e sempre nello stesso posto. tipo: 'centro', 'campo', 'grande' · [x, y]: il cancello · libera(x, y): lì può stare un corpo
const QUANTI = { centro: [5, 11, 26], campo: [2, 5, 13], grande: [0, 0, 12] }; // [soldati, civili caduti nello scontro, civili presi dalla pioggia]
export function morti(tipo, [x, y], libera) {
  const out = [], H = (i, k) => hash(Math.floor(x) + i * 7, Math.floor(y) + k * 13, 947), Q = QUANTI[tipo];
  const metti = (chi, i, dove) => { for (let k = 0; k < 14; k++) { const [a, b] = dove(H(i, k * 2), H(i, k * 2 + 1)), X = Math.floor(a) + .5, Y = Math.floor(b) + .5;
    if (!libera(X, Y) || out.some(q => Math.hypot(q.x - X, q.y - Y) < 1.6)) continue;
    out.push({ id: `m${Math.floor(x)},${Math.floor(y)}:${i}`, scontro: tipo, x: X, y: Y, type: chi === 0 ? 'agente' : 'civile', ang: H(i, 90) * 6.283, pid: (H(i, 91) * 1e9) | 0, killed: chi < 2, rad: chi === 2, frugato: H(i, 92) < .65 }); return; } };
  let i = 0;
  for (let n = 0; n < Q[0]; n++) metti(0, i++, (a, b) => [x + (a - .5) * 14, y - 1 - b * 5]); // i soldati, dietro i sacchi
  for (let n = 0; n < Q[1]; n++) metti(1, i++, (a, b) => [x + (a - .5) * 16, y + 1 + b * 9]); // davanti al cancello
  for (let n = 0; n < Q[2]; n++) metti(2, i++, (a, b) => { const g = (a * 1.5 - .25) * Math.PI, r = 9 + b * b * 46; return [x + Math.cos(g) * r, y + (tipo === 'grande' ? 3 + Math.abs(Math.sin(g) * r) : Math.sin(g) * r)]; }); // respinti nei campi, tutto attorno
  return out;
}
export function descrivi(b) { // quando ne guardi uno
  const m = b.pid % 2, V = b.pid >> 3;
  if (b.type === 'agente') return ['Un soldato, dietro i sacchi. L\'elmetto è rotolato lontano. Avrà avuto vent\'anni.', 'Un soldato, a faccia in su. Ha ancora i guanti da lavoro: quel giorno aveva montato le tende.', 'Un soldato con la giacca strappata su una spalla. L\'hanno tirato in tanti, dall\'altra parte della transenna.'][V % 3];
  if (b.killed) return [`${m ? 'Un uomo' : 'Una donna'} a terra davanti alla transenna, con le mani ancora chiuse sulla rete.`, `${m ? 'Un uomo caduto' : 'Una donna caduta'} con la borsa della spesa al braccio. Dentro c'erano dei vestiti piegati.`, `${m ? 'Un uomo' : 'Una donna'} con una scarpa sola. Nella calca, chi cadeva non si rialzava più.`][V % 3];
  return [`${m ? 'Un uomo rannicchiato' : 'Una donna rannicchiata'} sotto un cappotto. La pioggia della prima notte è passata attraverso.`, `${m ? 'Un uomo seduto' : 'Una donna seduta'} contro niente, in mezzo al prato, le mani sul viso. La pelle è coperta di vesciche.`, `${m ? 'Un uomo steso' : 'Una donna stesa'} verso le luci del centro. Da qui le vedeva di sicuro.`, `${m ? 'Un uomo' : 'Una donna'} con un documento stretto in mano, già pronto da mostrare all'ingresso.`][V % 4];
}

// ---------- disegno ----------
// per terra attorno al cancello: le gomme dei camion che escono, le borse e le scarpe rimaste nella calca, i bossoli. (X, Y): il cancello sullo schermo
export function drawPiazzale(c, X, Y, s, neve, seme) {
  const H = (i, k) => hash(seme + i, k, 953);
  c.save(); c.translate(X, Y); c.globalAlpha = 1 - neve * .7;
  c.strokeStyle = 'rgba(25,22,18,.4)'; c.lineWidth = s * .3; c.setLineDash([s * .16, s * .1]);
  for (const [x, d] of [[-1.9, -5], [.5, 1.5]]) for (const w of [0, 1.5]) { c.beginPath(); c.moveTo((x + w) * s, -9 * s); c.lineTo((x + w) * s, 2 * s); c.quadraticCurveTo((x + w) * s, 8 * s, (x + w + d) * s, 13 * s); c.stroke(); }
  c.setLineDash([]);
  const COL = ['#6d4a32', '#39465a', '#7a2f2b', '#55603c', '#8a7a5c', '#2f2d31'];
  for (let i = 0; i < 34; i++) { const x = (H(i, 1) - .5) * 24, y = -2 + H(i, 2) * 14, t = H(i, 3); c.save(); c.translate(x * s, y * s); c.rotate(H(i, 4) * 6.28); c.fillStyle = COL[H(i, 5) * 6 | 0];
    if (t < .4) { c.beginPath(); c.ellipse(0, 0, s * .15, s * .07, 0, 0, 7); c.fill(); } // una scarpa
    else if (t < .75) { c.fillRect(-s * .24, -s * .16, s * .48, s * .32); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = s * .05; c.strokeRect(-s * .24, -s * .16, s * .48, s * .32); c.beginPath(); c.arc(0, -s * .16, s * .12, Math.PI, 0); c.stroke(); } // una borsa
    else { c.globalAlpha *= .8; c.beginPath(); c.moveTo(-s * .5, -s * .3); c.lineTo(s * .45, -s * .38); c.lineTo(s * .55, s * .3); c.lineTo(-s * .35, s * .36); c.closePath(); c.fill(); } // una coperta
    c.restore(); }
  c.fillStyle = '#c9a34a'; for (let i = 0; i < 40; i++) c.fillRect((H(i, 6) - .5) * 13 * s, (-3.5 + H(i, 7) * 2.6) * s, Math.max(1, s * .07), Math.max(1, s * .03));
  c.restore();
}
