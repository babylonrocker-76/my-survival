# Dopo Sansone

Gioco di sopravvivenza ed esplorazione con visuale dall'alto, ambientato nel Nord Italia dopo una guerra nucleare (storia di fantasia). Si parte a Casatenovo (LC), il 19 dicembre 2026, giorno dell'attacco: l'auto muore sulla provinciale e hai mezz'ora per arrivare a casa prima della ricaduta.

Tutto gira in un container Docker.

## Avvio

```bash
docker compose up --build
```

Poi apri <http://localhost:8080>.

Al primo avvio il container scarica la **mappa reale** (ESA WorldCover 2021, copertura del suolo da satellite a 10 m) leggendo solo i pezzi che servono, e la salva nel volume `mapcache`. Dagli avvii successivi usa la cache. Il browser a sua volta tiene una copia in IndexedDB. Se al primo avvio non c'è rete, usa la mappa di riserva inclusa nell'immagine (`web/fallback/`).

Per rigenerare la cache: `docker compose run --rm game python /app/server/build_map.py /cache --force`.

## Le tre viste

1. **Schermata di gioco** (si parte da qui): il personaggio visto dall'alto, caselle da 1 m. Il mondo è generato dalla mappa reale: dove il satellite vede case ci sono strade, case, negozi e capannoni; dove vede boschi ci sono alberi; campi, prati, fiumi e laghi nello stesso modo. Gli esagoni da 1 km sono tracciati sul terreno.
2. **Mappa secondaria** (M): l'esagono da 20 km in cui ti trovi, suddiviso in esagoni da 1 km con terreno, paesi, danni, radiazioni stimate e luoghi notevoli calcolati dalla mappa.
3. **Mappa principale**: il Nord Italia diviso in esagoni trasparenti da 20 km sopra la mappa satellitare, con le città colpite. Si viaggia verso gli esagoni confinanti.

## Comandi

| Tasto | Azione |
|---|---|
| Clic sinistro | Vai in quel punto: il percorso aggira muri e ostacoli e apre le porte (doppio clic o Maiusc: corri) |
| Z / X / V | Furtivo / nasconditi / monta o smonta da cavallo |
| Tab | Mostra o nascondi il pannello laterale |
| K / G | Albero delle abilità / cerca cibo ed erbe nella natura |
| Clic destro | Interagisci con oggetti e persone: il personaggio raggiunge il punto e agisce; sugli ostili attacca |
| WASD / frecce | Movimento da tastiera, in alternativa (Maiusc per correre) |
| E | Interagisci con ciò che hai davanti: apri mobili e auto, raccogli rami e macerie, prendi acqua, accendi fuochi, dormi, piazza costruzioni |
| Q | Bevi da fiumi e laghi |
| F | Attacca (a distanza se hai un'arma da fuoco o da lancio con munizioni, altrimenti corpo a corpo) |
| T | Accendi o spegni la luce |
| I · C · M · R · H | Zaino · Crea e costruisci · Mappa · Radio · Aiuto |
| + / − | Zoom |

## Contenuti

- Protagonista disegnato in base all'equipaggiamento: giaccone, zaino con sacco a pelo, berretto o elmetto, maschera, guanti, giubbotto, arma in mano, torcia.
- Antefatto raccontato in 8 pannelli illustrati e animati (missili, isolamento, Sansone, lancio, guerra totale, il lampo, coprifuoco, Casatenovo).
- Peso e ingombro reali: ogni oggetto ha peso (kg) e volume (litri). Senza zaino porti solo quello che sta in tasca e in mano (6 L); con lo zaino da 45 L un carico comodo arriva a 16 kg, oltre rallenti e ti stanchi, oltre 28 kg non raccogli più. I vestiti indossati pesano ma non occupano spazio.
- La tua roba di casa: zaino, vestiti invernali, giacca, cappello, scarpe da trekking, torcia, battery bank, bussola, coltellino svizzero sparsi tra armadi, cassetti e bagno; machete, 3 tomahawk da lancio, pala pieghevole, drone, sacco a pelo, paracord e bussola da orienteering nel ripostiglio al piano terra, chiuso a chiave (la chiave è da qualche parte in casa, oppure scassini o sfondi). Rovistare costa minuti. Tutto insieme pesa 11 kg, di cui 4 indossati.
- Tomahawk da lancio (fino a 7 m, silenziosi, da recuperare), pala pieghevole come arma, drone per la ricognizione (200 m, 2 voli per carica, si ricarica con la battery bank).
- Pannello laterale: statistiche del personaggio in alto (salute, fiato, fame, sete, calore, energia e stato), poi "Qui e ora" con le azioni possibili in quel momento, poi tutti i comandi divisi per categoria e cliccabili. Tab lo nasconde.
- Velocità e fiato: più peso porti, più sei lento. Correre (doppio clic o Maiusc) consuma fiato e a zero devi rallentare. Furtivo (Z) dimezza la velocità e ti rende poco visibile; nasconderti (X) funziona solo da fermo, vicino a un riparo. Ogni animale e ogni tipo di persona ha la sua velocità: scarico puoi seminare soldati e predoni, non cani, lupi o orsi.
- Cavalli: nutrine uno e poi montalo (V o clic destro). Al passo vai 1,5 volte più veloce, al galoppo 3 volte, ma il galoppo stanca il cavallo. Negli edifici si entra a piedi; il cavallo ti aspetta dove l'hai lasciato.
- Abilità (tasto K): 21 abilità in 4 rami (Sopravvivenza, Cibo e animali, Tecnica, Corpo e combattimento), ciascuna con 5 livelli. Si allenano facendo le attività: abbattere alberi, accendere fuochi, cucinare, scassinare, smontare auto, collegare impianti elettrici, cercare erbe e funghi, coltivare, combattere, camminare carichi. Salendo di livello danno bonus reali e sbloccano le abilità collegate e nuove ricette (muri e rifugio, stufa, impianto solare e generatore, orto, carne salata ed essiccata, kit medico, arco e frecce, molotov e cariche). I manuali trovati in giro insegnano anche le abilità ancora bloccate.
- Natura (tasto G): erbe commestibili e medicinali, bacche, castagne, mele, funghi (quelli che non sai riconoscere possono essere velenosi, e tutti accumulano cesio).
- Trasformare i materiali: pelle in cuoio, rottame in lame, coltelli e machete artigianali, arco e frecce, innesco elettrico, molotov, composto instabile e carica esplosiva (ricette di gioco, astratte), che si lanciano o fanno saltare le porte.
- Animali domestici rimasti chiusi: cani e gatti nelle case, galline, maiali, capre, mucche e cavalli in cascine e fienili (più passano i giorni, meno ne sopravvivono). Puoi nutrirli (fieno dalle balle, pane, semi, carne), cercare le uova, mungere mucche e capre in una bottiglia, liberarli o abbatterli per la carne. Un cane nutrito può diventare il tuo compagno: ti segue, ringhia quando arriva qualcuno e ti difende.
- Animali pericolosi: cani randagi sempre più affamati e aggressivi, branchi inselvatichiti dal giorno 2 che non hanno paura dell'uomo, lupi solitari o in branco che si avvicinano alle case con il passare dei giorni (soprattutto di notte), orsi in cerca di cibo che non cacciano l'uomo ma caricano se li sorprendi da vicino. I morsi e le zampate possono farti sanguinare: servono bende.
- Porte che si aprono e si chiudono. Molte sono chiuse a chiave, soprattutto negli edifici che custodiscono gli oggetti migliori (armeria, banca, caserma, farmacia...): si scassinano (grimaldello, cacciavite) o si sfondano (piede di porco, ascia, spallate), facendo rumore. Dietro le porte chiuse il bottino è più ricco e quasi mai già saccheggiato.
- Entrando in un edificio la visuale si avvicina e gli arredi si vedono nel dettaglio.
- Clima di panico: coprifuoco in vigore da subito, fino al giorno 12, con pattuglie fin dai primi minuti. Le pattuglie dell'esercito ti inseguono se ti vedono in strada e, se ti raggiungono, ti catturano: sequestro di armi e metà delle provviste, 14 ore perse, rilascio lontano. Alla terza cattura vieni deportato (fine partita). I soldati non entrano negli edifici.
- Bande di predoni: rare nei primi giorni, in aumento dal giorno 3 (più numerose di notte e nelle zone distrutte): entrano ovunque, attaccano e ti strappano oggetti. Puoi combattere; i caduti lasciano i loro effetti personali.
- Furtività: di giorno ti vedono da lontano, di notte molto meno se tieni la luce spenta; correre ti rende più visibile, stare fermo meno.
- La famiglia del protagonista è stata portata via dall'esercito: a casa trovi il loro biglietto, e radio e soldati lasciano indizi sui centri di raccolta.

- Sopravvivenza: salute, fame, sete, calore (dicembre, inverno nucleare), energia, dose di radiazioni con decadimento nel tempo e protezione degli edifici.
- Oltre 140 oggetti, più di 45 ricette, 18 strutture costruibili (dal fuoco al rifugio schermato, impianto solare e generatore).
- Oltre 30 tipi di edificio, ciascuno con il proprio bottino (armeria, centro bricolage, ospedale, caserme, officina, vivaio, consorzio agrario, cantiere, banca...) e con casualità: edifici già saccheggiati, oggetti fuori posto, rarità.
- Catalogo completo: [docs/catalogo-edifici-e-oggetti.md](docs/catalogo-edifici-e-oggetti.md) (si rigenera con `node tools/catalogo.mjs`).

## Struttura

```
Dockerfile, docker-compose.yml
server/build_map.py   scarica e mette in cache la mappa reale
server/serve.py       server web del gioco
web/                  il gioco (HTML + moduli JavaScript, nessuna build)
  js/data.js          storia, oggetti, ricette, edifici, bottino
  js/world.js         proiezione, esagoni, mappa reale, radiazioni
  js/local.js         generazione del mondo a caselle
  js/render.js        grafica della schermata di gioco
  js/maps.js          mappa principale e secondaria
  js/game.js          logica, interfaccia, salvataggi
```

## Crediti

Mappa: © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium, CC BY 4.0.
