// La fuga: liberato il rifugio, un superstite avvisa via radio il Maggiore, e da lì la caccia riguarda anche la famiglia (vendetta.js).
// Si scappa con loro fino al barcone, dovunque sia. Dopo l'imbarco la storia è ancora aperta: qui non si dice dove si va.
// La logica sta in game.js (cerca «LA FUGA»). Come il resto della storia non nomina luoghi veri.
// st.vend.fam: da quando cercano anche loro; .rifT: quando tornano al rifugio; .rifA: { n } quelli che ci sono adesso
// st.fuga = { t: partiti, con: 1 sono con te, qui: [x, y] dove ti aspettano, su: la barca o l'aereo dove aspettano, fermi: gliel'hai detto tu,
//             bordo: il barcone su cui stanno, scende: vengono a terra con te, fer: { id: quando }, agg: ti hanno aspettato sulla riva, arr: la prima volta a bordo }
const p = (...L) => L.map(t => `<p>${t}</p>`).join('');
export const ASCOLTO = 40;          // minuti dopo che la porta si è aperta: prima si abbracciano
export const TREGUA_FAM = 3 * 60;   // quando arrivano i primi da te
export const AL_RIFUGIO = 12 * 60;  // e quando tornano al rifugio, se i tuoi sono ancora lì
export const RITORNO = 30 * 60;     // poi ogni quanto
export const FAM_KG = 45, FERITA = .035; // chilogrammi a testa; probabilità ogni mezzo secondo, se uno di loro li ha a tiro
export const quantiRif = (n, facile) => Math.min(6, 4 + n) - (facile ? 1 : 0);

export const SUPERSTITE = 'Uno però era rimasto in disparte. Lo vedi solo adesso, già lontano fra gli alberi: corre, e sulla schiena ha una radio con l\'antenna alzata. Corre e parla. Qualcuno, da qualche parte, lo sta ascoltando.';
// k: 'armi' ne hai uccisi, 'paura' sono scappati, 'patto' li hai pagati; chi: 'gia' ti cercava per il fratello, 'qui' il fratello è morto al rifugio, '' il fratello è vivo
const RACCONTA = { armi: '«È uscito dal nulla. Un uomo. Uno solo. Li ha ammazzati tutti.»', paura: '«È uscito dal nulla. Un uomo. Uno solo. Sono scappati tutti, li ha fatti scappare lui.»', patto: '«È uscito dal nulla. Un uomo. Uno solo. Li ha comprati con da mangiare, e se ne sono andati tutti.»' };
const RISPONDE = { gia: ['«Com\'era fatto?»', 'L\'altro descrive una giacca. Poi un modo di camminare. È la tua giacca. È il tuo modo di camminare.', '«È lui», dice la voce, piano. «Quello di mio fratello.»'],
  qui: ['«E mio fratello?»', 'Per un po\' si sente solo il fruscio. «È rimasto là. Era lui che li comandava.»', 'Il silenzio dura così tanto che controlli la batteria.'],
  '': ['«Com\'era fatto?»', 'L\'altro descrive una giacca. Poi un modo di camminare. È la tua giacca. È il tuo modo di camminare.', '«Nessuno caccia via la mia gente», dice la voce, piano. «Nessuno.»'] };
export const RADIO = {
  t: 'La radio',
  html: (k, chi, barca, qui) => p((qui ? 'Il soldato alza una mano, e smettono tutti di parlare. Dalla sua radio' : 'Vi fermate tutti insieme. Dalla radio che vi ha lasciato il soldato') + ' esce una voce spezzata, col fiato corto. È uno di quelli che stavano qui fuori.', RACCONTA[k],
    'Risponde un\'altra voce, tranquilla. <strong>La chiamano il Maggiore.</strong>', ...RISPONDE[chi], '«E dentro chi c\'era?»', '«Una donna, dei ragazzi. Sono i suoi.»',
    '<strong>«Allora non cercate più solo lui. Tutta la famiglia. Finché ne resta uno in piedi, nessuno di voi dorme.»</strong>', 'Poi più niente. <strong>Pensi a quello che correva fra gli alberi con la radio in spalla.</strong> L\'hai visto, e l\'hai lasciato andare. Ha detto che cosa è successo, e ha detto dove siete. Quanto ci mettono ad arrivare? Qualche ora. Forse meno.', 'Nessuno si muove. Lei sta già tirando su la cerniera al più piccolo.',
    '«Dove andiamo?»', barca ? `«Ho una barca. Grande, ci si può dormire tutti. L'ho lasciata sul lago.»` : '«Sul lago ci sono delle barche grandi, ferme alle boe da quando è successo tutto. Ci si può dormire. Nessuno le guarda più.»',
    '«Sul lago ci sono loro.»', '«Per questo non ci aspettano lì.»') +
    '<p class="need"><strong>Da adesso cercano te e la tua famiglia</strong>, più spesso, in più uomini e anche in montagna. Il rifugio lo conoscono già: è il primo posto dove torneranno. Portali al barcone. Se li lasci ad aspettarti da qualche parte e li trovano, lo saprai dalla radio del soldato.' + '</p>',
  mio: barca => `Uno di quelli che assediavano il rifugio si è salvato, e ha raccontato tutto alla radio. Il Maggiore adesso non cerca più solo me: cerca tutta la famiglia, e ha detto che non si fermerà. Non possiamo restare qui. ${barca ? 'Li porto al barcone.' : 'Li porto sul lago, alle barche grandi ferme alle boe.'}`,
};
// chi era già lontano dal rifugio quando la voce è arrivata
export const FOGLIO = {
  t: 'Tutta la famiglia',
  html: chi => p('Un foglio nuovo, inchiodato sopra gli altri. In alto ci sei tu: la giacca, l\'andatura. Sotto, la stessa mano ha aggiunto delle righe. Una donna. Dei ragazzi, con l\'età accanto.', chi === 'qui' ? '«Al rifugio ha ammazzato mio fratello.»' : chi ? '«Prima mio fratello, poi i miei uomini al rifugio.»' : '«Ha cacciato i miei uomini dal rifugio, e crede che sia finita.»',
    '«Cercate lui e tutti i suoi. Finché ne resta uno in piedi, nessuno dorme.» In fondo, tre onde.', 'Qualcuno di quelli del rifugio si è salvato, e aveva una radio. Lo rileggi una volta sola.') +
    '<p class="need"><strong>Da adesso cercano te e la tua famiglia.</strong> Portali via, al barcone.</p>',
  mio: 'Uno di quelli che assediavano il rifugio si è salvato e ha avvisato il Maggiore. Sui fogli adesso, sotto di me, ci sono anche i miei. Devo portarli via.',
};
export const TROVATI = 'La radio del soldato gracchia: «Sono tornati. Abbiamo chiuso tutto.» Poi la voce di lei: «Noi teniamo. Tu torna.»';
export const TROVATI_D = 'Gli uomini del Maggiore sono tornati al rifugio mentre io ero via. I miei si sono chiusi dentro. Devo tornare da loro.';
export const SGOMBRO = 'Davanti al rifugio non c\'è più nessuno. Ma sanno dove siete, e ne arriveranno altri: è ora di andarsene.';
export const PARTENZA = {
  t: 'Si parte',
  html: () => p('Vi voltate una volta sola. Quello che resta da portare via sta in due zaini.', 'Gli altri del gruppo scendono dalla parte opposta, a due a due, per non lasciare una traccia sola. Il soldato chiude la porta del rifugio, poi ci ripensa e la lascia aperta. «Che credano che siamo ancora qui.» Ti dà la mano. «Io vado con loro. Lei ha i suoi.»', 'Ivan non ha preparato lo zaino. «Io da qui non mi muovo. Qualcuno deve cancellare le orme.» Il più piccolo gli tende la mano, serio, come un grande. Lui la stringe.',
    'Lei ha il nastro rosso legato al polso. Guarda i ragazzi, uno per uno, come per contarli. Hanno addosso il minimo: una giacca, delle scarpe, quello che basta per arrivare fin qui e non molto di più. Nessuno si lamenta, ed è peggio.', '«Stiamo dietro di te», dice.') +
    '<p class="need">La tua famiglia viaggia con te, a piedi e nelle case, e sale dove c\'è posto per tutti: auto, barche, aerei, barcone. Se un mezzo è troppo piccolo ti aspettano lì. <strong>Hanno freddo, fame e l\'equipaggiamento minimo:</strong> dividi il cibo, da\' loro giacche e coperte, fermatevi al chiuso o accanto a un fuoco. Se no rallentano. Se i suoi uomini vi arrivano addosso qualcuno può restare ferito: servono delle bende. Per sapere come stanno, parla con uno di loro.</p>',
  mio: 'Abbiamo lasciato il rifugio. Siamo insieme, a piedi. Hanno freddo e fame, e addosso il minimo indispensabile.',
};
export const SULLA_RIVA = 'Sulla riva davanti al barcone c\'è qualcuno. Uomini fermi, col segno delle tre onde al braccio: controllano chi arriva dall\'acqua e chi ci va.';
export const A_BORDO = {
  t: 'A bordo',
  html: nome => p(`Salgono uno alla volta sul «${nome}», e il legno scricchiola sotto ognuno. Lei conta fino all'ultimo, poi chiude il portello.`, 'Sotto coperta c\'è una stufa, e ci sono dei letti. I ragazzi si addormentano con le scarpe ai piedi. Nessuno gli dice di toglierle.',
    'Sulla riva, lontano, si muovono delle luci. Vanno avanti e indietro, come se cercassero qualcosa per terra.', '«Qui è casa loro», dice lei. «Lo sai che non possiamo restarci.»', '«Lo so.»', '«E poi?»', 'Guardate tutti e due l\'acqua nera, e per adesso nessuno risponde.') +
    '<p class="need">La tua famiglia è a bordo. Il barcone è ancora in mezzo alla zona del Maggiore: tenetevi lontani dalle rive. Quando scendi, loro restano qui; se vuoi portarli con te, chiediglielo sotto coperta.</p>',
  mio: 'Siamo tutti a bordo. I ragazzi dormono. Sulla riva ci sono delle luci che cercano, e qui non possiamo restare. Dove andare, dobbiamo ancora deciderlo.',
};
export const META = {
  t: 'Porta la tua famiglia al barcone',
  why: (b, mio) => mio ? `Il barcone «${b.name}», dove l'hai lasciato. È zona del Maggiore: avvicinatevi piano, meglio di notte, in volo o dall'acqua.` : 'Un barcone non ce l\'hai ancora. Sul lago, davanti alla città, ce ne sono di grandi fermi alle boe: ci si arriva dall\'acqua. È zona del Maggiore: avvicinatevi piano, meglio di notte.',
  trovati: 'Li hanno trovati: torna al rifugio', trovatiWhy: 'Gli uomini del Maggiore sono davanti alla porta. I tuoi si sono chiusi dentro e resistono finché non arrivi.',
  aspetta: 'La tua famiglia ti aspetta', aspettaWhy: 'Dove li hai lasciati. Torna da loro, ripartono con te.',
  vuoto: 'Non c\'è più nessuno: siete andati via.',
};
export const LOG = {
  sale: n => `Salgono con te, stretti: ${n}.`, stretto: 'Per tutti non c\'è posto. «Vai tu», dice lei. «Noi aspettiamo qui.» Quando torni a piedi da loro, ripartono con te.', dentro: 'Restano a bordo ad aspettarti: di là non c\'è posto per tutti.',
  insieme: 'Sono di nuovo con te.', fermi: '«Va bene. Stiamo qui e non facciamo rumore.»', vieni: '«Andiamo.» Si alzano tutti insieme.', scende: '«Prendiamo le giacche.» Quando scendi a terra, vengono con te.',
  resta: '«Restiamo a bordo.»', bordo: 'Si sistemano sotto coperta. Quando scendi restano qui.',
  ferito: n => `Un colpo, e un grido. ${n}: c'è del sangue sulla manica. Vi muovete più piano finché non lo fasci.`, fascia: n => `Stringi la benda, piano. ${n} non dice niente, ma respira. Il sangue si ferma.`,
};
// quello che dicono, a seconda di dove siete. Le altre frasi sono in assedio.js
export const DICE = {
  viaggio: { lei: ['«Li conto ogni volta che giriamo un angolo. Ogni volta.»', '«Non correre. Se corri tu corrono anche loro, e poi si fanno sentire.»', '«Quella voce alla radio non era arrabbiata. È questo che mi fa paura.»', '«Tre onde. Se le vedi, non aspettare che le veda anch\'io.»'], ragazzi: ['«È vero che cercano anche noi?»', '«Sto camminando piano apposta. Così non faccio rumore.»', '«È lontano?»', '«Se ci nascondiamo, sono bravo. Al rifugio non mi trovava nessuno.»'] },
  attesa: { lei: ['«Ascolta. No, non dire niente. Ascolta.»', '«Se arrivano, tu guarda loro. I ragazzi li guardo io.»', '«Quanto tempo abbiamo?» Non risponde nessuno, e lei annuisce come se avessi risposto.'], ragazzi: ['«Ho sentito qualcosa. L\'hai sentito anche tu?»', '«Se dici di correre, corro. Dimmelo prima, però.»', 'Non dice niente. Ti prende la manica e non la lascia.'] },
  bordo: { lei: ['«L\'acqua fa rumore tutta la notte. Meglio dei passi.»', '«Qui non possiamo restare. Però stanotte dormi.»'], ragazzi: ['«Di notte guardo le luci sulla riva. Poi mi stufo e dormo.»', '«Posso guidarlo io? Solo un pezzo.»'] },
};

// ---- l'attesa: i segni che stanno arrivando, sempre più vicini. min: quanto manca; dir: da che parte; buio: solo se è buio, luce: solo di giorno ----
export const VICINO = 60;  // da qui in poi si sa che manca poco
export const SEGNI = [
  { min: 165, t: dir => `Ti fermi ad ascoltare, e ti accorgi che lo stai facendo da un po'. ${dir} c'è solo il bosco. Per adesso.`, buio: dir => `Ti fermi ad ascoltare, e ti accorgi che lo stai facendo da un po'. ${dir} c'è solo il buio. Per adesso.` },
  { min: 130, s: ['fischio', .75, .8], t: dir => `Un fischio, lontanissimo, ${dir}. Dopo qualche secondo un altro gli risponde. Non sono uccelli.` },
  { min: 100, t: () => 'La radio del soldato si accende da sola: «...le orme sono fresche. Sono in cinque, uno è piccolo.» Poi il fruscio. Lei la spegne con due dita, come se scottasse.' },
  { min: 70, s: ['cane', .7], t: dir => `Un cane abbaia ${dir}, poi smette di colpo, come se qualcuno gli avesse stretto il muso.` },
  { min: 45, s: ['corvo', .5], t: dir => `Si alza uno stormo ${dir}, tutto insieme. Qualcosa l'ha spaventato, e viene da questa parte.`, buio: dir => `Delle luci fra gli alberi, ${dir}. Ne conti tre, poi quattro. Si spengono tutte nello stesso momento.` },
  { min: 25, s: ['fischio', .4, .8], t: dir => `Ancora il fischio, ${dir}. Molto più vicino. Lei ha preso per mano il più piccolo senza dire niente.` },
  { min: 12, s: ['ramo', .25], t: dir => `Un ramo si spezza ${dir}. Qualcuno dice piano: «Zitto.» Hanno le voci basse di chi è già arrivato. Nascondetevi, chiudetevi dentro, o preparati.` },
  { min: 4, t: () => 'Più nessun rumore. Nemmeno il vento. È il silenzio di quando qualcuno trattiene il fiato.' },
];
// ---- come stanno. st.fuga.sta = { id: { c: quanto ha mangiato, w: quanto è al caldo (0-100), v: [quello che gli hai messo addosso] } } ----
export const STA0 = () => ({ c: 24, w: 34, v: [] });
export const BASSO = 18;   // sotto, rallenta
export const VESTI = ['mantello_lupo', 'giacca', 'mimetica', 'sacco_pelo', 'vestiti_inv', 'termico', 'giacca_lavoro', 'coperta', 'tuta', 'scarponi', 'guanti', 'berretto', 'scarpe_trek', 'cappello'], VESTI_MAX = 3;
// caldo che perde o recupera in un minuto. caldo: al chiuso o a bordo; fuoco: ce n'è uno vicino; gradi: fuori; warm: quello che ha addosso
export const caloreMin = ({ caldo, fuoco, gradi, warm, bagnato }) => fuoco ? .8 : caldo ? .3 : -Math.max(0, Math.min(.3, (17 - gradi) * .009)) * Math.max(.06, 1 - warm / 38) * (bagnato ? 1.6 : 1);
export const WARM0 = 13; // quello che hanno già addosso: il minimo
export const FAME_MIN = 100 / (40 * 60);
export const comeSta = s => [s.c < 8 ? 'ha una fame che non parla' : s.c < BASSO + 8 ? 'ha fame' : s.c < 60 ? 'ha mangiato qualcosa' : 'ha mangiato bene', s.w < 8 ? 'trema senza fermarsi' : s.w < BASSO + 8 ? 'ha freddo' : s.w < 60 ? 'si sta scaldando' : 'è al caldo'];
export const LAMENTI = {
  c: ['Lo stomaco di qualcuno brontola così forte che lo sentite tutti. Nessuno dice niente. Hanno fame: dividi il cibo.', '«Non ho tanta fame», dice la più grande, e passa il suo pezzo al più piccolo. Non è vero. Dovete mangiare.'],
  w: ['Il più piccolo ha smesso di parlare. Quando gli tocchi le mani sono gelate. Servono vestiti, un tetto o un fuoco.', 'Camminano stretti, con le braccia incrociate e le maniche tirate sulle dita. Quello che hanno addosso li ha portati fin qui, ma non basta per andare lontano.'],
  dato: n => `Dividi quello che hai in parti uguali, e per un po' si sente solo masticare. ${n === 1 ? 'Un pezzo' : `${n} pezzi`} in meno nello zaino.`, veste: (n, cosa) => `${n}: gli chiudi addosso ${cosa}, fino al mento.`,
};
// come si vedono sulla mappa: il look di ognuno sta in assedio.js (GENTE). Quello che gli dai si vede
const SOPRA = { giacca: '#2f4a6a', mantello_lupo: '#6b6660', mimetica: '#5a6340', vestiti_inv: '#7a3a34', giacca_lavoro: '#4a4a4e', coperta: '#8c5a3a', sacco_pelo: '#3f6b5a', tuta: '#c9a23a' };
export const aspetto = (look = {}, v = []) => { const k = v.find(k => SOPRA[k]), b = v.find(k => k === 'berretto' || k === 'cappello'); return { skin: '#dcb99b', hair: '#4a2f1e', boots: '#2a2420', ...look, jacket: k ? SOPRA[k] : look.jacket || '#5a5f66', hood: !!k, ...(b && !look.hat ? { hat: 'berretto', hatCol: '#3f5a48' } : {}), gloves: v.includes('guanti') }; };
