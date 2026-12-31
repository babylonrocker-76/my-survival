// L'arrivo al centro grande dopo la frattura: l'alt al cancello, e il ragazzo che ti aiuta di nascosto.
// Qui ci sono testi e posizioni; la logica è in game.js («L'ACCOGLIENZA AL CENTRO GRANDE»). Il resto del posto è in fazioni.js.
// st.accG = { t, esito: 'dentro' | 'fuori', modo: 'vero' | 'falso' | 'scoperto' | 'via' | 'fascia', lontano: ti sei allontanato dopo un no,
//   visto: quante volte ti hanno sorpreso dentro, elia: { t, fam, notte, esito: 'via' | 'resta' | 'denuncia' | 'morto' } }
import { vuoti } from './bunker.js';

export const ALT_R = 26, LONTANO_R = 45; // da quanti metri ti fermano; quanto devi allontanarti prima di riprovarci
export const ELIA = [86.5, 45.9], BRECCIA = [89.5, 46]; // caselle dall'angolo dei nove lotti: la breccia è nel muro a est (centro.js)
const p = (...L) => L.map(t => `<p>${t}</p>`).join('');

export const AVVISO = 'Sul muro si muove qualcosa. Uno fischia due volte, e al cancello compaiono due fucili. Ti hanno visto: cammina piano, verso il cancello a sud.';
export const VUOTO = p('Il cancello è aperto e nessuno ti ferma. Chi teneva questo posto è a terra, o è scappato. I teli delle tende sbattono nel vento.', 'Resta quello che hanno lasciato: un tavolo con un registro, due file di terra e di teli, un container aperto. E una carta della zona, con una valle cerchiata a matita.') + '<p class="need">I segni da guardare sono indicati in oro.</p>';
// X: { arma, ritorno: ci eri già entrato, ancora: ti avevano già detto di no }
export const ALT = {
  titolo: '«Fermo lì!»',
  html: X => p(X.ancora ? '«Ancora tu.» I fucili si alzano, ma con meno convinzione di prima. «Hai cambiato idea, o hai cambiato storia?»'
    : X.ritorno ? '«Fermo lì!» Due fucili, puntati dal cancello. Poi uno ti riconosce. «È quello che girava fra le tende. L\'altra volta ti abbiamo lasciato fare. Adesso la Rinaldi vuole sapere chi entra, e perché.»'
      : '«Fermo lì! Le mani dove le vedo!» La voce arriva da dietro i sacchi di sabbia. Due fucili ti seguono il petto. Sulle maniche, dove c\'erano i gradi, restano solo i fili.',
  X.arma ? '«E quella mettila giù. Piano.» Guardano la tua arma, non la tua faccia.' : 'Tieni le mani larghe, vuote. Uno dei due abbassa la canna di un dito.',
  '«Chi sei, e che cosa vuoi qui?»'),
};
export const VERO = p('Posi quello che hai in mano e lo dici, senza girarci intorno. Il paese, la strada, i nomi. Dici che li hanno caricati su un camion il primo giorno, e che li cerchi da allora.', 'I due si guardano. Il più vecchio si passa una mano sulla barba. «Un altro», dice piano. Non è un insulto.',
  'Ti perquisiscono in fretta, e ti ridanno tutto. L\'ultimo a frugarti è un ragazzo che non avrà vent\'anni. Non ti guarda mai negli occhi.');
export const FALSO = p('«Mi manda il Comitato», dici. «Devo contare le brande e tornare a riferire.» Lo dici annoiato, come uno che ha camminato troppo per una cosa così stupida.', '«E che cosa dicono, del governo?»', '«Che è un nastro. Con un colpo di tosse a metà.»',
  'Il più vecchio ride, e abbassa il fucile. Ti riempie una mano di proiettili: «Questi portali ai tuoi». Un ragazzo che non avrà vent\'anni ti fa passare. Lui non ha riso. Ti guarda come se sapesse.');
export const SCOPERTO = p('«Mi mandano i vostri», dici. «Quelli della valle.»', '«Ah sì. E chi?»', 'Ci metti un secondo di troppo. Il fucile torna su. «Qui di gente che racconta storie ne è passata tanta. Gira al largo.»', 'Ti accompagnano indietro, una mano sulla spalla. L\'ultimo della fila è un ragazzo che non avrà vent\'anni. Quando gli altri si voltano, lui resta fermo un momento di più.');
export const VIA = p('«Niente. Ho sbagliato strada.» Fai un passo indietro, poi un altro. Nessuno ti segue.', 'Uno dei due però ti guarda andare via: un ragazzo che non avrà vent\'anni. Ha la bocca aperta, come se stesse per chiamarti.');
export const FOGLIETTO = '<p class="need">Quando rimetti le mani in tasca trovi un foglietto che prima non c\'era: <strong>«So dei camion. Muro a est, dove è rotto. Vieni solo.»</strong> È fra gli obiettivi (L).</p>';
export const SASSO = '<p class="need">Dopo una ventina di passi un sasso ti cade vicino ai piedi. È avvolto in un foglietto: <strong>«So dei camion. Muro a est, dove è rotto. Vieni solo.»</strong> È fra gli obiettivi (L).</p>';
export const DIARIO = {
  vero: 'Al centro grande mi hanno puntato i fucili addosso. Ho detto la verità, e mi hanno lasciato entrare. In tasca mi sono trovato un foglietto: qualcuno sa dei camion, e mi aspetta dove il muro a est è rotto.',
  falso: 'Al centro grande ho detto che mi mandava il Comitato, e ci hanno creduto. In tasca mi sono trovato un foglietto: qualcuno sa dei camion, e mi aspetta dove il muro a est è rotto.',
  scoperto: 'Al centro grande ho raccontato una bugia, e male. Mi hanno cacciato. In tasca però c\'era un foglietto: qualcuno sa dei camion, e mi aspetta dove il muro a est è rotto.',
  via: 'Al cancello del centro grande mi hanno chiesto chi ero, e me ne sono andato. Poi mi hanno tirato un sasso, avvolto in un foglietto. Qualcuno sa dei camion, e mi aspetta dove il muro a est è rotto.',
};
export const VISTO = [p('Una torcia in faccia. «Ti avevamo detto di girare al largo.» Ti prendono per un braccio e ti riportano fuori dal cancello. Non ti fanno male. Non ancora.'), p('«Allora non hai capito.» Il calcio del fucile ti arriva fra le costole. Quando riprendi fiato sei di nuovo fuori, in ginocchio nella ghiaia.')];

// ---------- Loris ----------
export const E_TITOLO = 'Il ragazzo alla breccia';
export const E_PRIMA = p('Qui il muro ha ceduto, e fra due blocchi ci passa una persona. Il ragazzo del cancello ti aspetta con la schiena contro il cemento. Continua a girarsi verso le tende.', '«Mi chiamo Loris. Non ho molto tempo.» Parla così piano che devi avvicinarti. «Al cancello ho capito subito chi eri. Uno che cerca qualcuno cammina in un altro modo.»', '«Io quella notte c\'ero. I camion li ho caricati anch\'io.»');
export const E_ANCORA = p('Loris è ancora lì, con la schiena contro il muro. Quando ti vede, smette di tormentarsi la manica.');
export const E_FASCIA = p('Si sfila dalla tasca una fascia color ruggine e te la annoda al braccio. «Con questa, da lontano, sei uno di noi. Passa di qui e gira pure. Se qualcuno ti chiede, ti ho fatto entrare io.»');
export const E_FAM = s => p('«Settore dodici. Me li ricordo, sì.» Conta sulle dita. «Camion quattro. Una donna, dei ragazzi. Lei teneva in ordine la fila, e non era neanche compito suo.»',
  '«Il più piccolo mi ha chiesto un gesso. Gli ho dato quello del registro. Ha disegnato un camion e una montagna, poi me l\'ha ridato e ha detto: "Se arriva qualcuno a cercarci, digli che il biglietto è ancora valido".» Alza le spalle. «Non so che cosa voglia dire. L\'ho tenuto a mente lo stesso.»',
  'Ti serve qualche secondo prima di riuscire a parlare.');
// dove sono finiti, secondo quello che sai già. t: le parole dell'indizio, '' se non ce n'è uno nuovo
export const E_DOVE = (s, t) => (s.riparo ? p('«E adesso dove sono?» Glielo dici tu: un rifugio, fra i boschi. Lui chiude gli occhi un momento. «Allora ce l\'hanno fatta ad andare via di lì.»')
  : s.bk?.partiti ? p('«Da quella valle sono usciti, lo so. Una notte è passato di qui Ivo. Eravamo nella stessa tenda, prima. Lui era andato con gli altri, con la fascia bianca.»', t ? `«${t}»` : '«Mi ha detto quello che sai già: un gruppo con dei ragazzi, verso un rifugio. Il nome non lo sapeva.»')
    : vuoti(s) ? p('«Li hanno portati sotto la montagna. Ma là non c\'è più nessuno. Una notte è passato di qui Ivo, un amico. Era andato con gli altri, con la fascia bianca. Dice che le scorte erano finite, e che hanno aperto le porte.»', t ? `«${t}»` : '', '«Vacci lo stesso. Ivo dice che chi partiva lasciava scritto dove andava.»')
      : p('«Li hanno portati sotto la montagna, con i lealisti. Bunker, credo.»', t ? `«${t}»` : '«Di più non so. La valle è quella cerchiata sulla carta.»'));
export const E_NOTTE = p('«L\'armeria l\'ho aperta io.» Lo dice tutto d\'un fiato. «Avevo la chiave perché ero di turno. Mi hanno detto: apri, è solo per difenderci. E io ho aperto.»', '«Cinque minuti dopo si sparavano. Fra le tende, con la gente dentro. Ho visto Bassi cadere, e il giorno prima mi aveva insegnato a fare il caffè con la gavetta.»',
  '«La Rinaldi dice che non sa chi ha aperto. Non me l\'ha mai chiesto. Credo che lo sappia.» Si guarda la mano destra come se fosse di un altro. «La chiave è ancora nel lucchetto. Non riesco a toccarla.»');
export const E_SCELTA = p('Non ti chiede niente. Ma resta lì, e aspetta che tu dica qualcosa.');
export const E_DOPO = p('Loris tiene la tazza con tutte e due le mani. «Gliel\'ho detto. Non ha gridato. Mi ha fatto sedere qui.» Guarda le due file, oltre i sacchi. «Domani scavo io.»');
export const TAZZA = [47.6, 60.5]; // dopo averle detto la verità sta seduto vicino al fuoco
export const E_ESITO = {
  via: p('«Vattene stanotte», gli dici. «Da qui, a piedi. Non sei obbligato a restare.»', 'Loris guarda la breccia come se la vedesse adesso per la prima volta. Poi si slaccia la fascia color ruggine e la lascia cadere. «Sotto il container c\'erano delle cose che non ho mai segnato. Prendile tu.»', 'Ti mette in mano un sacchetto, e passa fra i due blocchi. Non si volta.'),
  resta: p('«Diglielo», gli dici. «Alla Rinaldi. Dille che la chiave ce l\'avevi tu.»', 'Ci pensa a lungo. «E se mi caccia?» Poi scuote la testa, e risponde da solo: «Almeno smetto di aspettare che lo scopra».', 'Si stacca dal muro e va verso il fuoco, con le mani lungo i fianchi.'),
};
export const E_DIARIO = {
  fam: 'Loris ha caricato i camion, quella notte. I miei erano sul quattro. Il più piccolo gli ha lasciato un messaggio per chi fosse venuto a cercarli: il biglietto è ancora valido.',
  notte: 'L\'armeria l\'ha aperta Loris. Ha vent\'anni scarsi, era di turno e aveva la chiave. Gli avevano detto che era solo per difendersi.',
  via: 'Ho detto a Loris di andarsene, ed è uscito dalla breccia senza voltarsi. Spero che trovi un posto.',
  resta: 'Ho detto a Loris di raccontare la verità alla Rinaldi. È andato verso il fuoco da solo.',
  denuncia: 'Ho detto alla Rinaldi che cosa ha fatto Loris. Quando sono tornato alla breccia non c\'era più. Mi hanno dato dei proiettili, e pesano.',
  morto: 'Loris è morto. Era l\'unico, là dentro, che voleva parlarmi.',
};

// ---------- le domande alla Rinaldi ----------
export const R_DOMANDE = {
  miei: ['Chiedi della tua famiglia', 'Quattro giorni sono stati qui.', () => p('«Settore dodici?» Aggrotta la fronte. «C\'era una donna che ci dava una mano con le file. Mi ha detto che i ragazzi avevano freddo, e le ho dato la mia coperta. Se era la tua, è una in gamba.»', '«Quando sono partiti stava bene. È tutto quello che ho, e te lo regalo.»')],
  carta: ['Chiedi della valle cerchiata sulla carta', 'Qualcuno l\'ha segnata a matita.', s => p('«Il cerchio l\'ho fatto io, la mattina dopo. Ho seguito i fari con il binocolo finché ho potuto.»', vuoti(s) ? '«Da qualche giorno però da quella parte non arriva più una luce. O hanno finito il gasolio, o se ne sono andati.»' : '«Di notte si vede ancora qualche luce. Non ci siamo mai andati. Non sapremmo che cosa dirgli.»')],
  perche: ['Chiedi perché restano', 'In un centro vuoto.', () => p('«Per la piana. Da qui passano tutti: chi scende dalle montagne e chi risale il lago. Se la lasciamo, in due giorni c\'è una banda.»', 'Guarda le due file di terra e di teli. «E poi ci sono loro. Qualcuno deve restare.»')],
};
export const R_ELIA = { resta: '<p>Loris è seduto poco lontano, con una tazza in mano. «Lo sapevo», dice lei, seguendo il tuo sguardo. «Aspettavo che me lo dicesse lui. Domani seppelliamo anche gli altri. Tutti e sette, con il nome.»</p>',
  denuncia: p('«Loris.» Ripete il nome piano, e non sembra sorpresa. Fa un cenno a uno dei suoi, e quello si alza. «Hai fatto quello che dovevi, immagino.» Ti riempie una mano di proiettili. Non ti guarda più.') };
export const metaElia = s => s.accG?.elia?.fam ? 'Ti ha detto dei tuoi. Aspetta ancora, con la schiena contro il muro.' : 'Un foglietto: «So dei camion. Muro a est, dove è rotto. Vieni solo.» Il muro si gira da fuori, oppure ci arrivi passando fra le tende.';
