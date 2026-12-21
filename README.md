# The Last Winter

Gioco di sopravvivenza ed esplorazione con visuale dall'alto, ambientato nel Nord Italia dopo una guerra nucleare (storia di fantasia). Si parte a Casatenovo (LC), il 19 dicembre 2026, giorno dell'attacco: l'auto muore sulla provinciale e hai mezz'ora per arrivare a casa prima della ricaduta.

Tutto gira in un container Docker.

## Avvio

```bash
docker compose up --build
```

Poi apri <http://localhost:8080>.

Al primo avvio il container scarica la **mappa reale** (ESA WorldCover 2021, copertura del suolo da satellite a 10 m) leggendo solo i pezzi che servono, e la salva nel volume `mapcache`. Dagli avvii successivi usa la cache. Il browser a sua volta tiene una copia in IndexedDB. Se al primo avvio non c'è rete, usa la mappa di riserva inclusa nell'immagine (`web/fallback/`).

Per rigenerare la cache: `docker compose run --rm game python /app/server/build_map.py /cache --force`.

**Mappa di dettaglio reale ovunque.** Case con la loro sagoma vera, strade, carrarecce, sentieri, fiumi, rogge, laghi e uso del suolo vengono da Overture Maps (dati OpenStreetMap). I dintorni di casa sono già nel gioco; il resto il server lo scarica a pezzi da 2 × 2 km mentre ti sposti, sempre in anticipo di 2–3 km intorno a te, e li tiene nel volume `mapcache` (`osm/`). La prima volta serve un minuto per leggere l'indice dei dati; poi un pezzo nuovo arriva in 15–25 secondi, uno già visto subito. Se il pezzo sotto i tuoi piedi non è ancora arrivato (dopo un viaggio veloce, per esempio) il gioco si ferma con l'avviso "Carico la mappa reale di questa zona…". Senza rete, dopo un paio di minuti si rinuncia e lì il terreno resta generato dalla copertura satellitare.

## Le tre viste

1. **Schermata di gioco** (si parte da qui): il personaggio visto dall'alto, caselle da 1 m. Il mondo è generato dalla mappa reale: dove il satellite vede case ci sono strade, case, negozi e capannoni; dove vede boschi ci sono alberi; campi, prati, fiumi e laghi nello stesso modo. Gli esagoni da 1 km sono tracciati sul terreno.
2. **Carta della zona** (M, se hai la carta topografica di casa o una carta dei sentieri): fino a 8 km intorno a te con le strade vere (provinciali, comunali, carrarecce), i sentieri, i fossi, le case, i luoghi notevoli e le curve di livello dalla quota reale. Con la bussola vedi anche dove guardi e i gradi verso l'obiettivo; senza, solo più o meno dove sei. Un clic sulla carta segna un obiettivo. Solo con la **bussola da orienteering**: leggi la quota di qualunque punto passandoci sopra (e quanto sta sopra o sotto di te), e puoi tracciare una rotta a tappe (fino a 12: «vai qua, poi qua, poi lì»). Per ogni tappa la carta dà la rotta in gradi, la distanza, il dislivello in salita e in discesa, la quota d'arrivo, il terreno che attraversi e il tempo stimato, calcolato sulla pendenza vera, sul terreno (bosco, roccia, neve e palude ti rallentano), sul carico e su se vai a cavallo; in fondo i totali. La freccia ti porta da una tappa alla successiva.
3. **Mappa secondaria** (M, o dalla carta della zona): l'esagono da 20 km in cui ti trovi, suddiviso in esagoni da 1 km con terreno, paesi, danni, radiazioni stimate e luoghi notevoli calcolati dalla mappa.
4. **Mappa principale**: il Nord Italia diviso in esagoni trasparenti da 20 km sopra la mappa satellitare, con le città colpite. Si viaggia verso gli esagoni confinanti.

## Comandi

| Tasto | Azione |
|---|---|
| Clic sinistro | Vai in quel punto: il percorso aggira muri e ostacoli e apre le porte (doppio clic o Maiusc: corri) |
| Z / X / V | Furtivo / nasconditi / monta o smonta da cavallo |
| L | Obiettivi: scegli dove andare (casa, maneggio, montagne a nord, piazza della chiesa, provinciale, una cascina fuori mano, negozi) e una freccia ti indica la direzione |
| Tab | Mostra o nascondi il pannello laterale |
| Rotellina del mouse | Zoom nella vista di gioco, nella mappa dell'esagono e nella mappa del Nord Italia |
| P / Esc | Pausa: riprendi, salva in uno dei 3 slot, carica, esci al menu |
| K / G | Albero delle abilità / cerca cibo ed erbe nella natura |
| N | Musica accesa o spenta |
| Clic destro | Interagisci con oggetti e persone: il personaggio raggiunge il punto e agisce; sugli ostili attacca |
| WASD / frecce | Movimento da tastiera, in alternativa (Maiusc per correre) |
| E | Interagisci con ciò che hai davanti: apri mobili e auto, raccogli rami e macerie, prendi acqua, accendi fuochi, dormi, piazza costruzioni |
| Q | Bevi da fiumi e laghi |
| F | Attacca: apre il combattimento a turni col nemico più vicino |
| 1–9, 0 · Tab/frecce | In combattimento: scegli l'azione · cambia bersaglio |
| T | Accendi o spegni la luce |
| I · C · M · R · H | Zaino · Crea e costruisci · Mappa · Radio · Aiuto |
| O · U · B | Inventario completo (addosso, zaino, casse) · Equipaggiamento indossato · Armi |
| J | Diario: la pista della tua famiglia, voci e notizie, persone conosciute |
| N · Y | Musica on/off · Effetti sonori on/off |
| + / − | Zoom |

## Contenuti

- Protagonista disegnato in base all'equipaggiamento: giaccone, zaino con sacco a pelo, berretto o elmetto, maschera, guanti, giubbotto, arma in mano, torcia.
- Partenza alle coordinate reali: l'auto si ferma sulla provinciale a circa un chilometro da casa. La mappa di dettaglio usa ovunque edifici con la loro sagoma vera, strade, sentieri, campi, giardini, fiumi e rogge (dintorni di casa già pronti, il resto scaricato a pezzi mentre esplori, vedi Avvio); vicino a casa c'è il maneggio con i cavalli nei box della stalla, accanto agli steccati, con abbeveratoi, balle di fieno e l'armadio dei finimenti. Solo se un pezzo non si riesce a scaricare il terreno torna a essere generato dalla copertura del suolo satellitare.
- Luce del giorno calcolata dall'altezza reale del sole: a dicembre tramonta verso le 16:45 e alle 17:45 è notte fonda. La partita comincia alle 16:15, tre minuti dopo l'esplosione: l'auto è morta, sei a piedi e hai mezz'ora di luce prima del buio; albeggia verso le 7:30.
- Interni degli edifici con la sagoma vera: muri perimetrali dritti lungo il contorno reale (anche negli edifici ruotati), tramezzi sottili, porte interne con il battente, finestre e porte orientate sulla parete. Pavimenti diversi per stanza (parquet a doghe, piastrelle in cucina e bagno, cemento in garage e cantina), ombre negli angoli, tappeti, sedie attorno ai tavoli, piante, tappetino del bagno e oggetti sparsi (carte, vestiti, scatoloni). Le finestre rotte mostrano il vetro incrinato.
- Torcia realistica: un fascio a cono di circa 16 m che si ferma contro muri, porte chiuse, armadi, alberi e auto (le finestre lo lasciano passare), con i bordi in penombra e una luce leggermente calda. Al chiuso la luce rimbalza sulle pareti: tutta la stanza si vede, fioca, e dove il fascio colpisce il muro c'è una chiazza più chiara. All'aperto il riflesso è debole. Senza batterie, o con una torcia improvvisata, il fascio è più largo e corto; la lampada illumina tutto intorno.
- Gli altri sopravvissuti: non sei l'unico rimasto. Ci sono quattro tipi di persone, ognuna con nome, mestiere e una storia breve.
  - **Gente onesta**: famiglie con bambini, anziani, chi si è barricato in casa. Hanno paura di te.
  - **Solitari diffidenti**: cacciatori, infermiere, meccanici. Tengono la distanza e a volte sono armati.
  - **Disperati**: affamati o feriti. Se li ignori possono derubarti.
  - **Delinquenti**: evasi, sciacalli, spacciatori. Compaiono dal secondo giorno e restano nascosti nelle case e nei capannoni per non farsi vedere dalle forze dell'ordine. Non accendono luci. Alcuni ti aspettano al buio, altri fingono di essere gente come te.
- Case abitate: circa una casa su otto (di più nei condomini). Di notte la gente onesta ha una candela alla finestra. Avvicinandoti senti qualcosa: una tosse, una voce di bambino, odore di sigaretta fresca. Sulla porta puoi bussare e parlare attraverso la porta chiusa: se si fidano, ti aprono. Oppure entri senza chiedere, e chi c'è reagisce. Bussare a un covo di delinquenti li mette in allarme.
- Per strada non va in giro quasi nessuno: tutti si nascondono dalle forze dell'ordine per non avere problemi. Capita raramente di incrociare qualcuno che si sposta in fretta, mai vicino a un posto di blocco; di notte solo qualche disperato.
- L'indole non si vede: si capisce dagli indizi (le mani, le armi, come ti guarda), e qualche indizio inganna.
- Dialogo a scelte (clic destro su una persona):
  - parla, chiedi notizie, scambia (ognuno cerca cose diverse), aiuta, aiuta con la sua richiesta, minaccia, attacca, vattene;
  - la fiducia cresce parlando e aiutando, e cala se hai un'arma in mano o se minacci;
  - uccidere chi non ti ha fatto niente si sa in giro, e gli altri si fideranno meno di te. Anche aiutare si sa.
- Notizie e pista della famiglia: chi si fida di te racconta voci utili (acqua, farmacie, posti di blocco, razziatori) e, pezzo per pezzo, cosa è successo alla gente portata via: i pullman, la strada verso nord, un centro di raccolta della protezione civile, i registri all'ingresso. I delinquenti raccontano bugie. Le richieste (antibiotici per un bambino, bende per una ferita, acqua, ioduro, batterie, cartucce) ricompensano con roba e fiducia. Tutto finisce nel diario (J).
- Dentro un edificio sei nascosto: chi è fuori (agenti, predoni, animali, persone) non ti vede, e chi ti inseguiva ti perde in pochi secondi. Allo stesso modo, chi si nasconde in casa non guarda la strada.
- La pioggia radioattiva della prima notte (un'ora di temporale, dalle 4:30 alle 5:30 circa): per strada c'è già pochissima gente per il coprifuoco. Mezz'ora prima del temporale gli agenti dei posti di blocco salgono in macchina e se ne vanno a sirene spiegate; gli animali e i pochi che erano in giro corrono verso la porta dell'edificio più vicino. Chi non ci arriva in tempo muore sotto la pioggia, anche se tu stai dormendo. Lo stesso vale per te: restare fuori durante il temporale è mortale. Nessuno vuole morire per fare l'eroe, polizia compresa: agenti, gente e animali tornano in giro solo qualche ora dopo la fine del temporale, verso le 8:30.
- La storia dopo la prima notte: quando esci di casa il personaggio mette in fila i pensieri. Deve sopravvivere, farsi vedere il meno possibile (soprattutto da carabinieri e polizia) e capire dove hanno portato la famiglia chiedendo ai sopravvissuti. E deve andare verso nord, verso le montagne, dove le radiazioni non dovrebbero essere arrivate: trovare un rifugio tranquillo e isolato, raccogliere notizie e, quando è pronto e ben attrezzato, andare a cercarli.
- La pista della famiglia (5 indizi, dal diario J): i pullman in piazza, la provinciale verso nord, il centro di accoglienza della protezione civile sulle prime colline a nord (a circa 9 km da casa), il trasferimento verso il confine svizzero, sulle montagne sopra Sondrio, dove c'è un bunker antiatomico. Non è l'unico: tra le voci dei sopravvissuti si parla di molti bunker privati sparsi tra ville e montagne, di ricchi e persone importanti che si sono chiusi dentro. Al centro di accoglienza, ormai vuoto, trovi i registri con i loro nomi e la parola «trasferiti». Al bunker sopra Sondrio scopri che c'erano, ma che una parte delle famiglie è stata trasferita di nuovo, di notte, chissà dove (forse in uno dei bunker privati): la storia resta aperta.
- Obiettivi (L): scegli dove andare e una freccia ti indica la direzione. Il rifugio isolato in montagna (il primo punto sopra i 1200 m a nord), il centro di accoglienza e le montagne sopra Sondrio compaiono man mano che scopri la pista; poi casa, il maneggio, la piazza della chiesa, la provinciale verso nord, una cascina fuori mano e i negozi vicini.
- Il tempo stringe: ogni mattina, dal secondo giorno, un motivo in più per partire (il gelo, più camionette sulle strade, la cenere che continua a cadere, le case sempre più vuote).
- Il giorno dopo, per strada e nei campi, trovi chi è rimasto fuori sotto la pioggia: persone e animali morti per le radiazioni (cani, gatti, mucche, cavalli, capre). Puoi frugare nelle tasche dei morti (senza guanti assorbi un po' di dose); la carne degli animali è contaminata. Anche chi muore negli scontri resta a terra.
- Al coperto non si assorbono radiazioni: la ricaduta resta fuori. Ne entra un po' solo negli edifici col tetto crollato.
- Effetti sonori con direzione e distanza. Passi, porte e vento sono sintetizzati come la musica; i versi degli animali, i rami, i fruscii, la pioggia e i tuoni sono **registrazioni vere** (31 ritagli, licenza CC0 da Freesound, crediti in `web/audio/CREDITI.md`), con più varianti per ogni verso:
  - **passi** che cambiano col terreno: prato, asfalto, ghiaia e neve, pozzanghere, piastrelle, il parquet che scricchiola;
  - **porte** che cigolano e sbattono, il rumore di quando rovisti, la pioggia sul tetto o addosso, il vento sui campi;
  - **di notte nei campi e nei boschi**: allocchi e civette, l'urlo roco delle volpi, rami che si spezzano vicino, fruscii tra i cespugli che si fermano quando ti fermi tu, cani lontani, dal secondo giorno gli ululati dei lupi;
  - **di notte in paese**: cani, lamiere che sbattono, qualche sparo e qualche grido lontano;
  - **di giorno**: i corvi sui campi;
  - **al chiuso** i rumori arrivano attutiti e più radi; **sotto il temporale** si sente solo la pioggia: scrosciante all'aperto, cupa sul tetto e sui vetri quando sei dentro. Il passaggio tra dentro e fuori è morbido e la pioggia ha un'uscita sua, che i passi non fanno più «sfarfallare»;
  - **lampi e tuoni**: il fronte arriva da lontano, passa sopra la zona a metà del temporale e si allontana. Ogni lampo schiarisce la notte per un attimo e mostra il paesaggio (dentro casa arriva più debole, dalle finestre); il tuono arriva dopo, con il ritardo vero del suono, circa 3 secondi per chilometro: secco e immediato se cade vicino, un brontolio lungo se è lontano.
  Ogni tanto il diario di bordo dà parole ai rumori più inquietanti.
- Calore corporeo: vestiti, riparo, fuoco e sonno fissano un equilibrio; al chiuso e vestito non si muore di freddo, all'aperto di notte senza vestiti sì.
- Il protagonista fuma: parte con accendino e sigarette (si fumano dallo zaino). Tra la roba di casa c'è un fornello bushcraft a biomassa che sostituisce il fuoco per cucinare e bollire, consumando un ramo.
- Rami da alberi (due raccolte per albero senza ascia; con l'ascia scegli se prendere i rami o abbatterlo), cespugli e siepi.
- Nelle prime 48 ore si incontrano solo cani smarriti e spaventati, che scappano; poi arrivano i randagi e i branchi.
- Tre livelli di difficoltà, scelti a inizio partita: Semplice (fame, sete e freddo al 70%, danni dei nemici al 60%, meno incontri, radiazioni al 60%, +35% di provviste, guarigione più rapida), Normale, Sopravvivenza (bisogni al 130%, danni al 135%, 40% di nemici in più, radiazioni al 125%, provviste al 70%, guarigione più lenta).
- Caratteri: titolo con Rubik Dirt (lettere consumate), intestazioni e orologio con Black Ops One (stencil militare), antefatto e date con Special Elite (macchina da scrivere); il testo di gioco resta IBM Plex Sans per leggibilità. Tutti con licenza SIL OFL o Apache, da Google Fonts.
- Schermata iniziale animata (ciclo di 34 secondi): una sera d'inverno su un paese della pianura con le Alpi sullo sfondo. I missili attraversano il cielo, le esplosioni in quota illuminano l'orizzonte e si alzano i funghi atomici. Poi le finestre si spengono col blackout, il paese prende fuoco e cade la cenere. Sulla provinciale lampeggia un posto di blocco, e un gruppo di sopravvissuti con un cane cammina nel buio. Con "riduci movimento" attivo nel sistema la scena resta ferma.
- All'inizio scegli il nome del personaggio (nessun nome suggerito): compare nel pannello laterale, nell'antefatto, nel biglietto della famiglia, nei salvataggi e alla morte.
- Antefatto raccontato in 10 pannelli illustrati e animati (missili, isolamento, Sansone, lancio, la rete che crolla e gli allarmi pubblici, guerra totale, il lampo, coprifuoco, il bilancio delle prime 24 ore, il ritorno a casa). L'antefatto non nomina Stati, città, istituzioni o persone reali: le mappe animate sono senza scritte. Il protagonista resta isolato: niente telefono né internet, nessun modo di sapere dove sia la famiglia. Obiettivo: sopravvivere e, prima o poi, ritrovarla.
- Peso e ingombro reali: ogni oggetto ha peso (kg) e volume (litri). Senza zaino porti solo quello che sta in tasca e in mano (6 L); con lo zaino da sopravvivenza da 60 L un carico comodo arriva a 20 kg (10 kg senza zaino); fino a 32 kg (16 senza zaino) rallenti e ti stanchi di più; oltre, fino a 50 kg (30 senza zaino), ce la fai solo per un tratto breve: niente corsa, passo lento e il fiato che se ne va in fretta. Una cosa ingombrante (sella, cassa, balla di fieno, sacco a pelo, tanica) la porti in braccio, fuori dallo zaino. Puoi posare lo zaino per un momento (dallo zaino, I, o dal pannello a destra) e rimettertelo in spalla quando vuoi, per esempio per caricarti una sella. I pesi sono quelli veri: una scatola di fiammiferi 20 g, una batteria 25 g, una sella 6 kg. I vestiti indossati non occupano spazio e pesano un terzo del loro peso, perché sono distribuiti sul corpo; lo zaino pesa per intero.
- La tua roba di casa: zaino, vestiti invernali, giacca, cappello, scarpe da trekking, torcia, la carta topografica della zona, battery bank, bussola, coltellino svizzero sparsi tra armadi, cassetti e bagno. La chiave del ripostiglio è nello svuotatasche della prima stanza in cui entri dalla porta principale. Il ripostiglio è l'unica stanza chiusa a chiave: dentro c'è tutta la roba da sopravvivenza (machete, 3 tomahawk da lancio e pala pieghevole negli attrezzi; fornello a biomassa, drone, sacco a pelo, paracord e bussola da orienteering sullo scaffale). La pianta della casa è controllata: dalla porta d'ingresso si arriva in ogni stanza senza chiavi, tranne il ripostiglio, che ha una sola porta. Nel pannello a destra la voce "La tua roba di casa" mostra cosa hai già preso, cosa manca e dove cercarlo; sparisce quando esci di casa dopo la prima notte e inizia il resto della storia. Senza chiave puoi scassinare o sfondare. Rovistare costa minuti. Tutto insieme pesa 11 kg, di cui 4 indossati.
- Tomahawk da lancio (fino a 7 m, silenziosi, da recuperare), pala pieghevole come arma, drone per la ricognizione (200 m, 2 voli per carica, si ricarica con la battery bank).
- Barra delle azioni in basso: cinque pulsanti grandi (Zaino, Inventario, Indossi, Armi, Crea) con il tasto rapido e un riassunto (peso, capi indossati, arma in mano).
- Equipaggiamento diviso per zone del corpo (testa, viso, strato base, vestiti, strato esterno, protezione del busto, mani, piedi, schiena) con la figura del personaggio vista di fronte. Scaldano e proteggono solo i capi indossati; quello che indossi pesa ma non occupa spazio nello zaino. Un oggetto nuovo si indossa da solo se la sua zona è libera.
- Pannello laterale (a destra): in alto sempre in vista le barre (salute, fiato, fame, sete, calore, energia) e gli avvisi di stato (coprifuoco, radiazioni, carico, ferite, chi ti ha visto). Sotto, tre sezioni che si aprono e chiudono con un clic, e restano come le hai lasciate: "Qui e ora" (aperta) con al massimo sei azioni che contano in quel momento, le urgenti in cima (nasconderti solo se c'è coprifuoco o qualcuno in giro, cercare cibo solo se hai fame); "Dettagli" (andatura, radiazioni, dose, peso e volume; da chiusa ne mostra il riassunto); "Comandi e tasti", con le categorie chiuse. Tab nasconde tutto il pannello.
- Tempo: camminando l'orologio segue i metri percorsi (passo di 7 km/h, 1 km in circa 9 minuti di gioco, un po' di più nei campi e in salita). Da fermo, per i primi 4 secondi il tempo scorre allo stesso ritmo; poi accelera fino a un minuto di gioco per secondo, così le brevi pause non costano minuti. Con un pannello aperto il tempo è fermo.
- Velocità e fiato: più peso porti, più sei lento. Correre (doppio clic o Maiusc) consuma fiato e a zero devi rallentare. Furtivo (Z) dimezza la velocità e ti rende poco visibile; nasconderti (X) funziona solo da fermo, vicino a un riparo. Ogni animale e ogni tipo di persona ha la sua velocità: scarico puoi seminare agenti e predoni, non cani, lupi o orsi.
- Cavalli: nutrine uno e poi montalo (V o clic destro). Al passo vai 1,5 volte più veloce, al galoppo 3 volte, ma il galoppo stanca il cavallo. Negli edifici si entra a piedi: quando smonti il cavallo ti segue tenuto per le redini e ti aspetta fuori; con "Legalo qui" lo lasci in un posto e lo ritrovi lì.
- Il tuo cavallo e il tuo cane mangiano e bevono come te: sazietà e acqua calano con le ore. Il cavallo mangia fieno, biada, mele e pane (e bruca un po' nei prati) e beve da fossi, fiumi e dall'abbeveratoio di stalle e maneggi; il cane mangia carne, scatolette, pane e beve dalle tue bottiglie. Affamati o assetati non guariscono, si stancano prima e alla lunga muoiono. Le ferite leggere guariscono da sole se mangiano e bevono; quelle gravi (sotto metà salute) solo se le medichi con bende, disinfettante, erbe medicinali o antibiotici veterinari. A cavallo, cani e lupi possono azzannare le zampe del cavallo.
- I cavalli dei maneggi stanno dentro la stalla, nei box lungo gli steccati, vicino a tutto quello che serve: abbeveratoi con l'acqua, balle di fieno, sella e briglie e borse da sella nell'armadio dei finimenti, biada in dispensa e tra gli attrezzi. All'abbeveratoio (anche da sopra lo steccato) il tuo cavallo beve; senza cavallo puoi riempire una bottiglia, ma l'acqua va bollita o filtrata. Con la sella puoi appendere le borse (40 litri, fino a 30 kg) e legare dietro fino a 4 colli ingombranti (sacco a pelo, coperte, tenda, fieno, legna). Quello che porta il cavallo non pesa su di te, ma lo prendi solo quando lui è con te. Clic destro sul tuo cavallo (o la voce nel pannello a destra) per cure, sella, borse e carico.
- Il cane si può legare (clic destro su di lui: Legalo qui): resta lì ad aspettarti, ma legato non ti difende.
- Lasciare la roba e riprenderla: dallo zaino (I) "Posa a terra" lascia un oggetto dove sei, e lo ritrovi lì (E o clic destro sul mucchietto). In ogni armadio, cassetto, scaffale, auto o cassa puoi anche lasciare oggetti ("Lascia", o "Tutti" per l'intera pila) e riprenderli quando torni. Le casse si costruiscono (assi, chiodi, martello) o si trovano vuote tra i bancali di capannoni e fienili, e si posano dove vuoi (C, Strutture). L'inventario (O) elenca anche quello che hai nelle casse.
- Abilità (tasto K): 21 abilità in 4 rami (Sopravvivenza, Cibo e animali, Tecnica, Corpo e combattimento), ciascuna con 5 livelli. Si allenano facendo le attività: abbattere alberi, accendere fuochi, cucinare, scassinare, smontare auto, collegare impianti elettrici, cercare erbe e funghi, coltivare, combattere, camminare carichi. Salendo di livello danno bonus reali e sbloccano le abilità collegate e nuove ricette (muri e rifugio, stufa, impianto solare e generatore, orto, carne salata ed essiccata, kit medico, arco e frecce, molotov e cariche). I manuali trovati in giro insegnano anche le abilità ancora bloccate.
- Natura (tasto G): erbe commestibili e medicinali, bacche, castagne, mele, funghi (quelli che non sai riconoscere possono essere velenosi, e tutti accumulano cesio).
- Trasformare i materiali: pelle in cuoio, rottame in lame, coltelli e machete artigianali, arco e frecce, innesco elettrico, molotov, composto instabile e carica esplosiva (ricette di gioco, astratte), che si lanciano o fanno saltare le porte.
- Animali domestici rimasti chiusi: cani e gatti nelle case, galline, maiali, capre, mucche e cavalli in cascine e fienili (più passano i giorni, meno ne sopravvivono). Puoi nutrirli (fieno dalle balle, pane, semi, carne), cercare le uova, mungere mucche e capre in una bottiglia, liberarli o abbatterli per la carne. Un cane nutrito può diventare il tuo compagno: ti segue, ringhia quando arriva qualcuno e ti difende.
- Animali pericolosi: cani randagi sempre più affamati e aggressivi, branchi inselvatichiti dal giorno 2 che non hanno paura dell'uomo, lupi solitari o in branco che si avvicinano alle case con il passare dei giorni (soprattutto di notte), orsi in cerca di cibo che non cacciano l'uomo ma caricano se li sorprendi da vicino. I morsi e le zampate possono farti sanguinare: servono bende.
- Porte che si aprono e si chiudono. Molte sono chiuse a chiave, soprattutto negli edifici che custodiscono gli oggetti migliori (armeria, banca, caserma, farmacia...): si scassinano (grimaldello, cacciavite) o si sfondano (piede di porco, ascia, spallate), facendo rumore. Dietro le porte chiuse il bottino è più ricco e quasi mai già saccheggiato.
- Entrando in un edificio la visuale si avvicina e gli arredi si vedono nel dettaglio.
- Edifici riconoscibili dall'alto: tetti in coppi a padiglione o a capanna con comignoli, lucernari e pannelli solari, tetti piani con parapetti e impianti, capannoni in lamiera, serre, campanili. Insegne sul lato strada; croce verde luminosa delle farmacie, eliporto e croce rossa dell'ospedale, bandiere su caserme, municipio e scuole, portoni a strisce dei Vigili del Fuoco, tende a strisce di bar e negozi, pensilina del distributore, gru nei cantieri, ambulanze, gazzelle e autopompe abbandonate davanti ai servizi.
- Strade con mezzeria, linee di margine e strisce pedonali, cordoli, marciapiedi lastricati, crepe nell'asfalto; prati, siepi e alberi più naturali (latifoglie e conifere); muri continui e finestre con telaio e vetri.
- Montagna con le quote reali (Copernicus DEM): rilievo ombreggiato, neve di dicembre sopra i 1100 m, ghiaioni e rocce sui pendii, niente alberi oltre il limite del bosco. La pendenza conta: in salita e in discesa ripida si rallenta (funzione di Tobler) e il fiato cala, sulla neve gelata e sui ghiaioni si può scivolare (ramponi, piccozza e scarponi aiutano, le ciaspole fanno camminare nella neve fresca), in quota fa più freddo e l'aria è più sottile, i cavalli rifiutano i pendii troppo ripidi. I viaggi sulle mappe tengono conto del dislivello.
- Rifugi alpini (pietra, stufa, cuccette, dispensa invernale), bivacchi fissi in lamiera rossa sopra i 2000 m e baite: rari e difficili da raggiungere, ma i posti più sicuri e isolati che ci siano. La carta dei sentieri li mostra sulla mappa.
- Mappe da scoprire: della mappa principale ricordi solo le grandi città e i dintorni di casa, il resto è nebbia. Si svela camminando (vedi l'esagono in cui sei e quelli accanto) o trovando carte: l'atlante stradale (auto, poste, caserme) mostra tutto il Nord Italia e paesi e strade, la carta topografica (caserme, poste, negozi di montagna, rifugi) fa conoscere in dettaglio la zona in cui l'hai trovata, con negozi e luoghi notevoli.
- Colonna sonora generativa (Web Audio, nessun file): un tappeto d'archi scuro, vento, campane sparse che tornano come un tema; di notte si fa più cupa, al riparo vicino al fuoco più calda, quando qualcuno ti insegue entrano battito e tremolo dissonante. Brevi temi segnano la scoperta di terre nuove, il ritorno a casa, i progressi e la morte.
- L'attacco: testate da 100 kt fatte esplodere in quota sulle 20 città italiane più popolose (da Roma e Milano a Taranto e Modena) e sulle basi americane e NATO (Aviano e Ghedi, dove erano le bombe nucleari, Vicenza, Camp Darby, Sigonella e i comandi di Solbiate Olona, Poggio Renatico e Lago Patria). Gran parte dell'esercito è andata distrutta: in paese restano solo carabinieri e polizia.
- Clima di panico: coprifuoco in vigore da subito, fino al giorno 12. Niente esercito in paese: carabinieri e polizia presidiano alcuni posti di blocco sugli incroci delle strade principali (nella zona reale sono 7, sulle provinciali; altrove circa uno ogni 600 m nei centri abitati), con l'auto di servizio messa di traverso, i coni e due o tre agenti. Ogni posto di blocco resta attivo per 5-15 giorni, poi viene abbandonato. Le pattuglie a piedi sono rare e non passano vicino ai posti di blocco.
- I posti di blocco ogni tanto si spostano: a ogni cambio turno (alle 6 e alle 18) una parte si sposta su altri incroci delle strade principali. Non cambiano posto sotto i tuoi occhi: se sei vicino a una pattuglia, il cambio aspetta che ti allontani.
- Lampeggianti: blu, sempre accesi, si vedono da lontano (fino a circa 450 m di notte, 220 m di giorno). Quando il posto di blocco è fuori dallo schermo, un segnale al bordo indica la direzione e la distanza, e di notte il riflesso blu lampeggia su quel lato. Con la luce spenta, di notte, gli agenti ti vedono solo da pochi metri (circa 9 m camminando); con la torcia accesa ti notano fino a 60 m. Vicino all'auto i fari illuminano la strada e ti vedono comunque. Di giorno ti vedono a circa 20 m.
- Carabinieri e polizia stanno solo ai posti di blocco, sulle strade principali: niente pattuglie a piedi in giro per il paese, e nessun posto di blocco davanti a casa tua o ai maneggi.
- Se ti vedono ti inseguono, ma non si allontanano più di 40 m dal posto di blocco. Se ti raggiungono ti fermano: sequestro di armi e metà delle provviste, 14 ore perse, rilascio lontano. Alla terza volta ti portano in un centro di raccolta lontano (fine partita). Gli agenti non entrano negli edifici.
- Combattimento a turni: quando un nemico (predoni, agenti, cani randagi, lupi, orso) ti raggiunge, o quando attacchi tu, si apre il pannello di combattimento. A sinistra ci sei tu (salute, fiato, arma in mano con danno, portata e munizioni, corazza, livelli di mischia e tiro, carico, emorragia, il cane se è con te) con le armi da impugnare; al centro una scheda per ogni nemico con ritratto, salute, distanza, portata, danno, probabilità di colpirti e di essere colpito, metri percorsi a turno, corazza, schivata e stato (in fiamme, armato, esita, fuggito, a terra); a destra il diario del combattimento. Azioni: attacco in mischia, sparo (o freccia), tomahawk, molotov (fuoco su più nemici vicini tra loro, che continuano a bruciare), carica esplosiva, difesa con contrattacco, avvicinarsi, arretrare, curarsi, fuggire; con carabinieri e polizia puoi arrenderti, con i predoni consegnare le provviste, con cani e lupi gettare carne. Cambiare arma costa il turno. Gli agenti provano a fermarti e sparano solo se li attacchi; i nemici feriti possono scappare.
- Predoni: nessuno nei primi tre giorni. Dal giorno 3 sbandati isolati (deboli, disarmati, scappano subito), dal giorno 6 bande di predoni, dal giorno 10 razziatori organizzati in gruppi di 3-5, con giubbotti e spesso pistole o fucili. Più numerosi di notte e nelle zone distrutte: entrano ovunque, attaccano e ti strappano oggetti. Puoi combattere; i caduti lasciano i loro effetti personali.
- Furtività: di giorno ti vedono da lontano, di notte molto meno se tieni la luce spenta; correre ti rende più visibile, stare fermo meno.
- La famiglia del protagonista è stata portata via in un centro di raccolta: a casa trovi il loro biglietto, e radio e agenti lasciano indizi sui centri di raccolta.

- Sopravvivenza: salute, fame, sete, calore (dicembre, inverno nucleare), energia, dose di radiazioni con decadimento nel tempo e protezione degli edifici.
- Oltre 140 oggetti, più di 45 ricette, 18 strutture costruibili (dal fuoco al rifugio schermato, impianto solare e generatore).
- Oltre 30 tipi di edificio, ciascuno con il proprio bottino (armeria, centro bricolage, ospedale, caserme, officina, vivaio, consorzio agrario, cantiere, banca...) e con casualità: edifici già saccheggiati, oggetti fuori posto, rarità.
- Catalogo completo: [docs/catalogo-edifici-e-oggetti.md](docs/catalogo-edifici-e-oggetti.md) (si rigenera con `node tools/catalogo.mjs`).

## Struttura

```
Dockerfile, docker-compose.yml
server/build_map.py   scarica e mette in cache la mappa reale e l'altimetria
server/serve.py       server web del gioco (e /osm/: i pezzi della mappa di dettaglio)
server/osm_tiles.py   scarica e converte a pezzi da 2 km la mappa di dettaglio reale (Overture Maps)
web/                  il gioco (HTML + moduli JavaScript, nessuna build)
  js/data.js          storia, oggetti, ricette, edifici, bottino
  js/world.js         proiezione, esagoni, mappa reale, radiazioni
  js/local.js         generazione del mondo a caselle
  js/render.js        grafica della schermata di gioco
  js/buildings.js     tetti, insegne e facciate degli edifici
  js/music.js         colonna sonora generativa
  js/maps.js          mappa principale e secondaria
  js/game.js          logica, interfaccia, salvataggi
```

## Crediti

Mappa di dettaglio: Overture Maps Foundation, dati © OpenStreetMap contributors, ODbL.

Mappa: © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium, CC BY 4.0.

Altimetria: Copernicus DEM GLO-90, © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved.

Zona di partenza: edifici, strade, acque e uso del suolo reali da Overture Maps (dati © OpenStreetMap contributors, ODbL), preparati con `tools/build_real.py` in `web/data/real_start.json`.
