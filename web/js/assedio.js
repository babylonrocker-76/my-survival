// Il rifugio assediato: la famiglia c'è arrivata, ma degli uomini armati hanno seguito le orme del gruppo e stanno lì fuori.
// st.ass = { t: nato, l: [x, y] il campo, b: [x0, y0] l'edificio, n: quanti ne restano, n0: quanti erano, visto, tr: 1 ci hai parlato, 2 non si parla più,
//            pace: fino a quando ti lasciano stare, patto: ti sei messo d'accordo con chi è dentro, sparo, volo, arso, esito: 'armi' | 'paura' | 'patto', tf, casa: la porta si è aperta }
// Nessun conto alla rovescia: chi è dentro resiste finché non arrivi tu. La storia si muove solo quando ti muovi tu.
const p = (...L) => L.map(t => `<p>${t}</p>`).join('');
const NUM = ['nessuno', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto'], num = n => NUM[n] || String(n);

export const UOMINI = facile => facile ? 4 : 6;
export const CEDONO = n0 => Math.floor(n0 / 3); // quando ne restano così pochi, gli ultimi se ne vanno
export const PREZZO = 2; // pezzi di cibo e acqua per ognuno di loro
export const CHI = { n: 'Uomo di guardia', p: 'uomini attorno al rifugio' }, CAPO = 'Quello che comanda';

export const VISTO = {
  titolo: 'Il rifugio',
  html: (come, A, prima) => p(
    prima ? 'Sei già stato qui, e c\'erano solo delle orme mezze coperte. <strong>Adesso c\'è qualcuno.</strong>'
      : 'Muri di pietra, un tetto carico, il bosco che finisce qualche metro più in basso. Isolato, lontano dalle strade. È come lo descriveva il foglio. <strong>È questo.</strong>',
    come === 'aria' ? 'Fai un giro largo. Dal camino esce un filo di fumo, e davanti alla porta le panche sono ammucchiate una sull\'altra. Poco più in là ci sono delle tende e un fuoco. <strong>Uomini, e hanno dei fucili.</strong> Uno alza la testa e ti segue con il braccio.'
      : come === 'lontano' ? 'Tieni fermo il respiro e guardi meglio. Dal camino esce un filo di fumo, e le imposte sono sbarrate da dentro. Poco più in là ci sono delle tende e un fuoco. <strong>Uomini, e hanno dei fucili.</strong> Guardano tutti la stessa porta.'
        : 'Poi senti le voci, e ti fermi. Dal camino esce un filo di fumo, e le imposte sono sbarrate da dentro. Poco più in là ci sono delle tende e un fuoco. <strong>Uomini, e hanno dei fucili.</strong> Guardano tutti la stessa porta.',
    'Le orme nella neve raccontano il resto: un gruppo con dei ragazzi è salito fin qui, e qualcuno li ha seguiti. ' + (come === 'aria' ? 'Un\'imposta si apre di un palmo, e una mano piccola sventola qualcosa di rosso, finché qualcuno non la tira indietro.' : 'A una finestra, fra due assi, è legato un nastro rosso. <strong>I nodi sono due.</strong>'),
    come === 'aria' ? '<strong>Sono loro.</strong>' : 'Un nodo vuol dire che stanno bene. Di due non ti hanno mai detto niente. Lo capisci lo stesso.') +
    `<p class="need">I tuoi sono lì dentro, vivi, e non possono uscire. Fuori ne conti ${num(A.n)}. Chi è dentro ha chiuso bene: resisterà, ma da solo non ne viene fuori. Come liberarli lo decidi tu: puoi affrontarli, prenderli uno alla volta, spaventarli dall'aria, bruciare le loro provviste, trattare, o arrivare di nascosto fino alla porta e metterti d'accordo con chi è dentro.</p>`,
  diario: 'Ho trovato il rifugio, e i miei sono lì dentro. Ma qualcuno ha seguito le loro orme: ci sono delle tende, un fuoco e degli uomini con i fucili che guardano la porta. Alla finestra ho visto il rosso del loro nastro. Devo tirarli fuori di lì.',
  log: n => `I tuoi sono nel rifugio, assediati. Là fuori sono in ${num(n)}.`,
};

export const META = {
  t: 'Libera la tua famiglia',
  why: A => `Sono chiusi nel rifugio, e fuori ci sono ancora ${A.n === 1 ? 'un uomo armato' : `${num(A.n)} uomini armati`}. ${A.patto ? 'Il soldato che è con loro aspetta che tu ti muova: sparerà anche lui.' : 'Affrontali, spaventali, tratta, oppure arriva alla porta senza farti vedere.'}`,
  porta: 'Bussa al rifugio', portaWhy: 'Se ne sono andati. Dietro quella porta ci sono i tuoi.',
  prima: 'È il rifugio di cui parlava il foglio. Quando ci sei passato c\'erano solo delle orme, mezze coperte. Torna a guardare.',
  dopo: 'Li hai ritrovati qui. C\'è una stufa, e la porta si apre.',
};

// ---- parlare con chi assedia ----
export const PARLA = {
  titolo: 'Quelli davanti alla porta',
  html: (A, armato) => p(A.tr ? '«Ancora tu.» Non abbassa il fucile, ma nemmeno lo alza.' : '«Fermo lì.» Un fucile ti segue, poi un altro. Quello che comanda fa due passi avanti e ti guarda le mani, poi lo zaino.',
    A.volo ? '«Eri tu, su quell\'aereo.» Non è una domanda. Dietro di lui qualcuno guarda il cielo.' : '«Lì dentro sono in quindici e mangiano. Noi mangiamo quando capita. È una questione di giorni: finiscono la legna, e aprono.»',
    'Alle sue spalle, dietro le assi della finestra, qualcosa si muove.') + `<p class="k">${A.n === 1 ? 'È rimasto da solo.' : `Sono in ${num(A.n)}.`} ${armato ? 'Guarda l\'arma che hai in mano.' : 'Tu hai le mani vuote.'}</p>`,
  paga: '«Allora ragioni.» Contano i pezzi due volte, smontano le tende, e uno di loro spegne il fuoco con gli scarponi. Passando davanti alla porta, quello che comanda batte due colpi sul legno, piano. Poi scendono nel bosco, in fila.',
  paura: 'Nessuno parla. Uno si gira a guardare gli altri, e gli altri guardano per terra. «Non vale la pena», dice qualcuno. Prendono gli zaini e lasciano le tende dove sono.',
  no: '«Hai finito?» Sputa di lato e toglie la sicura. «Adesso siete in sedici.»',
  passo: '«Bravo. Vattene.» Fai un passo indietro, poi un altro. Per qualche minuto ti lasciano stare.',
};
// ---- la voce dietro la porta ----
export const VOCE = {
  titolo: 'Dietro la porta',
  html: (A, nomeMio) => A.patto ? p('Appoggi la fronte al legno. «Sono ancora qui.»', '«Anche noi», dice lei, dall\'altra parte. «Stai attento.»')
    : p('Appoggi la mano sul legno e bussi piano, con un dito. Dentro si ferma tutto.', `Non dici chi sei. Dici: «Il biglietto è ancora valido?»`, 'Per un momento niente. Poi qualcosa cade, e una voce che conosci, vicinissima, dice solo: ' + `«${nomeMio}.»`,
      '«Non aprire», dici tu. Lei non apre. Vi parlate con la bocca contro le assi. Stanno bene. Hanno fame, ma stanno bene. Il più piccolo dorme con gli scarponi ai piedi, per essere pronto.',
      'Poi parla un uomo. È il soldato partito con loro dal bunker. «Ho un fucile e quattro colpi, e da solo non mi bastano. <strong>Quando ti muovi tu, sparo anch\'io.</strong>»') + '<p class="need">Quando gli uomini qui fuori ti daranno addosso, dalla finestra vi aiuteranno. Adesso allontanati, prima che ti vedano.</p>',
  diario: 'Sono arrivato fino alla porta senza farmi vedere, e ho parlato con i miei attraverso il legno. Stanno bene. Con loro c\'è un soldato con quattro colpi: quando mi muovo io, spara anche lui.',
  no: 'Se bussi adesso, li porti dritti alla porta. Prima levateli di dosso.',
  sparo: 'Due colpi dalla finestra del rifugio: il soldato ha mantenuto la parola. Là fuori qualcuno urla.',
};
export const FATTI = {
  volo: 'Passi così basso che le tende si gonfiano. Due di loro lasciano cadere tutto e corrono giù per il bosco, senza voltarsi.',
  rogo: k => `Le provviste prendono in fretta: prima il cartone, poi tutto il resto. Qualcuno grida. ${k === 1 ? 'Uno' : num(k)[0].toUpperCase() + num(k).slice(1)} di loro ${k === 1 ? 'guarda' : 'guardano'} il fuoco, poi il bosco, e ${k === 1 ? 'se ne va' : 'se ne vanno'}. Senza niente da mangiare, quassù non si resta.`,
  cedono: 'Quelli che restano si guardano. Sono in pochi, adesso, e lo sanno. Lasciano le tende e scappano fra gli alberi.',
  libero: 'Davanti al rifugio non c\'è più nessuno. Vai alla porta.',
  bomba: 'Il rifugio trema, ma i muri sono di pietra e il tetto tiene. Non farlo mai più.',
};

// ---- la porta si apre ----
export const APERTA = {
  titolo: ['La porta', 'Il biglietto'],
  pagine: (A, nomeMio) => [
    p({ patto: 'Se ne sono andati con la tua roba da mangiare negli zaini. Non te ne importa niente.', paura: 'Se ne sono andati senza che nessuno sparasse alla porta. Aspetti ancora un minuto, per essere sicuro.', armi: 'Non si sente più niente, solo il vento e il fuoco che si spegne da solo.' }[A.esito],
      'Bussi. Dietro la porta spostano qualcosa di pesante, poi qualcos\'altro. Ci mettono un tempo infinito.', '<strong>Poi si apre.</strong>',
      `Lei ti guarda come si guarda una cosa che si è smesso di aspettare a voce alta. «${nomeMio}», dice, e non dice altro. Il più piccolo ti arriva addosso alle gambe così forte che fai un passo indietro. Gli altri dopo. Restate lì sulla soglia, con il freddo che entra, e nessuno pensa a chiudere.`),
    p('Più tardi, vicino alla stufa, tiri fuori dalla tasca il biglietto che ti avevano lasciato a casa, sul tavolo della cucina. La matita è quasi sparita. Il più piccolo lo prende, lo liscia sul ginocchio e lo legge tutto, con il dito sotto le parole.', '«È ancora valido», dice.',
      'Dalla finestra lei slega il nastro rosso. Disfa uno dei due nodi, con calma, e lo rimette al suo posto.', '«Dove vai tu, veniamo noi», dice.') + '<p class="need">Hai ritrovato la tua famiglia. Da adesso sono con te e ti vengono dietro. Hanno fame, freddo, e addosso il minimo indispensabile.</p>'],
  diario: A => `La porta si è aperta. Sono tutti vivi. ${{ patto: 'A quelli là fuori ho dato da mangiare perché se ne andassero, e lo rifarei.', paura: 'Quelli là fuori se ne sono andati per paura, e per una volta la paura è servita a qualcosa.', armi: 'Di quelli là fuori non voglio scrivere, stasera.' }[A.esito]} Il biglietto l'ha riletto il più piccolo. È ancora valido.`,
  log: 'Hai ritrovato la tua famiglia.',
};
// chi c'è nel rifugio. fuori/dentro: dove si mettono lo decide game.js
export const GENTE = [
  { id: 'lei', n: 'Lei', fem: true, dice: ['«Ogni sera contavo i giorni ad alta voce, così li sentivano anche loro. Stasera non conto.»', '«Mangia qualcosa. Lo so che hai già mangiato. Mangia lo stesso.»', '«Al bunker ho scritto quel foglio con le mani che tremavano. Avevo paura che non lo trovassi, e avevo paura che lo trovassi e venissi.»'] },
  { id: 'grande', n: 'La più grande', child: true, fem: true, dice: ['«Ho tenuto io la legna. Il soldato dice che l\'ho contata giusta.»', '«Li sentivo parlare, là fuori. Di notte ridevano. Non l\'ho detto agli altri.»', '«Mi insegni quella cosa del fuoco? Quella che guardavi nei video.»'] },
  { id: 'mezza', n: 'La seconda', child: true, fem: true, dice: ['«Ho cucito io il nastro, quando si è strappato. Si vede?»', '«Ho freddo ai piedi da così tanto che non ci penso più.»', '«Quando bussavi, ho riconosciuto le dita.»'] },
  { id: 'piccolo', n: 'Il più piccolo', child: true, dice: ['«Io lo sapevo che arrivavi. L\'ho detto anche al soldato, e lui ha detto di sì, ma si vedeva che non ci credeva.»', '«Il biglietto lo tengo io, adesso. Tu lo perdi.»', '«Due nodi li ho inventati io. Uno vuol dire che stiamo bene. Due vuol dire vieni.»'] },
  { id: 'soldato', n: 'Il soldato', mil: 1, dice: ['«Quattro colpi. Li ho contati ogni mattina, come se di notte potessero crescere.»', '«Al bunker abbiamo diviso tutto in parti uguali. È stato l\'ultimo ordine, e ce lo siamo dato da soli.»', '«Se vuoi dormire, dormi. Alla porta ci sto io.»'] },
  { id: 'uno', n: 'Uno del gruppo', dice: ['«Il rifugio me lo ricordavo da bambino. Mi ricordavo la stufa. Il resto l\'ho inventato strada facendo, per farli camminare.»', '«Eravamo quindici alla partenza e siamo quindici adesso. Non so quanti possano dirlo.»'] },
];
export function drawNastro(c, x, y, s, nodi) { // il nastro rosso alla finestra, con i suoi nodi
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = Math.max(2, s * .13); c.beginPath(); c.moveTo(-s * .3, s * .05); c.quadraticCurveTo(0, s * .2, s * .3, s * .03); c.moveTo(0, s * .12); c.lineTo(-s * .06, s * .6); c.stroke();
  c.strokeStyle = '#c8402f'; c.lineWidth = Math.max(1.5, s * .09); c.beginPath(); c.moveTo(-s * .3, 0); c.quadraticCurveTo(0, s * .15, s * .3, -s * .02); c.moveTo(0, s * .08); c.lineTo(-s * .06, s * .56); c.stroke();
  c.fillStyle = '#e2563f'; for (let i = 0; i < nodi; i++) { c.beginPath(); c.arc(-s * .02 - i * s * .02, s * (.1 + i * .2), Math.max(1.6, s * .085), 0, 6.283); c.fill(); } c.restore();
}
