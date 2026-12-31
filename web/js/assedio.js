// Il rifugio assediato: la famiglia c'è arrivata, ma una banda numerosa ha seguito le orme del gruppo, si è accampata lì vicino e prova a prenderlo con la forza.
// st.ass = { v: 2, t: nato, l: [x, y] il campo principale, L: [[x, y]...] tutti i campi, arsi: [quali hai bruciato], b: [x0, y0] l'edificio, n: quanti ne restano, n0: quanti erano,
//            visto, tr: 1 ci hai parlato, 2 non si parla più, pagato, pace: fino a quando ti lasciano stare, patto: ti sei messo d'accordo con chi è dentro, spari: volte che dalla finestra ti hanno aiutato,
//            assalti: quanti ne hai visti, caduti: uomini presi da chi è dentro, ombra: quanti ne hai presi senza farti scoprire, volo, esito: 'armi' | 'paura' | 'patto', tf, casa: la porta si è aperta }
// Nessun conto alla rovescia: ogni assalto viene respinto, chi è dentro resiste finché non arrivi tu.
const p = (...L) => L.filter(Boolean).map(t => `<p>${t}</p>`).join('');
const NUM = ['nessuno', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove', 'venti', 'ventuno', 'ventidue', 'ventitré', 'ventiquattro'], num = n => NUM[n] || String(n);

export const UOMINI = facile => facile ? 16 : 24;
export const CEDONO = n0 => Math.floor(n0 / 3); // quando ne restano così pochi, gli ultimi se ne vanno
export const PREZZO = 12; // pezzi di cibo e acqua per mandarne via un terzo
export const ADDOSSO = facile => facile ? 3 : 4; // quanti te ne vengono addosso insieme: gli altri restano al riparo o tengono d'occhio la porta
export const ASSALTO = { attesa: 150, ogni: [130, 200], dura: 20, uomini: 8, caduti: 4 }; // secondi veri. Il primo è già in corso quando arrivi, e non finisce finché non ti avvicini (al massimo attesa); quanti vanno alla porta; quanti ne prende in tutto chi è dentro, per non fare tutto senza di te
export const CHI = { n: 'Assediante', p: 'uomini che assediano il rifugio' }, CAPO = 'Quello che comanda';

export const VISTO = {
  titolo: 'Il rifugio',
  html: (come, A, prima) => p( // quando arrivi l'attacco è già cominciato
    come === 'aria' ? 'Prima vedi i lampi. Piccoli, uno dietro l\'altro, attorno a un tetto isolato dove finisce il bosco. Poi capisci che cosa sono. <strong>Stanno sparando a quel rifugio.</strong>'
      : come === 'lontano' ? 'Metti a fuoco il tetto, e in quel momento vedi il primo lampo. Poi un altro. Il rumore arriva dopo. <strong>Stanno sparando a quel rifugio.</strong>'
        : 'Gli spari li senti prima di vedere il tetto. Uno, poi tanti, poi delle urla. Ti butti a terra e guardi fra i rami. <strong>Stanno attaccando il rifugio, adesso.</strong>',
    prima ? 'Sei già stato qui, e c\'erano solo delle orme mezze coperte. Adesso la neve è tutta calpestata, e poco più in là c\'è un accampamento: tende, fuochi, casse.' : 'È quello che descriveva il foglio: isolato, dove finisce il bosco, lontano dalle strade. Ma attorno la neve è tutta calpestata, e poco più in là c\'è un accampamento: tende, fuochi, casse.',
    'Degli uomini corrono verso la porta, piegati in due. Gli altri li coprono con i fucili. Da dentro rispondono piano, un colpo alla volta, come chi ha paura di finirli.',
    come === 'aria' ? 'Un\'imposta si apre di un palmo, e una mano piccola sventola qualcosa di rosso, finché qualcuno non la tira indietro. <strong>Sono loro.</strong>' : 'A una finestra, fra due assi, è legato un nastro rosso. <strong>I nodi sono due.</strong> Un nodo vuol dire che stanno bene. Di due non ti hanno mai detto niente. Lo capisci lo stesso.') +
    `<p class="need">I tuoi sono lì dentro, vivi, e non possono uscire. Fuori ne conti ${num(A.n)}. La porta per ora tiene, ma chi è dentro da solo non ne viene fuori, e quelli ci riproveranno. Tutti insieme non li batti. Però puoi assottigliarli: prenderli a piccoli gruppi, colpirli da lontano senza farti scoprire, bruciare i loro campi mentre sono alla porta, spaventarli o colpirli dall'aria, comprarne una parte, metterti d'accordo con chi è dentro. Quando saranno rimasti in pochi, molleranno.</p><p class="need">Un arco, una balestra o un'arma con il silenziatore non dicono a nessuno dove sei. Muoviti in furtivo (Z) e colpisci chi è isolato, o chi sta assaltando la porta: crederà che il colpo venga da dentro. Uno sparo normale invece ti porta addosso i più vicini.</p>`,
  diario: 'Ho trovato il rifugio mentre lo stavano attaccando, e i miei sono lì dentro. Una banda ha seguito le loro orme. Sono tanti, si sono accampati lì vicino e cercano di prendersi il rifugio con la forza. Alla finestra ho visto il rosso del loro nastro. Devo tirarli fuori di lì.',
  log: n => `Stanno attaccando il rifugio, e i tuoi sono lì dentro. Là fuori sono in ${num(n)}.`,
};

export const META = {
  t: 'Libera la tua famiglia',
  why: A => `Sono chiusi nel rifugio, e fuori ci sono ancora ${A.n === 1 ? 'un uomo armato' : `${num(A.n)} uomini armati`}. ${A.patto ? 'Ivan, il cacciatore che li ha portati fin qui, aspetta che tu ti muova: sparerà anche lui.' : 'Tutti insieme sono troppi: assottigliali, e quando resteranno in pochi scapperanno.'}`,
  porta: 'Bussa al rifugio', portaWhy: 'Se ne sono andati. Dietro quella porta ci sono i tuoi.',
  prima: 'È il rifugio di cui parlava il foglio. Quando ci sei passato c\'erano solo delle orme, mezze coperte. Torna a guardare.',
  dopo: 'I tuoi sono qui, e la porta adesso si apre.',
};

// ---- parlare con chi assedia ----
export const PARLA = {
  titolo: 'Quelli davanti alla porta',
  html: (A, armato) => p(A.tr ? '«Ancora tu.» Non abbassa il fucile, ma nemmeno lo alza.' : '«Fermo lì.» Un fucile ti segue, poi un altro. Quello che comanda fa due passi avanti e ti guarda le mani, poi lo zaino.',
    A.volo ? '«Eri tu, su quell\'aereo.» Non è una domanda. Dietro di lui qualcuno guarda il cielo.' : '«Lì dentro hanno un tetto, una stufa e da mangiare. Noi siamo di più. Due volte ci hanno respinti, la terza non ci riescono.»',
    A.ombra ? '«Mi mancano degli uomini, e nessuno ha visto niente.» Ti guarda le mani più a lungo del necessario.' : '',
    A.pagato ? '«Quelli che volevano la tua roba se ne sono andati. Io voglio quella porta.»' : 'Non tutti hanno la sua faccia. Qualcuno, più indietro, guarda il tuo zaino e non la porta.') + `<p class="k">${A.n === 1 ? 'È rimasto da solo.' : `Sono in ${num(A.n)}.`} ${armato ? 'Guarda l\'arma che hai in mano.' : 'Tu hai le mani vuote.'}</p>`,
  paga: k => `Rovesci la roba sulla neve. Quello che comanda non la guarda nemmeno, ma gli altri sì. In ${num(k)} raccolgono tutto, si caricano gli zaini e scendono nel bosco, sordi a chi li chiama vigliacchi.`,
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
      '«C\'è Ivan, qui con noi», dice lei. «Ci ha portati lui. Non hanno ancora passato la porta per merito suo.» Poi parla un uomo, senza fretta, come se foste seduti a tavola. «Ho il fucile da caccia e quattro colpi, e da solo non mi bastano. <strong>Quando ti muovi tu, sparo anch\'io.</strong>»') + '<p class="need">Quando gli uomini qui fuori ti daranno addosso, dalla finestra vi aiuteranno. Adesso allontanati, prima che ti vedano.</p>',
  diario: 'Sono arrivato fino alla porta senza farmi vedere, e ho parlato con i miei attraverso il legno. Stanno bene. Con loro c\'è Ivan, il cacciatore che li ha guidati dal bunker, ed è lui che ha tenuto la porta fin qui. Gli restano quattro colpi: quando mi muovo io, spara anche lui.',
  no: 'Se bussi adesso, li porti dritti alla porta. Prima levateli di dosso.',
  sparo: 'Due colpi dalla finestra del rifugio: Ivan ha mantenuto la parola. Là fuori qualcuno urla.',
};
export const ASSALTI = {
  via: ['Un fischio, poi delle urla. Escono dal campo di corsa, piegati in due, verso la porta del rifugio.', 'Ci riprovano. Un gruppo parte verso il rifugio, e gli altri coprono con i fucili.', '«Adesso!» Corrono di nuovo verso la porta.'],
  fine: ['Dalle finestre rispondono, un colpo alla volta. Alla fine quelli fuori tornano indietro. La porta ha tenuto.', 'Si ritirano verso le tende, trascinando i piedi. La porta è ancora chiusa.'],
  dritta: 'Mentre sono alla porta, i campi sono mezzi vuoti.',
};
// quelli che cadono senza che gli altri capiscano da dove
export const OMBRA = {
  porta: 'Cade davanti alla porta. Gli altri guardano le finestre: credono che il colpo sia venuto da dentro.',
  mancano: 'Nel campo qualcuno chiama dei nomi, e non risponde nessuno. In due raccolgono lo zaino e se ne vanno senza dirlo agli altri.',
};
export const FATTI = {
  volo: 'Passi così basso che le tende si gonfiano. Un gruppo intero lascia cadere tutto e corre giù per il bosco, senza voltarsi.',
  rogo: k => `Le provviste prendono in fretta: prima il cartone, poi tutto il resto. Qualcuno grida. ${k === 1 ? 'Uno' : num(k)[0].toUpperCase() + num(k).slice(1)} di loro ${k === 1 ? 'guarda' : 'guardano'} il fuoco, poi il bosco, e ${k === 1 ? 'se ne va' : 'se ne vanno'}. Senza niente da mangiare, quassù non si resta.`,
  cedono: 'Quelli che restano si guardano. Sono in pochi, adesso, e lo sanno. Lasciano le tende e scappano fra gli alberi.',
  libero: 'Attorno al rifugio non c\'è più nessuno. Vai alla porta.',
  bomba: 'Il rifugio trema, ma i muri sono di pietra e il tetto tiene. Non farlo mai più.',
};

// ---- la porta si apre ----
export const APERTA = {
  titolo: ['La porta', 'Li hai trovati', 'L\'abbraccio', 'Il biglietto'], // un quadro animato per pagina (abbraccio.js)
  pagine: (A, nomeMio) => [
    p({ patto: 'Gli ultimi se ne sono andati. Una parte l\'hai comprata con la tua roba da mangiare, e non te ne importa niente.', paura: 'Se ne sono andati senza che nessuno sparasse alla porta. Aspetti ancora un minuto, per essere sicuro.', armi: 'Non si sente più niente, solo il vento e il fuoco che si spegne da solo.' }[A.esito],
      'Bussi. «È lui», dice Ivan da dentro. Dietro la porta spostano qualcosa di pesante, poi qualcos\'altro. Ci mettono un tempo infinito.', '<strong>Poi si apre.</strong>'),
    p(`Lei ti guarda come si guarda una cosa che si è smesso di aspettare a voce alta. «${nomeMio}», dice, e non dice altro.`, 'Il più piccolo è già partito. Corre storto, con gli scarponi slacciati, e ti arriva addosso così forte che finisci con un ginocchio nella neve. Dietro di lui le ragazze, tutte e due insieme. Poi lei.'),
    p('Vi stringete tutti e cinque, e per un po\' non si capisce di chi siano le braccia. La più grande piange senza fare rumore, come fanno i grandi. La seconda ride e piange, e non riesce a smettere né l\'una né l\'altra cosa.', '«Lo sapevo», dice il più piccolo dentro la tua giacca. «Lo sapevo, lo sapevo.»', 'Lei ti tiene la fronte contro la fronte. Avete la faccia bagnata e il freddo la fa bruciare. Vorresti dire qualcosa. Non ti viene niente, e va bene così.'),
    p('Ivan è rimasto sulla porta, girato verso il bosco, per lasciarvi soli. Gli dici grazie. «Hanno camminato loro», risponde.', 'Più tardi, vicino alla stufa, tiri fuori dalla tasca il biglietto che ti avevano lasciato a casa, sul tavolo della cucina. La matita è quasi sparita. Il più piccolo lo prende, lo liscia con la mano e lo legge tutto, con il dito sotto le parole.', '«È ancora valido», dice.',
      'Lei ha slegato il nastro rosso dalla finestra. Disfa uno dei due nodi, con calma, e te lo mostra. Ne resta uno.', '«Stanotte dormiamo tutti nella stessa stanza», dice. «Domani è domani.»') + '<p class="need">Hai ritrovato la tua famiglia. Da adesso viene con te. Hanno fame, freddo, e addosso il minimo indispensabile.</p>'],
  diario: A => `La porta si è aperta. Sono tutti vivi. ${{ patto: 'A una parte di quelli là fuori ho dato da mangiare perché se ne andassero, e lo rifarei.', paura: 'Quelli là fuori se ne sono andati per paura, e per una volta la paura è servita a qualcosa.', armi: 'Di quelli là fuori non voglio scrivere, stasera.' }[A.esito]} Il biglietto l'ha riletto il più piccolo. È ancora valido.`,
  log: 'Hai ritrovato la tua famiglia.',
};
// la famiglia: lei, due figlie e un figlio (look e statura valgono sulla mappa e nella scena dell'incontro). Con loro il soldato e gli altri del gruppo.
// Ivan, montanaro e cacciatore: ha difeso il bunker, li ha guidati al rifugio e spara dalla finestra durante l'assedio. resta: non parte con la famiglia; casa: resta al rifugio anche dopo
// chi c'è nel rifugio. fuori/dentro: dove si mettono lo decide game.js
export const GENTE = [
  { id: 'lei', n: 'Lei', fem: true, eta: 40, look: { jacket: '#7d4038', skin: '#d8b394', hair: '#4a2f1e', chioma: 'lunghi', hat: null, scarf: '#b9a27c', boots: '#2a2420', statura: 1 }, dice: ['«Ogni sera contavo i giorni ad alta voce, così li sentivano anche loro. Stasera non conto.»', '«Mangia qualcosa. Lo so che hai già mangiato. Mangia lo stesso.»', '«Al bunker ho scritto quel foglio con le mani che tremavano. Avevo paura che non lo trovassi, e avevo paura che lo trovassi e venissi.»'] },
  { id: 'grande', n: 'La più grande', fem: true, child: true, eta: 14, look: { jacket: '#3f5a52', skin: '#d8b394', hair: '#3a2519', chioma: 'coda', hat: null, boots: '#2a2420', statura: .92 }, dice: ['«Ho tenuto io la legna. Ivan dice che l\'ho contata giusta.»', '«Li sentivo parlare, là fuori. Di notte ridevano. Non l\'ho detto agli altri.»', '«Mi insegni quella cosa del fuoco? Quella che guardavi nei video.»'] },
  { id: 'mezza', n: 'La seconda', fem: true, child: true, eta: 10, look: { jacket: '#8a6a2e', skin: '#dcb99b', hair: '#7a5232', chioma: 'trecce', hat: 'berretto', hatCol: '#5a3d5e', boots: '#2a2420', statura: .78 }, dice: ['«Ho disegnato tutti i giorni, dietro le etichette delle scatole. Poi ti faccio vedere. Alcuni sono brutti.»', '«Quando sparavano cantavo piano, così lui non sentiva. Conosco solo tre canzoni.»', '«Hai le mani fredde. Dammele.»'] },
  { id: 'piccolo', n: 'Il più piccolo', child: true, eta: 6, look: { jacket: '#35557a', skin: '#dcb99b', hair: '#5a3a22', chioma: 'corti', hat: 'berretto', hatCol: '#8a2f28', boots: '#2a2420', statura: .62 }, dice: ['«Io lo sapevo che arrivavi. L\'ho detto anche a Ivan, e lui ha detto di sì, ma si vedeva che non ci credeva.»', '«Il biglietto lo tengo io, adesso. Tu lo perdi.»', '«Due nodi li ho inventati io. Uno vuol dire che stiamo bene. Due vuol dire vieni.»'] },
  { id: 'ivan', n: 'Ivan', resta: 1, casa: 1, look: { jacket: '#4a4a2c', skin: '#c99f7e', hair: '#8d877c', chioma: 'corti', barba: 1, hat: 'berretto', hatCol: '#3a3f2a', boots: '#2a2018', statura: 1.05 }, dice: ['«Ci venivo con mio padre, quando il tetto era nuovo. Non pensavo di portarci dei bambini, d\'inverno.»', '«I tuoi camminano bene. Il piccolo si è lamentato una volta sola, e aveva ragione lui.»', '«Tua moglie diceva che saresti arrivato. Io dicevo di sì, per farla dormire. Meglio così.»', '«Se stanotte senti dei passi sul tetto sono io. Da lassù si vede tutto il bosco.»'], dopo: ['«Le vostre orme le ho cancellate fino al bosco. Oltre, tocca a voi.»', '«Io resto. Se risale qualcuno, trova me.»'] },
  { id: 'soldato', n: 'Il soldato', mil: 1, resta: 1, dice: ['«Alla finestra ci stava Ivan. Io gli dicevo quanti erano. Non ha mai sbagliato una volta.»', '«Al bunker abbiamo diviso tutto in parti uguali. È stato l\'ultimo ordine, e ce lo siamo dato da soli.»', '«Se vuoi dormire, dormi. Alla porta ci sto io.»'] },
  { id: 'uno', n: 'Uno del gruppo', resta: 1, dice: ['«Ivan camminava davanti e ogni cento passi si voltava a contarci. Muoveva le labbra. Quindici, ogni volta.»', '«Eravamo quindici alla partenza e siamo quindici adesso. Non so quanti possano dirlo.»'] },
];
export function drawNastro(c, x, y, s, nodi) { // il nastro rosso alla finestra, con i suoi nodi
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = Math.max(2, s * .13); c.beginPath(); c.moveTo(-s * .3, s * .05); c.quadraticCurveTo(0, s * .2, s * .3, s * .03); c.moveTo(0, s * .12); c.lineTo(-s * .06, s * .6); c.stroke();
  c.strokeStyle = '#c8402f'; c.lineWidth = Math.max(1.5, s * .09); c.beginPath(); c.moveTo(-s * .3, 0); c.quadraticCurveTo(0, s * .15, s * .3, -s * .02); c.moveTo(0, s * .08); c.lineTo(-s * .06, s * .56); c.stroke();
  c.fillStyle = '#e2563f'; for (let i = 0; i < nodi; i++) { c.beginPath(); c.arc(-s * .02 - i * s * .02, s * (.1 + i * .2), Math.max(1.6, s * .085), 0, 6.283); c.fill(); } c.restore();
}
