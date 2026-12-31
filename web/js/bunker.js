// I cinque bunker. Stanno tutti nella stessa zona di montagna, e la famiglia è dietro una sola delle cinque porte: quale, cambia a ogni partita.
// Alle porte negano tutti. Si capisce confrontando quello che si vede davanti a ogni porta con quello che si viene a sapere sul posto dove
// sono loro: la cascata, il generatore, la campana, i binari. Quando arrivano le notizie lo decide game.js ("I CINQUE BUNKER").
// All'alba del giorno 18 (T_VUOTI) i bunker si svuotano: scorte finite, nessun ordine, soldati che se ne vanno. Chi è rimasto divide tutto in parti
// uguali e ogni gruppo prende una direzione. Quello della famiglia va verso un rifugio della zona: è la meta nuova («riparo» in indizi.js).
// Che cosa si trova al rifugio, e se i tuoi ci sono arrivati, la storia non lo dice ancora.
// st.bk = { vero: quale, noto: quando hai saputo che sono cinque, visti: { i: minuto }, tr: { tratto: minuto }, lotti: { i: [lx, ly] }, certo, trovati,
//   vuoti: { i: minuto } i bunker visti dopo l'abbandono, pianta: quando hai visto com'è fatta ogni porta, partiti: quando hai trovato i loro fogli, rif: il rifugio (id in rifugi.js), avviso }
import { hash } from './world.js';

export const T_VUOTI = 18 * 1440 + 5 * 60;
export const vuoti = s => s.t >= T_VUOTI;
let spenti = false; // per il disegno: porte aperte, luci e generatori spenti
export const setSpenti = v => { spenti = v; };
// i rifugi dove può essere andato il gruppo: a una giornata di cammino dalle porte, sotto i 2100 metri, con posto per tanti
export const RIPARI = ['46.29848,9.77689', '46.29595,9.77847', '46.22851,9.82258', '46.23719,9.77699'];

// quello che si riconosce. si/no: come lo scrivi nel diario quando sai che dai tuoi è così
export const TRATTI = {
  acqua: { n: 'la cascata', si: 'Dove stanno loro si sente una cascata.', no: 'Dove stanno loro non si sente acqua.' },
  motore: { n: 'il generatore', si: 'Dove stanno loro c\'è un generatore a gasolio.', no: 'Dove stanno loro non c\'è nessun generatore.' },
  campana: { n: 'la campana', si: 'Dove stanno loro suona una campana.', no: 'Dove stanno loro non suona nessuna campana.' },
  binari: { n: 'i binari', si: 'Dove stanno loro ci sono dei binari: è una vecchia miniera.', no: 'Dove stanno loro non ci sono binari.' },
};
const K = Object.keys(TRATTI);
// ogni porta ha due tratti su quattro, e non ce ne sono due uguali: tre notizie bastano sempre a riconoscere quella giusta
export const BUNKER = [
  { n: 'Volpe', lat: 46.2870, lon: 9.8450, t: ['acqua', 'motore'], ap: 'Il portale è sotto una cascata mezza gelata, e l\'acqua batte così forte che la sentinella deve gridare. Di fianco, da un tubo, esce il fumo nero di un generatore a gasolio. Nessuna campana, nessun binario: solo cemento.',
    chi: 'Dietro la porta si intravede una fila di barelle. Una dottoressa fuma seduta su una cassa, con i guanti ancora addosso.' },
  { n: 'Larice', lat: 46.3070, lon: 9.8300, t: ['acqua', 'campana'], ap: 'Un torrente salta giù accanto al portale e fa girare una turbina grande come un armadio: niente motori, niente fumo. Sul tetto di cemento c\'è una campana, e mentre ti avvicini qualcuno la suona due volte. Per terra solo ghiaia, senza binari.',
    chi: 'C\'è della biancheria stesa ad asciugare, tutta di misure da adulto.' },
  { n: 'Nevaio', lat: 46.3150, lon: 9.8150, t: ['motore', 'campana'], ap: 'È la porta più alta, e la più fredda. Un generatore batte sotto un telo, con le taniche in fila. Su un palo c\'è una campana: la suonano a ogni cambio della guardia. Acqua non ce n\'è, sciolgono la neve in un bidone. Binari nemmeno.',
    chi: 'Gli uomini di guardia hanno la barba lunga e le mani fasciate. Uno, dentro, tossisce senza smettere.' },
  { n: 'Ghisa', lat: 46.2850, lon: 9.8975, t: ['campana', 'binari'], ap: 'Era una miniera. Dal portale escono due binari arrugginiti, con un carrello fermo in mezzo. La campana dei minatori è ancora al suo posto, lucida di mani. Non si sente né acqua né motore: le lampade vanno a batterie, e sono quasi tutte spente.',
    chi: 'Sul carrello ci sono dei sacchi di patate contati col gesso. Il numero è stato corretto molte volte, sempre in meno.' },
  { n: 'Quarzo', lat: 46.2710, lon: 9.8530, t: ['motore', 'binari'], ap: 'Una vecchia galleria di cava, rimessa a nuovo con molti soldi. I binari spariscono sotto una porta che sembra quella di una banca. Un generatore ronza dietro una grata, regolare, ben tenuto. Niente cascate, niente campane.',
    chi: 'Tutto è pulito. La neve è spalata a filo, le telecamere si girano piano quando ti muovi.' },
];
export const ha = (i, k) => BUNKER[i].t.includes(k);
export const nome = i => `«${BUNKER[i].n}»`;
const prima = t => t.replace('stanno loro', 'stavano loro').replace('si sente', 'si sentiva').replace('c\'è', 'c\'era').replace('ci sono', 'c\'erano').replace(/suona /, 'suonava ').replace('è una', 'era una');
const trTxt = (s, k) => { const t = TRATTI[k][vere(s, k) ? 'si' : 'no']; return vuoti(s) ? prima(t) : t; };
export const vere = (s, k) => ha(s.bk.vero, k); // com'è, dove stanno loro
export const mancano = s => K.filter(k => !s.bk.tr[k]);
// una porta vista, contro le notizie che hai. '?' non l'hai vista · 'no' non può essere · 'forse' · 'si' tre cose su tre combaciano
export function stato(s, i) {
  if (s.bk.vuoti?.[i] !== undefined && i !== s.bk.vero) return 'no'; // ci hai cercato, e i loro nomi non c'erano
  const T = K.filter(k => s.bk.tr[k]); if (s.bk.visti[i] === undefined && !s.bk.pianta) return '?';
  if (T.some(k => ha(i, k) !== vere(s, k))) return 'no'; return T.length >= 3 ? 'si' : 'forse';
}
// la porta giusta, quando la si può sapere: tutto combacia, o le altre quattro sono escluse
export function risolto(s) { const S = BUNKER.map((_, i) => stato(s, i)), i = S.indexOf('si'); if (i >= 0) return i; return S.filter(x => x === 'no').length === 4 ? S.findIndex(x => x !== 'no') : -1; }
export const perche = (s, i) => { const k = K.find(k => s.bk.tr[k] && ha(i, k) !== vere(s, k)); return k ? trTxt(s, k) + (ha(i, k) ? ' Qui invece sì.' : ' Qui no.') : 'I loro nomi non c\'erano.'; };
export const stTxt = (s, i) => ({ '?': 'Non ci sei ancora stato.', forse: vuoti(s) && s.bk.visti[i] === undefined ? 'Potevano essere qui: quello che sai, per ora, combacia. Non ci sei ancora stato.' : vuoti(s) ? 'Potevano essere qui. Alla porta avevano negato, ma negavano dappertutto.' : 'Potrebbe essere questo. Alla porta negano, ma negano dappertutto.', si: vuoti(s) ? 'Combacia tutto. Erano qui.' : 'Combacia tutto. Sono qui.', no: 'Escluso. ' + perche(s, i) })[stato(s, i)];

// Dopo l'abbandono, in ogni bunker si trova una traccia di dove stavano loro. Quello giusto si riconosce dalle tracce, non per caso: finché le notizie
// lasciano aperta un'altra porta, la famiglia non era in quella dove entri. La prima traccia lascia aperte più porte che può, le altre stringono.
// Cambia s.bk.vero se serve, senza mai contraddire quello che sai già. Restituisce la traccia ('' se le sai tutte), o null se i tuoi erano proprio qui.
export function traccia(s, i) {
  const B = s.bk, fisso = B.certo || B.trovati || B.visti[B.vero] !== undefined, note = K.filter(k => B.tr[k]), M = mancano(s);
  const poss = BUNKER.map((_, j) => j).filter(j => j !== i && B.vuoti?.[j] === undefined && note.every(k => ha(j, k) === vere(s, k)));
  const liberi = poss.filter(j => B.visti[j] === undefined); if (i === B.vero && (fisso || !liberi.length)) return null;
  const V = fisso || !liberi.length ? [B.vero] : liberi, prima = !Object.keys(B.vuoti || {}).length; if (!M.length) { if (!V.includes(B.vero)) B.vero = V[0]; return ''; }
  const O = V.flatMap(v => M.map(k => ({ v, k, r: poss.filter(j => ha(j, k) === ha(v, k)).length, x: Math.random() }))).sort((a, b) => (prima ? b.r - a.r : a.r - b.r) || a.x - b.x)[0];
  B.vero = O.v; return O.k;
}

// come arrivano le notizie [se dove stanno loro c'è, se non c'è]
export const VOCI = {
  gente: { motore: ['Portavo il gasolio, lassù. Il camion col nastro rosso allo specchietto si è fermato alla porta dove scaricavo io: il generatore lo senti prima di vederla.', 'Portavo il gasolio, lassù. Il camion col nastro rosso allo specchietto l\'ho visto, sì, ma è andato dove io non scaricavo mai: lì di motori non ne hanno.'] },
  porta: { acqua: ['Quel camion è ripartito verso la porta con la cascata. L\'autista diceva che lì non si riesce a dormire.', 'Quel camion è andato dove acqua non ce n\'è. Mi avevano chiesto due taniche, prima di ripartire.'],
    motore: ['Da loro il gasolio arriva ancora. Hanno il generatore, e la luce anche di notte. L\'ho sentito dire dal cuoco.', 'Da loro non c\'è neanche un generatore. Ci hanno chiesto le candele, per i ragazzi.'],
    campana: ['Quando il vento gira si sente la loro campana. L\'altra sera l\'ha suonata un bambino: si capiva da come andava storta.', 'Da loro non c\'è una campana. Ci hanno chiesto un fischietto, per chiamare i ragazzi a mangiare.'],
    binari: ['Li hanno messi in una galleria con i binari. I ragazzi giocano sul carrello: me l\'ha detto uno che ci porta il pane.', 'Non sono in una miniera, questo lo so. Chi ci porta il pane dice che per terra è tutto liscio, niente binari.'] },
  quaderno: { acqua: ['Settore dodici: chiedono cera per le orecchie. Con la cascata i ragazzi non dormono.', 'Settore dodici: due taniche al giorno, da portare a mano. Lì di acqua non ne scorre.'],
    motore: ['Settore dodici: gasolio finito. Da stanotte il loro generatore resta spento.', 'Settore dodici: altre candele. Lì un generatore non c\'è mai stato.'],
    campana: ['Settore dodici: la campana l\'ha suonata di nuovo il bambino. Lasciatelo fare.', 'Settore dodici: mandare un fischietto. Lì una campana non c\'è.'],
    binari: ['Settore dodici: il carrello è uscito dai binari. Le casse si portano a spalla.', 'Settore dodici: niente binari, niente carrello. Le casse si portano a spalla.'] },
};
const p = (...L) => L.map(t => `<p>${t}</p>`).join('');
export const BIVIO = {
  titolo: 'Cinque porte',
  html: (prima, s, alto) => (alto ? p('Da terra non l\'avresti mai capito. Da quassù si vede tutto insieme: una strada sola che sale fra le montagne, poi si apre come le dita di una mano.', 'In fondo a ogni dito c\'è un piazzale, contro una parete di roccia, e nella roccia c\'è una porta. Le conti due volte. Sono bunker. <strong>Cinque.</strong>', 'Sulla carta che hai con te ci scrivi accanto i nomi, dipinti in grande sul cemento.') : prima ? p('Ci ripensi da giorni, a quella sentinella. Scuoteva la testa, e intanto teneva il pollice su una cartellina. Sulla cartellina c\'erano cinque nomi, uno sotto l\'altro. «Volpe» era solo il primo.', 'Non è un bunker. Sono cinque, tutti nella stessa zona. I tuoi potrebbero essere dietro una qualunque di quelle porte.')
    : p('La strada finisce contro una sbarra rossa. Oltre, la neve è segnata da solchi di catene, ma non vanno in una direzione sola: si aprono come le dita di una mano.', 'Sul palo della sbarra ci sono cinque tavolette di legno, cinque frecce, cinque nomi. Sono bunker. <strong>Cinque.</strong>', 'Sotto l\'ultima tavoletta è legato un pezzo di nastro rosso. Un nodo solo. Sono passati di qui, e da qui in poi non sai più dove.')) +
    p(`<strong>${BUNKER.map(b => b.n).join(', ')}.</strong>`, `Dietro una di quelle porte ${vuoti(s) ? 'c\'erano' : 'ci sono'} i tuoi. ${s?.frattura?.vero ? 'Ce li hanno portati i lealisti, la notte in cui il centro grande si è spaccato.' : 'Come ci siano arrivati, e perché, non lo sai ancora.'} ${vuoti(s) ? 'Ma lassù non si muove niente: nessuna luce, nessun motore, nessuno che ti gridi di fermarti.' : 'E chi sta di guardia dice di no a tutti.'}`) +
    `<p class="need">Le cinque porte sono sulle mappe (M) e fra gli obiettivi (L). ${vuoti(s) ? `Quale sia quella giusta non lo sai. ${alto ? 'Atterra vicino a una porta, poi vai a vederla a piedi.' : 'Comincia da una qualunque.'} Dentro cerca le tracce dei tuoi: ognuna ti dice qualcosa del posto dove stavano.` : 'Vai a vederle: ognuna è diversa. Poi raccogli notizie sul posto dove li hanno messi, e confronta.'} Il confronto è nel diario (J), «La tua famiglia».</p>`,
  diario: 'Il bunker non è uno. Sono cinque, tutti nella stessa zona: Volpe, Larice, Nevaio, Ghisa e Quarzo. I miei sono dietro una di quelle porte, e nessuno mi dirà quale.',
  diarioVuoti: 'Il bunker non è uno. Sono cinque, tutti nella stessa zona: Volpe, Larice, Nevaio, Ghisa e Quarzo. I miei li avevano messi dietro una di quelle porte. Ma lassù non si vede una luce, e nessuno mi ha fermato.',
};
export function visita(s, i, X) { // X: { arma, voci: [parole] }
  const B = BUNKER[i];
  return p(B.ap, `${X.arma ? 'Una voce ti ordina di abbassare l\'arma. Aspetta che tu lo faccia, poi ti lascia avvicinare.' : 'Ti fanno avvicinare piano, con le mani in vista.'} ${B.chi}`,
    'Dici i loro nomi. L\'uomo guarda una cartellina, ma non scorre nessuna pagina. «Nessuno con quel nome.»') +
    (X.voci.length ? p('Sei già lontano dalla porta quando senti correre sulla neve. È uno dei soldati più giovani. Non ti guarda in faccia.', ...X.voci.map(t => `«${t}»`), '«Io non ti ho detto niente.»')
      : p('Ti accompagnano indietro fino alla sbarra. Stavolta nessuno ti corre dietro.')) + `<p class="need">${nome(i)}: ${stTxt(s, i)}</p>`;
}
export const CERTO = (i, s) => p(`Ripassi tutto da capo, porta per porta, notizia per notizia. Non resta che un nome: <strong>${BUNKER[i].n}</strong>.`, vuoti(s) ? 'Erano lì. Se hanno lasciato qualcosa per te, è dietro quella porta.' : 'Là hanno detto che non c\'era nessuno. L\'hanno detto dappertutto. Ma stavolta non devi chiedere: sai.') + `<p class="need">Vai a ${nome(i)}. È il tuo nuovo obiettivo.</p>`;
export const certoDiario = i => `Ho capito qual è la porta. È ${nome(i)}: tutto quello che so combacia, e le altre no.`;
export const TROVATI = { // qui li hanno portati i lealisti (fazioni.js); nessuno apre perché le scorte sono contate
  html: (s, i, nomeMio) => p('Non chiedi se sono qui. Racconti: il nastro rosso, la notte della pioggia, i camion, quello che si sente da dietro questa porta. L\'uomo di guardia, con la fascia bianca al braccio, ti ascolta fino in fondo, poi preme un tasto e dice: «Portateli al citofono».',
    'Fruscio. Un respiro troppo vicino al microfono.', `«${nomeMio}?»`, 'Per un po\' non parla nessuno dei due. Poi una voce più piccola, da dietro: «Digli che il biglietto è ancora valido». Da sotto la porta spunta un pezzo di nastro rosso. Ha un nodo solo.',
    '«Stanno bene», dice l\'uomo, e toglie il dito dal tasto. «Mangiano, sono al caldo. Ma contiamo le scatolette, e gli ordini arrivano sempre meno. Se apro a te devo aprire a tutti. Questa porta resta chiusa.»', 'La telecamera sopra il portale ti segue finché non sei sparito fra gli alberi.') +
    (s.frattura?.vero ? '<p class="need">Li hai trovati. Sono vivi, e sanno che ci sei. Li hanno portati qui i lealisti, quando il centro grande si è spaccato. Non aprono perché le scorte non bastano: così non può durare.</p>' : '<p class="need">Li hai trovati. Sono vivi, e sanno che ci sei. Non aprono perché le scorte non bastano: così non può durare. Come siano finiti qui, è ancora da capire.</p>'),
  diario: i => `Li ho trovati. Sono dentro ${nome(i)}. Ho sentito le loro voci. Stanno bene, ma la porta non si apre: contano le scatolette, e gli ordini arrivano sempre meno. Non può durare.`,
};

// ---------- dopo l'abbandono ----------
// ap: com'è il posto adesso (i due tratti si riconoscono ancora) · via: dov'è andato chi stava lì
const VUOTO = [
  { ap: 'La cascata batte ancora sulla roccia, e adesso è l\'unico rumore. Il generatore è spento, con lo sportello aperto e il serbatoio asciutto. Nessuna campana, nessun binario. La porta è socchiusa.',
    via: 'Dentro restano le barelle, in fila, con le coperte piegate. Sulla lavagna dell\'infermeria c\'è scritto: «I feriti che camminano scendono in città con la dottoressa. Forse all\'ospedale è rimasto qualcosa».' },
  { ap: 'Il torrente fa ancora girare la turbina, a vuoto: i cavi sono staccati. La campana pende ferma sul tetto. Nessun motore, solo ghiaia per terra. La porta è spalancata, e dentro è entrata la neve.',
    via: 'Il filo della biancheria è vuoto. Su un asse, col carbone, qualcuno ha scritto: «Noi andiamo nei boschi. Legna ce n\'è, e nessuno ci conta». Sotto ci sono undici firme.' },
  { ap: 'La campana dondola nel vento senza suonare. Il telo del generatore è a terra, le taniche sono vuote e rovesciate. Niente acqua, niente binari, solo neve. La porta sbatte piano.',
    via: 'Nella camerata le brande sono sfatte, e agli attaccapanni ci sono le giubbe. Molte, senza più nessuno dentro. Sul registro della guardia gli ultimi turni hanno sempre lo stesso nome, e accanto agli altri una parola sola: «andato».' },
  { ap: 'I binari escono dal portale e il carrello è ancora lì in mezzo, vuoto. La campana dei minatori ha il battaglio legato con uno straccio. Non si sente né acqua né motore. Il portale è aperto, e dentro è buio.',
    via: 'I sacchi di patate non ci sono più. Sul carrello, col gesso, c\'è l\'ultima divisione: tanti a testa, uguale per tutti. Sotto: «Chi ha parenti in città va in città. Gli altri seguono il torrente, verso i paesi».' },
  { ap: 'I binari finiscono contro la porta da banca, che è aperta di un palmo. Il generatore è freddo e le telecamere guardano per terra. Niente cascate, niente campane. Nessuno ha più spalato la neve.',
    via: 'Dentro gli scaffali sono lucidi e vuoti. Qui se ne sono andati per primi, con i mezzi e il gasolio che restava. Su un tavolo c\'è un biglietto da visita, e dietro, a penna: «Chiudere bene». Nessuno l\'ha fatto.' },
];
export function visitaVuoto(s, i, voci, pianta) { // pianta: è il primo in cui entri
  return p(VUOTO[i].ap, VUOTO[i].via) + (voci.length ? p('Nell\'ufficio c\'è il quaderno con cui le cinque porte si scambiavano le richieste. Una riga ti ferma il dito. «Settore dodici»: sui registri chiamavano così il tuo paese.', ...voci.map(t => `<em>«${t}»</em>`)) : '') +
    (pianta ? p('Sopra la scrivania è rimasta una pianta della valle, con tutte e cinque le porte. Accanto a ogni nome c\'è un disegno, per chi arrivava di notte: un\'onda, un motore, una campana, due binari. <strong>Adesso sai com\'è fatta ogni porta.</strong>') : '') +
    `<p class="need">${s.bk.partiti ? 'I tuoi non erano qui: erano dietro un\'altra porta.' : `I nomi dei tuoi qui non ci sono. ${voci.length ? 'La traccia è nel diario (J): confrontala con le altre porte, e scarta quelle che non combaciano.' : 'Cerca dietro le altre porte.'}`}</p>`;
}
export const vuotoDiario = i => `${nome(i)} è abbandonato. La porta è aperta, gli scaffali sono vuoti, e chi c'era se n'è andato. I nomi dei miei qui non ci sono.`;
export const PARTITI = {
  titolo: ['La porta aperta', 'Il quaderno', 'Tre fogli'],
  pagine: (s, i, nomeMio) => [
    p(VUOTO[i].ap, s.bk.trovati ? 'L\'ultima volta, qui, hai sentito le loro voci. Schiacci il tasto del citofono. Non fruscia nemmeno.' : 'Chiami. La tua voce va in fondo alla galleria e torna indietro da sola.',
      'Dentro è ancora tiepido, o forse vuoi crederlo. Brande in fila, coperte piegate, scaffali vuoti con le etichette al loro posto. Non c\'è sangue, e niente di rotto. <strong>Se ne sono andati con calma.</strong>', 'Su una branda bassa c\'è un nastro rosso. Un nodo solo.'),
    p('Sul tavolo della guardia, accanto a una fascia bianca ripiegata, c\'è un quaderno.', '<em>«Giorno 14. Le scorte per tutti bastano per una settimana. Dimezzo le razioni, le nostre per prime.»</em>', '<em>«Giorno 15. Dal comando nessun ordine. Ho chiamato ogni ora.»</em>',
      '<em>«Giorno 16. Stanotte se ne sono andati in sette. Hanno lasciato i fucili, e due anche le scarpe buone. Non li ho fermati.»</em>', '<em>«Giorno 17. Siamo rimasti in quattro. Un ordine non arriverà, quindi decidiamo noi. Dividiamo quello che resta con loro, in parti uguali. Soldati e civili, senza differenza.»</em>',
      '<em>«Giorno 18, le cinque. Apro la porta.»</em>'),
    p('All\'interno della porta sono inchiodati tre fogli, scritti in fretta. Ognuno è una lista di nomi, con una direzione in cima.', '<strong>«In città.»</strong> È il più lungo. Chi ha ancora qualcuno da cercare, chi non sa dove altro andare.', '<strong>«Nei boschi.»</strong> Pochi nomi, quasi tutti di uomini soli.',
      '<strong>«Al rifugio.»</strong> Una quindicina di nomi, e uno dei soldati. Li scorri con il dito, e a metà foglio il dito si ferma. <strong>Sono i tuoi.</strong>',
      'Sotto, la calligrafia la riconosci: <em>«' + nomeMio + ', andiamo con gli altri verso un rifugio qui in zona. Uno del gruppo ne ha sentito parlare: isolato, con una stufa, lontano dalle strade. Staremo al sicuro, almeno per un po\'. Il biglietto è ancora valido.»</em>', 'Quale rifugio sia, non lo dice.') +
      '<p class="need">La tua famiglia è viva, e ha lasciato il bunker. Il rifugio è una zona da cercare, sulle mappe (M) e fra gli obiettivi (L). Ogni indizio la stringe: chiedi in giro, ascolta la radio militare, leggi i libri delle firme negli altri rifugi.</p>'],
  diario: i => `${nome(i)} era quello giusto, ma sono arrivato tardi. Le scorte erano finite, gli ordini non arrivavano più, e quasi tutti i soldati se n'erano andati. Gli ultimi quattro hanno diviso con gli altri quello che restava e hanno aperto la porta. Chi è andato in città, chi nei boschi. I miei, con un gruppo, verso un rifugio della zona. Mi hanno lasciato scritto che il biglietto è ancora valido.`,
};
export const RITORNO = 'Ripenso all\'uomo dietro quella porta, che contava le scatolette. Sono passati dei giorni. Devo tornare a vedere.';
export const RIPARO = {
  titolo: 'Il rifugio',
  html: () => p('Muri di pietra, le imposte accostate, il bosco che finisce qualche metro più in basso. Isolato, lontano dalle strade. È come lo descriveva il foglio. <strong>È questo.</strong>',
    'Nella neve davanti alla porta ci sono delle orme, tante, già mezze coperte. Forse arrivano, forse ripartono: non si capisce più. Dopo tutta questa strada, gli ultimi metri li fai piano.') +
    '<p class="need">Hai trovato il rifugio verso cui è partita la tua famiglia. Se siano arrivati fin qui, ancora non lo sai.</p>',
  diario: 'Ho trovato il rifugio di cui parlava il foglio. Davanti alla porta ci sono delle orme, mezze coperte dalla neve. Se siano le loro, ancora non lo so.',
};
export function diarioHtml(s, esc) { // la tabella del confronto
  if (!s.bk?.noto) return '';
  const N = K.filter(k => s.bk.tr[k]), c = (i, k) => s.bk.visti[i] === undefined && !s.bk.pianta ? '<td class="k">?</td>' : `<td${s.bk.tr[k] ? ` style="color:${ha(i, k) === vere(s, k) ? '#8fb36a' : '#d0643a'}"` : ''}>${ha(i, k) ? 'sì' : 'no'}</td>`;
  return `<h4>I cinque bunker</h4>${N.length ? `<p>${N.map(k => esc(trTxt(s, k))).join(' ')}</p>` : '<p class="k">Non sai ancora niente del posto dove li hanno messi.</p>'}
    <table class="bk"><thead><tr><th></th>${K.map(k => `<th>${TRATTI[k].n.replace(/^(la|il|i) /, '')}</th>`).join('')}<th></th></tr></thead><tbody>
    <tr class="loro"><th>Dai tuoi</th>${K.map(k => `<td>${s.bk.tr[k] ? vere(s, k) ? 'sì' : 'no' : '?'}</td>`).join('')}<td></td></tr>
    ${BUNKER.map((b, i) => `<tr class="${stato(s, i) === 'no' ? 'via' : ''}"><th>${b.n}</th>${K.map(k => c(i, k)).join('')}<td>${s.bk.partiti && i === s.bk.vero ? 'Erano qui' : s.bk.trovati && i === s.bk.vero ? 'Sono qui' : { '?': 'da vedere', forse: 'può essere', no: 'escluso', si: 'è questo' }[stato(s, i)]}</td></tr>`).join('')}</tbody></table>
    ${s.bk.trovati || s.bk.partiti ? '' : vuoti(s) && Object.keys(s.bk.vuoti || {}).length ? '<p class="need">I bunker sono abbandonati. Scarta le porte che non combaciano e cerca nelle altre: in ognuna c\'è una traccia in più, finché ne resta una sola.</p>' : '<p class="need">Alle porte negano tutti. Vai a vederle e confronta. Le notizie te le possono dare i soldati di guardia, i sopravvissuti, i militari alla radio.</p>'}`;
}

// ---------- il posto: un lotto di 30 x 30 m, la roccia a nord con il portale, il piazzale sgombro ----------
export const PORTA = [15, 12]; // dove ci si ferma davanti alla porta
export function fillBunker(lot, Q, i) {
  const { O, G, L } = Q, g = lot.g, o = lot.o, X0 = lot.lx * L, Y0 = lot.ly * L, at = (x, y) => y * L + x;
  lot.kind = 'bunker'; lot.blds = []; lot.cars = []; lot.tents = []; lot.roads = null; lot.over = null; lot.polyB = null; lot.solid = new Uint8Array(L * L);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const k = at(x, y), h = hash(X0 + x, Y0 + y, 613), bordo = !x || !y || x === L - 1 || y === L - 1;
    g[k] = bordo ? G.GRASS : y > 9 && x > 4 && x < 25 ? G.GRAVEL : G.GRASS; o[k] = !bordo && y > 9 && (x < 4 || x > 25) && h > .8 ? O.ROCK : 0; }
  for (let y = 1; y <= 9; y++) for (let x = 2; x <= 27; x++) { o[at(x, y)] = O.TENDONE; lot.solid[at(x, y)] = 1; } // la roccia: ferma i passi e la vista
  for (const x of [9, 10, 20, 21]) o[at(x, 14)] = O.SACCHI;
  for (let x = 5; x <= 24; x++) if (x < 11 || x > 18) o[at(x, 26)] = O.FENCE;
  if (i % 2) { lot.cars.push({ x: 6, y: 18, w: 3, h: 6, c: '#4d5638', type: 'militare', burnt: false }); for (let y = 18; y < 24; y++) for (let x = 6; x < 9; x++) o[at(x, y)] = O.CAR; }
  lot.tents.push({ x: 2, y: 1, w: 26, h: 9, bunker: i, sx: X0, sy: Y0 });
}
export function drawBunker(c, t, px, py, s) { // t: il segnaposto messo da fillBunker, px e py il suo angolo sullo schermo
  const B = BUNKER[t.bunker], w = t.w * s, h = t.h * s, T = performance.now() / 1000, H = (a, b) => hash(t.sx + a, t.sy + b, 77), si = k => B.t.includes(k);
  c.save(); c.translate(px, py); c.lineJoin = 'round';
  // la parete
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(s * .3, s * .5, w, h);
  const bordo = []; for (let k = 0; k <= 26; k++) bordo.push([k * s, (H(k, 0) - .5) * s * 1.1]); c.beginPath(); bordo.forEach(([x, y], k) => c[k ? 'lineTo' : 'moveTo'](x, y)); c.lineTo(w, h); c.lineTo(0, h); c.closePath();
  const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8d8f90'); gr.addColorStop(.6, '#6d6f71'); gr.addColorStop(1, '#434648'); c.fillStyle = gr; c.fill(); c.save(); c.clip();
  for (let k = 0; k < 46; k++) { const x = H(k, 1) * w, y = H(k, 2) * h, r = s * (.6 + H(k, 3) * 1.5); c.fillStyle = H(k, 4) < .5 ? 'rgba(40,42,45,.3)' : 'rgba(170,172,172,.22)'; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * .2, y - r * .7); c.lineTo(x + r, y - r * .1); c.lineTo(x + r * .3, y + r * .6); c.closePath(); c.fill(); }
  c.fillStyle = 'rgba(238,242,246,.8)'; for (let k = 0; k < 16; k++) { c.beginPath(); c.ellipse(H(k, 5) * w, H(k, 6) * h * .55, s * (1 + H(k, 7) * 1.7), s * (.3 + H(k, 8) * .5), 0, 0, 7); c.fill(); }
  c.restore();
  // il portale: cemento, porta a due battenti, il nome
  const cx = 13 * s, pw = 7.4 * s, ph = 3.6 * s, y0 = h - ph; c.fillStyle = '#9b9d99'; c.fillRect(cx - pw / 2, y0, pw, ph + s * .15); c.fillStyle = '#b9bab4'; c.fillRect(cx - pw / 2, y0, pw, s * .9); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = Math.max(1, s * .06); c.strokeRect(cx - pw / 2, y0, pw, ph + s * .15);
  c.fillStyle = spenti ? '#0b0c0d' : '#3d4a45'; c.fillRect(cx - s * 2.3, y0 + s * 1.05, s * 4.6, ph - s * .9); c.strokeRect(cx - s * 2.3, y0 + s * 1.05, s * 4.6, ph - s * .9); c.beginPath(); c.moveTo(cx, y0 + s * 1.05); c.lineTo(cx, h + s * .15); c.stroke();
  if (spenti) for (const d of [-1, 1]) { c.fillStyle = '#3d4a45'; c.beginPath(); c.moveTo(cx + d * s * 2.3, y0 + s * 1.05); c.lineTo(cx + d * s * 1.55, y0 + s * 1.5); c.lineTo(cx + d * s * 1.55, h + s * .75); c.lineTo(cx + d * s * 2.3, h + s * .15); c.closePath(); c.fill(); c.stroke(); } // i due battenti, aperti verso di te
  else c.fillStyle = '#6f7d77'; if (!spenti) for (const a of [-1.9, -.4, .4, 1.9]) for (const b of [1.4, 2.4, 3.2]) c.fillRect(cx + a * s - s * .07, y0 + b * s, s * .14, s * .14);
  c.fillStyle = '#26221c'; c.font = `700 ${s * .72}px "Special Elite",monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(B.n.toUpperCase(), cx, y0 + s * .48);
  for (const d of [-1, 1]) { c.fillStyle = '#2a2c2e'; c.fillRect(cx + d * s * 3.3 - s * .2, y0 + s * 1.2, s * .4, s * .25); c.fillStyle = !spenti && Math.floor(T * 1.2) % 2 ? '#d8402f' : '#5a1712'; c.fillRect(cx + d * s * 3.3 - s * .06, y0 + s * 1.27, s * .12, s * .12); }
  if (si('acqua')) { const x = 4.5 * s; c.fillStyle = 'rgba(205,225,236,.9)'; c.fillRect(x - s * .8, -s * .2, s * 1.6, h + s * .4); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = s * .1; for (let k = 0; k < 7; k++) { const f = (T * .9 + H(k, 11)) % 1, a = x - s * .7 + k * s * .23; c.beginPath(); c.moveTo(a, f * h * .8); c.lineTo(a, f * h * .8 + s * 1.3); c.stroke(); }
    c.fillStyle = 'rgba(150,190,208,.75)'; c.beginPath(); c.ellipse(x, h + s * .5, s * 1.9, s * .8, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + (H(k, 12) - .5) * s * 2.4, h + s * (.2 + .4 * ((T + H(k, 13)) % 1)), s * .2, 0, 7); c.fill(); } }
  if (si('motore')) { const x = 21 * s, y = h - s * 1.7; c.fillStyle = '#51563f'; c.fillRect(x, y, s * 2.6, s * 1.6); c.strokeRect(x, y, s * 2.6, s * 1.6); c.fillStyle = '#24261f'; for (let k = 0; k < 5; k++) c.fillRect(x + s * (.25 + k * .3), y + s * .35, s * .13, s * .9); if (!spenti) for (let k = 0; k < 5; k++) { const f = (T * .35 + k / 5) % 1; c.fillStyle = `rgba(38,36,34,${.42 * (1 - f)})`; c.beginPath(); c.arc(x + s * (2.2 + f * 1.6), y - s * f * 2.6, s * (.25 + f * .8), 0, 7); c.fill(); } }
  if (si('campana')) { const x = 18.6 * s, y = h - s * 3.2; c.strokeStyle = '#4b3a28'; c.lineWidth = s * .2; c.beginPath(); c.moveTo(x - s * .75, y + s * 1.9); c.lineTo(x - s * .75, y); c.lineTo(x + s * .75, y); c.lineTo(x + s * .75, y + s * 1.9); c.stroke(); c.save(); c.translate(x, y); c.rotate(Math.sin(T * 1.6) * .07); c.fillStyle = '#b98a35'; c.beginPath(); c.moveTo(-s * .2, s * .15); c.quadraticCurveTo(-s * .25, s * .8, -s * .5, s * 1.1); c.lineTo(s * .5, s * 1.1); c.quadraticCurveTo(s * .25, s * .8, s * .2, s * .15); c.fill(); c.fillStyle = '#5d431a'; c.beginPath(); c.arc(0, s * 1.2, s * .14, 0, 7); c.fill(); c.restore(); }
  if (si('binari')) { c.strokeStyle = '#5a4632'; c.lineWidth = s * .2; for (let k = 0; k < 17; k++) { c.beginPath(); c.moveTo(cx - s * .95, h + s * (.5 + k * .85)); c.lineTo(cx + s * .95, h + s * (.5 + k * .85)); c.stroke(); } c.strokeStyle = '#7d5a43'; c.lineWidth = s * .13; for (const d of [-.6, .6]) { c.beginPath(); c.moveTo(cx + d * s, h - s * .1); c.lineTo(cx + d * s, h + s * 14.6); c.stroke(); } }
  c.restore();
}
