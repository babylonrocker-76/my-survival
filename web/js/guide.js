// La guida alla sopravvivenza: un manuale a capitoli, sempre consultabile (H, poi "Guida"),
// e in difficoltà Semplice i consigli al momento giusto (la prima volta che serve un capitolo).
// steps: i passi del percorso, ognuno si spunta per sempre appena è fatto.
// when(g) riceve lo stato del gioco già riassunto e dice se è il momento di quel capitolo.
export const GUIDE = [
  { id: 'inizio', steps: [['Fruga in casa tua: mobili, armadi, dispensa', g => g.ev.loot >= 5], ['Apri l\'inventario e guarda cosa hai (I)', g => g.ev.inv], ['Scegli un obiettivo (L)', g => g.ev.goal]],
    t: 'Le prime ore', when: g => g.home,
    b: `<p>L'obiettivo dei primi giorni è semplice: <b>restare vivo</b>. Fame, sete, calore ed energia sono le barre nel pannello a destra: se una arriva a zero perdi salute.</p>
    <ul><li>Nei primi giorni la ricaduta radioattiva è al massimo: <b>stai al chiuso</b> il più possibile, soprattutto durante la pioggia del giorno 1.</li>
    <li>Casa tua è il posto migliore per cominciare: fruga dappertutto (clic destro su mobili, armadi, cassetti, dispensa).</li>
    <li>Il pannello <b>Qui e ora</b> ti propone sempre le azioni utili nel punto in cui sei.</li>
    <li>Con <b>L</b> vedi gli obiettivi, con <b>M</b> la mappa, con <b>H</b> i comandi e questa guida.</li></ul>` },
  { id: 'cibo', steps: [['Trova del cibo in una dispensa o un frigorifero', g => g.hasFood], ['Mangia qualcosa dallo zaino (I)', g => g.ev.ate], ['Cerca erbe e bacche in un prato o in un bosco (G)', g => g.ev.forage]],
    t: 'Cibo', when: g => g.food < 55,
    b: `<p>La fame scende piano ma sempre. Sotto zero perdi salute.</p>
    <ul><li><b>Dove trovarlo:</b> dispense, frigoriferi e scaffali di case, bar, alimentari e supermercati (clic destro sul mobile). Scatolette, pasta, biscotti, cracker.</li>
    <li><b>Mangiare:</b> apri lo zaino (<b>I</b>) e usa il cibo. Il cibo fresco o trovato all'aperto può essere contaminato: guarda la descrizione.</li>
    <li><b>Raccogliere:</b> in prati, campi e boschi premi <b>G</b> per cercare erbe, castagne, funghi, bacche. Non funziona due volte nello stesso punto a breve.</li>
    <li><b>Carne:</b> dagli animali (cacciandoli, o con lacci e trappole: Crea, scheda Trappole). <b>La carne cruda va cotta</b> sul fuoco (vedi Cucinare).</li>
    <li><b>Uova:</b> nei pollai delle cascine, e dalle papere del lago: lanciagli del cibo (clic destro) e diventano tue, ti seguono e fanno uova.</li>
    <li>Pasta, riso e farina vanno cucinati: servono acqua in bottiglia o bollita, una pentola e il fuoco.</li></ul>` },
  { id: 'acqua', steps: [['Trova una bottiglia d\'acqua', g => g.inv.acqua || g.inv.acqua_bollita], ['Bevi dallo zaino (I)', g => g.ev.drank], ['Tieni da parte una bottiglia vuota', g => g.inv.bottiglia], ['Riempi la bottiglia a un fiume, un lago o una fontana (E)', g => g.inv.acqua_sporca || g.inv.acqua_radioattiva || g.ev.filled]],
    t: 'Acqua', when: g => g.water < 55,
    b: `<p>La sete scende più in fretta della fame. Senz'acqua si muore in pochi giorni.</p>
    <ul><li><b>Acqua sicura:</b> bottiglie d'acqua nelle case e nei negozi. È la prima cosa da cercare.</li>
    <li><b>Acqua di fiumi, laghi e fontane:</b> davanti all'acqua premi <b>Q</b> per bere direttamente (ti fa male: contaminata), oppure <b>E</b> per riempire una <b>bottiglia vuota</b>: ottieni acqua contaminata, da rendere sicura.</li>
    <li>Le bottiglie vuote restano nello zaino quando bevi: tienile.</li>
    <li>Un <b>raccoglitore d'acqua piovana</b> (Crea, Strutture) riempie una bottiglia ogni tanto.</li>
    <li>Dopo la pioggia radioattiva l'acqua di superficie è <b>radioattiva</b> per giorni: le pozzanghere vanno evitate.</li></ul>` },
  { id: 'sterilizza', steps: [['Raccogli 2 pezzi di stoffa (o tagliali da una coperta)', g => g.inv.stoffa >= 2 || g.inv.filtro], ['Fai 2 carboni: un ciocco di legno vicino al fuoco', g => g.inv.carbone >= 2 || g.inv.filtro], ['Costruisci il filtro (bottiglia, stoffa, carbone, coltello)', g => g.inv.filtro], ['Filtra l\'acqua contaminata', g => g.inv.acqua_filtrata || g.ev.c_acqua_filtrata], ['Trova una pentola', g => g.inv.pentola], ['Bolli l\'acqua filtrata sul fuoco', g => g.inv.acqua_bollita && g.ev.c_acqua_bollita]],
    t: 'Rendere l\'acqua sicura', when: g => g.inv.acqua_sporca || g.inv.acqua_radioattiva,
    b: `<p>L'acqua contaminata va <b>filtrata</b> e poi <b>bollita</b>. Tutto si fa da Crea (<b>C</b>), scheda <b>Cibo e acqua</b>.</p>
    <ol><li><b>Carbone:</b> un ciocco di legno vicino al fuoco dà 2 carboni (Materiali).</li>
    <li><b>Filtro:</b> bottiglia + 2 stoffa + 2 carbone, con un coltello. Si usa più volte.</li>
    <li><b>Filtrare:</b> acqua contaminata → acqua filtrata (serve il filtro).</li>
    <li><b>Bollire:</b> acqua filtrata → acqua bollita, con una <b>pentola</b> vicino al fuoco (o col fornello). È quella sicura.</li></ol>
    <p>In alternativa: <b>pastiglie</b> potabilizzanti (resta un po' radioattiva). L'acqua <b>radioattiva</b> va filtrata <b>due volte</b>: bollirla non toglie le radiazioni.</p>` },
  { id: 'fuoco', steps: [['Raccogli 5 rami da alberi e siepi', g => g.inv.ramo >= 5 || g.ev.b_fuoco], ['Trova un accendino, dei fiammiferi o un acciarino', g => g.inv.accendino || g.inv.fiammiferi || g.inv.acciarino], ['Accendi il fuoco: Crea (C), Strutture, Fuoco', g => g.ev.b_fuoco], ['Tienilo vivo: aggiungi un ramo (clic destro sul fuoco)', g => g.ev.feed]],
    t: 'Accendere un fuoco', when: g => g.inv.ramo >= 3 || g.inv.carne || g.inv.acqua_sporca,
    b: `<p>Il fuoco scalda, cucina, bolle l'acqua e fa carbone.</p>
    <ul><li><b>Rami:</b> clic destro (o <b>E</b>) su alberi e siepi. Con un'ascia abbatti gli alberi e hai ciocchi di legno.</li>
    <li><b>Per accendere</b> servono <b>5 rami</b> e un <b>accendino</b>, dei <b>fiammiferi</b> o un <b>acciarino</b>.</li>
    <li>Apri Crea (<b>C</b>), scheda <b>Strutture</b>, scegli Fuoco e clicca dove metterlo. Meglio all'aperto o in un posto riparato: il fumo e la luce si vedono di notte.</li>
    <li>Il fuoco si spegne: clic destro per aggiungere un ramo (+1 h) o un ciocco (+3 h).</li>
    <li><b>Camini e stufe a legna:</b> ci sono in qualche casa di collina, in molte cascine e in tutte le case di montagna. Bastano <b>2 rami</b> per accenderli, poi si alimentano allo stesso modo.</li>
    <li>Senza fuoco, il <b>fornello a biomassa</b> o il <b>fornello da campo</b> cucinano e bollono lo stesso.</li></ul>` },
  { id: 'cucina', steps: [['Procurati qualcosa da cuocere: carne, pesce, pasta, riso', g => g.inv.carne || g.inv.pesce || g.inv.pasta || g.inv.riso || g.ev.cooked], ['Accendi un fuoco', g => g.ev.b_fuoco], ['Cucina vicino al fuoco: Crea (C), Cibo e acqua', g => g.ev.cooked]],
    t: 'Cucinare', when: g => g.inv.carne || g.inv.pasta || g.inv.riso || g.inv.farina || g.nearFire,
    b: `<p>Vicino a un fuoco acceso apri Crea (<b>C</b>), scheda <b>Cibo e acqua</b>: compaiono le ricette che puoi fare lì.</p>
    <ul><li><b>Carne cotta</b> o pesce alla brace: basta il fuoco, anche quello di un camino.</li>
    <li><b>Stufa a legna:</b> ci cucini di tutto. <b>Camino:</b> arrostisci sulla brace e bolli l'acqua, ma per i piatti in pentola serve una stufa o un fuoco.</li>
    <li><b>Pasta, risotto, polenta, pane:</b> servono acqua e (quasi sempre) una pentola. Va bene una <b>bottiglia d'acqua</b> sigillata oppure acqua bollita; la bottiglia vuota ti resta.</li>
    <li>Cucinare migliora con la pratica (abilità Cucina, <b>K</b>).</li>
    <li>Il cibo cotto sazia di più e fa meno male del crudo.</li></ul>` },
  { id: 'freddo', steps: [['Indossa un giaccone (armadi, negozi di abbigliamento e sport)', g => g.coat], ['Copri testa e mani: berretto e guanti', g => g.headHands], ['Trova un sacco a pelo o una coperta per le notti fuori', g => g.inv.sacco_pelo || g.inv.coperta], ['Scaldati vicino a un fuoco', g => g.ev.b_fuoco]],
    t: 'Freddo e vestiti', when: g => g.warm < 50,
    b: `<p>È dicembre, e ogni giorno fa un po' più freddo. La barra <b>Calore</b> scende all'aperto, di notte, col vento, in quota e se sei bagnato.</p>
    <ul><li><b>Vestiti:</b> cercali negli armadi delle case e nei negozi di abbigliamento e sport. Si indossano da soli se sono meglio di quelli che hai; con <b>U</b> vedi e cambi cosa indossi.</li>
    <li>I più caldi: giaccone invernale, maglia termica, berretto, guanti, scarponi. Il <b>poncho</b> e le tute impermeabili ti tengono asciutto.</li>
    <li><b>Al chiuso</b> perdi molto meno calore. <b>Vicino al fuoco</b> ti scaldi in fretta. Un camino o una stufa accesi scaldano anche le stanze accanto.</li>
    <li><b>Bagnato</b> senti molto più freddo: asciugati al chiuso o, meglio, al fuoco.</li>
    <li>Per dormire fuori servono un sacco a pelo o coperte.</li></ul>` },
  { id: 'sonno', steps: [['Dormi qualche ora (in un letto, o Dormi qui)', g => g.ev.slept]],
    t: 'Dormire e riposare', when: g => g.energy < 45,
    b: `<p>Quando l'energia è bassa cammini piano e ti stanchi in fretta.</p>
    <ul><li>Clic destro su un <b>letto</b> per dormire bene. Senza letto: <b>Dormi qui</b> nel pannello Qui e ora (meglio con sacco a pelo o coperte).</li>
    <li>Scegli quante ore dormire: il gioco ti dice a che ora ti svegli. Fame, sete, freddo o qualcuno che arriva possono svegliarti prima.</li>
    <li>Al chiuso e lontano dalle strade dormi più al sicuro. Puoi anche <b>aspettare</b> sveglio qualche ora.</li></ul>` },
  { id: 'notte', steps: [['Trova una torcia o una lampada', g => g.light], ['Accendi e spegni la luce (T)', g => g.ev.light]],
    t: 'La notte e la luce', when: g => g.night,
    b: `<ul><li>Di notte si vede poco. Con <b>T</b> accendi e spegni la luce (torcia, lampada, torcia improvvisata).</li>
    <li><b>La luce ti fa vedere da lontano</b>: gli agenti finché c'è il coprifuoco, e i predoni dopo, la notano. Spegnila quando ti muovi vicino a strade e posti di blocco.</li>
    <li>I lampeggianti blu dei posti di blocco si vedono da centinaia di metri: girali al largo.</li></ul>` },
  { id: 'agenti', t: 'Coprifuoco, agenti e predoni', when: g => g.chased,
    b: `<ul><li>Gli <b>agenti</b> fermano chiunque sia in strada: se ti prendono ti sequestrano armi e provviste; alla terza volta finisce la partita.</li>
    <li><b>Scappa</b> (doppio clic o Maiusc per correre) ed <b>entra in un edificio</b>: loro non entrano.</li>
    <li><b>Nasconditi</b> con <b>X</b> vicino a cespugli, auto, siepi, mobili: ti vedono solo da vicino. <b>Z</b> per muoverti furtivo.</li>
    <li>Il coprifuoco finisce all'alba del <b>settimo giorno</b>, quando carabinieri e polizia se ne vanno (vedi «Dopo il collasso»).</li>
    <li>Dal giorno 3 compaiono i <b>predoni</b>: loro entrano negli edifici. <b>F</b> per combattere, se non puoi evitarli.</li>
    <li>Pesano le forze: un'arma in mano e un cane accanto spesso bastano a farli scappare o trattare. A mani nude ti saltano addosso. Non metterti fra loro e la porta, se vuoi che se ne vadano. Chi si arrende ha le mani alzate: <b>clic destro</b> per decidere cosa farne.</li>
    <li>Appena entri, <b>chiudi la porta d'ingresso</b> con il chiavistello (<b>Maiusc+E</b> accanto all'uscita, o «Qui e ora»): non servono attrezzi e regge qualche spallata.</li>
    <li>Prima di dormire in un edificio, <b>barrica la porta</b>: accanto all'uscita premi <b>Maiusc+E</b> (o il pulsante in «Qui e ora»). Servono martello, 6 chiodi e 3 assi, oppure 8 chiodi e 2 lamiere, che tengono più del doppio. I colpi ti svegliano e hai il tempo di reagire; se tieni duro, dopo un po' se ne vanno.</li></ul>` },
  { id: 'collasso', t: 'Dopo il collasso: militari, bande, incendi', when: g => g.day >= 7,
    b: `<ul><li>Dal <b>settimo giorno</b> non ci sono più agenti. Le loro auto abbandonate si possono <b>perquisire</b>: fermati accanto e guarda in «Qui e ora».</li>
    <li>I pochi <b>militari</b> superstiti tengono dei presidi di soccorso agli incroci: <b>clic destro</b> su un soldato per una razione, cure o notizie. Prima del giorno 15 se ne vanno anche loro: vacci finché ci sono.</li>
    <li>Le <b>bande</b> si prendono dei territori. Un segno di vernice sulla strada vuol dire che ci sei dentro: gira al largo, o paga il pedaggio se lo chiedono. Le voci della gente ti dicono dove sono, e finiscono sulle mappe (<b>M</b>).</li>
    <li>Chi portava una divisa si è diviso in due. I <b>lealisti</b> (fascia bianca con la stella) aiutano e curano, i <b>reazionari</b> (fascia color ruggine) comandano nelle loro zone e scambiano roba. Con tutti e due puoi parlare: <b>clic destro</b>. Se attacchi gli uni, se lo ricordano.</li>
    <li>Se degli uomini armati ti gridano <b>«Fermo lì!»</b>, puoi dire la verità, mentire o andartene. Una bugia regge solo se sai già qualcosa di loro. Se ti cacciano, spesso c'è un altro modo di entrare.</li>
    <li>Lealisti, reazionari, sbandati e bande sono <b>tutti nemici fra loro</b>. Se senti sparare e non ce l'hanno con te, resta al riparo e fuori dalla linea di tiro. Alla fine può esserci un ferito da soccorrere, con delle bende.</li>
    <li>Scoppiano <b>incendi</b>, soprattutto in città e dove comandano le bande. Se cerchi roba in una zona che brucia, fallo in fretta: quello che prende fuoco è perso.</li>
    <li>Tieni con te la <b>radio a manovella</b>: ogni tanto si capta per caso una voce che parla di posti, bande o militari. Puoi anche cercarla tu (<b>R</b>). Ogni giorno sono di meno, e qualcuno mente.</li>
    <li>In <b>montagna</b>, sopra i 700 metri, le bande non arrivano.</li></ul>` },
  { id: 'ferite', steps: [['Fai delle bende con 2 stoffa (Crea, Sopravvivenza) o trovale', g => g.inv.bende || g.inv.kit_medico]],
    t: 'Ferite e salute', when: g => g.bleed || g.hp < 60,
    b: `<ul><li>Se <b>sanguini</b> perdi salute di continuo: usa le <b>bende</b> (si fanno con 2 stoffa, Crea, Sopravvivenza) o un kit medico.</li>
    <li>La salute torna da sola se non hai fame, sete né freddo, e più in fretta dormendo.</li>
    <li>Antidolorifici, antibiotici e kit medici si trovano nei bagni, nelle farmacie e negli ambulatori.</li></ul>` },
  { id: 'radiazioni', steps: [['Trova lo ioduro di potassio (farmacie, bagni)', g => g.inv.ioduro], ['Procurati una maschera, anche improvvisata', g => g.inv.maschera || g.inv.maschera_impro]],
    t: 'Radiazioni', when: g => g.dose > 80,
    b: `<ul><li>La <b>dose assorbita</b> si accumula: oltre 500 mSv nausea, oltre 1500 la malattia da radiazioni, a 6000 si muore.</li>
    <li>Al chiuso sei protetto, meglio negli edifici in muratura. Le prime giornate sono le peggiori, poi cala.</li>
    <li>Evita le <b>pozzanghere</b> e l'acqua di superficie dopo la pioggia radioattiva.</li>
    <li><b>Ioduro di potassio</b>: per 12 ore dimezza la dose. Il <b>Blu di Prussia</b> ne toglie una parte. La <b>maschera</b> e la tuta proteggono.</li>
    <li>Col <b>contatore Geiger</b> vedi quanto è forte la radiazione dove sei.</li></ul>` },
  { id: 'peso', t: 'Peso e zaino', when: g => g.heavy,
    b: `<ul><li>Ogni oggetto pesa e occupa spazio. Oltre il peso <b>comodo</b> rallenti e ti stanchi; oltre il <b>pesante</b> regge solo per poco.</li>
    <li>Senza <b>zaino</b> porti circa la metà.</li>
    <li>Puoi <b>posare lo zaino</b> per un momento (inventario, <b>I</b>, «Posa lo zaino») e rimetterlo in spalla quando gli sei accanto, lasciare la roba in una <b>cassa</b>, nel bagagliaio di un'auto o nelle borse del cavallo. Un secondo cavallo, legato dietro al primo, porta ancora di più.</li>
    <li>Per <b>trovare altri cavalli</b> ascolta: se vicino a una cascina, un fienile o un maneggio senti <b>nitrire</b>, là dentro ce n'è uno vivo. Una freccia sul bordo dello schermo ti dice per un momento da che parte e a che distanza. La stalla si riconosce dall'<b>assito rosso con le croci bianche</b>, dall'insegna e dalla piccola <b>testa di cavallo sul tetto</b>; i cavalli vivi si affacciano ai box. Non aspettare troppi giorni: chiusi senz'acqua muoiono. Dal secondo giorno qualcuno gira libero nei campi.</li>
    <li>Nell'<b>inventario</b> (<b>I</b>) vedi cosa hai addosso, nello zaino e sui due cavalli: trascini la roba da una colonna all'altra, o la posi a terra. Se non trovi una cosa, scrivi il nome in <b>Cerca un oggetto</b>. I cavalli entro una trentina di metri li raggiungi anche da dentro casa. Con casse, bagagliai e roba a terra scambi aprendoli (<b>E</b>).</li>
    <li>Conta <b>solo il peso</b>, non l'ingombro: con lo zaino porti comodo 26 kg e al massimo 60, senza zaino 13 e 36.</li>
    <li>Su un prato puoi lasciare i cavalli <b>al pascolo</b> (clic destro sul cavallo, o fra le azioni a destra): restano nei paraggi, brucano e, se c'è acqua vicino (un fosso, un abbeveratoio, un tuo <b>raccoglitore di pioggia</b>), vanno a bere da soli. Il cane addestrato almeno al livello 1 può restare <b>di guardia</b>: gira attorno al posto, abbaia a chi arriva e lo affronta. Lasciagli da mangiare. Col <b>punto</b> (fischio) tornano da te.</li>
    <li>Drone, cibo, acqua e medicine si <b>usano da dove sono</b>: sul cavallo accanto a te, in una cassa, nel bagagliaio o a terra. Se una cosa pesa troppo, il gioco ti propone cosa lasciare al suo posto.</li></ul>` },
  { id: 'crea', steps: [['Fai un giaciglio (6 rami, 4 stoffa)', g => g.ev.b_giaciglio], ['Piazza una trappola per la selvaggina (un laccio: 1 ramo e 1 corda)', g => g.ev.trap || g.ev.b_trappola], ['Costruisci un raccoglitore d\'acqua piovana', g => g.ev.b_raccoglitore]],
    t: 'Costruire e fabbricare', when: g => g.day >= 2,
    b: `<ul><li>Con <b>C</b> apri Crea: le schede raccolgono strutture (fuoco, giaciglio, cassa, raccoglitore d'acqua...), trappole, materiali, sopravvivenza, cibo e acqua, attrezzi e armi.</li>
    <li>Non serve spostare i materiali: contano anche lo <b>zaino posato</b> e i <b>cavalli</b> nei paraggi (30 m, se nessuno ti dà addosso), e quello che hai a portata di mano: casse, bagagliai, barche, roba a terra. Vale anche per gli attrezzi.</li>
    <li>Le ricette mostrano cosa ti manca. Alcune vanno fatte vicino al fuoco o al banco da lavoro.</li>
    <li>Fare le cose allena le <b>abilità</b> (<b>K</b>): con la pratica lavori più in fretta e meglio. Anche il drone: più lo fai volare, più lontano vede.</li></ul>` },
  { id: 'trappole', steps: [['Piazza un laccio o una pietra a caduta in un prato o in un bosco', g => g.ev.trap || g.ev.b_trappola], ['Ritira la prima preda', g => g.ev.catch], ['Metti un filo con i barattoli davanti alla porta del tuo rifugio', g => g.ev.b_filo_barattoli]],
    t: 'Trappole', when: g => g.day >= 2 && g.inv.corda && g.food < 60,
    b: `<ul><li>Sono in Crea (<b>C</b>), scheda <b>Trappole</b>. La corda si fa anche con 4 rami (Materiali, Corda di corteccia).</li>
    <li><b>Selvaggina:</b> lacci, pietre, cassette e gabbie vanno all'aperto, meglio in boschi e prati, lontano dalle case. Lavorano da sole mentre fai altro. Con un'<b>esca</b> rendono di più; troppe trappole vicine si rubano le prede. Ritira la preda entro mezza giornata.</li>
    <li><b>Animali grossi e uomini:</b> cappi, rami a frusta, fosse, tagliole, reti e chiodi scattano quando qualcuno ci passa sopra. Chi ti insegue corre dritto verso di te: metti la trappola in mezzo, ad almeno sei o sette passi da te. Di notte e di corsa le vedono molto meno.</li>
    <li><b>Chi è in trappola</b> non può inseguirti né schivare. Clic destro: puoi intimargli la resa, liberarlo o attaccarlo.</li>
    <li><b>Davanti alla porta</b> (entro 4 metri) fermano chi prova a entrare mentre dormi; dentro casa, chi ha già sfondato.</li>
    <li>Le armi e gli esplosivi <b>a filo</b> sono i più letali, ma scattano per chiunque, anche per chi non ti ha fatto niente. E se ci <b>corri</b> sopra, anche per te.</li></ul>` },
  { id: 'pesca', steps: [['Procurati una canna: trovala, o falla con un ramo, una lenza e un amo (Crea, Attrezzi)', g => g.inv.canna_pesca || g.inv.canna_impro || g.ev.pescato], ['Procurati un\'esca: vermi, pane, polenta, un pezzo di carne', g => g.inv.vermi || g.inv.cucchiaino || g.inv.pane || g.inv.polenta || g.inv.carne || g.ev.pescato], ['Vai sull\'acqua e pesca (Maiusc+E)', g => g.ev.pescato], ['Cuoci il pesce sul fuoco', g => g.ev.c_pesce_cotto || g.ev.c_zuppa_pesce]],
    t: 'Pescare', when: g => g.inv.canna_pesca || g.inv.canna_impro || g.nearBoat && g.day >= 2,
    b: `<ul><li>Si pesca <b>da riva, dai moli, dalle barche e dai barconi</b>: <b>Maiusc+E</b> vicino all'acqua, o «Pesca» fra le azioni a destra.</li>
    <li><b>Canna:</b> col mulinello lanci lontano e tieni i pesci grossi. In mancanza, <b>ramo + lenza + amo</b> e un coltello. Lenza: da una corda o dal paracord. Ami: dai chiodi.</li>
    <li><b>Esche:</b> i <b>vermi</b> piacono a quasi tutti e si trovano scavando. Pane e polenta per carpe e cavedani; cucchiaino e pezzi di pesce per lucci e trote; carne, di notte, per anguille, bottatrici e siluri. In montagna solo vermi, cucchiaino o pesce.</li>
    <li><b>Profondità:</b> a galla, a mezz'acqua o sul fondo (tasti <b>1, 2, 3</b>). Cavedani e scardole stanno in alto; persici, trote e lucci in mezzo; carpe, barbi, bottatrici e siluri sul fondo. Col gelo scendono quasi tutti. Sul fondo però l'amo può impigliarsi.</li>
    <li><b>Ferrare:</b> se il galleggiante trema o affonda a metà, il pesce assaggia: aspetta. Premi <b>Spazio</b> o clicca quando <b>affonda del tutto</b>, <b>si corica</b> (carpe, tinche, lavarelli) o <b>fila via di lato</b> (cavedani, trote). Troppo presto o troppo tardi, l'amo tiene peggio. Se poi è tutto fermo, forse l'esca non c'è più: <b>R</b> per controllare.</li>
    <li><b>Cucchiaino</b> (solo col mulinello)<b>:</b> tieni premuto per caricare il lancio e lascia. Più lo lasci affondare, più pesca in basso; sul fondo però si impiglia. Poi recupera tenendo premuto. Quando un'<b>ombra</b> lo segue conta il ritmo: le <b>trote</b> vogliono un recupero costante, i <b>lucci</b> attaccano quando ti fermi un attimo, i <b>persici</b> amano fermate e ripartenze veloci. Una fermata lunga li annoia, e vicino a te scappano. Alla botta ferra: lascia e ripremi subito.</li>
    <li><b>Recuperare:</b> tieni premuto per tirare. Quando il pesce scappa <b>molla</b>, e <b>piega la canna dalla parte opposta</b> (WASD): si stanca prima e non porta la lenza contro sassi o scafo. Se salta, molla subito. Vicino a te riparte sempre.</li>
    <li><b>Dal barcone</b> ti metti al parapetto, a dritta o a sinistra: lo scegli nel pannello, o con un clic destro sull'acqua. Il pesce va tirato su lungo la fiancata: senza <b>guadino</b> quelli grossi spesso cadono.</li>
    <li>Rende di più <b>all'alba e al tramonto</b> e lontano dalla riva. Dopo qualche cattura il posto si svuota: spostati.</li>
    <li>Se non hai voglia di stare a guardare, lascia passare le ore: prendi qualcosa lo stesso, ma meno.</li>
    <li>Il pesce porta un po' di <b>radiazioni</b>: va sempre cotto. In tanti, conviene affumicarlo.</li></ul>` },
  { id: 'meteo', t: 'Il tempo', when: g => g.precip,
    b: `<ul><li>In alto vedi temperatura e tempo. Qualche ora prima di un cambio il gioco te lo dice; la <b>radio</b> (R) dà il bollettino, ma solo per le prime due settimane.</li>
    <li>Pioggia e neve ti bagnano: cerca un riparo o indossa un poncho. Nella neve alta si cammina piano (meglio con le ciaspole).</li>
    <li>Col gelo, dove è piovuto le strade ghiacciano: non correre.</li></ul>` },
  { id: 'veicoli', t: 'Veicoli', when: g => g.nearVeh,
    b: `<ul><li>Vicino alle esplosioni le auto moderne sono morte: partono solo i <b>mezzi vecchi</b> (cerca nelle cascine).</li>
    <li>Clic destro sul mezzo: vedi cosa manca (chiavi, batteria, carburante...). Se un mezzo moderno è parcheggiato accanto a un edificio, le chiavi sono lì dentro, nei cassetti. I mezzi vecchi, senza centralina, partono anche senza: scegli <b>Collega i cavi</b>.</li>
    <li>Frecce o WASD per guidare, o clic sul punto d'arrivo. <b>E</b> per scendere. Il motore si sente da lontano.</li>
    <li>Vicino a maneggi e fattorie c'è ogni tanto un <b>rimorchio per cavalli</b>. Clic destro sul rimorchio: lo agganci a un fuoristrada, un trattore o un furgone lì accanto, poi ci fai salire fino a <b>due cavalli</b>. Tieni del fieno nel gavone: mangiano da soli.</li></ul>` },
  { id: 'corrente', steps: [['Piazza un generatore, un pannello solare o una batteria', g => g.ev.b_generatore_p || g.ev.b_generatore || g.ev.b_pannello_p || g.ev.b_solare || g.ev.b_accumulo || g.ev.b_accu_auto], ['Alimenta qualcosa: le luci di casa, una stufetta, una piastra', g => g.ev.power]],
    t: 'Corrente elettrica', when: g => g.power,
    b: `<ul><li>Il <b>generatore</b> beve benzina e dà tanta corrente: regge stufetta e piastra. Tienilo <b>sempre all'aperto</b>, i gas di scarico al chiuso uccidono. Si sente da lontano e attira gente.</li>
    <li>I <b>pannelli solari portatili</b> sono rarissimi: silenziosi, non consumano niente, ma d'inverno rendono poche ore e con le nuvole quasi nulla. Puliscili da cenere e neve.</li>
    <li>La <b>batteria da accumulo</b> si carica di giorno e ti dà corrente di notte. In mancanza, va bene anche una batteria d'auto.</li>
    <li>Metti generatore e pannelli fuori, entro 15 metri dalla porta: il cavo passa sotto e tutto quello che c'è dentro è collegato. Clic destro su un apparecchio per vedere l'impianto.</li>
    <li>Cosa alimentare: il quadro della luce di un edificio, lampade, stufetta, piastra per cucinare, pompa dell'acqua, baracchino CB, allarme alla porta; e puoi ricaricare drone, battery bank, pile e batterie delle auto.</li>
    <li>Vicino a un <b>distributore</b>, con la corrente la pompa di benzina torna a funzionare.</li>
    <li>Le finestre illuminate di notte si vedono: più luce, più visite.</li></ul>` },
  { id: 'barche', t: 'Barche', when: g => g.nearBoat,
    b: `<ul><li>Sulle rive di <b>fiumi e laghi</b> puoi trovare kayak, canoe, barche a remi, pedalò, gommoni, lance a motore e, sui laghi, barche a vela. Vicino alle case ce ne sono di più.</li>
    <li><b>Clic destro</b> sulla barca (o <b>E</b> da vicino): vedi com'è lo scafo e cosa manca. Alcune sono incatenate: serve un piede di porco, un'ascia o una sega.</li>
    <li>Senza <b>remi o pagaia</b> vai pianissimo: si trovano nei negozi di sport o si fanno con le assi.</li>
    <li>In acqua clicca dove vuoi andare. <b>Clicca sulla riva</b> per arrivarci e scendere, oppure premi <b>E</b> quando sei vicino a terra.</li>
    <li>Uno scafo crepato fa acqua: <b>svuotala</b>, o riparala prima con nastro e plastica. Se si riempie affonda.</li>
    <li>I <b>fuoribordo</b> vecchi partono anche vicino alle esplosioni: servono benzina e pazienza. Si sentono da lontano.</li>
    <li>Sotto un telo, in una sola darsena del lago di Como (e un'altra a Sarnico, sul lago d'Iseo), c'è un <b>Riva Aquarama</b>: motoscafo di mogano, 80 km/h. <b>W</b> dà gas, <b>S</b> frena, <b>A e D</b> girano il timone. Beve molta benzina, e contro la riva ti fai male.</li>
    <li>Una barca può <b>trainarne una più piccola</b>: fermati accanto e scegli <b>Traina</b> da «Qui e ora», o <b>Lega a poppa</b> dal pannello. Vai più piano e consumi di più, ma ti segue dappertutto, col suo carico. Dal pannello la sleghi o ci passi sopra.</li>
    <li>Anche un <b>idrovolante</b> si rimorchia: da una barca a remi in su, a vela, col motoscafo o col barcone. Se resti senza benzina in mezzo al lago, portaci accanto una barca. Col <b>tubo</b> puoi anche travasargli la benzina della barca che lo traina. Kayak, canoa, pedalò e zattera sono troppo leggeri.</li>
    <li>Dall'idrovolante fermo sull'acqua <b>passi su una barca</b> lì accanto, barcone compreso: <b>E</b>, <b>clic destro</b> sulla barca, o «Qui e ora». Per tornare in cabina fai lo stesso.</li>
    <li>Al lago ci sono i <b>moli</b>, segnati sulla mappa: ci cammini anche coi cavalli e ci attracchi da ogni lato. Un <b>kayak con la pagaia</b> è tirato in secco sul lungolago e un altro sulla riva di fronte.</li>
    <li>In kayak gli animali non salgono: dal pannello della barca scegli <b>Lascia qui… e sali</b>. Restano legati con la corda lunga, segnati sulla mappa e fra gli obiettivi (<b>L</b>). Lasciali vicino all'acqua, così bevono, e metti a terra <b>fieno o carne</b> per i giorni che stai via.</li>
    <li><b>A vela</b>: sulle barche a vela <b>V</b> issa la vela. Clicca sull'acqua e la barca ci va da sola, a zig zag se la meta è controvento. A mano: <b>A</b> e <b>D</b> per il timone, <b>W</b> e <b>S</b> per tirare e mollare la scotta (o col mouse: <b>trascina il pallino bianco</b> sulla barra in alto), <b>X</b> perché si regoli da sé.</li>
    <li>Dritto contro il vento non si va (lo spicchio rosso dell'indicatore). Di <b>bolina</b> risali piano, col vento di <b>traverso</b> corri di più, col vento <b>in poppa</b> vai con la vela tutta aperta.</li>
    <li>Col bel tempo sul lago di Como comandano due venti. Il <b>Tivano</b> scende da nord: si leva circa tre ore dopo il tramonto e cade verso le <b>10:30</b>. La <b>Breva</b> sale da sud da mezzogiorno circa <b>al tramonto</b>: è più forte sul ramo di Lecco e da marzo a settembre, d'inverno è fiacca. Fra l'uno e l'altra il lago si ferma. Quindi verso nord si va al pomeriggio, verso sud di notte e al mattino. Se il Tivano manca, il tempo sta per guastarsi.</li>
    <li>Se la barca <b>sbanda</b> troppo, molla la scotta o prendi i <b>terzaroli</b> (dal pannello): la deriva può rovesciarsi. L'abilità <b>Vela</b> (<b>K</b>) cresce navigando, il doppio se tieni tu il timone o la scotta. Prima di un <b>ponte</b> ammaina la vela.</li>
    <li>Niente barche? Con 6 ciocchi, 4 corde e un'ascia costruisci una <b>zattera</b>.</li></ul>` },
  { id: 'volo', t: 'Volare', when: g => g.nearAereo,
    b: `<ul><li>Gli <b>idrovolanti</b> stanno negli hangar sui laghi, con lo scivolo che scende in acqua, e in pochissimi porti. I <b>deltaplani a motore</b> solo nei <b>campi volo</b>: una pista d'erba, una rimessa, una manica a vento.</li>
    <li>Poco <b>a nord del centro grande</b>, in cima al lago, c'è un <b>campo volo con la pista asfaltata</b> e gli aerei abbandonati: un <b>Cessna bimotore</b> (5 passeggeri), un <b>Piper</b> che si posa ovunque, un <b>biplano</b> col motore da riparare, un <b>aliante</b>, un <b>aereo da trasporto</b> e uno <b>Spitfire</b>. C'è anche un <b>deltaplano a motore</b>, e un <b>Catalina</b>. «Qui e ora» ha l'elenco, con le distanze. La cisterna dà la benzina, dal pannello dell'aereo.</li>
    <li>L'<b>aereo da trasporto</b> porta <b>dieci persone</b>, <b>quattro cavalli</b> e il cane, il lupo o l'orso. I cavalli che hai con te salgono quando sali tu. Il <b>Catalina</b> porta otto persone, tre cavalli, il cane e le merci, e scende <b>sull'acqua, sulla pista e sui prati</b>. Per le merci apri «Carico» dal pannello. Alle persone il posto si offre parlandoci, se si fidano di te e l'aereo è vicino: poi le fai scendere dal suo pannello.</li>
    <li>Lo <b>Spitfire</b> è armato: in volo tieni premuto <b>Spazio</b> per le mitragliatrici, <b>B</b> sgancia una bomba nel cerchio giallo. Gli armati a terra hanno un cerchio rosso, e se possono rispondono al fuoco. Si ricarica dal carrello del campo.</li>
    <li>L'<b>aliante</b> non ha motore: <b>V</b> accanto al verricello del campo e ti tira su. Poi plana: per salire gira dove <b>girano le poiane</b>, o costeggia i versanti presi dal vento. Se atterri lontano resta lì, ma sul campo lo puoi spingere a mano.</li>
    <li>Prima bisogna <b>saper volare</b>: nel cassetto dell'hangar o della rimessa c'è un <b>manuale di volo</b>, oppure te lo insegna un pilota. Lì dentro c'è anche la <b>benzina</b>.</li>
    <li><b>V</b> decolla: cerca da sé la direzione sgombra. Oppure punta la prua dove è libero e tieni premuto <b>W</b>. Con troppo vento, nebbia o pioggia forte non ci si alza.</li>
    <li>In volo la cosa più facile è un <b>clic</b> dove vuoi andare. Oppure <b>A e D</b> girano, <b>W e S</b> vanno più veloce o più piano. La quota la tiene l'aereo, che gira al largo delle montagne più alte di lui. La <b>rotellina</b> allarga la vista.</li>
    <li>Per <b>ammarare o atterrare</b> premi <b>E</b>, o fai <b>clic destro</b> nel punto che vuoi: acqua larga o un prato in piano per l'idrovolante, un prato lungo per il deltaplano. Anche dal prato si riparte con <b>V</b>. Poi non toccare niente: sceglie il tratto (in verde), si allinea e si posa. <b>E</b> di nuovo per rinunciare. Rallentare con S non fa scendere.</li>
    <li><b>M</b> apre la carta di volo: fai clic per segnare le <b>tappe della rotta</b>, poi <b>Decolla e parti</b>. L'aereo le segue da solo e all'ultima scende. <b>X</b> fa passare il tempo più in fretta. Se tocchi i comandi la rotta va in pausa, <b>C</b> la riprende.</li>
    <li>Con un obiettivo lontano scegli <b>Vola fino a</b> da «Qui e ora»: il viaggio passa in un attimo e ti ritrovi lì vicino, ancora in volo.</li>
    <li>Tieni d'occhio la benzina. Se finisce <b>plani</b>: premi subito <b>E</b>. Se sotto non c'è un posto adatto ti schianti.</li>
    <li>Sale solo il cane: gli altri animali restano legati dove decolli.</li></ul>` },
  { id: 'albero', steps: [['Trova un martello, 6 assi e 12 chiodi', g => g.ev.b_casetta || g.inv.martello && g.inv.asse >= 6 && g.inv.chiodi >= 12], ['Costruisci la piattaforma su un grande albero', g => g.ev.b_casetta]],
    t: 'Rifugio sull\'albero', when: g => g.inv.martello && g.inv.asse,
    b: `<ul><li>Serve un <b>grande albero</b>: ha la chioma larga il doppio delle altre. Non sono molti, cercali nei boschi e lungo i campi. <b>Clic destro</b> sull'albero per il pannello.</li>
    <li>La base chiede <b>6 assi, 12 chiodi e un martello</b>. Le assi pesano: lasciale <b>a terra vicino al tronco</b> un po' per volta, valgono lo stesso.</li>
    <li>Lassù non ti raggiunge <b>nessuno</b>. Chi ti insegue resta un po' sotto l'albero, poi se ne va. Tu invece puoi tirare dall'alto (<b>Spazio</b>).</li>
    <li>Dallo stesso pannello la <b>amplii</b> due volte e aggiungi parapetto, tetto, pareti, letto, baule, stufetta e gronda per l'acqua.</li>
    <li>Senza tetto piove, e la ricaduta passa quasi tutta: nei <b>primi giorni</b> resta al chiuso in un edificio.</li>
    <li><b>E</b> per scendere.</li></ul>` },
  { id: 'barconi', t: 'I barconi sul lago', when: g => g.nearBarge,
    b: `<ul><li>Al largo del <b>lungolago</b> ci sono tre barconi enormi, incatenati alle boe. Non c'è passerella: ci si arriva <b>a nuoto, in kayak o con un'altra barca</b>. A nuoto il freddo è feroce: vai leggero e dritto.</li>
    <li>Cane e cavalli salgono con te dalla piattaforma di poppa. La barca con cui arrivi resta <b>legata a poppa</b>.</li>
    <li>Puoi <b>trainare fino a quattro barche</b>, in fila: kayak, barche a remi, barche a vela, gommoni, lance a motore, e anche un <b>idrovolante</b>. Accanto al barcone, «Qui e ora» ti propone <b>Lega al barcone e sali</b>. Portale una alla volta e sali a bordo, oppure avvicina il barcone e scegli <b>Lega a poppa</b> dal suo pannello. Da lì le sleghi o ci passi sopra. Con le barche al traino vai un po' più piano e consumi di più.</li>
    <li>Con un <b>tubo</b> puoi <b>travasare la benzina</b> fra gommoni e lance legati insieme, dal pannello del barcone o da quello della barca. Il barcone va a gasolio: quello si prende solo dai mezzi diesel, dai porti e dagli altri barconi.</li>
    <li><b>Kayak, canoa e barca a remi</b> si issano a bordo: scegli <b>Issa a bordo</b> dal pannello del barcone. C'è posto per una barca a remi da un lato e per un kayak o una canoa dall'altro. Viaggiano con te, anche in rotta lunga, e le ricali in acqua quando vuoi.</li>
    <li><b>E</b> per scendere <b>sotto coperta</b>: letti veri, doccia calda, cucina, caffè, film, stalla. Il <b>quadro di bordo</b> comanda luci, stufa, potabilizzatore, motore.</li>
    <li><b>Ormeggialo</b> dove vuoi: a un molo o a riva, con la passerella, o all'ancora in mezzo al lago. Senza ormeggio il vento lo sposta.</li>
    <li>Le <b>batterie</b> si caricano coi pannelli sul tetto e col motore: puoi montare altri pannelli e altre batterie. Pulisci i vetri da cenere e neve.</li>
    <li><b>Acqua</b> dal lago: col potabilizzatore, o a mano. <b>Gasolio</b> con un tubo, da ormeggiato: dalla cisterna dei porti, da un mezzo diesel vicino o da un altro barcone.</li>
    <li>Per muoverti: libera l'ormeggio, avvia il diesel, clicca sull'acqua. Fa 5 km/h, ma con <b>Rotta lunga</b> arriva da solo a ogni porto del lago, mentre riposi.</li></ul>` },
  { id: 'isola', t: 'La casa sull\'isola', when: g => g.nearIsola,
    b: `<ul><li>L'<b>isola</b> è in mezzo al fiume, appena sotto il lago. Non c'è ponte: ci si arriva <b>in kayak, in barca o a nuoto</b>. Approdi in qualunque punto della riva.</li>
    <li>La casa è una rovina. Sull'isola, fra le azioni a destra, <b>Isola: lavori</b> dice cosa puoi fare e cosa serve. Si comincia sgomberando le macerie, poi il tetto.</li>
    <li>Non devi portare tutto addosso: valgono i materiali e gli attrezzi <b>a terra, nelle casse e nei mobili dell'isola</b>, e quelli sulla <b>barca accostata</b>. Il <b>magazzino</b>, la torretta sulla punta sud, ha tutti gli attrezzi che servono, due <b>banchi da lavoro</b> e i primi materiali.</li>
    <li>Un lavoro alla volta arrivano camino, camere, cucina, acqua corrente, bagno con doccia, corrente, lavatrice, magazzino, officina, salotto e grammofono.</li>
    <li>Fuori: <b>orto e serra</b>, l'<b>aiuola delle erbe</b> medicinali, il <b>frutteto</b> di meli, il <b>pascolo</b> recintato con due capre da mungere, il <b>pollaio</b> con le uova, la <b>tettoia dei cavalli</b> con fieno e acqua, il <b>pontile</b> per il kayak e per un barcone.</li>
    <li>Con gli <b>infissi</b> a posto un fuoco scalda tutta la casa. Con il fuoco o la corrente la doccia è calda. Quando nevica, pulisci i <b>pannelli solari</b>.</li>
    <li>Qui non arrivano animali né gente di passaggio. Dei predoni con una barca possono ancora provarci, ma di rado: le <b>difese sulla riva</b> li scoraggiano quasi del tutto.</li></ul>` },
  { id: 'castello', t: 'Il castello sull\'isola', when: g => g.nearIsola,
    b: `<ul><li>Sull'isola, dietro la casa, c'è un <b>castello</b> in rovina: tetti sfondati, torri mozze, stanze piene di calcinacci. Più di venti stanze attorno a una corte, e i <b>sotterranei</b>: la scala è in cantina.</li>
    <li>Si rimette in piedi un lavoro alla volta: sull'isola, fra le azioni a destra, <b>Castello: lavori</b>. Prima le macerie, poi le mura, i tetti, gli infissi, le torri. Valgono i materiali e gli attrezzi sparsi sull'isola, <b>magazzino</b> compreso.</li>
    <li>Ogni lavoro fa tornare a funzionare qualcosa: il <b>pozzo</b> (acqua pulita), i <b>camini</b> e i <b>bracieri</b>, le <b>camere</b>, la <b>vasca</b>, la <b>biblioteca</b> e l'<b>organo</b>, l'<b>alambicco</b> per l'elisir, il <b>trono</b>, le <b>scale delle torri</b> per conoscere i dintorni.</li>
    <li>Il <b>terrazzo</b> è al primo piano: la scala è nelle gallerie, ai lati della sala del trono. Una volta riparato, da lassù la vista si allarga e chi si avvicina, uomini e bestie, è segnato al bordo dello schermo con la distanza. Da terra non ti raggiunge nessuno.</li>
    <li>In fondo ai sotterranei un <b>portale</b> chiede <b>tre sigilli</b>, nascosti nel castello. Le statue dicono dove, e per arrivarci bisogna prima riparare qualcosa. Dietro c'è la stanza del tesoro.</li>
    <li>Il <b>molo di pietra</b> è sulla riva ovest, sopra il castello, dove l'acqua è larga: ci accosti il barcone, lo ormeggi e scendi a piedi.</li></ul>` },
  { id: 'falconeria', steps: [['Apri la Falconeria (Maiusc+K) e lascia un\'esca per un corvo', g => g.ev.uccello], ['Insegnagli «Vola in alto e segnala»: due lezioni', g => g.ev.volo], ['Mandalo in volo e leggi cosa ha visto', g => g.ev.volo]],
    t: 'Corvi, falchi e aquile', when: g => g.animali >= 3 && (g.inv.pane || g.inv.carne || g.inv.cracker),
    b: `<p>Un uccello che si fida di te vede quello che tu non puoi vedere. Si comincia da un <b>corvo</b> o da una <b>cornacchia</b>.</p>
    <ul><li><b>Quando:</b> dopo aver portato l'abilità <b>Animali al livello 3</b>. Cresce nutrendo e mungendo gli animali, raccogliendo le uova e addestrando il tuo compagno.</li>
    <li><b>Trovarlo:</b> di giorno, nei campi e in paese. Avvicinati piano, in furtivo (<b>Z</b>), e clicca col destro quando è a terra. Oppure <b>Maiusc+K</b> e lascia un'esca in uno spazio aperto.</li>
    <li><b>Farselo amico:</b> tre pasti, uno ogni quaranta minuti almeno. Mangia di tutto: carne, pane, cracker, castagne. Se ne ricorda, anche se vola via.</li>
    <li><b>Volare in alto:</b> il primo compito, due lezioni. Sale, gira sempre più largo e ti <b>segnala tutto quello che vede</b>: persone, pericoli, animali, luoghi. Trovi tutto sulla carta e nel suo rapporto.</li>
    <li><b>Gli altri compiti</b> arrivano con l'abilità Falconeria: fare la guardia mentre cammini, cercare e portarti oggetti, cacciare, distrarre chi ti insegue.</li>
    <li><b>Frecce e dardi:</b> quando un corvo sa già «Cerca e porta» puoi insegnargli a riprendere quelli che hai tirato: due lezioni, poi lo fa da solo, entro 60 m, uno alla volta. Aspetta che i pericoli siano lontani.</li>
    <li><b>I rapaci:</b> gheppio, poiana, allocco (vola di notte), falco pescatore (vicino all'acqua), falco pellegrino e, in montagna, l'aquila reale. Servono <b>carne o pesce crudi</b> e dei <b>guanti</b>, oppure un <b>guanto da falconiere</b>: con Falconeria al livello 1 lo fai da Crea (<b>C</b>) con tre pezzi di cuoio e una corda, e i rapaci si spaventano la metà. Vedono più lontano, e cacciano.</li>
    <li><b>Ognuno ha un'abilità solo sua</b>, da insegnargli. <b>Pesca:</b> il falco pescatore si tuffa e ti porta un pesce. <b>Caccia:</b> il gheppio tiene ferma la preda, la poiana fa uscire la selvaggina allo scoperto, l'allocco di notte sente chi c'è anche dietro i muri. <b>Vista:</b> col falco pellegrino vedi con i suoi occhi mentre vola dove guardi, l'aquila sale a mille metri e perlustra un cerchio di 5 km.</li>
    <li>Si stancano e hanno fame. Un corvo si arrangia; un rapace a digiuno per un giorno se ne va. Col <b>punto</b> (fischio) li richiami.</li>
    <li><b>Dove sta:</b> un corvo va e viene dalla tua spalla, si posa su alberi e tetti e, al chiuso, sui mobili. Non si perde: ti segue da solo. In <b>furtivo</b> ti resta addosso.</li></ul>` },
  { id: 'rifugi', steps: [['Trova la guida ai rifugi (cassetti, uffici postali, negozi di sport, auto)', g => g.inv.guida_rifugi || g.ev.rifugi], ['Aprila e segna un rifugio come obiettivo', g => g.ev.rifGoal], ['Raggiungi un rifugio o un bivacco', g => g.ev.rifugio]],
    t: 'Rifugi di montagna', when: g => g.inv.guida_rifugi,
    b: `<p>Fra queste montagne ci sono più di 500 rifugi e bivacchi veri, e nel gioco sono al loro posto. Lontani dai posti di blocco e dai predoni, e spesso anche dalla ricaduta: il posto giusto dove passare l'inverno.</p>
    <ul><li>La <b>guida ai rifugi</b> è fra le tue cose, in un cassetto o in un armadio di casa. Se l'hai persa: cassetti e scrivanie, uffici postali, negozi di sport, cruscotti delle auto.</li>
    <li>Aprila con il pulsante <b>Consulta guida dei rifugi</b> in basso, che compare quando ce l'hai con te, dallo zaino (<b>I</b>), dagli obiettivi (<b>L</b>) o dalla mappa (<b>M</b>). Li mette in ordine da dove sei <b>adesso</b>: ore di cammino, salita, neve, laghi in mezzo e ricaduta.</li>
    <li><b>Bivacchi</b> (arancioni): piccoli, di solito sempre aperti. <b>Rifugi</b> (rossi): stufa, cuccette e dispensa, ma possono essere chiusi a chiave.</li>
    <li>Sopra i 1100 m c'è neve: ciaspole, ramponi, vestiti pesanti e cibo per il viaggio.</li></ul>` },
];
export const guideById = id => GUIDE.find(c => c.id === id);
