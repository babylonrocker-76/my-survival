// Le missioni secondarie. Gente che ha bisogno di qualcuno, mentre le bande si spartiscono quello che resta.
// Qui stanno storie, scelte e disegni dei campi; dove metterle, chi le presidia e quando arrivano lo decide game.js ("LE MISSIONI").
//
// Una missione: t titolo · da/fino giorni in cui può arrivare · arco: posto nella catena della banda (1-6) · voce(X): come lo vieni a sapere
// chi: le persone (la prima è chi te lo chiede) · ask(X): cosa ti chiede · si: come accetti · ore: quanto tempo hai · scade(X): se non fai in tempo
// passi: { n, why: l'obiettivo · dove: 'chi' (torni da chi te l'ha chiesto) o { tipo, kinds, r: [min, max] metri } · guardie(X): quanti uomini
//   parla(X): cosa dice intanto · posto(X): cosa vedi quando arrivi · atti(X): [{ id, t, s, no, fa }] · tick(X, dt) }
// X è quello che una missione può fare al gioco (game.js: missX). X.d è la sua memoria, e finisce nel salvataggio.
import { hash } from './world.js';
import { drawSegno } from './societa.js';
import { drawCamion, drawTenda } from './centro.js';

export const ORO = '#f2c14e';
const p = (...L) => L.map(t => `<p>${t}</p>`).join('');
const accende = X => X.has('accendino') || X.has('fiammiferi') || X.has('acciarino');
const PALE = ['pala', 'pala_pieghevole', 'zappa'];
const CIBO = ['fagioli', 'tonno', 'razione', 'pane', 'cracker', 'riso', 'pasta', 'biscotti', 'carne_cotta', 'miele'];

// ---------- quanto è cresciuta una banda ----------
// dal giorno 8 sale di un gradino ogni tre giorni. Ogni richiesta lasciata cadere la fa salire, due riuscite la fanno scendere.
// Quella della catena, però, non scende mai sotto il suo gradino: più la colpisci, più manda gente capace
export const livello = (giorno, B = {}) => Math.max(1, Math.min(5, 1 + Math.floor(Math.max(0, giorno - 8) / 3) + (B.piu || 0) - Math.floor((B.meno || 0) / 2)));
export const GRADINI = [1, 2, 3, 3, 4, 5]; // dopo quante missioni della catena, che forza ha almeno
export const LIVELLI = ['', 'Pochi uomini, e un segno di vernice per sembrare di più.', 'Hanno preso confidenza: girano in gruppo e hanno trovato dei fucili.', 'Sono organizzati. Hanno turni, scorte, e campi dove dormono.',
  'Comandano loro. Chi non paga perde la casa, e la gente comincia ad andarci d\'accordo.', 'È un piccolo esercito. Nessuno, qui intorno, si muove senza che lo sappiano.'];
export const uomini = (liv, semplice) => Math.max(2, Math.min(5, 1 + liv) - (semplice ? 1 : 0));

// ---------- la lista: tre persone, una bugia ----------
const TRE = [
  { n: 'Dario', o: 'o', dove: 'in garage, a smontare una pompa', luce: 'la lampada del garage', segno: 'una ditata di grasso nero, ancora fresca' },
  { n: 'Olga', o: 'a', dove: 'di sopra, a vegliare un bambino con la febbre', luce: 'la candela alla finestra di sopra', segno: 'un odore di disinfettante che non va via' },
  { n: 'Tullio', o: 'o', dove: 'nella stalla, col cane che si lamentava', luce: 'la lanterna della stalla', segno: 'dei peli di cane, corti e bianchi' }];
// chi mente dice di essere stato con uno degli altri due; quello dice di essere stato solo, e il terzo ne ha visto la luce
export function lista(caso) { const c = caso % 3, a = (c + 1 + (Math.floor(caso / 3) % 2)) % 3; return { c, a, b: 3 - c - a }; }
export function dichiara(L, i) {
  const { c, a } = L, io = TRE[i], A = TRE[a];
  if (i === c) return `«Quella sera? Ero con ${A.n}, ${A.dove}. Tutta la sera, chiedi pure.» Lo dice in fretta, e prima che tu abbia finito la domanda.`;
  if (i === a) return `«Ero ${io.dove}. Da sol${io.o}, fino a mattina. Non è passato nessuno, e ti giuro che un po' di compagnia l'avrei voluta.»`;
  return `«Io ero ${io.dove}. Non dormivo: ho visto ${A.luce} accesa fino a tardi, e ${A.n} che andava avanti e indietro. Di ${TRE[c].n} non ti so dire. Quella sera non ho visto nessun altro.»`;
}
const accusa = (X, i) => {
  const L = lista(X.d.caso), c = TRE[L.c], q = TRE[i];
  if (i !== L.c) { X.banda(1); X.memo('spia', 'sbagliata'); X.rep(-1);
    return X.persa(p(`${q.n} non si difende nemmeno. Ti guarda, guarda gli altri, e capisce che hanno già deciso. Raccoglie una coperta e se ne va lungo la strada, da sol${q.o}.`,
      `La mattina dopo sul muro del pozzo c'è un segno di gesso nuovo. ${q.n} era già lontan${q.o}. Non era stat${q.o} ${q.n}.`), 'Ho accusato la persona sbagliata, e l\'ho mandata via nella neve. La spia è ancora là, e scrive.'); }
  X.di('La lista', p(`Metti il foglio sul tavolo e racconti le tre serate, una dopo l'altra. Quando arrivi al punto in cui non tornano, ${c.n} si siede.`,
    `«Hanno mio fratello. Dal secondo giorno. Mi hanno detto che per ogni nome gli davano da mangiare.» Non chiede scusa. Chiede solo se adesso smetteranno.`, 'Corti si toglie il berretto. «Decidi tu. Io in caserma avrei saputo cosa fare. Qui no.»'), [
    { t: 'Fagli scrivere una lista falsa', s: 'Resta, e la banda saprà quello che vogliamo noi. Quando verranno, saranno meno del previsto.', fa: () => { X.banda(-1); X.memo('spia', 'doppia'); X.rep(1); X.fatta(p(`Quella notte ${c.n} porta al pozzo un foglio nuovo: metà famiglie già partite, niente scorte, nessun fucile. Tutto falso.`, `Corti ti stringe la mano senza dire niente. Ti dà una scatola di cartucce: «Le tenevo per me.»`), 'La spia aveva un fratello nelle loro mani. Adesso scrive quello che diciamo noi.', { cartucce: 8 }); } },
    { t: `Mandal${c.o} via`, s: 'Nessuno dovrà più guardarsi alle spalle. La banda perde i suoi occhi.', fa: () => { X.banda(-1); X.memo('spia', 'via'); X.fatta(p(`${c.n} se ne va prima dell'alba, con una borsa e un pane. Nessuno saluta. Il cane di Tullio abbaia finché la strada non è vuota.`, 'Corti ti dà una scatola di cartucce. «Le tenevo per me.»'), 'Ho trovato chi faceva la lista. L\'abbiamo mandata via, quella persona, e non mi sento meglio.', { cartucce: 8 }); } }]);
};

const CORTI = { name: 'Corti', fem: false, role: 'ex maresciallo', story: 'Ha comandato la stazione dei carabinieri per undici anni. È rimasto quando gli altri sono partiti, e si è tolto la divisa.', kind: 'onesto', gun: true };
export const MISSIONI = {
  // ================= LA BANDA, un gradino alla volta =================
  sfratto: { t: 'Dieci minuti', arco: 1, da: 8, ore: 40,
    voce: X => `Una donna ti fa segno da un portone, col dito sulle labbra. Dietro di lei un bambino pallido, con addosso due maglioni. Hanno l'aria di chi è uscito di casa senza poter prendere niente.`,
    chi: [{ name: 'Nives', fem: true, role: 'madre', story: 'Suo marito era fuori per lavoro, il giorno del lampo. Ha tenuto la casa da sola fino a tre notti fa.' }],
    ask: X => p(`«Sono venuti in ${['', '', 'tre', 'quattro', 'cinque', 'sei'][Math.min(5, X.liv + 1)]}. Sul muro hanno dipinto il loro segno, poi hanno bussato. Educati. Ci hanno dato dieci minuti.»`,
      '«Dieci minuti, e io ho preso le foto. Le foto, capisci? L\'insulina di Elia è rimasta in cucina, in una scatola di latta dei biscotti, dietro la farina. Ne ha ancora per due giorni.»', `«Adesso in casa nostra ci dormono loro. Si fanno chiamare «${X.bn}». Ti do la chiave.»`),
    si: 'Prendi la chiave',
    scade: X => p('Quando ripassi, il portone è aperto e dentro non c\'è nessuno. Una vicina ti dice che Nives è andata a prenderla da sola, la scatola. Il bambino lo tiene lei, adesso.', 'Non ti chiede perché non sei venuto. È peggio.'),
    scadeMio: 'Nives aspettava che le riportassi l\'insulina di suo figlio. Non sono arrivato in tempo, e ci è andata lei.',
    passi: [
      { n: 'La casa di Nives', why: X => `La scatola di latta è in cucina, dietro la farina. Davanti alla casa ci sono gli uomini della banda.`, dove: { tipo: 'edificio', kinds: ['casa', 'villa', 'cascina'], r: [220, 900] }, guardie: X => uomini(X.liv, X.facile) - (X.liv > 1 ? 1 : 0),
        posto: X => p('Hanno staccato i quadri per bruciare le cornici. Sul tavolo bottiglie, bucce, un mazzo di carte. Sul frigorifero c\'è ancora il disegno di un bambino: una casa, il sole, tre persone.'),
        atti: X => [{ id: 'cerca', t: 'Cerca la scatola in cucina', s: 'Dietro la farina. Dieci minuti.', fa: () => { X.passa(10); X.passo(1); X.di('La scatola di latta', p('C\'è. L\'hanno aperta, hanno visto che non erano biscotti e l\'hanno rimessa al suo posto. Le fiale sono fredde e intere.', 'Prendi anche il disegno dal frigorifero.')); } }] },
      { n: 'Riporta l\'insulina a Nives', why: X => 'Elia ne ha ancora per poco.', dove: 'chi',
        parla: X => 'Ti vede arrivare e guarda le tue mani, prima ancora della faccia.',
        atti: X => [{ id: 'dai', t: 'Dalle la scatola', s: 'E il disegno.', fa: () => { X.banda(-1); X.rep(2); X.fatta(p('Nives apre la scatola, conta le fiale, le conta di nuovo. Poi vede il disegno e deve girarsi verso il muro.', '«C\'è un uomo, Corti. Faceva il maresciallo. Sta mettendo insieme quelli che non se ne vogliono andare. Gli dico di te.»', 'Elia ti dà il suo berretto di lana. Non ti va, ma non lo dici.'), 'Ho riportato a Nives l\'insulina di suo figlio. In casa sua ci dorme la banda, e loro stanno in un androne.', { coperta: 1, cioccolato: 1 }); } }] }] },

  contarli: { t: 'Contarli', arco: 2, da: 8, base: 1,
    voce: X => 'Un ragazzino in bicicletta frena accanto a te. «Il maresciallo Corti vuole vedere chi è che va a trovare quelli là. Dice che se sai contare gli servi.» E riparte.',
    chi: [CORTI],
    ask: X => p('Un uomo sui sessanta, dritto come un palo. Sul tavolo davanti a lui una cartina disegnata a mano, piena di punti interrogativi.', '«Tutti mi dicono quanti sono. Venti, cinquanta, cento. La paura conta male. Hanno messo un campo qui vicino, e io devo sapere quanti ci dormono, quanti fucili, se fanno i turni.»',
      '«Non devi sparare a nessuno. Devi guardare. Un binocolo e un cespuglio bastano. Se ti vedono, non serve più a niente.»'),
    si: 'Vai a guardare',
    passi: [
      { n: 'Il campo da osservare', why: X => 'Guardali senza farti vedere: col binocolo da un centinaio di metri, col drone, o a occhio nudo da una quarantina.', dove: { tipo: 'campo', r: [260, 900] }, guardie: X => uomini(X.liv, X.facile), lontano: 1,
        tick: (X, dt) => { if (X.libero()) { X.passo(1); return X.log('Non c\'è più nessuno da contare. Corti dovrà accontentarsi di questo numero.', ORO); } if (X.visto()) { if (X.d.oss > 0 && !X.d.av) { X.d.av = 1; X.log('Ti hanno visto. Allontanati, falli calmare e ricomincia a contare.', '#d04a3a'); } X.d.oss = 0; return; }
          if (!X.osserva()) return; X.d.av = 0; if (!X.d.oss) X.log('Li vedi. Resta così e conta.', ORO); X.d.oss = (X.d.oss || 0) + dt; if (X.d.oss >= 6) { X.d.n = X.vivi(); X.passa(8); X.passo(1); X.sting('discover'); X.log(`Li hai contati: ${X.d.n}. Sai chi porta il fucile, chi dorme e chi guarda la strada. Torna da Corti.`, '#8fb36a'); } } },
      { n: 'Torna da Corti', why: X => 'Digli quello che hai visto.', dove: 'chi', parla: X => '«Allora? Un numero. Solo un numero.»',
        atti: X => [{ id: 'dillo', t: 'Raccontagli tutto', s: X.d.n ? `Al campo sono in ${X.d.n}.` : 'Il campo è vuoto: ci hai pensato tu.', fa: () => { X.banda(-1); X.fatta(p(X.d.n ? `Corti cancella un punto interrogativo e ci scrive sopra «${X.d.n}». «E sono solo quelli di un campo. ${X.liv >= 3 ? 'Dieci giorni fa in tutto erano sei.' : 'Fra una settimana saranno il doppio.'}»` : 'Corti ti guarda a lungo. «Ti avevo chiesto di contarli.» Poi cancella un punto interrogativo.',
            '«Comandare vuol dire dar da mangiare. Finché hanno le scorte, la gente va con loro. Trovo dove le tengono, e ti chiamo.»'), 'Ho conosciuto Corti, che faceva il maresciallo. Disegna una cartina della banda, un punto alla volta.', { cartucce: 6, bende: 2 }); } }] }] },

  magazzino: { t: 'Il magazzino', arco: 3, da: 9, base: 1,
    voce: X => 'Lo stesso ragazzino, la stessa bicicletta. «Corti dice che li ha trovati. I fagioli, dice. Dice che capisci.»',
    chi: [CORTI],
    ask: X => p('«Un camion preso all\'esercito e una fila di casse, in un campo aperto. Ogni casa che svuotano finisce lì. È con quella roba che comprano la gente: un ragazzo affamato si mette la fascia al braccio per una scatoletta.»',
      '«Puoi bruciarlo, e da domani hanno fame anche loro. Oppure puoi portare via quello che riesci, e mangia qualcuno che conosco. Tutte e due le cose non si possono fare.»'),
    si: 'Vai al deposito',
    passi: [
      { n: 'Il deposito della banda', why: X => 'Brucialo (una molotov, o una tanica di benzina e del fuoco), oppure porta via il cibo per le famiglie.', dove: { tipo: 'deposito', r: [350, 1200] }, guardie: X => Math.min(5, uomini(X.liv, X.facile) + 1),
        posto: X => p('Casse di supermercato, sacchi di farina, taniche. Su molte c\'è ancora un nome scritto a pennarello: la gente le aveva preparate per sé. Un seggiolino da bambino, chissà perché.'),
        atti: X => { const m = X.has('molotov'), f = X.has('benzina') && accende(X); return [
          { id: 'brucia', t: 'Dagli fuoco', s: m || f ? `${m ? 'Una molotov' : 'Un litro di benzina e una fiamma'}. Lo vedranno da lontano.` : 'Ti serve una molotov, oppure benzina e qualcosa per accendere.', no: !(m || f), fa: () => { m ? X.add('molotov', -1) : X.add('benzina', -1); X.passa(3); X.d.f = 1; X.incendia(); X.banda(-1); X.passo(1); X.di('Il fuoco', p('Prima prende il telone del camion, poi le casse. L\'olio fa una fiamma alta e gialla. Per un attimo senti odore di pane bruciato, e ti viene fame.', 'Vattene di qui: fra poco arrivano.')); } },
          { id: 'ruba', t: 'Riempi lo zaino per le famiglie', s: 'Dodici scatolette e tre pani. Quindici minuti.', fa: () => { X.passa(15); X.d.r = 1; X.dai({ fagioli: 7, tonno: 5, pane: 3 }); X.passo(1); X.di('Quello che riesci a portare', p('Prendi quello che pesa meno e nutre di più. Una scatola ha un nome sopra: «Fam. Riva». La metti via per prima.')); } }]; } },
      { n: 'Torna da Corti', why: X => X.d.r ? 'Le famiglie aspettano il cibo.' : 'Il fumo l\'hanno visto anche loro.', dove: 'chi', parla: X => X.d.r ? 'Dietro di lui, nell\'androne, qualcuno ha già messo una pentola sul fuoco.' : '«Si vedeva da qui. Bella luce.»',
        atti: X => X.d.r ? (() => { const n = X.conta(['fagioli', 'tonno', 'pane']); return [
          { id: 'dai', t: 'Consegna il cibo alle famiglie', s: n >= 8 ? `Hai ${n} pezzi: ne lasci dodici, o quelli che hai.` : 'Ne hai mangiato troppo: te ne servono almeno otto pezzi.', no: n < 8, fa: () => { X.togli(['fagioli', 'tonno', 'pane'], 12); X.banda(-1); X.rep(3); X.fatta(p('Mangiano in silenzio, come si mangia in chiesa. Una donna divide una scatoletta in quattro con il manico del cucchiaio, senza sbagliare di un fagiolo.', 'Due ragazzi con la fascia al braccio, la sera dopo, la fascia non ce l\'hanno più.'), 'Ho preso il cibo dal deposito della banda e l\'ho dato a chi l\'aveva perso.', { cartucce: 6 }); } },
          { id: 'tieni', t: 'Digli che non c\'era quasi niente', s: 'Il cibo resta a te.', fa: () => { X.rep(-2); X.fatta(p('Corti guarda il tuo zaino, poi te. «Capisco», dice. E capisce davvero.', 'Dietro di lui qualcuno toglie la pentola dal fuoco.'), 'Ho detto a Corti che nel deposito non c\'era quasi niente. Non era vero, e lo sapeva.'); } }]; })()
          : [{ id: 'ok', t: 'Raccontagli com\'è andata', s: '', fa: () => { X.rep(1); X.fatta(p('«Un inverno di scorte in mezz\'ora», dice Corti. «Adesso o si sciolgono, o vengono qui a prendersi le nostre. Dipende da quanto è bravo quello che li comanda.»', 'Ha ragione su tutte e due le cose.'), 'Ho bruciato il deposito della banda. C\'era cibo per un inverno.', { cartucce: 6, tonno: 2 }); } }] }] },

  lista: { t: 'La lista', arco: 4, da: 10, base: 1,
    voce: X => 'Un foglio piegato sotto un sasso, dove passi di solito. La calligrafia è quella di Corti: «Vieni. Non dirlo a nessuno di noi.»',
    chi: [CORTI, { name: 'Dario', fem: false, role: 'meccanico', story: 'Tiene in piedi l\'unica pompa che funziona ancora.' }, { name: 'Olga', fem: true, role: 'infermiera', story: 'Cura tutti con quello che c\'è, cioè quasi niente.' }, { name: 'Tullio', fem: false, role: 'pensionato', story: 'Ha una stalla vuota e un cane bianco che non lo lascia mai.' }],
    ask: X => p('Corti ti porta fuori, lontano dalle finestre. In mano ha un foglio a quadretti. «Ce l\'aveva addosso uno di loro. Leggilo.»', 'È un elenco. Le famiglie della via, quante persone, cosa hanno in dispensa, chi ha un\'arma. In fondo, il nome di Nives, cancellato.',
      '«L\'ha scritto qualcuno di qui. Mercoledì sera, perché giovedì l\'elenco era già da loro. A saperle tutte, queste cose, sono in tre: Dario, Olga, Tullio. Li conosco da vent\'anni. Per questo devi farlo tu.»'),
    si: 'Fai qualche domanda',
    parla: (X, i) => { const L = lista(X.d.caso); return { t: dichiara(L, i - 1), fa: () => { (X.d.s ||= {})[i] = 1; } }; },
    passi: [
      { n: 'Chi ha scritto la lista?', why: X => `Parla con Dario, Olga e Tullio, che stanno lì attorno, e guarda bene il foglio. Poi di' a Corti un nome. Uno dei tre mente.`, dove: 'chi', parla: X => '«Allora? Con calma. Se sbagliamo, non si torna indietro.»',
        atti: X => { const L = lista(X.d.caso), s = X.d.s || {}, F = [TRE[L.c].segno, TRE[L.a].segno]; if (X.d.caso & 1) F.reverse(); const n = [1, 2, 3].filter(i => s[i]).length; return [
          { id: 'foglio', t: 'Guarda il foglio in controluce', s: X.d.fo ? `Sulla carta: ${F[0]}, e ${F[1]}.` : 'Una carta così passa per molte mani. O per due.', no: !!X.d.fo, fa: () => { X.d.fo = 1; X.riapri(); } },
          ...TRE.map((q, i) => ({ id: 'a' + i, t: `«È stat${q.o} ${q.n}»`, s: s[i + 1] ? dichiara(L, i) : 'Non ci hai ancora parlato.', no: n < 3, fa: () => accusa(X, i) }))]; } }] },

  notte: { t: 'La notte del pedaggio', arco: 5, da: 11, base: 1,
    voce: X => 'Sul muro di fronte, vernice fresca, ancora che cola: il segno della banda e sotto un\'ora. Le nove di sera. Una donna passa rasente la casa e ti dice soltanto: «Va\' da Corti».',
    chi: [CORTI],
    ask: X => p('«Vengono stasera. Vogliono metà di tutto, e due ragazzi da portarsi via. Hanno anche scritto l\'ora, come il dentista.»', X.memoria('spia') === 'doppia' ? '«La lista falsa ha funzionato: credono che siamo rimasti in quattro gatti. Manderanno poca gente.»' : X.memoria('spia') === 'sbagliata' ? '«E sanno tutto. Quanti siamo, dove dormiamo. Chi scrive scrive ancora.»' : '«Non sanno più niente di noi, almeno questo.»',
      '«Io ho un fucile e dodici colpi. Mi metto alla finestra. Ma qualcuno deve stare qui davanti.»'),
    si: 'Ci sarai', inizio: X => { X.d.ora = X.sera(21); },
    passi: [
      { n: 'Le case da difendere', why: X => `Arrivano ${X.quando(X.d.ora)}, verso le nove di sera. Devi essere lì: puoi aspettare o dormire nei paraggi, ti svegli quando arrivano.`, dove: 'chi', parla: X => X.d.on ? '«Dentro! Stai basso!»' : `«${X.quando(X.d.ora)[0].toUpperCase() + X.quando(X.d.ora).slice(1)}, alle nove. Se hai del legno, quel cancello non lo ferma nemmeno il vento.»`,
        atti: X => X.d.on ? [] : [{ id: 'sbarra', t: 'Sbarra il cancello', s: X.d.sb ? 'Fatto. Dovranno passare uno alla volta.' : `Quattro assi, un'ora di lavoro. ${X.has('asse', 4) ? '' : `Ne hai ${X.quanti('asse')}.`} Ne passeranno di meno.`, no: !!X.d.sb || !X.has('asse', 4), fa: () => { X.add('asse', -4); X.d.sb = 1; X.passa(60); X.di('Il cancello', p('Inchiodate le assi in tre: tu, Dario e un ragazzo che non ha mai tenuto in mano un martello. Alla fine regge.')); } }],
        tick: (X, dt) => { const d = X.d, qui = X.lontano() < 75; if (!d.on) { if (X.t < d.ora - 5) return; if (qui) { d.on = 1; d.w = 0; d.att = 0; X.sting('danger'); X.log('Fischi, dalla strada. Poi torce, e il rumore di una catena trascinata sull\'asfalto. Arrivano.', '#d04a3a'); }
              else if (X.t > d.ora + 60) return persaNotte(X, 'Quando arrivi è tutto finito. Le porte sono aperte, il fuoco nel cortile è ancora tiepido.'); return; }
          if (X.lontano() > 140) return persaNotte(X, 'Corri. Alle tue spalle senti il fucile di Corti, un colpo alla volta. Poi non lo senti più.');
          if (X.dentro() && (d.in = (d.in || 0) + dt) > 45) return persaNotte(X, 'Da dentro senti sfondare le porte, una dopo l\'altra. Sono tutte porte che non sono la tua.');
          if (X.vivi()) return; if (d.w >= 2) { X.banda(-1); X.rep(3); X.memo('notte', 1); return X.fatta(p('L\'ultimo se ne va zoppicando e nessuno gli corre dietro. Poi si aprono le porte, una alla volta, e la gente esce a guardare la strada vuota come se non l\'avesse mai vista.', 'Corti scende con il fucile a tracolla. Gli tremano le mani, e non fa niente per nasconderlo. «Adesso lo sa anche lui, che si può perdere.»'), 'Sono venuti a prendersi metà di tutto e due ragazzi. Se ne sono andati con niente.', { cartucce: 10, kit_medico: 1 }); }
          d.att -= dt; if (d.att > 0) return; d.w++; d.att = 20; const spia = X.memoria('spia'), n = Math.max(2, Math.min(5, uomini(X.liv, X.facile) - 1 + (spia === 'sbagliata' ? 1 : 0) - (spia === 'doppia' ? 1 : 0) - (d.sb ? 1 : 0) - (d.w > 1 ? 1 : 0)));
          X.assalto(n); X.log(d.w === 1 ? `Sono in ${n}. Corti spara dalla finestra: uno barcolla.` : `Non è finita: altri ${n}, dall'altro lato.`, '#d04a3a'); } }] },

  capo: { t: 'Quello che comanda', arco: 6, da: 12, base: 1,
    voce: X => X.memoria('ultima') ? 'La voce gira: gli uomini della banda se ne vanno a due a due, di notte. Corti ti manda a chiamare. «È adesso», dice il biglietto.' : 'Un uomo senza fascia al braccio, con il segno chiaro di dove l\'ha portata. «Corti ti cerca. Gli ho detto dove dorme, quello.»',
    chi: [CORTI],
    ask: X => p(`Corti ha finito la sua cartina. Al centro c'è una croce sola. «Li comanda uno che prima guidava le squadre in un cantiere. Sa far lavorare la gente e non alza mai la voce. È per questo che sono cresciuti così.»`,
      '«Senza di lui sono di nuovo venti disperati, ognuno per conto suo. Io non ti dico di ucciderlo. Ti dico che finché sta lì, ricomincia.»', X.meno >= 3 ? '«E sa chi sei. Gli hai tolto le scorte, gli occhi, gli uomini. Uno così sa quando il cantiere chiude: magari ti ascolta.»' : '«Portati tutto quello che hai.»'),
    si: 'Vai al covo',
    passi: [
      { n: 'Il covo della banda', why: X => 'Il centro del loro territorio, lontano. Potresti riuscire a parlare con chi li comanda. Preparati come se non dovessi riuscirci.', dove: { tipo: 'covo', banda: 1 }, guardie: X => Math.max(2, Math.min(5, uomini(X.liv, X.facile) + (X.liv >= 4 ? 1 : 0) - (X.memoria('ultima') ? 1 : 0))), capo: 1,
        soglia: X => ['Il covo', p('Due tende, un fuoco grande, il segno dipinto su un lenzuolo teso fra due pali. Una sentinella ti ha visto. Non spara: ti guarda, e alza una mano verso qualcuno alle sue spalle.', 'Si alza un uomo con un giubbotto arancione da cantiere. Aspetta.'), [
          { id: 'parla', t: 'Vai avanti con le mani in vista', s: 'Vuole vedere chi sei.', fa: () => parlaCapo(X) },
          { id: 'no', t: 'Resta coperto', s: 'Niente parole. Sai cosa sei venuto a fare.', fa: () => { X.d.tr = 0; } }]],
        tick: X => { if (!X.capoVivo()) fineCapo(X, X.d.duello ? 'duello' : 'fuoco'); },
        atti: X => X.d.tr && !X.d.duello && X.capoVivo() ? [{ id: 'capo', t: 'Parla con l\'uomo in arancione', s: 'Aspetta una risposta.', fa: () => parlaCapo(X) }] : [] }] },

  // si ripete: finché ci sono bande, c'è sempre un altro segno sul muro
  avamposto: { t: 'Un altro segno sul muro', da: 9, ripeti: 4, bandaVicina: 1,
    voce: X => `Un uomo sta grattando via la vernice da un muro con un cucchiaio. È quasi arrivato a metà del segno. «Tanto domani lo rifanno», dice. «Dormono qui vicino.»`,
    chi: [{ name: 'Achille', fem: false, role: 'pensionato', story: 'Faceva l\'imbianchino. «Quarant\'anni a dipingere muri, e adesso li pulisco.»' }],
    ask: X => p(`«Prima passavano e basta. Adesso hanno messo le tende. ${X.liv >= 3 ? 'E ogni volta sono di più, e meglio armati.' : 'Una tenda oggi, una strada chiusa domani.'} Si fanno chiamare «${X.bn}», come se fosse una squadra di calcio.»`, '«Se quel campo non ci fosse più, qui la gente dormirebbe. Non ho molto da darti. Ho il cucchiaio.»'),
    si: 'Ci pensi tu',
    passi: [{ n: 'Il campo della banda', why: X => 'Falli andare via: con le cattive, o mettendogli paura.', dove: { tipo: 'campo', r: [260, 1000] }, guardie: X => uomini(X.liv, X.facile), tick: X => { if (X.libero()) { X.passo(1); X.log('Il campo è vuoto. Le casse sono ancora lì.', '#8fb36a'); } } },
      { n: 'Torna da Achille', why: X => 'Digli che stanotte può dormire.', dove: 'chi', parla: X => 'Il muro adesso è pulito. Sotto la vernice c\'era una vecchia pubblicità di gelati.', atti: X => [{ id: 'ok', t: 'Digli che se ne sono andati', s: '', fa: () => { X.banda(-1); X.rep(1); X.fatta(p('Achille guarda il muro, poi il cucchiaio, e se lo mette in tasca. «Lo tengo», dice. «Non si sa mai.»', 'Poi ti porta quello che i vicini hanno messo insieme.'), 'Un campo in meno. Achille ha tenuto il cucchiaio.', { cartucce: 6, grappa: 1, fagioli: 2 }); } }] }] },

  // ================= LA GENTE =================
  maestra: { t: 'Il quaderno della maestra', da: 3, fino: 21,
    voce: X => 'Una ragazza attacca un foglio a un palo: una lunga colonna di cognomi, scritti con una calligrafia da scuola elementare. In fondo: «Chi ne conosce altri li aggiunga».',
    chi: [{ name: 'Ines', fem: true, role: 'ex alunna', story: 'Teresa le ha insegnato a leggere. «Adesso le porto le pile. È giusto così.»' }],
    ask: X => p('«Conosci la maestra Teresa? Quella che la sera legge i nomi alla radio. Ha un quaderno, e una batteria che muore.»', '«Ci servono due cose. Quattro pile, per il trasmettitore. E i registri di classe: lì ci sono i cognomi, gli indirizzi, i fratelli. Se qualcuno cerca un bambino, è da lì che si comincia. La scuola è rimasta chiusa dal primo giorno. Ho la chiave, ma non il coraggio.»'),
    si: 'Prendi la chiave',
    passi: [
      { n: 'I registri di classe', why: X => 'Sono in segreteria, in un armadietto di ferro. Intanto cerca quattro pile.', dove: { tipo: 'edificio', kinds: ['scuola'], poi: ['chiesa', 'casa', 'villa'], r: [150, 2600] }, guardie: () => 0,
        posto: X => p(X.d.altro ? 'Il bidello se li era portati via per salvarli. Li ha impilati per anno su un tavolo, con uno straccio sopra. Di lui non c\'è traccia.' : 'Sui banchi ci sono ancora gli astucci. Alla lavagna la data del 18 dicembre e un problema: «Un treno parte alle otto...». Qualcuno, dopo, ci ha scritto sotto: «E dove va?»'),
        atti: X => [{ id: 'prendi', t: 'Prendi i registri', s: 'Cinque classi, un quarto d\'ora per trovarli.', fa: () => { X.passa(15); X.passo(1); X.di('I registri', p('Cinque registri con la copertina verde. Fra le pagine di uno c\'è un biglietto di giustificazione: «Assente per motivi di famiglia».')); } }] },
      { n: 'Torna da Ines', why: X => `Porta i registri e quattro pile (ne hai ${X.quanti('batteria')}).`, dove: 'chi', parla: X => '«Li hai trovati. Li hai trovati davvero.»',
        atti: X => [{ id: 'dai', t: 'Dalle i registri e quattro pile', s: X.has('batteria', 4) ? 'E un foglietto con i nomi dei tuoi.' : `Ti mancano le pile: ne hai ${X.quanti('batteria')} su 4.`, no: !X.has('batteria', 4), fa: () => { X.add('batteria', -4); X.rep(2);
          X.poi(X.t + 20 * 60, X.g >= 15 ? 'Qui Marco. La maestra ha la febbre, leggo io. Ci sono nomi nuovi, dai registri. E una famiglia che qualcuno cerca: la scrivo in cima al foglio, così la leggo tutte le sere. Se siete in ascolto: vi stanno venendo a cercare.' : 'Sono Teresa. Stasera la voce è più forte, vero? Qualcuno ha portato le pile. In cima al foglio ho una famiglia nuova, tre nomi. Li leggo adesso, e li leggerò tutte le sere. Se siete in ascolto: vi stanno venendo a cercare.', 'radio', 'La voce dei nomi, alla radio');
          X.fatta(p('Ines sfoglia i registri in piedi, con il guanto fra i denti. Poi ti passa la penna. «I tuoi. Scrivili qui. Lei li legge tutti.»', 'Scrivi i nomi piano, in stampatello, come se dovessi consegnare il compito. Domani sera, se hai una radio, ascolta.'), 'Ho portato i registri e le pile per la maestra Teresa. Leggerà anche i nomi dei miei.', { cioccolato: 2, coperta: 1 }); } }] }] },

  infermeria: { t: 'La stanza calda', da: 3,
    voce: X => 'Un lenzuolo bianco appeso a una finestra, con una croce fatta di nastro isolante rosso. Sotto, tre persone sedute sul marciapiede ad aspettare.',
    chi: [{ name: 'Rosa', fem: true, role: 'infermiera', story: 'Trent\'anni di corsia. Ha portato via dal pronto soccorso quello che entrava in una borsa.' }],
    ask: X => p('«Ho una stanza, una stufa e le mani. Mi manca tutto il resto. Una donna ha partorito ieri, un vecchio ha una gamba che non mi piace, e lavo le bende per usarle di nuovo.»', '«Tre bende pulite, un disinfettante, una scatola di antibiotici. Anche quelli per gli animali: a questo punto la differenza la fa la dose. Se me li porti, qui c\'è un letto anche per te. Sempre.»'),
    si: 'Cerca quello che serve',
    passi: [{ n: 'Le medicine per Rosa', why: X => `Bende ${Math.min(3, X.quanti('bende'))} su 3, disinfettante ${Math.min(1, X.quanti('disinfettante'))} su 1, antibiotici ${Math.min(1, X.quanti('antibiotici') + X.quanti('antibiotici_vet'))} su 1.`, dove: 'chi', parla: X => '«Dimmi che hai trovato qualcosa.»',
      atti: X => { const a = ['antibiotici_vet', 'antibiotici'].find(k => X.has(k)), ok = X.has('bende', 3) && X.has('disinfettante') && a; return [{ id: 'dai', t: 'Consegna le medicine', s: ok ? 'Tre bende, un disinfettante, gli antibiotici.' : 'Ti manca ancora qualcosa.', no: !ok, fa: () => { X.add('bende', -3); X.add('disinfettante', -1); X.add(a, -1); X.rep(3); X.resta();
        X.fatta(p('Rosa apre la scatola, legge la scadenza e ride. «Scade nel 2029. Beata lei.»', 'Il bambino nato ieri dorme in un cassetto foderato di maglioni. L\'hanno chiamato Natale, visto il periodo. Non sai se è una bella idea.', '<strong>D\'ora in poi Rosa ti cura, una volta al giorno.</strong>'), 'Rosa ha aperto un\'infermeria in una stanza sola. Le ho portato le medicine. C\'è un neonato che dorme in un cassetto.'); } }]; } }],
    dopo: X => ({ t: '«Siediti. Fammi vedere.»', atti: [{ id: 'cura', t: 'Fatti curare', s: X.d.cura > X.t ? 'È già passata da te oggi: torna domani.' : 'Un\'ora al caldo. Salute, calore, e ferite chiuse.', no: X.d.cura > X.t, fa: () => { X.d.cura = X.t + 1200; X.passa(60); X.cura(); X.di('Rosa', p('Ti pulisce le ferite parlando d\'altro: del bambino, della stufa che fuma, di un uomo che le ha portato in cambio un violino. Quando ha finito ti accorgi che non hai pensato a niente per un\'ora.')); } }] }) },

  // arriva appena hai capito perché il centro è vuoto, prima di tutte le altre
  ferri: { t: 'L\'ultimo a uscire', da: 0, prima: 1, quando: s => s.abb?.vero && !s.bunker1,
    voce: X => 'Un uomo appoggiato a uno stipite ti segue con gli occhi. Il cappotto è da civile, gli scarponi no. Tiene una mano premuta sulla coscia, e fra le dita la stoffa è scura. «Tu sei stato su alla collina», dice. «Hai letto, o hai solo svuotato le casse?»',
    chi: [{ name: 'Ferri', fem: false, role: 'capitano, «Betulla»', story: 'Comandava il centro di accoglienza. È rimasto ad aspettare quelli dell\'esagono, da solo, per far guadagnare un\'ora ai pullman.', kind: 'onesto' }],
    ask: X => p('Gli dici chi stai cercando. Lui chiude gli occhi un momento. «Settore dodici. La donna del nastro rosso. Sì.»', '«Le etichette al collo dei ragazzi le ho fatte io. Pensavo che servissero ai medici. Quando ho capito a chi servivano avevo undici ore.»',
      '«Mi hanno preso alla gamba, ma sono uscito. Ho dovuto lasciare la borsa in una casa qui vicino, sotto il lavello. Dentro c\'è la lista originale, con la firma. Adesso in quella casa ci sono loro: mi cercano, e non sanno di averla sotto i piedi. Portamela, e ti dico dove andavano i pullman.»'),
    si: 'Vai a riprendere la borsa',
    morto: X => p('Ferri scivola lungo il muro, senza fare rumore. Nella tasca del cappotto ha un cartellino da bambino, senza nome. Quello che sapeva dei pullman se n\'è andato con lui.'),
    uomo: { n: 'Uomo senza insegne', jacket: '#2b2f36' },
    passi: [
      { n: 'La borsa del capitano', why: X => 'È sotto il lavello. In quella casa ci sono gli uomini dell\'esagono: senza divisa, ben armati, tutti vestiti uguali.', dove: { tipo: 'edificio', kinds: ['casa', 'villa', 'cascina'], r: [220, 900] }, guardie: X => Math.max(2, uomini(X.liv, X.facile) - 1),
        posto: X => p('Non è un campo di predoni. I sacchi a pelo sono arrotolati, le tazze lavate. Sul tavolo c\'è una carta con sei pullman disegnati a matita, e una freccia verso nord. In un angolo del foglio, un esagono.'),
        atti: X => [{ id: 'cerca', t: 'Cerca sotto il lavello', s: 'Dietro i detersivi. Cinque minuti.', fa: () => { X.passa(5); X.passo(1); X.di('La borsa del capitano', p('Una borsa di tela, bagnata su un lato. Dentro c\'è una busta con quarantatré nomi e una firma, e sotto un mazzo di cartellini da collo. Sono quelli che Ferri ha tolto ai ragazzi prima di farli salire.', 'Due portano il tuo cognome.')); } }] },
      { n: 'Riporta la borsa a Ferri', why: X => 'Sa dove andavano i pullman.', dove: 'chi', parla: X => p('Conta i cartellini prima ancora di guardare la lista. Quando ha finito respira.', '«Lassù ci sono cinque bunker, non uno. E a ogni porta hanno l\'ordine di dire che non c\'è nessuno. Ma a uno dei miei puoi dire questo: <em>la minestra era ancora calda</em>. Capirà chi ti manda.»', '«Questa la decidi tu. È l\'unica prova che c\'è. Ed è anche l\'unica copia che gli manca: finché esiste, quei quarantatré hanno un prezzo.»'),
        atti: X => { const fine = (html, mio, premi, m) => { X.memo('elenco', m); X.memo('parola', 1); const v = X.traccia('binari', 'ferri', 'il capitano Ferri'); X.indizio('capitano'); X.fatta(html + (v ? p('Ti fa segno di avvicinarti.', v) : '') + p('«Una sbarra rossa, dove la valle finisce. Fai in fretta. Fondovalle sa contare i pullman quanto me.»'), mio, premi); }; return [
          { id: 'tieni', t: 'Tieni la lista', s: 'Una prova contro Fondovalle. Un giorno potrebbe valere quanto le persone che ci sono scritte.', fa: () => { X.rep(1); fine(p('La pieghi in quattro e la metti sotto la maglia. Ferri annuisce, ma non è contento. «Allora non fartela trovare addosso.»'), 'Ho ritrovato il capitano che ha svuotato il centro. Ho tenuto io la lista, con la firma di chi vendeva la gente.', { mun9: 12, razione: 2 }, 'tenuto'); } },
          { id: 'brucia', t: 'Bruciala', s: accende(X) ? 'Nessuno potrà più cercare quelle persone per nome.' : 'Ti serve qualcosa per accendere.', no: !accende(X), fa: () => { X.rep(3); fine(p('Brucia in fretta: era buona carta. Ferri guarda finché non resta che l\'angolo con la firma, poi lo spinge nella fiamma con un dito.', '«Quarantatré», dice. «Adesso sono di nuovo solo delle persone.»'), 'Ho ritrovato il capitano che ha svuotato il centro. Abbiamo bruciato la lista: nessuno cercherà più quei nomi.', { mun9: 12, razione: 2, kit_medico: 1 }, 'bruciato'); } }]; } }] },

  autista: { t: 'L\'ultima corsa', da: 5,
    voce: X => 'Dietro una finestra al piano terra qualcuno accosta la tenda in fretta. Hai fatto in tempo a vedere una giacca: blu, con i bottoni di metallo e lo stemma di una linea di autobus.',
    chi: [{ name: 'Walter', fem: false, role: 'autista di autobus', story: 'Ha guidato i pullman delle evacuazioni per quattro giorni. Poi ha accostato, ha lasciato le chiavi nel quadro e se n\'è andato a piedi.', kind: 'diffidente' }],
    ask: X => p('«Non sono un soldato. Mi hanno dato un elenco, un pieno e una scorta. Ho caricato gente che conoscevo. Mi chiedevano dove andiamo, e io rispondevo: al sicuro. Non lo sapevo.»', 'Si guarda la giacca. «Con questa addosso, chi ha perso qualcuno mi tira le pietre. E i militari mi cercano. Portami dei vestiti normali e due cose da mangiare, e ti dico tutto quello che ho visto. Le strade, i cancelli, le facce.»'),
    si: 'Trovagli dei vestiti',
    passi: [{ n: 'Vestiti e cibo per Walter', why: X => 'Un giaccone, dei vestiti invernali o degli abiti da lavoro, e due cose da mangiare.', dove: 'chi', parla: X => 'Sta seduto lontano dalla finestra, con la giacca girata al rovescio.',
      atti: X => { const v = ['abiti_lavoro', 'vestiti_inv', 'giacca'].find(k => X.libero1(k)), c = X.conta(CIBO); return [
        { id: 'dai', t: 'Dagli vestiti e cibo', s: v && c >= 2 ? `${X.nome(v)}, e due cose da mangiare.` : `Ti ${!v && c < 2 ? 'mancano i vestiti (non quelli che indossi) e il cibo' : !v ? 'mancano i vestiti (non quelli che indossi)' : 'manca il cibo'}.`, no: !(v && c >= 2), fa: () => { X.add(v, -1); X.togli(CIBO, 2); X.rep(1); const s = X.pista(); X.fatta(p('Si cambia voltandoti le spalle. Piega la giacca della divisa con cura, come se dovesse riconsegnarla.', s ? `«${s}»` : '«L\'ultimo carico l\'ho lasciato a un cancello, in montagna. Una valle larga, poi una stretta che va a nord, fino in fondo. C\'erano altri mezzi ad aspettare. Mezzi senza targa e senza stemma, e uomini che non salutavano nessuno. Contavano la gente. Uno firmava.»', s ? '<strong>Hai una notizia in più sulla tua famiglia: è nel diario (J).</strong>' : 'È quello che sapevi già, ma adesso l\'hai sentito da uno che c\'era.'), 'Walter guidava i pullman delle evacuazioni. Si è fermato quando ha capito che non sapeva dove li portava.'); if (!s) X.diario('famiglia', 'All\'ultimo cancello, in montagna, c\'erano mezzi senza targa e senza stemma. Uomini che contavano la gente, e uno che firmava.', 'Walter, autista'); X.indizio('autista'); } },
        { id: 'min', t: 'Fallo parlare con l\'arma in pugno', s: X.armato() ? 'Parlerà subito. E lo racconterà a tutti.' : 'A mani vuote non fai paura.', no: !X.armato(), fa: () => { X.rep(-3); const s = X.pista(); X.persa(p('Parla con le mani alzate e gli occhi chiusi, tutto d\'un fiato.', s ? `«${s}»` : '«Un cancello, in montagna! Una valle larga, poi una stretta che va a nord, fino in fondo! Mezzi senza targa! Non so altro, lo giuro!»', 'Quando te ne vai sta ancora con le mani alzate.'), 'Ho puntato un\'arma contro un autista di autobus per farlo parlare. Avrebbe parlato lo stesso.'); X.indizio('autista'); } }]; } }] },

  camion: { t: 'Il camion di Airone 4', da: 8, fino: 14, ore: 60,
    voce: X => 'Un soldato seduto sul bordo della strada, senza elmetto. Ha i guanti neri di gasolio. Non prende neanche il fucile, quando ti vede.',
    chi: [{ name: 'Sanna', fem: false, role: 'caporale, Airone 4', story: 'Guidava un camion dell\'esercito fino a ieri sera. «Fino all\'ultimo litro.»', kind: 'onesto' }],
    ask: X => p('«Airone 4, sono io. Ho finito il gasolio in mezzo a un campo, con tutto il carico dentro. Alla radio ho detto: chi vuole aprirlo lo apra, meglio che ci trovi una coperta. E lo penso ancora.»', '«Ma c\'è una cassa con la croce. Antibiotici e plasma, per un ospedale da campo che sta in piedi con lo sputo. Quella no. Quella mi serve.»', '«Lo troveranno anche loro. Hai una ventina d\'ore, poi il camion avrà un altro padrone.»'),
    si: 'Vai al camion', inizio: X => { X.d.tardi = X.t + 20 * 60; },
    scade: X => p('Dove sedeva Sanna c\'è solo l\'impronta sulla neve. Ha continuato a piedi, senza la cassa.'), scadeMio: 'Non ho ritrovato in tempo la cassa di medicine del caporale Sanna.',
    passi: [
      { n: 'Il camion in mezzo al campo', why: X => X.t < X.d.tardi ? `La cassa con la croce è nel cassone. La banda lo troverà fra circa ${Math.max(1, Math.round((X.d.tardi - X.t) / 60))} ore.` : 'Ormai l\'hanno trovato: ci saranno uomini attorno.', dove: { tipo: 'camion', r: [400, 1300] }, guardie: X => X.t < X.d.tardi ? 0 : uomini(X.liv, X.facile),
        posto: X => p('Il cassone è pieno a metà. Coperte, razioni, due casse di munizioni. In fondo, legata con la cinghia, la cassa bianca con la croce. Sul cruscotto Sanna ha lasciato una foto e le chiavi.'),
        atti: X => [{ id: 'cassa', t: 'Prendi la cassa con la croce', s: 'Per l\'ospedale da campo.', fa: () => { X.passa(5); X.passo(1); X.di('La cassa bianca', p('Pesa meno di quanto sembri. Il resto è lì, nelle casse: Sanna ha detto che va bene così.')); } },
          { id: 'tutto', t: 'Apri la cassa e tieni le medicine', s: 'Antibiotici, un kit di pronto soccorso, bende. L\'ospedale farà senza.', fa: () => { X.dai({ antibiotici: 2, kit_medico: 1, bende: 4 }); X.rep(-2); X.persa(p('Rompi il sigillo. Dentro è tutto in ordine, con le etichette scritte a mano da qualcuno che sperava.', 'Sanna aspetterà ancora un po\', poi capirà.'), 'Ho aperto la cassa che andava all\'ospedale da campo. Le medicine adesso le ho io.'); } }] },
      { n: 'Riporta la cassa a Sanna', why: X => 'Aspetta sul bordo della strada.', dove: 'chi', parla: X => 'Si alza in piedi prima ancora di essere sicuro di quello che porti.',
        atti: X => [{ id: 'dai', t: 'Dagli la cassa', s: '', fa: () => { X.rep(2); X.fatta(p('Controlla il sigillo, poi fa una cosa che non ti aspetti: il saluto militare. Dura mezzo secondo e se ne vergogna subito.', '«C\'è un chirurgo, là, che opera con la lampada da minatore. Gli dico da dove arriva.» Ti lascia quello che ha nelle tasche.'), 'Ho riportato la cassa delle medicine al caporale Sanna, Airone 4. L\'avevo sentito alla radio.', { razione: 3, mun556: 10, batteria: 2 }); } }] }] },

  figlio: { t: 'Uno di loro', da: 10, bandaVicina: 1,
    voce: X => 'Un uomo grande e grosso, con le mani in tasca, davanti a una bacheca vuota. Ha attaccato la foto di un ragazzo. Sotto non c\'è scritto «disperso». C\'è scritto «torna».',
    chi: [{ name: 'Renzo', fem: false, role: 'camionista', story: 'Non parla con suo figlio da prima del lampo. Avevano litigato per un motorino.' }, { name: 'Mirko', fem: false, role: 'ragazzo', story: 'Ha diciannove anni e una fascia al braccio troppo larga.', kind: 'disperato', campo: 1 }],
    ask: X => p('«Mio figlio non è disperso. So benissimo dov\'è. Sta con quelli. Gli danno da mangiare e gli hanno detto che è uno di loro.»', '«Gli avevo detto di non tornare a casa se non chiedeva scusa. Per un motorino. Glielo avevo anche riparato, sta ancora in garage con il fiocco. Se ci vado io mi sparano. Tu parlagli. E non dirgli che è colpa sua: glielo dico già io da una vita.»'),
    si: 'Vai a parlargli',
    morto: (X, i) => i ? p('Il ragazzo cade seduto, come se si fosse stancato. La fascia gli scivola giù fino al polso. Era davvero troppo larga.', 'Dovrai decidere se tornare da Renzo a dirglielo. Non ci torni.') : null, mortoMio: 'Ho ucciso il figlio di un uomo che mi aveva chiesto di riportarglielo.',
    parla: (X, i) => { const n = X.d.no || 0, d = X.d.detto || {}; if (X.q.f > 0) return { t: '«Vado. Digli... no, niente. Glielo dico io.»' };
      const no = (k, t) => () => { (X.d.detto ||= {})[k] = 1; X.d.no = n + 1; X.d.ult = t; X.riapri(i); };
      return { t: X.d.ult || 'Ti punta contro un fucile da caccia che gli trema in mano. «Chi sei? Vattene. Se ti vedono qui, danno la colpa a me.»', atti: [
        { id: 'colpa', t: '«Tuo padre sta male per colpa tua.»', s: '', no: !!d.colpa, fa: no('colpa', '«Ecco. Appunto.» Si raddrizza. «Digli che qui, almeno, mangio.»') },
        { id: 'moto', t: '«Il motorino è in garage. L\'ha riparato lui. Ci ha messo il fiocco.»', s: '', fa: () => torna(X, p('Non dice niente per un bel pezzo. Poi ride, e subito dopo non ride più. «Il fiocco», dice. «Che scemo.»', 'Si sfila la fascia e la appende al palo della tenda, piano, come si appende un cappotto.')) },
        { id: 'fame', t: 'Dagli da mangiare e siediti con lui', s: X.conta(CIBO) >= 2 ? 'Due cose dallo zaino, dieci minuti.' : 'Non hai abbastanza cibo.', no: X.conta(CIBO) < 2, fa: () => { X.togli(CIBO, 2); X.passa(10); torna(X, p('Mangia con il fucile sulle ginocchia. Fra un boccone e l\'altro ti racconta cosa gli fanno fare. Quando ha finito non riesce più a guardarti.', '«Mio padre lo sa?» Gli dici di no. «Bene», dice. E si alza.')); } },
        { id: 'min', t: 'Minaccialo', s: X.armato() ? '' : 'Ti serve un\'arma in pugno.', no: !X.armato() || !!d.min, fa: no('min', '«Fallo.» Ha gli occhi lucidi, ma non abbassa il fucile. «Tanto prima o poi lo fa qualcuno.» Così non lo riporti a casa.') }] }; },
    passi: [
      { n: 'Il campo dove sta Mirko', why: X => 'Trovalo e parlaci. Non sparargli.', dove: { tipo: 'campo', r: [260, 1000] }, guardie: X => Math.max(1, uomini(X.liv, X.facile) - 1) },
      { n: 'Torna da Renzo', why: X => 'Suo figlio sta già tornando a casa, per un\'altra strada.', dove: 'chi', parla: X => 'Ha tolto la foto dalla bacheca. La tiene in mano.',
        atti: X => [{ id: 'ok', t: 'Digli che sta arrivando', s: '', fa: () => { X.banda(-1); X.rep(2); X.fatta(p('Renzo annuisce molte volte. Poi vede qualcuno in fondo alla strada, e smette di ascoltarti.', 'Non si abbracciano. Si fermano a un metro uno dall\'altro. «Hai mangiato?» chiede Renzo. Tu te ne vai prima di sentire la risposta.'), 'Mirko è tornato a casa da suo padre. È bastato un motorino.', { benzina: 2, tonno: 3 }); } }] }] },

  cavalli: { t: 'Il fieno di Bruna', da: 9, bandaVicina: 1,
    voce: X => 'Una donna con gli stivali da stalla cammina avanti e indietro lungo la strada, chiamando dei nomi. Non sono nomi di persone.',
    chi: [{ name: 'Bruna', fem: true, role: 'allevatrice', story: 'Teneva sei cavalli in pensione. Quattro li ha liberati lei, il primo giorno.' }],
    ask: X => p('«Me ne erano rimasti due. Li hanno presi stanotte. Non per andarci: per mangiarli. Li ho sentiti che ne parlavano, di quale prima.»', '«Li tengono legati al loro campo. Se li sleghi tornano a casa da soli, la strada la sanno meglio di me. E uno lo tieni tu: qui non ho più fieno per due.»'),
    si: 'Vai a slegarli',
    passi: [
      { n: 'I cavalli di Bruna', why: X => 'Legati al campo della banda. Slegali: la strada di casa la trovano da soli.', dove: { tipo: 'recinto', r: [300, 1100] }, guardie: X => uomini(X.liv, X.facile),
        posto: X => p('Due cavalli legati corti a un paletto, senza acqua. Quando ti avvicini drizzano le orecchie. Accanto al fuoco c\'è una mannaia, già affilata.'),
        atti: X => [{ id: 'slega', t: 'Taglia le corde', s: 'Un attimo, se stanno fermi.', fa: () => { X.passa(3); X.libera(); X.passo(1); X.di('Le corde', p('Il primo parte al trotto senza voltarsi. Il secondo ti appoggia il muso sulla spalla per un secondo, caldo, poi va dietro all\'altro.')); } }] },
      { n: 'Torna da Bruna', why: X => 'I cavalli dovrebbero essere già lì.', dove: 'chi', parla: X => 'Ha la fronte appoggiata al collo di un cavallo. Ti fa segno di aspettare un momento.',
        atti: X => [{ id: 'cav', t: 'Accetta il cavallo', s: 'Mansueto, abituato alla sella: puoi montarlo (V).', fa: () => { X.rep(2); X.banda(-1); X.cavallo(); X.fatta(p('«Si chiama Nebbia. Mangia piano e non ha paura degli spari, non so perché. Trattalo bene, o torna qui da solo.»', 'Ti dà anche quello che resta del fieno.'), 'Bruna mi ha dato un cavallo. L\'altro è rimasto con lei.', { fieno: 2, biada: 1 }); } },
          { id: 'no', t: 'Lasciale anche il secondo', s: 'Ti darà qualcos\'altro.', fa: () => { X.rep(3); X.banda(-1); X.fatta(p('Non dice niente. Poi entra e torna con un vaso di miele e una bottiglia. «Il fieno lo trovo», dice. «Adesso lo trovo.»'), 'Bruna si è tenuta tutti e due i cavalli. Troverà il fieno.', { miele: 2, grappa: 1, coperta: 1 }); } }] }] },

  noce: { t: 'Sotto il noce', da: 2,
    voce: X => 'Davanti a una porta un vecchio graffia la terra gelata con una paletta da camino. Ha fatto un solco lungo una spanna. Si ferma, ti guarda, ricomincia.',
    chi: [{ name: 'Ettore', fem: false, role: 'pensionato', story: 'Cinquantun anni di matrimonio. «Cinquantadue a marzo.»' }],
    ask: X => p('«È mia moglie. Lina. È morta nel sonno, l\'altra notte. Non è stata la bomba, non è stato nessuno. Era il cuore.»', '«Voleva stare qui vicino, sulla terra, dove metteva i panni ad asciugare. Ma è gelata, e io ho ottantatré anni.»', 'Non ti chiede niente. Ricomincia a grattare.'),
    si: 'Scava tu',
    passi: [{ n: 'Il posto di Lina', why: X => 'Ti serve una pala o una zappa. Ci vorranno un paio d\'ore.', dove: { tipo: 'tomba', r: [18, 70] }, guardie: () => 0,
      posto: X => p('Un pezzo di prato, due pali per i panni con ancora le mollette. Da qui si vede la finestra della cucina.'),
      atti: X => { const k = PALE.find(k => X.has(k)); return [{ id: 'scava', t: 'Scava', s: k ? 'Due ore. La terra è dura come il cemento.' : 'Ti serve una pala o una zappa.', no: !k, fa: () => { X.passa(120); X.stanca(12); X.croce(); X.rep(1); X.fatta(p('La prima mezz\'ora è solo ghiaccio. Poi la terra diventa scura e quasi tiepida, e si lascia fare.', 'Ettore la porta fuori in braccio, avvolta in una tovaglia ricamata. Non vuole aiuto. Quando è finita, prende una molletta dal filo e la pianta nella terra.', '«Parlava sempre», dice. «Io facevo finta di non ascoltare.» Restate lì finché non fa troppo freddo.'), 'Ho scavato una fossa per la moglie di un vecchio. Ha piantato una molletta nella terra. Oggi non ho fatto nient\'altro di utile.', { bussola_or: 1, miele: 1 }); } }]; } }] },
};
export const CATENA = Object.keys(MISSIONI).filter(k => MISSIONI[k].arco).sort((a, b) => MISSIONI[a].arco - MISSIONI[b].arco);
export const passo = q => MISSIONI[q.id].passi[q.f || 0];

function persaNotte(X, t) { X.banda(1); X.rep(-1); X.sgombra(); X.persa(p(t, 'Hanno preso metà di tutto. Hanno preso i due ragazzi. Corti è seduto su un gradino, con il fucile scarico sulle ginocchia, e non alza la testa.'), 'Sono venuti alle nove, come avevano scritto. Io non c\'ero.'); }
function torna(X, t) { X.passo(1); X.vattene(1); X.di('Mirko', t + p('«Dammi cinque minuti di vantaggio.» Sparisce fra le siepi, senza correre.')); }
function parlaCapo(X) {
  X.di('L\'uomo in arancione', p('Da vicino è un uomo qualunque, con gli occhiali tenuti insieme dal nastro. Ti versa qualcosa di caldo in un bicchiere di plastica.',
    '«La gente aveva fame e io sapevo organizzare. Tutto qui. Ho cominciato con sei operai e una lista della spesa.» Guarda il fuoco. «E tu? Tu cosa sei venuto a organizzare?»'), [
    { t: '«È finita. Prendi i tuoi e vattene.»', s: X.meno >= 3 ? 'Gli hai tolto le scorte, gli occhi e gli uomini. Lo sa.' : 'Non gli hai ancora tolto abbastanza perché ti creda.', no: X.meno < 3, fa: () => fineCapo(X, 'parole') },
    { t: '«Io e te. Gli altri restano fuori.»', s: 'Se vinci, gli altri se ne vanno. Lui è duro da buttare giù.', fa: () => { X.d.duello = 1; X.log('Si toglie gli occhiali, li piega, li dà a uno dei suoi. «Nessuno si muova», dice. E si muove lui.', '#d04a3a'); X.duello(); } },
    { t: 'Posa il bicchiere e allontanati', s: 'Per adesso ti lasciano andare.', fa: () => { X.log('«Pensaci», ti dice alle spalle. «Uno come te mi servirebbe.»', ORO); } }]);
}
function fineCapo(X, come) {
  if (X.d.fin) return; X.d.fin = 1; X.rep(3); X.sciogli();
  X.diario('famiglia', 'Nel registro dell\'uomo in arancione: «Ai mezzi senza targa, diretti a nord. Passaggio concesso. Pagano in gasolio. A bordo persone: 41. Non parlano.» La data è di pochi giorni fa.', 'il registro del capo della banda');
  X.fatta(p(come === 'parole' ? 'Beve quello che resta nel bicchiere. «Sai qual è la cosa buffa? Sono sollevato.» Si alza, dice quattro parole ai suoi, e quelli cominciano a smontare le tende. Senza gridare, come a fine turno. Il giubbotto arancione resta appeso a un palo.' : come === 'duello' ? 'Cade in ginocchio, poi si siede. Nessuno dei suoi si muove. Uno viene avanti, raccoglie gli occhiali da terra e se li mette in tasca. Poi se ne vanno, a due a due, senza voltarsi.' : 'Quando lui cade, gli altri smettono di sparare quasi subito, come se qualcuno avesse spento una macchina. Qualcuno scappa. Qualcuno si siede e basta.',
    'Nella tenda c\'è un registro da cantiere, tenuto benissimo: entrate, uscite, turni. A metà, una pagina diversa: «Ai mezzi senza targa, diretti a nord. Passaggio concesso. <strong>Pagano in gasolio. A bordo persone: 41. Non parlano.</strong>»', 'La leggi tre volte. Qualcuno porta gente verso nord, e non è l\'esercito. L\'hai copiata nel diario (J).'),
  come === 'parole' ? 'L\'uomo che comandava la banda ha smontato le tende e se n\'è andato. Ho dovuto solo chiederglielo, dopo avergli tolto tutto.' : 'L\'uomo che comandava la banda non c\'è più. Era un capocantiere. Gli altri si sono sparpagliati prima di sera.', { gasolio: 6, razione: 4, cartucce: 10, kit_medico: 1 });
}

// ---------- i campi ----------
// Un campo occupa 11 caselle per lato attorno a [x, y]. T tende [x, y, w, h], C camion, B casse, S sacchi, F fuoco: scostamenti dal centro
export const CAMPI = {
  campo: { T: [[-5, -5, 4, 3]], T2: [[1, -5, 4, 3]], B: [[-4, 2], [4, 1]], S: [[-2, 5], [-1, 5], [2, 5], [3, 5]], F: [0, 0], segno: [5, -1] },
  deposito: { C: [-4, -5, 7, 3], B: [[-4, 0], [-2, 3], [2, 4], [4, 2], [4, -1]], S: [[-5, 5], [-4, 5], [4, 5]], F: [0, 1], segno: [5, -4] },
  camion: { C: [-3, -1, 7, 3], B: [[-5, 0], [-5, 2]] },
  recinto: { T: [[-5, -5, 4, 3]], B: [[-4, 2]], F: [-1, 0], palo: [3, 2], segno: [5, -4] },
  covo: { T: [[-5, -5, 4, 3], [1, -5, 4, 3]], B: [[-5, 0], [-4, 3], [5, 0], [4, 3]], S: [[-3, 5], [-2, 5], [2, 5], [3, 5]], F: [0, 1], segno: [0, -4] },
  tomba: {},
};
const LADRI = [{ fagioli: 3, tonno: 2 }, { acqua: 3, cracker: 2 }, { cartucce: 6, bende: 2 }, { benzina: 2, coperta: 1 }, { grappa: 1, batteria: 2, pane: 2 }];
export function bottino(tipo, i, liv, seme) {
  if (tipo === 'camion') return i ? { razione: 6, coperta: 3, acqua: 4 } : { mun556: 20, mun9: 14, batteria: 2, vestiti_inv: 1 };
  const o = { ...LADRI[(seme + i) % LADRI.length] }; if (liv >= 3) o.mun9 = (o.mun9 || 0) + 6; if (liv >= 4 && !i) o.kit_medico = 1; if (tipo === 'covo' && !i) { o.razione = 4; o.mun556 = 15; } return o;
}
export function drawCampo(c, K, r, now, seg) { // sotto le persone. K: { x, y, tipo, t2, fuoco: brucia da, croce }
  const s = r.s, X = K.x * s - r.ox, Y = K.y * s - r.oy, D = CAMPI[K.tipo] || {}, at = (dx, dy) => [X + (dx - .5) * s, Y + (dy - .5) * s];
  if (X < -12 * s || Y < -12 * s || X > c.canvas.width + 12 * s || Y > c.canvas.height + 12 * s) return;
  c.save();
  if (K.tipo !== 'tomba') { c.fillStyle = 'rgba(48,38,28,.32)'; c.beginPath(); c.ellipse(X, Y, s * 4.6, s * 3.6, 0, 0, 6.283); c.fill(); // terra battuta
    c.fillStyle = 'rgba(30,24,18,.35)'; for (let i = 0; i < 22; i++) { c.beginPath(); c.ellipse(X + (hash(K.x, i, 71) - .5) * 9 * s, Y + (hash(K.y, i, 72) - .5) * 7 * s, s * .11, s * .06, hash(i, K.x, 73) * 3, 0, 6.283); c.fill(); } }
  for (const [x, y, w, h] of [...(D.T || []), ...(K.t2 && D.T2 || [])]) { const [a, b] = at(x, y); drawTenda(c, { x: K.x + x, y: K.y + y, w, h }, a, b, s); }
  if (D.C) { const [x, y, w, h] = D.C, [a, b] = at(x, y); c.save(); c.translate(a + w * s / 2, b + h * s / 2); if (K.arso) c.filter = 'brightness(.35) saturate(.3)'; drawCamion(c, w * s * .96, h * s * .84, s); c.restore(); }
  if (D.palo) { const [a, b] = at(...D.palo); c.strokeStyle = '#5a4227'; c.lineWidth = s * .2; c.lineCap = 'round'; c.beginPath(); c.moveTo(a - s * 1.4, b); c.lineTo(a + s * 1.4, b); c.stroke(); }
  if (D.segno && seg) { const [a, b] = at(...D.segno); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(a - s * .95, b - s * .55, s * 2, s * 1.35); c.fillStyle = '#cfc8b6'; c.fillRect(a - s, b - s * .65, s * 2, s * 1.3); c.save(); c.translate(a, b); drawSegno(c, seg.segno, seg.col, s * .45); c.restore(); } // il lenzuolo col segno
  if (K.croce) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(X + s * .1, Y + s * .15, s * .62, s * 1.15, 0, 0, 6.283); c.fill(); c.fillStyle = '#4b3a29'; c.beginPath(); c.ellipse(X, Y, s * .58, s * 1.1, 0, 0, 6.283); c.fill(); c.fillStyle = '#604b36'; c.beginPath(); c.ellipse(X - s * .08, Y - s * .1, s * .36, s * .8, 0, 0, 6.283); c.fill();
    c.strokeStyle = '#a58a62'; c.lineWidth = s * .13; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, Y - s * 1.75); c.lineTo(X, Y - s * .85); c.moveTo(X - s * .32, Y - s * 1.45); c.lineTo(X + s * .32, Y - s * 1.45); c.stroke(); c.fillStyle = '#c8402f'; c.fillRect(X + s * .12, Y + s * .35, s * .08, s * .22); }
  c.restore();
}
export function drawRogo(c, x, y, s, now, f) { // il deposito che brucia, sopra il buio
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const q = (now / 900 + hash(i, 3, 81)) % 1, a = x + (hash(i, 1, 82) - .5) * 7 * s + Math.sin(now / 200 + i) * s * .15, b = y + (hash(i, 2, 83) - .5) * 3 * s - q * s * 2.4, r = s * (1 - q) * .8 * f; if (r <= .2) continue;
    const g = c.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(255,214,120,.55)'); g.addColorStop(.5, 'rgba(255,120,40,.3)'); g.addColorStop(1, 'rgba(180,40,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(a, b, r, 0, 6.283); c.fill(); }
  c.restore();
}
export function drawSegnale(c, x, y, s, now, forte = 1) { // il segno dorato: qui c'è una missione. (x, y) è la punta
  const h = Math.max(9, s * .34), dy = Math.sin(now / 380) * h * .22; c.save(); c.translate(x, y - h * 1.2 + dy); c.globalAlpha = forte; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(0, -h); c.lineTo(h * .68, 0); c.lineTo(0, h); c.lineTo(-h * .68, 0); c.closePath(); c.lineWidth = Math.max(3, h * .34); c.strokeStyle = 'rgba(12,12,14,.85)'; c.stroke(); c.fillStyle = ORO; c.fill();
  c.beginPath(); c.moveTo(0, -h); c.lineTo(0, h); c.lineTo(-h * .68, 0); c.closePath(); c.fillStyle = '#ffe09a'; c.fill(); c.restore();
}
