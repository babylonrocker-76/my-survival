// Le voci captate per caso alla radio a manovella. Nei primi giorni parlano le autorità (RADIO in data.js); poi le trasmissioni si
// diradano e restano le voci di chi ha ancora un trasmettitore: indizi, posti, bande, notizie, dicerie.
// Qui ci sono i testi, la scelta e quanto sono rare. I posti e le bande li passa game.js (captaCtx) e sono sempre veri;
// quello che non è sicuro ha incerta: 1, e nel diario c'è scritto. Lo stato è in st.capt: vedi captaSt in game.js.

export const DAL = 2, CERCA = 30, PAUSA = 180; // dal secondo giorno; minuti per una ricerca; minuti di quiete dopo una voce
// ogni quante ore, in media, si capta qualcosa tenendo la radio con sé: 6 il secondo giorno, 20 il decimo, tre giorni dal diciannovesimo in poi
export const attesa = g => Math.min(72, 6 * 1.16 ** Math.max(0, g - DAL));
export const probOra = (g, notte) => g < DAL ? 0 : Math.min(.5, (.8 + .4 * notte) / attesa(g)); // di notte le onde vanno più lontano
export const probCerca = (g, notte) => g < DAL ? 0 : Math.min(.75, 3.5 * (.8 + .4 * notte) / attesa(g)); // girando la manopola con pazienza
export const minimo = g => Math.min(.5, .3 + .012 * Math.max(0, g - DAL)); // il segnale che serve: chi trasmette ha pile sempre più scariche
// come va l'etere, per il pannello
export const etere = g => g < DAL ? 'Per ora sulle frequenze ci sono solo le autorità.' : g < 5 ? 'Fra un comunicato e l\'altro si sentono voci di gente comune.' : g < 7 ? 'I comunicati si fanno rari. Le voci di gente comune, confuse, vanno e vengono.'
  : g < 12 ? 'Non c\'è più una vera stazione. Ogni tanto qualcuno trasmette, e bisogna avere la fortuna di essere in ascolto.' : g < 20 ? 'Quasi sempre fruscio. Le voci rimaste sono poche, e lontane fra loro.' : 'Silenzio, per giorni. Se qualcuno parla ancora, è un caso sentirlo.';

const uno = (L, R) => L[R() * L.length | 0];
// notizie vere nel gioco. g: [dal giorno, al giorno]
const NOTIZIE = [
  { id: 'turni', g: [2, 6], t: '...per chi deve muoversi... le pattuglie cambiano posto due volte al giorno, alle sei del mattino e alle sei di sera... quello che ieri era libero oggi può essere bloccato...' },
  { id: 'luce', g: [3, 99], t: '...sono entrati dai miei vicini... di notte cercano le finestre accese... spegnete tutto e bloccate la porta con quello che avete...' },
  { id: 'lupi', g: [4, 99], t: '...qui dalla montagna... i lupi scendono, hanno fame... non andate nei boschi da soli, e di notte tenete un fuoco...' },
  { id: 'autocc', g: [7, 20], t: '...le macchine dei carabinieri sono ancora agli incroci, vuote... io in una ho trovato delle pile e una coperta... se passate, guardateci...' },
  { id: 'presfine', g: [8, 11], t: '...mio fratello è con i soldati, a un presidio... dice che entro il quattordicesimo giorno se ne vanno tutti... se vi serve un medico andateci adesso...' },
  { id: 'fuoco', g: [8, 99], t: '...dove comandano le bande brucia tutto più spesso... non spegne nessuno... se avete lasciato qualcosa in una casa lì vicino, andate a prenderla prima del fuoco...' },
  { id: 'faz_due', g: [8, 99], faz: 1, t: '...non è più come prima, con quelli in divisa... guardate il braccio... fascia bianca, aspettano ancora il governo... fascia color ruggine, comandano loro e basta... se si vedono, si sparano...' },
  { id: 'faz_tutti', g: [9, 99], faz: 1, t: '...lealisti, reazionari, sbandati, bande... ognuno spara a tutti gli altri... noi siamo in cantina da due giorni e non sappiamo più chi c\'è fuori...' },
  { id: 'monti', g: [9, 99], t: '...siamo saliti, siamo sopra i settecento metri... fa un freddo che non vi dico, ma quassù le bande non vengono...' },
  { id: 'sfalda', g: [10, 99], t: '...non sono invincibili... da noi, dopo che ne hanno persi parecchi, gli altri si sono dispersi in una notte... adesso la strada è di nuovo libera...' },
];
// dicerie: nessuno sa se sono vere
const VOCI = [
  { id: 'v_aiuti', g: [3, 9], t: '...mi hanno detto che dal mare arrivano navi con gli aiuti... cibo, medici... ve lo ripeto come l\'ho sentito, non so altro...' },
  { id: 'v_confine', g: [4, 25], t: '...dicono che al confine, di notte, fanno passare chi ha bambini... altri dicono che sparano... io non so a chi credere...' },
  { id: 'v_urlo', g: [6, 99], t: '...ridete pure... lassù, sopra il bosco, c\'è qualcosa che urla di notte, e non è un lupo... mio cognato ha visto le impronte... io non ci torno...' },
  { id: 'v_bunker', g: [6, 60], t: '...certi bunker privati aprono, se porti medicine o se sai fare un mestiere... me l\'ha giurato uno che ne veniva...' },
  { id: 'v_luce', g: [9, 60], t: '...qualcuno giura che in una valle è tornata la corrente... le case illuminate, come prima... se è vero, perché non lo dice nessuno per radio?...' },
  { id: 'v_seconda', g: [12, 99], t: '...ho sentito dire che non è finita... che ne cadranno altre... forse è solo la paura che parla...' },
];
// una storia a puntate: la maestra che legge i nomi. Sempre in ordine, e ogni volta più lontana
const TERESA = [
  { g: 2, t: '...mi chiamo Teresa, ho fatto la maestra per trentott\'anni... ho qui un quaderno e leggo i nomi: chi cerca qualcuno e chi è cercato... se ascoltate, scriveteli anche voi... Colombo Andrea, sei anni... Riva Luisa...' },
  { g: 4, t: '...sono sempre Teresa... i nomi sul quaderno sono quattrocentododici... oggi ne ho cancellati due, perché si sono ritrovati... due... vi assicuro che è un buon numero...' },
  { g: 7, t: '...qui Teresa... mi dicono che ormai non c\'è più nessuno a cui chiedere... allora tenetevi stretti i vostri nomi, e diteli a chi incontrate... io continuo a leggere, finché tiene la batteria...' },
  { g: 11, t: '...Teresa... stasera leggo piano, per risparmiare la batteria... è venuto un ragazzo, Marco, gira la manovella al posto mio... gli insegno a leggere bene i cognomi...' },
  { g: 16, t: '...sono Marco... la maestra ha la febbre e mi ha detto di leggere io... scusate se sbaglio... Colombo Andrea, sei anni... questo è cancellato, l\'hanno trovato... Riva Luisa...' },
  { g: 23, t: '...qui Marco... la maestra Teresa è morta nel sonno... il quaderno adesso ce l\'ho io... i nomi sono ottocentosei, i cancellati quarantuno... quando posso, li leggo...' },
];
const NEGOZI = {
  farmacia: ['La farmacia di cui parlavano', 'Farmaci e bende, se è rimasto qualcosa.', d => `...cercavo l'insulina per mia madre... la farmacia vicino a ${d} ha la serranda piegata, ma nei cassetti qualcosa c'era ancora... non so quanto dura...`],
  ospedale: ['L\'ospedale di cui parlavano', 'Farmaci e materiale medico, se è rimasto qualcosa.', d => `...lavoravo all'ospedale vicino a ${d}... ce ne siamo andati e abbiamo lasciato lì i carrelli... se avete un ferito, provate...`],
  supermercato: ['Il supermercato di cui parlavano', 'Cibo e acqua, se è rimasto qualcosa.', d => `...il supermercato vicino a ${d}... davanti l'hanno svuotato, ma chi ha fretta non guarda mai in basso... noi abbiamo trovato delle scatolette...`],
  ferramenta: ['La ferramenta di cui parlavano', 'Attrezzi, chiodi, corde.', d => `...se vi servono chiodi e assi per le porte... c'è una ferramenta vicino a ${d}... tutti cercano cibo, lì non ci va nessuno...`],
  distributore: ['Il distributore di cui parlavano', 'Forse c\'è ancora benzina.', d => `...il distributore vicino a ${d}... le pompe sono morte, ma la cisterna non era vuota... se qualcuno ha la corrente per farla girare...`],
  officina: ['L\'officina di cui parlavano', 'Attrezzi e pezzi di ricambio.', d => `...ero meccanico vicino a ${d}... l'officina è ancora lì con i miei attrezzi... tanto io non ci torno, prendeteli...`],
};
const ARMI = {
  armeria: d => `...non dico chi sono... vicino a ${d} c'è un'armeria... la porta è chiusa e nessuno l'ha ancora aperta, che io sappia... meglio voi di quegli altri...`,
  carabinieri: d => `...ero in servizio vicino a ${d}... la caserma l'abbiamo chiusa a chiave, ma negli armadi è rimasta della roba... fatene buon uso...`,
};
export const TEMPO = { sereno: 'il cielo si apre, e di notte gelerà forte', nuvoloso: 'si chiude tutto, nuvole basse', vento: 'arriva vento forte da nord', nebbia: 'in pianura sale la nebbia, fitta', gelo: 'arriva un freddo cattivo, di quelli che spaccano i tubi', perturbazione: 'arriva una perturbazione, pioggia o neve secondo la quota', bufera: 'arriva una bufera di neve, brutta', cenere: 'cielo nero di fumo' };

// una voce fra quelle possibili adesso, o null. c: vedi captaCtx in game.js; ok: gli id già sentiti; R: numeri a caso
// ogni voce: { id, tipo, t: le parole, incerta, luogo: { n, why, x, y, fine }, arma, banda, fam, cosa: quello che ne ricavi }
export function scegliVoce(c, ok, R = Math.random) {
  const L = [], add = (peso, v) => { if (v && !ok[v.id]) L.push([peso, v]); }, nel = q => c.g >= q.g[0] && c.g <= q.g[1];
  const b = c.bande[0]; // la più vicina che non conosci
  if (b) {
    const d = b.paese, dove = d ? ` vicino a ${d}` : '';
    add(4, { id: 'b' + b.id, tipo: 'banda', banda: b.id, t: b.modo === 'blocco' ? '...non prendete la statale del lago... l\'hanno chiusa con le auto bruciate... sono tanti, e hanno un segno con tre onde... chi vuole passare lascia metà di quello che ha...' : b.modo === 'pedaggio' ? uno([`...ascoltate bene... la zona${dove} adesso è nostra... chi vuole passare paga... il nome lo trovate sui muri: ${b.n}...`, `...ci hanno fermato${dove}... hanno voluto un terzo del cibo e poi ci hanno lasciati andare... si fanno chiamare così: ${b.n}...`], R)
      : uno([`...state lontani${dove}... vanno casa per casa e prendono tutto... si fanno chiamare così: ${b.n}...`, `...sono qui fuori... stanno svuotando la casa di fronte... siamo${dove || ' in mezzo ai campi'}... sul muro hanno scritto il nome: ${b.n}... non venite da questa parte...`], R) });
    if (d && c.g >= 9 && b.modo === 'razzia') add(2, { id: 'esca', tipo: 'voce', incerta: 1, t: `...distribuiamo viveri, gratis, vicino a ${d}... c'è posto per tutti... venite di giorno, uno alla volta, e senza armi... ripeto, senza armi...`, luogo: { n: 'Viveri gratis, dicono', why: 'L\'hai sentito alla radio. Perché senza armi? Non sai se fidarti.', x: b.px, y: b.py, banda: b.id } });
  }
  for (const a of c.armi) add(2, { id: `a${a.k}${a.x},${a.y}`, tipo: 'luogo', arma: a, t: ARMI[a.k](a.paese) });
  for (const n of c.negozi) { const N = NEGOZI[n.k]; add(1, { id: `n${n.x},${n.y}`, tipo: 'luogo', t: N[2](n.paese), luogo: { n: N[0], why: `Te ne ha parlato una voce alla radio. ${N[1]}`, x: n.x, y: n.y, k: n.k } }); }
  if (c.rif) { const r = c.rif, q = r.biv ? 'bivacco' : 'rifugio'; add(2, { id: 'r' + r.id, tipo: 'luogo', t: uno([p => `...se siete in montagna, cercatelo: ${p}... noi ci siamo passati e siamo ancora vivi...`, p => `...per chi sale a piedi... c'è un posto dove dormire al coperto: ${p}... andateci prima della neve alta...`, p => `...volevo dirlo a qualcuno, finché la batteria regge... ${p}... è lì che pensavamo di andare anche noi...`], R)(`un ${q} a ${r.z} metri${r.fire ? ', con la stufa' : ''}${r.lock === false ? ', che non chiudono mai a chiave' : ''}`), luogo: { n: `Il ${q} di cui parlavano (${r.z} m)`, why: `Un ${q} di cui hai sentito parlare alla radio.`, x: r.x, y: r.y, rif: r.id } }); }
  if (c.presidio) { const p = c.presidio, resta = p.fine - c.g; add(4, { id: 'p' + p.id, tipo: 'luogo', t: `...qui presidio dell'esercito, all'incrocio${p.paese ? ` vicino a ${p.paese}` : ''}... acqua, razioni e medicazioni finché ce n'è... ${resta > 0 ? `possiamo restare ancora ${resta === 1 ? 'un giorno' : resta + ' giorni'}, non di più` : 'ce ne andiamo entro stanotte'}...`, luogo: { n: 'Il presidio dei militari', why: 'L\'hai sentito alla radio: acqua, razioni e cure finché ce n\'è.', x: p.x, y: p.y, fine: p.fine } }); }
  if (c.blocco) add(2, { id: 'k' + c.blocco.id, tipo: 'notizia', t: `...lampeggianti all'incrocio vicino a ${c.blocco.paese}... fermano chiunque... almeno fino al prossimo cambio turno passate per i campi...` });
  if (c.fuoco) add(2, { id: 'f' + c.fuoco.id, tipo: 'notizia', t: `...brucia tutto vicino a ${c.fuoco.paese}... le fiamme passano da un tetto all'altro e non c'è nessuno che le spegne... se siete lì, uscite subito...` });
  if (c.meteo && TEMPO[c.meteo.type]) add(c.g >= 7 ? 2 : .7, { id: 'm' + c.meteo.i, tipo: 'notizia', t: `...parlo da quassù, il tempo lo vedo arrivare... ${c.meteo.ore <= 2 ? 'fra un paio d\'ore' : `fra circa ${c.meteo.ore} ore`} cambia: ${TEMPO[c.meteo.type]}... regolatevi...` });
  if (c.fam) add(2, { id: 'fam' + c.fam.i, tipo: 'famiglia', fam: c.fam.i, t: c.fam.t });
  if (c.staff) add(3, { id: 'staffetta', tipo: 'luogo', staff: 1, t: '...non so di chi sia questa voce... sulla provinciale, a nord del paese, c\'è un soldato morto con la radio ancora in spalla... e la radio parla... dentro ci sono i militari... io non ho avuto il coraggio di prenderla...' });
  for (const n of NOTIZIE) if (nel(n)) add(.8, { id: n.id, tipo: 'notizia', t: n.t, ...(n.faz ? { faz: 1 } : {}) });
  for (const n of VOCI) if (nel(n)) add(.6, { id: n.id, tipo: 'voce', incerta: 1, t: n.t });
  const i = TERESA.findIndex((_, j) => !ok['t' + j]); if (i >= 0 && c.g >= TERESA[i].g && c.storia) add(3, { id: 't' + i, tipo: 'storia', t: TERESA[i].t });
  let x = R() * L.reduce((s, [p]) => s + p, 0); for (const [p, v] of L) if ((x -= p) <= 0) return v;
  return L.length ? L[L.length - 1][1] : null;
}
// le parole che restano quando il segnale non basta. perse: da 0 a 1
export const spezza = (t, perse, R = Math.random) => t.split(' ').map(w => R() < perse ? '…' : w).join(' ').replace(/…( …)+/g, '…');
