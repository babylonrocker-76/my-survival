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
| WASD / frecce | Muoviti (Maiusc per correre) |
| E | Interagisci: apri mobili e auto, raccogli rami e macerie, prendi acqua, accendi fuochi, dormi, piazza costruzioni |
| Q | Bevi da fiumi e laghi |
| F | Attacca (a distanza se hai un'arma da fuoco o da lancio con munizioni, altrimenti corpo a corpo) |
| T | Accendi o spegni la luce |
| I · C · M · R · H | Zaino · Crea e costruisci · Mappa · Radio · Aiuto |
| + / − | Zoom |

## Contenuti

- Clima di panico: coprifuoco fino al giorno 12. Le pattuglie dell'esercito ti inseguono se ti vedono in strada e, se ti raggiungono, ti catturano: sequestro di armi e metà delle provviste, 14 ore perse, rilascio lontano. Alla terza cattura vieni deportato (fine partita). I soldati non entrano negli edifici.
- Bande di predoni (dal giorno 1, più numerose di notte e nelle zone distrutte): entrano ovunque, attaccano e ti strappano oggetti. Puoi combattere; i caduti lasciano i loro effetti personali.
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
