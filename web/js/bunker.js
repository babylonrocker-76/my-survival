// I cinque bunker. Stanno tutti nella stessa valle, in basso, ognuno accanto a una strada asfaltata vera (ci sono arrivati i camion), e la famiglia è dietro una sola delle cinque porte: quale, cambia a ogni partita.
// Alle porte negano tutti. Si capisce confrontando quello che si vede davanti a ogni porta con quello che si viene a sapere sul posto dove
// sono loro: la cascata, il generatore, la campana, i binari. Quando arrivano le notizie lo decide game.js ("I CINQUE BUNKER").
// All'alba del giorno 18 (T_VUOTI) i bunker si svuotano: scorte finite, nessun ordine, soldati che se ne vanno. Chi è rimasto divide tutto in parti
// uguali e ogni gruppo prende una direzione. Quello della famiglia va verso un rifugio della zona: è la meta nuova («riparo» in indizi.js).
// Che cosa si trova al rifugio, e se i tuoi ci sono arrivati, la storia non lo dice ancora.
// st.bk = { vero: quale, noto: quando hai saputo che sono cinque, visti: { i: minuto }, tr: { tratto: minuto }, lotti: { i: [lx, ly] }, certo, trovati,
//   vuoti: { i: minuto } i bunker visti dopo l'abbandono, pianta: quando hai visto com'è fatta ogni porta, partiti: quando hai trovato i loro fogli, rif: il rifugio (id in rifugi.js), avviso }
import { hash } from './world.js';

export const T_VUOTI = 18 * 1440 + 5 * 60;
export const vuoti = s => s.t >= T_VUOTI || !!s.lago?.visto; // chi ha già incontrato i superstiti del lago li trova vuoti comunque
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
// le posizioni vengono dalla mappa vera: accanto alla strada della valle, fra 650 e 1100 metri di quota, lontano dalle case
export const VALLE = { lat: 46.2498, lon: 9.8505 }; // il mezzo della zona, sulla strada della valle
export const BUNKER = [
  { n: 'Volpe', lat: 46.26354, lon: 9.85287, t: ['acqua', 'motore'], ap: 'Il portale è sotto una cascata mezza gelata, e l\'acqua batte così forte che la sentinella deve gridare. Di fianco, da un tubo, esce il fumo nero di un generatore a gasolio. Nessuna campana, nessun binario: solo cemento.',
    chi: 'Dietro la porta si intravede una fila di barelle. Una dottoressa fuma seduta su una cassa, con i guanti ancora addosso.' },
  { n: 'Larice', lat: 46.24075, lon: 9.85281, t: ['acqua', 'campana'], ap: 'Un torrente salta giù accanto al portale e fa girare una turbina grande come un armadio: niente motori, niente fumo. Sul tetto di cemento c\'è una campana, e mentre ti avvicini qualcuno la suona due volte. Per terra solo ghiaia, senza binari.',
    chi: 'C\'è della biancheria stesa ad asciugare, tutta di misure da adulto.' },
  { n: 'Nevaio', lat: 46.27983, lon: 9.84876, t: ['motore', 'campana'], ap: 'È la porta più in ombra, e la più fredda. Un generatore batte sotto un telo, con le taniche in fila. Su un palo c\'è una campana: la suonano a ogni cambio della guardia. Acqua non ce n\'è, sciolgono la neve in un bidone. Binari nemmeno.',
    chi: 'Gli uomini di guardia hanno la barba lunga e le mani fasciate. Uno, dentro, tossisce senza smettere.' },
  { n: 'Ghisa', lat: 46.27327, lon: 9.89075, t: ['campana', 'binari'], ap: 'Era una miniera. Dal portale escono due binari arrugginiti, con un carrello fermo in mezzo. La campana dei minatori è ancora al suo posto, lucida di mani. Non si sente né acqua né motore: le lampade vanno a batterie, e sono quasi tutte spente.',
    chi: 'Sul carrello ci sono dei sacchi di patate contati col gesso. Il numero è stato corretto molte volte, sempre in meno.' },
  { n: 'Quarzo', lat: 46.21619, lon: 9.86368, t: ['motore', 'binari'], ap: 'Una vecchia galleria di cava, rimessa a nuovo con molti soldi. I binari spariscono sotto una porta che sembra quella di una banca. Un generatore ronza dietro una grata, regolare, ben tenuto. Niente cascate, niente campane.',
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
// Come si sa che sono cinque, e dove: sulla strada della valle è rimasto fermo l'ultimo camion della colonna, e in cabina c'è il foglio di marcia (st.colonna = { l: [lx, ly], vista, letto, loris }).
// Loris e i lealisti dicono che quel camion c'è; dall'alto si vede il camion, non le porte. Dietro quale porta siano loro il foglio non lo dice.
export const COLONNA = 9; // il numero del suo lotto, fra quelli dei bunker
export const CAMION = {
  n: 'Il camion fermo nella valle', az: 'Guarda nella cabina', azS: 'Dovrebbe esserci il foglio di marcia dell\'autista',
  why: s => `${s.colonna?.loris ? 'Loris dice che l\'ultimo camion della colonna è rimasto sulla strada della valle. ' : 'Sulla strada della valle è rimasto fermo un camion della colonna. '}In cabina ogni autista teneva il foglio di marcia: ci dev'essere scritto dove hanno portato la gente.`,
  aria: 'In fondo alla valle c\'è una strada sola, e su un lato un camion militare fermo, con il telo che sbatte. Attorno i solchi delle catene si dividono, e dall\'alto non si capisce dove finiscano. Atterra, e vai a guardare nella cabina.',
  ariaD: 'Dall\'aereo ho visto la strada della valle, e un camion della colonna fermo sul ciglio. Dove siano finiti gli altri, da lassù non si capisce. Devo guardare nella cabina.',
  terra: 'Sul ciglio della strada c\'è un camion militare fermo, con il telo che sbatte. Attorno i solchi delle catene si dividono: gli altri camion sono usciti dalla strada in posti diversi. In cabina potrebbe esserci scritto dove.',
  loris: 'Ripensandoci, Loris mi ha detto anche un\'altra cosa. L\'ultimo camion della colonna non è mai arrivato: è rimasto senza gasolio sulla strada della valle, e l\'autista è tornato indietro a piedi. Il foglio di marcia, con i posti dove scaricare la gente, ce l\'aveva ogni autista. Quello sarà ancora in cabina.',
  indietro: 'I nomi dipinti che credevo di avere visto dall\'alto non bastano: a terra non saprei nemmeno dove cominciare. Prima devo trovare qualcosa di scritto, o qualcuno che ci sia stato.',
};
export const BIVIO = {
  titolo: 'Il foglio di marcia', da: 'il foglio di marcia di un camion della colonna',
  html: (s, L2, prima) => (prima ? p('Ci ripensi da giorni, a quella sentinella che teneva il pollice su una cartellina con cinque nomi. «Volpe» era solo il primo. Adesso sai che cos\'era.') : '') +
    p('La portiera è aperta, e il sedile è fradicio. La lancetta del gasolio è sotto lo zero. Sul cruscotto, sotto un guanto, c\'è una cartellina con la molla.', '<em>«Colonna nord, notte del sei. Ricoveri nella valle, lungo la strada. Scaricare nell\'ordine.»</em> Sotto ci sono cinque nomi. Non è un bunker. Sono <strong>cinque</strong>.') +
    `<table class="bk"><tbody>${L2.map(([n, dove]) => `<tr><th>${n}</th><td>${dove}</td></tr>`).join('')}</tbody></table>` +
    p(`Accanto a ogni nome c'è quante persone, non quali. Cerchi il camion quattro${s.frattura?.v?.registro || s.accG?.elia?.fam ? ', quello dei tuoi' : ''}. La riga c'è, ma la casella «scaricato a» è vuota: l'hanno deciso sul posto.`, `Dietro una di quelle porte ${vuoti(s) ? 'c\'erano' : 'ci sono'} i tuoi. ${vuoti(s) ? 'Attorno alla strada non si muove niente: nessuna luce, nessun motore.' : 'Quale, il foglio non lo dice.'}`) +
    `<p class="need">Le cinque porte adesso sono sulle mappe (M) e fra gli obiettivi (L). ${vuoti(s) ? 'Comincia da una qualunque. Dentro cerca le tracce dei tuoi: ognuna ti dice qualcosa del posto dove stavano.' : 'Vai a vederle: ognuna è diversa. Poi raccogli notizie sul posto dove li hanno messi, e confronta.'} Il confronto è nel diario (J), «La tua famiglia».</p>`,
  diario: s => `Sulla strada della valle c'è un camion della colonna, rimasto senza gasolio. In cabina ho trovato il foglio di marcia. I bunker sono cinque, tutti lungo quella strada: Volpe, Larice, Nevaio, Ghisa e Quarzo. Sulla riga del camion quattro, però, dove l'hanno scaricato non c'è scritto. ${vuoti(s) ? 'I miei erano dietro una di quelle porte.' : 'I miei sono dietro una di quelle porte, e nessuno mi dirà quale.'}`,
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
// I bunker abbandonati si visitano davvero (pianta 'bunker' in piante.js). In ognuno ci sono tre cose da guardare, una per stanza: chi c'era e dov'è andato, il quaderno
// con la traccia, la pianta della valle; in quello giusto il nastro, il quaderno della guardia e i tre fogli. s.bk.dentro[i] = { k: la traccia che c'è qui (null: è quello giusto), v: { id: minuto } }
export const apre = i => VUOTO[i].ap;
const RESTO = [['infermeria', 'Leggi la lavagna'], ['camerata', 'Leggi la scritta col carbone'], ['camerata', 'Guarda le brande e il registro'], ['magazzino', 'Leggi l\'ultima divisione'], ['magazzino', 'Guarda gli scaffali']];
export function punti(s, i) { // [id, stanza, dove nella stanza (0-1), che cosa si fa]
  return s.bk.dentro?.[i]?.k === null ? [['branda', 'camerata', [.3, .5], 'Guarda la branda bassa'], ['guardia', 'guardia', [.1, .7], 'Leggi il quaderno della guardia'], ['fogli', 'mensa', [.5, .75], 'Leggi i tre fogli alla parete']]
    : [['resto', RESTO[i][0], [.5, .5], RESTO[i][1]], ['quaderno', 'ufficio', [0, .3], 'Leggi il quaderno sulla scrivania'], ['pianta', 'guardia', [.35, .5], 'Guarda la pianta della valle']];
}
export const restano = (s, i) => punti(s, i).filter(([k]) => s.bk.dentro?.[i]?.v[k] === undefined).length;
export const ENTRI = 'Chiami. La tua voce va in fondo alla galleria e torna indietro da sola. Se ne sono andati tutti, ma qualcosa l\'hanno lasciato: guarda nelle stanze, dove vedi il segno dorato.';
export const ESCI = n => `Dentro ${n === 1 ? 'è rimasta ancora una cosa' : 'sono rimaste ancora delle cose'} da guardare.`;
const mio = (s, i) => s.bk.partiti ? 'I tuoi non erano qui: erano dietro un\'altra porta.' : 'I nomi dei tuoi qui non ci sono.';
export const LETTO = { // k: la traccia di questo bunker, o ''
  resto: (s, i) => p(VUOTO[i].via) + `<p class="need">${mio(s, i)}${restano(s, i) > 1 && !s.bk.partiti ? ' Ma le cinque porte si parlavano: cerca nelle altre stanze.' : ''}</p>`,
  quaderno: (s, i, k) => p('È il quaderno con cui le cinque porte si scambiavano le richieste.', k ? 'Una riga ti ferma il dito. «Settore dodici»: sui registri chiamavano così il tuo paese.' : 'Lo scorri fino in fondo. Del settore dodici, il tuo paese, non dice niente che tu non sappia già.', ...(k ? [`<em>«${VOCI.quaderno[k][vere(s, k) ? 0 : 1]}»</em>`] : [])) + `<p class="need">${mio(s, i)}${k && !s.bk.partiti ? ' La traccia è nel diario (J): confrontala con le altre porte, e scarta quelle che non combaciano.' : ''}</p>`,
  pianta: () => p('Alla parete è rimasta una pianta della valle, con tutte e cinque le porte. Accanto a ogni nome c\'è un disegno, per chi arrivava di notte: un\'onda, un motore, una campana, due binari.', '<strong>Adesso sai com\'è fatta ogni porta.</strong>') + '<p class="need">Il confronto fra le cinque porte è nel diario (J), «La tua famiglia».</p>',
};
export const vuotoDiario = i => `${nome(i)} è abbandonato. La porta è aperta, gli scaffali sono vuoti, e chi c'era se n'è andato. I nomi dei miei qui non ci sono.`;
export const PARTITI = {
  titolo: ['La branda bassa', 'Il quaderno della guardia', 'Tre fogli'],
  pagine: (s, i, nomeMio) => [
    p(...(s.bk.trovati ? ['L\'ultima volta, qui, hai sentito le loro voci. Schiacci il tasto del citofono. Non fruscia nemmeno.'] : []),
      'È ancora tiepido, o forse vuoi crederlo. Brande in fila, coperte piegate, le etichette con i nomi al loro posto. Non c\'è sangue, e niente di rotto. <strong>Se ne sono andati con calma.</strong>', 'Su una branda bassa c\'è un nastro rosso. Un nodo solo.'),
    p('Sul tavolo della guardia, accanto a una fascia bianca ripiegata, c\'è un quaderno.', '<em>«Giorno 14. Le scorte per tutti bastano per una settimana. Dimezzo le razioni, le nostre per prime.»</em>', '<em>«Giorno 15. Dal comando nessun ordine. Ho chiamato ogni ora. Stanotte in dieci hanno provato a forzare la porta. Ivan, il cacciatore, è salito sulla roccia con il suo fucile e li ha tenuti lontani fino all\'alba. È un civile. Non gliel\'avevo chiesto.»</em>',
      '<em>«Giorno 16. Stanotte se ne sono andati in sette. Hanno lasciato i fucili, e due anche le scarpe buone. Non li ho fermati.»</em>', '<em>«Giorno 17. Siamo rimasti in quattro. Un ordine non arriverà, quindi decidiamo noi. Dividiamo quello che resta con loro, in parti uguali. Soldati e civili, senza differenza.»</em>',
      '<em>«Giorno 18, le cinque. Apro la porta.»</em>'),
    p('Alla parete della mensa sono inchiodati tre fogli, scritti in fretta. Ognuno è una lista di nomi, con una direzione in cima.', '<strong>«In città.»</strong> È il più lungo. Chi ha ancora qualcuno da cercare, chi non sa dove altro andare.', '<strong>«Nei boschi.»</strong> Pochi nomi, quasi tutti di uomini soli.',
      '<strong>«Al rifugio, con Ivan.»</strong> Una quindicina di nomi, e uno dei soldati. Li scorri con il dito, e a metà foglio il dito si ferma. <strong>Sono i tuoi.</strong>',
      'Sotto, la calligrafia la riconosci: <em>«' + nomeMio + ', andiamo con altri verso un rifugio qui in zona. Ci porta Ivan. È di queste montagne, va a caccia da quando era bambino, e qui ci ha difesi lui. Dice che non è lontano: isolato, con una stufa, via dalle strade. Staremo al sicuro, almeno per un po\'. Il biglietto è ancora valido.»</em>', 'Quale rifugio sia, non lo dice.') +
      '<p class="need">La tua famiglia è viva, e ha lasciato il bunker. Il rifugio è una zona da cercare, sulle mappe (M) e fra gli obiettivi (L). Ogni indizio la stringe: chiedi in giro, ascolta la radio militare, leggi i libri delle firme negli altri rifugi.</p>'],
  diario: i => `${nome(i)} era quello giusto, ma sono arrivato tardi. Le scorte erano finite, gli ordini non arrivavano più, e quasi tutti i soldati se n'erano andati. Gli ultimi quattro hanno diviso con gli altri quello che restava e hanno aperto la porta. Chi è andato in città, chi nei boschi. I miei, con un gruppo, verso un rifugio della zona. Li guida Ivan, un cacciatore che conosce queste montagne e che ha difeso il bunker. Mi hanno lasciato scritto che il biglietto è ancora valido.`,
};
export const RITORNO = 'Ripenso all\'uomo dietro quella porta, che contava le scatolette. Sono passati dei giorni. Devo tornare a vedere.';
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
export const CABINA = [12, 13]; // accanto alla portiera del camion fermo
export const PORTA = [15, 12]; // dove ci si ferma davanti alla porta
export function fillBunker(lot, Q, i) {
  const { O, G, L } = Q, g = lot.g, o = lot.o, X0 = lot.lx * L, Y0 = lot.ly * L, at = (x, y) => y * L + x;
  if (i === COLONNA) { // il camion rimasto indietro: uno slargo di ghiaia, le casse scaricate e abbandonate
    for (let y = 9; y < 22; y++) for (let x = 8; x < 23; x++) { if (hash(X0 + x, Y0 + y, 31) < .93) g[at(x, y)] = G.GRAVEL; o[at(x, y)] = 0; }
    lot.cars.push({ x: 13, y: 12, w: 3, h: 6, c: '#4d5638', type: 'militare', burnt: false }); for (let y = 12; y < 18; y++) for (let x = 13; x < 16; x++) o[at(x, y)] = O.CAR; for (const [x, y] of [[18, 17], [19, 17], [18, 18]]) o[at(x, y)] = O.SACCHI; return; }
  lot.kind = 'bunker'; lot.blds = []; lot.cars = []; lot.tents = []; lot.roads = null; lot.over = null; lot.polyB = null; lot.solid = new Uint8Array(L * L);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const k = at(x, y), h = hash(X0 + x, Y0 + y, 613), bordo = !x || !y || x === L - 1 || y === L - 1;
    g[k] = bordo ? G.GRASS : y > 9 && x > 4 && x < 25 ? G.GRAVEL : G.GRASS; o[k] = !bordo && y > 9 && (x < 4 || x > 25) && h > .8 ? O.ROCK : 0; }
  for (let y = 1; y <= 9; y++) for (let x = 2; x <= 27; x++) { o[at(x, y)] = O.TENDONE; lot.solid[at(x, y)] = 1; } // la roccia: ferma i passi e la vista
  for (const x of [9, 10, 20, 21]) o[at(x, 14)] = O.SACCHI;
  for (let x = 5; x <= 24; x++) if (x < 11 || x > 18) o[at(x, 26)] = O.FENCE;
  if (i % 2) { lot.cars.push({ x: 6, y: 18, w: 3, h: 6, c: '#4d5638', type: 'militare', burnt: false }); for (let y = 18; y < 24; y++) for (let x = 6; x < 9; x++) o[at(x, y)] = O.CAR; }
  lot.tents.push({ x: 2, y: 1, w: 26, h: 9, bunker: i, sx: X0, sy: Y0 });
  if (!spenti) return; // dopo l'abbandono i battenti sono aperti: dietro c'è un interno vero
  for (const x of [14, 15]) { o[at(x, 9)] = O.DOOR_OPEN; lot.solid[at(x, 9)] = 0; g[at(x, 9)] = G.CONC; }
  lot.blds = [{ x0: X0 + 2, y0: Y0 + 1, x1: X0 + 27, y1: Y0 + 9, kind: 'bunker', ...Q.BTYPES.bunker, n: `Bunker «${BUNKER[i].n}»`, bunker: i, noRoof: false, facing: 'bottom', door: [X0 + 14, Y0 + 9, 2], front: [X0 + 14, Y0 + 10], fronts: [14, 15].flatMap(x => [[X0 + x, Y0 + 10], [X0 + x, Y0 + 11]]), locked: false, seed: hash(lot.lx, lot.ly, 41) }];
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
