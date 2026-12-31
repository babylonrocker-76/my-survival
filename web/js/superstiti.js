// I superstiti del rifugio sopra il lago: gente uscita dai cinque bunker quando si sono svuotati. È l'altra strada per sapere quanti sono
// i bunker, e dove, per chi arriva dalle montagne e non passa dal camion fermo nella valle (bunker.js). Solo testi e persone: il resto è in game.js.
// La famiglia l'hanno incontrata al bivio, la notte della partenza, dietro a Ivan (montanaro e cacciatore: vedi GENTE in assedio.js). Non sanno
// da quale porta venisse, né quale rifugio Ivan avesse scelto: quello si scopre solo aprendo le porte.
export const RIF = '46.30387,9.86879'; // il rifugio vicino al lago (rifugi_dati.js)
export const VEDE = 900; // metri: da qui si nota il fumo
const p = (...t) => t.map(x => `<p>${x}</p>`).join('');
export const META = { n: 'Il rifugio sopra il lago', visto: 'Dal camino esce del fumo: lì c\'è qualcuno. Chi vive quassù, tutto l\'inverno, vede chi passa. Bussa, e chiedi.' };
export const SEGNALE = {
  titolo: notte => notte ? 'Una luce sopra il lago' : 'Del fumo sopra il lago',
  html: notte => p(notte ? 'Sulla riva, a poche centinaia di metri dall\'acqua, c\'è una finestra accesa. Non è un fuoco lasciato a morire: qualcuno ci passa davanti, e la luce trema e torna ferma.' : 'Sopra i tetti, a poche centinaia di metri dall\'acqua, sale un filo di fumo. È dritto e chiaro. Qualcuno sta bruciando legna asciutta, e non ha paura che si veda.',
    'È il vecchio rifugio. Davanti alla porta la neve è battuta da molti piedi.') + '<p class="need">Il rifugio è fra gli obiettivi (L) e sulle mappe (M).</p>',
  diario: notte => `Vicino al lago c'è un rifugio, e dentro c'è qualcuno: ${notte ? 'ho visto una finestra accesa' : 'ho visto il fumo del camino'}. Davanti alla porta sono passati in tanti. Vado a chiedere.`,
};
export const GENTE = [
  { id: 'lago:cuoca', n: 'Nilde', fem: true, eta: 63, look: { jacket: '#6d5a78', skin: '#dcb99b', hair: '#b9b4ab', chioma: 'raccolti', hat: null, scarf: '#a8543a', boots: '#2a2420', statura: .95 }, dice: ['«Ho cucinato per duecento persone con tre pentole. Qui siamo in quattro, e mi avanza sempre un piatto. Lo faccio lo stesso.»', '«Se trovi una porta aperta, non chiamare forte. Là sotto la voce torna indietro, e non sembra più la tua.»', '«Con Ivan non si perde nessuno. Si volta a contarli ogni cento passi.»', '«Quando li trovi, falli mangiare piano. Chi ha avuto fame si fa male, a mangiare in fretta.»'] },
  { id: 'lago:autista', n: 'Walter', mil: 1, fuori: 1, dice: ['«I gradi li ho staccati io, con il coltello. Non me li ha chiesti nessuno.»', '«La strada della valle è asfaltata, i camion ci arrivavano bene. Adesso è tutta ghiaccio: vacci di giorno.»', '«Dormo ancora con le chiavi del camion in tasca. Il camion è rimasto giù, senza gasolio.»'] },
  { id: 'lago:uomo', n: 'Sandro', fuori: 1, look: { jacket: '#4c5b45', skin: '#d0a888', hair: '#4a4038', chioma: 'corti', hat: 'berretto', hatCol: '#6a3a2c', boots: '#2a2420', statura: 1.02 }, dice: ['«Spacco legna tutto il giorno. Finché spacco legna non penso alle brande.»', '«Mia moglie è andata in città con il primo gruppo, a cercare sua sorella. Io dovevo aspettarla qui. Aspetto.»'] },
  { id: 'lago:bimba', n: 'Mirta', fem: true, child: true, eta: 8, look: { jacket: '#8a3f4e', skin: '#dcb99b', hair: '#6b4a2e', chioma: 'trecce', hat: 'berretto', hatCol: '#3f5a72', boots: '#2a2420', statura: .7 }, dice: ['«Là sotto il giorno lo accendevano con l\'interruttore.»', '«Nilde dice che il lago, sotto il ghiaccio, si muove ancora.»', '«Ma tu sei sceso dal cielo o sei venuto a piedi? Io avevo detto dal cielo.»'] },
];
export const RACCONTO = {
  titolo: ['Quelli del rifugio', 'Che cosa è successo', 'Ivan', 'I cinque nomi'], da: 'chi è uscito dai bunker, al rifugio sopra il lago',
  // X: { nome, elenco: [[nome, dove]], prima: li sapevi già, partiti: sai già che i tuoi sono andati via }
  pagine: X => [
    p('La stanza sa di legna e di cavolo bollito. Una donna anziana mescola una pentola troppo grande. Vicino alla stufa c\'è un uomo in divisa, senza gradi. Un altro ha l\'accetta in mano, e la posa quando vede che guardi quella. Da sotto il tavolo spuntano due trecce.',
      '«Siediti» dice la donna. «Io sono Nilde. Se eri uno di quelli, avresti già rotto la porta.»',
      `Dici il tuo nome, ${X.nome}. Poi dici i loro: tua moglie, le due figlie, il più piccolo. Racconti dei camion, del campo, dei soldati che li hanno portati via di notte. Nella stanza nessuno si muove più.`,
      '«Li hanno portati nei bunker» dice Nilde. «Come noi.»'),
    p('«All\'inizio si stava bene, per quello che è bene là sotto. Minestra, brande, la luce che si spegneva alle nove. Poi la minestra è diventata acqua.»',
      '«La radio non dava più ordini» dice l\'uomo in divisa. Si chiama Walter. «Ogni sera chiamavamo, e ogni sera niente. Una mattina al cambio della guardia mancavano in due. Il giorno dopo in sei.»',
      '«Quelli rimasti hanno fatto l\'unica cosa giusta di tutto l\'inverno. Hanno messo le scorte in mezzo al corridoio e le hanno divise in parti uguali, davanti a tutti. Poi hanno aperto la porta.»',
      'Ogni gruppo ha preso una direzione. Chi verso la città, a cercare i suoi. Chi nei boschi. Chi verso un posto isolato, con un tetto e una stufa. «Noi ci siamo ricordati di questo» dice Nilde. «Siamo partiti in undici.» Non dice altro, e guarda la pentola.'),
    p('Poi chiedi di una donna con tre figli. Due ragazze, e un bambino di sei anni.',
      'Dal tavolo risponde la piccola con le trecce. «Quello col biglietto. Lo leggeva a tutti.»',
      '<strong>Ti devi sedere.</strong>',
      '«Li abbiamo visti la notte che siamo partiti» dice Nilde. «Al bivio, sulla strada della valle. Erano una quindicina, stretti uno all\'altro. Davanti camminava Ivan.»',
      '«Ivan è uno di queste montagne. Cacciatore, come suo padre» dice Sandro. «Una notte sono venuti a prendersi le scorte, alla porta dove stava lui. È salito sulla roccia con il suo fucile, da solo, e li ha tenuti lontani fino al mattino. Dopo non sono più tornati.»',
      '«Quando hanno aperto, la gente gli è andata dietro senza che lui chiedesse niente» dice Nilde. «Tua moglie teneva il piccolo per mano. Lui le ha detto: conosco un posto, non è lontano, e lì non ci cerca nessuno. E ha detto che li portava fino alla porta, tutti.»'),
    p(`«Le porte erano cinque» dice Walter. ${X.prima ? 'Gli dici che i nomi li conosci già. Annuisce, e li ripete lo stesso.' : '«Portavo il rancio a tutte, con il camion. Lo lasciavo al cancello e ripartivo: dentro non ci entravo.»'} Prende un pezzo di carbone dalla stufa e disegna sul tavolo la strada della valle. Poi ci mette cinque croci.`) +
      `<table class="bk"><tbody>${X.elenco.map(([n, dove]) => `<tr><th>${n}</th><td>${dove}</td></tr>`).join('')}</tbody></table>` +
      p(X.partiti ? 'Racconti del quaderno, e dei fogli appesi alla parete. Nilde ti stringe il polso. «Se c\'è Ivan con loro, sono arrivati.»' : '«Da quale porta venivano?» chiedi. Walter scuote la testa. «Era buio, e al bivio arrivavano da tutte le parti. Non gliel\'ho chiesto.»',
        X.partiti ? '' : '«E dove li portava?» «In un posto sicuro, non lontano. Ha detto così. Il nome non l\'ha detto a nessuno, e ha fatto bene.»',
        X.partiti ? '' : '«Adesso i bunker sono vuoti tutti e cinque, e aperti» dice Walter. «Ma la gente ha lasciato roba. Quaderni, fogli, nomi sui muri. Trova la porta dei tuoi, e saprai dove cercarli.»') +
      `<p class="need">Le cinque porte sono sulle mappe (M) e fra gli obiettivi (L).${X.partiti ? '' : ' Comincia da una qualunque, e dentro cerca le tracce dei tuoi. Il confronto è nel diario (J), «La tua famiglia».'}</p>`,
  ],
  diario: prima => `Nel rifugio vicino al lago vivono in quattro. Erano nei bunker. Mi hanno raccontato la fine: le scorte quasi finite, la radio muta, i soldati che sparivano uno alla volta. Gli ultimi hanno diviso tutto in parti uguali e hanno aperto le porte, e ogni gruppo è andato dalla sua parte. ${prima ? 'Le porte sono proprio quelle cinque che conosco.' : 'I bunker sono cinque, lungo la strada della valle: Volpe, Larice, Nevaio, Ghisa e Quarzo. Walter mi ha segnato dove.'} Hanno visto anche i miei, la notte della partenza: camminavano con altri, dietro a Ivan. È un montanaro, un cacciatore, e aveva difeso lui la loro porta. Li portava in un posto sicuro, non lontano. Quale sia, e da quale bunker venissero, non lo sanno.`,
};
export function drawFumo(c, x, y, s, now, notte) { // il camino del rifugio, di giorno; di notte la luce della finestra
  if (notte) { const r = s * (3.4 + Math.sin(now / 700) * .15), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,190,96,.55)'); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
  for (let i = 0; i < 9; i++) { const q = (now / 7000 + i / 9) % 1; c.fillStyle = `rgba(214,214,210,${(notte ? .16 : .42) * (1 - q)})`; c.beginPath(); c.arc(x + q * s * 4 + Math.sin(q * 7 + i) * s * .3, y - q * s * 5, s * (.25 + q * 1.3), 0, 6.283); c.fill(); }
}
